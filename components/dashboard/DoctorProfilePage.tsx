'use client'

import { useState, useEffect } from 'react'
import type { Plan } from './data'
import { CURRENT_PLAN, DOCTOR_OP_META } from './data'
import { useDirectoryData } from './directoryStore'
import type { DirectoryDoctor } from './directoryStore'
import { useDoctorPhoto } from './doctorPhotoStore'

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

export default function DoctorProfilePage({ doctorId, onBack, onSelectDoctor, onViewRecord, onBookOP }: DoctorProfilePageProps) {
  const { doctors } = useDirectoryData()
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
  const opMeta = DOCTOR_OP_META[doctor.id] ?? { consultationFee: 600, supportsOnline: true, supportsOffline: true }
  const consultModeText =
    opMeta.supportsOnline && opMeta.supportsOffline
      ? 'in-person or online OP consultations'
      : opMeta.supportsOffline
      ? 'in-person clinic visits'
      : 'online consultations'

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

      {/* ── HERO (Warm consultation welcome + properly proportioned framed portrait) ─ */}
      <div
        style={{
          minHeight: 288,
          borderRadius: 20,
          background: heroGradient,
          position: 'relative',
          overflow: 'hidden',
          padding: '34px 40px',
          marginBottom: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 32,
          flexWrap: 'wrap',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 82% 28%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 54%), linear-gradient(120deg, rgba(6,28,35,0.45) 0%, rgba(6,28,35,0.12) 100%)',
            pointerEvents: 'none',
          }}
        />

        {/* Left — Warm consultation message & display actions */}
        <div style={{ position: 'relative', zIndex: 1, flex: '1 1 420px', maxWidth: 660 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.74)',
              marginBottom: 10,
            }}
          >
            {doctor.specialty.join(' · ')} · {doctor.hospital}
          </div>

          <h1
            style={{
              fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
              fontSize: 42,
              fontWeight: 600,
              color: '#FFFFFF',
              lineHeight: 1.08,
              margin: '0 0 12px',
            }}
          >
            Welcome to my consultation
          </h1>

          <p
            style={{
              fontSize: 15,
              lineHeight: 1.6,
              color: 'rgba(255,255,255,0.86)',
              margin: '0 0 18px',
              maxWidth: 560,
            }}
          >
            Unhurried care tailored around your health history and records — available for{' '}
            {consultModeText} at {doctor.hospital}, {doctor.location}.
          </p>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 22,
              color: '#FFFFFF',
              fontSize: 14,
            }}
          >
            <span style={{ fontWeight: 600 }}>{doctor.name}</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span style={{ color: 'rgba(255,255,255,0.78)', fontSize: 13 }}>{doctor.qualifications}</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span style={{ color: 'rgba(255,255,255,0.86)', fontSize: 13 }}>₹{opMeta.consultationFee} OP fee</span>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {onBookOP && (
              <button
                type="button"
                className="ch-banner-btn"
                style={{
                  background: '#FFFFFF',
                  color: '#0B2F3A',
                  border: 'none',
                  padding: '0 22px',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  borderRadius: 999,
                  height: 42,
                }}
                onClick={() => onBookOP(doctor.id)}
              >
                Book OP consultation →
              </button>
            )}
            <a
              href={`tel:${doctor.phone}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                height: 42,
                padding: '0 18px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.28)',
                color: '#FFFFFF',
                fontSize: 13.5,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Call clinic
            </a>
            <a
              href={`mailto:${doctor.email}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                height: 42,
                padding: '0 18px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.28)',
                color: '#FFFFFF',
                fontSize: 13.5,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Mail
            </a>
          </div>
        </div>

        {/* Right — Clean framed doctor portrait in natural vertical proportions */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            width: 176,
            height: 218,
            borderRadius: 16,
            overflow: 'hidden',
            flexShrink: 0,
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.26)',
            boxShadow: '0 14px 32px rgba(5,20,26,0.28)',
          }}
        >
          {photoSrc && !imgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoSrc}
              alt={doctor.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 20%',
                display: 'block',
              }}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
                fontSize: 40,
                fontWeight: 600,
              }}
            >
              {doctor.name.replace(/^Dr\.\s+/i, '').slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>
      </div>

      {/* ── TWO-COLUMN BODY ──────────────────────────────────────── */}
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
