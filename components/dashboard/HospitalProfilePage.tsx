'use client'

import { useState, useEffect, useMemo } from 'react'
import type { Plan } from './data'
import { CURRENT_PLAN, DOCTOR_OP_META } from './data'
import { useDirectoryData } from './directoryStore'
import type { DirectoryDoctor } from './directoryStore'
import { useDoctorPhoto } from './doctorPhotoStore'
import { useHospitalPhoto } from './hospitalPhotoStore'
import { usePartnerDiscounts, findRuleForTarget, resolveDiscountForPlan } from './discountStore'
import type { ResolvedPlanDiscount } from './discountStore'
import { PhotoDiscountLabel } from './PlanDiscountBanner'

interface HospitalProfilePageProps {
  hospitalId: string | null
  currentPlan?: Plan
  onBack: () => void
  onViewDoctor: (doctorId: string) => void
  savedDoctorIds: string[]
  onToggleSavedDoctor: (doctorId: string) => void
  onBookOP?: (doctorId: string) => void
  onBookOPAtHospital?: (hospitalName: string, firstDoctorId?: string) => void
}

const HOSPITAL_HERO_GRADIENTS = [
  'linear-gradient(135deg, #0B2F3A 0%, #1A6B6B 100%)',
  'linear-gradient(135deg, #1A2C3A 0%, #2D5A8E 100%)',
  'linear-gradient(135deg, #1A3A2A 0%, #2D7A5A 100%)',
  'linear-gradient(135deg, #1A2A3A 0%, #2D4A7A 100%)',
  'linear-gradient(135deg, #0B2F3A 0%, #3A6B5A 100%)',
]

