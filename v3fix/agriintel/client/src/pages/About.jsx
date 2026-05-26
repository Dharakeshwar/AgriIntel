import { Leaf, Github, Globe } from 'lucide-react'

export function About() {
  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title">About AgriIntel</h1>
        <p className="section-sub">A full-stack AI-powered smart agriculture platform</p>
      </div>
      <div className="card space-y-4 text-sm text-forest-400 leading-relaxed">
        <p>AgriIntel is a comprehensive decision support platform built for modern farmers and agricultural advisors. Each module functions as an independent AI advisor backed by real-time data.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {[
            ['Frontend', 'React + Vite + Tailwind CSS + Recharts'],
            ['Backend',  'Node.js + Express + MongoDB Atlas'],
            ['AI Core',  'Python (FastAPI) + TensorFlow/Keras CNN'],
            ['APIs',     'OpenWeatherMap · Pl@ntNet · Geocoding'],
          ].map(([k, v]) => (
            <div key={k} className="bg-soil-800/60 rounded-xl p-4">
              <p className="text-xs text-forest-600 uppercase tracking-wider mb-1">{k}</p>
              <p className="text-forest-300 font-medium">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Contact() {
  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title">Contact</h1>
        <p className="section-sub">Get in touch with the AgriIntel team</p>
      </div>
      <div className="card space-y-4">
        <div className="grid grid-cols-1 gap-4">
          {[
            { label: 'Name', placeholder: 'Your name', type: 'text' },
            { label: 'Email', placeholder: 'you@example.com', type: 'email' },
          ].map(f => (
            <div key={f.label}>
              <label className="label">{f.label}</label>
              <input className="input-field" type={f.type} placeholder={f.placeholder} />
            </div>
          ))}
          <div>
            <label className="label">Message</label>
            <textarea className="input-field resize-none" rows={5} placeholder="Your message…" />
          </div>
          <button className="btn-primary">Send Message</button>
        </div>
      </div>
    </div>
  )
}

export default About
