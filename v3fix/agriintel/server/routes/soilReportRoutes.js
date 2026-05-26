const router = require('express').Router()
const multer = require('multer')
const path   = require('path')
const fs     = require('fs')
const https  = require('https')

const upload = multer({
  dest: path.join(__dirname, '../uploads'),
  limits: { fileSize: 15 * 1024 * 1024 },
})

router.post('/extract', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' })

  const cleanup = () => { try { fs.unlinkSync(req.file.path) } catch {} }

  try {
    const origName = (req.file.originalname || '').toLowerCase()
    const mime     = req.file.mimetype || ''
    const isPDF    = mime === 'application/pdf' || origName.endsWith('.pdf')
    const isImage  = mime.startsWith('image/') || /\.(png|jpg|jpeg|webp|bmp|tiff)$/.test(origName)

    if (!isPDF && !isImage) {
      cleanup()
      return res.json({ success: false, message: 'Please upload a PDF or image file.', data: null })
    }

    if (isPDF) {
      // Try to extract text - silently ignore pdf-parse errors
      let pdfText = ''
      try {
        const pdfParse = require('pdf-parse')
        const buf      = fs.readFileSync(req.file.path)
        const result   = await pdfParse(buf)
        pdfText        = (result.text || '').trim()
      } catch (e) {
        // pdf-parse sometimes fails on certain PDFs - not a problem if regex works
        console.log('[SOIL] pdf-parse warning (non-fatal):', e.message.substring(0, 50))
        // Try reading raw bytes and extracting visible text
        try {
          const raw = fs.readFileSync(req.file.path)
          pdfText   = raw.toString('latin1').replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s+/g, ' ')
        } catch {}
      }

      console.log('[SOIL] PDF text length:', pdfText.length)

      // Step 1: Fast regex extraction (no API needed)
      if (pdfText.length > 5) {
        const regexData = extractWithRegex(pdfText)
        const anyFound  = Object.values(regexData).some(v => v !== null)
        if (anyFound) {
          cleanup()
          console.log('[SOIL] ✅ Regex extracted:', regexData)
          return res.json({ success: true, data: regexData })
        }
      }

      // Step 2: AI extraction if regex found nothing
      if (pdfText.length > 10) {
        const apiKey = (process.env.OPENROUTER_API_KEY || '').trim()
        if (apiKey) {
          const aiData = await extractWithAI(apiKey, pdfText)
          cleanup()
          if (aiData && Object.values(aiData).some(v => v !== null)) {
            console.log('[SOIL] ✅ AI extracted:', aiData)
            return res.json({ success: true, data: aiData })
          }
        }
      }

      cleanup()
      return res.json({
        success: false,
        message: 'No NPK/pH values found in this PDF. Please enter values manually.',
        data: null
      })
    }

    // Image file - use vision AI
    if (isImage) {
      const apiKey = (process.env.OPENROUTER_API_KEY || '').trim()
      if (!apiKey) {
        cleanup()
        return res.json({ success: false, message: 'Please upload a PDF for auto-fill, or enter values manually.', data: null })
      }
      const buf      = fs.readFileSync(req.file.path)
      const base64   = buf.toString('base64')
      const mimeType = mime.startsWith('image/') ? mime : 'image/jpeg'
      const aiData   = await extractFromImage(apiKey, base64, mimeType)
      cleanup()
      if (aiData && Object.values(aiData).some(v => v !== null)) {
        console.log('[SOIL] ✅ Vision extracted:', aiData)
        return res.json({ success: true, data: aiData })
      }
      return res.json({ success: false, message: 'Could not read soil values from image. Try uploading a PDF or enter manually.', data: null })
    }

  } catch (err) {
    cleanup()
    console.error('[SOIL] Error:', err.message)
    return res.json({ success: false, message: 'Processing failed. Please enter values manually.', data: null })
  }
})

