'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import type { BannerSlide } from './data'
import { useDirectoryData } from './directoryStore'
import type { DirectoryDoctor, DirectoryHospital } from './directoryStore'
import { useHospitalPhoto } from './hospitalPhotoStore'
import DoctorCard from './DoctorCard'
import Banner from './Banner'
import { matchesTokens } from './searchIndex'

interface DoctorsPageProps {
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
  onViewDoctor: (id: string) => void
  savedDoctorIds: string[]
  onToggleSavedDoctor: (doctorId: string) => void
  startIndex?: number
}

function DoctorRow({ title, subLabel, doctors, onViewDoctor, savedDoctorIds, onToggleSavedDoctor, startIndex = 0 }: DoctorRowProps) {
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
        {doctors.map((doc, i) => (
          <DoctorCard
            key={doc.id}
            doctor={doc}
            index={startIndex + i}
            onClick={() => onViewDoctor(doc.id)}
            isSaved={savedDoctorIds.includes(doc.id)}
            onToggleSaved={onToggleSavedDoctor}
          />
        ))}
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
  onSelect,
}: {
  hospital: DirectoryHospital
  index?: number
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

        {/* Location + Hospital name over image */}
        <div className="ch-doctor-name-over">
          <div className="ch-doctor-quals-over">{hospital.location} · {hospital.distance}</div>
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

export default function DoctorsPage({ onViewDoctor, onViewHospital, slides, searchQuery = '', onClearSearch, savedDoctorIds, onToggleSavedDoctor }: DoctorsPageProps) {
  const { doctors, hospitals } = useDirectoryData()
  const [nearMeActive, setNearMeActive] = useState(true)
  const [selectedSpecialty, setSelectedSpecialty] = useState('All specialties')
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(Infinity)
  const [openMenu, setOpenMenu] = useState<'specialty' | 'distance' | null>(null)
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

  const matchesFilter = (doc: DirectoryDoctor) => {
    const dist = parseFloat(doc.distance)
    if (!Number.isNaN(dist) && dist > maxDistanceKm) return false
    if (!matchesTokens(`${doc.name} ${doc.qualifications} ${doc.specialty.join(' ')} ${doc.hospital} ${doc.location}`, searchQuery)) {
      return false
    }
    if (selectedSpecialty === 'All specialties') return true
    if (selectedSpecialty === 'Paediatrics & Child care') {
      return doc.specialty.some(s => s === 'Paediatrics' || s === 'Child care')
    }
    return doc.specialty.includes(selectedSpecialty)
  }

  const filteredDoctors = doctors.filter(matchesFilter)

  const nearYou = [...filteredDoctors].sort((a, b) =>
    nearMeActive ? parseFloat(a.distance) - parseFloat(b.distance) : 0
  )

  const filteredHospitals = useMemo(() => {
    return hospitals.filter((h) => {
      const dist = parseFloat(h.distance)
      if (!Number.isNaN(dist) && dist > maxDistanceKm) return false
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
      return true
    })
  }, [hospitals, doctors, maxDistanceKm, selectedSpecialty, searchQuery])

  const childCare = filteredDoctors.filter((d) =>
    d.specialty.some((s) => s === 'Paediatrics' || s === 'Child care')
  )

  const suggested = [
    ...filteredDoctors.filter((d) => d.specialty.some((s) => SUGGESTED_RECORD_SPECIALTIES.includes(s))),
    ...filteredDoctors.filter((d) => !d.specialty.some((s) => SUGGESTED_RECORD_SPECIALTIES.includes(s))),
  ]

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
      doctors: map.get(spec) ?? [],
    }))
  }, [filteredDoctors])

  const activeDistLabel = DISTANCE_OPTIONS.find(o => o.maxKm === maxDistanceKm)?.label ?? 'Distance'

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

        {(selectedSpecialty !== 'All specialties' || maxDistanceKm !== Infinity || searchQuery.trim() !== '') && (
          <button
            className="ch-btn ch-btn-ghost ch-btn-sm"
            onClick={() => {
              setSelectedSpecialty('All specialties')
              setMaxDistanceKm(Infinity)
              setOpenMenu(null)
              onClearSearch?.()
            }}
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Saved doctors (shown only when user has saved at least one doctor) */}
      {savedDoctorIds.length > 0 && (
        <DoctorRow
          title="Saved doctors"
          subLabel="Your quick-access list"
          doctors={doctors.filter((doctor) => savedDoctorIds.includes(doctor.id))}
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

      {/* Doctor rows */}
      <DoctorRow
        title="Near you"
        doctors={nearYou}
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
              <div className="ch-row-sub">Registered hospitals and the doctors practicing there</div>
            </div>
          </div>
          <div className="ch-row-scroll">
            {filteredHospitals.map((hosp, idx) => (
              <HospitalCard
                key={hosp.id}
                hospital={hosp}
                index={idx}
                onSelect={() => onViewHospital(hosp.id)}
              />
            ))}
          </div>
        </div>
      )}

      <DoctorRow
        title="Child care (Paediatrics)"
        subLabel="Paediatricians & child specialists"
        doctors={childCare}
        onViewDoctor={onViewDoctor}
        savedDoctorIds={savedDoctorIds}
        onToggleSavedDoctor={onToggleSavedDoctor}
        startIndex={8}
      />

      <DoctorRow
        title="Suggested for your records"
        subLabel="Based on your recent records. This is not a diagnosis."
        doctors={suggested}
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
          onViewDoctor={onViewDoctor}
          savedDoctorIds={savedDoctorIds}
          onToggleSavedDoctor={onToggleSavedDoctor}
          startIndex={(idx + 1) % 8}
        />
      ))}
    </div>
  )
}
