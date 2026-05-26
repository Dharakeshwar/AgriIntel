const axios = require('axios')

// ── Real MSP values 2024-25 (Government of India) ────────────────
const MSP_PRICES = {
  Rice: 2300, Wheat: 2275, Maize: 2090, Cotton: 7121,
  Soybean: 4892, Groundnut: 6783, Mustard: 5650, Barley: 1735,
  Sugarcane: 340, Jowar: 3371, Bajra: 2625, Lentil: 6425,
  Tomato: 0, Potato: 0, Onion: 0,
}

// ── Base prices (real approximate mandi prices ₹/Quintal) ────────
const BASE_PRICES = {
  Rice: 2450, Wheat: 2380, Maize: 2100, Cotton: 6800,
  Soybean: 4700, Groundnut: 6200, Mustard: 5800, Onion: 1900,
  Tomato: 2400, Potato: 1500, Sugarcane: 380, Barley: 1850,
  Lentil: 6600, Jowar: 3200, Bajra: 2400,
}

// ── Real Indian Mandis ────────────────────────────────────────────
const INDIAN_MANDIS = {
  Rice:      ['Nizamabad', 'Karimnagar', 'Warangal', 'Thanjavur', 'Tiruvarur'],
  Wheat:     ['Khanna', 'Hapur', 'Indore', 'Bhopal', 'Karnal'],
  Maize:     ['Davangere', 'Bellary', 'Gulbarga', 'Karimnagar', 'Nizamabad'],
  Cotton:    ['Rajkot', 'Surendranagar', 'Akola', 'Amravati', 'Adilabad'],
  Soybean:   ['Indore', 'Ujjain', 'Latur', 'Osmanabad', 'Dewas'],
  Groundnut: ['Rajkot', 'Junagadh', 'Kurnool', 'Anantapur', 'Nandyal'],
  Mustard:   ['Bharatpur', 'Alwar', 'Jaipur', 'Sriganganagar', 'Hisar'],
  Onion:     ['Lasalgaon', 'Pimpalgaon', 'Solapur', 'Hubli', 'Bangalore'],
  Tomato:    ['Kolar', 'Madanapalle', 'Narayankhed', 'Nashik', 'Pune'],
  Potato:    ['Agra', 'Mathura', 'Farrukhabad', 'Indore', 'Jalandhar'],
  Sugarcane: ['Meerut', 'Muzaffarnagar', 'Kolhapur', 'Sangli', 'Solapur'],
  Barley:    ['Jaipur', 'Alwar', 'Bharatpur', 'Karnal', 'Hisar'],
  Lentil:    ['Indore', 'Bhopal', 'Gwalior', 'Sagar', 'Ratlam'],
}

// ── Try Agmarknet data.gov.in API ────────────────────────────────
async function fetchAgmarknetLive(crop) {
  const apiKey = process.env.MARKET_API_KEY
  if (!apiKey) return null

  try {
    // data.gov.in Agmarknet API endpoint
    const res = await axios.get(
      'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070',
      {
        params: {
          'api-key': apiKey,
          format:    'json',
          limit:     100,
          'filters[Commodity]': crop,
        },
        timeout: 8000,
      }
    )

    const records = res.data?.records || []
    if (!records.length) return null

    // Parse records into mandi comparison
    const mandiMap = {}
    for (const r of records) {
      const mandi = r.Market || r.market
      const price = parseFloat(r.Modal_Price || r.modal_price || 0)
      if (mandi && price > 0) {
        if (!mandiMap[mandi] || price > mandiMap[mandi]) {
          mandiMap[mandi] = price
        }
      }
    }

    const mandis = Object.entries(mandiMap)
      .map(([mandi, price]) => ({ mandi, price: Math.round(price) }))
      .sort((a, b) => b.price - a.price)
      .slice(0, 6)

    if (!mandis.length) return null

    const avgPrice = Math.round(mandis.reduce((s, m) => s + m.price, 0) / mandis.length)
    return { mandis, avgPrice, source: 'live' }
  } catch (e) {
    console.warn('Agmarknet API error:', e.message)
    return null
  }
}

// ── Try scraping Agmarknet public page ───────────────────────────
async function fetchAgmarknetScrape(crop) {
  try {
    // Agmarknet price trend report (public, no auth needed)
    const commodityMap = {
      Rice: 'Rice', Wheat: 'Wheat', Maize: 'Maize', Onion: 'Onion',
      Tomato: 'Tomato', Potato: 'Potato', Cotton: 'Cotton',
      Soybean: 'Soybean', Groundnut: 'Groundnut(Pods)',
    }
    const commodity = commodityMap[crop]
    if (!commodity) return null

    const res = await axios.get(
      `https://agmarknet.gov.in/PriceAndArrivals/CommodityWiseDailyReport.aspx`,
      {
        params: { Tx_Commodity: commodity, Tx_State: '0', Tx_District: '0',
                  Tx_Market: '0', DateFrom: getDateStr(-7), DateTo: getDateStr(0),
                  Fr_Date: getDateStr(-7), To_Date: getDateStr(0), Tx_Trend: '0',
                  Tx_CommodityHead: commodity, Tx_MarketHead: 'All Markets' },
        timeout: 10000,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      }
    )

    // Simple HTML parsing for prices
    const html = res.data
    const priceMatches = [...html.matchAll(/(\d{3,5})\.\d{2}/g)]
      .map(m => parseFloat(m[1]))
      .filter(p => p > 500 && p < 50000)

    if (!priceMatches.length) return null
    const avgPrice = Math.round(priceMatches.reduce((a, b) => a + b, 0) / priceMatches.length)
    return { avgPrice, source: 'scraped' }
  } catch (e) {
    console.warn('Agmarknet scrape error:', e.message)
    return null
  }
}

