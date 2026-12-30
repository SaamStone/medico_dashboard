'use client'

import { useState, useEffect, useMemo } from 'react'
import type { Plan } from './data'
import { CURRENT_PLAN } from './data'
import { useDirectoryData } from './directoryStore'
import { useHospitalPhoto } from './hospitalPhotoStore'
import { usePartnerDiscounts, findRuleForTarget, resolveDiscountForPlan } from './discountStore'
import PlanDiscountBanner from './PlanDiscountBanner'
import DoctorCard from './DoctorCard'

interface HospitalProfilePageProps {
  hospitalId: string | null
  currentPlan?: Plan
  onBack: () => void
  onViewDoctor: (doctorId: string) => void
  savedDoctorIds: string[]
  onToggleSavedDoctor: (doctorId: string) => void
  onBookOPAtHospital?: (hospitalName: string, firstDoctorId?: string) => void
}

const HOSPITAL_HERO_GRADIENTS = [
  'linear-gradient(135deg, #0B2F3A 0%, #1A6B6B 100%)',
  'linear-gradient(135deg, #1A2C3A 0%, #2D5A8E 100%)',
  'linear-gradient(135deg, #1A3A2A 0%, #2D7A5A 100%)',
  'linear-gradient(135deg, #1A2A3A 0%, #2D4A7A 100%)',
  'linear-gradient(135deg, #0B2F3A 0%, #3A6B5A 100%)',
]

