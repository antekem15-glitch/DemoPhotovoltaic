import { SITE_CONFIG } from '../data/siteConfig'

export default function LegalNoticePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-[#1E293B]">
        Legal Notice &amp; Company Information (Ireland)
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Disclosures provided in accordance with the Companies Act 2014 (Ireland) and the European Communities (Directive 2000/31/EC) Regulations 2003 (S.I. No. 68/2003).
      </p>

      <div className="mt-8 rounded-sm border-2 border-[#1E293B] bg-white p-6">
        <dl className="divide-y divide-slate-200 text-sm">
          <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold text-[#1E293B]">Registered Company Name</dt>
            <dd className="mt-1 text-slate-700 sm:col-span-2 sm:mt-0">{SITE_CONFIG.legalName}</dd>
          </div>
          <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold text-[#1E293B]">Trading Name</dt>
            <dd className="mt-1 text-slate-700 sm:col-span-2 sm:mt-0">{SITE_CONFIG.tradingAs}</dd>
          </div>
          <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold text-[#1E293B]">Companies Registration Office (CRO)</dt>
            <dd className="mt-1 text-slate-700 tabular-nums sm:col-span-2 sm:mt-0">{SITE_CONFIG.croNumber}</dd>
          </div>
          <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold text-[#1E293B]">Registered Office Address</dt>
            <dd className="mt-1 text-slate-700 sm:col-span-2 sm:mt-0">{SITE_CONFIG.registeredOffice}</dd>
          </div>
          <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold text-[#1E293B]">Directors</dt>
            <dd className="mt-1 text-slate-700 sm:col-span-2 sm:mt-0">{SITE_CONFIG.directors}</dd>
          </div>
          <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold text-[#1E293B]">Irish VAT Registration</dt>
            <dd className="mt-1 text-slate-700 tabular-nums sm:col-span-2 sm:mt-0">{SITE_CONFIG.vatNumber}</dd>
          </div>
          <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold text-[#1E293B]">Contact Telephone &amp; Email</dt>
            <dd className="mt-1 text-slate-700 sm:col-span-2 sm:mt-0">
              {SITE_CONFIG.phoneDisplay} ·{' '}
              <a href={`mailto:${SITE_CONFIG.email}`} className="font-semibold underline">
                {SITE_CONFIG.email}
              </a>
            </dd>
          </div>
          <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold text-[#1E293B]">Trade &amp; Regulatory Registrations</dt>
            <dd className="mt-1 text-slate-700 sm:col-span-2 sm:mt-0">
              {SITE_CONFIG.seaiRegistrationId} · {SITE_CONFIG.safeElectricId}
            </dd>
          </div>
          <div className="py-3.5 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="font-bold text-[#1E293B]">Governing Law &amp; Jurisdiction</dt>
            <dd className="mt-1 text-slate-700 sm:col-span-2 sm:mt-0">
              Laws of Ireland; exclusive jurisdiction of the Courts of Ireland. Consumer statutory rights under the Consumer Rights Act 2022 (Ireland) remain unaffected.
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}