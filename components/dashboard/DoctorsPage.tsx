'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import type { BannerSlide, Plan } from './data'
import { CURRENT_PLAN } from './data'
import { useDirectoryData } from './directoryStore'
import type { DirectoryDoctor, DirectoryHospital } from './directoryStore'
import { useHospitalPhoto } from './hospitalPhotoStore'
import {
  usePartnerDiscounts,
  findRuleForTarget,
  resolveDiscountForPlan,
  PLAN_DISPLAY_LABEL,
} from './discountStore'
import type { PartnerDiscountRule, ResolvedPlanDiscount } from './discountStore'
import DoctorCard from './DoctorCard'
import Banner from './Banner'
import PlanDiscountBanner, { PhotoDiscountLabel } from './PlanDiscountBanner'
import { matchesTokens } from './searchIndex'

interface DoctorsPageProps {
  currentPlan?: Plan
  onViewDoctor: (doctorId: string) => void
  onViewHospital: (hospitalId: string) => void
  slides: BannerSlide[]
  savedDoctorIds: string[]
  onToggleSavedDoctor: (doctorId: string) => void
  searchQuery?: string
  onClearSearch?: () => void
}

const DEFAULT_SPECIALTY_ORDER = [
  'Cardiology',
  'Orthopaedics',
  'Dental',
  'Eye care',
  'General medicine',
  'Dermatology',
  'Sports medicine',
]

const SUGGESTED_RECORD_SPECIALTIES = ['Orthopaedics', 'Dermatology', 'Cardiology', 'Eye care', 'Dental']

const DISTANCE_OPTIONS = [
  { label: 'Any distance', maxKm: Infinity },
  { label: 'Within 3 km', maxKm: 3 },
  { label: 'Within 5 km', maxKm: 5 },
]

interface DoctorRowProps {
  title: string
  subLabel?: string
  doctors: DirectoryDoctor[]
  currentPlan: Plan
  discountRules: PartnerDiscountRule[]
  onViewDoctor: (id: string) => void
  savedDoctorIds: string[]
  onToggleSavedDoctor: (doctorId: string) => void
  startIndex?: number
}

function DoctorRow({ title, subLabel, doctors, currentPlan, discountRules, onViewDoctor, savedDoctorIds, onToggleSavedDoctor, startIndex = 0 }: DoctorRowProps) {
  if (doctors.length === 0) return null
  return (
    <div className="ch-row-section">
      <div className="ch-row-header">
        <div>
          <div className="ch-row-title">{title}</div>
          {subLabel && <div className="ch-row-sub">{subLabel}</div>}
        </div>
      </div>
      <div className="ch-row-scroll">
        {doctors.map((doc, i) => {
          const rule = findRuleForTarget(discountRules, 'doctor', doc.id, doc.name)
          const discount = resolveDiscountForPlan(rule, currentPlan)
          return (
            <DoctorCard
              key={doc.id}
              doctor={doc}
              index={startIndex + i}
              onClick={() => onViewDoctor(doc.id)}
              isSaved={savedDoctorIds.includes(doc.id)}
              onToggleSaved={onToggleSavedDoctor}
              discount={discount}
            />
          )
        })}
      </div>
    </div>
  )
}

const HOSPITAL_GRADIENTS = [
  'linear-gradient(135deg, #0B2F3A 0%, #1A6B6B 100%)',
  'linear-gradient(135deg, #1A2C3A 0%, #2D5A8E 100%)',
  'linear-gradient(135deg, #1A3A2A 0%, #2D7A5A 100%)',
  'linear-gradient(135deg, #1A2A3A 0%, #2D4A7A 100%)',
  'linear-gradient(135deg, #0B2F3A 0%, #3A6B5A 100%)',
]

