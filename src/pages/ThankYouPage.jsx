import { useState } from 'react'
import { Link, useLocation } from '../lib/router'
import { SITE_CONFIG } from '../data/siteConfig'

const AVAILABILITY_WINDOWS = [
  { id: 'morning', label: 'Morning (08:30 – 12:00)' },
  { id: 'afternoon', label: 'Afternoon (12:00 – 17:00)' },
  { id: 'evening', label: 'Evening (17:00 – 19:30)' },
  { id: 'all-day', label: 'All day (Flexible)' },
]

const MAX_SELECTED_WINDOWS = 2

export default function ThankYouPage() {
  const { state } = useLocation()
  const referenceId = state?.referenceId || 'DEMO-REF-PENDING'
  const eircode = state?.eircode || '[Eircode Submitted]'

  const [selectedWindowIds, setSelectedWindowIds] = useState(['afternoon'])
  const [saved, setSaved] = useState(false)

  const selectedWindows = AVAILABILITY_WINDOWS.filter((w) => selectedWindowIds.includes(w.id))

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
      'PRODID:-//Emerald Grid Solar//Callback Availability//EN',
      'BEGIN:VEVENT',
      `UID:${referenceId}@emeraldgridsolar-demo.ie`,
      `SUMMARY:Solar Callback (${eircode})`,
      `DESCRIPTION:Reference: ${referenceId} | Preferred Availability: ${allLabels}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `solar-callback-${referenceId}.ics`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <section className="rounded-sm border-2 border-[#1E293B] bg-white p-8 shadow-sm">
        <span className="inline-block rounded-sm bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#047857]">
          Enquiry Logged &amp; Routed
        </span>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1E293B]">
          Thank You{state?.fullName ? `, ${state.fullName}` : ''} — Your Eircode Feasibility Check Is Underway
        </h1>

        <p className="mt-3 text-base leading-relaxed text-slate-700">
          Our engineering team has received your solar assessment request for{' '}
          <strong className="tabular-nums">{eircode}</strong> and will reach out{' '}
          {SITE_CONFIG.responseSla}.
        </p>

        <div className="mt-6 rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4 font-mono text-sm tabular-nums">
          <span className="block text-xs font-bold uppercase text-slate-500">Reference ID</span>
          <span className="mt-1 block font-extrabold text-[#1E293B]">{referenceId}</span>
        </div>

        <div className="mt-8 rounded-sm border-2 border-[#1E293B] bg-[#F8FAFC] p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-extrabold text-[#1E293B]">
              When Are You Best Reachable?
            </h2>
            <span className="text-xs font-bold text-slate-600 tabular-nums">
              {selectedWindows.length}/{MAX_SELECTED_WINDOWS} selected
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Select up to two time windows (or All day). Click a selected option again to change it.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {AVAILABILITY_WINDOWS.map((win) => {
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
              {saved ? 'Availability Saved ✓' : 'Save Availability'}
            </button>
            <button
              type="button"
              onClick={downloadCalendarInvite}
              className="min-h-[48px] cursor-pointer rounded-sm border-2 border-[#1E293B] bg-white px-5 py-2.5 text-xs font-extrabold text-[#1E293B] transition hover:bg-slate-100"
            >
              Save to Calendar (.ics)
            </button>
          </div>

          {saved && (
            <p className="mt-3 rounded-sm border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-950">
              Saved: {selectedWindows.map((w) => w.label).join(' · ')}
            </p>
          )}
        </div>

        <div className="mt-8 border-t-2 border-slate-200 pt-6">
          <h2 className="text-lg font-extrabold text-[#1E293B]">
            Optional Preparation Checklist for Your Survey Call
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
            <li>
              • Locate your 11-digit <strong>MPRN</strong> on the top right of a recent electricity bill (required for SEAI &amp; ESB NC6 checks).
            </li>
            <li>
              • Note the approximate year your home or commercial unit was built (relevant for SEAI pre-2021 rules).
            </li>
            <li>
              • Check if your main consumer unit (fuse board) is easily accessible for a quick photo during the site audit.
            </li>
          </ul>
        </div>

        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex min-h-[52px] items-center justify-center rounded-sm border-2 border-[#1E293B] bg-[#1E293B] px-6 py-3 text-sm font-extrabold text-white hover:bg-slate-800"
          >
            ← Return to Overview
          </Link>
        </div>
      </section>
    </div>
  )
}