const { getWeatherData } = require('../services/weatherService')
const { generateReply }  = require('../services/chatService')
const History            = require('../models/History')

exports.current = async (req, res) => {
  try {
    const { location } = req.body
    if (!location) return res.status(400).json({ message: 'Location required' })

    const data = await getWeatherData(location)

    await History.create({
      type: 'weather', input: { location }, result: { current: data.current, alerts: data.alerts },
      summary: `${data.locationName}: ${data.current.temp}°C, ${data.current.description}`
    })

    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.chat = async (req, res) => {
  try {
    const { messages } = req.body
    const reply = await generateReply('weather', messages)
    res.json({ reply })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
