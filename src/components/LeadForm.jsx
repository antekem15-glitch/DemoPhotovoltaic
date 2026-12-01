import { useState } from 'react'
import { Link, useNavigate } from '../lib/router'
import { SITE_CONFIG } from '../data/siteConfig'
import { trackEvent } from '../lib/consentManager'

const EIRCODE_REGEX = /^[AC-FHKNPRTV-Y]{1}[0-9]{1}[0-9W]{1}\s?[0-9AC-FHKNPRTV-Y]{4}$/i

export default function LeadForm({
  initialOfferId = 'residential-standard',
  initialRoofType = 'Pitched Slate / Tile',
}) {
  const navigate = useNavigate()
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
    offerId: initialOfferId,
    roofType: initialRoofType,
    monthlyBillRange: '€150 – €250 / month',
    propertyOwnership: 'Homeowner / Property Owner',
    propertyAge: 'Built before 2021 (SEAI Grant Eligible)',
    projectTimeline: 'Within 1–3 months',
    fullName: '',
    email: '',
    phone: '',
    gdprConsent: false,
    marketingOptIn: false,
    websiteUrl: '',
  })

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
    const cleanedEircode = formData.eircode.trim().toUpperCase()
    if (!cleanedEircode || !EIRCODE_REGEX.test(cleanedEircode)) {
      errors.eircode = 'Please enter a valid 7-character Irish Eircode (e.g., D02 X285 or T12 ABC1).'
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
      step_name: 'eircode_check_passed',
      offer_id: formData.offerId,
    })
    setStep(2)
  }

  const validateStep2 = () => {
    const errors = {}
    if (!formData.propertyOwnership.trim()) {
      errors.propertyOwnership = 'Please select your property ownership status.'
    }
    if (!formData.projectTimeline.trim()) {
      errors.projectTimeline = 'Please select your target timeline.'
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
      errors.fullName = 'Please enter your full name.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }
    if (formData.phone.trim().length < 7) {
      errors.phone = 'Please enter an Irish contact phone number.'
    }
    if (!formData.gdprConsent) {
      errors.gdprConsent = 'Please confirm the Privacy Policy notice so we can process your quote request.'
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
          eircode: formData.eircode.trim().toUpperCase(),
          sourcePage: window.location.pathname,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.ok) {
        throw new Error(result.message || 'Unable to submit your request. Please try again.')
      }

      trackEvent('generate_lead', {
        offer_id: formData.offerId,
        lead_reference: result.referenceId,
        triage_score: result.triageScore,
      })

      navigate('/thank-you', {
        state: {
          referenceId: result.referenceId,
          eircode: formData.eircode.trim().toUpperCase(),
          offerId: formData.offerId,
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          triageScore: result.triageScore,
          recommendedAction: result.recommendedAction,
        },
      })
    } catch (err) {
      setServerError(err.message || 'A network error occurred. Please check your connection and retry.')
    } finally {
      setSubmitting(false)
    }
  }

  const stepTitles = {
    1: 'Eircode Roof & Grid Feasibility Check',
    2: 'Structured Property & Grant Qualification',
    3: 'Technical Survey Contact Details',
  }

  return (
    <div className="rounded-sm border-2 border-[#1E293B] bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center justify-between border-b-2 border-slate-200 pb-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#047857]">
            Step {step} of 3
          </span>
          <h2 className="text-xl font-extrabold text-[#1E293B]">{stepTitles[step]}</h2>
        </div>
        <span className="rounded-sm border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 tabular-nums">
          ROI Only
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
                Irish Eircode <span className="text-[#EA580C]">*</span>
              </label>
              <input
                id="eircode-input"
                type="text"
                required
                maxLength={8}
                placeholder="e.g. D02 X285"
                value={formData.eircode}
                onChange={(e) => updateField('eircode', e.target.value)}
                aria-invalid={Boolean(fieldErrors.eircode)}
                aria-describedby={fieldErrors.eircode ? 'eircode-error' : 'eircode-hint'}
                className="mt-1.5 min-h-[56px] w-full rounded-sm border-2 border-[#1E293B] bg-[#F8FAFC] px-4 text-base font-bold uppercase tracking-wider text-[#1E293B] tabular-nums"
              />
              <p id="eircode-hint" className="mt-1 text-xs text-slate-600">
                Used to verify regional installation coverage and ESB Networks grid area.
              </p>
              {fieldErrors.eircode && (
                <p id="eircode-error" role="alert" className="mt-1.5 text-xs font-bold text-red-700">
                  {fieldErrors.eircode}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="offer-select" className="block text-sm font-bold text-[#1E293B]">
                System Category
              </label>
              <select
                id="offer-select"
                value={formData.offerId}
                onChange={(e) => updateField('offerId', e.target.value)}
                className="mt-1.5 min-h-[56px] w-full rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B]"
              >
                <option value="residential-standard">Residential Solar PV + Battery</option>
                <option value="residential-ev-hp">Residential Solar PV + Battery + EV Charger</option>
                <option value="commercial-agri">Commercial / Agricultural Rooftop PV</option>
              </select>
            </div>

            <div>
              <label htmlFor="bill-select" className="block text-sm font-bold text-[#1E293B]">
                Current Average Electricity Spend
              </label>
              <select
                id="bill-select"
                value={formData.monthlyBillRange}
                onChange={(e) => updateField('monthlyBillRange', e.target.value)}
                className="mt-1.5 min-h-[56px] w-full rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B] tabular-nums"
              >
                <option value="Under €150 / month">Under €150 / month</option>
                <option value="€150 – €250 / month">€150 – €250 / month</option>
                <option value="€250 – €450 / month">€250 – €450 / month</option>
                <option value="Over €450 / month (High Usage / Commercial)">
                  Over €450 / month (High Usage / Commercial)
                </option>
              </select>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleNextFromStep1}
                className="min-h-[56px] w-full cursor-pointer rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-6 py-3.5 text-base font-extrabold text-white transition hover:bg-[#9A3412]"
              >
                Verify Eircode &amp; Continue →
              </button>
              <p className="mt-2 text-center text-xs font-medium text-slate-600">
                No-obligation technical assessment · Response {SITE_CONFIG.responseSla}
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
                Edit
              </button>
            </div>

            <div>
              <label htmlFor="ownership-select" className="block text-sm font-bold text-[#1E293B]">
                Ownership / Decision Role <span className="text-[#EA580C]">*</span>
              </label>
              <select
                id="ownership-select"
                value={formData.propertyOwnership}
                onChange={(e) => updateField('propertyOwnership', e.target.value)}
                className="mt-1.5 min-h-[52px] w-full rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B]"
              >
                <option value="Homeowner / Property Owner">Homeowner / Property Owner</option>
                <option value="Business Director / Commercial Owner">
                  Business Director / Commercial Owner
                </option>
                <option value="Farm / Agricultural Operator">Farm / Agricultural Operator</option>
                <option value="Managing Agent / Authorised Representative">
                  Managing Agent / Authorised Representative
                </option>
              </select>
            </div>

            <div>
              <label htmlFor="age-select" className="block text-sm font-bold text-[#1E293B]">
                Building Age &amp; Grant Context
              </label>
              <select
                id="age-select"
                value={formData.propertyAge}
                onChange={(e) => updateField('propertyAge', e.target.value)}
                className="mt-1.5 min-h-[52px] w-full rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B]"
              >
                <option value="Built before 2021 (SEAI Grant Eligible)">
                  Built before 2021 (SEAI Residential Grant Eligible)
                </option>
                <option value="Built 2021 or later">Built 2021 or later</option>
                <option value="Commercial / Agricultural Facility">
                  Commercial / Agricultural Facility (NDMG / ACA)
                </option>
              </select>
            </div>

            <div>
              <label htmlFor="timeline-select" className="block text-sm font-bold text-[#1E293B]">
                Target Installation Window <span className="text-[#EA580C]">*</span>
              </label>
              <select
                id="timeline-select"
                value={formData.projectTimeline}
                onChange={(e) => updateField('projectTimeline', e.target.value)}
                className="mt-1.5 min-h-[52px] w-full rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B]"
              >
                <option value="Immediate / Within 30 days">Immediate / Within 30 days</option>
                <option value="Within 1–3 months">Within 1–3 months</option>
                <option value="Planning for next quarter">Planning for next quarter</option>
              </select>
            </div>

            <div className="flex flex-col gap-4 pt-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[56px] cursor-pointer rounded-sm border-2 border-[#1E293B] bg-white px-5 py-3 text-sm font-bold text-[#1E293B] hover:bg-slate-100"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleNextFromStep2}
                className="min-h-[56px] flex-1 cursor-pointer rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-6 py-3.5 text-base font-extrabold text-white transition hover:bg-[#9A3412]"
              >
                Continue to Contact Details →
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
                Edit
              </button>
            </div>

            <div>
              <label htmlFor="full-name" className="block text-sm font-bold text-[#1E293B]">
                Full Name <span className="text-[#EA580C]">*</span>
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
                  Email Address <span className="text-[#EA580C]">*</span>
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
                  Phone Number <span className="text-[#EA580C]">*</span>
                </label>
                <input
                  id="phone-input"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="087 123 4567"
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
                  I agree that {SITE_CONFIG.legalName} may process my Eircode and contact details to prepare a solar feasibility assessment and contact me regarding this enquiry in accordance with the{' '}
                  <Link to="/privacy-policy" className="font-bold text-[#1E293B] underline">
                    Privacy Policy
                  </Link>
                  . I can withdraw consent at any time. <span className="text-[#EA580C]">*</span>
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
                <span className="text-xs leading-relaxed text-slate-600">
                  Optional: Send me updates on SEAI Solar Grant changes and Irish export tariff rates (Double Opt-In; unsubscribe anytime).
                </span>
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
                ← Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[56px] flex-1 cursor-pointer rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-6 py-3.5 text-base font-extrabold text-white transition hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Submitting Request...' : 'Request Technical Survey & Quote'}
              </button>
            </div>
            <p className="mt-2 text-center text-xs font-medium text-slate-600">
              Fixed-price written proposal · Zero deposit required before on-site roof inspection
            </p>
          </div>
        )}
      </form>
    </div>
  )
}