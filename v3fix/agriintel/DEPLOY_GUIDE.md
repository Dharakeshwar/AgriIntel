# AgriIntel v3.0 Deploy Guide

## Deploy Frontend → Vercel (FREE)

1. Push to GitHub:
   git init && git add . && git commit -m "AgriIntel v3.0" && git push

2. Go to https://vercel.com → New Project → Import repo
3. Root Directory: client
4. Add env variable: VITE_API_URL=https://your-render-url.onrender.com/api
5. Deploy → URL: https://agriintel.vercel.app ✅

## Deploy Backend → Render (FREE)

1. Go to https://render.com → New Web Service
2. Root Directory: server
3. Build: npm install
4. Start: node server.js
5. Add ALL env vars from server/.env
6. Set CLIENT_URL=https://your-vercel-url.vercel.app
7. Deploy → URL: https://agriintel-api.onrender.com ✅

## Deploy AI Service → Railway (FREE)

1. Go to https://railway.app → New Project
2. Deploy from GitHub → select ai-service folder
3. Start command: python -m uvicorn app:app --host 0.0.0.0 --port $PORT
4. Note: model.h5 must be committed to repo
5. Deploy → URL: https://agriintel-ai.railway.app ✅

## WhatsApp Bot Setup (Twilio FREE)

1. Create account at https://www.twilio.com
2. Messaging → Try WhatsApp → Sandbox
3. Webhook URL: https://your-render-url.onrender.com/api/whatsapp/webhook
4. Add TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN to Render env vars
5. Join sandbox: send "join <code>" to +14155238886

## Update vite.config.js for production
Replace proxy with:
VITE_API_URL=https://your-render-url.onrender.com/api
in client/src/services/api.js change baseURL to:
const BASE_URL = import.meta.env.VITE_API_URL || '/api'
