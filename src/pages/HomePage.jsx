import { useState } from 'react'
import { Link } from '../lib/router'
import LeadForm from '../components/LeadForm'
import SystemEstimator from '../components/SystemEstimator'
import { REFERENCE_PROJECTS, SITE_CONFIG, TEAM_MEMBERS } from '../data/siteConfig'

const TRUST_PILLARS = [
  {
    title: 'SEAI & Safe Electric Certified',
    detail: `Registered solar PV installation workflows (${SITE_CONFIG.seaiRegistrationId}) and RECI-certified AC/DC electrical commissioning (${SITE_CONFIG.safeElectricId}).`,
  },
  {
    title: 'ESB Networks NC6 / NC7 Handling',
    detail: 'Complete technical submission of micro-generation (NC6) and mini-generation (NC7) grid notifications prior to energisation.',
  },
  {
    title: 'Structural & Wind-Load Engineered',
    detail: `Mounting systems specified for Irish coastal and inland wind zones, backed by ${SITE_CONFIG.insuranceCoverage}.`,
  },
]

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Eircode Roof & Shading Assessment',
    body: 'Remote orientation, pitch, and ESB grid phase check using your Eircode before scheduling an engineer visit.',
  },
  {
    step: '02',
    title: 'On-Site Structural & Consumer Unit Audit',
    body: 'Physical rafter/purlin inspection, fuse board capacity verification, and fixed-price written specification.',
  },
  {
    step: '03',
    title: 'Installation, Safe Electric Cert & SEAI Sign-Off',
    body: 'Turnkey roof mounting, hybrid inverter commissioning, RECI certificate issuance, and SEAI grant documentation pack.',
  },
]

