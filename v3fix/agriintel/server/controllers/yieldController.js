const { getWeatherData } = require('../services/weatherService')
const { generateReply }  = require('../services/chatService')
const History            = require('../models/History')

// Base yield ranges (tonnes/ha) per crop
const YIELD_BASE = {
  Rice: [3, 7], Wheat: [2.5, 6], Maize: [3, 9], Cotton: [1.5, 4],
  Sugarcane: [60, 110], Soybean: [1.2, 3], Groundnut: [1.5, 4],
  Mustard: [1, 2.5], Barley: [2, 5], Jowar: [1.5, 4],
  Bajra: [1.5, 4], Lentil: [0.8, 2], Tomato: [20, 60], Potato: [15, 45], Onion: [15, 35],
}

const SOIL_FACTOR = { Sandy: 0.75, Loamy: 1.0, Clay: 0.85, Silt: 0.90, Peat: 0.95, Chalky: 0.80, 'Sandy Loam': 0.92, 'Clay Loam': 0.88 }
const IRR_FACTOR  = { Rainfed: 0.70, Drip: 1.0, Sprinkler: 0.90, Flood: 0.85, Furrow: 0.82 }
const STAGE_FACTOR= { Germination: 0.95, Vegetative: 0.90, Flowering: 1.0, Fruiting: 1.05, Maturity: 1.0 }

function computeNutrientFactor(N, P, K) {
  const nScore = Math.min(1, N / 100)
  const pScore = Math.min(1, P / 60)
  const kScore = Math.min(1, K / 60)
  return 0.4 * nScore + 0.3 * pScore + 0.3 * kScore
}

exports.analyze = async (req, res) => {
  try {
    const { crop, N, P, K, pH, irrigation, soilType, cropStage, location } = req.body
    if (!crop || !N || !P || !K || !pH || !irrigation || !soilType || !cropStage || !location)
      return res.status(400).json({ message: 'All fields required' })

    const base = YIELD_BASE[crop] || [1, 3]
    const sf   = SOIL_FACTOR[soilType]   || 0.85
    const irf  = IRR_FACTOR[irrigation]  || 0.85
    const stf  = STAGE_FACTOR[cropStage] || 1.0
    const nf   = computeNutrientFactor(parseFloat(N), parseFloat(P), parseFloat(K))
    const phf  = parseFloat(pH) >= 5.5 && parseFloat(pH) <= 7.5 ? 1.0 : 0.85

    let weatherMod = 1.0
    let weatherInfo = {}
    try {
      const wd = await getWeatherData(location)
      const t  = wd.current.temp
      weatherInfo = wd.current
      if (t > 40 || t < 10) weatherMod = 0.75
      else if (t > 35 || t < 15) weatherMod = 0.90
    } catch {}

    const combinedFactor = sf * irf * stf * nf * phf * weatherMod
    const lo = (base[0] * combinedFactor).toFixed(2)
    const hi = (base[1] * combinedFactor).toFixed(2)

    const confidence = Math.round(combinedFactor * 100)
    const risk = confidence >= 75 ? 'Low' : confidence >= 50 ? 'Medium' : 'High'

    const factors = []
    if (nf < 0.7) factors.push('nutrient deficiency')
    if (sf < 0.85) factors.push('soil type constraint')
    if (irf < 0.85) factors.push('irrigation method')
    if (weatherMod < 1.0) factors.push('adverse temperature')
    if (phf < 1.0) factors.push('suboptimal pH')
    const limitingFactor = factors.length ? factors.join(', ') : 'None significant'

    const result = {
      yieldRange: `${lo} – ${hi} tonnes/ha`,
      confidence,
      risk,
      limitingFactor,
      seasonSuitability: weatherMod >= 0.9 ? 'Good' : weatherMod >= 0.75 ? 'Fair' : 'Poor',
      advice: risk === 'Low'
        ? `Excellent growing conditions. Expected yield: ${lo}–${hi} t/ha. Maintain current practices.`
        : risk === 'Medium'
        ? `Moderate yield expected (${lo}–${hi} t/ha). Address: ${limitingFactor} for better results.`
        : `Below-average yield risk. Key constraints: ${limitingFactor}. Consider expert consultation before investing further.`,
    }

    await History.create({ type: 'yield', input: req.body, result, summary: `${crop} yield: ${lo}–${hi} t/ha` })
    res.json(result)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.chat = async (req, res) => {
  try {
    const { messages } = req.body
    const reply = await generateReply('yield', messages)
    res.json({ reply })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
