import { Link } from 'react-router-dom'

const PACKAGES = [
  {
    name: 'Residential Solar PV + Hybrid Battery',
    audience: 'Detached & Semi-Detached Homes',
    priceNote: '[PLACEHOLDER: From €X,XXX after eligible SEAI Grant — subject to site survey]',
    specs: [
      'Monocrystalline N-Type TopCon Modules ([PLACEHOLDER: e.g. 440W–455W])',
      'Hybrid String Inverter with Automatic Backup Option',
      'LiFePO4 Modular Battery Storage ([PLACEHOLDER: 5 kWh – 15 kWh])',
      'Hot Water Diverter (Eddi / Immersun compatible)',
      'ESB Networks NC6 Application & Safe Electric Cert Included',
    ],
  },
  {
    name: 'Home Solar + EV Smart Charging Bundle',
    audience: 'EV Owners & Heat Pump Homes',
    priceNote: '[PLACEHOLDER: From €X,XXX after eligible SEAI Grants — subject to site survey]',
    specs: [
      'High-Output Dual-Orientation Roof Array (East/West or South)',
      '7.4 kW Solar-Surplus Smart EV Charger (Tethered or Untethered)',
      'Load-Management CT Clamp for Main ESB Cut-Out Protection',
      'App-Based Tariff Scheduling for Night-Rate EV Charging',
      'Full SEAI Solar & EV Charger Grant Documentation Pack',
    ],
  },
  {
    name: 'Commercial & Agricultural 3-Phase PV',
    audience: 'Warehouses, Retail, Offices & Dairy Farms',
    priceNote: '[PLACEHOLDER: Custom Commercial Proposal — subject to ESB NC7 & load profile]',
    specs: [
      'Three-Phase Commercial String Inverters with String-Level Monitoring',
      'Non-Penetrative Standing Seam or Heavy-Duty Purlin Racking',
      'G99 / EN 50549 Grid Protection Relay & Export Limitation Control',
      'SEAI Non-Domestic Microgen Grant (NDMG) Technical Support',
      'Scheduled Annual O&M Thermal Drone & IV-Curve Inspection Option',
    ],
  },
]

export default function SolutionsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <div className="max-w-3xl">
        <span className="inline-block rounded-sm bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#059669]">
          Hardware &amp; Engineering Scope
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E293B] sm:text-4xl">
          Residential &amp; Commercial Solar PV Systems
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-700">
          Transparent component specifications designed for Irish weather exposure, single-phase and three-phase ESB Networks connections, and long-term serviceability.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {PACKAGES.map((pkg) => (
          <section
            key={pkg.name}
            className="flex flex-col justify-between rounded-sm border-2 border-[#1E293B] bg-white p-6"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#059669]">
                {pkg.audience}
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-[#1E293B]">{pkg.name}</h2>
              <p className="mt-3 rounded-sm border border-slate-200 bg-[#F8FAFC] p-3 text-xs font-bold text-slate-800 tabular-nums">
                {pkg.priceNote}
              </p>

              <ul className="mt-5 space-y-3 text-sm text-slate-700">
                {pkg.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2.5">
                    <span className="mt-1 h-2 w-2 shrink-0 bg-[#059669]" aria-hidden="true" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-4">
              <Link
                to="/quote"
                className="flex min-h-[56px] w-full items-center justify-center rounded-sm border-2 border-[#1E293B] bg-[#EA580C] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#C2410C]"
              >
                Request Site Survey for This System
              </Link>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}