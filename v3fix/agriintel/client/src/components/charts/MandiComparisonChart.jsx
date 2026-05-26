import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#22c55e', '#16a34a', '#15803d', '#166534', '#14532d', '#4ade80', '#86efac']

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-soil-800 border border-forest-800/40 rounded-xl px-4 py-3 text-sm shadow-xl">
        <p className="text-forest-400 mb-1">{label}</p>
        <p className="text-forest-200 font-mono font-semibold">₹{payload[0]?.value?.toFixed(2)}/Qtl</p>
      </div>
    )
  }
  return null
}

export default function MandiComparisonChart({ data = [] }) {
  if (!data.length) return (
    <div className="card flex items-center justify-center h-52 text-forest-700 text-sm">No mandi data available</div>
  )
  return (
    <div className="card">
      <h3 className="font-display font-semibold text-forest-200 mb-4">Mandi Price Comparison (₹/Quintal)</h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#166534" strokeOpacity={0.2} />
          <XAxis dataKey="mandi" tick={{ fill: '#86efac', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#86efac', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="price" radius={[6, 6, 0, 0]}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
