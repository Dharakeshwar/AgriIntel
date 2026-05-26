const { getWeatherData } = require('../services/weatherService')
const { generateReply }  = require('../services/chatService')
const History            = require('../models/History')

// Crop recommendation logic
const CROP_DATA = {
  Rice:       { N: [80,120], P: [40,60],  K: [40,60],  pH: [5.5,6.5], temp: [20,35], humidity: [70,90], rainfall: [100,200] },
  Wheat:      { N: [80,120], P: [40,60],  K: [40,60],  pH: [6.0,7.5], temp: [12,25], humidity: [50,70], rainfall: [25,75]  },
  Maize:      { N: [100,150],P: [40,70],  K: [40,70],  pH: [5.8,7.0], temp: [18,32], humidity: [50,80], rainfall: [50,100] },
  Cotton:     { N: [50,120], P: [30,70],  K: [30,70],  pH: [6.0,7.5], temp: [21,35], humidity: [40,65], rainfall: [50,100] },
  Sugarcane:  { N: [100,200],P: [40,80],  K: [50,100], pH: [6.0,7.5], temp: [20,35], humidity: [60,80], rainfall: [75,200] },
  Soybean:    { N: [20,40],  P: [60,80],  K: [20,40],  pH: [6.0,7.0], temp: [20,30], humidity: [50,70], rainfall: [50,100] },
  Groundnut:  { N: [10,20],  P: [60,80],  K: [60,80],  pH: [5.5,7.0], temp: [25,35], humidity: [50,70], rainfall: [50,75]  },
  Mustard:    { N: [60,90],  P: [20,40],  K: [20,40],  pH: [6.0,7.5], temp: [10,25], humidity: [40,60], rainfall: [25,50]  },
  Lentil:     { N: [15,30],  P: [40,60],  K: [20,40],  pH: [6.0,7.5], temp: [15,25], humidity: [40,60], rainfall: [25,50]  },
  Chickpea:   { N: [15,30],  P: [40,60],  K: [20,40],  pH: [6.0,8.0], temp: [15,30], humidity: [35,55], rainfall: [15,40]  },
  Tomato:     { N: [100,150],P: [60,100], K: [60,100], pH: [5.5,7.0], temp: [18,30], humidity: [50,70], rainfall: [25,50]  },
  Potato:     { N: [100,150],P: [80,120], K: [80,120], pH: [5.0,6.5], temp: [15,25], humidity: [60,80], rainfall: [25,75]  },
}

function scoreInRange(val, [min, max]) {
  if (val >= min && val <= max) return 1
  const dist = val < min ? min - val : val - max
  const range = max - min || 1
  return Math.max(0, 1 - dist / range)
}

function recommendCrops(N, P, K, pH, weather) {
  const { temp = 25, humidity = 60, rainfall = 60 } = weather || {}
  const scores = []

  for (const [crop, req] of Object.entries(CROP_DATA)) {
    const s =
      scoreInRange(N, req.N) * 0.20 +
      scoreInRange(P, req.P) * 0.15 +
      scoreInRange(K, req.K) * 0.15 +
      scoreInRange(pH, req.pH) * 0.20 +
      scoreInRange(temp, req.temp) * 0.15 +
      scoreInRange(humidity, req.humidity) * 0.08 +
      scoreInRange(rainfall, req.rainfall) * 0.07

    scores.push({ name: crop, confidence: parseFloat(s.toFixed(3)) })
  }

  return scores.sort((a, b) => b.confidence - a.confidence).slice(0, 3)
}

// ── Analyze ───────────────────────────────────────────────────────
exports.analyze = async (req, res) => {
  try {
    const { N, P, K, pH, location } = req.body
    if (!N || !P || !K || !pH || !location) return res.status(400).json({ message: 'All fields required' })

    const nv = parseFloat(N), pv = parseFloat(P), kv = parseFloat(K), phv = parseFloat(pH)

    let weather = {}
    try {
      const wd = await getWeatherData(location)
      weather  = {
        temp:     wd.current.temp,
        humidity: wd.current.humidity,
        rainfall: wd.current.rain1h * 30 || 60, // crude monthly estimate
      }
    } catch {}

    const crops = recommendCrops(nv, pv, kv, phv, weather)
    const top   = crops[0]

    const risk = top.confidence > 0.75 ? 'Low' : top.confidence > 0.5 ? 'Medium' : 'High'
    const advice = top.confidence > 0.75
      ? `${top.name} is highly recommended for your soil and climate. Confidence: ${(top.confidence * 100).toFixed(1)}%.`
      : top.confidence > 0.5
      ? `${top.name} can be grown but soil amendments may be needed. Consider soil testing.`
      : `No strongly suitable crop found. Soil amendment or diversification is advised. Consult a local agronomist.`

    const result = {
      crops,
      advice,
      risk,
      reason: `Analysis based on N=${N}, P=${P}, K=${K}, pH=${pH}, Temp=${weather.temp || 'N/A'}°C, Humidity=${weather.humidity || 'N/A'}%`,
      weather,
    }

    await History.create({ type: 'crop', input: { N, P, K, pH, location }, result, summary: `Crop: ${top.name} (${(top.confidence*100).toFixed(0)}% match)` })
    res.json(result)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ── Chat ──────────────────────────────────────────────────────────
exports.chat = async (req, res) => {
  try {
    const { messages } = req.body
    if (!Array.isArray(messages)) return res.status(400).json({ message: 'messages array required' })
    const reply = await generateReply('crop', messages)
    res.json({ reply })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
