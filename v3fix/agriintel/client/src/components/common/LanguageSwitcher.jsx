import { useState } from 'react'
import { Globe } from 'lucide-react'
import { useLang } from '../../context/LanguageContext'
import { LANGUAGES } from '../../i18n/translations'

export default function LanguageSwitcher() {
  const { lang, changeLang } = useLang()
  const [open, setOpen] = useState(false)
  const current = LANGUAGES.find(l => l.code === lang)

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 12px', borderRadius: 10, cursor: 'pointer',
          background: 'rgba(22,101,52,0.1)', border: '1px solid rgba(22,101,52,0.2)',
          color: '#86efac', fontSize: 12, fontWeight: 600,
        }}
      >
        <Globe size={13} />
        <span>{current?.flag} {current?.label}</span>
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 40, zIndex: 100,
          background: 'rgba(8,12,6,0.98)', border: '1px solid rgba(22,101,52,0.25)',
          borderRadius: 12, overflow: 'hidden', minWidth: 140,
          boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
        }}>
          {LANGUAGES.map(l => (
            <button key={l.code}
              onClick={() => { changeLang(l.code); setOpen(false) }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                width: '100%', padding: '10px 14px', border: 'none',
                cursor: 'pointer', fontSize: 13, textAlign: 'left',
                background: lang === l.code ? 'rgba(22,101,52,0.2)' : 'transparent',
                color: lang === l.code ? '#86efac' : 'rgba(134,239,172,0.6)',
                fontWeight: lang === l.code ? 600 : 400,
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(22,101,52,0.15)'}
              onMouseLeave={e => e.currentTarget.style.background = lang === l.code ? 'rgba(22,101,52,0.2)' : 'transparent'}
            >
              <span>{l.flag}</span> {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
