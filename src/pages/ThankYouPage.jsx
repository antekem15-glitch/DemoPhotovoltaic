import { Link, useLocation } from 'react-router-dom'
import { SITE_CONFIG } from '../data/siteConfig'

export default function ThankYouPage() {
  const { state } = useLocation()
  const referenceId = state?.referenceId || 'DEMO-REF-PENDING'
  const eircode = state?.eircode || '[Eircode Submitted]'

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
          Our engineering team has received your solar assessment request for <strong className="tabular-nums">{eircode}</strong> and will contact you {SITE_CONFIG.responseSla}.
        </p>

        <div className="mt-6 rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4 font-mono text-sm tabular-nums">
          <span className="block text-xs font-bold uppercase text-slate-500">Reference ID</span>
          <span className="mt-1 block font-extrabold text-[#1E293B]">{referenceId}</span>
        </div>

        {/* Post-Conversion Cognitive Dissonance Reduction Checklist */}
        <div className="mt-8 border-t-2 border-slate-200 pt-6">
          <h2 className="text-lg font-extrabold text-[#1E293B]">
            Optional Preparation Checklist for Your Survey Call
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
            <li>• Locate your 11-digit <strong>MPRN</strong> on the top right of a recent electricity bill (required for SEAI &amp; ESB NC6 checks).</li>
            <li>• Note the approximate year your home or commercial unit was built (relevant for SEAI pre-2021 rules).</li>
            <li>• Check if your main consumer unit (fuse board) is easily accessible for a quick photo during the site audit.</li>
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