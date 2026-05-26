import { useState } from 'react'
import { User, Save, Loader, LogOut, MapPin, Crop } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'

const CROPS = ['Rice','Wheat','Maize','Cotton','Tomato','Potato','Onion','Soybean','Groundnut','Mustard','Sugarcane','Barley']

export default function Profile() {
  const { user, logout, updateUser } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name:     user?.name     || '',
    phone:    user?.phone    || '',
    location: user?.location || '',
    farmSize: user?.farmSize || '',
    crops:    user?.crops    || [],
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError]     = useState('')

  const toggleCrop = (crop) => {
    setForm(f => ({
      ...f,
      crops: f.crops.includes(crop) ? f.crops.filter(c => c !== crop) : [...f.crops, crop]
    }))
  }

  const save = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setSuccess(false)
    try {
      const res = await api.put('/auth/profile', form)
      updateUser(res.data)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    } finally { setLoading(false) }
  }

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title flex items-center gap-2">
          <User size={24} style={{ color: '#4ade80' }} /> My Profile
        </h1>
        <p className="section-sub">Manage your account and farm details</p>
      </div>

      {/* User card */}
      <div className="card flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white"
          style={{ background: 'linear-gradient(135deg,#16a34a,#14532d)', boxShadow: '0 0 20px rgba(22,163,74,0.3)' }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-display font-bold text-xl" style={{ color: '#e8f5e9' }}>{user?.name}</p>
          <p className="text-sm" style={{ color: 'rgba(134,239,172,0.45)' }}>{user?.email}</p>
          <span className="badge-success mt-1 capitalize">{user?.role}</span>
        </div>
        <button onClick={handleLogout}
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
          style={{ background: 'rgba(127,29,29,0.2)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(127,29,29,0.35)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(127,29,29,0.2)'}>
          <LogOut size={15} /> Logout
        </button>
      </div>

      {/* Edit form */}
      <form onSubmit={save} className="card space-y-4">
        <h3 className="font-semibold" style={{ color: '#bbf7d0' }}>Farm Information</h3>

        {success && (
          <div className="px-4 py-3 rounded-xl text-sm"
            style={{ background: 'rgba(14,68,36,0.3)', border: '1px solid rgba(34,197,94,0.2)', color: '#86efac' }}>
            ✅ Profile updated successfully!
          </div>
        )}
        {error && (
          <div className="px-4 py-3 rounded-xl text-sm"
            style={{ background: 'rgba(127,29,29,0.3)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}>
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Full Name</label>
            <input className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input-field" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+91 9999999999" />
          </div>
          <div>
            <label className="label">Location</label>
            <input className="input-field" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="City, State" />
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
        </div>

        <div>
          <label className="label">Crops You Grow</label>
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

        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          {loading ? <><Loader size={16} className="animate-spin" />Saving…</> : <><Save size={16} />Save Changes</>}
        </button>
      </form>
    </div>
  )
}
