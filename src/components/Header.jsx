import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { SITE_CONFIG } from '../data/siteConfig'

const NAV_ITEMS = [
  { to: '/', label: 'Overview' },
  { to: '/solutions', label: 'Residential & Commercial' },
  { to: '/process-grants', label: 'SEAI Grants & ESB Process' },
  { to: '/legal-notice', label: 'Accreditations & Legal' },
]

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#1E293B] bg-white">
      {/* Skip-to-Content Link for WCAG 2.1 AA */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-sm focus:bg-[#C2410C] focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Demo & Compliance Top Strip */}
      <div className="bg-[#1E293B] px-4 py-2 text-xs text-slate-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-amber-300">
            DEMO TEMPLATE — Replace all [PLACEHOLDER] fields before live deployment in Ireland
          </span>
          <div className="flex items-center gap-4 tabular-nums">
            <span>{SITE_CONFIG.seaiRegistrationId}</span>
            <span className="hidden sm:inline">|</span>
            <a href={SITE_CONFIG.phoneHref} className="font-semibold text-white underline hover:text-amber-300">
              {SITE_CONFIG.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation (5 items total incl. primary CTA — Miller's Law) */}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link to="/" className="flex items-center gap-3 text-left">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border-2 border-[#1E293B] bg-[#059669] text-white"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-current stroke-2">
              <rect x="3" y="4" width="18" height="12" rx="1" />
              <path d="M3 10h18M9 4v12M15 4v12M8 20h8M12 16v4" />
            </svg>
          </span>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-[#1E293B]">
              {SITE_CONFIG.brandName}
            </span>
            <span className="block text-xs font-medium text-slate-600">
              Solar PV · Battery Storage · EV Infrastructure
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-6 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `py-2 text-sm font-bold transition ${
                  isActive
                    ? 'border-b-2 border-[#EA580C] text-[#1E293B]'
                    : 'text-slate-700 hover:text-[#1E293B]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <Link
            to="/quote"
            className="inline-flex min-h-[52px] items-center justify-center rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#9A3412]"
          >
            Check Eircode &amp; Quote
          </Link>
        </nav>

        {/* Mobile Menu Button (Fitts's Law >= 52px) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          className="inline-flex min-h-[52px] min-w-[52px] cursor-pointer items-center justify-center rounded-sm border-2 border-[#1E293B] bg-white px-3 text-sm font-bold text-[#1E293B] lg:hidden"
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile Navigation"
          className="border-t-2 border-[#1E293B] bg-white px-4 py-4 lg:hidden"
        >
          <ul className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-sm border-2 px-4 py-3 text-sm font-bold ${
                      isActive
                        ? 'border-[#1E293B] bg-slate-100 text-[#1E293B]'
                        : 'border-transparent text-slate-700 hover:border-slate-300'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li className="pt-2">
              <Link
                to="/quote"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[56px] w-full items-center justify-center rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-5 py-3 text-base font-extrabold text-white"
              >
                Check Eircode &amp; Request Quote
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}