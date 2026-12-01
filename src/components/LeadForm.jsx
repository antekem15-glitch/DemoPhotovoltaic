import { useEffect, useState } from 'react'
import { Link, useNavigate } from '../lib/router'
import { ACTIVE_LANG, ACTIVE_PRESET_ID, getPresetConfig } from '../config/presets'
import { trackEvent } from '../lib/consentManager'

export default function LeadForm({
  presetId = ACTIVE_PRESET_ID,
  lang = ACTIVE_LANG,
  initialOfferId,
  initialRoofType = '',
}) {
  const navigate = useNavigate()
  const config = getPresetConfig(presetId, lang)
  const { copy } = config

  const defaultOffer = initialOfferId || copy.categories[0]?.value || 'standard'
  const defaultMetric = copy.metrics[1]?.value || copy.metrics[0]?.value || ''
  const defaultOwnership = copy.ownershipOptions[0] || ''
  const defaultContext = copy.contextOptions[0] || ''
  const defaultTimeline = copy.timelineOptions[1] || copy.timelineOptions[0] || ''

  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const [idempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `lead-${Date.now()}-${Math.random().toString(36).slice(2)}`
  )

  const [formData, setFormData] = useState({
    eircode: '',
    offerId: defaultOffer,
    roofType: initialRoofType,
    monthlyBillRange: defaultMetric,
    propertyOwnership: defaultOwnership,
    propertyAge: defaultContext,
    projectTimeline: defaultTimeline,
    fullName: '',
    email: '',
    phone: '',
    gdprConsent: false,
    marketingOptIn: false,
    websiteUrl: '',
  })

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      offerId: initialOfferId || copy.categories[0]?.value || prev.offerId,
      roofType: initialRoofType || prev.roofType,
      monthlyBillRange: copy.metrics[1]?.value || copy.metrics[0]?.value || prev.monthlyBillRange,
      propertyOwnership: copy.ownershipOptions[0] || prev.propertyOwnership,
      propertyAge: copy.contextOptions[0] || prev.propertyAge,
      projectTimeline: copy.timelineOptions[1] || copy.timelineOptions[0] || prev.projectTimeline,
    }))
  }, [presetId, lang, initialOfferId, initialRoofType])

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const validateStep1 = () => {
    const errors = {}
    const cleanedCode = formData.eircode.trim().toUpperCase()
    if (!cleanedCode || !config.postalRegex.test(cleanedCode)) {
      errors.eircode = config.postalInvalidMsg
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      trackEvent('form_validation_error', { step: 1, fields: Object.keys(errors) })
      return false
    }
    return true
  }

  const handleNextFromStep1 = () => {
    if (!validateStep1()) return
    trackEvent('funnel_step_complete', {
      step_name: 'location_check_passed',
      offer_id: formData.offerId,
      preset_id: config.presetId,
      lang: config.lang,
    })
    setStep(2)
  }

  const validateStep2 = () => {
    const errors = {}
    if (!formData.propertyOwnership.trim()) {
      errors.propertyOwnership =
        config.lang === 'de' ? 'Bitte wählen Sie Ihre Rolle aus.' : 'Please select your role.'
    }
    if (!formData.projectTimeline.trim()) {
      errors.projectTimeline =
        config.lang === 'de' ? 'Bitte wählen Sie einen Zeitraum aus.' : 'Please select a timeline.'
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      trackEvent('form_validation_error', { step: 2, fields: Object.keys(errors) })
      return false
    }
    return true
  }

  const handleNextFromStep2 = () => {
    if (!validateStep2()) return
    trackEvent('funnel_step_complete', {
      step_name: 'pre_qualification_passed',
      offer_id: formData.offerId,
      timeline: formData.projectTimeline,
    })
    setStep(3)
  }

  const validateStep3 = () => {
    const errors = {}
    if (formData.fullName.trim().length < 2) {
      errors.fullName =
        config.lang === 'de' ? 'Bitte geben Sie Ihren Namen ein.' : 'Please enter your full name.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email =
        config.lang === 'de'
          ? 'Bitte geben Sie eine gültige E-Mail-Adresse ein.'
          : 'Please enter a valid email address.'
    }
    if (formData.phone.trim().length < 7) {
      errors.phone =
        config.lang === 'de'
          ? 'Bitte geben Sie eine gültige Telefonnummer ein.'
          : 'Please enter a valid phone number.'
    }
    if (!formData.gdprConsent) {
      errors.gdprConsent =
        config.lang === 'de'
          ? 'Bitte bestätigen Sie die Datenschutzhinweise, um fortzufahren.'
          : 'Please confirm the privacy notice so we can process your request.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      trackEvent('form_validation_error', { step: 3, fields: Object.keys(errors) })
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    if (!validateStep3()) return

    setSubmitting(true)
    try {
      const response = await fetch('/api/lead-capture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          ...formData,
          presetId: config.presetId,
          lang: config.lang,
          region: config.region,
          eircode: formData.eircode.trim().toUpperCase(),
          sourcePage: window.location.pathname,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.ok) {
        throw new Error(
          result.message ||
            (config.lang === 'de'
              ? 'Anfrage konnte nicht gesendet werden. Bitte erneut versuchen.'
              : 'Unable to submit your request. Please try again.')
        )
      }

      trackEvent('generate_lead', {
        offer_id: formData.offerId,
        lead_reference: result.referenceId,
        triage_score: result.triageScore,
        preset_id: config.presetId,
      })

      navigate('/thank-you', {
        state: {
          referenceId: result.referenceId,
          eircode: formData.eircode.trim().toUpperCase(),
          offerId: formData.offerId,
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          presetId: config.presetId,
          lang: config.lang,
          triageScore: result.triageScore,
          recommendedAction: result.recommendedAction,
        },
      })
    } catch (err) {
      setServerError(
        err.message ||
          (config.lang === 'de'
            ? 'Netzwerkfehler. Bitte Verbindung prüfen und erneut versuchen.'
            : 'A network error occurred. Please check your connection and retry.')
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-sm border-2 border-[#1E293B] bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center justify-between border-b-2 border-slate-200 pb-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#047857]">
            {copy.badge.replace('{step}', String(step))}
          </span>
          <h2 className="text-xl font-extrabold text-[#1E293B]">{copy.stepTitles[step]}</h2>
        </div>
        <span className="rounded-sm border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 tabular-nums">
          {copy.regionTag}
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div aria-hidden="true" className="hidden">
          <label htmlFor="websiteUrl">Leave this field empty</label>
          <input
            id="websiteUrl"
            name="websiteUrl"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={formData.websiteUrl}
            onChange={(e) => updateField('websiteUrl', e.target.value)}
          />
        </div>

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label htmlFor="eircode-input" className="block text-sm font-bold text-[#1E293B]">
                {config.postalLabel} <span className="text-[#EA580C]">*</span>
              </label>
              <input
                id="eircode-input"
                type="text"
                required
                maxLength={10}
                placeholder={config.postalPlaceholder}
                value={formData.eircode}
                onChange={(e) => updateField('eircode', e.target.value)}
                aria-invalid={Boolean(fieldErrors.eircode)}
                aria-describedby={fieldErrors.eircode ? 'eircode-error' : 'eircode-hint'}
                className="mt-1.5 min-h-[56px] w-full rounded-sm border-2 border-[#1E293B] bg-[#F8FAFC] px-4 text-base font-bold uppercase tracking-wider text-[#1E293B] tabular-nums"
              />
              <p id="eircode-hint" className="mt-1 text-xs text-slate-600">
                {copy.postalHint}
              </p>
              {fieldErrors.eircode && (
                <p id="eircode-error" role="alert" className="mt-1.5 text-xs font-bold text-red-700">
                  {fieldErrors.eircode}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="offer-select" className="block text-sm font-bold text-[#1E293B]">
                {copy.categoryLabel}
              </label>
              <select
                id="offer-select"
                value={formData.offerId}
                onChange={(e) => updateField('offerId', e.target.value)}
                className="mt-1.5 min-h-[56px] w-full rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B]"
              >
                {copy.categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bill-select" className="block text-sm font-bold text-[#1E293B]">
                {copy.metricLabel}
              </label>
              <select
                id="bill-select"
                value={formData.monthlyBillRange}
                onChange={(e) => updateField('monthlyBillRange', e.target.value)}
                className="mt-1.5 min-h-[56px] w-full rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B] tabular-nums"
              >
                {copy.metrics.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleNextFromStep1}
                className="min-h-[56px] w-full cursor-pointer rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-6 py-3.5 text-base font-extrabold text-white transition hover:bg-[#9A3412]"
              >
                {copy.step1Cta}
              </button>
              <p className="mt-2 text-center text-xs font-medium text-slate-600">
                {copy.step1Subnote}
              </p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-sm border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-950">
              <span>
                {formData.eircode.trim().toUpperCase()} · {formData.monthlyBillRange}
              </span>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="cursor-pointer underline hover:text-[#EA580C]"
              >
                {config.lang === 'de' ? 'Bearbeiten' : 'Edit'}
              </button>
            </div>

            <div>
              <label htmlFor="ownership-select" className="block text-sm font-bold text-[#1E293B]">
                {copy.ownershipLabel} <span className="text-[#EA580C]">*</span>
              </label>
              <select
                id="ownership-select"
                value={formData.propertyOwnership}
                onChange={(e) => updateField('propertyOwnership', e.target.value)}
                className="mt-1.5 min-h-[52px] w-full rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B]"
              >
                {copy.ownershipOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="age-select" className="block text-sm font-bold text-[#1E293B]">
                {copy.contextLabel}
              </label>
              <select
                id="age-select"
                value={formData.propertyAge}
                onChange={(e) => updateField('propertyAge', e.target.value)}
                className="mt-1.5 min-h-[52px] w-full rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B]"
              >
                {copy.contextOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="timeline-select" className="block text-sm font-bold text-[#1E293B]">
                {copy.timelineLabel} <span className="text-[#EA580C]">*</span>
              </label>
              <select
                id="timeline-select"
                value={formData.projectTimeline}
                onChange={(e) => updateField('projectTimeline', e.target.value)}
                className="mt-1.5 min-h-[52px] w-full rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B]"
              >
                {copy.timelineOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-4 pt-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[56px] cursor-pointer rounded-sm border-2 border-[#1E293B] bg-white px-5 py-3 text-sm font-bold text-[#1E293B] hover:bg-slate-100"
              >
                {copy.backBtn}
              </button>
              <button
                type="button"
                onClick={handleNextFromStep2}
                className="min-h-[56px] flex-1 cursor-pointer rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-6 py-3.5 text-base font-extrabold text-white transition hover:bg-[#9A3412]"
              >
                {copy.step2Cta}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-sm border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-950">
              <span>
                {formData.eircode.trim().toUpperCase()} · {formData.projectTimeline}
              </span>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="cursor-pointer underline hover:text-[#EA580C]"
              >
                {config.lang === 'de' ? 'Bearbeiten' : 'Edit'}
              </button>
            </div>

            <div>
              <label htmlFor="full-name" className="block text-sm font-bold text-[#1E293B]">
                {copy.fullNameLabel} <span className="text-[#EA580C]">*</span>
              </label>
              <input
                id="full-name"
                type="text"
                required
                autoComplete="name"
                value={formData.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                aria-invalid={Boolean(fieldErrors.fullName)}
                className="mt-1.5 min-h-[52px] w-full rounded-sm border-2 border-[#1E293B] bg-[#F8FAFC] px-4 text-sm font-semibold text-[#1E293B]"
              />
              {fieldErrors.fullName && (
                <p role="alert" className="mt-1 text-xs font-bold text-red-700">
                  {fieldErrors.fullName}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="email-input" className="block text-sm font-bold text-[#1E293B]">
                  {copy.emailLabel} <span className="text-[#EA580C]">*</span>
                </label>
                <input
                  id="email-input"
                  type="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="mt-1.5 min-h-[52px] w-full rounded-sm border-2 border-[#1E293B] bg-[#F8FAFC] px-4 text-sm font-semibold text-[#1E293B]"
                />
                {fieldErrors.email && (
                  <p role="alert" className="mt-1 text-xs font-bold text-red-700">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="phone-input" className="block text-sm font-bold text-[#1E293B]">
                  {copy.phoneLabel} <span className="text-[#EA580C]">*</span>
                </label>
                <input
                  id="phone-input"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder={copy.phonePlaceholder}
                  value={formData.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  className="mt-1.5 min-h-[52px] w-full rounded-sm border-2 border-[#1E293B] bg-[#F8FAFC] px-4 text-sm font-semibold text-[#1E293B] tabular-nums"
                />
                {fieldErrors.phone && (
                  <p role="alert" className="mt-1 text-xs font-bold text-red-700">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3 rounded-sm border-2 border-slate-200 bg-slate-50 p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={formData.gdprConsent}
                  onChange={(e) => updateField('gdprConsent', e.target.checked)}
                  aria-invalid={Boolean(fieldErrors.gdprConsent)}
                  className="mt-1 h-5 w-5 shrink-0 accent-[#059669]"
                />
                <span className="text-xs leading-relaxed text-slate-700">
                  {copy.gdprText}{' '}
                  <Link to="/privacy-policy" className="font-bold text-[#1E293B] underline">
                    {config.lang === 'de' ? 'Datenschutz' : 'Privacy Policy'}
                  </Link>
                  . <span className="text-[#EA580C]">*</span>
                </span>
              </label>
              {fieldErrors.gdprConsent && (
                <p role="alert" className="text-xs font-bold text-red-700">
                  {fieldErrors.gdprConsent}
                </p>
              )}

              <label className="flex cursor-pointer items-start gap-3 border-t border-slate-200 pt-3">
                <input
                  type="checkbox"
                  checked={formData.marketingOptIn}
                  onChange={(e) => updateField('marketingOptIn', e.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-[#059669]"
                />
                <span className="text-xs leading-relaxed text-slate-600">{copy.marketingText}</span>
              </label>
            </div>

            {serverError && (
              <div
                role="alert"
                className="rounded-sm border-2 border-red-700 bg-red-50 p-3.5 text-xs font-bold text-red-800"
              >
                {serverError}
              </div>
            )}

            <div className="flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[56px] cursor-pointer rounded-sm border-2 border-[#1E293B] bg-white px-5 py-3 text-sm font-bold text-[#1E293B] hover:bg-slate-100"
              >
                {copy.backBtn}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[56px] flex-1 cursor-pointer rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-6 py-3.5 text-base font-extrabold text-white transition hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? copy.submittingBtn : copy.submitBtn}
              </button>
            </div>
            <p className="mt-2 text-center text-xs font-medium text-slate-600">
              {copy.submitSubnote}
            </p>
          </div>
        )}
      </form>
    </div>
  )
}