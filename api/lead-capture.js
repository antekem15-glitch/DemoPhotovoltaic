// api/lead-capture.js — Vercel Serverless Function (Node.js Runtime)
import crypto from 'node:crypto'

const POSTAL_REGEX_BY_REGION = {
  dach: /^[0-9]{4,5}$/,
  ie: /^[AC-FHKNPRTV-Y]{1}[0-9]{1}[0-9W]{1}\s?[0-9AC-FHKNPRTV-Y]{4}$/i,
  uk: /^[A-Z]{1,2}[0-9][0-9A-Z]?\s?[0-9][A-Z]{2}$/i,
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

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
        service: 'multi-niche-lead-capture',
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

function resolveRoutingQueue(presetId, offerId, monthlyBillRange) {
  const highSpend = /über\s*450|over\s*[€£]?\s*450|40\.000|100\.000|7\.500|20\.000|eingriff|procedure/i.test(
    monthlyBillRange
  )

  switch (presetId) {
    case 'aesthetic_medical':
      return highSpend ? 'PRIORITY_CONSULTATION_DESK' : 'PATIENT_CONCIERGE_DESK'
    case 'construction_reno':
      return offerId === 'wintergarden-pool' || highSpend
        ? 'HIGH_BUDGET_PROJECT_DESK'
        : 'STANDARD_RENOVATION_DESK'
    case 'b2b_consulting':
      return offerId === 'tax-audit-legal' || offerId === 'recruiting-exec' || highSpend
        ? 'PARTNER_EXECUTIVE_DESK'
        : 'B2B_ADVISORY_DESK'
    case 'energy_hvac':
    default:
      return offerId === 'heat-pump-hvac' || offerId === 'heating-renovation' || highSpend
        ? 'HIGH_VALUE_ENERGY_DESK'
        : 'STANDARD_ENERGY_DESK'
  }
}

function buildFallbackTriage(payload) {
  const isHigh =
    payload.routingQueue.includes('HIGH_') ||
    payload.routingQueue.includes('PRIORITY_') ||
    payload.routingQueue.includes('PARTNER_')

  return {
    score: isHigh ? 'HIGH' : 'STANDARD',
    leadTier: isHigh ? 'PRIORITY_FAST_TRACK' : 'QUALIFIED_STANDARD',
    estimatedDealValue: isHigh ? 'Priority / High-Value Scope' : 'Standard Qualified Scope',
    priorityLabel: isHigh ? 'P1 — Fast-Track Follow-Up' : 'P2 — Standard Queue',
    summary: `[${payload.presetId}] ${payload.routingQueue} (${payload.propertyOwnership || 'Contact'}) for ${payload.offerId} (${payload.monthlyBillRange || 'n/a'}), timeline "${payload.projectTimeline || 'n/a'}".`,
    recommendedAction: isHigh
      ? 'Prioritise timely callback and verify key requirements.'
      : 'Review details and schedule initial consultation.',
  }
}

async function runAiLeadTriage(payload) {
  const fallback = buildFallbackTriage(payload)
  const groqKey = process.env.GROQ_API_KEY
  const geminiKey = process.env.GEMINI_API_KEY

  const prompt = [
    'Classify this inbound lead into strict JSON with keys: score ("HIGH"|"MEDIUM"|"STANDARD"), leadTier (string), estimatedDealValue (string), priorityLabel (string), summary (max 28 words), recommendedAction (max 22 words).',
    `Preset/Vertical: ${payload.presetId}`,
    `Language: ${payload.lang}`,
    `Queue: ${payload.routingQueue}`,
    `Category: ${payload.offerId}`,
    `Role/Ownership: ${payload.propertyOwnership || 'n/a'}`,
    `Context/Size: ${payload.propertyAge || 'n/a'}`,
    `Timeline: ${payload.projectTimeline || 'n/a'}`,
    `Metric/Budget: ${payload.monthlyBillRange || 'n/a'}`,
    `Postal Code: ${payload.eircode}`,
  ].join('\n')

  try {
    if (groqKey) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          temperature: 0.1,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: 'Return valid JSON only.' },
            { role: 'user', content: prompt },
          ],
        }),
      })
      if (res.ok) {
        const data = await res.json()
        const raw = data?.choices?.[0]?.message?.content
        const parsed = raw ? JSON.parse(raw) : null
        if (parsed?.score && parsed?.summary) {
          return {
            score: ['HIGH', 'MEDIUM', 'STANDARD'].includes(parsed.score)
              ? parsed.score
              : fallback.score,
            leadTier: sanitizeText(parsed.leadTier, 60) || fallback.leadTier,
            estimatedDealValue:
              sanitizeText(parsed.estimatedDealValue, 60) || fallback.estimatedDealValue,
            priorityLabel: sanitizeText(parsed.priorityLabel, 80) || fallback.priorityLabel,
            summary: sanitizeText(parsed.summary, 260) || fallback.summary,
            recommendedAction:
              sanitizeText(parsed.recommendedAction, 200) || fallback.recommendedAction,
          }
        }
      }
    } else if (geminiKey) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
        }),
      })
      if (res.ok) {
        const data = await res.json()
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text
        const parsed = raw ? JSON.parse(raw) : null
        if (parsed?.score && parsed?.summary) {
          return {
            score: ['HIGH', 'MEDIUM', 'STANDARD'].includes(parsed.score)
              ? parsed.score
              : fallback.score,
            leadTier: sanitizeText(parsed.leadTier, 60) || fallback.leadTier,
            estimatedDealValue:
              sanitizeText(parsed.estimatedDealValue, 60) || fallback.estimatedDealValue,
            priorityLabel: sanitizeText(parsed.priorityLabel, 80) || fallback.priorityLabel,
            summary: sanitizeText(parsed.summary, 260) || fallback.summary,
            recommendedAction:
              sanitizeText(parsed.recommendedAction, 200) || fallback.recommendedAction,
          }
        }
      }
    }
  } catch (aiErr) {
    console.warn('[AI_TRIAGE_FALLBACK]', aiErr?.message || aiErr)
  }

  return fallback
}

