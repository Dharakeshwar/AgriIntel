require('dotenv').config()
const path     = require('path')
const express  = require('express')
const cors     = require('cors')
const mongoose = require('mongoose')

const app = express()

console.log('==================================================')
console.log(' AgriIntel Cloud AI — Server Starting')
console.log('==================================================')
console.log(' MONGODB_URI      :', process.env.MONGODB_URI      ? '✅' : '❌ MISSING')
console.log(' WEATHER_API_KEY  :', process.env.WEATHER_API_KEY  ? '✅' : '❌ MISSING')
console.log(' PLANTNET_API_KEY :', process.env.PLANTNET_API_KEY ? '✅' : '❌ MISSING')
console.log(' JWT_SECRET       :', process.env.JWT_SECRET       ? '✅' : '❌ MISSING')
console.log(' OPENROUTER_KEY   :', process.env.OPENROUTER_API_KEY
  ? `✅ (${process.env.OPENROUTER_API_KEY.length} chars)` : '❌ MISSING')
console.log('==================================================')

app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }))
app.use(express.json({ limit: '20mb' }))
app.use(express.urlencoded({ extended: true, limit: '20mb' }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Core routes
app.use('/api/auth',       require('./routes/authRoutes'))
app.use('/api/crop',       require('./routes/cropRoutes'))
app.use('/api/yield',      require('./routes/yieldRoutes'))
app.use('/api/fertilizer', require('./routes/fertilizerRoutes'))
app.use('/api/disease',    require('./routes/diseaseRoutes'))
app.use('/api/weather',    require('./routes/weatherRoutes'))
app.use('/api/market',     require('./routes/marketRoutes'))
app.use('/api/irrigation', require('./routes/irrigationRoutes'))
app.use('/api/history',    require('./routes/historyRoutes'))

// Chat (OpenRouter only — no Gemini)
app.use('/api/chat',       require('./routes/chatRoutes'))

// Soil report extraction
app.use('/api/soil-report', require('./routes/soilReportRoutes'))

// Health check
app.get('/api/health', (_, res) => res.json({
  status:     'ok',
  version:    '3.0.0',
  openrouter: !!process.env.OPENROUTER_API_KEY,
  weather:    !!process.env.WEATHER_API_KEY,
  mongodb:    mongoose.connection.readyState === 1,
  timestamp:  new Date(),
}))

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' })
})

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected')
    const port = process.env.PORT || 5000
    app.listen(port, () => console.log(`🚀 Server → http://localhost:${port}`))
  })
  .catch(err => {
    console.error('❌ MongoDB error:', err.message)
    process.exit(1)
  })