function HospitalCard({
  hospital,
  index = 0,
  discount,
  onSelect,
}: {
  hospital: DirectoryHospital
  index?: number
  discount?: ResolvedPlanDiscount | null
  onSelect: () => void
}) {
  const gradient = HOSPITAL_GRADIENTS[index % HOSPITAL_GRADIENTS.length]
  const { photoSrc } = useHospitalPhoto(hospital.id, hospital.photo)
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    setImgFailed(false)
  }, [photoSrc])

  return (
    <div
      className="ch-doctor-card"
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelect() }}
    >
      {/* Top 60% — hospital display image behind hospital name & area */}
      <div className="ch-doctor-photo-wrap" style={{ background: gradient }}>
        {photoSrc && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoSrc}
            alt={hospital.name}
            className="ch-doctor-photo"
            style={{ objectPosition: 'center center' }}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div
            className="ch-doctor-photo"
            style={{ background: gradient }}
            aria-hidden="true"
          />
        )}
        <div className="ch-doctor-photo-gradient" />

        <PhotoDiscountLabel discount={discount} />

        {/* Hospital name over image */}
        <div className="ch-doctor-name-over">
          <div
            className="ch-doctor-name-over-name"
            style={{ fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif" }}
          >
            {hospital.name}
          </div>
        </div>
      </div>

      {/* Bottom 40% — departments, location & CTA (doctors listed on the hospital page) */}
      <div className="ch-doctor-body">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {hospital.specialties.slice(0, 2).map((s) => (
            <span key={s} className="ch-badge ch-badge-navy" style={{ fontSize: 12 }}>
              {s}
            </span>
          ))}
          {hospital.specialties.length > 2 && (
            <span className="ch-badge ch-badge-navy" style={{ fontSize: 12 }}>
              +{hospital.specialties.length - 2}
            </span>
          )}
        </div>

        <div className="ch-doctor-location">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
          <span>{hospital.distance} · {hospital.location}</span>
        </div>

        <button
          type="button"
          className="ch-view-profile"
          style={{ marginTop: 'auto' }}
          onClick={(e) => { e.stopPropagation(); onSelect() }}
        >
          View doctors →
        </button>
      </div>
    </div>
  )
}

