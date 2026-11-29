const CONSENT_STORAGE_KEY = 'egs_ie_cookie_consent_v1'

export function getStoredConsent() {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function initConsentModeDefault() {
  window.dataLayer = window.dataLayer || []
  function gtag() {
    window.dataLayer.push(arguments)
  }
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500,
  })
}

export function applyConsentPreferences(prefs) {
  const decision = {
    essential: true,
    analytics: Boolean(prefs.analytics),
    marketing: Boolean(prefs.marketing),
    updatedAt: new Date().toISOString(),
  }

  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(decision))
  } catch {
    // Storage restricted
  }

  window.dataLayer = window.dataLayer || []
  function gtag() {
    window.dataLayer.push(arguments)
  }

  gtag('consent', 'update', {
    analytics_storage: decision.analytics ? 'granted' : 'denied',
    ad_storage: decision.marketing ? 'granted' : 'denied',
    ad_user_data: decision.marketing ? 'granted' : 'denied',
    ad_personalization: decision.marketing ? 'granted' : 'denied',
  })

  if (decision.analytics) {
    window.dataLayer.push({
      event: 'consent_granted',
      consent_analytics: true,
      consent_marketing: decision.marketing,
    })
  }

  return decision
}

export function trackEvent(eventName, payload = {}) {
  const consent = getStoredConsent()
  if (!consent || !consent.analytics) {
    return
  }
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({
    event: eventName,
    timestamp: new Date().toISOString(),
    ...payload,
  })
}