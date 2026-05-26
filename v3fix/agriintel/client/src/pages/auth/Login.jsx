import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Leaf, Eye, EyeOff, Loader, LogIn } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

export default function Login() {
  const [form, setForm]       = useState({ email: '', password: '' })
  const [show, setShow]       = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const { login }             = useAuth()
  const navigate              = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await api.post('/auth/login', form)
      login(res.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: '#0a0c08', backgroundImage: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(22,101,52,0.18) 0%, transparent 60%)' }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg,#16a34a,#14532d)', boxShadow: '0 0 30px rgba(22,163,74,0.3)' }}>
            <Leaf size={26} className="text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold" style={{ color: '#e8f5e9' }}>Welcome Back</h1>
          <p className="text-sm mt-1" style={{ color: 'rgba(134,239,172,0.45)' }}>Sign in to AgriIntel Cloud AI</p>
        </div>

        {/* Card */}
        <div className="card">
          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm"
              style={{ background: 'rgba(127,29,29,0.3)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}>
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <input className="input-field" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input className="input-field pr-11" type={show ? 'text' : 'password'}
                  placeholder="Your password"
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'rgba(134,239,172,0.4)' }}>
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
              {loading ? <><Loader size={16} className="animate-spin" /> Signing in…</> : <><LogIn size={16} /> Sign In</>}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm" style={{ color: 'rgba(134,239,172,0.4)' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color: '#4ade80' }} className="font-medium hover:underline">
                Create one free
              </Link>
            </p>
          </div>
        </div>

        {/* Demo hint */}
        <div className="mt-4 text-center">
          <p className="text-xs" style={{ color: 'rgba(134,239,172,0.25)' }}>
            AgriIntel Cloud AI — Smart Agriculture Platform
          </p>
        </div>
      </div>
    </div>
  )
}
