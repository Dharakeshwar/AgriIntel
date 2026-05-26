# 🌾 AgriIntel Cloud AI

> A full-stack, AI-powered smart agriculture decision support platform with module-specific chatbots, real-time weather, CNN disease detection, and live market intelligence.

---

## 📁 Directory Structure

```
agriintel/
├── .env                          ← Your environment variables (DO NOT COMMIT)
├── .env.example                  ← Template for env vars
├── package.json                  ← Root monorepo scripts
│
├── client/                       ← React + Vite + Tailwind frontend
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── services/
│       │   └── api.js            ← Axios API client (all modules)
│       ├── pages/
│       │   ├── Home.jsx
│       │   ├── Dashboard.jsx
│       │   ├── CropAdvisor.jsx
│       │   ├── YieldAdvisor.jsx
│       │   ├── FertilizerAdvisor.jsx
│       │   ├── DiseaseAdvisor.jsx ← Core AI feature
│       │   ├── WeatherAdvisor.jsx
│       │   ├── MarketAdvisor.jsx
│       │   ├── IrrigationAdvisor.jsx
│       │   ├── History.jsx
│       │   ├── About.jsx
│       │   └── Contact.jsx
│       └── components/
│           ├── common/
│           │   ├── Layout.jsx
│           │   ├── Navbar.jsx
│           │   └── Sidebar.jsx
│           ├── cards/
│           │   ├── StatCard.jsx
│           │   ├── AdviceCard.jsx
│           │   ├── ResultCard.jsx
│           │   └── UploadCard.jsx
│           ├── chatbot/
│           │   └── ModuleChatbot.jsx ← Per-module floating chatbot
│           └── charts/
│               ├── PriceTrendChart.jsx
│               ├── MandiComparisonChart.jsx
│               └── ForecastGraph.jsx
│
├── server/                       ← Node.js + Express backend
│   ├── server.js                 ← Entry point
│   ├── package.json
│   ├── uploads/                  ← Temporary image uploads (auto-cleaned)
│   ├── models/
│   │   └── History.js            ← MongoDB history model
│   ├── controllers/
│   │   ├── cropController.js
│   │   ├── yieldController.js
│   │   ├── fertilizerController.js
│   │   ├── diseaseController.js   ← PlantNet + CNN integration
│   │   ├── weatherController.js
│   │   ├── marketController.js
│   │   ├── irrigationController.js
│   │   └── historyController.js
│   ├── routes/
│   │   ├── cropRoutes.js
│   │   ├── yieldRoutes.js
│   │   ├── fertilizerRoutes.js
│   │   ├── diseaseRoutes.js
│   │   ├── weatherRoutes.js
│   │   ├── marketRoutes.js
│   │   ├── irrigationRoutes.js
│   │   └── historyRoutes.js
│   ├── services/
│   │   ├── weatherService.js      ← OpenWeatherMap integration
│   │   ├── plantnetService.js     ← Pl@ntNet API integration
│   │   ├── cnnService.js          ← Python AI service caller
│   │   ├── marketForecastService.js← Market data + forecast
│   │   └── chatService.js         ← Module-specific chat logic
│   └── middleware/
│       └── upload.js              ← Multer image upload config
│
└── ai-service/                   ← Python FastAPI + TensorFlow
    ├── app.py                    ← FastAPI app with /predict endpoint
    ├── requirements.txt
    ├── utils/
    │   ├── __init__.py
    │   └── preprocess.py         ← Image preprocessing (224×224, normalize)
    └── model/
        ├── README.md             ← Instructions for adding model.h5
        └── model.h5              ← YOUR TRAINED CNN (not included)
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js >= 18
- Python >= 3.10
- MongoDB Atlas account (free tier works)
- OpenWeatherMap API key (free)
- Pl@ntNet API key (free)

### 1. Clone & Configure

```bash
git clone <repo-url>
cd agriintel
cp .env.example .env
# Edit .env with your API keys
```

### 2. Install Backend

```bash
cd server
npm install
```

### 3. Install Frontend

```bash
cd client
npm install
```

### 4. Setup Python AI Service

```bash
cd ai-service
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

> Add your trained `model.h5` to `ai-service/model/`. See `ai-service/model/README.md`.

### 5. Run All Three Services

**Terminal 1 – Backend:**
```bash
cd server && npm run dev
# Runs on http://localhost:5000
```

**Terminal 2 – Frontend:**
```bash
cd client && npm run dev
# Runs on http://localhost:5173
```

