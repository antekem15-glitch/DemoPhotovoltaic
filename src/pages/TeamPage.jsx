import { Link } from '../lib/router'
import PhotoSlot from '../components/PhotoSlot'
import { SITE_CONFIG, TEAM_MEMBERS } from '../data/siteConfig'

export default function TeamPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <div className="flex flex-col justify-between gap-4 border-b-2 border-slate-200 pb-8 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <span className="inline-block rounded-sm bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#047857]">
            In-House Engineering &amp; Roofing Team
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E293B] sm:text-4xl">
            Meet Your Irish Solar PV &amp; Safe Electric Specialists
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-700">
            Every site audit, roof mounting structure, and AC/DC electrical commissioning is carried out directly by our employed Irish engineering team.
          </p>
        </div>

        {/* Spatially coupled accreditation badges */}
        <div className="flex flex-wrap gap-2 text-xs font-extrabold text-[#1E293B]">
          <span className="rounded-sm border-2 border-[#1E293B] bg-white px-3 py-2">
            {SITE_CONFIG.seaiRegistrationId}
          </span>
          <span className="rounded-sm border-2 border-[#1E293B] bg-white px-3 py-2">
            {SITE_CONFIG.safeElectricId}
          </span>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
        {TEAM_MEMBERS.map((member) => (
          <article
            key={member.name}
            className="flex flex-col justify-between rounded-sm border-2 border-[#1E293B] bg-white p-6"
          >
            <div>
              <PhotoSlot
                src={member.photoUrl}
                alt={`${member.role}, ${member.credential}`}
                label={`[TEAM PORTRAIT 1:1\n${member.name}]`}
                aspect="aspect-square"
              />

              <h2 className="mt-5 text-xl font-extrabold text-[#1E293B]">{member.name}</h2>
              <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-[#047857]">
                {member.role}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">{member.bio}</p>

              <div className="mt-4 border-t border-slate-200 pt-4">
                <span className="block text-xs font-extrabold uppercase text-slate-600">
                  Verified Credentials
                </span>
                <ul className="mt-2 space-y-1.5 text-xs font-semibold text-slate-800">
                  {member.qualifications.map((qual) => (
                    <li key={qual} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 bg-[#047857]" aria-hidden="true" />
                      <span>{qual}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 border-t-2 border-slate-200 pt-4 text-xs text-slate-700 tabular-nums">
              <p>
                <strong className="text-[#1E293B]">Direct: </strong>
                <a href={`tel:${member.directPhone.replace(/[^+\d]/g, '')}`} className="underline">
                  {member.directPhone}
                </a>
              </p>
              <p className="mt-1">
                <strong className="text-[#1E293B]">Email: </strong>
                <a href={`mailto:${member.directEmail}`} className="underline">
                  {member.directEmail}
                </a>
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-12 rounded-sm border-2 border-[#1E293B] bg-white p-6 sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-[#1E293B]">
            Speak Directly With an Engineer About Your Roof &amp; Eircode
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            No commissioned door-to-door sales reps — technical feasibility review {SITE_CONFIG.responseSla}.
          </p>
        </div>
        <Link
          to="/quote"
          className="mt-4 inline-flex min-h-[56px] shrink-0 items-center justify-center rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#9A3412] sm:mt-0"
        >
          Request Engineer Callback →
        </Link>
      </div>
    </div>
  )
}