export default function StatCard({ icon: Icon, label, value, sub, color = 'green' }) {
  const colors = {
    green: { bg: 'rgba(20,83,45,0.2)',  border: 'rgba(34,197,94,0.18)',  icon: '#4ade80',  glow: 'rgba(34,197,94,0.1)'  },
    earth: { bg: 'rgba(78,43,8,0.2)',   border: 'rgba(212,137,26,0.18)', icon: '#ecc46a',  glow: 'rgba(212,137,26,0.1)' },
    red:   { bg: 'rgba(127,29,29,0.2)', border: 'rgba(239,68,68,0.18)',  icon: '#f87171',  glow: 'rgba(239,68,68,0.1)'  },
    blue:  { bg: 'rgba(30,58,138,0.2)', border: 'rgba(59,130,246,0.18)', icon: '#60a5fa',  glow: 'rgba(59,130,246,0.1)' },
    forest: { bg: 'rgba(20,83,45,0.2)', border: 'rgba(34,197,94,0.18)',  icon: '#4ade80',  glow: 'rgba(34,197,94,0.1)'  },
  }
  const c = colors[color] || colors.green
  return (
    <div className="card flex items-center gap-4 animate-slide-up">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: `0 0 20px ${c.glow}` }}>
        <Icon size={22} style={{ color: c.icon }} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-widest mb-0.5" style={{ color: 'rgba(134,239,172,0.45)' }}>{label}</p>
        <p className="text-2xl font-bold font-mono" style={{ color: '#e8f5e9' }}>{value}</p>
        {sub && <p className="text-xs mt-0.5 truncate" style={{ color: 'rgba(134,239,172,0.35)' }}>{sub}</p>}
      </div>
    </div>
  )
}
