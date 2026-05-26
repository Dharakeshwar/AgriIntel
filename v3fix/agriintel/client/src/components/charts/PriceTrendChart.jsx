import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-soil-800 border border-forest-800/40 rounded-xl px-4 py-3 text-sm shadow-xl">
        <p className="text-forest-400 mb-1 font-medium">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }} className="font-mono">
            {p.name}: ₹{p.value?.toFixed(2)}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function PriceTrendChart({ data = [] }) {
  if (!data.length) return (
    <div className="card flex items-center justify-center h-52 text-forest-700 text-sm">No price data available</div>
  )
  return (
    <div className="card">
      <h3 className="font-display font-semibold text-forest-200 mb-4">Price Trend (₹/Quintal)</h3>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#166534" strokeOpacity={0.2} />
          <XAxis dataKey="date" tick={{ fill: '#4ade80', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#4ade80', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ color: '#86efac', fontSize: 12 }} />
          <Line type="monotone" dataKey="price" stroke="#22c55e" strokeWidth={2.5} dot={false} name="Price" activeDot={{ r: 5, fill: '#4ade80' }} />
          {data[0]?.forecast !== undefined && (
            <Line type="monotone" dataKey="forecast" stroke="#e4a832" strokeWidth={2} strokeDasharray="5 3" dot={false} name="Forecast" activeDot={{ r: 5, fill: '#ecc46a' }} />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
