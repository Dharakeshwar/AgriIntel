const axios    = require('axios')
const FormData = require('form-data')
const fs       = require('fs')

/**
 * Identify plant from image file path using Pl@ntNet API v2
 * Returns { name, commonName, family, score } or null
 */
async function identifyPlant(imagePath) {
  try {
    const apiKey = process.env.PLANTNET_API_KEY
    if (!apiKey) {
      console.warn('PlantNet: No API key set')
      return null
    }

    const form = new FormData()

    // Correct field name is 'images' — send as file stream
    form.append('images', fs.createReadStream(imagePath))

    // organs field — use 'leaf' for leaf images
    form.append('organs', 'leaf')

    const res = await axios.post(
      `https://my-api.plantnet.org/v2/identify/all`,
      form,
      {
        headers: {
          ...form.getHeaders(),
        },
        params: {
          'api-key':        apiKey,
          'include-related-images': false,
          'no-reject':      false,
          'nb-results':     5,
          lang:             'en',
        },
        timeout: 25000,
        maxContentLength: Infinity,
        maxBodyLength:    Infinity,
      }
    )

    const results = res.data?.results
    if (!results || results.length === 0) {
      console.log('PlantNet: No results returned')
      return null
    }

    const best = results[0]
    const species = best.species || {}

    return {
      name:       species.scientificNameWithoutAuthor || species.scientificName || 'Unknown',
      commonName: species.commonNames?.[0] || species.scientificName || 'Unknown Plant',
      family:     species.family?.scientificNameWithoutAuthor || '',
      genus:      species.genus?.scientificNameWithoutAuthor || '',
      score:      parseFloat((best.score || 0).toFixed(4)),
    }
  } catch (err) {
    const status  = err.response?.status
    const errData = err.response?.data

    if (status === 400) console.error('PlantNet 400 Bad Request:', JSON.stringify(errData))
    else if (status === 401) console.error('PlantNet 401 Unauthorized: Check API key')
    else if (status === 404) console.error('PlantNet 404: No plant matched')
    else if (status === 429) console.error('PlantNet 429: Rate limit exceeded')
    else console.error('PlantNet error:', status, err.message)

    return null
  }
}

module.exports = { identifyPlant }
