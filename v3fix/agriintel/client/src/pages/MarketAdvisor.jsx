import { useState } from 'react'
import { ShoppingCart, Loader } from 'lucide-react'
import { getMarket, chatMarket } from '../services/api'
import AdviceCard from '../components/cards/AdviceCard'
import ResultCard from '../components/cards/ResultCard'
import PriceTrendChart from '../components/charts/PriceTrendChart'
import MandiComparisonChart from '../components/charts/MandiComparisonChart'
import ForecastGraph from '../components/charts/ForecastGraph'
import ModuleChatbot from '../components/chatbot/ModuleChatbot'

const CROPS = ['Rice','Wheat','Maize','Cotton','Soybean','Groundnut','Mustard','Onion','Tomato','Potato','Sugarcane','Barley']

export default function MarketAdvisor() {
  const [crop, setCrop]       = useState('')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError(null); setResult(null)
    try { const r = await getMarket(crop); setResult(r.data) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-5xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title flex items-center gap-2"><ShoppingCart size={24} className="text-earth-400" /> Market Advisor</h1>
        <p className="section-sub">Live mandi prices, price trends, and AI-powered 7-day forecast.</p>
      </div>

      <form onSubmit={submit} className="card flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="label">Select Crop</label>
          <select className="input-field" value={crop} onChange={(e) => setCrop(e.target.value)} required>
            <option value="">Select crop</option>
            {CROPS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex items-end">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 h-[42px]">
            {loading ? <><Loader size={16} className="animate-spin" />Loading…</> : 'Get Market Data'}
          </button>
        </div>
      </form>

      {error && <AdviceCard type="danger" title="Error">{error}</AdviceCard>}

      {result && (
        <div className="space-y-5 animate-slide-up">
          {/* Summary */}
          <ResultCard title="Market Summary" data={{
            'Current Price':   result.currentPrice ? `₹${result.currentPrice}/Qtl` : undefined,
            'Best Mandi':      result.bestMandi,
            'Best Price':      result.bestPrice ? `₹${result.bestPrice}/Qtl` : undefined,
            'Price Trend':     result.trend,
            'MSP':             result.msp ? `₹${result.msp}/Qtl` : undefined,
            'Market Sentiment':result.sentiment,
          }} />

          <AdviceCard type={result.sentiment === 'Bearish' ? 'warning' : 'success'} title="Market Advisory">
            {result.advice}
          </AdviceCard>

          {/* Charts */}
          <PriceTrendChart data={result.priceTrend || []} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <MandiComparisonChart data={result.mandiComparison || []} />
            <ForecastGraph data={result.forecastData || []} />
          </div>
        </div>
      )}

      <ModuleChatbot module="agricultural market prices" chatFn={chatMarket} title="Market Advisor" placeholder="Ask about crop prices or best selling time…" />
    </div>
  )
}
