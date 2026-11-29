import { SITE_CONFIG } from '../data/siteConfig'

export default function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-[#1E293B]">
        Accessibility Statement (Ireland / EU 2026)
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Prepared in alignment with WCAG 2.1 Level AA and Irish European Accessibility Act Regulations (S.I. No. 636/2023).
      </p>

      <div className="mt-8 space-y-5 rounded-sm border-2 border-[#1E293B] bg-white p-6 text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="text-lg font-extrabold text-[#1E293B]">Conformance Status</h2>
          <p className="mt-1">
            {SITE_CONFIG.brandName} is engineered to conform to <strong>WCAG 2.1 Level AA</strong>, including semantic HTML5 landmarks, skip-to-content navigation, high-contrast colour tokens, visible keyboard focus indicators, and minimum 52px interactive touch targets.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-[#1E293B]">Feedback &amp; Alternative Formats</h2>
          <p className="mt-1">
            If you encounter any accessibility barrier or require technical specifications or SEAI grant guidance in an alternative format, contact us at{' '}
            <a href={`mailto:${SITE_CONFIG.email}`} className="font-bold underline">
              {SITE_CONFIG.email}
            </a>{' '}
            or call {SITE_CONFIG.phoneDisplay}.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-[#1E293B]">Enforcement Procedure in Ireland</h2>
          <p className="mt-1">
            If you are not satisfied with our response to an accessibility complaint in Ireland, you may contact the Competition and Consumer Protection Commission (CCPC) or the National Disability Authority (NDA) / Office of the Ombudsman as applicable.
          </p>
        </section>
      </div>
    </div>
  )
}