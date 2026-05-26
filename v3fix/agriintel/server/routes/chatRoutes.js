const router = require('express').Router()
const https  = require('https')

const MODULE_PROMPTS = {
  'crop selection': 'You are an expert agronomist for Indian farmers. Give specific crop recommendations based on soil NPK, pH and location. Max 100 words.',
  crop:        'You are an expert agronomist for Indian farmers. Give specific crop recommendations based on soil NPK, pH and location. Max 100 words.',
  yield:       'You are a crop yield expert for Indian farmers. Give specific yield numbers and advice. Max 100 words.',
  fertilizer:  'You are a soil scientist for Indian farmers. Recommend fertilizers with exact dosages in kg/ha. Max 100 words.',
  disease:     'You are a plant pathologist for Indian crops. Identify diseases and recommend treatments. Max 100 words.',
  weather:     'You are an agro-meteorologist. Give weather-based farming advice for Indian farmers. Max 100 words.',
  market:      'You are an agricultural market analyst for India. Give mandi price and selling advice. Max 100 words.',
  irrigation:  'You are an irrigation engineer. Give precise irrigation scheduling for Indian farms. Max 100 words.',
}

// Cache working model to avoid repeated discovery
let workingModel    = null
let lastDiscovery   = 0
const CACHE_MS      = 10 * 60 * 1000 // 10 minutes

router.post('/', async (req, res) => {
  const { message, module } = req.body
  if (!message || !String(message).trim()) return res.json({ reply: 'Please type a message.' })

  const userText     = String(message).trim()
  const systemPrompt = MODULE_PROMPTS[module] ||
    'You are an expert agricultural advisor for Indian farmers. Max 100 words.'
  const apiKey       = (process.env.OPENROUTER_API_KEY || '').trim()

  if (apiKey) {
    // Refresh model discovery every 10 minutes
    if (!workingModel || Date.now() - lastDiscovery > CACHE_MS) {
      console.log('[CHAT] Discovering available free models...')
      workingModel  = await discoverWorkingModel(apiKey)
      lastDiscovery = Date.now()
      console.log('[CHAT] Working model:', workingModel || 'NONE FOUND')
    }

    if (workingModel) {
      try {
        const reply = await callModel(apiKey, workingModel, systemPrompt, userText)
        console.log(`[CHAT] ✅ Real AI reply | model: ${workingModel}`)
        return res.json({ reply })
      } catch (e) {
        console.log(`[CHAT] Cached model failed: ${e.message} — rediscovering`)
        workingModel = await discoverWorkingModel(apiKey)
        lastDiscovery = Date.now()
        if (workingModel) {
          try {
            const reply = await callModel(apiKey, workingModel, systemPrompt, userText)
            return res.json({ reply })
          } catch {}
        }
      }
    }
  }

  console.log('[CHAT] Using offline knowledge base')
  return res.json({ reply: getOfflineReply(module, userText) })
})

// Fetch all free models from OpenRouter, test each, return first working one
async function discoverWorkingModel(apiKey) {
  try {
    // Get list of free models
    const modelList = await fetchFreeModels(apiKey)
    console.log(`[CHAT] Found ${modelList.length} free models from API`)

    // Test each with a simple prompt
    for (const modelId of modelList.slice(0, 20)) {
      try {
        const body = JSON.stringify({
          model: modelId,
          messages: [{ role: 'user', content: 'Say: OK' }],
          max_tokens: 5,
          temperature: 0,
        })
        const result = await callOpenRouter(apiKey, body, 8000)
        const text   = result?.choices?.[0]?.message?.content
        if (text) {
          console.log(`[CHAT] ✅ Working model found: ${modelId}`)
          return modelId
        }
      } catch (e) {
        // Skip non-working models silently
      }
    }
  } catch (e) {
    console.log('[CHAT] Discovery error:', e.message)
  }
  return null
}

function fetchFreeModels(apiKey) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'openrouter.ai',
      path:     '/api/v1/models',
      method:   'GET',
      headers:  {
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer':  'http://localhost:5173',
      }
    }
    const req = https.request(options, (res) => {
      let data = ''
      res.on('data', c => data += c)
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data)
          // Filter to only free models (prompt price = "0")
          const free = (parsed?.data || [])
            .filter(m => String(m?.pricing?.prompt) === '0')
            .map(m => m.id)
          resolve(free)
        } catch (e) { reject(e) }
      })
    })
    req.on('error', reject)
    req.setTimeout(10000, () => { req.destroy(); reject(new Error('Timeout')) })
    req.end()
  })
}