function HospitalDoctorShowcaseCard({
  doc,
  index,
  discount,
  isSaved,
  onToggleSaved,
  onViewDoctor,
  onBookOP,
}: {
  doc: DirectoryDoctor
  index: number
  discount: ResolvedPlanDiscount | null
  isSaved: boolean
  onToggleSaved: (doctorId: string) => void
  onViewDoctor: (doctorId: string) => void
  onBookOP?: (doctorId: string) => void
}) {
  const { photoSrc } = useDoctorPhoto(doc.id, doc.photo)
  const [imgFailed, setImgFailed] = useState(false)
  const gradient = HOSPITAL_HERO_GRADIENTS[index % HOSPITAL_HERO_GRADIENTS.length]
  const meta = DOCTOR_OP_META[doc.id] ?? { consultationFee: 600, supportsOnline: true, supportsOffline: true }
  const modeLabel = meta.supportsOnline && meta.supportsOffline ? 'Online & Offline OP' : meta.supportsOffline ? 'In-person OP' : 'Online OP'
  const initials = doc.name
    .replace(/^Dr\.\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  useEffect(() => {
    setImgFailed(false)
  }, [photoSrc])

  return (
    <div
      className="ch-card ch-hospital-doc-split"
      style={{
        padding: 20,
        borderRadius: 20,
        background: '#FFFFFF',
      }}
    >
      {/* LEFT BLOCK — Doctor picture + name overlay (reference layout hero) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onViewDoctor(doc.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onViewDoctor(doc.id)
          }
        }}
        style={{
          position: 'relative',
          minHeight: 300,
          borderRadius: 16,
          overflow: 'hidden',
          background: gradient,
          cursor: 'pointer',
        }}
      >
        {photoSrc && !imgFailed && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoSrc}
            alt={doc.name}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 20%',
              display: 'block',
            }}
            onError={() => setImgFailed(true)}
          />
        )}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to top, rgba(11,47,58,0.92) 0%, rgba(11,47,58,0.36) 50%, rgba(11,47,58,0.10) 74%, rgba(11,47,58,0.40) 100%)',
          }}
        />

        <PhotoDiscountLabel discount={discount} />

        <button
          type="button"
          className={`ch-doctor-save${isSaved ? ' is-saved' : ''}`}
          aria-label={`${isSaved ? 'Remove' : 'Save'} ${doc.name}`}
          aria-pressed={isSaved}
          onClick={(e) => {
            e.stopPropagation()
            onToggleSaved(doc.id)
          }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.9L12 3z" />
          </svg>
        </button>

        <div style={{ position: 'absolute', left: 20, right: 20, bottom: 18, color: '#FFFFFF' }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.8)',
              marginBottom: 4,
            }}
          >
            {doc.qualifications}
          </div>
          <div
            style={{
              fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
              fontSize: 28,
              fontWeight: 600,
              lineHeight: 1.15,
              color: '#FFFFFF',
            }}
          >
            {doc.name}
          </div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.84)', marginTop: 4 }}>
            {doc.specialty.join(' · ')}
          </div>
        </div>
      </div>

      {/* RIGHT BLOCK — Specialty header, 3 detail tiles, and rounded Book OP / Call / Mail pills */}
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
        {/* Top row: Doctor identity summary + Full profile trigger */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: '#0B2F3A',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 15,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--navy)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {doc.specialty[0]} Specialist
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-sec)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {doc.hospital} · {doc.distance} · {doc.location}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="ch-chip"
            style={{ flexShrink: 0, fontSize: 12 }}
            onClick={() => onViewDoctor(doc.id)}
          >
            Full profile →
          </button>
        </div>

        {/* Middle row: 3 side-by-side detail cards (reference showcase cards) */}
        <div className="ch-hospital-doc-tiles">
          <div
            style={{
              padding: 14,
              borderRadius: 14,
              background: '#FBFAF7',
              border: '1px solid var(--ch-border)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 10,
              minHeight: 142,
            }}
          >
            <span className="ch-label" style={{ fontSize: 10 }}>Consultation</span>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--navy)', fontVariantNumeric: 'tabular-nums' }}>
                ₹{meta.consultationFee}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>{modeLabel}</div>
            </div>
            <div style={{ fontSize: 11.5, color: '#4A555B' }}>Mon – Sat · 9 AM – 6 PM</div>
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 14,
              background: '#FBFAF7',
              border: '1px solid var(--ch-border)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 10,
              minHeight: 142,
            }}
          >
            <span className="ch-label" style={{ fontSize: 10 }}>Contact</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--navy)', wordBreak: 'break-word' }}>
                {doc.phone}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-sec)', wordBreak: 'break-all' }}>
                {doc.email}
              </div>
            </div>
            <div style={{ fontSize: 11.5, color: '#4A555B' }}>{doc.location}, Hyderabad</div>
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 14,
              background: discount ? '#F1F7F4' : '#FBFAF7',
              border: `1px solid ${discount ? '#CEE2D8' : 'var(--ch-border)'}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 10,
              minHeight: 142,
            }}
          >
            <span className="ch-label" style={{ fontSize: 10 }}>Plan benefit</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: discount ? '#216149' : 'var(--navy)' }}>
                {discount ? `${discount.discountPercent}% off bills` : 'Standard OP'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>
                {discount ? `Up to ₹${discount.maxBillAmount.toLocaleString('en-IN')}` : doc.specialty.join(', ')}
              </div>
            </div>
            <div style={{ fontSize: 11.5, color: '#4A555B' }}>
              {discount ? `${discount.planLabel} priority` : 'Registered doctor'}
            </div>
          </div>
        </div>

        {/* Bottom row: Pill actions matching reference image CTAs */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="ch-btn ch-btn-primary"
            style={{ flex: '1.3 1 150px', borderRadius: 999 }}
            onClick={() => (onBookOP ? onBookOP(doc.id) : onViewDoctor(doc.id))}
          >
            Book OP
          </button>
          <a
            href={`tel:${doc.phone}`}
            className="ch-btn ch-btn-secondary"
            style={{ flex: '1 1 100px', borderRadius: 999, textDecoration: 'none' }}
          >
            Call
          </a>
          <a
            href={`mailto:${doc.email}`}
            className="ch-btn ch-btn-secondary"
            style={{ flex: '1 1 100px', borderRadius: 999, textDecoration: 'none' }}
          >
            Mail
          </a>
        </div>
      </div>
    </div>
  )
}

export default function HospitalProfilePage({
  hospitalId,
  currentPlan = CURRENT_PLAN,
  onBack,
  onViewDoctor,
  savedDoctorIds,
  onToggleSavedDoctor,
  onBookOP,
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
    const filtered =
      selectedSpecialty === 'All'
        ? hospitalDoctors
        : hospitalDoctors.filter((d) => d.specialty.includes(selectedSpecialty))
    return [...filtered].sort((a, b) => {
      const dA = resolveDiscountForPlan(findRuleForTarget(discountRules, 'doctor', a.id, a.name), currentPlan)?.discountPercent ?? 0
      const dB = resolveDiscountForPlan(findRuleForTarget(discountRules, 'doctor', b.id, b.name), currentPlan)?.discountPercent ?? 0
      return dB - dA
    })
  }, [hospitalDoctors, selectedSpecialty, discountRules, currentPlan])

  if (!hospitalId || !hospital) return null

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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {visibleDoctors.map((doc, idx) => {
              const docRule = findRuleForTarget(discountRules, 'doctor', doc.id, doc.name)
              const docDiscount = resolveDiscountForPlan(docRule, currentPlan)
              return (
                <HospitalDoctorShowcaseCard
                  key={doc.id}
                  doc={doc}
                  index={idx}
                  discount={docDiscount}
                  isSaved={savedDoctorIds.includes(doc.id)}
                  onToggleSaved={onToggleSavedDoctor}
                  onViewDoctor={onViewDoctor}
                  onBookOP={onBookOP}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
