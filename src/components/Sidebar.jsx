import { LayoutDashboard, FilePlus2, Music2 } from 'lucide-react'

const items = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'create', label: 'Create Presentation', icon: FilePlus2 },
]

export default function Sidebar({ page, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <img src="/assets/church-logo.png" alt="Philadelphia Church logo" />
        <div>
          <strong>PHILADELPHIA CHURCH</strong>
          <span>KGF • SERVING SINCE 1955</span>
        </div>
      </div>
      <nav>
        {items.map(({ id, label, icon: Icon }) => (
          <button key={id} className={page === id ? 'nav active' : 'nav'} onClick={() => onNavigate(id)}>
            <Icon size={18} /> {label}
          </button>
        ))}
      </nav>
      <div className="side-foot"><Music2 size={16} /> WorshipFlow</div>
    </aside>
  )
}
