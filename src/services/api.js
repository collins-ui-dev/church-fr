import axios from 'axios'

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 30000 })

export const getDefaults = () => http.get('/defaults').then((r) => r.data)
export const health = () => http.get('/health').then((r) => r.data)
export const validate = (lyrics, settings) =>
  http.post('/validate', { lyrics, settings }).then((r) => r.data)

export function safeFilename(title) {
  const t = (title || '').trim().replace(/[^\p{L}\p{N}\p{M}_\- ]+/gu, '').replace(/\s+/g, '_').slice(0, 80)
  return `${t || 'Song'}_WorshipFlow.pptx`
}

/** Ask Flask for the real .pptx and save it to the user's computer. */
export async function downloadPptx(title, lyrics, settings) {
  try {
    const res = await http.post('/generate', { title, lyrics, settings }, { responseType: 'blob' })
    const url = URL.createObjectURL(res.data)
    const a = document.createElement('a')
    a.href = url
    a.download = safeFilename(title)
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
    return a.download
  } catch (e) {
    let msg = 'Could not reach the WorshipFlow server. Is the backend running?'
    if (e.response?.data instanceof Blob) {
      try {
        const j = JSON.parse(await e.response.data.text())
        msg = (j.errors && j.errors.join(' ')) || j.error || msg
      } catch { /* keep default */ }
    }
    throw new Error(msg)
  }
}
