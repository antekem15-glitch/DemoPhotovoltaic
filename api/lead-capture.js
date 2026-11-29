// api/lead-capture.js — Vercel Serverless Function (Node.js Runtime)
import crypto from 'node:crypto'

const EIRCODE_REGEX = /^[AC-FHKNPRTV-Y]{1}[0-9]{1}[0-9W]{1}\s?[0-9AC-FHKNPRTV-Y]{4}$/i
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Lightweight per-instance caches for rate-limiting & idempotency
const rateLimitMap = new Map()
const idempotencyCache = new Map()

function sanitizeText(value, maxLen = 200) {
  if (typeof value !== 'string') return ''
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen)
}

function isRateLimited(ip) {
  const now = Date.now()
  const windowMs = 60_000
  const maxRequests = 8
  const entry = rateLimitMap.get(ip) || { count: 0, start: now }

  if (now - entry.start > windowMs) {
    rateLimitMap.set(ip, { count: 1, start: now })
    return false
  }

  entry.count += 1
  rateLimitMap.set(ip, entry)
  return entry.count > maxRequests
}

async function triggerAlertWebhook(context, errorMessage) {
  const webhookUrl = process.env.ALERT_WEBHOOK_URL
  if (!webhookUrl) return
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service: 'emerald-grid-solar-ie-lead-capture',
        severity: 'ERROR',
        context,
        error: errorMessage,
        timestamp: new Date().toISOString(),
      }),
    })
  } catch {
    // Prevent secondary alert crash
  }
}

export default async function handler(req, res) {
  // 1. LISTENER: Method, Same-Origin & Rate-Limit Verification
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, message: 'Method Not Allowed' })
  }

  const origin = req.headers.origin || ''
  const host = req.headers.host || ''
  if (origin && host && !origin.includes(host) && !origin.includes('localhost')) {
    return res.status(403).json({ ok: false, message: 'Invalid request origin.' })
  }

  const clientIp =
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown'

  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      ok: false,
      message: 'Too many requests. Please wait one minute before retrying.',
    })
  }

  const idempotencyKey = sanitizeText(req.headers['idempotency-key'], 100)
  if (idempotencyKey && idempotencyCache.has(idempotencyKey)) {
    return res.status(200).json(idempotencyCache.get(idempotencyKey))
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}

    // Honeypot silent drop (returns 200 so bots do not retry)
    if (body.websiteUrl && String(body.websiteUrl).trim().length > 0) {
      return res.status(200).json({ ok: true, referenceId: 'FILTERED' })
    }

    // 2. TRANSLATOR: Server-Side Validation & Lead Routing Classification
    const eircode = sanitizeText(body.eircode, 10).toUpperCase()
    const fullName = sanitizeText(body.fullName, 120)
    const email = sanitizeText(body.email, 160).toLowerCase()
    const phone = sanitizeText(body.phone, 40)
    const offerId = sanitizeText(body.offerId, 60) || 'residential-standard'
    const roofType = sanitizeText(body.roofType, 80)
    const monthlyBillRange = sanitizeText(body.monthlyBillRange, 80)
    const sourcePage = sanitizeText(body.sourcePage, 120)
    const gdprConsent = Boolean(body.gdprConsent)
    const marketingOptIn = Boolean(body.marketingOptIn)

    if (!EIRCODE_REGEX.test(eircode)) {
      return res.status(400).json({ ok: false, message: 'Invalid Irish Eircode format.' })
    }
    if (fullName.length < 2 || !EMAIL_REGEX.test(email) || phone.length < 7 || !gdprConsent) {
      return res.status(400).json({
        ok: false,
        message: 'Required contact fields or GDPR consent missing.',
      })
    }

    const referenceId = `EGS-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`

    const routingQueue =
      offerId === 'commercial-agri' ? 'COMMERCIAL_3PHASE_DESK' : 'RESIDENTIAL_SEAI_DESK'

    const leadRecord = {
      reference_id: referenceId,
      jurisdiction: 'IE',
      routing_queue: routingQueue,
      eircode,
      offer_id: offerId,
      roof_type: roofType,
      monthly_bill_range: monthlyBillRange,
      full_name: fullName,
      email,
      phone,
      gdpr_consent: gdprConsent,
      marketing_opt_in: marketingOptIn,
      source_page: sourcePage,
      created_at: new Date().toISOString(),
    }

    // 3. BRAIN: Persist to Supabase Postgres (RLS Table) if configured
    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (supabaseUrl && supabaseKey) {
      const dbRes = await fetch(`${supabaseUrl}/rest/v1/solar_leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(leadRecord),
      })

      if (!dbRes.ok) {
        const errText = await dbRes.text()
        throw new Error(`Supabase insert failed (${dbRes.status}): ${errText}`)
      }
    } else {
      // Demo mode logging when env vars are not yet connected on Vercel
      console.info('[DEMO LEAD CAPTURED]', JSON.stringify(leadRecord))
    }

    // Optional Transactional Email via Resend (SPF/DKIM/DMARC domain)
    const resendApiKey = process.env.RESEND_API_KEY
    const notifyTo = process.env.SALES_NOTIFY_EMAIL
    const fromEmail = process.env.RESEND_FROM_EMAIL

    if (resendApiKey && notifyTo && fromEmail) {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [notifyTo],
          subject: `[${routingQueue}] New Solar Lead ${referenceId} — Eircode ${eircode}`,
          text: `Reference: ${referenceId}\nQueue: ${routingQueue}\nEircode: ${eircode}\nName: ${fullName}\nEmail: ${email}\nPhone: ${phone}\nSystem: ${offerId}\nRoof: ${roofType}\nBill: ${monthlyBillRange}\nMarketing Opt-In: ${marketingOptIn}`,
        }),
      })
    }

    const successPayload = {
      ok: true,
      referenceId,
      routingQueue,
    }

    if (idempotencyKey) {
      idempotencyCache.set(idempotencyKey, successPayload)
    }

    return res.status(200).json(successPayload)
  } catch (err) {
    // 4. GLOBAL ERROR HANDLER
    console.error('[LEAD_CAPTURE_ERROR]', err)
    await triggerAlertWebhook('POST /api/lead-capture', err.message || 'Unknown error')
    return res.status(500).json({
      ok: false,
      message: 'We could not process your request right now. Please try again or call our Irish office.',
    })
  }
}