const { getMarketData }  = require('../services/marketForecastService')
const { generateReply }  = require('../services/chatService')
const History            = require('../models/History')

exports.analyze = async (req, res) => {
  try {
    const { crop } = req.body
    if (!crop) return res.status(400).json({ message: 'Crop name required' })

    const data = await getMarketData(crop)

    await History.create({
      type: 'market', input: { crop }, result: data,
      summary: `${crop}: ₹${data.currentPrice}/Qtl – ${data.trend}`
    })

    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.chat = async (req, res) => {
  try {
    const { messages } = req.body
    const reply = await generateReply('market', messages)
    res.json({ reply })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