// ── Regex extraction - works for most standard soil reports ─────────
function extractWithRegex(text) {
  const result = { N: null, P: null, K: null, pH: null }

  // pH
  const phPats = [
    /ph\s*[:(]?\s*(\d+\.?\d*)/i,
    /soil\s+ph\s*[:(]?\s*(\d+\.?\d*)/i,
    /reaction\s*[:(]?\s*(\d+\.?\d*)/i,
  ]
  for (const p of phPats) {
    const m = text.match(p)
    if (m) { const v = parseFloat(m[1]); if (v >= 3 && v <= 11) { result.pH = v; break } }
  }

  // Nitrogen
  const nPats = [
    /nitrogen\s*(?:\(n\))?\s*[:\-]?\s*(\d+\.?\d*)/i,
    /available\s+n\s*[:\-]?\s*(\d+\.?\d*)/i,
    /\bN\b\s*[:(]\s*(\d+\.?\d*)/,
    /nitrogen\s+n\s+(\d+\.?\d*)/i,
  ]
  for (const p of nPats) {
    const m = text.match(p)
    if (m) { const v = parseFloat(m[1]); if (v > 0 && v < 2000) { result.N = v; break } }
  }

  // Phosphorus
  const pPats = [
    /phosphorus\s*(?:\(p\))?\s*[:\-]?\s*(\d+\.?\d*)/i,
    /phosphate\s*[:\-]?\s*(\d+\.?\d*)/i,
    /available\s+p\s*[:\-]?\s*(\d+\.?\d*)/i,
    /phosphorus\s+p\s+(\d+\.?\d*)/i,
  ]
  for (const p of pPats) {
    const m = text.match(p)
    if (m) { const v = parseFloat(m[1]); if (v > 0 && v < 1000) { result.P = v; break } }
  }

  // Potassium
  const kPats = [
    /potassium\s*(?:\(k\))?\s*[:\-]?\s*(\d+\.?\d*)/i,
    /potash\s*[:\-]?\s*(\d+\.?\d*)/i,
    /available\s+k\s*[:\-]?\s*(\d+\.?\d*)/i,
    /potassium\s+k\s+(\d+\.?\d*)/i,
  ]
  for (const p of kPats) {
    const m = text.match(p)
    if (m) { const v = parseFloat(m[1]); if (v > 0 && v < 2000) { result.K = v; break } }
  }

  return result
}

async function extractWithAI(apiKey, text) {
  const prompt = `Extract ONLY these 4 soil values. Return ONLY raw JSON, no markdown:
{"nitrogen":NUMBER_OR_NULL,"phosphorus":NUMBER_OR_NULL,"potassium":NUMBER_OR_NULL,"ph":NUMBER_OR_NULL}

Text: ${text.substring(0, 2000)}`

  const models = ['nvidia/nemotron-3-super-120b-a12b:free','mistralai/mistral-7b-instruct:free','qwen/qwen3-8b:free']
  for (const model of models) {
    try {
      const body   = JSON.stringify({ model, messages: [{ role:'user', content:prompt }], max_tokens:80, temperature:0 })
      const result = await orCall(apiKey, body)
      const text2  = result?.choices?.[0]?.message?.content || ''
      const data   = parseJSON(text2)
      if (data) return normalise(data)
    } catch {}
  }
  return null
}

async function extractFromImage(apiKey, base64, mimeType) {
  const prompt = `This is a soil test report. Extract nitrogen, phosphorus, potassium and pH values.
Return ONLY raw JSON: {"nitrogen":NUMBER_OR_NULL,"phosphorus":NUMBER_OR_NULL,"potassium":NUMBER_OR_NULL,"ph":NUMBER_OR_NULL}`

  const models = ['nvidia/nemotron-3-super-120b-a12b:free','mistralai/mistral-7b-instruct:free']
  for (const model of models) {
    try {
      const body = JSON.stringify({
        model,
        messages: [{ role:'user', content:[
          { type:'text', text:prompt },
          { type:'image_url', image_url:{ url:`data:${mimeType};base64,${base64}` } }
        ]}],
        max_tokens:80, temperature:0
      })
      const result = await orCall(apiKey, body)
      const text   = result?.choices?.[0]?.message?.content || ''
      const data   = parseJSON(text)
      if (data) return normalise(data)
    } catch {}
  }
  return null
}

function orCall(apiKey, body) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname:'openrouter.ai', path:'/api/v1/chat/completions', method:'POST',
      headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${apiKey}`,
        'HTTP-Referer':'http://localhost:5173', 'X-Title':'AgriIntel',
        'Content-Length':Buffer.byteLength(body) }
    }
    const req = https.request(options, res => {
      let data = ''
      res.on('data', c => data += c)
      res.on('end', () => {
        try {
          const p = JSON.parse(data)
          if (res.statusCode !== 200) return reject(new Error(p?.error?.message || `HTTP ${res.statusCode}`))
          resolve(p)
        } catch (e) { reject(e) }
      })
    })
    req.on('error', reject)
    req.setTimeout(20000, () => { req.destroy(); reject(new Error('Timeout')) })
    req.write(body); req.end()
  })
}

function parseJSON(text) {
  if (!text) return null
  const c = text.replace(/```json/gi,'').replace(/```/g,'').trim()
  try { return JSON.parse(c) } catch {}
  const m = c.match(/\{[^{}]*\}/)
  if (m) try { return JSON.parse(m[0]) } catch {}
  return null
}

function normalise(obj) {
  return {
    N:  toNum(obj.nitrogen   ?? obj.N ?? obj.n),
    P:  toNum(obj.phosphorus ?? obj.P ?? obj.p),
    K:  toNum(obj.potassium  ?? obj.K ?? obj.k),
    pH: toNum(obj.ph         ?? obj.pH ?? obj.PH),
  }
}

function toNum(v) {
  if (v == null) return null
  const n = parseFloat(String(v).replace(/[^0-9.]/g,''))
  return isNaN(n) ? null : n
}

module.exports = router
