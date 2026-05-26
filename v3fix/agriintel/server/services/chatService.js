const axios = require('axios')

const SMART_FALLBACK = {
  crop:       'Share your N, P, K values (kg/ha), soil pH, and location for crop recommendations.',
  yield:      'Share your crop, soil conditions, irrigation method, and growth stage for yield estimation.',
  fertilizer: 'Share your crop name and NPK levels for specific fertilizer recommendations.',
  disease:    'Describe leaf symptoms or upload a photo using the Disease Advisor for CNN analysis.',
  weather:    'Share your location for weather-based farming decisions.',
  market:     'Tell me which crop you want to sell for mandi price and timing advice.',
  irrigation: 'Share your crop, soil type, and location for irrigation scheduling.',
}

async function generateReply(module, messages) {
  const last = [...messages].reverse().find(m => m.role === 'user')
  if (!last) return 'Please ask a farming question.'

  const apiKey = (process.env.OPENROUTER_API_KEY || '').trim()
  if (!apiKey) return getOffline(module, last.content)

  const models = [
    'deepseek/deepseek-r1:free',
    'deepseek/deepseek-chat:free',
    'google/gemini-2.0-flash-exp:free',
    'meta-llama/llama-4-scout:free',
    'qwen/qwen3-8b:free',
  ]

  for (const model of models) {
    try {
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model,
          messages: [
            { role: 'system', content: 'You are an expert agricultural advisor for Indian farmers. Max 100 words.' },
            { role: 'user',   content: last.content }
          ],
          max_tokens: 200, temperature: 0.7,
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'HTTP-Referer':  'http://localhost:5173',
            'X-Title':       'AgriIntel',
            'Content-Type':  'application/json',
          },
          timeout: 18000,
        }
      )
      const text = response.data?.choices?.[0]?.message?.content
      if (text && text.trim()) return text.trim()
    } catch {}
  }
  return getOffline(module, last.content)
}

function getOffline(module, message) {
  const t = (message || '').toLowerCase()
  if (t.includes('hi') || t.includes('hello'))
    return `Hello! I am your ${module} advisor. ${SMART_FALLBACK[module] || 'Share your farm details.'}`
  return SMART_FALLBACK[module] || 'Please share your farming situation for advice.'
}

module.exports = { generateReply }
