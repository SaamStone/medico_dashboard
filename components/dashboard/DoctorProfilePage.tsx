'use client'

import { useState, useEffect } from 'react'
import type { Plan } from './data'
import { CURRENT_PLAN } from './data'
import { useDirectoryData } from './directoryStore'
import type { DirectoryDoctor } from './directoryStore'
import { useDoctorPhoto } from './doctorPhotoStore'
import { usePartnerDiscounts, findRuleForTarget } from './discountStore'
import PlanDiscountBanner from './PlanDiscountBanner'

interface DoctorProfilePageProps {
  doctorId: string | null
  currentPlan?: Plan
  onBack: () => void
  onSelectDoctor?: (doctorId: string) => void
  onViewRecord?: (recordId: string) => void
  onBookOP?: (doctorId: string) => void
}

// Gradient palette for the hero (cycling through doctor index)
const HERO_GRADIENTS = [
  'linear-gradient(135deg, #0B2F3A 0%, #1A6B6B 100%)',
  'linear-gradient(135deg, #1A2C3A 0%, #2D5A8E 100%)',
  'linear-gradient(135deg, #2A1A3A 0%, #6B3A6B 100%)',
  'linear-gradient(135deg, #1A3A2A 0%, #2D7A5A 100%)',
  'linear-gradient(135deg, #3A1A1A 0%, #8E3A3A 100%)',
  'linear-gradient(135deg, #1A2A3A 0%, #2D4A7A 100%)',
  'linear-gradient(135deg, #2A2A1A 0%, #7A6A2D 100%)',
  'linear-gradient(135deg, #0B2F3A 0%, #3A6B5A 100%)',
]

// Gallery placeholder colours
const GALLERY_COLORS = [
  '#0B2F3A', '#14566A', '#1A5C5C', '#0D3A4A', '#1A3A5A',
]

function HospitalDoctorCompactRow({
  doc,
  gradient,
  isCurrent,
  onClick,
}: {
  doc: DirectoryDoctor
  gradient: string
  isCurrent: boolean
  onClick?: () => void
}) {
  const { photoSrc } = useDoctorPhoto(doc.id, doc.photo)
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    setImgFailed(false)
  }, [photoSrc])

  return (
    <div
      role={!isCurrent && onClick ? 'button' : undefined}
      tabIndex={!isCurrent && onClick ? 0 : undefined}
      onClick={!isCurrent ? onClick : undefined}
      onKeyDown={(e) => {
        if (!isCurrent && onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onClick()
        }
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '12px 0',
        borderTop: '1px solid var(--ch-border)',
        cursor: !isCurrent && onClick ? 'pointer' : 'default',
      }}
    >
      <div
        style={{
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: gradient,
          flexShrink: 0,
          overflow: 'hidden',
          position: 'relative',
          border: isCurrent ? '2px solid var(--navy)' : '1.5px solid var(--ch-border)',
        }}
      >
        {photoSrc && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoSrc}
            alt={doc.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 20%',
              display: 'block',
            }}
            onError={() => setImgFailed(true)}
          />
        ) : null}
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
            fontSize: 17,
            fontWeight: 600,
            color: 'var(--navy)',
            marginBottom: 2,
          }}
        >
          {doc.name}
        </div>
        <div
          style={{
            fontSize: 12,
            color: 'var(--text-sec)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            fontWeight: 500,
            marginBottom: 6,
          }}
        >
          {doc.qualifications}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {doc.specialty.map((s) => (
            <span key={s} className="ch-badge ch-badge-navy" style={{ fontSize: 11 }}>
              {s}
            </span>
          ))}
        </div>
      </div>
      {!isCurrent && onClick && (
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--navy)' }}>View →</span>
      )}
    </div>
  )
}