**Terminal 3 – AI Service:**
```bash
cd ai-service
source venv/bin/activate
uvicorn app:app --reload --port 8000
# Runs on http://localhost:8000
```

---

## 🔑 Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend port | `5000` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `WEATHER_API_KEY` | OpenWeatherMap API key | `ae694f42...` |
| `GEOCODING_API_KEY` | Geocoding API key (same OW key works) | `ae694f42...` |
| `PLANTNET_API_KEY` | Pl@ntNet API key | `2b10SN...` |
| `MARKET_API_KEY` | data.gov.in API key (optional) | |
| `PYTHON_AI_SERVICE_URL` | Python service base URL | `http://localhost:8000` |
| `MAX_FILE_SIZE_MB` | Max upload size | `10` |

---

## 🧠 AI Modules

### Disease Advisor (Core AI)

**Pipeline:**
```
Upload Image → Pl@ntNet API → CNN (model.h5) → Advisory
     ↓               ↓              ↓
  Multer save    Plant species   Disease class
                  + score       + confidence
                      ↓
               Combined result + Agricultural advice
```

- CNN input: `(1, 224, 224, 3)` normalized float32
- CNN output: softmax over 38 PlantVillage disease classes
- PlantNet runs in **parallel** with CNN (not sequential) for speed
- If CNN service is down → safe fallback (`"Unknown"`, confidence `0`)
- If PlantNet fails → CNN still runs and returns disease result

### Crop Advisor
- Scores all crops using NPK, pH, temperature, humidity, rainfall
- Returns top 3 with confidence scores
- Fetches live weather for location

### Yield Advisor
- Multi-factor: soil type, irrigation, crop stage, nutrients, weather
- Returns yield range in tonnes/ha with risk level

### Fertilizer Advisor
- Computes nutrient deficit vs crop requirement
- Recommends specific fertilizer, dose, and timing

### Weather Advisor
- Live weather + 5-day forecast via OpenWeatherMap
- Auto-generates sowing, irrigation, and disease risk alerts

### Market Advisor
- 30-day price trend chart (Recharts LineChart)
- Mandi comparison bar chart (Recharts BarChart)
- 7-day price forecast area chart (Recharts AreaChart)
- Uses data.gov.in Agmarknet API (falls back to synthetic if no key)

### Irrigation Advisor
- Computes crop water requirement vs expected rainfall
- Returns: Irrigate Now / Partial / Delay with rationale

---

## 💬 Chatbot System

Each module has a **floating, module-specific chatbot** at `/api/<module>/chat`.

| Module | Endpoint |
|---|---|
| Crop | `POST /api/crop/chat` |
| Yield | `POST /api/yield/chat` |
| Fertilizer | `POST /api/fertilizer/chat` |
| Disease | `POST /api/disease/chat` |
| Weather | `POST /api/weather/chat` |
| Market | `POST /api/market/chat` |
| Irrigation | `POST /api/irrigation/chat` |

Request body: `{ "messages": [{ "role": "user", "content": "..." }] }`

---

## 📡 API Reference

### Crop
```
POST /api/crop/analyze
Body: { N, P, K, pH, location }
```

### Yield
```
POST /api/yield/analyze
Body: { crop, N, P, K, pH, irrigation, soilType, cropStage, location }
```

### Fertilizer
```
POST /api/fertilizer/analyze
Body: { crop, N, P, K, pH }
```

### Disease
```
POST /api/disease/analyze
Content-Type: multipart/form-data
Body: image (file)
```

### Weather
```
POST /api/weather/current
Body: { location }
```

### Market
```
POST /api/market/analyze
Body: { crop }
```

### Irrigation
```
POST /api/irrigation/analyze
Body: { crop, soilType, location }
```

### History
```
GET    /api/history?type=crop
DELETE /api/history/:id
DELETE /api/history/all
```

---

## 🎨 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Recharts, React Router DOM |
| Backend | Node.js, Express, Mongoose, Multer |
| Database | MongoDB Atlas |
| AI Service | Python, FastAPI, TensorFlow/Keras, Pillow |
| Plant ID | Pl@ntNet API |
| Weather | OpenWeatherMap API |
| Market | data.gov.in Agmarknet (with synthetic fallback) |

---

## 🔒 Security Notes

- All secrets in `.env` — never committed
- `.env.example` has only placeholders
- Uploaded images auto-deleted after processing
- CORS restricted to `CLIENT_URL`
- File type validation on upload (images only)
- File size limit via `MAX_FILE_SIZE_MB`