function callModel(apiKey, model, systemPrompt, userText) {
  const body = JSON.stringify({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user',   content: userText }
    ],
    max_tokens: 300, temperature: 0.7,
  })
  return callOpenRouter(apiKey, body, 25000).then(result => {
    const text = result?.choices?.[0]?.message?.content
    if (text && text.trim()) return text.trim()
    throw new Error('Empty response')
  })
}

function callOpenRouter(apiKey, body, timeoutMs) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'openrouter.ai',
      path:     '/api/v1/chat/completions',
      method:   'POST',
      headers:  {
        'Content-Type':   'application/json',
        'Authorization':  `Bearer ${apiKey}`,
        'HTTP-Referer':   'http://localhost:5173',
        'X-Title':        'AgriIntel',
        'Content-Length': Buffer.byteLength(body),
      }
    }
    const req = https.request(options, (res) => {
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
    req.setTimeout(timeoutMs, () => { req.destroy(); reject(new Error('Timeout')) })
    req.write(body)
    req.end()
  })
}

// ── Real agronomic offline knowledge base ──────────────────────────
function getOfflineReply(module, message) {
  const t = message.toLowerCase()

  if (/^(hi|hello|hey|namaste|hai|how are|how r)[\s\w!.]*$/.test(t))
    return `Namaste! I am your ${module || 'farming'} AI advisor. Ask me about:\n• Crop selection (share N, P, K, pH)\n• Disease identification and treatment\n• Fertilizer dosages\n• Market prices (MSP)\n• Irrigation scheduling\n\nWhat farming question can I help with today?`

  if (t.includes('thank')) return "You're welcome! Feel free to ask any farming question — crops, soil, disease, market, or irrigation."

  // ── Crop module ──
  if (module === 'crop' || module === 'crop selection') {
    if (t.match(/n\s*[=:]\s*(\d+)/i)) {
      const nMatch = t.match(/n\s*[=:]\s*(\d+)/i)
      const pMatch = t.match(/p\s*[=:]\s*(\d+)/i)
      const kMatch = t.match(/k\s*[=:]\s*(\d+)/i)
      const N = nMatch ? parseInt(nMatch[1]) : 60
      const P = pMatch ? parseInt(pMatch[1]) : 30
      const K = kMatch ? parseInt(kMatch[1]) : 30
      const loc = t.includes('karnataka') ? 'Karnataka' : t.includes('tamil') ? 'Tamil Nadu' : t.includes('maharashtra') ? 'Maharashtra' : 'your region'

      if (N < 80 && P < 40) {
        return `For N=${N}, P=${P}, K=${K} (low nutrients) in ${loc}:\n\n1. **Groundnut** — Best fit for low NPK, 15-20 qt/ha yield. Add Rhizobium seed treatment.\n2. **Finger millet (Ragi)** — Very drought tolerant, 2-3 t/ha, low input crop.\n3. **Sorghum** — Hardy, 3-4 t/ha, suits low N soils.\n\nFertilizer: Apply 100 kg DAP + 50 kg MOP + 25 kg ZnSO₄/ha as basal.`
      } else if (N >= 100) {
        return `For N=${N} (high), P=${P}, K=${K} in ${loc}:\n\n1. **Maize** — High N uptake, 5-8 t/ha. Split N 50:30:20.\n2. **Cotton** — N-loving crop, 15-25 qt/ha seed cotton.\n3. **Sugarcane** — Uses high N efficiently, 80-120 t/ha.\n\nFertilizer: Apply 80 kg DAP + 50 kg MOP as basal. Avoid extra N.`
      } else {
        return `For N=${N}, P=${P}, K=${K}, pH=6.5 in ${loc}:\n\n1. **Rice** — 5-7 t/ha, apply Urea 130 kg + DAP 125 kg + MOP 50 kg/ha.\n2. **Maize** — 5-8 t/ha, 90-120 days, profitable kharif crop.\n3. **Groundnut** — 15-20 qt/ha, fixes own nitrogen, low input.\n\nAdd ZnSO₄ 25 kg/ha for all crops — boosts yield 10-15%.`
      }
    }
    if (t.includes('rice') || t.includes('paddy'))
      return 'Rice requirements: N=80-120 kg/ha, P=40-60, K=40-60, pH 5.5-6.5, temperature 25-35°C, needs >1200mm water or irrigation. Kharif season (June-Oct). Expected yield: 5-7 t/ha with proper management.'
    if (t.includes('wheat'))
      return 'Wheat requirements: N=100-120 kg/ha, P=50-60, K=40-50, pH 6.0-7.5, temperature 15-25°C, 400-600mm water. Rabi season (Nov-March). Expected yield: 3-5 t/ha.'
    if (t.includes('cotton'))
      return 'Cotton: N=100-150 kg/ha, P=50, K=50, pH 6.0-8.0, 25-35°C, black/red soil. Kharif, 6-8 months. Yield: 15-25 qt/ha seed cotton. Apply Urea 150 + DAP 100 + MOP 60 kg/ha.'
    if (t.includes('maize') || t.includes('corn'))
      return 'Maize: N=120-150 kg/ha, P=60, K=60, pH 6.0-7.5, 500-800mm water, 90-120 days. Yield: 5-8 t/ha. Apply 50% N at sowing + 50% at knee-high stage.'
    if (t.includes('tomato'))
      return 'Tomato: N=150 kg/ha, P=75, K=100, pH 6.0-7.0, 20-27°C, drip irrigation preferred. Yield: 25-40 t/ha. Apply Ca spray at flowering to prevent blossom end rot.'
    if (t.includes('groundnut') || t.includes('peanut'))
      return 'Groundnut: N=20 kg/ha (Rhizobium fixed), P=60, K=60, pH 6.0-6.5, sandy loam. 90-120 days. Yield: 15-25 qt/ha pods. Gypsum 500 kg/ha at pegging stage boosts yield.'
    return 'Share your soil values: N, P, K (kg/ha), pH, and district/state. I will recommend top 3 crops with expected yield and fertilizer plan for your specific conditions.'
  }

  // ── Fertilizer module ──
  if (module === 'fertilizer') {
    if (t.includes('urea')) return 'Urea (46% N): Rice=130 kg/ha, Wheat=120, Maize=150. Apply in 3 splits: 25% basal + 50% tillering + 25% panicle. Never apply before heavy rain — leaching loss.'
    if (t.includes('dap') || t.includes('phosphorus')) return 'DAP (18-46-0): Apply 100-125 kg/ha as basal at sowing. Place 5cm below seed. For P-deficient soil (<25 kg/ha), increase to 150 kg/ha.'
    if (t.includes('mop') || t.includes('potash') || t.includes('potassium')) return 'MOP (60% K₂O): Apply 50-100 kg/ha as basal. Improves drought tolerance, grain quality, disease resistance. Essential for rice, cotton, potato, banana.'
    if (t.includes('zinc') || t.includes('zn')) return 'Zinc Sulphate (ZnSO₄): Apply 25 kg/ha as basal or spray 5g/L if deficiency seen. Deficiency shows as whitish stripes on young leaves. Widely deficient in Indian soils.'
    if (t.includes('yellow') || t.includes('deficiency')) return 'Deficiency symptoms:\n• Old leaves yellow = Nitrogen → spray Urea 2%\n• Purple leaves = Phosphorus → DAP 50 kg/ha\n• Burnt tips = Potassium → MOP 25 kg/ha\n• White stripes young leaves = Zinc → ZnSO₄ spray 5g/L'
    return 'Share your crop name and current soil NPK status (kg/ha or high/medium/low). I will give a complete fertilizer schedule with exact dosages and timing.'
  }

  // ── Disease module ──
  if (module === 'disease') {
    if (t.includes('blight')) return 'Blight: Spray Mancozeb 75WP @ 2.5g/L or Copper oxychloride 50WP @ 3g/L. Repeat every 7-10 days. Remove infected leaves. Avoid overhead irrigation. Apply in early morning or evening.'
    if (t.includes('rust')) return 'Rust: Spray Propiconazole 25EC @ 1ml/L or Tebuconazole 25.9EC @ 1ml/L. Apply at first sign, repeat every 10 days. Ensure adequate potassium nutrition (MOP 25 kg/ha).'
    if (t.includes('wilt')) return 'Wilt (Fusarium): Remove infected plants immediately. Drench soil with Trichoderma viride 5kg/ha. No effective chemical cure. Improve field drainage. Use resistant varieties next season.'
    if (t.includes('yellow') || t.includes('yellowing')) return 'Yellowing causes:\n1) Old leaves yellow = N deficiency → Urea spray 2%\n2) Young leaves yellow, green veins = Fe deficiency → FeSO₄ 5g/L\n3) All leaves pale = overwatering → improve drainage\n4) Interveinal yellowing = Mg deficiency → MgSO₄ 10g/L'
    if (t.includes('spot')) return 'Leaf spots: Spray Carbendazim 50WP @ 1g/L + Mancozeb 75WP @ 2g/L tank mix. Apply in evening. Maintain plant spacing for air circulation. Repeat every 10 days.'
    if (t.includes('aphid') || t.includes('pest') || t.includes('insect')) return 'Aphids/sucking pests: Spray Imidacloprid 17.8SL @ 0.3ml/L or Thiamethoxam 25WG @ 0.3g/L. Organic option: Neem oil 5ml/L + liquid soap 2ml/L. Spray on leaf underside.'
    return 'Describe the symptoms clearly:\n• Which leaves are affected? (old/young)\n• What color change? (yellow/brown/black)\n• Any spots, wilting, or rotting smell?\n\nOr upload a clear leaf photo in the Disease Advisor section for CNN analysis.'
  }

  // ── Market module ──
  if (module === 'market') {
    if (t.includes('rice') || t.includes('paddy')) return 'Rice MSP 2024-25: ₹2,300/qtl (common), ₹2,320 (grade A). Market: ₹2,400-2,800/qtl. Best selling: Oct-Dec post-harvest. Use e-NAM platform for price comparison across mandis.'
    if (t.includes('wheat')) return 'Wheat MSP 2024-25: ₹2,275/qtl. Market: ₹2,300-2,600/qtl. Best time: April-May. Store in sealed bags if price < MSP — expect 10-15% rise by May-June.'
    if (t.includes('cotton')) return 'Cotton MSP 2024-25: ₹7,121/qtl medium staple, ₹7,521 long staple. Market: ₹7,000-8,500. Sell through CCI or APMC for MSP guarantee. Shankar-6 variety fetches premium.'
    if (t.includes('msp') || t.includes('support price')) return 'MSP 2024-25:\n• Rice: ₹2,300/qtl\n• Wheat: ₹2,275/qtl\n• Maize: ₹2,090/qtl\n• Cotton: ₹7,121/qtl\n• Groundnut: ₹6,783/qtl\n• Soybean: ₹4,892/qtl\n• Sugarcane: ₹340/qtl'
    return 'Tell me your crop name and approximate harvest quantity. I will advise on current MSP, mandi prices, best selling timing, and nearest procurement centres.'
  }

  // ── Irrigation module ──
  if (module === 'irrigation') {
    if (t.includes('drip')) return 'Drip irrigation saves 40-60% water vs flood. Installation: ₹60,000-1,20,000/acre. Subsidy: 55-75% under PMKSY — apply at district agriculture office. Best for vegetables, cotton, sugarcane, orchards.'
    if (t.includes('rice') || t.includes('paddy')) return 'Rice irrigation: Maintain 5cm water. Drain 2 days before fertilizer application. Irrigate every 2-3 days (sandy soil) or 4-5 days (clay). Critical stages: tillering + panicle initiation + grain filling.'
    if (t.includes('wheat')) return 'Wheat: Exactly 5 irrigations at 21, 42, 65, 85, 105 DAS. Total water: 400-450mm. Missing even one irrigation = 15-20% yield loss. Most critical: crown root initiation (21 DAS).'
    if (t.includes('when') || t.includes('how often') || t.includes('schedule')) return 'Irrigation by soil type:\n• Sandy loam = every 3-4 days\n• Loam = every 5-7 days\n• Clay = every 8-10 days\n\nAlways irrigate early morning (6-8 AM). Check soil at 10cm depth — if dry, irrigate.'
    return 'Share crop name, growth stage (vegetative/flowering/grain fill), soil type, and water source. I will give a precise irrigation schedule with exact intervals and amounts.'
  }

  // ── Weather module ──
  if (module === 'weather') {
    if (t.includes('rain') || t.includes('monsoon')) return 'Pre-monsoon prep: Clear drainage channels, apply preventive fungicide (high humidity = fungal risk), complete sowing by June 15 for Kharif, stock fertilizers before prices rise in June.'
    if (t.includes('drought') || t.includes('dry')) return 'Drought: Irrigate only at critical stages (flowering, grain fill). Spray 1% KNO₃ to reduce stress. Mulching conserves moisture. Use short-duration varieties (75-90 days) in drought-prone areas.'
    return 'Share your location (district, state) and current crop stage. I will advise on optimal irrigation timing, disease risk based on humidity, and best sowing/harvesting windows.'
  }

  return 'Ask me about crops, soil nutrients, disease treatment, market prices (MSP), or irrigation. I will give specific, practical farming advice.'
}

module.exports = router
