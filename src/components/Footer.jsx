import { Link } from '../lib/router'
import PhotoSlot from './PhotoSlot'
import { FACILITY_SLOTS, SITE_CONFIG } from '../data/siteConfig'

export default function Footer({ onOpenCookieSettings }) {
  return (
    <footer className="border-t-2 border-[#1E293B] bg-[#1E293B] text-slate-200">
      <div className="mx-auto max-w-6xl px-4 py-14">
        {/* Facility, Fleet & Team Photo Slots */}
        <div className="mb-12 border-b border-slate-700 pb-10">
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Client Photography Slots — Dublin 12 Operations
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {FACILITY_SLOTS.map((slot) => (
              <div key={slot.caption}>
                <PhotoSlot
                  label={slot.label}
                  alt={slot.caption}
                  aspect="aspect-[16/9]"
                  tone="dark"
                />
                <p className="mt-2 text-xs font-semibold text-slate-300">{slot.caption}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Column 1: Company Identity (Irish Companies Act 2014) */}
          <div>
            <p className="text-lg font-extrabold text-white">{SITE_CONFIG.brandName}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Engineering-led Solar PV, hybrid battery storage, and EV charging systems across the Republic of Ireland.
            </p>
            <dl className="mt-4 space-y-1.5 text-xs text-slate-300 tabular-nums">
              <div>
                <dt className="inline font-bold text-white">Registered Name: </dt>
                <dd className="inline">{SITE_CONFIG.legalName}</dd>
              </div>
              <div>
                <dt className="inline font-bold text-white">CRO Number: </dt>
                <dd className="inline">{SITE_CONFIG.croNumber}</dd>
              </div>
              <div>
                <dt className="inline font-bold text-white">Irish VAT: </dt>
                <dd className="inline">{SITE_CONFIG.vatNumber}</dd>
              </div>
              <div>
                <dt className="inline font-bold text-white">Registered Office: </dt>
                <dd className="inline">{SITE_CONFIG.registeredOffice}</dd>
              </div>
            </dl>
          </div>

          {/* Column 2: Technical & Regulatory Accreditations */}
          <div>
            <p className="text-sm font-extrabold uppercase tracking-wider text-white">
              Accreditations &amp; Compliance
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>• {SITE_CONFIG.seaiRegistrationId}</li>
              <li>• {SITE_CONFIG.safeElectricId}</li>
              <li>• ESB Networks NC6 / NC7 Micro-Generation</li>
              <li>• {SITE_CONFIG.insuranceCoverage}</li>
            </ul>
            <div className="mt-4 space-y-1 text-sm">
              <p>
                <span className="font-bold text-white">Telephone: </span>
                <a href={SITE_CONFIG.phoneHref} className="underline hover:text-amber-300">
                  {SITE_CONFIG.phoneDisplay}
                </a>
              </p>
              <p>
                <span className="font-bold text-white">Email: </span>
                <a href={`mailto:${SITE_CONFIG.email}`} className="underline hover:text-amber-300">
                  {SITE_CONFIG.email}
                </a>
              </p>
            </div>
          </div>

          {/* Column 3: Mandatory Irish Legal & Governance Links */}
          <div>
            <p className="text-sm font-extrabold uppercase tracking-wider text-white">
              Company &amp; Governance (Ireland)
            </p>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link to="/team" className="underline hover:text-amber-300">
                  Engineering &amp; Roofing Team
                </Link>
              </li>
              <li>
                <Link to="/legal-notice" className="underline hover:text-amber-300">
                  Legal Notice &amp; Company Information
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="underline hover:text-amber-300">
                  Privacy Policy (EU GDPR &amp; Irish DPA 2018)
                </Link>
              </li>
              <li>
                <Link to="/accessibility" className="underline hover:text-amber-300">
                  Accessibility Statement (WCAG 2.2 AA)
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="cursor-pointer text-left underline hover:text-amber-300"
                >
                  Cookie Preferences &amp; Consent Withdrawal
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-700 pt-6 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.legalName}. Governing Law: Republic of Ireland. Dashed photo slots and sample profiles indicate where client photography and verified company identifiers are inserted prior to live operation.
          </p>
        </div>
      </div>
    </footer>
  )
}