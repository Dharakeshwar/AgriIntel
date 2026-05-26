const https = require('https')

async function extractSoilData(text) {
  const apiKey = (process.env.OPENROUTER_API_KEY || '').trim()
  if (!apiKey) throw new Error('OPENROUTER_API_KEY missing')

  const prompt = `You are a soil data extraction assistant.
Extract soil nutrient values from the text below.
Return ONLY valid JSON with exactly these keys: nitrogen, phosphorus, potassium, ph
Use numbers for found values. Use null if not found.
Do not add explanation. Do not add markdown. Do not add extra text.

Example output:
{"nitrogen": 90, "phosphorus": 42, "potassium": 43, "ph": 6.5}

Text to analyse:
${text.substring(0, 3000)}`

  const body = JSON.stringify({
    model: 'openrouter/auto',
    messages: [{ role: 'user', content: prompt }],
    max_tokens:  120,
    temperature: 0,
  })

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
          const parsed = JSON.parse(data)
          if (res.statusCode !== 200) {
            return reject(new Error(`OpenRouter HTTP ${res.statusCode}`))
          }

          // Safe content extraction per spec
          const content = parsed?.choices?.[0]?.message?.content || ''
          console.log('[SOIL] Raw AI content:', content.substring(0, 200))

          // Safe JSON parse per spec
          let result
          try {
            // Strip markdown code blocks if present
            const cleaned = content
              .replace(/```json/gi, '')
              .replace(/```/g, '')
              .trim()
            result = JSON.parse(cleaned)
          } catch (parseErr) {
            // Try to extract JSON from content
            const match = content.match(/\{[\s\S]*?\}/)
            if (!match) {
              return reject(new Error('Could not extract soil values from the uploaded report.'))
            }
            try {
              result = JSON.parse(match[0])
            } catch {
              return reject(new Error('Could not extract soil values from the uploaded report.'))
            }
          }

          resolve({
            N:  result.nitrogen   != null ? parseFloat(result.nitrogen)   : (result.N   != null ? parseFloat(result.N)  : null),
            P:  result.phosphorus != null ? parseFloat(result.phosphorus) : (result.P   != null ? parseFloat(result.P)  : null),
            K:  result.potassium  != null ? parseFloat(result.potassium)  : (result.K   != null ? parseFloat(result.K)  : null),
            pH: result.ph         != null ? parseFloat(result.ph)         : (result.pH  != null ? parseFloat(result.pH) : null),
          })
        } catch (e) {
          reject(new Error('Failed to process soil report response.'))
        }
      })
    })

    req.on('error', e => reject(new Error('Network error: ' + e.message)))
    req.setTimeout(20000, () => { req.destroy(); reject(new Error('Soil extraction timeout')) })
    req.write(body)
    req.end()
  })
}

module.exports = { extractSoilData }
