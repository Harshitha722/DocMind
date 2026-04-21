import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const uploadPDF = (file, onProgress) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
  })
}

export const sendMessage = (session_id, question) =>
  api.post('/chat', { session_id, question })

export const getHistory = session_id =>
  api.get(`/history/${session_id}`)

export const getSessions = () =>
  api.get('/sessions')

export const deleteSession = session_id =>
  api.delete(`/session/${session_id}`)