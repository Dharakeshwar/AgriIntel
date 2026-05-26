const axios = require('axios')
const fs    = require('fs')
const path  = require('path')

const AI_URL = process.env.PYTHON_AI_SERVICE_URL || 'http://localhost:8000'

/**
 * Send image to Python CNN service for disease prediction
 * Returns { disease, confidence, modelUsed } or fallback
 */
async function predictDisease(imagePath) {
  try {
    const imageBuffer = fs.readFileSync(imagePath)
    const base64Image = imageBuffer.toString('base64')
    const ext         = path.extname(imagePath).slice(1) || 'jpeg'

    const res = await axios.post(
      `${AI_URL}/predict`,
      { image: base64Image, format: ext },
      { timeout: 30000, headers: { 'Content-Type': 'application/json' } }
    )

    return {
      disease:    res.data.disease,
      confidence: res.data.confidence,
      modelUsed:  'CNN (model.h5)',
      rawClasses: res.data.all_classes || null,
    }
  } catch (err) {
    console.error('CNN service error:', err.message)
    // Safe fallback — do NOT return fake disease; return unknown
    return {
      disease:    'Unknown (AI service unavailable)',
      confidence: 0,
      modelUsed:  'Fallback',
      error:      err.message,
    }
  }
}

module.exports = { predictDisease }
