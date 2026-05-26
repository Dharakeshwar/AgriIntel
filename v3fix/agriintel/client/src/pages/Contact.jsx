export default function Contact() {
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
