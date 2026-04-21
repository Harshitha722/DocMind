from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
import os, uuid, shutil
from dotenv import load_dotenv

from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser

load_dotenv()

app = FastAPI(title="PDF Chat API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGO_DB  = os.getenv("MONGODB_DB", "pdf_chat")
client    = AsyncIOMotorClient(MONGO_URI)
db        = client[MONGO_DB]

sessions: dict = {}

UPLOAD_DIR = "./uploads"
CHROMA_DIR = "./chroma_store"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(CHROMA_DIR, exist_ok=True)

# Load HuggingFace embeddings once at startup (free, runs locally)
print("Loading embedding model... (first time takes 1-2 mins to download)")
embeddings = HuggingFaceEmbeddings(
    model_name="all-MiniLM-L6-v2",
    model_kwargs={"device": "cpu"}
)
print("Embedding model ready!")


def build_retriever(session_id: str, pdf_path: str):
    loader   = PyPDFLoader(pdf_path)
    pages    = loader.load()

    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
    docs     = splitter.split_documents(pages)

    vectordb = Chroma.from_documents(
        documents         = docs,
        embedding         = embeddings,
        persist_directory = f"{CHROMA_DIR}/{session_id}",
    )
    return vectordb.as_retriever(search_kwargs={"k": 4})


def get_answer(session_id: str, question: str):
    retriever    = sessions[session_id]["retriever"]
    chat_history = sessions[session_id]["history"]

    docs    = retriever.invoke(question)
    context = "\n\n".join([d.page_content for d in docs])

    history_str = ""
    for msg in chat_history[-6:]:
        role = "Human" if msg["role"] == "user" else "Assistant"
        history_str += f"{role}: {msg['content']}\n"

    prompt = PromptTemplate.from_template("""
You are a helpful assistant that answers questions based on the provided document context.
Use only the context below to answer. If the answer is not in the context, say "I couldn't find that in the document."

Previous conversation:
{history}

Context from document:
{context}

Question: {question}

Answer:""")

    llm = ChatGroq(
    model       = "llama-3.3-70b-versatile",
    temperature = 0,
    api_key     = os.getenv("GROQ_API_KEY")
)
    chain  = prompt | llm | StrOutputParser()
    answer = chain.invoke({
        "history" : history_str,
        "context" : context,
        "question": question,
    })

    sources = []
    for doc in docs:
        page    = doc.metadata.get("page", 0) + 1
        snippet = doc.page_content[:200].replace("\n", " ").strip()
        sources.append({"page": page, "snippet": snippet})

    return answer, sources


@app.get("/")
async def root():
    return {"status": "ok", "message": "PDF Chat API running"}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    session_id = str(uuid.uuid4())
    pdf_path   = f"{UPLOAD_DIR}/{session_id}.pdf"

    with open(pdf_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        retriever = build_retriever(session_id, pdf_path)
        sessions[session_id] = {"retriever": retriever, "history": []}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process PDF: {str(e)}")

    await db.sessions.insert_one({
        "_id"       : session_id,
        "filename"  : file.filename,
        "created_at": datetime.utcnow(),
        "messages"  : [],
    })

    return {"session_id": session_id, "filename": file.filename, "status": "ready"}


class ChatRequest(BaseModel):
    session_id: str
    question:   str


@app.post("/chat")
async def chat(req: ChatRequest):
    if req.session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found. Please upload a PDF first.")

    try:
        answer, sources = get_answer(req.session_id, req.question)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM error: {str(e)}")

    sessions[req.session_id]["history"].append({"role": "user",     "content": req.question})
    sessions[req.session_id]["history"].append({"role": "assistant", "content": answer})

    await db.sessions.update_one(
        {"_id": req.session_id},
        {"$push": {"messages": {"$each": [
            {"role": "user",      "content": req.question, "timestamp": datetime.utcnow()},
            {"role": "assistant", "content": answer, "sources": sources, "timestamp": datetime.utcnow()},
        ]}}},
    )

    return {"answer": answer, "sources": sources}


@app.get("/history/{session_id}")
async def get_history(session_id: str):
    session = await db.sessions.find_one({"_id": session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    session["_id"] = str(session["_id"])
    return session


@app.get("/sessions")
async def list_sessions():
    cursor        = db.sessions.find({}, {"filename": 1, "created_at": 1})
    sessions_list = []
    async for s in cursor:
        s["_id"] = str(s["_id"])
        sessions_list.append(s)
    return sessions_list


@app.delete("/session/{session_id}")
async def delete_session(session_id: str):
    await db.sessions.delete_one({"_id": session_id})
    sessions.pop(session_id, None)
    pdf_path = f"{UPLOAD_DIR}/{session_id}.pdf"
    if os.path.exists(pdf_path):
        os.remove(pdf_path)
    chroma_path = f"{CHROMA_DIR}/{session_id}"
    if os.path.exists(chroma_path):
        shutil.rmtree(chroma_path)
    return {"status": "deleted"}