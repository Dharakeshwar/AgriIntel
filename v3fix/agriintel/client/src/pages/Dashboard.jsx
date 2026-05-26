import { useState, useEffect } from 'react'
import { Sprout, Bug, CloudSun, ShoppingCart, Droplets, TrendingUp, FlaskConical, Clock, ArrowRight, Activity } from 'lucide-react'
import StatCard from '../components/cards/StatCard'
import { getHistory } from '../services/api'
import { Link } from 'react-router-dom'

const quickLinks = [
  { to: '/crop',       icon: Sprout,       label: 'Crop',        color: 'green' },
  { to: '/disease',    icon: Bug,          label: 'Disease',     color: 'red'   },
  { to: '/weather',    icon: CloudSun,     label: 'Weather',     color: 'blue'  },
  { to: '/market',     icon: ShoppingCart, label: 'Market',      color: 'earth' },
  { to: '/yield',      icon: TrendingUp,   label: 'Yield',       color: 'green' },
  { to: '/fertilizer', icon: FlaskConical, label: 'Fertilizer',  color: 'green' },
  { to: '/irrigation', icon: Droplets,     label: 'Irrigation',  color: 'blue'  },
]

const typeColors = {
  crop: '#4ade80', yield: '#34d399', fertilizer: '#a3e635',
  disease: '#f87171', weather: '#60a5fa', market: '#ecc46a', irrigation: '#38bdf8',
}

export default function Dashboard() {
  const [history, setHistory] = useState([])
  const [counts, setCounts]   = useState({})

  useEffect(() => {
    getHistory()
      .then(r => {
        const items = r.data || []
        setHistory(items.slice(0, 6))
        const c = {}
        items.forEach(i => { c[i.type] = (c[i.type] || 0) + 1 })
        setCounts(c)
      })
      .catch(() => {})
  }, [])

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="section-title">Dashboard</h1>
        <p className="section-sub">Your agriculture intelligence command center</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Bug}          label="Disease Scans"     value={counts.disease || '0'}    sub="CNN-powered detection"    color="red"   />
        <StatCard icon={Sprout}       label="Crop Analyses"     value={counts.crop || '0'}        sub="Soil-based advisory"      color="green" />
        <StatCard icon={ShoppingCart} label="Market Queries"    value={counts.market || '0'}      sub="Live mandi data"          color="earth" />
        <StatCard icon={Droplets}     label="Irrigation Checks" value={counts.irrigation || '0'}  sub="Smart scheduling"         color="blue"  />
      </div>

      {/* Quick Access */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold" style={{ color: '#e8f5e9' }}>Quick Access</h2>
          <div className="flex items-center gap-1.5">
            <Activity size={13} style={{ color: 'rgba(134,239,172,0.4)' }} />
            <span className="text-xs" style={{ color: 'rgba(134,239,172,0.4)' }}>All modules online</span>
          </div>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
          {quickLinks.map(({ to, icon: Icon, label, color }) => {
            const iconColors = { green: '#4ade80', red: '#f87171', blue: '#60a5fa', earth: '#ecc46a' }
            return (
              <Link key={to} to={to}
                className="card flex flex-col items-center gap-2.5 py-5 text-center transition-all duration-200 hover:scale-105 group"
                style={{ padding: '20px 8px' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(22,101,52,0.1)', border: '1px solid rgba(22,101,52,0.15)' }}>
                  <Icon size={18} style={{ color: iconColors[color] || '#4ade80' }} />
                </div>
                <span className="text-xs font-medium leading-tight" style={{ color: 'rgba(134,239,172,0.5)' }}>{label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold" style={{ color: '#e8f5e9' }}>Recent Activity</h2>
          <Link to="/history" className="flex items-center gap-1 text-xs transition-all hover:gap-2"
            style={{ color: 'rgba(134,239,172,0.45)' }}>
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {history.length === 0 ? (
          <div className="card flex flex-col items-center justify-center py-14"
            style={{ color: 'rgba(134,239,172,0.25)' }}>
            <Clock size={36} className="mb-3 opacity-40" />
            <p className="text-sm">No activity yet. Start using an advisor module.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {history.map((h) => (
              <div key={h._id} className="card flex items-center justify-between py-3.5" style={{ padding: '14px 20px' }}>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: typeColors[h.type] || '#4ade80', boxShadow: `0 0 8px ${typeColors[h.type] || '#4ade80'}` }} />
                  <div>
                    <p className="text-sm font-medium capitalize" style={{ color: '#bbf7d0' }}>{h.type} Analysis</p>
                    <p className="text-xs mt-0.5" style={{ color: 'rgba(134,239,172,0.35)' }}>
                      {h.summary || 'Analysis completed'} · {new Date(h.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className="badge-success capitalize shrink-0">{h.status || 'done'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
