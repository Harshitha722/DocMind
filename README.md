<div align="center">

#  DocMind

### Chat with any PDF using AI

*Upload a document. Ask anything. Get answers with exact page references.*

<br/>

![FastAPI](https://img.shields.io/badge/FastAPI-0.136-009688?style=flat-square\&logo=fastapi\&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square\&logo=react\&logoColor=black)
![LangChain](https://img.shields.io/badge/LangChain-1.x-000000?style=flat-square)
![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?style=flat-square\&logo=mongodb\&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-LLaMA_3.3_70B-FF6B35?style=flat-square)


</div>

---

## 📌 What is DocMind?

**DocMind** is a full-stack Retrieval-Augmented Generation (RAG) application that transforms any PDF into an interactive knowledge base. Instead of scrolling through hundreds of pages, simply ask your document a question and get a precise, grounded answer in seconds.

Built as a learning project to explore the complete RAG pipeline — from document ingestion and vector embeddings to semantic retrieval and LLM generation.

---

## ✨ Features

*  **Upload any PDF** — drag & drop or click to upload
* **Natural language Q&A** — ask questions the way you think
*  **Page citations** — every answer shows exactly which page it came from
*  **Expandable source snippets** — click a citation to see the raw text chunk
*  **Conversation memory** — follow-up questions maintain context
*  **Persistent history** — all sessions and chats saved to MongoDB
*  **Dark UI** — clean, distraction-free interface
*  **Completely free** — Groq LLM + local HuggingFace embeddings = $0

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        INGESTION                            │
│                                                             │
│  PDF Upload → PyPDF Loader → Text Chunks (1000 chars)       │
│       → HuggingFace Embeddings → ChromaDB Vector Store      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        RETRIEVAL                            │
│                                                             │
│  User Question → Embed Question → Cosine Similarity Search  │
│              → Top 4 Relevant Chunks Retrieved              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       GENERATION                            │
│                                                             │
│  Chunks + History + Question → Groq LLaMA 3.3 70B           │
│         → Grounded Answer + Page References                 │
│         → Saved to MongoDB                                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer             | Technology                     | Purpose                               |
| ----------------- | ------------------------------ | ------------------------------------- |
| **Frontend**      | React.js 18 + Vite             | UI, file upload, chat interface       |
| **Backend**       | FastAPI + Python               | REST API, RAG orchestration           |
| **RAG Framework** | LangChain 1.x                  | Document loading, chaining, retrieval |
| **Vector Store**  | ChromaDB                       | Local vector storage per session      |
| **Embeddings**    | HuggingFace `all-MiniLM-L6-v2` | Free local text embeddings            |
| **LLM**           | Groq — LLaMA 3.3 70B Versatile | Fast, free inference                  |
| **Database**      | MongoDB                        | Session metadata + chat history       |
| **HTTP Client**   | Axios                          | Frontend → Backend API calls          |

---

## 📁 Project Structure

```
pdf-chat/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env
│   ├── .env.example
│   ├── uploads/
│   └── chroma_store/
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── components/
│       └── utils/
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

* Python 3.10+
* Node.js 18+
* MongoDB or Docker
* Groq API Key (free)

---

### 1. Clone the repository

```bash
git clone https://github.com/your-Harshitha722/docmind.git
cd pdf-chat
```

---

### 2. Backend setup

```bash
cd backend

python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

---

### 3. Configure environment variables

```bash
cp .env.example .env
```

Update `.env`:

```env
GROQ_API_KEY=gsk_your_groq_key_here
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=pdf_chat
```

---

### 4. Start MongoDB

```bash
mongod
```

OR

```bash
docker run -d -p 27017:27017 --name mongo mongo:7
```

---

### 5. Start Backend

```bash
uvicorn main:app --reload --port 8000
```

---

### 6. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

---

### 7. Open App

👉 http://localhost:5173

---

## Workflow

Run these in 3 terminals:

```bash
# Terminal 1
mongod

# Terminal 2
cd backend
venv\Scripts\activate
uvicorn main:app --reload --port 8000

# Terminal 3
cd frontend
npm run dev
```

---

## 📡 API Reference

Base URL: `http://localhost:8000`

| Method | Endpoint                | Description    |
| ------ | ----------------------- | -------------- |
| GET    | `/`                     | Health check   |
| POST   | `/upload`               | Upload PDF     |
| POST   | `/chat`                 | Ask question   |
| GET    | `/history/{session_id}` | Chat history   |
| GET    | `/sessions`             | List sessions  |
| DELETE | `/session/{session_id}` | Delete session |

Swagger Docs:
👉 http://localhost:8000/docs

---

## ⚙️ Environment Variables

| Variable     | Description   | Required |
| ------------ | ------------- | -------- |
| GROQ_API_KEY | Groq API key  | ✅        |
| MONGODB_URI  | MongoDB URI   | ✅        |
| MONGODB_DB   | Database name | ✅        |


##  Troubleshooting

### ModuleNotFoundError

Activate virtual environment and reinstall dependencies.

### Upload failed

Ensure backend is running at `localhost:8000`.

### Groq model error

Update model name in `main.py`.

### MongoDB not recognized

Add MongoDB to system PATH.

### Slow startup

First run downloads embedding model (~90MB).

---

##  What I Learned

* RAG pipeline (chunking, embeddings, retrieval)
* LangChain LCEL chaining
* ChromaDB vector storage
* FastAPI backend development
* MongoDB async operations
* HuggingFace embeddings
* Vite proxy setup

##  Acknowledgements

* LangChain
* Groq
* ChromaDB
* HuggingFace
* FastAPI
* MongoDB

---

