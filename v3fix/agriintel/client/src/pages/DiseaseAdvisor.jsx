import { useState } from 'react'
import { Bug, Loader, AlertTriangle } from 'lucide-react'
import { analyzeDisease, chatDisease } from '../services/api'
import AdviceCard from '../components/cards/AdviceCard'
import ResultCard from '../components/cards/ResultCard'
import UploadCard from '../components/cards/UploadCard'
import ModuleChatbot from '../components/chatbot/ModuleChatbot'

export default function DiseaseAdvisor() {
  const [file, setFile]       = useState(null)
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!file) return
    setLoading(true); setError(null); setResult(null)
    try {
      const fd = new FormData()
      fd.append('image', file)
      const r = await analyzeDisease(fd)
      setResult(r.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const riskColor = (risk) => {
    if (!risk) return 'info'
    const r = risk.toLowerCase()
    if (r === 'high' || r === 'severe') return 'danger'
    if (r === 'medium' || r === 'moderate') return 'warning'
    return 'success'
  }

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title flex items-center gap-2"><Bug size={24} className="text-red-400" /> Disease Advisor</h1>
        <p className="section-sub">Upload a leaf photo. CNN + PlantNet AI will identify the plant and detect disease.</p>
      </div>

      {/* Pipeline info */}
      <div className="card bg-soil-900/60 border-forest-900/30">
        <p className="text-xs text-forest-600 uppercase tracking-wider font-medium mb-3">Analysis Pipeline</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-forest-500 font-mono">
          {['Upload Image','PlantNet ID','CNN Predict','Disease Map','Advisory Output'].map((step, i, arr) => (
            <span key={step} className="flex items-center gap-2">
              <span className="bg-forest-900/60 border border-forest-800/30 px-2.5 py-1 rounded-lg text-forest-400">{step}</span>
              {i < arr.length - 1 && <span className="text-forest-800">→</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Upload */}
      <UploadCard onFile={setFile} label="Upload Leaf Image (JPG / PNG / WEBP)" />

      <form onSubmit={submit}>
        <button type="submit" disabled={!file || loading} className="btn-primary flex items-center gap-2 w-full justify-center py-3">
          {loading
            ? <><Loader size={18} className="animate-spin" /> Running AI Analysis…</>
            : <><Bug size={18} /> Detect Disease</>
          }
        </button>
      </form>

      {loading && (
        <div className="card flex flex-col items-center gap-3 py-10 text-forest-500">
          <Loader size={32} className="animate-spin text-forest-400" />
          <p className="text-sm">Running PlantNet identification & CNN inference…</p>
        </div>
      )}

      {error && <AdviceCard type="danger" title="Analysis Error">{error}</AdviceCard>}

      {result && (
        <div className="space-y-4 animate-slide-up">
          {/* Confidence bar */}
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-forest-200">CNN Confidence</p>
              <span className="font-mono text-forest-300 text-sm">{((result.confidence || 0) * 100).toFixed(1)}%</span>
            </div>
            <div className="w-full bg-soil-800 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-forest-700 to-forest-400 transition-all duration-1000"
                style={{ width: `${((result.confidence || 0) * 100).toFixed(1)}%` }}
              />
            </div>
          </div>

          {result.risk && (
            <AdviceCard type={riskColor(result.risk)} title={`Disease Risk: ${result.risk}`}>
              {result.reason}
            </AdviceCard>
          )}
          <AdviceCard type="info" title="Next Steps">{result.nextStep}</AdviceCard>
          <AdviceCard type="success" title="Treatment Advice">{result.advice}</AdviceCard>

          <ResultCard title="Disease Detection Report" data={{
            'Plant Identified':  result.plant,
            'Disease Detected':  result.disease,
            'Status':            result.status,
            'Confidence':        result.confidence ? `${(result.confidence * 100).toFixed(1)}%` : undefined,
            'Risk Level':        result.risk,
            'PlantNet Score':    result.plantNetScore ? `${(result.plantNetScore * 100).toFixed(1)}%` : undefined,
            'Model Used':        result.modelUsed || 'CNN (model.h5)',
          }} />
        </div>
      )}

      <ModuleChatbot module="plant disease" chatFn={chatDisease} title="Disease Advisor" placeholder="Ask about symptoms, treatment, prevention…" />
    </div>
  )
}
