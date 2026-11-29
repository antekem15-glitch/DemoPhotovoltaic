import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import CookieConsent from './components/CookieConsent'
import Footer from './components/Footer'
import Header from './components/Header'
import { initConsentModeDefault } from './lib/consentManager'
import HomePage from './pages/HomePage'

const SolutionsPage = lazy(() => import('./pages/SolutionsPage'))
const ProcessGrantsPage = lazy(() => import('./pages/ProcessGrantsPage'))
const QuotePage = lazy(() => import('./pages/QuotePage'))
const ThankYouPage = lazy(() => import('./pages/ThankYouPage'))
const LegalNoticePage = lazy(() => import('./pages/LegalNoticePage'))
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'))
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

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
          <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-sm font-bold">Loading...</div>}>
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
          </Suspense>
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