async function sendHighValueSmsAlert({ referenceId, fullName, phone, eircode, offerId, triage }) {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  const from = process.env.TWILIO_FROM_NUMBER
  const to = process.env.ALERT_SMS_TO

  if (!sid || !token || !from || !to) return

  const smsBody = [
    `[${triage.score} LEAD] ${referenceId}`,
    `${fullName} (${phone})`,
    `${offerId} · ${eircode}`,
    `${triage.estimatedDealValue} · ${triage.recommendedAction}`,
  ]
    .join(' | ')
    .slice(0, 320)

  try {
    const auth = Buffer.from(`${sid}:${token}`).toString('base64')
    const params = new URLSearchParams({ To: to, From: from, Body: smsBody })
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params,
    })
    if (!res.ok) {
      const errText = await res.text()
      console.warn('[HIGH_VALUE_SMS_FAILED]', res.status, errText)
    }
  } catch (smsErr) {
    console.warn('[HIGH_VALUE_SMS_ERROR]', smsErr?.message || smsErr)
  }
}

async function dispatchCrmAndChannelWebhooks(leadRecord, triage) {
  const crmUrl = process.env.CRM_WEBHOOK_URL
  if (crmUrl) {
    try {
      await fetch(crmUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'lead.qualified',
          lead: leadRecord,
          triage,
        }),
      })
    } catch (crmErr) {
      console.warn('[CRM_WEBHOOK_ERROR]', crmErr?.message || crmErr)
    }
  }

  const channelUrl = process.env.CHANNEL_ALERT_WEBHOOK_URL
  if (channelUrl) {
    try {
      await fetch(channelUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `[${triage.score} · ${triage.leadTier}] ${leadRecord.reference_id} — ${leadRecord.full_name} (${leadRecord.eircode}) | ${triage.summary}`,
        }),
      })
    } catch (chanErr) {
      console.warn('[CHANNEL_ALERT_ERROR]', chanErr?.message || chanErr)
    }
  }
}

