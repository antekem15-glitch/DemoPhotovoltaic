import { SITE_CONFIG } from '../data/siteConfig'

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-[#1E293B]">
        Privacy Policy (EU GDPR &amp; Irish Data Protection Act 2018)
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Last updated: 2026 · Controller: {SITE_CONFIG.legalName}
      </p>

      <div className="mt-8 space-y-6 rounded-sm border-2 border-[#1E293B] bg-white p-6 text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="text-lg font-extrabold text-[#1E293B]">1. Data Controller &amp; Contact</h2>
          <p className="mt-1">
            The controller responsible for personal data processed via this website is {SITE_CONFIG.legalName}, {SITE_CONFIG.registeredOffice}. Privacy enquiries and deletion requests: <a href={`mailto:${SITE_CONFIG.dpoEmail}`} className="font-bold underline">{SITE_CONFIG.dpoEmail}</a>.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-[#1E293B]">2. Purposes &amp; Legal Bases (Art. 6 EU GDPR)</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li><strong>Solar Feasibility &amp; Quote Requests:</strong> Processed under Art. 6(1)(b) GDPR (steps prior to entering into a contract) and Art. 6(1)(a) GDPR (explicit consent).</li>
            <li><strong>Endpoint Security, Rate-Limiting &amp; Audit Logs:</strong> Processed under Art. 6(1)(f) GDPR (legitimate interest in preventing automated abuse and ensuring system integrity).</li>
            <li><strong>Analytics &amp; Campaign Attribution:</strong> Activated strictly after prior opt-in consent under Art. 6(1)(a) GDPR and Regulation 5 of the Irish ePrivacy Regulations (S.I. No. 336/2011).</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-[#1E293B]">3. Processors, Hosting &amp; International Transfers (Art. 28 &amp; Chapter V GDPR)</h2>
          <p className="mt-1">
            We use vetted infrastructure providers under Data Processing Agreements (Art. 28 GDPR), including Vercel Inc. (edge hosting), Supabase Inc. (EU-West Frankfurt database region), and Resend (transactional email notifications). Where data is transferred outside the EEA, transfers rely on the EU-US Data Privacy Framework or EU Standard Contractual Clauses (SCCs).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-[#1E293B]">4. Retention Periods &amp; Staff Image Governance</h2>
          <p className="mt-1">
            Quote enquiries that do not result in a contract are retained for 12 months and then erased. Contract, SEAI grant, and Safe Electric certification records are retained for 7 years in compliance with Irish tax and statutory electrical safety obligations. Staff portraits published on this website are reviewed quarterly against active employment records and removed upon withdrawal of consent or departure.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-[#1E293B]">5. Your Rights &amp; Supervisory Authority (DPC Ireland)</h2>
          <p className="mt-1">
            Under Articles 15–21 EU GDPR, you have the right to access, rectify, erase (Art. 17), restrict, or port your data, and to withdraw consent at any time without affecting prior lawful processing. You also have the right to lodge a complaint with the Irish supervisory authority:
          </p>
          <p className="mt-2 rounded-sm bg-slate-100 p-3 font-medium text-[#1E293B]">
            Data Protection Commission (DPC), 21 Fitzwilliam Square South, Dublin 2, D02 RD28, Ireland · www.dataprotection.ie
          </p>
        </section>
      </div>
    </div>
  )
}