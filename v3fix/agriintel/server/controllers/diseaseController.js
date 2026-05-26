const fs                  = require('fs')
const { identifyPlant }   = require('../services/plantnetService')
const { predictDisease }  = require('../services/cnnService')
const { generateReply }   = require('../services/chatService')
const History             = require('../models/History')

// Disease advisory database
const DISEASE_ADVISORY = {
  // Apple
  'Apple___Apple_scab':               { risk: 'High',   reason: 'Apple scab is a fungal disease causing dark scabby lesions on leaves and fruit.', advice: 'Apply captan or myclobutanil fungicide. Remove and destroy infected leaves. Ensure good air circulation.', nextStep: 'Spray captan 50 WP @ 2.5g/L at 7-day intervals. Rake and burn fallen leaves.' },
  'Apple___Black_rot':                { risk: 'High',   reason: 'Black rot fungus attacks fruit, leaves and bark causing significant crop loss.', advice: 'Prune infected branches. Apply copper-based fungicide. Remove mummified fruit from tree.', nextStep: 'Spray copper oxychloride @ 3g/L. Remove all infected fruit and cankers immediately.' },
  'Apple___Cedar_apple_rust':         { risk: 'Medium', reason: 'Rust disease requiring both apple and cedar/juniper hosts to complete life cycle.', advice: 'Apply myclobutanil or triadimefon at bud break. Remove nearby cedar trees if possible.', nextStep: 'Spray myclobutanil @ 1ml/L from pink bud stage through cover sprays.' },
  'Apple___healthy':                  { risk: 'Low',    reason: 'No disease symptoms detected. Plant is healthy.', advice: 'Continue regular monitoring and preventive fungicide program. Maintain proper nutrition.', nextStep: 'Schedule inspection in 10–14 days. Apply preventive copper spray before wet weather.' },
  // Blueberry
  'Blueberry___healthy':              { risk: 'Low',    reason: 'Blueberry plant appears healthy with no visible disease.', advice: 'Maintain soil pH between 4.5–5.5. Continue regular monitoring and irrigation management.', nextStep: 'Test soil pH. Apply sulfur if pH is above 5.5 to maintain acidity.' },
  // Cherry
  'Cherry_(including_sour)___Powdery_mildew': { risk: 'Medium', reason: 'Powdery mildew causes white powdery coating on leaves reducing photosynthesis.', advice: 'Apply wettable sulfur or potassium bicarbonate. Improve air circulation by pruning. Avoid excess nitrogen.', nextStep: 'Spray wettable sulphur 80 WP @ 2.5g/L. Prune dense canopy for airflow.' },
  'Cherry_(including_sour)___healthy':        { risk: 'Low',    reason: 'Cherry plant is healthy with no disease symptoms detected.', advice: 'Continue standard orchard management. Apply preventive fungicide before bloom.', nextStep: 'Monitor weekly during wet seasons. Apply copper spray before rain events.' },
  // Corn
  'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot': { risk: 'High',   reason: 'Gray leaf spot is one of the most yield-limiting diseases of corn worldwide.', advice: 'Apply strobilurin or triazole fungicide. Plant resistant hybrids. Practice crop rotation.', nextStep: 'Spray azoxystrobin + propiconazole @ recommended dose at VT/R1 stage.' },
  'Corn_(maize)___Common_rust_':      { risk: 'Medium', reason: 'Common rust spreads rapidly via airborne spores in cool humid conditions.', advice: 'Apply propiconazole or trifloxystrobin fungicide at first sign. Use resistant varieties.', nextStep: 'Spray propiconazole 25 EC @ 1ml/L. Scout weekly for pustule development.' },
  'Corn_(maize)___Northern_Leaf_Blight': { risk: 'High', reason: 'Northern leaf blight can cause 30–50% yield loss in severe cases.', advice: 'Apply fungicide at tasseling stage. Use resistant hybrids. Destroy infected crop debris.', nextStep: 'Spray mancozeb 75 WP @ 2.5g/L or propiconazole @ 1ml/L at VT stage.' },
  'Corn_(maize)___healthy':           { risk: 'Low',    reason: 'Corn plant is healthy with no disease symptoms.', advice: 'Maintain balanced NPK fertilization. Scout regularly for pest and disease.', nextStep: 'Continue standard crop management. Monitor at VT and R1 growth stages.' },
  // Grape
  'Grape___Black_rot':                { risk: 'High',   reason: 'Black rot can destroy 80% of a crop in a wet season if uncontrolled.', advice: 'Apply myclobutanil or mancozeb. Remove and destroy all infected berries and leaves.', nextStep: 'Spray myclobutanil @ 1ml/L every 10 days from bud break through veraison.' },
  'Grape___Esca_(Black_Measles)':     { risk: 'High',   reason: 'Esca is a complex wood disease with no effective chemical cure.', advice: 'Remove and destroy infected vines. Avoid large pruning wounds. Seal pruning cuts.', nextStep: 'Apply pruning wound sealant. Remove affected vines to prevent spread.' },
  'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)': { risk: 'Medium', reason: 'Leaf blight causes premature defoliation weakening the vine.', advice: 'Apply copper-based fungicide. Improve canopy management for better airflow.', nextStep: 'Spray copper oxychloride @ 3g/L at 14-day intervals during wet weather.' },
  'Grape___healthy':                  { risk: 'Low',    reason: 'Grapevine is healthy with no visible disease symptoms.', advice: 'Continue standard vineyard management. Apply preventive fungicide before flowering.', nextStep: 'Monitor weekly. Apply copper spray before anticipated rain events.' },
  // Orange
  'Orange___Haunglongbing_(Citrus_greening)': { risk: 'High', reason: 'Citrus greening (HLB) is the most devastating citrus disease with no cure.', advice: 'Remove and destroy infected trees immediately. Control Asian citrus psyllid vector with insecticides.', nextStep: 'Contact local agriculture department. Remove infected tree. Spray imidacloprid for psyllid control.' },
  // Peach
  'Peach___Bacterial_spot':           { risk: 'High',   reason: 'Bacterial spot causes severe defoliation and fruit blemishing in wet seasons.', advice: 'Apply copper bactericide. Use resistant varieties. Avoid overhead irrigation.', nextStep: 'Spray copper hydroxide @ 2g/L at petal fall and 2-week intervals.' },
  'Peach___healthy':                  { risk: 'Low',    reason: 'Peach tree is healthy with no disease symptoms detected.', advice: 'Apply preventive copper spray before bud break. Maintain proper pruning for airflow.', nextStep: 'Schedule next inspection in 10 days. Apply dormant copper spray.' },
  // Pepper
  'Pepper,_bell___Bacterial_spot':    { risk: 'High',   reason: 'Bacterial spot spreads rapidly in warm rainy conditions causing defoliation.', advice: 'Apply copper bactericide immediately. Remove heavily infected plants. Avoid working in wet fields.', nextStep: 'Spray copper oxychloride @ 3g/L. Avoid overhead irrigation. Use drip irrigation.' },
  'Pepper,_bell___healthy':           { risk: 'Low',    reason: 'Bell pepper plant is healthy with no visible disease.', advice: 'Maintain balanced fertilization and proper spacing for air circulation.', nextStep: 'Continue standard crop management. Monitor for aphids and whitefly vectors.' },
  // Potato
  'Potato___Early_blight':            { risk: 'Medium', reason: 'Early blight (Alternaria solani) causes target-like spots reducing leaf area.', advice: 'Apply mancozeb or chlorothalonil fungicide. Ensure adequate potassium nutrition.', nextStep: 'Spray mancozeb 75 WP @ 2.5g/L at 7-day intervals. Remove infected lower leaves.' },
  'Potato___Late_blight':             { risk: 'High',   reason: 'Late blight (Phytophthora infestans) can destroy an entire crop within days in wet weather.', advice: 'Apply metalaxyl + mancozeb IMMEDIATELY. Remove all infected plants. Avoid overhead irrigation.', nextStep: 'Emergency spray: Metalaxyl 8% + Mancozeb 64% WP @ 3g/L. Alert neighboring farms.' },
  'Potato___healthy':                 { risk: 'Low',    reason: 'Potato plant is healthy with no disease symptoms.', advice: 'Continue preventive fungicide program during wet weather. Hill up soil around plants.', nextStep: 'Apply preventive mancozeb spray before rainy periods. Monitor daily in humid conditions.' },
  // Raspberry
  'Raspberry___healthy':              { risk: 'Low',    reason: 'Raspberry plant is healthy with no visible disease.', advice: 'Prune old canes after fruiting. Maintain good air circulation. Apply balanced fertilizer.', nextStep: 'Continue standard management. Remove old fruiting canes after harvest.' },
  // Soybean
  'Soybean___healthy':                { risk: 'Low',    reason: 'Soybean plant is healthy and growing normally.', advice: 'Monitor for sudden death syndrome and soybean cyst nematode. Maintain balanced nutrition.', nextStep: 'Scout fields at R3 stage. Apply foliar fungicide if disease pressure is high.' },
  // Squash
  'Squash___Powdery_mildew':          { risk: 'Medium', reason: 'Powdery mildew covers leaves with white powder, reducing yield significantly.', advice: 'Apply wettable sulfur or bicarbonate spray. Avoid excess nitrogen. Improve air circulation.', nextStep: 'Spray potassium bicarbonate @ 5g/L or wettable sulphur @ 2.5g/L weekly.' },
  // Strawberry
  'Strawberry___Leaf_scorch':         { risk: 'Medium', reason: 'Leaf scorch fungus causes purple spots and scorched appearance on leaves.', advice: 'Apply captan fungicide. Remove infected leaves. Avoid overhead irrigation.', nextStep: 'Spray captan 50 WP @ 2g/L. Remove and destroy infected leaves immediately.' },
  'Strawberry___healthy':             { risk: 'Low',    reason: 'Strawberry plant is healthy with no disease symptoms.', advice: 'Maintain renovated beds. Apply balanced fertilizer after harvest. Manage runners.', nextStep: 'Renovate beds after harvest. Apply balanced NPK fertilizer.' },
  // Tomato
  'Tomato___Bacterial_spot':          { risk: 'High',   reason: 'Bacterial spot spreads rapidly in warm humid conditions via rain splash.', advice: 'Apply copper bactericide + mancozeb combination. Remove infected plant parts. Use drip irrigation.', nextStep: 'Spray copper oxychloride 50 WP @ 3g/L + mancozeb 75 WP @ 2g/L.' },
  'Tomato___Early_blight':            { risk: 'Medium', reason: 'Early blight causes concentric ring lesions on older leaves first.', advice: 'Apply mancozeb or chlorothalonil. Remove infected lower leaves. Mulch to reduce soil splash.', nextStep: 'Spray mancozeb 75 WP @ 2.5g/L at 7-day intervals. Remove infected leaves.' },
  'Tomato___Late_blight':             { risk: 'High',   reason: 'Late blight is extremely destructive and spreads rapidly in cool wet conditions.', advice: 'Apply metalaxyl + mancozeb IMMEDIATELY. Remove infected plants from field.', nextStep: 'Emergency: Spray Metalaxyl 8% + Mancozeb 64% WP @ 3g/L. Remove infected plants.' },
  'Tomato___Leaf_Mold':               { risk: 'Medium', reason: 'Leaf mold thrives in high humidity greenhouse conditions.', advice: 'Reduce humidity by improving ventilation. Apply chlorothalonil or copper fungicide.', nextStep: 'Improve greenhouse ventilation. Spray chlorothalonil 75 WP @ 2g/L.' },
  'Tomato___Septoria_leaf_spot':      { risk: 'Medium', reason: 'Septoria leaf spot causes defoliation starting from lower leaves upward.', advice: 'Apply mancozeb or copper fungicide. Remove infected lower leaves. Avoid wetting foliage.', nextStep: 'Spray mancozeb 75 WP @ 2.5g/L. Remove infected leaves. Use drip irrigation.' },
  'Tomato___Spider_mites Two-spotted_spider_mite': { risk: 'Medium', reason: 'Spider mites cause stippling and bronzing of leaves, thriving in hot dry conditions.', advice: 'Apply abamectin or spiromesifen miticide. Increase humidity. Avoid broad-spectrum insecticides.', nextStep: 'Spray abamectin 1.8 EC @ 0.5ml/L. Release predatory mites if available.' },
  'Tomato___Target_Spot':             { risk: 'Medium', reason: 'Target spot causes concentric ring lesions on leaves, stems and fruit.', advice: 'Apply azoxystrobin or chlorothalonil fungicide. Improve air circulation by staking plants.', nextStep: 'Spray azoxystrobin 23 SC @ 1ml/L at first sign of disease.' },
  'Tomato___Tomato_Yellow_Leaf_Curl_Virus': { risk: 'High', reason: 'TYLCV is transmitted by whiteflies and has no chemical cure once infected.', advice: 'Control whitefly vector immediately with imidacloprid. Remove infected plants. Use reflective mulch.', nextStep: 'Spray imidacloprid 17.8 SL @ 0.3ml/L for whitefly. Remove infected plants immediately.' },
  'Tomato___Tomato_mosaic_virus':     { risk: 'High',   reason: 'Mosaic virus spreads through contact and infected tools. No chemical cure.', advice: 'Remove and destroy infected plants. Disinfect tools with bleach solution. Control aphid vectors.', nextStep: 'Remove infected plants. Dip tools in 10% bleach solution. Spray imidacloprid for aphids.' },
  'Tomato___healthy':                 { risk: 'Low',    reason: 'Tomato plant is healthy with no disease symptoms detected by AI.', advice: 'Continue preventive fungicide program. Maintain proper staking and pruning for airflow.', nextStep: 'Apply preventive copper spray. Monitor weekly for early disease signs.' },
}

