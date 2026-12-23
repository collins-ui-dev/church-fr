import { CheckCircle2, AlertTriangle, X } from 'lucide-react'

export default function Toast({ toast, onClose }) {
  if (!toast) return null
  const ok = toast.type === 'success'
  return (
    <div className={`toast ${ok ? 'ok' : 'bad'}`} role="status">
      {ok ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
      <span>{toast.message}</span>
      <button onClick={onClose} aria-label="Close"><X size={16} /></button>
    </div>
  )
}
