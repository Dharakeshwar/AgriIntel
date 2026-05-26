import { useState } from 'react'
import { Sprout, Loader } from 'lucide-react'
import { analyzeCrop, chatCrop } from '../services/api'
import AdviceCard from '../components/cards/AdviceCard'
import ResultCard from '../components/cards/ResultCard'
import ModuleChatbot from '../components/chatbot/ModuleChatbot'
import SoilReportUpload from '../components/cards/SoilReportUpload'

const initForm = { N: '', P: '', K: '', pH: '', location: '' }

export default function CropAdvisor() {
  const [form, setForm]       = useState(initForm)
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // Auto-fill form when soil report extracted
  const onExtracted = (data) => {
    setForm(f => ({
      ...f,
      N:  data.N  !== null ? String(data.N)  : f.N,
      P:  data.P  !== null ? String(data.P)  : f.P,
      K:  data.K  !== null ? String(data.K)  : f.K,
      pH: data.pH !== null ? String(data.pH) : f.pH,
    }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setResult(null)
    try {
      const res = await analyzeCrop(form)
      setResult(res.data)
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title flex items-center gap-2">
          <Sprout size={24} style={{ color: '#4ade80' }} /> Crop Advisor
        </h1>
        <p className="section-sub">Upload soil report or enter values manually to get AI crop recommendations.</p>
      </div>

      {/* Soil Report Upload */}
      <SoilReportUpload onExtracted={onExtracted} />

      {/* Manual Form */}
      <form onSubmit={submit} className="card grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { name: 'N',  label: 'Nitrogen (N) kg/ha',    placeholder: '90' },
          { name: 'P',  label: 'Phosphorus (P) kg/ha',  placeholder: '42' },
          { name: 'K',  label: 'Potassium (K) kg/ha',   placeholder: '43' },
          { name: 'pH', label: 'Soil pH', placeholder: '6.5', step: '0.1' },
        ].map(f => (
          <div key={f.name}>
            <label className="label">{f.label}</label>
            <input className="input-field" name={f.name} type="number" step={f.step}
              placeholder={f.placeholder} value={form[f.name]} onChange={onChange} required />
          </div>
        ))}
        <div className="col-span-2 sm:col-span-1">
          <label className="label">Location</label>
          <input className="input-field" name="location" placeholder="e.g. Coimbatore, Tamil Nadu"
            value={form.location} onChange={onChange} required />
        </div>
        <div className="col-span-2 sm:col-span-3">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <><Loader size={16} className="animate-spin" />Analysing…</> : 'Analyse Crop Suitability'}
          </button>
        </div>
      </form>

      {error && <AdviceCard type="danger" title="Error">{error}</AdviceCard>}

      {result && (
        <div className="space-y-4 animate-slide-up">
          <AdviceCard type={result.risk==='High'?'danger':result.risk==='Medium'?'warning':'success'} title="Advisory">
            {result.advice}
          </AdviceCard>
          <ResultCard title="Crop Analysis Result" data={{
            'Top Crop 1':   result.crops?.[0]?.name,
            'Confidence 1': result.crops?.[0]?.confidence ? `${(result.crops[0].confidence*100).toFixed(1)}%` : undefined,
            'Top Crop 2':   result.crops?.[1]?.name,
            'Confidence 2': result.crops?.[1]?.confidence ? `${(result.crops[1].confidence*100).toFixed(1)}%` : undefined,
            'Top Crop 3':   result.crops?.[2]?.name,
            'Confidence 3': result.crops?.[2]?.confidence ? `${(result.crops[2].confidence*100).toFixed(1)}%` : undefined,
            'Reason':       result.reason,
            'Risk Level':   result.risk,
            'Temperature':  result.weather?.temp ? `${result.weather.temp}°C` : undefined,
            'Humidity':     result.weather?.humidity ? `${result.weather.humidity}%` : undefined,
          }} />
        </div>
      )}
      <ModuleChatbot module="crop selection" title="Crop Advisor" placeholder="Ask about best crops for your soil…" />
    </div>
  )
}
