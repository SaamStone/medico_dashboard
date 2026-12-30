'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  OWNER,
  FAMILY_MEMBERS,
  DOCTOR_OP_META,
  OP_PLATFORM_FEE_INR,
  OP_TIME_SLOTS,
  CURRENT_PLAN,
} from './data'
import type { OPBooking, OPMode, Plan } from './data'
import { useDirectoryData } from './directoryStore'
import { usePartnerDiscounts, findRuleForTarget, resolveDiscountForPlan } from './discountStore'
import PlanDiscountBanner from './PlanDiscountBanner'
import { matchesTokens } from './searchIndex'

interface BookOPPageProps {
  currentPlan?: Plan
  preselectedDoctorId?: string | null
  searchQuery?: string
  onClearSearch?: () => void
  bookings: OPBooking[]
  onProceedToPayment: (booking: OPBooking) => void
  onCancelBooking: (bookingId: string) => void
}

type BookingStep = 1 | 2 | 3
type ViewTab = 'book' | 'bookings'

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function formatDateLabel(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0')
  const mon = MONTH_NAMES[date.getMonth()].slice(0, 3)
  const yr = date.getFullYear()
  return `${day} ${mon} ${yr}`
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export default function BookOPPage({
  currentPlan = CURRENT_PLAN,
  preselectedDoctorId,
  searchQuery = '',
  onClearSearch,
  bookings,
  onProceedToPayment,
  onCancelBooking,
}: BookOPPageProps) {
  const { doctors, hospitals } = useDirectoryData()
  const discountRules = usePartnerDiscounts()
  const registeredHospitalNames = useMemo(() => {
    const names = new Set<string>(hospitals.map((h) => h.name))
    doctors.forEach((d) => names.add(d.hospital))
    return Array.from(names)
  }, [hospitals, doctors])

  const specialistFilterOptions = useMemo(() => {
    const specs = new Set<string>()
    doctors.forEach((d) => d.specialty.forEach((s) => {
      if (s !== 'Paediatrics' && s !== 'Child care') specs.add(s)
    }))
    return ['All specialists', 'Paediatrics & Child care', ...Array.from(specs)]
  }, [doctors])

  const today = useMemo(() => startOfDay(new Date()), [])
  const defaultDate = useMemo(() => {
    const d = new Date(today)
    d.setDate(d.getDate() + 1)
    return d
  }, [today])

  const [tab, setTab] = useState<ViewTab>('book')
  const [step, setStep] = useState<BookingStep>(1)
  const [mode, setMode] = useState<OPMode>('offline')
  const [hospitalFilter, setHospitalFilter] = useState('All registered hospitals')
  const [specialtyFilter, setSpecialtyFilter] = useState('All specialists')
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    preselectedDoctorId || doctors[0]?.id || 'doc-1'
  )

  const [calendarMonth, setCalendarMonth] = useState<Date>(
    new Date(defaultDate.getFullYear(), defaultDate.getMonth(), 1)
  )
  const [selectedDate, setSelectedDate] = useState<Date>(defaultDate)
  const [selectedTime, setSelectedTime] = useState<string>('10:15 AM')
  const [patientName, setPatientName] = useState<string>(`${OWNER.name} (You)`)
  const [reason, setReason] = useState<string>('')

  useEffect(() => {
    if (preselectedDoctorId && doctors.some((d) => d.id === preselectedDoctorId)) {
      setSelectedDoctorId(preselectedDoctorId)
      const meta = DOCTOR_OP_META[preselectedDoctorId]
      if (meta && mode === 'online' && !meta.supportsOnline) {
        setMode('offline')
      }
      setTab('book')
      setStep(2)
    }
  }, [preselectedDoctorId, mode, doctors])

  const eligibleDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      const meta = DOCTOR_OP_META[doc.id] ?? { consultationFee: 500, supportsOnline: true, supportsOffline: true }
      if (mode === 'online' && !meta.supportsOnline) return false
      if (mode === 'offline' && !meta.supportsOffline) return false
      if (hospitalFilter !== 'All registered hospitals' && doc.hospital !== hospitalFilter) return false
      if (specialtyFilter !== 'All specialists') {
        if (specialtyFilter === 'Paediatrics & Child care') {
          if (!doc.specialty.some((s) => s === 'Paediatrics' || s === 'Child care')) return false
        } else if (!doc.specialty.includes(specialtyFilter)) {
          return false
        }
      }
      if (
        searchQuery.trim() &&
        !matchesTokens(
          `${doc.name} ${doc.specialty.join(' ')} ${doc.hospital} ${doc.location} ${doc.qualifications}`,
          searchQuery
        )
      ) {
        return false
      }
      return true
    })
  }, [doctors, mode, hospitalFilter, specialtyFilter, searchQuery])

  useEffect(() => {
    if (eligibleDoctors.length > 0 && !eligibleDoctors.some((d) => d.id === selectedDoctorId)) {
      setSelectedDoctorId(eligibleDoctors[0].id)
    }
  }, [eligibleDoctors, selectedDoctorId])

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId) ?? eligibleDoctors[0] ?? doctors[0]
  const selectedMeta = DOCTOR_OP_META[selectedDoctor.id] ?? {
    consultationFee: 500,
    supportsOnline: true,
    supportsOffline: true,
  }

  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear()
    const month = calendarMonth.getMonth()
    const firstWeekday = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells: (Date | null)[] = []
    for (let i = 0; i < firstWeekday; i++) cells.push(null)
    for (let day = 1; day <= daysInMonth; day++) cells.push(new Date(year, month, day))
    return cells
  }, [calendarMonth])

  const canGoPrevMonth =
    calendarMonth.getFullYear() > today.getFullYear() ||
    (calendarMonth.getFullYear() === today.getFullYear() &&
      calendarMonth.getMonth() > today.getMonth())

  const shiftMonth = (delta: number) => {
    setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1))
  }

  const consultationFee = selectedMeta.consultationFee
  const payableNow =
    mode === 'online' ? consultationFee + OP_PLATFORM_FEE_INR : OP_PLATFORM_FEE_INR

  const handleBookAndPay = () => {
    const booking: OPBooking = {
      id: `op-${Date.now()}`,
      mode,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      specialty: selectedDoctor.specialty.join(', '),
      hospital: selectedDoctor.hospital,
      location: selectedDoctor.location,
      patientName,
      dateLabel: formatDateLabel(selectedDate),
      timeSlot: selectedTime,
      reason: reason.trim() || 'General OP consultation',
      consultationFee,
      platformFee: OP_PLATFORM_FEE_INR,
      totalPayable: payableNow,
      status: 'Payment pending',
    }
    onProceedToPayment(booking)
  }

  const patientOptions = [
    `${OWNER.name} (You)`,
    ...FAMILY_MEMBERS.map((m) => `${m.name} (${m.relationship})`),
  ]

  return (
    <div className="ch-page" style={{ maxWidth: 1040 }}>
      {/* Clean top toolbar: Mode toggle + View switch */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 24,
        }}
      >
        {/* Segmented Offline / Online pill */}
        <div
          style={{
            display: 'inline-flex',
            background: 'var(--bg-surface)',
            border: '1px solid var(--ch-border)',
            borderRadius: 999,
            padding: 4,
            gap: 4,
          }}
        >
          {(
            [
              { id: 'offline' as OPMode, label: 'Offline OP · Hospital' },
              { id: 'online' as OPMode, label: 'Online OP · Video' },
            ]
          ).map((opt) => {
            const active = mode === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMode(opt.id)
                  setTab('book')
                }}
                style={{
                  height: 36,
                  padding: '0 18px',
                  borderRadius: 999,
                  border: 'none',
                  background: active ? 'var(--navy)' : 'transparent',
                  color: active ? '#fff' : 'var(--text-sec)',
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'background 0.15s, color 0.15s',
                }}
              >
                {opt.label}
              </button>
            )
          })}
        </div>

        {/* Right: Bookings pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>
            Registered hospitals &amp; specialists
          </span>
          {bookings.length > 0 && (
            <button
              type="button"
              className={`ch-chip${tab === 'bookings' ? ' active' : ''}`}
              onClick={() => setTab((t) => (t === 'bookings' ? 'book' : 'bookings'))}
            >
              My bookings ({bookings.length})
            </button>
          )}
        </div>
      </div>

      {/* ── VIEW: MY BOOKINGS ─────────────────────────────────────── */}
      {tab === 'bookings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2
              style={{
                fontFamily: "'Cormorant Garamond','Lora',Georgia,serif",
                fontSize: 26,
                fontWeight: 600,
                color: 'var(--navy)',
              }}
            >
              Your OP bookings
            </h2>
            <button
              type="button"
              className="ch-btn ch-btn-secondary ch-btn-sm"
              onClick={() => {
                setTab('book')
                setStep(1)
              }}
            >
              + Book another OP
            </button>
          </div>

          {bookings.map((b) => (
            <div
              key={b.id}
              className="ch-card"
              style={{
                padding: '20px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontSize: 20, fontWeight: 600, color: 'var(--navy)' }}>
                    {b.doctorName}
                  </span>
                  <span className="ch-badge ch-badge-navy" style={{ fontSize: 11 }}>
                    {b.mode === 'online' ? 'Online OP' : 'Offline OP'}
                  </span>
                  <span className="ch-badge ch-badge-amber" style={{ fontSize: 11 }}>{b.status}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>
                  {b.specialty} · {b.hospital}, {b.location}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500, marginTop: 4 }}>
                  {b.dateLabel} at {b.timeSlot} · Patient: {b.patientName}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="ch-btn ch-btn-primary ch-btn-sm"
                  onClick={() => onProceedToPayment(b)}
                >
                  Proceed to Payment
                </button>
                <button
                  type="button"
                  className="ch-btn ch-btn-ghost ch-btn-sm"
                  style={{ color: 'var(--ch-error)' }}
                  onClick={() => {
                    onCancelBooking(b.id)
                    if (bookings.length <= 1) setTab('book')
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── VIEW: 3-STEP BOOKING FLOW ─────────────────────────────── */}
      {tab === 'book' && (
        <>
          {/* Stepper bar */}
          <div
            style={{
              display: 'flex',
              gap: 8,
              borderBottom: '1px solid var(--ch-border)',
              marginBottom: 28,
            }}
          >
            {(
              [
                { num: 1 as BookingStep, label: '1. Doctor & hospital' },
                { num: 2 as BookingStep, label: '2. Date & time' },
                { num: 3 as BookingStep, label: '3. Confirm & pay' },
              ]
            ).map((item) => {
              const active = step === item.num
              const completed = step > item.num
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => setStep(item.num)}
                  style={{
                    position: 'relative',
                    padding: '12px 18px',
                    background: 'none',
                    border: 'none',
                    fontSize: 14,
                    fontWeight: active ? 600 : 500,
                    color: active ? 'var(--navy)' : completed ? 'var(--gold)' : 'var(--text-sec)',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.label}
                  {active && (
                    <span
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: -1,
                        height: 2,
                        background: 'var(--navy)',
                      }}
                    />
                  )}
                </button>
              )
            })}
          </div>

          {/* ── STEP 1: CHOOSE REGISTERED DOCTOR / HOSPITAL / SPECIALIST ── */}
          {step === 1 && (
            <div>
              {/* Compact filter row */}
              <div
                style={{
                  display: 'flex',
                  gap: 12,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  marginBottom: 20,
                }}
              >
                <select
                  aria-label="Filter by registered hospital"
                  className="ch-input"
                  style={{ width: 'auto', minWidth: 210, height: 38, fontSize: 13 }}
                  value={hospitalFilter}
                  onChange={(e) => setHospitalFilter(e.target.value)}
                >
                  <option value="All registered hospitals">All registered hospitals</option>
                  {registeredHospitalNames.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>

                <select
                  aria-label="Filter by specialist"
                  className="ch-input"
                  style={{ width: 'auto', minWidth: 190, height: 38, fontSize: 13 }}
                  value={specialtyFilter}
                  onChange={(e) => setSpecialtyFilter(e.target.value)}
                >
                  {specialistFilterOptions.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>

                {searchQuery.trim() && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="ch-badge ch-badge-navy">Filter: &ldquo;{searchQuery.trim()}&rdquo;</span>
                    {onClearSearch && (
                      <button type="button" className="ch-btn ch-btn-ghost ch-btn-sm" onClick={onClearSearch}>
                        Clear
                      </button>
                    )}
                  </div>
                )}

                <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--text-sec)' }}>
                  {eligibleDoctors.length} registered {eligibleDoctors.length === 1 ? 'doctor' : 'doctors'}
                </span>
              </div>

              {eligibleDoctors.length === 0 ? (
                <div className="ch-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-sec)' }}>
                  No registered doctors match the selected filters for {mode === 'online' ? 'Online OP' : 'Offline OP'}.
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: 16,
                  }}
                >
                  {eligibleDoctors.map((doc) => {
                    const isSelected = doc.id === selectedDoctor.id
                    const meta = DOCTOR_OP_META[doc.id] ?? { consultationFee: 500, supportsOnline: true, supportsOffline: true }
                    const initials = doc.name.split(' ').map((n) => n[0]).join('').slice(0, 2)
                    return (
                      <div
                        key={doc.id}
                        className="ch-card"
                        style={{
                          padding: 20,
                          border: `1.5px solid ${isSelected ? 'var(--navy)' : 'var(--ch-border)'}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 12,
                          transition: 'border-color 0.15s',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: '50%',
                              background: isSelected ? 'var(--navy)' : 'var(--bg-surface)',
                              color: isSelected ? '#fff' : 'var(--navy)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 13,
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {initials}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontSize: 19, fontWeight: 600, color: 'var(--navy)', lineHeight: 1.2 }}>
                              {doc.name}
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>
                              {doc.qualifications}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {doc.specialty.map((s) => (
                            <span key={s} className="ch-badge ch-badge-navy" style={{ fontSize: 11 }}>{s}</span>
                          ))}
                        </div>

                        <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                          {doc.hospital} · <span style={{ color: 'var(--text-sec)' }}>{doc.location}</span>
                        </div>

                        <div
                          style={{
                            marginTop: 'auto',
                            paddingTop: 12,
                            borderTop: '1px solid var(--ch-border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 10,
                          }}
                        >
                          <div>
                            <div style={{ fontSize: 11, color: 'var(--text-sec)' }}>OP Fee</div>
                            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--navy)' }}>₹{meta.consultationFee}</div>
                          </div>
                          <button
                            type="button"
                            className={`ch-btn ch-btn-sm ${isSelected ? 'ch-btn-primary' : 'ch-btn-secondary'}`}
                            onClick={() => {
                              setSelectedDoctorId(doc.id)
                              setStep(2)
                            }}
                          >
                            Select &amp; pick slot →
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── STEP 2: PICK DATE & TIME FROM CALENDAR ── */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Selected doctor strip */}
              <div
                className="ch-card"
                style={{
                  padding: '14px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  background: 'var(--bg-surface)',
                }}
              >
                <div style={{ fontSize: 14 }}>
                  <strong style={{ color: 'var(--navy)' }}>{selectedDoctor.name}</strong>
                  <span style={{ color: 'var(--text-sec)' }}>
                    {' '}· {selectedDoctor.specialty.join(', ')} · {selectedDoctor.hospital} ·{' '}
                    {mode === 'online' ? 'Online OP' : 'Offline OP'}
                  </span>
                </div>
                <button
                  type="button"
                  className="ch-btn ch-btn-ghost ch-btn-sm"
                  onClick={() => setStep(1)}
                >
                  Change doctor
                </button>
              </div>

              {/* Clean Calendar + Time Slots */}
              <div className="ch-card" style={{ padding: 28 }}>
                <div className="ch-op-schedule-grid">
                  {/* Calendar */}
                  <div style={{ background: 'var(--bg-surface)', borderRadius: 12, padding: 18, border: '1px solid var(--ch-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                      <button
                        type="button"
                        onClick={() => shiftMonth(-1)}
                        disabled={!canGoPrevMonth}
                        aria-label="Previous month"
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: '1px solid var(--ch-border)',
                          background: 'var(--bg-card)',
                          color: canGoPrevMonth ? 'var(--navy)' : 'var(--ch-border)',
                          cursor: canGoPrevMonth ? 'pointer' : 'not-allowed',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        ‹
                      </button>
                      <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--navy)', whiteSpace: 'nowrap' }}>
                        {MONTH_NAMES[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
                      </span>
                      <button
                        type="button"
                        onClick={() => shiftMonth(1)}
                        aria-label="Next month"
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: '1px solid var(--ch-border)',
                          background: 'var(--bg-card)',
                          color: 'var(--navy)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        ›
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 8 }}>
                      {WEEKDAYS.map((wd) => (
                        <div key={wd} style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: 'var(--text-sec)', textTransform: 'uppercase' }}>
                          {wd}
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
                      {calendarCells.map((cell, idx) => {
                        if (!cell) return <div key={`empty-${idx}`} />
                        const isPast = cell.getTime() < today.getTime()
                        const isSelected = isSameDay(cell, selectedDate)
                        const isToday = isSameDay(cell, today)
                        return (
                          <button
                            key={cell.toISOString()}
                            type="button"
                            disabled={isPast}
                            onClick={() => setSelectedDate(cell)}
                            style={{
                              height: 36,
                              borderRadius: 8,
                              border: isToday && !isSelected ? '1px solid var(--gold)' : 'none',
                              background: isSelected ? 'var(--navy)' : 'transparent',
                              color: isSelected ? '#fff' : isPast ? 'var(--ch-border)' : 'var(--text-primary)',
                              fontSize: 13,
                              fontWeight: isSelected || isToday ? 600 : 500,
                              fontFamily: 'inherit',
                              cursor: isPast ? 'not-allowed' : 'pointer',
                            }}
                          >
                            {cell.getDate()}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    {(Object.entries(OP_TIME_SLOTS) as [string, readonly string[]][]).map(([period, slots]) => (
                      <div key={period}>
                        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', marginBottom: 8 }}>
                          {period}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {slots.map((slot) => {
                            const active = selectedTime === slot
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setSelectedTime(slot)}
                                style={{
                                  padding: '8px 14px',
                                  borderRadius: 8,
                                  border: `1px solid ${active ? 'var(--navy)' : 'var(--ch-border)'}`,
                                  background: active ? 'var(--navy)' : 'var(--bg-card)',
                                  color: active ? '#fff' : 'var(--text-primary)',
                                  fontSize: 13,
                                  fontWeight: 500,
                                  fontFamily: 'inherit',
                                  cursor: 'pointer',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {slot}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step 2 footer */}
                <div
                  style={{
                    marginTop: 24,
                    paddingTop: 20,
                    borderTop: '1px solid var(--ch-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <button type="button" className="ch-btn ch-btn-secondary ch-btn-sm" onClick={() => setStep(1)}>
                    ← Back
                  </button>
                  <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>
                    Selected: <strong style={{ color: 'var(--navy)' }}>{formatDateLabel(selectedDate)} · {selectedTime}</strong>
                  </div>
                  <button type="button" className="ch-btn ch-btn-primary ch-btn-sm" onClick={() => setStep(3)}>
                    Continue →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 3: PRIVILEGE OFFER, PATIENT DETAILS & OP SUMMARY ── */}
          {step === 3 && (() => {
            const hospObj = hospitals.find(
              (h) => h.name.trim().toLowerCase() === selectedDoctor.hospital.trim().toLowerCase()
            )
            const docRule = findRuleForTarget(discountRules, 'doctor', selectedDoctor.id, selectedDoctor.name)
            const hospRule = findRuleForTarget(discountRules, 'hospital', hospObj?.id ?? '', selectedDoctor.hospital)
            const docResolved = resolveDiscountForPlan(docRule, currentPlan)
            const hospResolved = resolveDiscountForPlan(hospRule, currentPlan)
            const useHosp =
              hospRule &&
              hospRule.enabled &&
              ((hospResolved?.discountPercent ?? 0) > (docResolved?.discountPercent ?? 0) || !docRule?.enabled)
            const bannerRule = useHosp ? hospRule : docRule ?? hospRule
            const bannerProvider = useHosp ? selectedDoctor.hospital : selectedDoctor.name
            if (!bannerRule || !bannerRule.enabled) return null
            return (
              <PlanDiscountBanner rule={bannerRule} currentPlan={currentPlan} providerName={bannerProvider} />
            )
          })()}

          {step === 3 && (
            <div className="ch-op-grid-2" style={{ gap: 24, alignItems: 'start' }}>
              {/* Patient details */}
              <div className="ch-card" style={{ padding: 28 }}>
                <p className="ch-label">Patient details</p>
                <h2
                  style={{
                    fontFamily: "'Cormorant Garamond','Lora',Georgia,serif",
                    fontSize: 24,
                    fontWeight: 600,
                    color: 'var(--navy)',
                    marginBottom: 18,
                  }}
                >
                  Who is visiting?
                </h2>

                <div className="ch-form-group">
                  <label className="ch-label-text" htmlFor="ch-op-patient">Patient</label>
                  <select
                    id="ch-op-patient"
                    className="ch-input"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                  >
                    {patientOptions.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div className="ch-form-group" style={{ marginBottom: 0 }}>
                  <label className="ch-label-text" htmlFor="ch-op-reason">Reason / symptoms (optional)</label>
                  <input
                    id="ch-op-reason"
                    className="ch-input"
                    type="text"
                    placeholder="e.g. Follow-up, skin check, fever"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>
              </div>

              {/* OP Summary */}
              <div className="ch-card" style={{ padding: 28 }}>
                <p className="ch-label">OP Summary</p>
                <h2
                  style={{
                    fontFamily: "'Cormorant Garamond','Lora',Georgia,serif",
                    fontSize: 24,
                    fontWeight: 600,
                    color: 'var(--navy)',
                    marginBottom: 16,
                  }}
                >
                  Review &amp; confirm
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, marginBottom: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span style={{ color: 'var(--text-sec)' }}>OP Mode</span>
                    <span className="ch-badge ch-badge-navy">{mode === 'online' ? 'Online OP' : 'Offline OP'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span style={{ color: 'var(--text-sec)' }}>Doctor</span>
                    <strong style={{ color: 'var(--navy)', textAlign: 'right' }}>{selectedDoctor.name}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span style={{ color: 'var(--text-sec)' }}>Hospital</span>
                    <span style={{ textAlign: 'right' }}>{selectedDoctor.hospital}, {selectedDoctor.location}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>Schedule</span>
                    <strong style={{ color: 'var(--navy)', textAlign: 'right', whiteSpace: 'nowrap' }}>{formatDateLabel(selectedDate)} · {selectedTime}</strong>
                  </div>
                </div>

                <div
                  style={{
                    padding: '14px 0',
                    borderTop: '1px solid var(--ch-border)',
                    borderBottom: '1px solid var(--ch-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    fontSize: 13,
                    marginBottom: 18,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span style={{ color: 'var(--text-sec)' }}>
                      Consultation fee {mode === 'offline' ? '(payable at hospital)' : ''}
                    </span>
                    <strong style={{ color: 'var(--navy)' }}>₹{consultationFee}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <button type="button" className="ch-btn ch-btn-primary" style={{ width: '100%' }} onClick={handleBookAndPay}>
                    Proceed to Payment →
                  </button>
                  <button type="button" className="ch-btn ch-btn-secondary" style={{ width: '100%' }} onClick={() => setStep(2)}>
                    ← Back
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
