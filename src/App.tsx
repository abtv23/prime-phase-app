import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import PaymentPage from './pages/PaymentPage'
import AnalysisPage from './pages/AnalysisPage'
import ProfilePage from './pages/ProfilePage'
import ResultsPage from './pages/ResultsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"         element={<LandingPage />} />
        <Route path="/auth"     element={<AuthPage />} />
        <Route path="/payment"  element={<PaymentPage />} />
        <Route path="/analysis" element={<AnalysisPage />} />
        <Route path="/profile"  element={<ProfilePage />} />
        <Route path="/results"  element={<ResultsPage />} />
      </Routes>
    </BrowserRouter>
  )
}
