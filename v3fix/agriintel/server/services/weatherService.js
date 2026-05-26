const axios = require('axios')

const OW_BASE = 'https://api.openweathermap.org/data/2.5'
const GEO_BASE = 'https://api.openweathermap.org/geo/1.0'

/**
 * Geocode a location string to {lat, lon, name}
 */
async function geocodeLocation(location) {
  // If already lat,lon format
  if (/^-?\d+\.?\d*,-?\d+\.?\d*$/.test(location.trim())) {
    const [lat, lon] = location.split(',').map(Number)
    return { lat, lon, name: `${lat},${lon}` }
  }

  const res = await axios.get(`${GEO_BASE}/direct`, {
    params: { q: location, limit: 1, appid: process.env.WEATHER_API_KEY }
  })
  if (!res.data?.length) throw new Error(`Location not found: ${location}`)
  const { lat, lon, name, country } = res.data[0]
  return { lat, lon, name: `${name}, ${country}` }
}

/**
 * Fetch current weather + 5-day forecast
 */
async function getWeatherData(location) {
  const { lat, lon, name } = await geocodeLocation(location)
  const apiKey = process.env.WEATHER_API_KEY

  const [currentRes, forecastRes] = await Promise.all([
    axios.get(`${OW_BASE}/weather`, { params: { lat, lon, appid: apiKey, units: 'metric' } }),
    axios.get(`${OW_BASE}/forecast`, { params: { lat, lon, appid: apiKey, units: 'metric', cnt: 40 } }),
  ])

  const c = currentRes.data
  const current = {
    temp:        Math.round(c.main.temp),
    feelsLike:   Math.round(c.main.feels_like),
    humidity:    c.main.humidity,
    windSpeed:   Math.round(c.wind.speed * 3.6), // m/s → km/h
    visibility:  c.visibility ? Math.round(c.visibility / 1000) : null,
    description: c.weather[0]?.description,
    icon:        weatherEmoji(c.weather[0]?.id),
    clouds:      c.clouds?.all,
    rain1h:      c.rain?.['1h'] || 0,
  }

  // Daily forecast (every 8 entries = 24h)
  const dailyMap = {}
  for (const entry of forecastRes.data.list) {
    const date = entry.dt_txt.split(' ')[0]
    if (!dailyMap[date]) dailyMap[date] = []
    dailyMap[date].push(entry)
  }
  const forecast = Object.entries(dailyMap).slice(0, 5).map(([date, entries]) => ({
    date,
    maxTemp:  Math.round(Math.max(...entries.map(e => e.main.temp_max))),
    minTemp:  Math.round(Math.min(...entries.map(e => e.main.temp_min))),
    rain:     entries.reduce((s, e) => s + (e.rain?.['3h'] || 0), 0).toFixed(1),
    humidity: Math.round(entries.reduce((s, e) => s + e.main.humidity, 0) / entries.length),
    icon:     weatherEmoji(entries[0].weather[0]?.id),
  }))

  // Generate agricultural alerts
  const totalRain24h = forecastRes.data.list.slice(0, 8).reduce((s, e) => s + (e.rain?.['3h'] || 0), 0)
  const alerts = generateAlerts(current, forecast, totalRain24h)

  return { locationName: name, current, forecast, alerts, meta: { lat, lon } }
}

function generateAlerts(current, forecast, totalRain24h) {
  const alerts = {}

  if (totalRain24h > 15) alerts.rain = `Heavy rain expected in next 24h (~${totalRain24h.toFixed(1)}mm). Delay field operations.`
  else if (totalRain24h > 5) alerts.rain = `Moderate rain expected (~${totalRain24h.toFixed(1)}mm). Check drainage.`

  if (current.temp >= 15 && current.temp <= 30 && current.humidity < 80) {
    alerts.sowing = 'Conditions are favourable for sowing. Temperature and humidity within optimal range.'
  } else if (current.temp > 35) {
    alerts.sowing = 'High temperature. Avoid sowing heat-sensitive crops. Use shade nets if needed.'
  }

  if (totalRain24h > 10) {
    alerts.irrigation = 'Skip irrigation — adequate rainfall expected in next 24 hours.'
  } else if (current.humidity < 50 && current.temp > 30) {
    alerts.irrigation = 'High evapotranspiration. Consider irrigating in the early morning or evening.'
  } else {
    alerts.irrigation = 'Monitor soil moisture. Irrigate if soil is dry below 5cm depth.'
  }

  if (current.humidity > 75 && current.temp > 20 && current.temp < 35) {
    alerts.disease = 'High humidity and warm temperatures increase risk of fungal diseases (blight, rust, mildew). Apply preventive fungicide.'
    alerts.diseaseRisk = 'High'
  } else if (current.humidity > 65) {
    alerts.disease = 'Moderate humidity. Monitor crops for early signs of fungal infection.'
    alerts.diseaseRisk = 'Medium'
  } else {
    alerts.disease = 'Disease risk is low. Maintain routine crop monitoring.'
    alerts.diseaseRisk = 'Low'
  }

  return alerts
}

function weatherEmoji(id) {
  if (!id) return '🌤️'
  if (id >= 200 && id < 300) return '⛈️'
  if (id >= 300 && id < 400) return '🌦️'
  if (id >= 500 && id < 600) return '🌧️'
  if (id >= 600 && id < 700) return '❄️'
  if (id >= 700 && id < 800) return '🌫️'
  if (id === 800)             return '☀️'
  if (id > 800)               return '⛅'
  return '🌤️'
}

module.exports = { getWeatherData, geocodeLocation }
