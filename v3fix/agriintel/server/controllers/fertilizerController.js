const { generateReply } = require('../services/chatService')
const History           = require('../models/History')

// Crop nutrient requirements (N, P, K in kg/ha)
const CROP_REQ = {
  Rice:     { N: 100, P: 50,  K: 50  },
  Wheat:    { N: 120, P: 60,  K: 40  },
  Maize:    { N: 150, P: 75,  K: 60  },
  Cotton:   { N: 100, P: 50,  K: 50  },
  Sugarcane:{ N: 180, P: 80,  K: 100 },
  Soybean:  { N: 30,  P: 80,  K: 40  },
  Groundnut:{ N: 20,  P: 80,  K: 60  },
  Mustard:  { N: 80,  P: 40,  K: 40  },
  Barley:   { N: 90,  P: 45,  K: 30  },
  Tomato:   { N: 120, P: 80,  K: 100 },
  Potato:   { N: 150, P: 100, K: 150 },
  Onion:    { N: 100, P: 50,  K: 100 },
}

function nutrientStatus(current, required) {
  const ratio = current / required
  if (ratio >= 0.9) return { status: 'Adequate', deficit: 0 }
  if (ratio >= 0.6) return { status: 'Deficient', deficit: Math.round(required - current) }
  return { status: 'Severely Deficient', deficit: Math.round(required - current) }
}

function fertilizerForNutrient(nutrient, deficit) {
  if (deficit <= 0) return 'No additional application needed'
  const recs = {
    N: `Apply ${Math.round(deficit / 0.46)} kg/ha Urea (split: 50% basal + 50% top-dress)`,
    P: `Apply ${Math.round(deficit / 0.46)} kg/ha DAP or ${Math.round(deficit / 0.16)} kg/ha Single Super Phosphate (SSP) at basal`,
    K: `Apply ${Math.round(deficit / 0.60)} kg/ha Muriate of Potash (MOP) as basal application`,
  }
  return recs[nutrient] || `Supplement with ${deficit} kg/ha of ${nutrient} fertilizer`
}

function phStatus(pH) {
  const p = parseFloat(pH)
  if (p < 5.0) return 'Highly Acidic – Apply 2–3 t/ha agricultural lime. Repeat after soil test.'
  if (p < 5.5) return 'Acidic – Apply 1–2 t/ha lime. Suitable for tea, potato, blueberry.'
  if (p <= 7.0) return 'Optimal – Ideal pH range for most crops.'
  if (p <= 7.5) return 'Slightly Alkaline – Suitable for wheat, barley, cotton.'
  if (p <= 8.0) return 'Alkaline – Apply 500–1000 kg/ha gypsum or sulphur. Limit to tolerant crops.'
  return 'Highly Alkaline – Major soil amendment required. Consult agronomist.'
}

exports.analyze = async (req, res) => {
  try {
    const { crop, N, P, K, pH } = req.body
    if (!crop || !N || !P || !K || !pH) return res.status(400).json({ message: 'All fields required' })

    const req2 = CROP_REQ[crop] || { N: 100, P: 50, K: 50 }
    const nv = parseFloat(N), pv = parseFloat(P), kv = parseFloat(K)

    const nStat = nutrientStatus(nv, req2.N)
    const pStat = nutrientStatus(pv, req2.P)
    const kStat = nutrientStatus(kv, req2.K)

    const nutrients = {
      N: { ...nStat, recommendation: fertilizerForNutrient('N', nStat.deficit) },
      P: { ...pStat, recommendation: fertilizerForNutrient('P', pStat.deficit) },
      K: { ...kStat, recommendation: fertilizerForNutrient('K', kStat.deficit) },
    }

    const warnings = []
    if (nv > req2.N * 1.5) warnings.push('Excess Nitrogen detected. Risk of lodging, pest attraction, and groundwater contamination. Reduce N application.')
    if (pv > req2.P * 1.5) warnings.push('Excess Phosphorus may cause micronutrient (Zn, Fe) deficiency. Avoid further P application.')
    if (parseFloat(pH) < 5.5) warnings.push('Acidic soil reduces nutrient availability. Lime application recommended before fertilizing.')
    if (parseFloat(pH) > 8.0) warnings.push('Highly alkaline soil locks out Fe, Mn, Zn. Apply chelated micronutrients as foliar spray.')

    const deficits = [nStat, pStat, kStat].filter(s => s.status !== 'Adequate')
    const primaryFertilizer = nStat.deficit > 0 ? 'Urea (46% N)' : pStat.deficit > 0 ? 'DAP (18% N, 46% P)' : kStat.deficit > 0 ? 'MOP (60% K)' : 'None required'
    const secondaryFertilizer = nStat.deficit > 0 && pStat.deficit > 0 ? 'DAP (18% N, 46% P)' : pStat.deficit > 0 && kStat.deficit > 0 ? 'NPK Complex (12:32:16)' : 'None'

    const result = {
      nutrients,
      phStatus: phStatus(pH),
      primaryFertilizer,
      secondaryFertilizer,
      applicationTiming: 'Basal: at sowing | Top-dress N: 30 & 60 days after sowing',
      warnings,
      advice: deficits.length === 0
        ? `Soil nutrients are adequate for ${crop}. Maintain current fertility with organic matter inputs.`
        : `${deficits.length} nutrient(s) deficient for ${crop}. Follow the recommendation below for optimal yield.`,
    }

    await History.create({ type: 'fertilizer', input: req.body, result, summary: `${crop} – N:${nStat.status}, P:${pStat.status}, K:${kStat.status}` })
    res.json(result)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.chat = async (req, res) => {
  try {
    const { messages } = req.body
    const reply = await generateReply('fertilizer', messages)
    res.json({ reply })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
