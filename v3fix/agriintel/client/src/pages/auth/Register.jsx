import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Leaf, Eye, EyeOff, Loader, UserPlus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const CROPS = ['Rice','Wheat','Maize','Cotton','Tomato','Potato','Onion','Soybean','Groundnut','Mustard','Sugarcane','Barley']

export default function Register() {
  const [form, setForm]       = useState({ name:'', email:'', password:'', phone:'', location:'', farmSize:'', crops:[] })
  const [show, setShow]       = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [step, setStep]       = useState(1)
  const { login }             = useAuth()
  const navigate              = useNavigate()

  const toggleCrop = (crop) => {
    setForm(f => ({
      ...f,
      crops: f.crops.includes(crop) ? f.crops.filter(c => c !== crop) : [...f.crops, crop]
    }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await api.post('/auth/register', form)
      login(res.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
      setStep(1)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8"
      style={{ background: '#0a0c08', backgroundImage: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(22,101,52,0.18) 0%, transparent 60%)' }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg,#16a34a,#14532d)', boxShadow: '0 0 30px rgba(22,163,74,0.3)' }}>
            <Leaf size={26} className="text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold" style={{ color: '#e8f5e9' }}>Create Account</h1>
          <p className="text-sm mt-1" style={{ color: 'rgba(134,239,172,0.45)' }}>Join AgriIntel Cloud AI — Free Forever</p>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center gap-2 mb-6">
          {[1,2].map(s => (
            <div key={s} className="flex-1 h-1 rounded-full transition-all duration-300"
              style={{ background: s <= step ? '#16a34a' : 'rgba(22,101,52,0.2)' }} />
          ))}
        </div>

        <div className="card">
          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm"
              style={{ background: 'rgba(127,29,29,0.3)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}>
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <p className="text-sm font-semibold mb-4" style={{ color: 'rgba(134,239,172,0.6)' }}>Step 1 — Basic Info</p>
              <div>
                <label className="label">Full Name</label>
                <input className="input-field" placeholder="Your name"
                  value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input-field" type="email" placeholder="you@example.com"
                  value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input className="input-field pr-11" type={show ? 'text' : 'password'}
                    placeholder="Min 6 characters"
                    value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
                  <button type="button" onClick={() => setShow(!show)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'rgba(134,239,172,0.4)' }}>
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Phone (optional)</label>
                <input className="input-field" placeholder="+91 9999999999"
                  value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
              </div>
              <button
                onClick={() => { if(form.name && form.email && form.password.length >= 6) setStep(2); else setError('Fill all required fields (password min 6 chars)') }}
                className="btn-primary w-full justify-center py-3">
                Continue →
              </button>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={submit} className="space-y-4">
              <p className="text-sm font-semibold mb-4" style={{ color: 'rgba(134,239,172,0.6)' }}>Step 2 — Farm Details</p>
              <div>
                <label className="label">Location (City, State)</label>
                <input className="input-field" placeholder="e.g. Coimbatore, Tamil Nadu"
                  value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
              </div>
              <div>
                <label className="label">Farm Size</label>
                <select className="input-field" value={form.farmSize} onChange={e => setForm({...form, farmSize: e.target.value})}>
                  <option value="">Select size</option>
                  <option>Less than 1 acre</option>
                  <option>1–5 acres</option>
                  <option>5–10 acres</option>
                  <option>10–50 acres</option>
                  <option>50+ acres</option>
                </select>
              </div>
              <div>
                <label className="label">Crops You Grow (select all)</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {CROPS.map(c => (
                    <button key={c} type="button" onClick={() => toggleCrop(c)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: form.crops.includes(c) ? 'rgba(22,101,52,0.35)' : 'rgba(22,101,52,0.08)',
                        border: `1px solid ${form.crops.includes(c) ? 'rgba(34,197,94,0.4)' : 'rgba(22,101,52,0.2)'}`,
                        color: form.crops.includes(c) ? '#86efac' : 'rgba(134,239,172,0.4)',
                      }}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 justify-center py-3">← Back</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center py-3">
                  {loading ? <><Loader size={16} className="animate-spin" /> Creating…</> : <><UserPlus size={16} /> Create Account</>}
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 text-center">
            <p className="text-sm" style={{ color: 'rgba(134,239,172,0.4)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#4ade80' }} className="font-medium hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
