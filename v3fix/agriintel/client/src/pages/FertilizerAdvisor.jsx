import { useState } from 'react'
import { FlaskConical, Loader } from 'lucide-react'
import { analyzeFertilizer } from '../services/api'
import AdviceCard       from '../components/cards/AdviceCard'
import ResultCard       from '../components/cards/ResultCard'
import ModuleChatbot    from '../components/chatbot/ModuleChatbot'
import SoilReportUpload from '../components/cards/SoilReportUpload'

const CROPS = ['Rice','Wheat','Maize','Cotton','Sugarcane','Soybean','Groundnut','Mustard','Barley','Tomato','Potato','Onion']

export default function FertilizerAdvisor() {
  const [form, setForm]       = useState({ crop:'', N:'', P:'', K:'', pH:'' })
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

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
    try { const r = await analyzeFertilizer(form); setResult(r.data) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title flex items-center gap-2"><FlaskConical size={24} className="text-forest-400" /> Fertilizer Advisor</h1>
        <p className="section-sub">Upload soil report or enter values to get precise fertilizer recommendations.</p>
      </div>

      {/* Soil Report Upload */}
      <SoilReportUpload onExtracted={onExtracted} />

      <form onSubmit={submit} className="card grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="col-span-2 sm:col-span-1">
          <label className="label">Crop</label>
          <select className="input-field" name="crop" value={form.crop} onChange={onChange} required>
            <option value="">Select crop</option>
            {CROPS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        {[
          { name:'N',  label:'Current N (kg/ha)', placeholder:'90' },
          { name:'P',  label:'Current P (kg/ha)', placeholder:'42' },
          { name:'K',  label:'Current K (kg/ha)', placeholder:'43' },
          { name:'pH', label:'Soil pH',            placeholder:'6.5', step:'0.1' },
        ].map(f => (
          <div key={f.name}>
            <label className="label">{f.label}</label>
            <input className="input-field" name={f.name} type="number"
              step={f.step} placeholder={f.placeholder}
              value={form[f.name]} onChange={onChange} required />
          </div>
        ))}
        <div className="col-span-2 sm:col-span-3">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <><Loader size={16} className="animate-spin" />Analysing…</> : 'Get Fertilizer Advice'}
          </button>
        </div>
      </form>

      {error && <AdviceCard type="danger" title="Error">{error}</AdviceCard>}

      {result && (
        <div className="space-y-4 animate-slide-up">
          {result.warnings?.map((w, i) => <AdviceCard key={i} type="warning">{w}</AdviceCard>)}
          <AdviceCard type="success" title="Recommendation">{result.advice}</AdviceCard>
          <ResultCard title="Nutrient Status & Fertilizer Plan" data={{
            'N Status':             result.nutrients?.N?.status,
            'N Recommendation':     result.nutrients?.N?.recommendation,
            'P Status':             result.nutrients?.P?.status,
            'P Recommendation':     result.nutrients?.P?.recommendation,
            'K Status':             result.nutrients?.K?.status,
            'K Recommendation':     result.nutrients?.K?.recommendation,
            'pH Status':            result.phStatus,
            'Primary Fertilizer':   result.primaryFertilizer,
            'Secondary Fertilizer': result.secondaryFertilizer,
            'Application Timing':   result.applicationTiming,
          }} />
        </div>
      )}

      <ModuleChatbot module="fertilizer" title="Fertilizer Advisor" placeholder="Ask about nutrients or fertilizer dosage…" />
    </div>
  )
}
