import { useRef, useState } from 'react'
import { ImageIcon, X, Upload } from 'lucide-react'

export default function UploadCard({ onFile, label = 'Upload Leaf Image' }) {
  const ref = useRef()
  const [preview, setPreview] = useState(null)
  const [dragging, setDragging] = useState(false)

  const handle = (file) => {
    if (!file) return
    setPreview(URL.createObjectURL(file))
    onFile(file)
  }

  const onDrop = (e) => {
    e.preventDefault(); setDragging(false)
    handle(e.dataTransfer.files[0])
  }

  const clear = () => {
    setPreview(null); onFile(null)
    if (ref.current) ref.current.value = ''
  }

  return (
    <div className="card">
      <p className="label mb-3">{label}</p>
      {preview ? (
        <div className="relative rounded-xl overflow-hidden">
          <img src={preview} alt="preview" className="w-full max-h-72 object-cover rounded-xl" />
          <button onClick={clear}
            className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-white transition-all"
            style={{ background: 'rgba(127,29,29,0.85)', backdropFilter: 'blur(8px)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(185,28,28,0.9)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(127,29,29,0.85)'}>
            <X size={14} />
          </button>
          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg text-xs font-medium"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', color: '#86efac', border: '1px solid rgba(34,197,94,0.2)' }}>
            ✓ Image ready for analysis
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => ref.current?.click()}
          className="flex flex-col items-center gap-4 py-14 rounded-2xl cursor-pointer transition-all duration-300"
          style={{
            border: `2px dashed ${dragging ? 'rgba(34,197,94,0.6)' : 'rgba(22,101,52,0.22)'}`,
            background: dragging ? 'rgba(22,101,52,0.1)' : 'rgba(22,101,52,0.03)',
            boxShadow: dragging ? '0 0 40px rgba(22,101,52,0.12)' : 'none',
          }}
          onMouseEnter={e => {
            if (!dragging) { e.currentTarget.style.borderColor = 'rgba(34,197,94,0.38)'; e.currentTarget.style.background = 'rgba(22,101,52,0.07)' }
          }}
          onMouseLeave={e => {
            if (!dragging) { e.currentTarget.style.borderColor = 'rgba(22,101,52,0.22)'; e.currentTarget.style.background = 'rgba(22,101,52,0.03)' }
          }}
        >
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(22,101,52,0.12)', border: '1px solid rgba(22,101,52,0.2)' }}>
            <ImageIcon size={28} style={{ color: 'rgba(134,239,172,0.5)' }} />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium mb-1" style={{ color: 'rgba(134,239,172,0.7)' }}>
              Drop image here or <span style={{ color: '#86efac', textDecoration: 'underline' }}>browse</span>
            </p>
            <p className="text-xs" style={{ color: 'rgba(134,239,172,0.3)' }}>PNG, JPG, WEBP — max 10MB</p>
          </div>
          <input ref={ref} type="file" accept="image/*" className="hidden"
            onChange={(e) => handle(e.target.files[0])} />
        </div>
      )}
    </div>
  )
}
