import { useState } from 'react'
import { Droplets, Loader } from 'lucide-react'
import { analyzeIrrigation, chatIrrigation } from '../services/api'
import AdviceCard from '../components/cards/AdviceCard'
import ResultCard from '../components/cards/ResultCard'
import ModuleChatbot from '../components/chatbot/ModuleChatbot'

const CROPS = ['Rice','Wheat','Maize','Cotton','Sugarcane','Soybean','Groundnut','Tomato','Potato','Onion']
const SOILS = ['Sandy','Loamy','Clay','Silt','Sandy Loam','Clay Loam']

export default function IrrigationAdvisor() {
  const [form, setForm]       = useState({ crop: '', soilType: '', location: '' })
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError(null); setResult(null)
    try { const r = await analyzeIrrigation(form); setResult(r.data) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title flex items-center gap-2"><Droplets size={24} className="text-blue-400" /> Irrigation Advisor</h1>
        <p className="section-sub">Smart irrigation scheduling based on soil type, crop, and weather forecast.</p>
      </div>

      <form onSubmit={submit} className="card grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="label">Crop</label>
          <select className="input-field" name="crop" value={form.crop} onChange={onChange} required>
            <option value="">Select crop</option>
            {CROPS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Soil Type</label>
          <select className="input-field" name="soilType" value={form.soilType} onChange={onChange} required>
            <option value="">Select soil</option>
            {SOILS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Location</label>
          <input className="input-field" name="location" placeholder="City, State" value={form.location} onChange={onChange} required />
        </div>
        <div className="sm:col-span-3">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <><Loader size={16} className="animate-spin" />Checking…</> : 'Check Irrigation Need'}
          </button>
        </div>
      </form>

      {error && <AdviceCard type="danger" title="Error">{error}</AdviceCard>}

      {result && (
        <div className="space-y-4 animate-slide-up">
          <AdviceCard
            type={result.action === 'Irrigate Now' ? 'warning' : result.action === 'Delay' ? 'success' : 'info'}
            title={`Action: ${result.action}`}
          >
            {result.reason}
          </AdviceCard>
          {result.warnings?.map((w, i) => <AdviceCard key={i} type="danger">{w}</AdviceCard>)}
          <ResultCard title="Irrigation Schedule" data={{
            'Recommended Action':   result.action,
            'Irrigation Window':    result.irrigationWindow,
            'Water Requirement':    result.waterRequirement,
            'Next Check':           result.nextCheck,
            'Expected Rainfall':    result.expectedRainfall,
            'Soil Moisture Status': result.soilMoistureStatus,
          }} />
        </div>
      )}

      <ModuleChatbot module="irrigation scheduling" chatFn={chatIrrigation} title="Irrigation Advisor" placeholder="Ask about irrigation timing or water requirements…" />
    </div>
  )
}
