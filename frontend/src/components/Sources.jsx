import { useState } from 'react'

const s = {
  wrap: { marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '6px' },
  pill: open => ({
    fontSize: '0.75rem',
    background: open ? 'rgba(91,141,238,0.18)' : 'rgba(91,141,238,0.08)',
    color: 'var(--blue)',
    border: '0.5px solid rgba(91,141,238,0.3)',
    borderRadius: '6px',
    padding: '3px 10px',
    cursor: 'pointer',
    transition: 'background 0.15s',
  }),
  snippet: {
    marginTop: '4px', width: '100%',
    background: 'var(--bg3)', borderRadius: '8px',
    padding: '0.6rem 0.8rem',
    fontSize: '0.78rem', color: 'var(--text2)',
    lineHeight: 1.6,
    borderLeft: '2px solid var(--blue)',
    animation: 'fadeUp 0.15s ease',
  },
}

export default function Sources({ sources }) {
  const [open, setOpen] = useState(null)
  if (!sources?.length) return null
  return (
    <div style={s.wrap}>
      {sources.map((src, i) => (
        <div key={i}>
          <span style={s.pill(open === i)} onClick={() => setOpen(open === i ? null : i)}>
            p.{src.page}
          </span>
          {open === i && (
            <div style={s.snippet}>"{src.snippet}…"</div>
          )}
        </div>
      ))}
    </div>
  )
}