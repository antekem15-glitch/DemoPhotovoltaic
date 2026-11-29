import LeadForm from '../components/LeadForm'
import { SITE_CONFIG } from '../data/siteConfig'

export default function QuotePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="inline-block rounded-sm bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#059669]">
            Direct Engineering Desk
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E293B]">
            Request a Fixed-Price Solar PV Survey
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            Enter your Irish Eircode to initiate a remote roof orientation check. An engineer will review your shading profile and reply {SITE_CONFIG.responseSla}.
          </p>

          <div className="mt-6 space-y-4 rounded-sm border-2 border-[#1E293B] bg-white p-5 text-sm">
            <h2 className="font-extrabold text-[#1E293B]">What Happens After You Submit:</h2>
            <ol className="list-decimal space-y-2 pl-5 text-slate-700">
              <li>Automated Eircode &amp; ESB grid-phase pre-check.</li>
              <li>Telephone review of your daytime vs. night electricity usage.</li>
              <li>On-site structural &amp; fuse-board inspection at your convenience.</li>
              <li>Written itemised quote with SEAI grant &amp; hardware breakdown.</li>
            </ol>
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadForm />
        </div>
      </div>
    </div>
  )
}