function getDateStr(daysOffset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + daysOffset)
  return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`
}

// ── Generate realistic price history ────────────────────────────
function generatePriceHistory(basePrice, days = 30) {
  const history = []
  let price = basePrice * (0.88 + Math.random() * 0.1)
  // Seasonal trend factor
  const trend = Math.random() > 0.5 ? 1 : -1
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    // Realistic price movement: trend + noise + weekly seasonality
    price += trend * basePrice * 0.003
    price += (Math.random() - 0.5) * basePrice * 0.018
    price += Math.sin(i / 7 * Math.PI) * basePrice * 0.008
    price = Math.max(basePrice * 0.65, Math.min(basePrice * 1.40, price))
    history.push({
      date: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      price: Math.round(price),
    })
  }
  return history
}

function generateForecast(lastPrice, basePrice, days = 7) {
  const forecast = []
  let price = lastPrice
  const trend = (Math.random() - 0.45) * basePrice * 0.005
  for (let i = 1; i <= days; i++) {
    price += trend + (Math.random() - 0.5) * basePrice * 0.015
    price = Math.max(basePrice * 0.65, Math.min(basePrice * 1.40, price))
    forecast.push({ day: `Day ${i}`, forecast: Math.round(price) })
  }
  return forecast
}

function generateMandiComparison(crop, basePrice) {
  const mandis = (INDIAN_MANDIS[crop] || INDIAN_MANDIS.Rice).slice(0, 6)
  return mandis
    .map(mandi => ({
      mandi,
      price: Math.round(basePrice * (0.90 + Math.random() * 0.20)),
    }))
    .sort((a, b) => b.price - a.price)
}

// ── Main function ────────────────────────────────────────────────
async function getMarketData(crop) {
  const basePrice = BASE_PRICES[crop] || 2000
  const msp       = MSP_PRICES[crop]  || 0

  // Try live data sources in order
  let liveData = null

  // 1. Try data.gov.in API (if key exists)
  liveData = await fetchAgmarknetLive(crop)

  // 2. Try Agmarknet scrape
  if (!liveData) {
    liveData = await fetchAgmarknetScrape(crop)
  }

  // Use live price if available, else use base price
  const currentPrice = liveData?.avgPrice || basePrice

  // Generate charts data
  const priceTrend      = generatePriceHistory(currentPrice)
  const mandiComparison = liveData?.mandis || generateMandiComparison(crop, currentPrice)
  const forecastData    = generateForecast(currentPrice, currentPrice)

  const bestMandi = mandiComparison[0]
  const weekAgo   = priceTrend[priceTrend.length - 8]?.price || currentPrice
  const trend     = currentPrice > weekAgo ? 'Uptrend ↑' : currentPrice < weekAgo ? 'Downtrend ↓' : 'Stable →'
  const sentiment = currentPrice > weekAgo ? 'Bullish' : 'Bearish'

  // Smart advice
  let advice = ''
  if (msp > 0 && currentPrice >= msp * 1.08) {
    advice = `✅ ${crop} is trading ${((currentPrice - msp) / msp * 100).toFixed(1)}% above MSP (₹${msp}/Qtl). Excellent time to sell. Best price at ${bestMandi.mandi}: ₹${bestMandi.price}/Qtl.`
  } else if (msp > 0 && currentPrice < msp) {
    advice = `⚠️ Current price (₹${currentPrice}/Qtl) is BELOW MSP (₹${msp}/Qtl). Avoid distress sale. Contact nearest APMC or register on e-NAM portal for better price realization.`
  } else if (sentiment === 'Bullish') {
    advice = `📈 ${crop} prices are rising. Consider selling in the next 3–5 days for maximum returns. ${bestMandi.mandi} offers best rate at ₹${bestMandi.price}/Qtl.`
  } else {
    advice = `📉 Prices are under pressure. Hold stock for 7–10 days if storage is available. Monitor APMC rates daily. Consider selling at ${bestMandi.mandi} (₹${bestMandi.price}/Qtl) to avoid further loss.`
  }

  const dataSource = liveData?.source === 'live' ? '🟢 Live (Agmarknet API)' :
                     liveData?.source === 'scraped' ? '🟡 Live (Agmarknet Web)' :
                     '🔵 Estimated (Base Price)'

  return {
    crop, currentPrice, trend, sentiment, advice,
    msp:       msp || 'N/A',
    bestMandi: bestMandi.mandi,
    bestPrice: bestMandi.price,
    dataSource,
    priceTrend,
    mandiComparison,
    forecastData,
  }
}

module.exports = { getMarketData }
