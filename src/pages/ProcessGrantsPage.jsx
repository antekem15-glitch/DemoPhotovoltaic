import { Link } from '../lib/router'

export default function ProcessGrantsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <span className="inline-block rounded-sm bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#047857]">
        Regulatory &amp; Grant Compliance (Ireland)
      </span>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E293B] sm:text-4xl">
        SEAI Grants &amp; ESB Networks Grid Connection Process
      </h1>
      <p className="mt-3 text-base leading-relaxed text-slate-700">
        Grant approvals and grid notifications must follow strict chronological rules in Ireland. Starting installation work before SEAI grant offer approval invalidates residential grant eligibility.
      </p>

      <div className="mt-10 space-y-6">
        <section className="rounded-sm border-2 border-[#1E293B] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#1E293B]">
            1. SEAI Solar Electricity Grant Administration
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            We submit your 11-digit MPRN application to the SEAI portal and await formal Grant Offer approval before scheduling roof works. Following Safe Electric commissioning, we coordinate your independent post-works BER assessment and upload the signed Declaration of Works for direct grant drawdown.
          </p>
        </section>

        <section className="rounded-sm border-2 border-[#1E293B] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#1E293B]">
            2. ESB Networks NC6 &amp; NC7 Micro-Generation Notifications
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            For inverter capacities up to 6 kVA single-phase (or 11 kVA three-phase), an NC6 form must be submitted to ESB Networks at least 20 working days prior to commissioning. Systems above these thresholds require formal NC7 prior approval before installation.
          </p>
        </section>

        <section className="rounded-sm border-2 border-[#1E293B] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#1E293B]">
            3. Clean Export Guarantee (CEG) &amp; Smart Meter Readiness
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Once ESB Networks processes the NC6/NC7 completion notice and confirms smart meter configuration, your electricity supplier establishes export metering for surplus electricity exported to the national grid.
          </p>
        </section>
      </div>

      <div className="mt-10">
        <Link
          to="/quote"
          className="inline-flex min-h-[56px] items-center justify-center rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-8 py-3.5 text-base font-extrabold text-white hover:bg-[#9A3412]"
        >
          Start Your Eircode &amp; MPRN Eligibility Check →
        </Link>
      </div>
    </div>
  )
}