const DEFAULT_ADVISORY = {
  risk: 'Medium', reason: 'Disease identified by CNN model. Manual verification recommended.',
  advice: 'Consult a local plant pathologist or agricultural extension officer for confirmation. Apply broad-spectrum fungicide as a precaution.',
  nextStep: 'Send sample to nearest Krishi Vigyan Kendra (KVK) for lab confirmation.'
}

exports.analyze = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Image file required' })

    const imagePath = req.file.path

    // Step 1: Run both PlantNet and CNN in parallel
    const [plantResult, cnnResult] = await Promise.allSettled([
      identifyPlant(imagePath),
      predictDisease(imagePath),
    ])

    const plant    = plantResult.status  === 'fulfilled' ? plantResult.value  : null
    const cnnData  = cnnResult.status    === 'fulfilled' ? cnnResult.value    : null

    // Step 2: Determine disease
    const disease  = cnnData?.disease || 'Unknown Disease'
    const confidence = cnnData?.confidence || 0

    // Step 3: Get advisory
    const advisory = DISEASE_ADVISORY[disease] || {
      ...DEFAULT_ADVISORY,
      reason: `${disease} detected. ${DEFAULT_ADVISORY.reason}`,
    }

    // Step 4: Build result
    const result = {
      plant:         plant ? `${plant.commonName} (${plant.name})` : 'Plant identification failed – disease analysis still performed',
      disease,
      confidence,
      status:        confidence > 0.7 ? 'High Confidence' : confidence > 0.4 ? 'Moderate Confidence' : 'Low Confidence – Manual check advised',
      risk:          advisory.risk,
      reason:        advisory.reason,
      advice:        advisory.advice,
      nextStep:      advisory.nextStep,
      plantNetScore: plant?.score || null,
      modelUsed:     cnnData?.modelUsed || 'CNN (model.h5)',
    }

    // Cleanup uploaded file
    fs.unlink(imagePath, () => {})

    await History.create({
      type: 'disease', input: { filename: req.file.originalname }, result,
      summary: `${result.plant} → ${disease} (${(confidence*100).toFixed(0)}%)`
    })

    res.json(result)
  } catch (err) {
    // Cleanup on error
    if (req.file?.path) fs.unlink(req.file.path, () => {})
    res.status(500).json({ message: err.message })
  }
}

exports.chat = async (req, res) => {
  try {
    const { messages } = req.body
    const reply = await generateReply('disease', messages)
    res.json({ reply })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
