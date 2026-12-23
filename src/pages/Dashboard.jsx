import { FilePlus2, Trash2, RotateCcw, Presentation, Library, Clock } from 'lucide-react'

export default function Dashboard({ songs, total, onCreate, onReuse, onDelete }) {
  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>Welcome to WorshipFlow</h1>
          <p>Paste Tamil + Tanglish lyrics and get a projector‑ready PowerPoint for Philadelphia Church, KGF — in seconds.</p>
          <button className="btn gold lg" onClick={onCreate}><FilePlus2 size={18} /> Create New Presentation</button>
        </div>
        <img src="/assets/church-logo.png" alt="" />
      </section>

      <section className="stats">
        <div className="card stat"><Presentation size={22} /><div><b>{total}</b><span>Presentations generated</span></div></div>
        <div className="card stat"><Library size={22} /><div><b>{songs.length}</b><span>Saved songs</span></div></div>
      </section>

      <section>
        <div className="card">
          <div className="card-head"><h3><Clock size={16} /> Recent presentations</h3></div>
          {songs.length === 0 && <p className="muted">No songs yet. Your downloaded or saved songs will appear here.</p>}
          <ul className="songs">
            {songs.slice(0, 8).map((s) => (
              <li key={s.id}>
                <div>
                  <strong>{s.title || 'Untitled song'}</strong>
                  <span>{s.stanzas} slide{s.stanzas === 1 ? '' : 's'} · {new Date(s.savedAt).toLocaleDateString()}</span>
                </div>
                <div className="actions">
                  <button className="btn ghost sm" onClick={() => onReuse(s)}><RotateCcw size={14} /> Reuse</button>
                  <button className="btn danger sm" onClick={() => onDelete(s.id)} aria-label="Delete song"><Trash2 size={14} /></button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
