import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
})

// Add auth token to every request
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('agriintel_user')
  if (stored) {
    try {
      const user = JSON.parse(stored)
      if (user.token) config.headers.Authorization = `Bearer ${user.token}`
    } catch {}
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || err.message || 'Network error'
    if (err.response?.status === 401) {
      localStorage.removeItem('agriintel_user')
      window.location.href = '/login'
    }
    return Promise.reject(new Error(msg))
  }
)

export const analyzeCrop       = (data)     => api.post('/crop/analyze', data)
export const chatCrop          = (messages) => api.post('/crop/chat', { messages })
export const analyzeYield      = (data)     => api.post('/yield/analyze', data)
export const chatYield         = (messages) => api.post('/yield/chat', { messages })
export const analyzeFertilizer = (data)     => api.post('/fertilizer/analyze', data)
export const chatFertilizer    = (messages) => api.post('/fertilizer/chat', { messages })
export const analyzeDisease    = (formData) => api.post('/disease/analyze', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const chatDisease       = (messages) => api.post('/disease/chat', { messages })
export const getWeather        = (location) => api.post('/weather/current', { location })
export const chatWeather       = (messages) => api.post('/weather/chat', { messages })
export const getMarket         = (crop)     => api.post('/market/analyze', { crop })
export const chatMarket        = (messages) => api.post('/market/chat', { messages })
export const analyzeIrrigation = (data)     => api.post('/irrigation/analyze', data)
export const chatIrrigation    = (messages) => api.post('/irrigation/chat', { messages })
export const getHistory        = (type)     => api.get(`/history${type ? `?type=${type}` : ''}`)
export const deleteHistory     = (id)       => api.delete(`/history/${id}`)

export default api
