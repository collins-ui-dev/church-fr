import { useCallback, useEffect, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Toast from './components/Toast.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Create from './pages/Create.jsx'
import { getDefaults } from './services/api.js'
import { getSongs, getTotal, deleteSong } from './services/storage.js'

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [meta, setMeta] = useState(null)
  const [offline, setOffline] = useState(false)
  const [songs, setSongs] = useState(getSongs())
  const [total, setTotal] = useState(getTotal())
  const [draft, setDraft] = useState({ key: 0 })
  const [toast, setToast] = useState(null)

  const notify = useCallback((type, message) => {
    setToast({ type, message })
    setTimeout(() => setToast((t) => (t?.message === message ? null : t)), 5000)
  }, [])

  const load = useCallback(() => {
    getDefaults().then((m) => { setMeta(m); setOffline(false) }).catch(() => setOffline(true))
  }, [])
  useEffect(load, [load])

  const refresh = () => { setSongs(getSongs()); setTotal(getTotal()) }
  const create = (d = {}) => { setDraft({ ...d, key: Date.now() }); setPage('create') }

  return (
    <div className="shell">
      <Sidebar page={page} onNavigate={(p) => (p === 'create' ? create() : setPage(p))} />
      <main>
        {offline && (
          <div className="msg bad banner">
            The WorshipFlow backend is not running. Start it with <code>python app.py</code> in the backend folder, then{' '}
            <button className="link" onClick={load}>retry</button>.
          </div>
        )}
        {!meta && !offline && <p className="muted pad">Loading…</p>}
        {meta && page === 'dashboard' && (
          <Dashboard songs={songs} total={total} onCreate={() => create()} onReuse={create}
            onDelete={(id) => { setSongs(deleteSong(id)); notify('success', 'Song deleted.') }} />
        )}
        {meta && page === 'create' && <Create key={draft.key} draft={draft} meta={meta} notify={notify} onSaved={refresh} />}
      </main>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
