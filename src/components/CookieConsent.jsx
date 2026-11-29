import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { applyConsentPreferences, getStoredConsent } from '../lib/consentManager'

export default function CookieConsent({ forceOpen, onCloseForce }) {
  const [visible, setVisible] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)

  useEffect(() => {
    const existing = getStoredConsent()
    if (!existing) {
      const revealBanner = () => setVisible(true)
      const timer = setTimeout(revealBanner, 1800)
      window.addEventListener('pointerdown', revealBanner, { once: true })
      window.addEventListener('keydown', revealBanner, { once: true })
      window.addEventListener('scroll', revealBanner, { once: true, passive: true })

      return () => {
        clearTimeout(timer)
        window.removeEventListener('pointerdown', revealBanner)
        window.removeEventListener('keydown', revealBanner)
        window.removeEventListener('scroll', revealBanner)
      }
    }
    setAnalytics(existing.analytics)
    setMarketing(existing.marketing)
  }, [])

  useEffect(() => {
    if (forceOpen) {
      const existing = getStoredConsent()
      setAnalytics(existing ? existing.analytics : false)
      setMarketing(existing ? existing.marketing : false)
      setVisible(true)
    }
  }, [forceOpen])

  useEffect(() => {
    if (!visible) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && getStoredConsent()) {
        setVisible(false)
        onCloseForce?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [visible, onCloseForce])

  if (!visible) return null

  const handleRejectAll = () => {
    applyConsentPreferences({ analytics: false, marketing: false })
    setVisible(false)
    onCloseForce?.()
  }

  const handleAcceptAll = () => {
    applyConsentPreferences({ analytics: true, marketing: true })
    setVisible(false)
    onCloseForce?.()
  }

  const handleSaveCustom = () => {
    applyConsentPreferences({ analytics, marketing })
    setVisible(false)
    onCloseForce?.()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-consent-title"
      className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-[#1E293B] bg-white p-4 shadow-2xl sm:p-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 id="cookie-consent-title" className="text-base font-bold text-[#1E293B]">
              Cookie &amp; Privacy Preferences (Ireland / EU ePrivacy)
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              We use strictly necessary cookies to ensure form security and Eircode session stability. With your prior opt-in consent under the Irish ePrivacy Regulations (S.I. No. 336/2011) and EU GDPR, we also use analytics to improve quote accuracy. Read our{' '}
              <Link to="/privacy-policy" className="font-semibold text-[#1E293B] underline hover:text-[#EA580C]">
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          {/* Level-1 Equal-Prominence Buttons (No Dark Patterns) */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleRejectAll}
              className="min-h-[52px] min-w-[140px] cursor-pointer rounded-sm border-2 border-[#1E293B] bg-white px-5 py-2.5 text-sm font-bold text-[#1E293B] transition hover:bg-slate-100"
            >
              Reject All
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="min-h-[52px] min-w-[140px] cursor-pointer rounded-sm border-2 border-[#1E293B] bg-[#1E293B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              aria-expanded={showDetails}
              className="min-h-[52px] cursor-pointer px-3 py-2 text-sm font-semibold text-slate-700 underline hover:text-[#1E293B]"
            >
              {showDetails ? 'Hide Options' : 'Manage Preferences'}
            </button>
          </div>
        </div>

        {showDetails && (
          <div className="mt-5 border-t-2 border-slate-200 pt-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-sm border-2 border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#1E293B]">Strictly Necessary</span>
                  <span className="rounded-sm bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-800">
                    Always Active
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Required for CSRF protection, rate-limiting tokens, and storing your consent choice.
                </p>
              </div>

              <label className="flex cursor-pointer flex-col justify-between rounded-sm border-2 border-slate-200 p-3.5 hover:border-slate-400">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#1E293B]">Analytics (Consent Mode v2)</span>
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="h-5 w-5 accent-[#059669]"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Measures anonymised funnel completion steps and form error rates.
                </p>
              </label>

              <label className="flex cursor-pointer flex-col justify-between rounded-sm border-2 border-slate-200 p-3.5 hover:border-slate-400">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#1E293B]">Campaign Attribution</span>
                  <input
                    type="checkbox"
                    checked={marketing}
                    onChange={(e) => setMarketing(e.target.checked)}
                    className="h-5 w-5 accent-[#059669]"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Evaluates regional solar campaign effectiveness across Ireland.
                </p>
              </label>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleSaveCustom}
                className="min-h-[48px] cursor-pointer rounded-sm border-2 border-[#059669] bg-[#059669] px-6 py-2 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                Save Selected Preferences
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}