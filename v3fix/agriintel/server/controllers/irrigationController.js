const { getWeatherData } = require('../services/weatherService')
const { generateReply }  = require('../services/chatService')
const History            = require('../models/History')

// Crop water requirement (mm per week)
const CROP_WATER = {
  Rice: 35, Wheat: 20, Maize: 25, Cotton: 22, Sugarcane: 40,
  Soybean: 18, Groundnut: 20, Tomato: 22, Potato: 20, Onion: 18
}

// Field capacity days before next irrigation
const SOIL_FC = {
  Sandy: 3, Loamy: 6, Clay: 9, Silt: 7, 'Sandy Loam': 4, 'Clay Loam': 7
}

exports.analyze = async (req, res) => {
  try {
    const { crop, soilType, location } = req.body
    if (!crop || !soilType || !location) return res.status(400).json({ message: 'All fields required' })

    let weather = {}, forecast = [], totalRain24h = 0

    try {
      const wd       = await getWeatherData(location)
      weather        = wd.current
      forecast       = wd.forecast || []
      totalRain24h   = forecast.slice(0, 1).reduce((s, f) => s + parseFloat(f.rain || 0), 0)
    } catch {}

    const weeklyReq    = CROP_WATER[crop] || 20
    const soilDays     = SOIL_FC[soilType] || 6
    const rainCover    = totalRain24h / (weeklyReq / 7) // fraction covered by rain

    const warnings = []
    let action = 'Schedule Irrigation'
    let irrigationWindow = 'Within 2 days'
    let waterReq = `${((weeklyReq / 7) * soilDays).toFixed(0)} mm`

    if (totalRain24h >= weeklyReq / 7) {
      action           = 'Delay'
      irrigationWindow = `Delay by ${soilDays} days`
      irrigationWindow = `Skip – adequate rain (${totalRain24h.toFixed(1)}mm expected)`
      waterReq         = '0 mm (rain-fed)'
    } else if (totalRain24h > 5) {
      action           = 'Partial Irrigation'
      irrigationWindow = 'Reduce application by 40% in next cycle'
      waterReq         = `${((weeklyReq / 7) * soilDays * 0.6).toFixed(0)} mm`
    } else if (weather.humidity < 45 && weather.temp > 33) {
      action           = 'Irrigate Now'
      irrigationWindow = 'Within 12 hours – high evapotranspiration'
      warnings.push('High temperature and low humidity causing rapid soil moisture depletion.')
    } else {
      action           = 'Irrigate Now'
      irrigationWindow = 'Early morning (6–8 AM) for minimal evaporation loss'
    }

    if (weather.temp > 38) warnings.push('Extreme heat detected. Irrigate at night or early morning to prevent heat stress.')
    if (soilType === 'Sandy') warnings.push('Sandy soil drains quickly. Consider splitting irrigation into 2 sessions.')
    if (soilType === 'Clay')  warnings.push('Clay soil retains water. Avoid over-irrigation to prevent root rot and anaerobic conditions.')

    const result = {
      action, irrigationWindow, waterRequirement: waterReq,
      expectedRainfall:    `${totalRain24h.toFixed(1)} mm (next 24h)`,
      soilMoistureStatus:  totalRain24h > 5 ? 'Moist' : weather.humidity > 70 ? 'Adequate' : 'Dry',
      nextCheck:           `In ${soilDays} days`,
      reason:              totalRain24h >= weeklyReq / 7
        ? `Expected rainfall (${totalRain24h.toFixed(1)}mm) meets crop water requirement. Skip irrigation.`
        : `No significant rain expected. ${crop} on ${soilType} soil needs irrigation.`,
      warnings,
    }

    await History.create({ type: 'irrigation', input: req.body, result, summary: `${crop} (${soilType}): ${action}` })
    res.json(result)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.chat = async (req, res) => {
  try {
    const { messages } = req.body
    const reply = await generateReply('irrigation', messages)
    res.json({ reply })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
