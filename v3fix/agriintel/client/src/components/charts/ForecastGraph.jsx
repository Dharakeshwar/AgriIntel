import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-soil-800 border border-earth-800/40 rounded-xl px-4 py-3 text-sm shadow-xl">
        <p className="text-earth-400 mb-1">{label}</p>
        <p className="text-earth-200 font-mono">₹{payload[0]?.value?.toFixed(2)}</p>
      </div>
    )
  }
  return null
}

export default function ForecastGraph({ data = [] }) {
  if (!data.length) return (
    <div className="card flex items-center justify-center h-52 text-forest-700 text-sm">No forecast data</div>
  )
  return (
    <div className="card">
      <h3 className="font-display font-semibold text-forest-200 mb-1">Price Forecast</h3>
      <p className="text-xs text-forest-600 mb-4">7-day projected price range</p>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#d4891a" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#d4891a" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#166534" strokeOpacity={0.2} />
          <XAxis dataKey="day" tick={{ fill: '#ecc46a', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#ecc46a', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="forecast" stroke="#d4891a" strokeWidth={2.5} fill="url(#fg)" dot={false} activeDot={{ r: 5, fill: '#e4a832' }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
