import { Link } from 'react-router-dom'
import { Leaf, Sprout, Bug, CloudSun, ShoppingCart, Droplets, ArrowRight, TrendingUp, FlaskConical, Zap, Shield, BarChart3 } from 'lucide-react'

const modules = [
  { to: '/crop',       icon: Sprout,       label: 'Crop Advisor',        desc: 'AI crop recommendations based on NPK, pH & weather', color: '#4ade80' },
  { to: '/yield',      icon: TrendingUp,   label: 'Yield Advisor',       desc: 'ML-powered yield range estimation for any crop',    color: '#34d399' },
  { to: '/fertilizer', icon: FlaskConical, label: 'Fertilizer Advisor',  desc: 'Precision nutrient management & dosage plans',       color: '#a3e635' },
  { to: '/disease',    icon: Bug,          label: 'Disease Advisor',     desc: 'CNN + PlantNet leaf disease detection AI',           color: '#f87171' },
  { to: '/weather',    icon: CloudSun,     label: 'Weather Advisor',     desc: 'Live alerts for sowing, irrigation & disease risk',  color: '#60a5fa' },
  { to: '/market',     icon: ShoppingCart, label: 'Market Advisor',      desc: 'Live mandi prices, trends & 7-day forecast charts',  color: '#ecc46a' },
  { to: '/irrigation', icon: Droplets,     label: 'Irrigation Advisor',  desc: 'Smart water scheduling based on soil & forecast',    color: '#38bdf8' },
]

const features = [
  { icon: Zap,      label: 'Real-Time Data',     desc: 'Live weather, market prices & field conditions' },
  { icon: Shield,   label: 'CNN Disease AI',      desc: '38-class plant disease detection with 90%+ accuracy' },
  { icon: BarChart3,label: 'Smart Analytics',     desc: 'Price trends, yield estimates & risk assessments' },
]

export default function Home() {
  return (
    <div className="min-h-screen" style={{ background: '#0a0c08', color: '#e8f5e9' }}>

      {/* Hero */}
      <div className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center overflow-hidden">
        {/* Background rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          {[600,420,260].map((size, i) => (
            <div key={size} className="absolute rounded-full"
              style={{
                width: size, height: size,
                border: `1px solid rgba(22,101,52,${0.06 + i * 0.04})`,
                animation: `spin ${8 + i * 4}s linear infinite ${i % 2 ? 'reverse' : ''}`,
              }} />
          ))}
          <div className="absolute w-64 h-64 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(22,101,52,0.12) 0%, transparent 70%)', filter: 'blur(40px)' }} />
        </div>

        <div className="relative z-10 animate-fade-in max-w-4xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8"
            style={{ background: 'rgba(22,101,52,0.12)', border: '1px solid rgba(34,197,94,0.2)' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-semibold" style={{ color: '#86efac' }}>AI-Powered Smart Agriculture Platform</span>
          </div>

          <h1 className="font-display font-bold leading-tight mb-6"
            style={{ fontSize: 'clamp(2.5rem, 7vw, 5rem)', color: '#f0fdf4' }}>
            <span style={{ color: '#4ade80' }}>AgriIntel</span>
            <br />
            <span style={{ color: 'rgba(240,253,244,0.7)' }}></span>
          </h1>

          <p className="text-lg max-w-2xl mx-auto mb-10 leading-relaxed"
            style={{ color: 'rgba(134,239,172,0.55)' }}>
            Complete agriculture decision intelligence. From soil analysis to disease detection,
            market prices to irrigation scheduling — every insight, one platform.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/dashboard"
              className="flex items-center gap-2 font-semibold text-white px-8 py-3.5 rounded-2xl transition-all duration-200 hover:scale-105"
              style={{ background: 'linear-gradient(135deg,#16a34a,#14532d)', boxShadow: '0 4px 24px rgba(22,163,74,0.4)' }}>
              Open Dashboard <ArrowRight size={18} />
            </Link>
            <Link to="/disease"
              className="flex items-center gap-2 font-semibold px-8 py-3.5 rounded-2xl transition-all duration-200 hover:scale-105"
              style={{ background: 'rgba(22,101,52,0.1)', border: '1px solid rgba(22,101,52,0.25)', color: '#86efac' }}>
              Detect Disease <Bug size={18} />
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          style={{ color: 'rgba(134,239,172,0.25)' }}>
          <span className="text-xs font-medium tracking-widest uppercase">Scroll</span>
          <div className="w-px h-8" style={{ background: 'linear-gradient(to bottom, rgba(34,197,94,0.3), transparent)' }} />
        </div>
      </div>

      {/* Features */}
      <div className="px-6 py-16 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-16">
          {features.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="rounded-2xl p-5 text-center"
              style={{ background: 'rgba(12,16,9,0.8)', border: '1px solid rgba(22,101,52,0.15)' }}>
              <div className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
                style={{ background: 'rgba(22,101,52,0.15)', border: '1px solid rgba(22,101,52,0.2)' }}>
                <Icon size={20} style={{ color: '#4ade80' }} />
              </div>
              <p className="font-semibold text-sm mb-1" style={{ color: '#bbf7d0' }}>{label}</p>
              <p className="text-xs leading-relaxed" style={{ color: 'rgba(134,239,172,0.4)' }}>{desc}</p>
            </div>
          ))}
        </div>

        {/* Modules */}
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl font-bold mb-2" style={{ color: '#e8f5e9' }}>
            7 Intelligent Advisors
          </h2>
          <p className="text-sm" style={{ color: 'rgba(134,239,172,0.4)' }}>
            Each module is a standalone AI advisor with its own chatbot
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {modules.map(({ to, icon: Icon, label, desc, color }) => (
            <Link key={to} to={to}
              className="group rounded-2xl p-5 transition-all duration-200 hover:scale-[1.02]"
              style={{
                background: 'rgba(12,16,9,0.8)',
                border: '1px solid rgba(22,101,52,0.15)',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(22,101,52,0.3)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.4)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(22,101,52,0.15)'; e.currentTarget.style.boxShadow = 'none' }}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(22,101,52,0.12)', border: '1px solid rgba(22,101,52,0.18)' }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm mb-1" style={{ color: '#bbf7d0' }}>{label}</p>
                  <p className="text-xs leading-relaxed" style={{ color: 'rgba(134,239,172,0.38)' }}>{desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 mt-4" style={{ color: 'rgba(134,239,172,0.3)' }}>
                <span className="text-xs">Open advisor</span>
                <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-8 px-6" style={{ borderTop: '1px solid rgba(22,101,52,0.1)', color: 'rgba(134,239,172,0.2)' }}>
        <p className="text-xs">AgriIntel — Built with React, Node.js, FastAPI & TensorFlow</p>
      </div>
    </div>
  )
}