export default function DoctorsPage({ currentPlan = CURRENT_PLAN, onViewDoctor, onViewHospital, slides, searchQuery = '', onClearSearch, savedDoctorIds, onToggleSavedDoctor }: DoctorsPageProps) {
  const { doctors, hospitals } = useDirectoryData()
  const discountRules = usePartnerDiscounts()
  const [nearMeActive, setNearMeActive] = useState(false)
  const [selectedSpecialty, setSelectedSpecialty] = useState('All specialties')
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(Infinity)
  const [minDiscountPct, setMinDiscountPct] = useState<number | null>(null)
  const [openMenu, setOpenMenu] = useState<'specialty' | 'distance' | 'discount' | null>(null)
  const filterBarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (filterBarRef.current && !filterBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  // Build specialty options dynamically so newly registered specialist types appear automatically
  const specialtyOptions = useMemo(() => {
    const allSpecs = new Set<string>()
    for (const d of doctors) {
      for (const s of d.specialty) {
        if (s !== 'Paediatrics' && s !== 'Child care') {
          allSpecs.add(s)
        }
      }
    }
    const ordered = [
      ...DEFAULT_SPECIALTY_ORDER.filter((s) => allSpecs.has(s)),
      ...Array.from(allSpecs).filter((s) => !DEFAULT_SPECIALTY_ORDER.includes(s)).sort(),
    ]
    return ['All specialties', 'Paediatrics & Child care', ...ordered]
  }, [doctors])

  const discountOptions = useMemo(() => {
    const pcts = new Set<number>([5, 15, 20])
    for (const rule of discountRules) {
      if (!rule.enabled) continue
      const resolved = resolveDiscountForPlan(rule, currentPlan)
      if (resolved && resolved.discountPercent > 0) {
        pcts.add(resolved.discountPercent)
      }
    }
    const sorted = Array.from(pcts).sort((a, b) => a - b)
    return [
      { label: 'All discounts', minPct: null as number | null },
      { label: 'Any discount', minPct: 1 as number | null },
      ...sorted.map((pct) => ({ label: `${pct}%+ off`, minPct: pct as number | null })),
    ]
  }, [discountRules, currentPlan])

  const matchesFilter = (doc: DirectoryDoctor) => {
    if (minDiscountPct !== null) {
      const pct = resolveDiscountForPlan(findRuleForTarget(discountRules, 'doctor', doc.id, doc.name), currentPlan)?.discountPercent ?? 0
      if (pct < minDiscountPct) return false
    }
    const dist = parseFloat(doc.distance)
    const effectiveMaxKm = nearMeActive ? Math.min(maxDistanceKm, 5) : maxDistanceKm
    if (!Number.isNaN(dist) && dist > effectiveMaxKm) return false
    if (!matchesTokens(`${doc.name} ${doc.qualifications} ${doc.specialty.join(' ')} ${doc.hospital} ${doc.location}`, searchQuery)) {
      return false
    }
    if (selectedSpecialty === 'All specialties') return true
    if (selectedSpecialty === 'Paediatrics & Child care') {
      return doc.specialty.some(s => s === 'Paediatrics' || s === 'Child care')
    }
    return doc.specialty.includes(selectedSpecialty)
  }

  const filteredDoctors = useMemo(() => {
    const seen = new Set<string>()
    return doctors.filter((doc) => {
      if (seen.has(doc.id)) return false
      if (!matchesFilter(doc)) return false
      seen.add(doc.id)
      return true
    })
  }, [doctors, discountRules, currentPlan, minDiscountPct, maxDistanceKm, nearMeActive, searchQuery, selectedSpecialty])

  // Prioritize doctors offering an active discount for the user's plan, then preserve distance order
  const sortDoctorsByPlanPriority = (list: DirectoryDoctor[], byDistance = false) =>
    [...list].sort((a, b) => {
      const dA = resolveDiscountForPlan(findRuleForTarget(discountRules, 'doctor', a.id, a.name), currentPlan)?.discountPercent ?? 0
      const dB = resolveDiscountForPlan(findRuleForTarget(discountRules, 'doctor', b.id, b.name), currentPlan)?.discountPercent ?? 0
      if (dB !== dA) return dB - dA
      return byDistance ? parseFloat(a.distance) - parseFloat(b.distance) : 0
    })

  const nearYou = sortDoctorsByPlanPriority(filteredDoctors, nearMeActive)

  const filteredHospitals = useMemo(() => {
    const seen = new Set<string>()
    const matched = hospitals.filter((h) => {
      if (seen.has(h.id)) return false
      if (minDiscountPct !== null) {
        const pct = resolveDiscountForPlan(findRuleForTarget(discountRules, 'hospital', h.id, h.name), currentPlan)?.discountPercent ?? 0
        if (pct < minDiscountPct) return false
      }
      const dist = parseFloat(h.distance)
      const effectiveMaxKm = nearMeActive ? Math.min(maxDistanceKm, 5) : maxDistanceKm
      if (!Number.isNaN(dist) && dist > effectiveMaxKm) return false
      const docsInHosp = doctors.filter((d) => d.hospital.toLowerCase() === h.name.toLowerCase())
      if (selectedSpecialty !== 'All specialties') {
        const matchesSpec =
          selectedSpecialty === 'Paediatrics & Child care'
            ? h.specialties.some((s) => s === 'Paediatrics' || s === 'Child care') ||
              docsInHosp.some((d) => d.specialty.some((s) => s === 'Paediatrics' || s === 'Child care'))
            : h.specialties.includes(selectedSpecialty) ||
              docsInHosp.some((d) => d.specialty.includes(selectedSpecialty))
        if (!matchesSpec) return false
      }
      if (searchQuery.trim()) {
        const docText = docsInHosp.map((d) => `${d.name} ${d.specialty.join(' ')}`).join(' ')
        if (!matchesTokens(`${h.name} ${h.location} ${h.specialties.join(' ')} ${docText}`, searchQuery)) {
          return false
        }
      }
      seen.add(h.id)
      return true
    })
    return [...matched].sort((a, b) => {
      const dA = resolveDiscountForPlan(findRuleForTarget(discountRules, 'hospital', a.id, a.name), currentPlan)?.discountPercent ?? 0
      const dB = resolveDiscountForPlan(findRuleForTarget(discountRules, 'hospital', b.id, b.name), currentPlan)?.discountPercent ?? 0
      if (dB !== dA) return dB - dA
      return parseFloat(a.distance) - parseFloat(b.distance)
    })
  }, [hospitals, doctors, discountRules, currentPlan, maxDistanceKm, nearMeActive, selectedSpecialty, minDiscountPct, searchQuery])

  const childCare = sortDoctorsByPlanPriority(
    filteredDoctors.filter((d) => d.specialty.some((s) => s === 'Paediatrics' || s === 'Child care')),
    nearMeActive
  )

  const suggested = sortDoctorsByPlanPriority([
    ...filteredDoctors.filter((d) => d.specialty.some((s) => SUGGESTED_RECORD_SPECIALTIES.includes(s))),
    ...filteredDoctors.filter((d) => !d.specialty.some((s) => SUGGESTED_RECORD_SPECIALTIES.includes(s))),
  ])

  // Build specialist rows dynamically — any new specialty creates a dedicated row automatically
  const specialistRows = useMemo(() => {
    const map = new Map<string, DirectoryDoctor[]>()
    for (const doc of filteredDoctors) {
      for (const spec of doc.specialty) {
        if (spec === 'Paediatrics' || spec === 'Child care') continue
        const list = map.get(spec) ?? []
        if (!list.some((existing) => existing.id === doc.id)) {
          list.push(doc)
        }
        map.set(spec, list)
      }
    }
    const keys = [
      ...DEFAULT_SPECIALTY_ORDER.filter((k) => map.has(k)),
      ...Array.from(map.keys()).filter((k) => !DEFAULT_SPECIALTY_ORDER.includes(k)).sort(),
    ]
    return keys.map((spec) => ({
      specialty: spec,
      doctors: [...(map.get(spec) ?? [])].sort((a, b) => {
        const dA = resolveDiscountForPlan(findRuleForTarget(discountRules, 'doctor', a.id, a.name), currentPlan)?.discountPercent ?? 0
        const dB = resolveDiscountForPlan(findRuleForTarget(discountRules, 'doctor', b.id, b.name), currentPlan)?.discountPercent ?? 0
        return dB - dA
      }),
    }))
  }, [filteredDoctors, discountRules, currentPlan])

  const featuredOffer = useMemo(() => {
    const candidates: { rule: PartnerDiscountRule; providerName: string; savings: number }[] = []
    for (const hosp of filteredHospitals) {
      const rule = findRuleForTarget(discountRules, 'hospital', hosp.id, hosp.name)
      const resolved = resolveDiscountForPlan(rule, currentPlan)
      if (rule && rule.enabled && resolved) {
        candidates.push({ rule, providerName: hosp.name, savings: resolved.maxSavings })
      }
    }
    for (const doc of filteredDoctors) {
      const rule = findRuleForTarget(discountRules, 'doctor', doc.id, doc.name)
      const resolved = resolveDiscountForPlan(rule, currentPlan)
      if (rule && rule.enabled && resolved) {
        candidates.push({ rule, providerName: doc.name, savings: resolved.maxSavings })
      }
    }
    candidates.sort((a, b) => b.savings - a.savings)
    return candidates[0] ?? null
  }, [filteredHospitals, filteredDoctors, discountRules, currentPlan])

  const activeDistLabel = DISTANCE_OPTIONS.find(o => o.maxKm === maxDistanceKm)?.label ?? 'Distance'
  const activeDiscountLabel =
    minDiscountPct === null
      ? 'Discounts'
      : discountOptions.find(o => o.minPct === minDiscountPct)?.label ?? `${minDiscountPct}%+ off`
  const isFilteredView =
    nearMeActive ||
    selectedSpecialty !== 'All specialties' ||
    maxDistanceKm !== Infinity ||
    minDiscountPct !== null ||
    searchQuery.trim() !== ''

  return (
    <div className="ch-page">
      {/* Ads display */}
      <div style={{ marginBottom: 24 }}>
        <Banner slides={slides} />
      </div>

      {/* Filter chips (under the ads display) */}
      <div ref={filterBarRef} style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap', position: 'relative' }}>
        <button
          className={`ch-chip${nearMeActive ? ' active' : ''}`}
          onClick={() => { setNearMeActive(v => !v); setOpenMenu(null) }}
        >
          Near me
        </button>

        {/* Specialty filter dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            className={`ch-chip${selectedSpecialty !== 'All specialties' ? ' active' : ''}`}
            onClick={() => setOpenMenu(m => m === 'specialty' ? null : 'specialty')}
          >
            {selectedSpecialty === 'All specialties' ? 'Specialty' : selectedSpecialty} ▾
          </button>
          {openMenu === 'specialty' && (
            <div className="ch-dropdown" style={{ left: 0, right: 'auto', minWidth: 210, padding: 6 }}>
              {specialtyOptions.map(opt => (
                <button
                  key={opt}
                  className={`ch-dropdown-item${selectedSpecialty === opt ? ' active' : ''}`}
                  style={{ borderRadius: 8, padding: '8px 12px', fontSize: 13 }}
                  onClick={() => { setSelectedSpecialty(opt); setOpenMenu(null) }}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Distance filter dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            className={`ch-chip${maxDistanceKm !== Infinity ? ' active' : ''}`}
            onClick={() => setOpenMenu(m => m === 'distance' ? null : 'distance')}
          >
            {maxDistanceKm === Infinity ? 'Distance' : activeDistLabel} ▾
          </button>
          {openMenu === 'distance' && (
            <div className="ch-dropdown" style={{ left: 0, right: 'auto', minWidth: 160, padding: 6 }}>
              {DISTANCE_OPTIONS.map(opt => (
                <button
                  key={opt.label}
                  className={`ch-dropdown-item${maxDistanceKm === opt.maxKm ? ' active' : ''}`}
                  style={{ borderRadius: 8, padding: '8px 12px', fontSize: 13 }}
                  onClick={() => { setMaxDistanceKm(opt.maxKm); setOpenMenu(null) }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Discounts filter dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            className={`ch-chip${minDiscountPct !== null ? ' active' : ''}`}
            onClick={() => setOpenMenu(m => m === 'discount' ? null : 'discount')}
          >
            {activeDiscountLabel} ▾
          </button>
          {openMenu === 'discount' && (
            <div className="ch-dropdown" style={{ left: 0, right: 'auto', minWidth: 165, padding: 6 }}>
              {discountOptions.map(opt => (
                <button
                  key={opt.label}
                  className={`ch-dropdown-item${minDiscountPct === opt.minPct ? ' active' : ''}`}
                  style={{ borderRadius: 8, padding: '8px 12px', fontSize: 13 }}
                  onClick={() => { setMinDiscountPct(opt.minPct); setOpenMenu(null) }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Saved doctors (shown only in unfiltered browse mode when user has saved at least one doctor) */}
      {!isFilteredView && savedDoctorIds.length > 0 && (
        <DoctorRow
          title="Saved doctors"
          subLabel="Your quick-access list"
          doctors={doctors.filter((doctor) => savedDoctorIds.includes(doctor.id))}
          currentPlan={currentPlan}
          discountRules={discountRules}
          onViewDoctor={onViewDoctor}
          savedDoctorIds={savedDoctorIds}
          onToggleSavedDoctor={onToggleSavedDoctor}
          startIndex={0}
        />
      )}

      {filteredDoctors.length === 0 && filteredHospitals.length === 0 && (
        <div className="ch-card" style={{ marginTop: 32, padding: 40, textAlign: 'center', color: 'var(--text-sec)' }}>
          No doctors or hospitals match the selected filters.
        </div>
      )}

      {/* When any filter or search is active, show matching doctors in "Specialists" and matching hospitals in "Hospitals" */}
      <DoctorRow
        title={isFilteredView ? 'Specialists' : 'Near you'}
        doctors={nearYou}
        currentPlan={currentPlan}
        discountRules={discountRules}
        onViewDoctor={onViewDoctor}
        savedDoctorIds={savedDoctorIds}
        onToggleSavedDoctor={onToggleSavedDoctor}
        startIndex={0}
      />

      {/* Hospitals row */}
      {filteredHospitals.length > 0 && (
        <div className="ch-row-section">
          <div className="ch-row-header">
            <div>
              <div className="ch-row-title">Hospitals</div>
              <div className="ch-row-sub">Registered hospitals · {PLAN_DISPLAY_LABEL[currentPlan]} bill discounts prioritized first</div>
            </div>
          </div>
          <div className="ch-row-scroll">
            {filteredHospitals.map((hosp, idx) => {
              const hospRule = findRuleForTarget(discountRules, 'hospital', hosp.id, hosp.name)
              const hospDiscount = resolveDiscountForPlan(hospRule, currentPlan)
              return (
                <HospitalCard
                  key={hosp.id}
                  hospital={hosp}
                  index={idx}
                  discount={hospDiscount}
                  onSelect={() => onViewHospital(hosp.id)}
                />
              )
            })}
          </div>
        </div>
      )}

      {!isFilteredView && featuredOffer && (
        <div style={{ marginTop: 32 }}>
          <PlanDiscountBanner
            rule={featuredOffer.rule}
            currentPlan={currentPlan}
            providerName={featuredOffer.providerName}
          />
        </div>
      )}

      {!isFilteredView && (
        <>
          <DoctorRow
            title="Child care (Paediatrics)"
            subLabel="Paediatricians & child specialists"
            doctors={childCare}
            currentPlan={currentPlan}
            discountRules={discountRules}
            onViewDoctor={onViewDoctor}
            savedDoctorIds={savedDoctorIds}
            onToggleSavedDoctor={onToggleSavedDoctor}
            startIndex={8}
          />

          <DoctorRow
            title="Suggested for your records"
            subLabel="Based on your recent records. This is not a diagnosis."
            doctors={suggested}
            currentPlan={currentPlan}
            discountRules={discountRules}
            onViewDoctor={onViewDoctor}
            savedDoctorIds={savedDoctorIds}
            onToggleSavedDoctor={onToggleSavedDoctor}
            startIndex={0}
          />

          {/* Dynamic specialist rows — automatically creates a row for every specialty including newly registered ones */}
          {specialistRows.map((row, idx) => (
            <DoctorRow
              key={row.specialty}
              title={row.specialty}
              doctors={row.doctors}
              currentPlan={currentPlan}
              discountRules={discountRules}
              onViewDoctor={onViewDoctor}
              savedDoctorIds={savedDoctorIds}
              onToggleSavedDoctor={onToggleSavedDoctor}
              startIndex={(idx + 1) % 8}
            />
          ))}
        </>
      )}
    </div>
  )
}
