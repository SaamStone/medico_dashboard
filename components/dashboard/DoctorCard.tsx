'use client'

import { useState, useEffect } from 'react'
import type { DirectoryDoctor } from './directoryStore'
import { useDoctorPhoto } from './doctorPhotoStore'
import type { ResolvedPlanDiscount } from './discountStore'
import { PhotoDiscountLabel } from './PlanDiscountBanner'

type Doctor = DirectoryDoctor

// Gradient palettes for each doctor index
const PHOTO_GRADIENTS = [
  'linear-gradient(135deg, #0B2F3A 0%, #1A6B6B 100%)',   // 0 — teal
  'linear-gradient(135deg, #1A2C3A 0%, #2D5A8E 100%)',   // 1 — blue
  'linear-gradient(135deg, #2A1A3A 0%, #6B3A6B 100%)',   // 2 — purple
  'linear-gradient(135deg, #1A3A2A 0%, #2D7A5A 100%)',   // 3 — green
  'linear-gradient(135deg, #3A1A1A 0%, #8E3A3A 100%)',   // 4 — crimson
  'linear-gradient(135deg, #1A2A3A 0%, #2D4A7A 100%)',   // 5 — navy blue
  'linear-gradient(135deg, #2A2A1A 0%, #7A6A2D 100%)',   // 6 — olive
  'linear-gradient(135deg, #0B2F3A 0%, #3A6B5A 100%)',   // 7 — sea green
]

interface DoctorCardProps {
  doctor: Doctor
  onClick: () => void
  index?: number
  isSaved?: boolean
  onToggleSaved?: (doctorId: string) => void
  discount?: ResolvedPlanDiscount | null
}

export default function DoctorCard({ doctor, onClick, index = 0, isSaved = false, onToggleSaved, discount }: DoctorCardProps) {
  const gradient = PHOTO_GRADIENTS[index % PHOTO_GRADIENTS.length]
  const { photoSrc } = useDoctorPhoto(doctor.id, doctor.photo)
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    setImgFailed(false)
  }, [photoSrc])

  return (
    <div className="ch-doctor-card" onClick={onClick} role="button" tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick() }}>

      {/* Top 60% — image behind doctor details (managed by Founders Dashboard) */}
      <div className="ch-doctor-photo-wrap" style={{ background: gradient }}>
        {photoSrc && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoSrc}
            alt={doctor.name}
            className="ch-doctor-photo"
            style={{ objectPosition: 'center 20%' }}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div
            className="ch-doctor-photo"
            style={{ background: gradient }}
            aria-hidden="true"
          />
        )}
        {/* Dark gradient overlay from bottom */}
        <div className="ch-doctor-photo-gradient" />

        <PhotoDiscountLabel discount={discount} />

        {onToggleSaved && (
          <button
            type="button"
            className={`ch-doctor-save${isSaved ? ' is-saved' : ''}`}
            aria-label={`${isSaved ? 'Remove' : 'Save'} ${doctor.name} ${isSaved ? 'from' : 'to'} your saved doctors`}
            aria-pressed={isSaved}
            onClick={(e) => { e.stopPropagation(); onToggleSaved(doctor.id) }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.9L12 3z"/></svg>
          </button>
        )}

        {/* Name + qualifications over photo */}
        <div className="ch-doctor-name-over">
          <div className="ch-doctor-quals-over">{doctor.qualifications}</div>
          <div
            className="ch-doctor-name-over-name"
            style={{ fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif" }}
          >
            {doctor.name}
          </div>
        </div>
      </div>

      {/* Bottom 40% — white info area */}
      <div className="ch-doctor-body">
        {/* Specialty chips */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {doctor.specialty.map((s) => (
            <span
              key={s}
              className="ch-badge ch-badge-navy"
              style={{ fontSize: 12 }}
            >
              {s}
            </span>
          ))}
        </div>

        {/* Hospital name */}
        <div style={{ fontSize: 14, fontWeight: 600, color: '#11181C', lineHeight: 1.3 }}>
          {doctor.hospital}
        </div>

        {/* Location + distance */}
        <div className="ch-doctor-location">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
          <span>{doctor.distance} · {doctor.location}</span>
        </div>

        {/* Action buttons — removed per design; only "View profile" on hover */}
        {/* View profile — always visible, becomes a full button on hover via CSS */}
        <button
          className="ch-view-profile"
          onClick={(e) => { e.stopPropagation(); onClick() }}
        >
          View profile →
        </button>
      </div>
    </div>
  )
}
