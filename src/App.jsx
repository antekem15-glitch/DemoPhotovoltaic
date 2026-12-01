import { lazy, Suspense, useEffect, useState } from 'react'
import CookieConsent from './components/CookieConsent'
import Footer from './components/Footer'
import Header from './components/Header'
import { ACTIVE_PRESET_ID, applyPresetTheme } from './config/presets'
import { initConsentModeDefault } from './lib/consentManager'
import { RouterProvider, useLocation } from './lib/router'
import HomePage from './pages/HomePage'

const TeamPage = lazy(() => import('./pages/TeamPage'))
const SolutionsPage = lazy(() => import('./pages/SolutionsPage'))
const ProcessGrantsPage = lazy(() => import('./pages/ProcessGrantsPage'))
const QuotePage = lazy(() => import('./pages/QuotePage'))
const ThankYouPage = lazy(() => import('./pages/ThankYouPage'))
const LegalNoticePage = lazy(() => import('./pages/LegalNoticePage'))
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'))
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function AppRoutes() {
  const { pathname } = useLocation()

  switch (pathname) {
    case '/':
      return <HomePage />
      case '/team':
  return <TeamPage />
    case '/solutions':
      return <SolutionsPage />
    case '/process-grants':
      return <ProcessGrantsPage />
    case '/quote':
      return <QuotePage />
    case '/thank-you':
      return <ThankYouPage />
    case '/legal-notice':
      return <LegalNoticePage />
    case '/privacy-policy':
      return <PrivacyPolicyPage />
    case '/accessibility':
      return <AccessibilityPage />
    default:
      return <NotFoundPage />
  }
}

export default function App() {
  const [cookieModalOpen, setCookieModalOpen] = useState(false)

  useEffect(() => {
    applyPresetTheme(ACTIVE_PRESET_ID)
    initConsentModeDefault()
  }, [])

  return (
    <RouterProvider>
      <div className="flex min-h-screen flex-col bg-[var(--theme-bg)] text-[var(--theme-primary)]">
        <Header />
        <main id="main-content" className="flex-1">
          <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-sm font-bold">Loading...</div>}>
            <AppRoutes />
          </Suspense>
        </main>
        <Footer onOpenCookieSettings={() => setCookieModalOpen(true)} />
        <CookieConsent
          forceOpen={cookieModalOpen}
          onCloseForce={() => setCookieModalOpen(false)}
        />
      </div>
    </RouterProvider>
  )
}