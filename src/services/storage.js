const SONGS = 'worshipflow.songs'
const TOTAL = 'worshipflow.total'

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage full/blocked */ } }

export const getSongs = () => read(SONGS, [])
export const getTotal = () => read(TOTAL, 0)

export function saveSong({ title, lyrics, settings, stanzas }) {
  const songs = getSongs().filter((s) => !(s.title === title && s.lyrics === lyrics))
  songs.unshift({ id: Date.now().toString(36), title, lyrics, settings, stanzas, savedAt: new Date().toISOString() })
  write(SONGS, songs.slice(0, 50))
  return getSongs()
}
export function deleteSong(id) {
  write(SONGS, getSongs().filter((s) => s.id !== id))
  return getSongs()
}
export function bumpTotal() {
  const n = getTotal() + 1
  write(TOTAL, n)
  return n
}
