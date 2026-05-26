import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react'

const types = {
  success: {
    icon: CheckCircle,
    style: { background: 'rgba(14,68,36,0.25)', border: '1px solid rgba(34,197,94,0.18)' },
    iconColor: '#4ade80', textColor: '#bbf7d0',
  },
  warning: {
    icon: AlertTriangle,
    style: { background: 'rgba(78,43,8,0.3)', border: '1px solid rgba(212,137,26,0.22)' },
    iconColor: '#ecc46a', textColor: '#fde68a',
  },
  danger: {
    icon: XCircle,
    style: { background: 'rgba(83,13,13,0.3)', border: '1px solid rgba(239,68,68,0.2)' },
    iconColor: '#f87171', textColor: '#fecaca',
  },
  info: {
    icon: Info,
    style: { background: 'rgba(15,30,80,0.3)', border: '1px solid rgba(59,130,246,0.2)' },
    iconColor: '#60a5fa', textColor: '#bfdbfe',
  },
}

export default function AdviceCard({ type = 'info', title, children }) {
  const t = types[type] || types.info
  const Icon = t.icon
  return (
    <div className="rounded-2xl p-4 flex gap-3 animate-slide-up" style={t.style}>
      <Icon size={18} className="shrink-0 mt-0.5" style={{ color: t.iconColor }} />
      <div>
        {title && <p className="font-semibold text-sm mb-1" style={{ color: t.iconColor }}>{title}</p>}
        <div className="text-sm leading-relaxed" style={{ color: t.textColor }}>{children}</div>
      </div>
    </div>
  )
}
