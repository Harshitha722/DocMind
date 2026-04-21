import { useState, useRef, useEffect } from 'react'
import { sendMessage } from '../utils/api'
import Sources from './Sources'

const s = {
  shell: {
    display: 'flex', flexDirection: 'column',
    height: '100%', overflow: 'hidden',
  },
  header: {
    padding: '1rem 1.5rem',
    borderBottom: '0.5px solid var(--border)',
    display: 'flex', alignItems: 'center', gap: '0.75rem',
    flexShrink: 0,
  },
  fileTag: {
    background: 'var(--bg3)',
    border: '0.5px solid var(--border2)',
    borderRadius: '6px',
    padding: '3px 10px',
    fontSize: '0.8rem', color: 'var(--accent)',
    fontFamily: 'var(--font-mono)',
    maxWidth: 280, overflow: 'hidden',
    textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  newBtn: {
    marginLeft: 'auto',
    background: 'transparent',
    border: '0.5px solid var(--border2)',
    color: 'var(--text2)',
    borderRadius: '6px',
    padding: '4px 12px',
    fontSize: '0.8rem',
  },
  msgs: {
    flex: 1, overflowY: 'auto',
    padding: '1.5rem',
    display: 'flex', flexDirection: 'column', gap: '1.25rem',
  },
  bubble: role => ({
    maxWidth: '78%',
    alignSelf: role === 'user' ? 'flex-end' : 'flex-start',
    animation: 'fadeUp 0.2s ease',
  }),
  bubbleInner: role => ({
    background: role === 'user' ? 'var(--accent)' : 'var(--bg2)',
    color: role === 'user' ? '#1a1500' : 'var(--text)',
    borderRadius: role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
    padding: '0.75rem 1rem',
    fontSize: '0.9rem', lineHeight: 1.65,
    border: role === 'user' ? 'none' : '0.5px solid var(--border)',
    fontWeight: role === 'user' ? 500 : 400,
  }),
  thinking: {
    alignSelf: 'flex-start',
    background: 'var(--bg2)',
    border: '0.5px solid var(--border)',
    borderRadius: '14px 14px 14px 4px',
    padding: '0.75rem 1rem',
    display: 'flex', gap: '5px', alignItems: 'center',
  },
  dot: i => ({
    width: 6, height: 6, borderRadius: '50%',
    background: 'var(--text3)',
    animation: `pulse 1.2s ${i * 0.2}s infinite`,
  }),
  inputRow: {
    padding: '1rem 1.5rem',
    borderTop: '0.5px solid var(--border)',
    display: 'flex', gap: '0.75rem', flexShrink: 0,
  },
  input: {
    flex: 1,
    background: 'var(--bg2)',
    border: '0.5px solid var(--border2)',
    borderRadius: 'var(--radius)',
    color: 'var(--text)',
    padding: '0.7rem 1rem',
    fontSize: '0.9rem',
    outline: 'none',
  },
  sendBtn: disabled => ({
    background: disabled ? 'var(--bg3)' : 'var(--accent)',
    color: disabled ? 'var(--text3)' : '#1a1500',
    border: 'none',
    borderRadius: 'var(--radius)',
    padding: '0 1.2rem',
    fontWeight: 500,
    fontSize: '0.9rem',
    cursor: disabled ? 'not-allowed' : 'pointer',
  }),
  empty: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    gap: '0.5rem', color: 'var(--text3)', fontSize: '0.9rem',
  },
}

const SUGGESTIONS = [
  'What is this document about?',
  'Summarise the key points',
  'What are the main conclusions?',
  'List any dates or deadlines mentioned',
]

export default function ChatWindow({ sessionId, filename, onReset }) {
  const [messages, setMessages] = useState([])
  const [input,    setInput]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const ask = async question => {
    const q = question || input.trim()
    if (!q || loading) return
    setInput('')
    setMessages(m => [...m, { role: 'user', content: q }])
    setLoading(true)
    try {
      const res = await sendMessage(sessionId, q)
      setMessages(m => [...m, {
        role: 'assistant',
        content: res.data.answer,
        sources: res.data.sources,
      }])
    } catch (e) {
      setMessages(m => [...m, {
        role: 'assistant',
        content: '⚠ Error: ' + (e.response?.data?.detail || 'Something went wrong.'),
      }])
    }
    setLoading(false)
  }

  return (
    <div style={s.shell}>
      <div style={s.header}>
        <span style={{ fontSize: '1.1rem', fontFamily: 'var(--font-head)', color: 'var(--text)' }}>
          PDF Chat
        </span>
        <span style={s.fileTag}>📄 {filename}</span>
        <button style={s.newBtn} onClick={onReset}>+ New PDF</button>
      </div>

      <div style={s.msgs}>
        {messages.length === 0 && (
          <div style={s.empty}>
            <p>Ask anything about your document</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '1rem', justifyContent: 'center' }}>
              {SUGGESTIONS.map(suggestion => (
                <button
                  key={suggestion}
                  onClick={() => ask(suggestion)}
                  style={{
                    background: 'var(--bg2)', border: '0.5px solid var(--border2)',
                    color: 'var(--text2)', borderRadius: '20px',
                    padding: '6px 14px', fontSize: '0.8rem', cursor: 'pointer',
                  }}
                >{suggestion}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} style={s.bubble(m.role)}>
            <div style={s.bubbleInner(m.role)}>{m.content}</div>
            {m.role === 'assistant' && m.sources?.length > 0 && (
              <Sources sources={m.sources} />
            )}
          </div>
        ))}

        {loading && (
          <div style={s.thinking}>
            {[0,1,2].map(i => <div key={i} style={s.dot(i)} />)}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={s.inputRow}>
        <input
          style={s.input}
          placeholder="Ask a question about the PDF…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && ask()}
          disabled={loading}
        />
        <button
          style={s.sendBtn(!input.trim() || loading)}
          onClick={() => ask()}
          disabled={!input.trim() || loading}
        >
          Send
        </button>
      </div>
    </div>
  )
}