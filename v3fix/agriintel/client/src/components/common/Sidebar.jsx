import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Sprout, TrendingUp, FlaskConical,
  Bug, CloudSun, ShoppingCart, Droplets,
  History, Info, Mail, Leaf, User
} from 'lucide-react'

const navItems = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard',         color: '#4ade80' },
  { to: '/crop',       icon: Sprout,          label: 'Crop Advisor',       color: '#34d399' },
  { to: '/yield',      icon: TrendingUp,      label: 'Yield Advisor',      color: '#6ee7b7' },
  { to: '/fertilizer', icon: FlaskConical,    label: 'Fertilizer Advisor', color: '#a3e635' },
  { to: '/disease',    icon: Bug,             label: 'Disease Advisor',    color: '#f87171' },
  { to: '/weather',    icon: CloudSun,        label: 'Weather Advisor',    color: '#60a5fa' },
  { to: '/market',     icon: ShoppingCart,    label: 'Market Advisor',     color: '#ecc46a' },
  { to: '/irrigation', icon: Droplets,        label: 'Irrigation Advisor', color: '#38bdf8' },
  { divider: true },
  { to: '/history',    icon: History,         label: 'History',            color: '#a78bfa' },
  { to: '/profile',    icon: User,            label: 'My Profile',         color: '#4ade80' },
  { to: '/about',      icon: Info,            label: 'About',              color: '#4ade80' },
  { to: '/contact',    icon: Mail,            label: 'Contact',            color: '#4ade80' },
]

export default function Sidebar({ open }) {
  const { user }    = useAuth()
  const { pathname } = useLocation()

  return (
    <aside
      style={{
        width: open ? 256 : 0,
        overflow: 'hidden',
        transition: 'width 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        background: 'linear-gradient(180deg,rgba(8,12,6,0.99) 0%,rgba(6,9,4,1) 100%)',
        borderRight: '1px solid rgba(22,101,52,0.13)',
      }}
    >
      {/* Logo */}
      <div style={{ padding: '20px 16px', flexShrink: 0, borderBottom: '1px solid rgba(22,101,52,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 12, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#16a34a,#14532d)', boxShadow: '0 0 16px rgba(22,163,74,0.3)' }}>
            <Leaf size={16} color="white" />
          </div>
          <div>
            <p style={{ color: '#e8f5e9', fontWeight: 700, fontSize: 15, margin: 0, fontFamily: 'Playfair Display, serif' }}>AgriIntel</p>
            <p style={{ color: 'rgba(134,239,172,0.35)', fontSize: 11, margin: 0 }}></p>
          </div>
        </div>
      </div>

      {/* User card */}
      {user && (
        <div style={{ margin: '12px', padding: '10px 12px', borderRadius: 12, background: 'rgba(22,101,52,0.08)', border: '1px solid rgba(22,101,52,0.12)', flexShrink: 0 }}>
          <p style={{ color: '#86efac', fontSize: 12, fontWeight: 600, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</p>
          <p style={{ color: 'rgba(134,239,172,0.35)', fontSize: 11, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.location || user.email}</p>
        </div>
      )}

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '8px 12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {navItems.map((item, i) => {
          if (item.divider) return (
            <div key={i} style={{ margin: '8px 0', borderTop: '1px solid rgba(22,101,52,0.1)' }} />
          )
          const Icon     = item.icon
          // Use exact match for dashboard, prefix match for others
          const isActive = item.to === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(item.to)

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 12px',
                borderRadius: 12,
                textDecoration: 'none',
                fontSize: 13,
                fontWeight: 500,
                transition: 'background 0.15s, color 0.15s',
                background:   isActive ? 'rgba(22,101,52,0.18)' : 'transparent',
                border:       isActive ? '1px solid rgba(22,101,52,0.25)' : '1px solid transparent',
                color:        isActive ? '#bbf7d0' : 'rgba(134,239,172,0.4)',
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'rgba(22,101,52,0.1)'; e.currentTarget.style.color = 'rgba(134,239,172,0.75)' } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(134,239,172,0.4)' } }}
            >
              <Icon size={16} style={{ color: item.color, flexShrink: 0 }} />
              <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(22,101,52,0.1)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', animation: 'pulse 2s infinite' }} />
          <span style={{ color: 'rgba(134,239,172,0.3)', fontSize: 11 }}>All systems online</span>
        </div>
        <p style={{ color: 'rgba(134,239,172,0.18)', fontSize: 11, margin: '4px 0 0' }}>AgriIntel v3.0</p>
      </div>

      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </aside>
  )
}
