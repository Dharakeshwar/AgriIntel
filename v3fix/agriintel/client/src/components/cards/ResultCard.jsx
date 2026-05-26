export default function ResultCard({ title, data = {} }) {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined && v !== null && v !== '')
  return (
    <div className="card animate-slide-up">
      {title && (
        <h3 className="font-display font-semibold text-lg mb-4" style={{ color: '#e8f5e9' }}>{title}</h3>
      )}
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {entries.map(([k, v]) => (
          <div key={k} className="rounded-xl px-4 py-3"
            style={{ background: 'rgba(6,9,4,0.6)', border: '1px solid rgba(22,101,52,0.12)' }}>
            <dt className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: 'rgba(134,239,172,0.4)' }}>
              {k.replace(/_/g, ' ')}
            </dt>
            <dd className="text-sm font-medium" style={{ color: '#bbf7d0' }}>{String(v)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
