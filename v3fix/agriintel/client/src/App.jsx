import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import Layout            from './components/common/Layout'
import Home              from './pages/Home'
import Login             from './pages/auth/Login'
import Register          from './pages/auth/Register'
import Profile           from './pages/auth/Profile'
import Dashboard         from './pages/Dashboard'
import CropAdvisor       from './pages/CropAdvisor'
import YieldAdvisor      from './pages/YieldAdvisor'
import FertilizerAdvisor from './pages/FertilizerAdvisor'
import DiseaseAdvisor    from './pages/DiseaseAdvisor'
import WeatherAdvisor    from './pages/WeatherAdvisor'
import MarketAdvisor     from './pages/MarketAdvisor'
import IrrigationAdvisor from './pages/IrrigationAdvisor'
import History           from './pages/History'
import About             from './pages/About'
import Contact           from './pages/Contact'

function Spinner() {
  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0a0c08' }}>
      <div>
        <div style={{ width:40, height:40, border:'2px solid #16a34a', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 1s linear infinite', margin:'0 auto 12px' }} />
        <p style={{ color:'rgba(134,239,172,0.5)', fontSize:13, textAlign:'center' }}>Loading AgriIntel…</p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

function Protected({ children }) {
  const { isAuth, loading } = useAuth()
  if (loading) return <Spinner />
  if (!isAuth) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  const { isAuth, loading } = useAuth()
  if (loading) return <Spinner />
  return (
    <Routes>
      <Route path="/"         element={<Home />} />
      <Route path="/login"    element={isAuth ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={isAuth ? <Navigate to="/dashboard" replace /> : <Register />} />
      <Route path="/dashboard"   element={<Protected><Layout><Dashboard /></Layout></Protected>} />
      <Route path="/crop"        element={<Protected><Layout><CropAdvisor /></Layout></Protected>} />
      <Route path="/yield"       element={<Protected><Layout><YieldAdvisor /></Layout></Protected>} />
      <Route path="/fertilizer"  element={<Protected><Layout><FertilizerAdvisor /></Layout></Protected>} />
      <Route path="/disease"     element={<Protected><Layout><DiseaseAdvisor /></Layout></Protected>} />
      <Route path="/weather"     element={<Protected><Layout><WeatherAdvisor /></Layout></Protected>} />
      <Route path="/market"      element={<Protected><Layout><MarketAdvisor /></Layout></Protected>} />
      <Route path="/irrigation"  element={<Protected><Layout><IrrigationAdvisor /></Layout></Protected>} />
      <Route path="/history"     element={<Protected><Layout><History /></Layout></Protected>} />
      <Route path="/profile"     element={<Protected><Layout><Profile /></Layout></Protected>} />
      <Route path="/about"       element={<Protected><Layout><About /></Layout></Protected>} />
      <Route path="/contact"     element={<Protected><Layout><Contact /></Layout></Protected>} />
      <Route path="*"            element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  )
}
