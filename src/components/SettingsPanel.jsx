import { RotateCcw } from 'lucide-react'

export default function SettingsPanel({ settings, onChange, onReset, meta }) {
  const set = (k, v) => onChange({ ...settings, [k]: v })
  const lim = meta.limits
  const themes = meta.layout.themes
  const pickTheme = (t) => onChange({ ...settings, theme: t.id, background: t.background, accent: t.accent, text_color: t.text_color, logo_color: t.logo_color })
  const setColor = (k, v) => onChange({ ...settings, [k]: v, theme: 'custom', ...(k === 'accent' ? { logo_color: v } : {}) })
  const slider = (key, label, step, unit = '') => (
    <label className="field">
      <span>{label}<b>{Number(settings[key]).toFixed(step < 1 ? 2 : 0)}{unit}</b></span>
      <input type="range" min={lim[key][0]} max={lim[key][1]} step={step} value={settings[key]}
        onChange={(e) => set(key, Number(e.target.value))} />
    </label>
  )
  return (
    <div className="card settings">
      <div className="card-head"><h3>Slide Settings</h3>
        <button className="btn ghost sm" onClick={onReset}><RotateCcw size={14} /> Reset to default</button>
      </div>
      <div className="field"><span>Colour theme</span></div>
      <div className="themes">
        {themes.map((t) => (
          <button key={t.id} type="button" title={t.name} aria-label={t.name} className={settings.theme === t.id ? 'swatch sel' : 'swatch'}
            style={{ background: `#${t.background}`, color: `#${t.accent}` }} onClick={() => pickTheme(t)}>
            <b>Aa</b><i style={{ background: `#${t.text_color}` }} />
          </button>
        ))}
      </div>
      <p className="hint tn">{themes.find((t) => t.id === settings.theme)?.name || 'Custom colours'}</p>
      {slider('tamil_size', 'Tamil font size', 1, ' pt')}
      {slider('tanglish_size', 'Tanglish font size', 1, ' pt')}
      {slider('line_spacing', 'Line spacing', 0.05, '×')}
      {slider('vertical_offset', 'Lyrics position (up ↔ down)', 0.05, ' in')}
      <div className="row2">
        <label className="field"><span>Tamil font</span>
          <select value={settings.tamil_font} onChange={(e) => set('tamil_font', e.target.value)}>
            {meta.tamil_fonts.map((f) => <option key={f}>{f}</option>)}
          </select></label>
        <label className="field"><span>Tanglish font</span>
          <select value={settings.tanglish_font} onChange={(e) => set('tanglish_font', e.target.value)}>
            {meta.latin_fonts.map((f) => <option key={f}>{f}</option>)}
          </select></label>
      </div>
      <div className="row3">
        <label className="field"><span>Background</span>
          <input type="color" value={`#${settings.background}`} onChange={(e) => setColor('background', e.target.value.slice(1).toUpperCase())} /></label>
        <label className="field"><span>Tamil / title</span>
          <input type="color" value={`#${settings.accent}`} onChange={(e) => setColor('accent', e.target.value.slice(1).toUpperCase())} /></label>
        <label className="field"><span>Tanglish</span>
          <input type="color" value={`#${settings.text_color}`} onChange={(e) => setColor('text_color', e.target.value.slice(1).toUpperCase())} /></label>
      </div>
      <label className="check">
        <input type="checkbox" checked={settings.show_logo} onChange={(e) => set('show_logo', e.target.checked)} /> Show church logo
      </label>
      <p className="hint">Long lines shrink automatically so text never overflows the slide.</p>
    </div>
  )
}
