import { useState, useRef } from 'react'
import { FileText, Loader, CheckCircle, X, ImageIcon } from 'lucide-react'
import axios from 'axios'

export default function SoilReportUpload({ onExtracted }) {
  const [file, setFile]       = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult]   = useState(null)
  const [error, setError]     = useState('')
  const ref = useRef()

  const handle = async (f) => {
    if (!f) return
    setFile(f); setError(''); setResult(null)
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('file', f)
      const res = await axios.post('/api/soil-report/extract', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 40000,
      })
      if (res.data.success && res.data.data) {
        setResult(res.data.data)
        onExtracted && onExtracted(res.data.data)
      } else {
        setError(res.data.message || 'Could not extract values. Please enter manually.')
      }
    } catch (e) {
      setError('Upload failed: ' + (e.response?.data?.message || e.message))
    } finally { setLoading(false) }
  }

  const clear = () => {
    setFile(null); setResult(null); setError('')
    if (ref.current) ref.current.value = ''
  }

  const isImage = file && file.type.startsWith('image/')

  return (
    <div style={{ background:'rgba(6,9,4,0.6)', border:'1px solid rgba(22,101,52,0.2)', borderRadius:16, padding:20, marginBottom:20 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
        <p style={{ color:'rgba(134,239,172,0.6)', fontSize:11, fontWeight:600, letterSpacing:'0.08em', margin:0, textTransform:'uppercase' }}>
          Upload Soil Test Report (PDF / Image)
        </p>
        {file && (
          <button onClick={clear} style={{ background:'transparent', border:'none', cursor:'pointer', color:'#f87171', fontSize:12, display:'flex', alignItems:'center', gap:4, padding:'2px 6px' }}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {!file ? (
        <div
          onClick={() => ref.current?.click()}
          style={{ display:'flex', alignItems:'center', gap:16, padding:'16px 20px', borderRadius:12, cursor:'pointer', border:'2px dashed rgba(22,101,52,0.25)', background:'rgba(22,101,52,0.04)', transition:'all 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(34,197,94,0.4)'; e.currentTarget.style.background='rgba(22,101,52,0.08)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(22,101,52,0.25)'; e.currentTarget.style.background='rgba(22,101,52,0.04)' }}
        >
          <div style={{ width:44, height:44, borderRadius:12, background:'rgba(22,101,52,0.15)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <FileText size={22} style={{ color:'#4ade80' }} />
          </div>
          <div>
            <p style={{ color:'#86efac', fontSize:13, fontWeight:600, margin:'0 0 2px' }}>Click to upload soil report</p>
            <p style={{ color:'rgba(134,239,172,0.4)', fontSize:11, margin:0 }}>PDF → text extraction · Image (PNG/JPG/WEBP) → Vision AI reads values</p>
          </div>
          <input ref={ref} type="file" accept=".pdf,image/*,.webp" style={{ display:'none' }}
            onChange={e => handle(e.target.files[0])} />
        </div>
      ) : (
        <div style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', borderRadius:12, background:'rgba(22,101,52,0.1)', border:'1px solid rgba(22,101,52,0.2)' }}>
          {isImage ? <ImageIcon size={18} style={{ color:'#4ade80' }} /> : <FileText size={18} style={{ color:'#4ade80' }} />}
          <span style={{ color:'#bbf7d0', fontSize:13, flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{file.name}</span>
          {loading && <Loader size={16} style={{ color:'#4ade80', animation:'spin 1s linear infinite' }} />}
        </div>
      )}

      {loading && (
        <p style={{ color:'rgba(134,239,172,0.5)', fontSize:12, textAlign:'center', margin:'10px 0 0' }}>
          {isImage ? '🔍 Vision AI is reading your soil report image...' : '📄 AI is extracting values from your PDF...'}
        </p>
      )}

      {result && (
        <div style={{ marginTop:12, borderRadius:12, padding:14, background:'rgba(14,68,36,0.3)', border:'1px solid rgba(34,197,94,0.2)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
            <CheckCircle size={14} style={{ color:'#4ade80' }} />
            <p style={{ color:'#4ade80', fontSize:12, fontWeight:600, margin:0 }}>Values extracted — form filled automatically!</p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
            {[['N', result.N], ['P', result.P], ['K', result.K], ['pH', result.pH]].map(([k, v]) => (
              <div key={k} style={{ textAlign:'center', padding:'8px 4px', borderRadius:8, background:'rgba(22,101,52,0.2)' }}>
                <p style={{ color:'#4ade80', fontSize:11, fontWeight:700, margin:'0 0 2px' }}>{k}</p>
                <p style={{ color:'#bbf7d0', fontSize:14, fontFamily:'monospace', margin:0 }}>{v !== null ? v : '—'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div style={{ marginTop:10, padding:'10px 14px', borderRadius:10, background:'rgba(127,29,29,0.25)', border:'1px solid rgba(239,68,68,0.2)' }}>
          <p style={{ color:'#fca5a5', fontSize:12, margin:0 }}>{error}</p>
        </div>
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
