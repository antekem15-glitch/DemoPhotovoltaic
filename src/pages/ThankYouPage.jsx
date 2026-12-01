import { useState } from 'react'
import { Link, useLocation } from '../lib/router'
import { ACTIVE_LANG, ACTIVE_PRESET_ID, getPresetConfig } from '../config/presets'

const AVAILABILITY_WINDOWS = {
  de: [
    { id: 'morning', label: 'Vormittags (08:30 – 12:00)' },
    { id: 'afternoon', label: 'Nachmittags (12:00 – 17:00)' },
    { id: 'evening', label: 'Abends (17:00 – 19:30)' },
    { id: 'all-day', label: 'Ganztags (Flexibel)' },
  ],
  en: [
    { id: 'morning', label: 'Morning (08:30 – 12:00)' },
    { id: 'afternoon', label: 'Afternoon (12:00 – 17:00)' },
    { id: 'evening', label: 'Evening (17:00 – 19:30)' },
    { id: 'all-day', label: 'All day (Flexible)' },
  ],
}

const MAX_SELECTED_WINDOWS = 2

export default function ThankYouPage() {
  const { state } = useLocation()
  const config = getPresetConfig(
    state?.presetId || ACTIVE_PRESET_ID,
    state?.lang || ACTIVE_LANG
  )
  const { thankYou } = config
  const windowsList = AVAILABILITY_WINDOWS[config.lang] || AVAILABILITY_WINDOWS.de

  const referenceId = state?.referenceId || 'REF-PENDING'
  const postalCode = state?.eircode || (config.lang === 'de' ? '[PLZ angegeben]' : '[Location Submitted]')

  const [selectedWindowIds, setSelectedWindowIds] = useState(['afternoon'])
  const [saved, setSaved] = useState(false)

  const selectedWindows = windowsList.filter((w) => selectedWindowIds.includes(w.id))

  const toggleWindow = (windowId) => {
    setSaved(false)

    setSelectedWindowIds((prev) => {
      if (windowId === 'all-day') {
        return prev.includes('all-day') ? ['morning'] : ['all-day']
      }

      const withoutAllDay = prev.filter((id) => id !== 'all-day')

      if (withoutAllDay.includes(windowId)) {
        if (withoutAllDay.length === 1) return withoutAllDay
        return withoutAllDay.filter((id) => id !== windowId)
      }

      if (withoutAllDay.length >= MAX_SELECTED_WINDOWS) {
        return [...withoutAllDay.slice(1), windowId]
      }

      return [...withoutAllDay, windowId]
    })
  }

  const downloadCalendarInvite = () => {
    const allLabels = selectedWindows.map((w) => w.label).join(' · ')
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Lead Funnel//Callback Availability//EN',
      'BEGIN:VEVENT',
      `UID:${referenceId}@callback-funnel`,
      `SUMMARY:Callback Window (${postalCode})`,
      `DESCRIPTION:Reference: ${referenceId} | Availability: ${allLabels}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `callback-${referenceId}.ics`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const formattedTitle = thankYou.title.replace(
    '{name}',
    state?.fullName ? `, ${state.fullName}` : ''
  )
  const formattedLead = thankYou.lead.replace('{postal}', postalCode)
  const formattedSaved = thankYou.savedBanner.replace(
    '{windows}',
    selectedWindows.map((w) => w.label).join(' · ')
  )

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <section className="rounded-sm border-2 border-[#1E293B] bg-white p-8 shadow-sm">
        <span className="inline-block rounded-sm bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#047857]">
          {thankYou.badge}
        </span>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1E293B]">
          {formattedTitle}
        </h1>

        <p className="mt-3 text-base leading-relaxed text-slate-700">{formattedLead}</p>

        <div className="mt-6 rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4 font-mono text-sm tabular-nums">
          <span className="block text-xs font-bold uppercase text-slate-500">
            {thankYou.refLabel}
          </span>
          <span className="mt-1 block font-extrabold text-[#1E293B]">{referenceId}</span>
        </div>

        <div className="mt-8 rounded-sm border-2 border-[#1E293B] bg-[#F8FAFC] p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-extrabold text-[#1E293B]">{thankYou.reachTitle}</h2>
            <span className="text-xs font-bold text-slate-600 tabular-nums">
              {selectedWindows.length}/{MAX_SELECTED_WINDOWS}{' '}
              {config.lang === 'de' ? 'gewählt' : 'selected'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">{thankYou.reachSubtitle}</p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {windowsList.map((win) => {
              const isSelected = selectedWindowIds.includes(win.id)
              return (
                <button
                  key={win.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleWindow(win.id)}
                  className={`min-h-[48px] cursor-pointer rounded-sm border-2 px-3.5 py-2.5 text-left text-xs font-bold transition ${
                    isSelected
                      ? 'border-[#1E293B] bg-[#1E293B] text-white'
                      : 'border-slate-300 bg-white text-[#1E293B] hover:border-[#1E293B]'
                  }`}
                >
                  {win.label}
                </button>
              )
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setSaved(true)}
              className="min-h-[48px] cursor-pointer rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#9A3412]"
            >
              {saved ? thankYou.savedBtn : thankYou.saveBtn}
            </button>
            <button
              type="button"
              onClick={downloadCalendarInvite}
              className="min-h-[48px] cursor-pointer rounded-sm border-2 border-[#1E293B] bg-white px-5 py-2.5 text-xs font-extrabold text-[#1E293B] transition hover:bg-slate-100"
            >
              {thankYou.icsBtn}
            </button>
          </div>

          {saved && (
            <p className="mt-3 rounded-sm border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-950">
              {formattedSaved}
            </p>
          )}
        </div>

        <div className="mt-8 border-t-2 border-slate-200 pt-6">
          <h2 className="text-lg font-extrabold text-[#1E293B]">{thankYou.checklistTitle}</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
            {thankYou.checklist.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>

        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex min-h-[52px] items-center justify-center rounded-sm border-2 border-[#1E293B] bg-[#1E293B] px-6 py-3 text-sm font-extrabold text-white hover:bg-slate-800"
          >
            {thankYou.backHome}
          </Link>
        </div>
      </section>
    </div>
  )
}