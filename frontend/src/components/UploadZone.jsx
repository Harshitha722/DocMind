import { useState, useRef } from 'react'
import { uploadPDF } from '../utils/api'

const styles = {
  wrap: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    height: '100%', padding: '2rem',
  },
  heading: {
    fontFamily: 'var(--font-head)', fontSize: '2.6rem',
    color: 'var(--text)', marginBottom: '0.4rem', textAlign: 'center',
  },
  sub: {
    color: 'var(--text2)', marginBottom: '2.5rem',
    fontSize: '0.95rem', textAlign: 'center',
  },
  zone: active => ({
    width: '100%', maxWidth: 480,
    border: `1.5px dashed ${active ? 'var(--accent)' : 'var(--border2)'}`,
    borderRadius: 'var(--radius-lg)',
    background: active ? 'rgba(200,169,110,0.06)' : 'var(--bg2)',
    padding: '3rem 2rem',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: '1rem', cursor: 'pointer',
    transition: 'all 0.2s',
  }),
  icon: { fontSize: '2.5rem', lineHeight: 1 },
  zoneText: { color: 'var(--text2)', fontSize: '0.9rem', textAlign: 'center' },
  bold: { color: 'var(--accent)', fontWeight: 500 },
  btn: {
    marginTop: '0.5rem',
    background: 'var(--accent)', color: '#1a1500',
    border: 'none', borderRadius: 'var(--radius)',
    padding: '0.65rem 2rem', fontWeight: 500,
    fontSize: '0.9rem', transition: 'opacity 0.15s',
  },
  bar: {
    width: '100%', maxWidth: 480, height: 4,
    background: 'var(--bg3)', borderRadius: 4,
    marginTop: '1.5rem', overflow: 'hidden',
  },
  fill: pct => ({
    height: '100%', width: `${pct}%`,
    background: 'var(--accent)', borderRadius: 4,
    transition: 'width 0.2s',
  }),
  status: { marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text2)' },
  error:  { marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--red)'   },
}

export default function UploadZone({ onReady }) {
  const [dragging, setDragging] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status,   setStatus]   = useState('')
  const [error,    setError]    = useState('')
  const inputRef = useRef()

  const process = async file => {
    if (!file || !file.name.endsWith('.pdf')) {
      setError('Please select a valid PDF file.')
      return
    }
    setError('')
    setStatus('Uploading…')
    setProgress(0)
    try {
      const res = await uploadPDF(file, p => {
        setProgress(p)
        if (p === 100) setStatus('Processing & embedding… this may take 10–20s')
      })
      setStatus('Ready!')
      onReady({ sessionId: res.data.session_id, filename: res.data.filename })
    } catch (e) {
      setError(e.response?.data?.detail || 'Upload failed. Is the backend running?')
      setStatus('')
    }
  }

  const onDrop = e => {
    e.preventDefault(); setDragging(false)
    process(e.dataTransfer.files[0])
  }

  return (
    <div style={styles.wrap}>
      <h1 style={styles.heading}>Chat with your PDF</h1>
      <p style={styles.sub}>Upload a document — ask anything, get answers with page references.</p>

      <div
        style={styles.zone(dragging)}
        onClick={() => inputRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <span style={styles.icon}>📄</span>
        <p style={styles.zoneText}>
          <span style={styles.bold}>Click to upload</span> or drag & drop a PDF here
        </p>
        <button style={styles.btn} onClick={e => { e.stopPropagation(); inputRef.current.click() }}>
          Choose PDF
        </button>
        <input
          ref={inputRef} type="file" accept=".pdf" hidden
          onChange={e => process(e.target.files[0])}
        />
      </div>

      {status && (
        <>
          <div style={styles.bar}><div style={styles.fill(progress)} /></div>
          <p style={styles.status}>{status}</p>
        </>
      )}
      {error && <p style={styles.error}>{error}</p>}
    </div>
  )
}