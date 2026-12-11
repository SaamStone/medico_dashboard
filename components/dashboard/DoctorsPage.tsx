'use client'

import { useState, useRef, useEffect } from 'react'
import { DOCTORS } from './data'
import type { BannerSlide } from './data'
import DoctorCard from './DoctorCard'
import Banner from './Banner'
import { matchesTokens } from './searchIndex'

interface DoctorsPageProps {
  onViewDoctor: (doctorId: string) => void
  slides: BannerSlide[]
  savedDoctorIds: string[]
  onToggleSavedDoctor: (doctorId: string) => void
  searchQuery?: string
  onClearSearch?: () => void
}

// Doctor IDs by section
const orthoIds = ['doc-2', 'doc-7', 'doc-8']
const childIds = ['doc-9', 'doc-10']

const SPECIALTY_OPTIONS = [
  'All specialties',
  'Paediatrics & Child care',
  'Cardiology',
  'Orthopaedics',
  'Dental',
  'Eye care',
  'General medicine',
  'Dermatology',
]

const DISTANCE_OPTIONS = [
  { label: 'Any distance', maxKm: Infinity },
  { label: 'Within 3 km', maxKm: 3 },
  { label: 'Within 5 km', maxKm: 5 },
]

interface DoctorRowProps {
  title: string
  subLabel?: string
  doctors: typeof DOCTORS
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

export default function DoctorsPage({ onViewDoctor, slides, searchQuery = '', onClearSearch, savedDoctorIds, onToggleSavedDoctor }: DoctorsPageProps) {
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

  const matchesFilter = (doc: typeof DOCTORS[number]) => {
    const dist = parseFloat(doc.distance)
    if (dist > maxDistanceKm) return false
    if (!matchesTokens(`${doc.name} ${doc.qualifications} ${doc.specialty.join(' ')} ${doc.hospital} ${doc.location}`, searchQuery)) {
      return false
    }
    if (selectedSpecialty === 'All specialties') return true
    if (selectedSpecialty === 'Paediatrics & Child care') {
      return doc.specialty.some(s => s === 'Paediatrics' || s === 'Child care')
    }
    return doc.specialty.includes(selectedSpecialty)
  }

  const filteredDoctors = DOCTORS.filter(matchesFilter)

  const nearYou = [...filteredDoctors].sort((a, b) =>
    nearMeActive ? parseFloat(a.distance) - parseFloat(b.distance) : 0
  )

  const suggested = [
    ...filteredDoctors.filter((d) => orthoIds.includes(d.id)),
    ...filteredDoctors.filter((d) => !orthoIds.includes(d.id)),
  ]
  const childCare    = filteredDoctors.filter((d) => childIds.includes(d.id))
  const cardiology   = filteredDoctors.filter((d) => d.id === 'doc-5')
  const orthopaedics = filteredDoctors.filter((d) => orthoIds.includes(d.id))
  const dental       = filteredDoctors.filter((d) => d.id === 'doc-3')
  const eyeCare      = filteredDoctors.filter((d) => d.id === 'doc-4')
  const generalMed   = filteredDoctors.filter((d) => d.id === 'doc-6')

  const activeDistLabel = DISTANCE_OPTIONS.find(o => o.maxKm === maxDistanceKm)?.label ?? 'Distance'

  return (
    <div className="ch-page">
      {/* Filter chips */}
      <div ref={filterBarRef} style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap', position: 'relative' }}>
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
              {SPECIALTY_OPTIONS.map(opt => (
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

      {savedDoctorIds.length > 0 ? (
        <DoctorRow
          title="Saved doctors"
          subLabel="Your quick-access list"
          doctors={DOCTORS.filter((doctor) => savedDoctorIds.includes(doctor.id))}
          onViewDoctor={onViewDoctor}
          savedDoctorIds={savedDoctorIds}
          onToggleSavedDoctor={onToggleSavedDoctor}
          startIndex={0}
        />
      ) : (
        <section className="ch-doctor-playlist-empty" aria-label="Saved doctors">
          <span className="ch-doctor-playlist-icon" aria-hidden="true">☆</span>
          <div>
            <strong>Your doctors</strong>
            <p>Save doctors or specialists to keep their profiles close at hand.</p>
          </div>
        </section>
      )}

      {/* Banner */}
      <div style={{ marginTop: 0 }}>
        <Banner slides={slides} />
        <p className="ch-banner-privacy">
          Advertisements are not targeted using your medical data.
        </p>
      </div>

      {filteredDoctors.length === 0 && (
        <div className="ch-card" style={{ marginTop: 32, padding: 40, textAlign: 'center', color: 'var(--text-sec)' }}>
          No doctors match the selected filters.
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

      <DoctorRow
        title="Cardiology"
        doctors={cardiology}
        onViewDoctor={onViewDoctor}
        savedDoctorIds={savedDoctorIds}
        onToggleSavedDoctor={onToggleSavedDoctor}
        startIndex={4}
      />

      <DoctorRow
        title="Orthopaedics"
        doctors={orthopaedics}
        onViewDoctor={onViewDoctor}
        savedDoctorIds={savedDoctorIds}
        onToggleSavedDoctor={onToggleSavedDoctor}
        startIndex={1}
      />

      <DoctorRow
        title="Dental"
        doctors={dental}
        onViewDoctor={onViewDoctor}
        savedDoctorIds={savedDoctorIds}
        onToggleSavedDoctor={onToggleSavedDoctor}
        startIndex={2}
      />

      <DoctorRow
        title="Eye care"
        doctors={eyeCare}
        onViewDoctor={onViewDoctor}
        savedDoctorIds={savedDoctorIds}
        onToggleSavedDoctor={onToggleSavedDoctor}
        startIndex={3}
      />

      <DoctorRow
        title="General medicine"
        doctors={generalMed}
        onViewDoctor={onViewDoctor}
        savedDoctorIds={savedDoctorIds}
        onToggleSavedDoctor={onToggleSavedDoctor}
        startIndex={5}
      />
    </div>
  )
}
