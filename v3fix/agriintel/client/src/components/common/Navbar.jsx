import { Menu, Bell, Search, User, LogOut, ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import LanguageSwitcher from './LanguageSwitcher'

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout  = () => { setShowMenu(false); logout(); navigate('/login') }
  const handleProfile = () => { setShowMenu(false); navigate('/profile') }

  return (
    <header className="flex items-center justify-between px-6 py-3.5 shrink-0"
      style={{ background: 'rgba(8,12,6,0.95)', borderBottom: '1px solid rgba(22,101,52,0.15)', backdropFilter: 'blur(20px)', zIndex: 40, position: 'relative' }}>

      <div className="flex items-center gap-4">
        <button onClick={onMenuClick}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
          style={{ color: 'rgba(134,239,172,0.5)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(22,101,52,0.12)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <Menu size={18} />
        </button>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl"
          style={{ background: 'rgba(22,101,52,0.07)', border: '1px solid rgba(22,101,52,0.15)' }}>
          <Search size={13} style={{ color: 'rgba(134,239,172,0.3)' }} />
          <span className="text-xs" style={{ color: 'rgba(134,239,172,0.3)' }}>Search modules…</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Language Switcher */}
        <LanguageSwitcher />

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
          style={{ background: 'rgba(22,101,52,0.08)', border: '1px solid rgba(22,101,52,0.15)' }}>
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs font-mono" style={{ color: 'rgba(134,239,172,0.5)' }}>LIVE</span>
        </div>

        <button className="relative w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ color: 'rgba(134,239,172,0.45)' }}>
          <Bell size={16} />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ background: '#d4891a' }} />
        </button>

        <div className="relative" ref={menuRef}>
          <button onClick={() => setShowMenu(prev => !prev)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all"
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(22,101,52,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0"
              style={{ background: 'linear-gradient(135deg,#16a34a,#14532d)' }}>
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold leading-none" style={{ color: '#bbf7d0' }}>{user?.name?.split(' ')[0] || 'User'}</p>
              <p className="text-xs mt-0.5" style={{ color: 'rgba(134,239,172,0.35)' }}>{user?.location || 'Farmer'}</p>
            </div>
            <ChevronDown size={12} style={{ color: 'rgba(134,239,172,0.4)', transform: showMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-12 w-52 rounded-2xl py-2 z-50"
              style={{ background: 'rgba(8,12,6,0.98)', border: '1px solid rgba(22,101,52,0.22)', boxShadow: '0 20px 60px rgba(0,0,0,0.7)' }}>
              <div className="px-4 py-3 mb-1" style={{ borderBottom: '1px solid rgba(22,101,52,0.12)' }}>
                <p className="text-sm font-semibold" style={{ color: '#bbf7d0' }}>{user?.name}</p>
                <p className="text-xs mt-0.5" style={{ color: 'rgba(134,239,172,0.35)' }}>{user?.email}</p>
              </div>
              <button onClick={handleProfile}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm w-full text-left transition-all"
                style={{ color: 'rgba(134,239,172,0.7)' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(22,101,52,0.12)'; e.currentTarget.style.color = '#86efac' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(134,239,172,0.7)' }}>
                <User size={14} /> My Profile
              </button>
              <div style={{ borderTop: '1px solid rgba(22,101,52,0.1)', margin: '4px 8px' }} />
              <button onClick={handleLogout}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm w-full text-left transition-all"
                style={{ color: '#f87171' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(127,29,29,0.2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
