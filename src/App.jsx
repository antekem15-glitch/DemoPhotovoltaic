import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import CookieConsent from './components/CookieConsent'
import Footer from './components/Footer'
import Header from './components/Header'
import { initConsentModeDefault } from './lib/consentManager'
import AccessibilityPage from './pages/AccessibilityPage'
import HomePage from './pages/HomePage'
import LegalNoticePage from './pages/LegalNoticePage'
import NotFoundPage from './pages/NotFoundPage'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage'
import ProcessGrantsPage from './pages/ProcessGrantsPage'
import QuotePage from './pages/QuotePage'
import SolutionsPage from './pages/SolutionsPage'
import ThankYouPage from './pages/ThankYouPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const [cookieModalOpen, setCookieModalOpen] = useState(false)

  useEffect(() => {
    initConsentModeDefault()
  }, [])

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#1E293B]">
        <Header />
        <main id="main-content" className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/solutions" element={<SolutionsPage />} />
            <Route path="/process-grants" element={<ProcessGrantsPage />} />
            <Route path="/quote" element={<QuotePage />} />
            <Route path="/thank-you" element={<ThankYouPage />} />
            <Route path="/legal-notice" element={<LegalNoticePage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/accessibility" element={<AccessibilityPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer onOpenCookieSettings={() => setCookieModalOpen(true)} />
        <CookieConsent
          forceOpen={cookieModalOpen}
          onCloseForce={() => setCookieModalOpen(false)}
        />
      </div>
    </BrowserRouter>
  )
}