export default async function handler(req, res) {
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

    if (body.websiteUrl && String(body.websiteUrl).trim().length > 0) {
      return res.status(200).json({ ok: true, referenceId: 'FILTERED' })
    }

    const presetId = sanitizeText(body.presetId, 40) || 'energy_hvac'
    const lang = sanitizeText(body.lang, 10) === 'en' ? 'en' : 'de'
    const region = sanitizeText(body.region, 20) || 'dach'
    const postalRegex = POSTAL_REGEX_BY_REGION[region] || POSTAL_REGEX_BY_REGION.dach

    const eircode = sanitizeText(body.eircode, 12).toUpperCase()
    const fullName = sanitizeText(body.fullName, 120)
    const email = sanitizeText(body.email, 160).toLowerCase()
    const phone = sanitizeText(body.phone, 40)
    const offerId = sanitizeText(body.offerId, 60) || 'standard'
    const roofType = sanitizeText(body.roofType, 80)
    const monthlyBillRange = sanitizeText(body.monthlyBillRange, 80)
    const propertyOwnership = sanitizeText(body.propertyOwnership, 80)
    const propertyAge = sanitizeText(body.propertyAge, 80)
    const projectTimeline = sanitizeText(body.projectTimeline, 80)
    const sourcePage = sanitizeText(body.sourcePage, 120)
    const gdprConsent = Boolean(body.gdprConsent)
    const marketingOptIn = Boolean(body.marketingOptIn)

    if (!postalRegex.test(eircode)) {
      return res.status(400).json({
        ok: false,
        message: lang === 'de' ? 'Ungültige Postleitzahl.' : 'Invalid postal code format.',
      })
    }
    if (fullName.length < 2 || !EMAIL_REGEX.test(email) || phone.length < 7 || !gdprConsent) {
      return res.status(400).json({
        ok: false,
        message:
          lang === 'de'
            ? 'Pflichtfelder oder Einwilligung fehlen.'
            : 'Required contact fields or consent missing.',
      })
    }

    const referenceId = `LD-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`

    const routingQueue = resolveRoutingQueue(presetId, offerId, monthlyBillRange)

    const triage = await runAiLeadTriage({
      presetId,
      lang,
      offerId,
      roofType,
      monthlyBillRange,
      propertyOwnership,
      propertyAge,
      projectTimeline,
      routingQueue,
      eircode,
    })

    const isHighValueLead = triage.score === 'HIGH'

    const leadRecord = {
      reference_id: referenceId,
      jurisdiction: region.toUpperCase(),
      routing_queue: routingQueue,
      eircode,
      offer_id: offerId,
      roof_type: roofType,
      monthly_bill_range: monthlyBillRange,
      property_ownership: propertyOwnership,
      property_age: propertyAge,
      project_timeline: projectTimeline,
      full_name: fullName,
      email,
      phone,
      gdpr_consent: gdprConsent,
      marketing_opt_in: marketingOptIn,
      source_page: sourcePage,
      created_at: new Date().toISOString(),
    }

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
      console.info('[DEMO LEAD CAPTURED]', JSON.stringify({ ...leadRecord, triage }))
    }

    const resendApiKey = process.env.RESEND_API_KEY
    const notifyTo = process.env.SALES_NOTIFY_EMAIL
    const fromEmail = process.env.RESEND_FROM_EMAIL

    if (resendApiKey && notifyTo && fromEmail) {
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [notifyTo],
            subject: `[${triage.score} · ${routingQueue}] Lead ${referenceId} — ${eircode}`,
            text: [
              `Preset: ${presetId} (${lang.toUpperCase()})`,
              `AI Triage Score: ${triage.score} (${triage.priorityLabel})`,
              `Lead Tier: ${triage.leadTier} | Scope: ${triage.estimatedDealValue}`,
              `Summary: ${triage.summary}`,
              `Recommended Action: ${triage.recommendedAction}`,
              '',
              `Reference: ${referenceId}`,
              `Queue: ${routingQueue}`,
              `Postal/Code: ${eircode}`,
              `Name: ${fullName}`,
              `Email: ${email}`,
              `Phone: ${phone}`,
              `Category: ${offerId}`,
              `Role/Ownership: ${propertyOwnership}`,
              `Context/Size: ${propertyAge}`,
              `Timeline: ${projectTimeline}`,
              `Budget/Spend: ${monthlyBillRange}`,
              `Marketing Opt-In: ${marketingOptIn}`,
            ].join('\n'),
          }),
        })
        if (!emailRes.ok) {
          const mailErr = await emailRes.text()
          console.warn('[RESEND_EMAIL_FAILED]', emailRes.status, mailErr)
        }
      } catch (mailErr) {
        console.warn('[RESEND_EMAIL_ERROR]', mailErr?.message || mailErr)
      }
    }

    if (isHighValueLead) {
      await sendHighValueSmsAlert({
        referenceId,
        fullName,
        phone,
        eircode,
        offerId,
        triage,
      })
    }

    await dispatchCrmAndChannelWebhooks(leadRecord, triage)

    const successPayload = {
      ok: true,
      referenceId,
      routingQueue,
      triageScore: triage.score,
      leadTier: triage.leadTier,
      estimatedDealValue: triage.estimatedDealValue,
      recommendedAction: triage.recommendedAction,
    }

    if (idempotencyKey) {
      idempotencyCache.set(idempotencyKey, successPayload)
    }

    return res.status(200).json(successPayload)
  } catch (err) {
    console.error('[LEAD_CAPTURE_ERROR]', err)
    await triggerAlertWebhook('POST /api/lead-capture', err.message || 'Unknown error')
    return res.status(500).json({
      ok: false,
      message: 'We could not process your request right now. Please try again.',
    })
  }
}