export default function DoctorProfilePage({ doctorId, currentPlan = CURRENT_PLAN, onBack, onSelectDoctor, onViewRecord, onBookOP }: DoctorProfilePageProps) {
  const { doctors } = useDirectoryData()
  const discountRules = usePartnerDiscounts()
  const foundIdx = doctors.findIndex((d) => d.id === doctorId)
  const doctorIndex = foundIdx >= 0 ? foundIdx : 0
  const doctor = foundIdx >= 0 ? doctors[foundIdx] : undefined
  const { photoSrc } = useDoctorPhoto(doctor?.id ?? '', doctor?.photo)
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    setImgFailed(false)
  }, [photoSrc])

  if (!doctorId || !doctor) return null

  const heroGradient = HERO_GRADIENTS[doctorIndex % HERO_GRADIENTS.length]
  const isAnjali = doctor.id === 'doc-1'
  const hospitalDoctors = doctors.filter(
    (d) => d.hospital.trim().toLowerCase() === doctor.hospital.trim().toLowerCase()
  )
  const doctorDiscountRule = findRuleForTarget(discountRules, 'doctor', doctor.id, doctor.name)

  return (
    <div className="ch-page" style={{ paddingTop: 32 }}>
      {/* Back link */}
      <button
        className="ch-btn ch-btn-ghost"
        onClick={onBack}
        style={{ marginBottom: 24, paddingLeft: 0, display: 'flex', alignItems: 'center', gap: 6 }}
      >
        ← Back to doctors
      </button>

      {/* ── HERO ──────────────────────────────────────────────────── */}
      <div
        style={{
          height: 320,
          borderRadius: 20,
          background: heroGradient,
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '0 48px 40px',
          marginBottom: 40,
        }}
      >
        {photoSrc && !imgFailed && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoSrc}
            alt={doctor.name}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 22%',
            }}
            onError={() => setImgFailed(true)}
          />
        )}
        {/* Subtle overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(11,47,58,0.86) 0%, rgba(11,47,58,0.28) 55%, rgba(11,47,58,0.1) 100%)',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.65)',
              marginBottom: 6,
            }}
          >
            {doctor.qualifications}
          </div>
          <h1
            style={{
              fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
              fontSize: 44,
              fontWeight: 600,
              color: '#fff',
              lineHeight: 1.05,
              marginBottom: 8,
            }}
          >
            {doctor.name}
          </h1>
          <div style={{ fontSize: 16, color: 'rgba(255,255,255,0.80)' }}>
            {doctor.hospital} · {doctor.location}, Hyderabad
          </div>
        </div>
      </div>

      {/* ── TWO-COLUMN BODY ──────────────────────────────────────── */}
      <PlanDiscountBanner rule={doctorDiscountRule} currentPlan={currentPlan} providerName={doctor.name} />

      <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 32, marginBottom: 48 }}>

        {/* LEFT — Contact card + Map */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Contact card */}
          <div
            className="ch-card"
            style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            <div
              style={{
                fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
                fontSize: 20,
                fontWeight: 600,
                color: 'var(--navy)',
                marginBottom: 4,
              }}
            >
              Contact
            </div>

            {/* Phone */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 16 }}>📞</span>
              <div>
                <div className="ch-label" style={{ marginBottom: 1 }}>Phone</div>
                <div style={{ fontSize: 15, color: 'var(--text-primary)' }}>{doctor.phone}</div>
              </div>
            </div>

            {/* Email */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 16 }}>✉️</span>
              <div>
                <div className="ch-label" style={{ marginBottom: 1 }}>Email</div>
                <div style={{ fontSize: 15, color: 'var(--text-primary)' }}>{doctor.email}</div>
              </div>
            </div>

            {/* Address */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 16 }}>📍</span>
              <div>
                <div className="ch-label" style={{ marginBottom: 1 }}>Address</div>
                <div style={{ fontSize: 15, color: 'var(--text-primary)' }}>
                  {doctor.hospital}, {doctor.location}
                  <br />
                  Hyderabad, Telangana
                </div>
              </div>
            </div>

            {/* Open in Maps link */}
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${doctor.hospital}, ${doctor.location}, Hyderabad`)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--navy)',
                textDecoration: 'underline',
                cursor: 'pointer',
              }}
            >
              Open in Maps ↗
            </a>

            {/* CTA buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button
                className="ch-btn ch-btn-primary ch-btn-sm"
                style={{ flex: 1 }}
                onClick={() => window.open(`tel:${doctor.phone}`)}
              >
                📞 Call
              </button>
              <button
                className="ch-btn ch-btn-secondary ch-btn-sm"
                style={{ flex: 1 }}
                onClick={() => window.open(`mailto:${doctor.email}`)}
              >
                ✉️ Email
              </button>
            </div>
            {onBookOP && (
              <button
                type="button"
                className="ch-btn ch-btn-primary ch-btn-sm"
                style={{ width: '100%' }}
                onClick={() => onBookOP(doctor.id)}
              >
                Book Offline / Online OP →
              </button>
            )}
          </div>

          {/* Map placeholder */}
          <div
            style={{
              width: '100%',
              height: 220,
              borderRadius: 14,
              background: 'var(--bg-surface)',
              border: '1px solid var(--ch-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-sec)',
              fontSize: 14,
              fontWeight: 500,
              gap: 8,
            }}
          >
            🗺️ Map view
          </div>
        </div>

        {/* RIGHT — Doctors at this hospital */}
        <div>
          <div
            className="ch-card"
            style={{ padding: 24 }}
          >
            <div
              style={{
                fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
                fontSize: 20,
                fontWeight: 600,
                color: 'var(--navy)',
                marginBottom: 20,
              }}
            >
              {hospitalDoctors.length} {hospitalDoctors.length === 1 ? 'doctor' : 'doctors'} at {doctor.hospital}
            </div>

            {/* All doctors registered at this hospital */}
            {hospitalDoctors.map((hospDoc, idx) => (
              <HospitalDoctorCompactRow
                key={hospDoc.id}
                doc={hospDoc}
                gradient={HERO_GRADIENTS[idx % HERO_GRADIENTS.length]}
                isCurrent={hospDoc.id === doctor.id}
                onClick={onSelectDoctor ? () => onSelectDoctor(hospDoc.id) : undefined}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── PHOTO GALLERY ─────────────────────────────────────────── */}
      <div style={{ marginBottom: 48 }}>
        <div
          style={{
            fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
            fontSize: 22,
            fontWeight: 600,
            color: 'var(--navy)',
            marginBottom: 16,
          }}
        >
          Gallery
        </div>
        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
          {GALLERY_COLORS.map((color, i) => (
            <div
              key={i}
              style={{
                width: 180,
                height: 120,
                borderRadius: 12,
                background: color,
                flexShrink: 0,
                border: '1px solid var(--ch-border)',
              }}
            />
          ))}
        </div>
      </div>

      {/* ── YOUR VISITS WITH THIS DOCTOR ─────────────────────────── */}
      <div>
        <div
          style={{
            fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
            fontSize: 22,
            fontWeight: 600,
            color: 'var(--navy)',
            marginBottom: 16,
          }}
        >
          Your visits with this doctor
        </div>

        {isAnjali ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Visit 1 */}
            <div
              className="ch-card"
              style={{
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: 'var(--text-sec)',
                    marginRight: 8,
                  }}
                >
                  14 Mar 2026
                </span>
                <span style={{ fontSize: 15, color: 'var(--text-primary)', fontWeight: 500 }}>
                  Fracture — right wrist
                </span>
              </div>
              <button className="ch-btn ch-btn-ghost ch-btn-sm" style={{ color: 'var(--navy)', fontWeight: 600 }} onClick={() => onViewRecord?.('rec-1')}>
                Open record →
              </button>
            </div>

            {/* Visit 2 */}
            <div
              className="ch-card"
              style={{
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: 'var(--text-sec)',
                    marginRight: 8,
                  }}
                >
                  12 Jan 2025
                </span>
                <span style={{ fontSize: 15, color: 'var(--text-primary)', fontWeight: 500 }}>
                  Skin rash
                </span>
              </div>
              <button className="ch-btn ch-btn-ghost ch-btn-sm" style={{ color: 'var(--navy)', fontWeight: 600 }} onClick={() => onViewRecord?.('rec-1')}>
                Open record →
              </button>
            </div>
          </div>
        ) : (
          <div
            className="ch-card"
            style={{
              padding: 32,
              textAlign: 'center',
              color: 'var(--text-sec)',
              fontSize: 15,
            }}
          >
            No visits recorded with this doctor yet.
          </div>
        )}
      </div>
    </div>
  )
}
