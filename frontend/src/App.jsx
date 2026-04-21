import { useState } from 'react'
import UploadZone from './components/UploadZone'
import ChatWindow from './components/ChatWindow'

const layout = {
  outer: {
    height: '100vh',
    display: 'flex',
    background: 'var(--bg)',
  },
  sidebar: {
    width: 220,
    borderRight: '0.5px solid var(--border)',
    padding: '1.5rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    flexShrink: 0,
  },
  logo: {
    fontFamily: 'var(--font-head)',
    fontSize: '1.3rem',
    color: 'var(--accent)',
    marginBottom: '1rem',
    paddingBottom: '1rem',
    borderBottom: '0.5px solid var(--border)',
  },
  sideLabel: {
    fontSize: '0.7rem',
    color: 'var(--text3)',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    marginBottom: '0.25rem',
  },
  stackBadge: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '6px 10px',
    background: 'var(--bg2)',
    border: '0.5px solid var(--border)',
    borderRadius: '8px',
    fontSize: '0.78rem',
    color: 'var(--text2)',
    fontFamily: 'var(--font-mono)',
  },
  dot: color => ({
    width: 6, height: 6, borderRadius: '50%',
    background: color, flexShrink: 0,
  }),
  main: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
}

const STACK = [
  { label: 'React.js',  color: '#5b8dee' },
  { label: 'FastAPI',   color: '#4caf82' },
  { label: 'LangChain', color: '#c8a96e' },
  { label: 'ChromaDB',  color: '#d4537e' },
  { label: 'MongoDB',   color: '#4caf82' },
  { label: 'Groq',    color: '#888780' },
]

export default function App() {
  const [session, setSession] = useState(null)

  return (
    <div style={layout.outer}>
      <aside style={layout.sidebar}>
        <div style={layout.logo}>DocMind</div>
        <p style={layout.sideLabel}>Tech stack</p>
        {STACK.map(t => (
          <div key={t.label} style={layout.stackBadge}>
            <span style={layout.dot(t.color)} />
            {t.label}
          </div>
        ))}
        <div style={{ marginTop: 'auto', fontSize: '0.75rem', color: 'var(--text3)', lineHeight: 1.6 }}>
          RAG pipeline:<br/>
          Upload → Chunk → Embed → Store → Retrieve → Generate
        </div>
      </aside>

      <main style={layout.main}>
        {session
          ? <ChatWindow
              sessionId={session.sessionId}
              filename={session.filename}
              onReset={() => setSession(null)}
            />
          : <UploadZone onReady={setSession} />
        }
      </main>
    </div>
  )
}