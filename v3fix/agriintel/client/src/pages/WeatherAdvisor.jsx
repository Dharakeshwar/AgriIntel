import { useState } from 'react'
import { CloudSun, Loader, MapPin, Thermometer, Droplets, Wind, Eye } from 'lucide-react'
import { getWeather, chatWeather } from '../services/api'
import AdviceCard from '../components/cards/AdviceCard'
import ModuleChatbot from '../components/chatbot/ModuleChatbot'

export default function WeatherAdvisor() {
  const [location, setLocation] = useState('')
  const [result, setResult]     = useState(null)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError(null); setResult(null)
    try { const r = await getWeather(location); setResult(r.data) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  const useGPS = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation(`${pos.coords.latitude},${pos.coords.longitude}`),
      () => setError('GPS not available')
    )
  }

  const weather = result?.current

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title flex items-center gap-2"><CloudSun size={24} className="text-blue-400" /> Weather Advisor</h1>
        <p className="section-sub">Real-time weather with sowing, irrigation, and disease risk alerts.</p>
      </div>

      <form onSubmit={submit} className="card flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="label">Location</label>
          <div className="relative">
            <input className="input-field pr-10" placeholder="City, State or Lat,Long" value={location}
              onChange={(e) => setLocation(e.target.value)} required />
            <button type="button" onClick={useGPS} className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-600 hover:text-forest-400 transition-colors">
              <MapPin size={16} />
            </button>
          </div>
        </div>
        <div className="flex items-end">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 h-[42px]">
            {loading ? <><Loader size={16} className="animate-spin" />Fetching…</> : 'Get Weather'}
          </button>
        </div>
      </form>

      {error && <AdviceCard type="danger" title="Error">{error}</AdviceCard>}

      {result && (
        <div className="space-y-4 animate-slide-up">
          {/* Current weather card */}
          {weather && (
            <div className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs text-forest-600 uppercase tracking-wider mb-1">{result.locationName || location}</p>
                  <p className="font-display text-4xl font-bold text-forest-100">{weather.temp}°C</p>
                  <p className="text-forest-500 mt-1 capitalize">{weather.description}</p>
                </div>
                <div className="text-6xl opacity-80">{weather.icon || '🌤️'}</div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { icon: Droplets,    label: 'Humidity',   val: `${weather.humidity}%` },
                  { icon: Wind,        label: 'Wind Speed', val: `${weather.windSpeed} km/h` },
                  { icon: Eye,         label: 'Visibility', val: weather.visibility ? `${weather.visibility} km` : 'N/A' },
                  { icon: Thermometer, label: 'Feels Like', val: `${weather.feelsLike}°C` },
                ].map(({ icon: Icon, label, val }) => (
                  <div key={label} className="bg-soil-800/60 rounded-xl px-3 py-3 flex items-center gap-2">
                    <Icon size={16} className="text-forest-500 shrink-0" />
                    <div>
                      <p className="text-xs text-forest-600">{label}</p>
                      <p className="text-sm font-medium text-forest-200">{val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alerts */}
          {result.alerts?.rain     && <AdviceCard type="warning" title="Rain Alert">{result.alerts.rain}</AdviceCard>}
          {result.alerts?.sowing   && <AdviceCard type="info"    title="Sowing Advisory">{result.alerts.sowing}</AdviceCard>}
          {result.alerts?.irrigation && <AdviceCard type="info"  title="Irrigation Advisory">{result.alerts.irrigation}</AdviceCard>}
          {result.alerts?.disease  && <AdviceCard type={result.alerts.diseaseRisk === 'High' ? 'danger' : 'warning'} title="Disease Risk Alert">{result.alerts.disease}</AdviceCard>}

          {/* Forecast */}
          {result.forecast?.length > 0 && (
            <div className="card">
              <p className="text-sm font-semibold text-forest-200 mb-3">5-Day Forecast</p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {result.forecast.map((f, i) => (
                  <div key={i} className="bg-soil-800/60 rounded-xl p-3 text-center">
                    <p className="text-xs text-forest-600 mb-1">{f.date}</p>
                    <p className="text-xl">{f.icon || '🌤️'}</p>
                    <p className="text-sm font-semibold text-forest-200">{f.maxTemp}°</p>
                    <p className="text-xs text-forest-600">{f.minTemp}°</p>
                    <p className="text-xs text-blue-400 mt-1">{f.rain ? `${f.rain}mm` : '—'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ModuleChatbot module="weather and farming" chatFn={chatWeather} title="Weather Advisor" placeholder="Ask about weather impact on your crop…" />
    </div>
  )
}
