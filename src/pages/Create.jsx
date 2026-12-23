import { useEffect, useMemo, useRef, useState } from 'react'
import { Sparkles, Eraser, RotateCcw, Download, Save, ChevronLeft, ChevronRight, Loader2, AlertTriangle, FileText } from 'lucide-react'
import SlideCanvas from '../components/SlideCanvas.jsx'
import SettingsPanel from '../components/SettingsPanel.jsx'
import { validate, downloadPptx } from '../services/api.js'
import { saveSong, bumpTotal } from '../services/storage.js'

const EXAMPLE = `கர்த்தரின் சித்தம் செய்திட நித்தம்
தத்தம் செய்தே என்னை அர்ப்பணித்தேன்
Kartharin Siththam Seidhida Niththam
Thatham Seidhey Ennai Arpaniththen

இயேசு அல்லா ஆசை இப்பூவில் வேறே இல்லை
என்றும் எனக்கவர் ஆதரவே
Yesu Allaa Aasai Ippoovil Vere Illai
Endrum Enakkavar Aadharave`

export default function Create({ draft, meta, notify, onSaved }) {
  const [title, setTitle] = useState(draft.title || '')
  const [lyrics, setLyrics] = useState(draft.lyrics || '')
  const [settings, setSettings] = useState({ ...meta.defaults, ...(draft.settings || {}) })
  const [check, setCheck] = useState(null)
  const [slides, setSlides] = useState([])
  const [generated, setGenerated] = useState(false)
  const [sel, setSel] = useState(0)
  const [busy, setBusy] = useState(false)
  const previewRef = useRef(null)

  // live validation (debounced) – also refreshes the preview after any change
  useEffect(() => {
    if (!lyrics.trim()) { setCheck(null); return }
    const t = setTimeout(() => {
      validate(lyrics, settings).then(setCheck).catch(() => notify('error', 'Cannot reach the WorshipFlow server. Start the backend (see README).'))
    }, 350)
    return () => clearTimeout(t)
  }, [lyrics, settings]) // eslint-disable-line

  useEffect(() => {
    if (generated && check?.valid) { setSlides(check.slides); setSel((s) => Math.min(s, check.slides.length - 1)) }
  }, [check, generated])

  const stale = useMemo(() => generated && check && !check.valid, [generated, check])

  async function generate() {
    if (!lyrics.trim()) return notify('error', 'Please paste the song lyrics first.')
    try {
      const res = await validate(lyrics, settings)
      setCheck(res)
      if (!res.valid) return notify('error', 'Some stanzas need fixing — see the red messages.')
      setSlides(res.slides); setGenerated(true); setSel(0)
      setTimeout(() => previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    } catch { notify('error', 'Cannot reach the WorshipFlow server. Start the backend (see README).') }
  }

  async function download() {
    if (!title.trim()) return notify('error', 'Please enter the song title (it becomes the file name).')
    setBusy(true)
    try {
      const name = await downloadPptx(title.trim(), lyrics, settings)
      saveSong({ title: title.trim(), lyrics, settings, stanzas: check?.slide_count || slides.length })
      onSaved(bumpTotal())
      notify('success', `Downloaded ${name}`)
    } catch (e) { notify('error', e.message) } finally { setBusy(false) }
  }

  function save() {
    if (!title.trim() || !lyrics.trim()) return notify('error', 'Enter a title and lyrics to save.')
    saveSong({ title: title.trim(), lyrics, settings, stanzas: check?.slide_count || 0 })
    onSaved(); notify('success', 'Song saved on this computer.')
  }

  function resetAll() {
    setTitle(''); setLyrics(''); setSettings(meta.defaults); setCheck(null); setSlides([]); setGenerated(false); setSel(0)
  }

  const cur = slides[sel]
  return (
    <div className="page">
      <h1 className="page-title">Create Presentation</h1>
      <div className="create-grid">
        <div className="card">
          <label className="field"><span>Song title</span>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Kartharin Siththam" />
          </label>
          <label className="field"><span>Lyrics <small>(2 lines = 1 Tamil + 1 Tanglish · 4 lines = 2 + 2 · 8 lines = 4 + 4 → 2 slides · blank line between stanzas)</small></span>
            <textarea className="input lyrics" value={lyrics} onChange={(e) => setLyrics(e.target.value)} spellCheck={false}
              placeholder={EXAMPLE} />
          </label>

          <div className="status">
            {check && (
              <span className={`badge ${check.valid ? 'ok' : 'bad'}`}>
                {check.stanza_count} stanza{check.stanza_count === 1 ? '' : 's'} detected {check.valid && `→ ${check.slide_count} slide${check.slide_count === 1 ? '' : 's'}`}
              </span>
            )}
            <button className="link" onClick={() => setLyrics(EXAMPLE)}><FileText size={14} /> Use example</button>
          </div>
          {check?.errors?.map((e, i) => <div key={i} className="msg bad"><AlertTriangle size={16} />{e}</div>)}
          {check?.warnings?.map((e, i) => <div key={i} className="msg warn"><AlertTriangle size={16} />{e}</div>)}

          <div className="btnrow">
            <button className="btn gold" onClick={generate}><Sparkles size={16} /> Generate Slides</button>
            <button className="btn ghost" onClick={() => setLyrics('')}><Eraser size={16} /> Clear lyrics</button>
            <button className="btn ghost" onClick={resetAll}><RotateCcw size={16} /> Reset</button>
          </div>
        </div>
        <SettingsPanel settings={settings} onChange={setSettings} meta={meta}
          onReset={() => { setSettings(meta.defaults); notify('success', 'Settings restored to the Philadelphia Church defaults.') }} />
      </div>

      <div ref={previewRef} />
      {cur && (
        <section className="card preview">
          <div className="card-head">
            <h3>Preview</h3>
            <div className="btnrow tight">
              <button className="btn ghost sm" onClick={save}><Save size={14} /> Save song</button>
              <button className="btn maroon" onClick={download} disabled={busy || stale}>
                {busy ? <><Loader2 size={16} className="spin" /> Generating…</> : <><Download size={16} /> Download PowerPoint</>}
              </button>
            </div>
          </div>
          {stale && <div className="msg warn"><AlertTriangle size={16} />Lyrics have errors — fix them to update the preview and download.</div>}
          <div className="preview-main">
            <SlideCanvas slide={cur} settings={settings} layout={meta.layout} className="big" />
            <div className="nav-row">
              <button className="btn ghost sm" disabled={sel === 0} onClick={() => setSel(sel - 1)}><ChevronLeft size={16} /> Previous slide</button>
              <strong>Slide {sel + 1} of {slides.length}</strong>
              <button className="btn ghost sm" disabled={sel === slides.length - 1} onClick={() => setSel(sel + 1)}>Next slide <ChevronRight size={16} /></button>
            </div>
          </div>
          <div className="thumbs">
            {slides.map((s, i) => (
              <div key={s.index} className="thumb">
                <SlideCanvas slide={s} settings={settings} layout={meta.layout} active={i === sel} onClick={() => setSel(i)} />
                <span>{i + 1}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
