import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, MessageSquare, X, Mic, MicOff } from 'lucide-react'
import axios from 'axios'

export default function ModuleChatbot({ module, title, placeholder }) {
  const [open, setOpen]         = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hi! I am your ${title || module} assistant. Ask me anything about ${module}.` }
  ])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [listening, setListening] = useState(false)
  const bottomRef               = useRef(null)
  const recognitionRef          = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { alert('Voice input requires Chrome browser.'); return }
    const r          = new SR()
    r.lang           = 'en-IN'
    r.continuous     = false
    r.interimResults = false
    r.onstart  = () => setListening(true)
    r.onend    = () => setListening(false)
    r.onerror  = () => setListening(false)
    r.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setInput(prev => (prev ? prev + ' ' : '') + transcript)
      setListening(false)
    }
    recognitionRef.current = r
    r.start()
  }

  const stopVoice = () => { recognitionRef.current?.stop(); setListening(false) }

  const sendMessage = async () => {
    const text = (input || '').trim()
    if (!text || loading) return
    setMessages(prev => [...prev, { role: 'user', content: text }])
    setInput('')
    setLoading(true)
    try {
      const res   = await axios.post('/api/chat', { message: text, module: module || 'crop' })
      const reply = res?.data?.reply || 'Advisor temporarily unavailable.'
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Advisor temporarily unavailable.' }])
    } finally {
      setLoading(false)
    }
  }

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  if (!open) return (
    <button onClick={() => setOpen(true)} style={{ position:'fixed', bottom:24, right:24, width:56, height:56, borderRadius:16, background:'linear-gradient(135deg,#16a34a,#14532d)', boxShadow:'0 4px 24px rgba(22,163,74,0.45)', border:'none', cursor:'pointer', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <MessageSquare size={22} color="white" />
    </button>
  )

  return (
    <div style={{ position:'fixed', bottom:24, right:24, width:370, height:530, borderRadius:20, zIndex:9999, display:'flex', flexDirection:'column', overflow:'hidden', background:'rgba(8,12,6,0.98)', border:'1px solid rgba(22,101,52,0.3)', boxShadow:'0 24px 80px rgba(0,0,0,0.85)' }}>

      {/* Header */}
      <div style={{ padding:'12px 16px', flexShrink:0, background:'rgba(10,14,8,0.95)', borderBottom:'1px solid rgba(22,101,52,0.15)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:10, background:'linear-gradient(135deg,#16a34a,#14532d)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Bot size={15} color="white" />
          </div>
          <div>
            <p style={{ color:'#bbf7d0', fontSize:13, fontWeight:600, margin:0 }}>{title || module} AI</p>
            <div style={{ display:'flex', alignItems:'center', gap:5 }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:'#4ade80', animation:'chatpulse 2s infinite' }} />
              <p style={{ color:'rgba(134,239,172,0.45)', fontSize:11, margin:0 }}>Powered by OpenRouter AI</p>
            </div>
          </div>
        </div>
        <button onClick={() => setOpen(false)} style={{ background:'transparent', border:'none', cursor:'pointer', color:'rgba(134,239,172,0.5)', display:'flex', alignItems:'center', justifyContent:'center', width:28, height:28, borderRadius:8, padding:0 }}>
          <X size={15} />
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:'auto', padding:'12px 14px', display:'flex', flexDirection:'column', gap:10 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display:'flex', gap:8, alignItems:'flex-start', flexDirection:msg.role==='user'?'row-reverse':'row' }}>
            <div style={{ width:26, height:26, borderRadius:'50%', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', background:msg.role==='user'?'rgba(78,43,8,0.7)':'rgba(22,101,52,0.5)', marginTop:2 }}>
              {msg.role==='user' ? <User size={11} color="#ecc46a" /> : <Bot size={11} color="#4ade80" />}
            </div>
            <div style={{ maxWidth:'78%', padding:'10px 14px', fontSize:13, lineHeight:1.6, borderRadius:16, wordBreak:'break-word', ...(msg.role==='user' ? { background:'rgba(78,43,8,0.35)', border:'1px solid rgba(212,137,26,0.2)', color:'#fde68a', borderTopRightRadius:4 } : { background:'rgba(22,101,52,0.18)', border:'1px solid rgba(34,197,94,0.18)', color:'#bbf7d0', borderTopLeftRadius:4 }) }}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display:'flex', gap:8, alignItems:'flex-start' }}>
            <div style={{ width:26, height:26, borderRadius:'50%', background:'rgba(22,101,52,0.5)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <Bot size={11} color="#4ade80" />
            </div>
            <div style={{ background:'rgba(22,101,52,0.18)', border:'1px solid rgba(34,197,94,0.18)', borderRadius:16, borderTopLeftRadius:4, padding:'12px 16px', display:'flex', gap:5, alignItems:'center' }}>
              {[0,150,300].map(d => <div key={d} style={{ width:6, height:6, borderRadius:'50%', background:'#4ade80', animation:`chatbounce 1s ${d}ms infinite` }} />)}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding:'10px 12px', flexShrink:0, borderTop:'1px solid rgba(22,101,52,0.12)' }}>
        {listening && (
          <p style={{ textAlign:'center', fontSize:11, color:'#f87171', marginBottom:6 }}>🎤 Listening… speak now</p>
        )}
        <div style={{ display:'flex', gap:6 }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            rows={1}
            placeholder={placeholder || `Ask about ${module}…`}
            style={{ flex:1, borderRadius:12, padding:'10px 14px', fontSize:13, background:'rgba(6,9,4,0.9)', border:'1px solid rgba(22,101,52,0.25)', color:'#e8f5e9', outline:'none', resize:'none', minHeight:42, maxHeight:90, fontFamily:'inherit' }}
          />
          <button onClick={listening ? stopVoice : startVoice} title="Voice input"
            style={{ width:44, height:44, borderRadius:12, border:'none', flexShrink:0, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', background:listening?'rgba(239,68,68,0.3)':'rgba(22,101,52,0.15)' }}>
            {listening ? <MicOff size={15} color="#f87171" /> : <Mic size={15} color="rgba(134,239,172,0.6)" />}
          </button>
          <button onClick={sendMessage} disabled={!input.trim()||loading}
            style={{ width:44, height:44, borderRadius:12, border:'none', flexShrink:0, cursor:input.trim()&&!loading?'pointer':'not-allowed', display:'flex', alignItems:'center', justifyContent:'center', background:input.trim()&&!loading?'linear-gradient(135deg,#16a34a,#14532d)':'rgba(22,101,52,0.15)', transition:'all 0.2s' }}>
            <Send size={16} color={input.trim()&&!loading?'white':'rgba(134,239,172,0.3)'} />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes chatbounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
        @keyframes chatpulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>
    </div>
  )
}