export default function HomePage() {
  const [selectedSpec, setSelectedSpec] = useState({
    offerId: 'residential-standard',
    roofType: 'Pitched Slate / Tile',
  })

  const handleSelectProfile = (spec) => {
    setSelectedSpec({ offerId: spec.offerId, roofType: spec.roofType })
    const el = document.getElementById('hero-lead-form')
    el?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div>
      {/* HERO SECTION */}
      <section className="border-b-2 border-[#1E293B] bg-white py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-sm border-2 border-[#1E293B] bg-[#F8FAFC] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1E293B]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#047857]" aria-hidden="true" />
              Ireland Solar PV · Battery · EV Systems
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#1E293B] sm:text-5xl sm:leading-[1.1]">
              Cut Peak Grid Reliance with Engineered Solar PV &amp; Battery Storage in Ireland
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
              Turnkey residential and commercial solar installations delivered by Safe Electric certified electricians—including full ESB Networks grid notification and SEAI grant administration.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4">
                <span className="block text-xs font-bold uppercase text-slate-600">Survey Response</span>
                <span className="mt-1 block text-base font-extrabold text-[#1E293B] tabular-nums">
                  {SITE_CONFIG.responseSla}
                </span>
              </div>
              <div className="rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4">
                <span className="block text-xs font-bold uppercase text-slate-600">Workmanship</span>
                <span className="mt-1 block text-base font-extrabold text-[#1E293B] tabular-nums">
                  {SITE_CONFIG.workmanshipWarranty}
                </span>
              </div>
              <div className="rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4">
                <span className="block text-xs font-bold uppercase text-slate-600">Service Coverage</span>
                <span className="mt-1 block text-base font-extrabold text-[#047857]">
                  26 Counties (ROI)
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/solutions"
                className="inline-flex min-h-[56px] items-center justify-center rounded-sm border-2 border-[#1E293B] bg-white px-6 py-3 text-sm font-extrabold text-[#1E293B] transition hover:bg-slate-100"
              >
                Compare Residential &amp; Commercial Specs
              </Link>
              <Link
                to="/process-grants"
                className="inline-flex min-h-[56px] items-center justify-center px-3 py-3 text-sm font-bold text-[#1E293B] underline hover:text-[#C2410C]"
              >
                How SEAI Grants &amp; ESB NC6 Work →
              </Link>
            </div>
          </div>

          <div id="hero-lead-form" className="lg:col-span-5">
            <LeadForm
              key={`${selectedSpec.offerId}-${selectedSpec.roofType}`}
              initialOfferId={selectedSpec.offerId}
              initialRoofType={selectedSpec.roofType}
            />
          </div>
        </div>
      </section>

      {/* TRUST & COMPLIANCE GRID */}
      <section aria-labelledby="trust-heading" className="py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="trust-heading" className="text-2xl font-extrabold tracking-tight text-[#1E293B] sm:text-3xl">
            Built to Irish Electrical &amp; Structural Standards
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-700 sm:text-base">
            Every system is designed around Irish building regulations, I.S. 10101 wiring rules, and ESB Networks export limits.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TRUST_PILLARS.map((item) => (
              <article
                key={item.title}
                className="rounded-sm border-2 border-[#1E293B] bg-white p-6"
              >
                <div className="mb-3 h-2 w-12 bg-[#047857]" aria-hidden="true" />
                <h3 className="text-lg font-extrabold text-[#1E293B]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE SYSTEM ESTIMATOR */}
      <section className="border-y-2 border-slate-200 bg-slate-100 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SystemEstimator onSelectProfile={handleSelectProfile} />
        </div>
      </section>

      {/* RECENT IRISH INSTALLATIONS (Archetyp C Regional Reference Proof) */}
      <section aria-labelledby="projects-heading" className="border-b-2 border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <span className="inline-block rounded-sm bg-emerald-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#047857]">
                Regional Track Record (Sample Builds)
              </span>
              <h2 id="projects-heading" className="mt-2 text-2xl font-extrabold tracking-tight text-[#1E293B] sm:text-3xl">
                Recent Irish Rooftop &amp; Grid Commissioning Profiles
              </h2>
            </div>
            <p className="text-xs text-slate-600">
              Replace with client-approved site photography (.webp, fixed aspect ratio) prior to live launch.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {REFERENCE_PROJECTS.map((project) => (
              <article
                key={project.location}
                className="flex flex-col justify-between rounded-sm border-2 border-[#1E293B] bg-[#F8FAFC] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#047857]">
                    <span>{project.location}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-600">{project.category}</p>
                  <h3 className="mt-3 text-base font-extrabold text-[#1E293B] tabular-nums">
                    {project.spec}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{project.summary}</p>
                </div>
                <div className="mt-5 border-t border-slate-300 pt-3 text-xs font-bold text-[#1E293B]">
                  {project.gridStatus}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* IN-HOUSE IRISH ENGINEERING TEAM + SPATIALLY COUPLED TRUST BADGES */}
      <section aria-labelledby="team-heading" className="border-b-2 border-slate-200 bg-[#F8FAFC] py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="inline-block rounded-sm bg-emerald-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#047857]">
                In-House Engineering &amp; Roofing Crew
              </span>
              <h2 id="team-heading" className="mt-2 text-2xl font-extrabold tracking-tight text-[#1E293B] sm:text-3xl">
                Accountable Irish Engineers — Zero Unvetted Subcontractors
              </h2>
            </div>

            {/* Trust Badges spatially coupled directly next to Team Cards */}
            <div className="flex flex-wrap gap-2 text-xs font-extrabold text-[#1E293B]">
              <span className="rounded-sm border-2 border-[#1E293B] bg-white px-3 py-1.5">
                {SITE_CONFIG.seaiRegistrationId}
              </span>
              <span className="rounded-sm border-2 border-[#1E293B] bg-white px-3 py-1.5">
                {SITE_CONFIG.safeElectricId}
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TEAM_MEMBERS.map((member) => (
              <article
                key={member.name}
                className="rounded-sm border-2 border-[#1E293B] bg-white p-6"
              >
                <div className="flex items-center gap-4">
                  <div
                    aria-hidden="true"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-sm border-2 border-[#1E293B] bg-[#1E293B] font-mono text-base font-extrabold text-white"
                  >
                    {member.initials}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#1E293B]">{member.name}</h3>
                    <p className="text-xs font-bold text-[#047857]">{member.role}</p>
                  </div>
                </div>
                <p className="mt-3 rounded-sm border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-slate-800">
                  {member.credential}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">{member.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3-STEP INSTALLATION WORKFLOW */}
      <section aria-labelledby="workflow-heading" className="py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="workflow-heading" className="text-2xl font-extrabold tracking-tight text-[#1E293B] sm:text-3xl">
            From Eircode Check to Live Grid Export in 3 Steps
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROCESS_STEPS.map((item) => (
              <div key={item.step} className="rounded-sm border-2 border-[#1E293B] bg-white p-6">
                <span className="inline-block rounded-sm bg-[#1E293B] px-3 py-1 font-mono text-sm font-bold text-white tabular-nums">
                  STEP {item.step}
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-[#1E293B]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}