export default function HospitalProfilePage({
  hospitalId,
  currentPlan = CURRENT_PLAN,
  onBack,
  onViewDoctor,
  savedDoctorIds,
  onToggleSavedDoctor,
  onBookOPAtHospital,
}: HospitalProfilePageProps) {
  const { hospitals, doctors } = useDirectoryData()
  const discountRules = usePartnerDiscounts()
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('All')
  const [imgFailed, setImgFailed] = useState(false)

  const hospIndex = hospitals.findIndex((h) => h.id === hospitalId)
  const hospital = hospIndex >= 0 ? hospitals[hospIndex] : undefined
  const { photoSrc } = useHospitalPhoto(hospital?.id ?? '', hospital?.photo)

  useEffect(() => {
    setImgFailed(false)
    setSelectedSpecialty('All')
  }, [hospitalId, photoSrc])

  const hospitalDoctors = useMemo(() => {
    if (!hospital) return []
    return doctors.filter(
      (d) => d.hospital.trim().toLowerCase() === hospital.name.trim().toLowerCase()
    )
  }, [doctors, hospital])

  const allSpecialties = useMemo(() => {
    if (!hospital) return []
    const set = new Set<string>(hospital.specialties)
    hospitalDoctors.forEach((d) => d.specialty.forEach((s) => set.add(s)))
    return Array.from(set)
  }, [hospital, hospitalDoctors])

  const visibleDoctors = useMemo(() => {
    if (selectedSpecialty === 'All') return hospitalDoctors
    return hospitalDoctors.filter((d) => d.specialty.includes(selectedSpecialty))
  }, [hospitalDoctors, selectedSpecialty])

  if (!hospitalId || !hospital) return null

  const hospitalDiscountRule = findRuleForTarget(discountRules, 'hospital', hospital.id, hospital.name)
  const heroGradient = HOSPITAL_HERO_GRADIENTS[(hospIndex >= 0 ? hospIndex : 0) % HOSPITAL_HERO_GRADIENTS.length]

  return (
    <div className="ch-page" style={{ paddingTop: 32 }}>
      {/* Back link */}
      <button
        type="button"
        className="ch-btn ch-btn-ghost"
        onClick={onBack}
        style={{ marginBottom: 24, paddingLeft: 0, display: 'flex', alignItems: 'center', gap: 6 }}
      >
        ← Back to doctors &amp; hospitals
      </button>

      {/* ── HOSPITAL HERO ─────────────────────────────────────────── */}
      <div
        style={{
          height: 300,
          borderRadius: 20,
          background: heroGradient,
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '0 40px 36px',
          marginBottom: 32,
        }}
      >
        {photoSrc && !imgFailed && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoSrc}
            alt={hospital.name}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center center',
            }}
            onError={() => setImgFailed(true)}
          />
        )}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(11,47,58,0.9) 0%, rgba(11,47,58,0.34) 55%, rgba(11,47,58,0.14) 100%)',
          }}
        />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.78)',
                marginBottom: 6,
              }}
            >
              Registered Hospital · {hospital.location} · {hospital.distance}
            </div>
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
                fontSize: 38,
                fontWeight: 600,
                color: '#FFFFFF',
                lineHeight: 1.12,
                margin: 0,
              }}
            >
              {hospital.name}
            </h1>
          </div>

          <div
            style={{
              padding: '8px 16px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.16)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.28)',
              color: '#FFFFFF',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {hospitalDoctors.length} {hospitalDoctors.length === 1 ? 'Doctor' : 'Doctors'} practicing here
          </div>
        </div>
      </div>

      {/* ── HOSPITAL INFO BAR ─────────────────────────────────────── */}
      <div
        className="ch-card"
        style={{
          padding: 24,
          marginBottom: 32,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 14, color: 'var(--text-primary)' }}>
            <span><strong>Phone:</strong> {hospital.phone}</span>
            <span><strong>Email:</strong> {hospital.email}</span>
            <span><strong>Location:</strong> {hospital.location}, Hyderabad</span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ch-label" style={{ marginRight: 4 }}>Departments:</span>
            {allSpecialties.map((s) => (
              <span key={s} className="ch-badge ch-badge-navy" style={{ fontSize: 12 }}>
                {s}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hospital.name}, ${hospital.location}, Hyderabad`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ch-btn ch-btn-secondary ch-btn-sm"
            style={{ textDecoration: 'none' }}
          >
            Open in Maps ↗
          </a>
          {onBookOPAtHospital && (
            <button
              type="button"
              className="ch-btn ch-btn-primary ch-btn-sm"
              onClick={() => onBookOPAtHospital(hospital.name, hospitalDoctors[0]?.id)}
            >
              Book OP at {hospital.name} →
            </button>
          )}
        </div>
      </div>

      {/* ── HOSPITAL DISCOUNT (PLAN-PRIORITIZED) ──────────────────── */}
      <PlanDiscountBanner rule={hospitalDiscountRule} currentPlan={currentPlan} providerName={hospital.name} />

      {/* ── DOCTORS AT THIS HOSPITAL ──────────────────────────────── */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <div>
            <h2
              style={{
                fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
                fontSize: 26,
                fontWeight: 600,
                color: 'var(--navy)',
                margin: 0,
              }}
            >
              Doctors at {hospital.name}
            </h2>
            <p style={{ fontSize: 13.5, color: 'var(--text-sec)', marginTop: 4 }}>
              Select any specialist to open their full profile or book an OP consultation.
            </p>
          </div>

          {allSpecialties.length > 1 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['All', ...allSpecialties].map((spec) => (
                <button
                  key={spec}
                  type="button"
                  className={`ch-chip${selectedSpecialty === spec ? ' active' : ''}`}
                  onClick={() => setSelectedSpecialty(spec)}
                >
                  {spec}
                </button>
              ))}
            </div>
          )}
        </div>

        {visibleDoctors.length === 0 ? (
          <div className="ch-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-sec)' }}>
            No doctors assigned to {hospital.name} yet. Register a doctor in Founders Dashboard to list them here.
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            {visibleDoctors.map((doc, idx) => {
              const docRule = findRuleForTarget(discountRules, 'doctor', doc.id, doc.name)
              const docDiscount = resolveDiscountForPlan(docRule, currentPlan)
              return (
                <DoctorCard
                  key={doc.id}
                  doctor={doc}
                  index={idx}
                  onClick={() => onViewDoctor(doc.id)}
                  isSaved={savedDoctorIds.includes(doc.id)}
                  onToggleSaved={onToggleSavedDoctor}
                  discount={docDiscount}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
