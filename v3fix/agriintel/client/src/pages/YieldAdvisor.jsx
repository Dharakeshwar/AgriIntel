import { useState } from 'react'
import { TrendingUp, Loader } from 'lucide-react'
import { analyzeYield } from '../services/api'
import AdviceCard        from '../components/cards/AdviceCard'
import ResultCard        from '../components/cards/ResultCard'
import ModuleChatbot     from '../components/chatbot/ModuleChatbot'
import SoilReportUpload  from '../components/cards/SoilReportUpload'

const CROPS  = ['Rice','Wheat','Maize','Cotton','Sugarcane','Soybean','Groundnut','Mustard','Barley','Jowar','Bajra','Lentil']
const SOILS  = ['Sandy','Loamy','Clay','Silt','Peat','Chalky','Sandy Loam','Clay Loam']
const STAGES = ['Germination','Vegetative','Flowering','Fruiting','Maturity']
const IRR    = ['Rainfed','Drip','Sprinkler','Flood','Furrow']

export default function YieldAdvisor() {
  const [form, setForm]     = useState({ crop:'', N:'', P:'', K:'', pH:'', irrigation:'', soilType:'', cropStage:'', location:'' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState(null)

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  // Auto-fill NPK from soil report
  const onExtracted = data => {
    setForm(f => ({
      ...f,
      N:  data.N  != null ? String(data.N)  : f.N,
      P:  data.P  != null ? String(data.P)  : f.P,
      K:  data.K  != null ? String(data.K)  : f.K,
      pH: data.pH != null ? String(data.pH) : f.pH,
    }))
  }

  const submit = async e => {
    e.preventDefault(); setLoading(true); setError(null); setResult(null)
    try { const r = await analyzeYield(form); setResult(r.data) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title flex items-center gap-2"><TrendingUp size={24} className="text-forest-400" /> Yield Advisor</h1>
        <p className="section-sub">Upload soil report or enter values manually to estimate your crop yield.</p>
      </div>

      {/* Soil Report Upload */}
      <SoilReportUpload onExtracted={onExtracted} />

      <form onSubmit={submit} className="card grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div>
          <label className="label">Crop</label>
          <select className="input-field" name="crop" value={form.crop} onChange={onChange} required>
            <option value="">Select crop</option>
            {CROPS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        {[
          { name:'N',  label:'N (kg/ha)' },
          { name:'P',  label:'P (kg/ha)' },
          { name:'K',  label:'K (kg/ha)' },
          { name:'pH', label:'Soil pH', step:'0.1' },
        ].map(f => (
          <div key={f.name}>
            <label className="label">{f.label}</label>
            <input className="input-field" name={f.name} type="number" step={f.step}
              value={form[f.name]} onChange={onChange} required />
          </div>
        ))}
        {[
          { name:'irrigation', label:'Irrigation Type', opts:IRR },
          { name:'soilType',   label:'Soil Type',       opts:SOILS },
          { name:'cropStage',  label:'Crop Stage',      opts:STAGES },
        ].map(f => (
          <div key={f.name}>
            <label className="label">{f.label}</label>
            <select className="input-field" name={f.name} value={form[f.name]} onChange={onChange} required>
              <option value="">Select…</option>
              {f.opts.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        ))}
        <div className="col-span-2 sm:col-span-3">
          <label className="label">Location</label>
          <input className="input-field" name="location" placeholder="City, State"
            value={form.location} onChange={onChange} required />
        </div>
        <div className="col-span-2 sm:col-span-3">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <><Loader size={16} className="animate-spin" />Estimating…</> : 'Estimate Yield'}
          </button>
        </div>
      </form>

      {error && <AdviceCard type="danger" title="Error">{error}</AdviceCard>}

      {result && (
        <div className="space-y-4 animate-slide-up">
          <AdviceCard type={result.risk==='High'?'danger':result.risk==='Medium'?'warning':'success'} title="Yield Advisory">
            {result.advice}
          </AdviceCard>
          <ResultCard title="Yield Estimate" data={{
            'Estimated Range':     result.yieldRange,
            'Confidence':          result.confidence ? `${result.confidence}%` : undefined,
            'Risk Level':          result.risk,
            'Key Limiting Factor': result.limitingFactor,
            'Season Suitability':  result.seasonSuitability,
          }} />
        </div>
      )}

      <ModuleChatbot module="yield" title="Yield Advisor" placeholder="Ask about expected yield for your crop…" />
    </div>
  )
}
