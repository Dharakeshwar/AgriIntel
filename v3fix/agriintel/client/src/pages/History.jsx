import { useState, useEffect } from 'react'
import { History as HistoryIcon, Trash2, Filter } from 'lucide-react'
import { getHistory, deleteHistory } from '../services/api'
import AdviceCard from '../components/cards/AdviceCard'

const TYPES = ['All','crop','yield','fertilizer','disease','weather','market','irrigation']

export default function History() {
  const [items, setItems]   = useState([])
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const r = await getHistory(filter === 'All' ? '' : filter)
      setItems(r.data || [])
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [filter])

  const remove = async (id) => {
    await deleteHistory(id).catch(() => {})
    setItems(items.filter(i => i._id !== id))
  }

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title flex items-center gap-2"><HistoryIcon size={24} className="text-forest-400" /> History</h1>
        <p className="section-sub">All your previous analyses and advisory results.</p>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter size={14} className="text-forest-600" />
        {TYPES.map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium capitalize transition-all duration-150
              ${filter === t ? 'bg-forest-700/40 text-forest-300 border border-forest-700/40' : 'text-forest-600 hover:text-forest-400 border border-transparent hover:border-forest-900/40'}`}>
            {t}
          </button>
        ))}
      </div>

      {loading && <div className="card py-12 text-center text-forest-700 text-sm">Loading history…</div>}
      {!loading && items.length === 0 && (
        <AdviceCard type="info">No history found for this filter.</AdviceCard>
      )}
      {!loading && items.map(item => (
        <div key={item._id} className="card flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="badge-success capitalize">{item.type}</span>
              <span className="text-xs text-forest-700">{new Date(item.createdAt).toLocaleString()}</span>
            </div>
            <p className="text-sm text-forest-300 truncate">{item.summary || JSON.stringify(item.input)}</p>
            {item.result?.advice && (
              <p className="text-xs text-forest-600 mt-1 line-clamp-2">{item.result.advice}</p>
            )}
          </div>
          <button onClick={() => remove(item._id)} className="text-forest-700 hover:text-red-400 transition-colors p-1 shrink-0">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
    </div>
  )
}
