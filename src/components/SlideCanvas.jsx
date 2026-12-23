// Renders a slide using the exact geometry returned by the backend layout engine
// (the same numbers python-pptx uses), so the preview matches the PowerPoint.
const PT = (pt) => `${(pt / 960) * 100}cqw` // slide is 960pt wide

export default function SlideCanvas({ slide, settings, layout, onClick, active, className = '' }) {
  const { slide_w: W, slide_h: H, header: h, colors, church_name, church_subtitle, logo_aspect, line_h } = layout
  const px = (v) => `${(v / W) * 100}%`
  const py = (v) => `${(v / H) * 100}%`
  const logoW = h.logo_h * logo_aspect
  const nameX = settings.show_logo ? h.logo_x + logoW + 0.25 : h.logo_x
  const tamilFam = `'${settings.tamil_font}', 'Noto Sans Tamil', 'Latha', sans-serif`
  const latinFam = `'${settings.tanglish_font}', Calibri, Arial, sans-serif`
  const box = (b) => ({ left: px(b.x), top: py(b.y), width: px(b.w), height: py(b.h) })

  return (
    <div
      className={`slide ${active ? 'active' : ''} ${onClick ? 'clickable' : ''} ${className}`}
      style={{ background: `#${settings.background}` }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
    >
      {settings.show_logo && (
        <div className="abs" style={{ left: px(h.logo_x), top: py(h.logo_y), width: px(logoW), height: py(h.logo_h), background: `#${settings.logo_color}`,
          WebkitMask: 'url(/assets/church-logo.png) center/contain no-repeat', mask: 'url(/assets/church-logo.png) center/contain no-repeat' }} role="img" aria-label="Church logo" />
      )}
      <div className="abs hdr-text" style={{ left: 0, width: '100%', top: py(h.logo_y), height: py(h.logo_h), alignItems: 'center' }}>
        <div style={{ fontFamily: `${h.name_font}, serif`, fontWeight: 700, color: `#${settings.accent}`, fontSize: PT(h.name_size), letterSpacing: PT(1) }}>{church_name}</div>
        <div style={{ fontFamily: `${h.sub_font}, sans-serif`, color: `#${settings.text_color}`, fontSize: PT(h.sub_size), letterSpacing: PT(2) }}>{church_subtitle}</div>
      </div>
      <div className="abs" style={{ left: px(h.logo_x), top: py(h.rule_y), width: px(W - 2 * h.logo_x), height: py(h.rule_h), background: `#${settings.accent}` }} />
      <div className="abs lyr" style={{ ...box(slide.boxes.tamil), fontFamily: tamilFam, fontWeight: 400, color: `#${settings.accent}`, fontSize: PT(slide.tamil_size), lineHeight: settings.line_spacing * line_h }}>
        {slide.tamil.map((l, i) => <div key={i}>{l}</div>)}
      </div>
      <div className="abs lyr" style={{ ...box(slide.boxes.tanglish), fontFamily: latinFam, color: `#${settings.text_color}`, fontSize: PT(slide.tanglish_size), lineHeight: settings.line_spacing * line_h }}>
        {slide.tanglish.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  )
}
