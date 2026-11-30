import { useState } from 'react'
import { trackEvent } from '../lib/consentManager'

const PROPERTY_PROFILES = [
  {
    id: 'residential-standard',
    label: 'Semi-Detached / Detached Home',
    systemSizeKwp: '4.4 – 6.16 kWp',
    panelCount: '10 – 14 × 440W N-Type Panels',
    batteryOption: '5.0 kWh LFP Hybrid Battery',
    gridApplication: 'ESB Networks NC6 (Single-Phase <= 6 kVA)',
    grantNote: 'Eligible for up to €2,100 SEAI Solar Electricity Grant (pre-2021 homes)',
  },
  {
    id: 'residential-ev-hp',
    label: 'Large Home + EV / Heat Pump',
    systemSizeKwp: '7.04 – 9.68 kWp',
    panelCount: '16 – 22 × 440W All-Black Panels',
    batteryOption: '10.0 kWh LFP Battery + 7.4 kW Smart EV',
    gridApplication: 'ESB Networks NC6 / NC7 Notification',
    grantNote: 'Eligible for SEAI Solar PV Grant + €300 Home Charger Grant',
  },
  {
    id: 'commercial-agri',
    label: 'Commercial Warehouse / Agri Building',
    systemSizeKwp: '25 – 150 kWp',
    panelCount: '56 – 340 × 440W Tier-1 Modules',
    batteryOption: '30 – 100 kWh 3-Phase Commercial LFP',
    gridApplication: 'ESB Networks NC7 (Three-Phase > 11 kVA)',
    grantNote: 'Eligible for SEAI Non-Domestic Microgen Grant (NDMG) & 100% ACA write-off',
  },
]

export default function SystemEstimator({ onSelectProfile }) {
  const [selectedId, setSelectedId] = useState(PROPERTY_PROFILES[0].id)
  const [roofType, setRoofType] = useState('Pitched Slate / Tile')

  const activeProfile =
    PROPERTY_PROFILES.find((item) => item.id === selectedId) || PROPERTY_PROFILES[0]

  const handleProfileChange = (id) => {
    setSelectedId(id)
    trackEvent('funnel_step_complete', {
      step_name: 'system_estimator_profile',
      offer_id: id,
    })
  }

  return (
    <section
      aria-labelledby="estimator-heading"
      className="rounded-sm border-2 border-[#1E293B] bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b-2 border-slate-200 pb-5 md:flex-row md:items-end">
        <div>
          <span className="inline-block rounded-sm bg-emerald-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#047857]">
            Pre-Survey Technical Sizing
          </span>
          <h2 id="estimator-heading" className="mt-2 text-2xl font-extrabold tracking-tight text-[#1E293B]">
            Configure Your Property Profile
          </h2>
        </div>
        <p className="text-xs font-medium text-slate-600">
          Indicative hardware sizing subject to on-site structural, rafter, and shading inspection.
        </p>
      </div>

      {/* Step 1: Property Type Buttons */}
      <div className="mt-6">
        <span className="block text-sm font-bold text-[#1E293B]">1. Select Property Category</span>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
          {PROPERTY_PROFILES.map((profile) => {
            const isSelected = profile.id === selectedId
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => handleProfileChange(profile.id)}
                aria-pressed={isSelected}
                className={`min-h-[56px] cursor-pointer rounded-sm border-2 p-4 text-left text-sm font-bold transition ${
                  isSelected
                    ? 'border-[#1E293B] bg-[#1E293B] text-white'
                    : 'border-slate-300 bg-[#F8FAFC] text-[#1E293B] hover:border-[#1E293B]'
                }`}
              >
                {profile.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Step 2: Roof Structure */}
      <div className="mt-6">
        <label htmlFor="roof-type-select" className="block text-sm font-bold text-[#1E293B]">
          2. Primary Roof Construction
        </label>
        <select
          id="roof-type-select"
          value={roofType}
          onChange={(e) => setRoofType(e.target.value)}
          className="mt-2 min-h-[52px] w-full max-w-md rounded-sm border-2 border-[#1E293B] bg-white px-4 text-sm font-semibold text-[#1E293B]"
        >
          <option value="Pitched Slate / Tile">Pitched Slate / Concrete Tile (Hook Mounting)</option>
          <option value="Standing Seam / Cladded Metal">Standing Seam / Cladded Metal (Non-Penetrative Clamp)</option>
          <option value="Flat Roof (EPDM / Membrane)">Flat Roof (Ballasted East-West Frame)</option>
          <option value="Ground Mount / Agricultural Shed">Ground Mount / Agricultural Shed</option>
        </select>
      </div>

      {/* Technical Output Grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 border-t-2 border-slate-200 pt-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4">
          <span className="text-xs font-bold uppercase text-slate-600">Typical Array Size</span>
          <p className="mt-1 text-base font-extrabold text-[#1E293B] tabular-nums">
            {activeProfile.systemSizeKwp}
          </p>
        </div>
        <div className="rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4">
          <span className="text-xs font-bold uppercase text-slate-600">Module Specification</span>
          <p className="mt-1 text-base font-extrabold text-[#1E293B] tabular-nums">
            {activeProfile.panelCount}
          </p>
        </div>
        <div className="rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4">
          <span className="text-xs font-bold uppercase text-slate-600">Storage &amp; Integration</span>
          <p className="mt-1 text-base font-extrabold text-[#1E293B] tabular-nums">
            {activeProfile.batteryOption}
          </p>
        </div>
        <div className="rounded-sm border-2 border-slate-200 bg-[#F8FAFC] p-4">
          <span className="text-xs font-bold uppercase text-slate-600">Grid &amp; Grant Path</span>
          <p className="mt-1 text-sm font-bold text-[#047857]">
            {activeProfile.gridApplication}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t-2 border-slate-200 pt-5 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-600">
          Selected Roof: <strong className="text-[#1E293B]">{roofType}</strong> · {activeProfile.grantNote}
        </p>
        <button
          type="button"
          onClick={() =>
            onSelectProfile?.({
              offerId: activeProfile.id,
              propertyType: activeProfile.label,
              roofType,
            })
          }
          className="min-h-[56px] shrink-0 cursor-pointer rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#9A3412]"
        >
          Lock Spec &amp; Check Eircode →
        </button>
      </div>
    </section>
  )
}