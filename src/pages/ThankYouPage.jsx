import { useState } from 'react'
import { Link, useLocation } from '../lib/router'
import { SITE_CONFIG } from '../data/siteConfig'

const SURVEY_SLOTS = [
  { id: 'tomorrow-0930', label: 'Tomorrow · 09:30 – 10:30 (Morning Call)' },
  { id: 'tomorrow-1400', label: 'Tomorrow · 14:00 – 15:00 (Afternoon Call)' },
  { id: 'thu-1030', label: 'Thursday · 10:30 – 11:30 (Engineering Review)' },
  { id: 'fri-1300', label: 'Friday · 13:00 – 14:00 (Site & Grid Slot)' },
]

export default function ThankYouPage() {
  const { state } = useLocation()
  const referenceId = state?.referenceId || 'DEMO-REF-PENDING'
  const eircode = state?.eircode || '[Eircode Submitted]'

  const [selectedSlotId, setSelectedSlotId] = useState(SURVEY_SLOTS[0].id)
  const [slotConfirmed, setSlotConfirmed] = useState(false)
  const [reminderEnabled, setReminderEnabled] = useState(true)

  const activeSlot = SURVEY_SLOTS.find((s) => s.id === selectedSlotId) || SURVEY_SLOTS[0]

  const downloadCalendarInvite = () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Emerald Grid Solar//Survey Booking//EN',
      'BEGIN:VEVENT',
      `UID:${referenceId}@emeraldgridsolar-demo.ie`,
      `SUMMARY:Solar Feasibility & Survey Call (${eircode})`,
      `DESCRIPTION:Reference: ${referenceId} | Slot: ${activeSlot.label}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `solar-survey-${referenceId}.ics`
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
          <strong className="tabular-nums">{eircode}</strong> and will contact you{' '}
          {SITE_CONFIG.responseSla}.
        </p>

        <div className="mt-6 rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4 font-mono text-sm tabular-nums">
          <span className="block text-xs font-bold uppercase text-slate-500">Reference ID</span>
          <span className="mt-1 block font-extrabold text-[#1E293B]">{referenceId}</span>
        </div>

        <div className="mt-8 rounded-sm border-2 border-[#1E293B] bg-[#F8FAFC] p-6">
          <h2 className="text-lg font-extrabold text-[#1E293B]">
            Priority Survey Slot &amp; No-Show Reminder Setup
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Lock in a preferred engineering call window and automated reminder cadence to keep your slot on schedule.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SURVEY_SLOTS.map((slot) => {
              const isSelected = slot.id === selectedSlotId
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => {
                    setSelectedSlotId(slot.id)
                    setSlotConfirmed(false)
                  }}
                  className={`min-h-[48px] cursor-pointer rounded-sm border-2 px-3.5 py-2.5 text-left text-xs font-bold transition ${
                    isSelected
                      ? 'border-[#1E293B] bg-[#1E293B] text-white'
                      : 'border-slate-300 bg-white text-[#1E293B] hover:border-[#1E293B]'
                  }`}
                >
                  {slot.label}
                </button>
              )
            })}
          </div>

          <label className="mt-4 flex cursor-pointer items-center gap-3 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={reminderEnabled}
              onChange={(e) => setReminderEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#059669]"
            />
            <span>
              Send automated 24h &amp; 2h pre-call confirmation reminder (reduces missed survey appointments)
            </span>
          </label>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setSlotConfirmed(true)}
              className="min-h-[48px] cursor-pointer rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#9A3412]"
            >
              {slotConfirmed ? 'Slot Reserved ✓' : 'Confirm Preferred Slot'}
            </button>
            <button
              type="button"
              onClick={downloadCalendarInvite}
              className="min-h-[48px] cursor-pointer rounded-sm border-2 border-[#1E293B] bg-white px-5 py-2.5 text-xs font-extrabold text-[#1E293B] transition hover:bg-slate-100"
            >
              Download Calendar (.ics)
            </button>
          </div>

          {slotConfirmed && (
            <p className="mt-3 rounded-sm border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-950">
              Reserved: {activeSlot.label} · Reminders:{' '}
              {reminderEnabled ? 'Active (24h & 2h before call)' : 'Manual only'}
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