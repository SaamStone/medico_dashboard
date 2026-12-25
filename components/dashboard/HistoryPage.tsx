'use client'

import { useState, useEffect } from 'react'
import { HISTORY_ENTRIES, DOCTORS } from '@/components/dashboard/data'

interface HistoryPageProps {
  onViewRecord: (recordId: string) => void
  onViewDoctor: (doctorId: string) => void
  searchQuery?: string
  onSearchQueryChange?: (q: string) => void
  deletedRecordIds?: string[]
}

export default function HistoryPage({
  onViewRecord,
  onViewDoctor,
  searchQuery = '',
  onSearchQueryChange,
  deletedRecordIds = [],
}: HistoryPageProps) {
  const [selectedDoctor, setSelectedDoctor] = useState<typeof DOCTORS[0] | null>(null)
  const [localQuery, setLocalQuery] = useState('')
  const [showScrollTop, setShowScrollTop] = useState(false)

  const activeQuery = onSearchQueryChange ? searchQuery : localQuery
  const setActiveQuery = onSearchQueryChange ?? setLocalQuery
  const visibleHistory = HISTORY_ENTRIES.filter((entry) => !deletedRecordIds.includes(entry.recordId))
  const confirmed = visibleHistory.filter((entry) => !entry.needsReview)

  const filtered = activeQuery.trim()
    ? visibleHistory.filter((e) => {
        const tokens = activeQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)
        const haystack = `${e.hospital} ${e.reason} ${e.recordName} ${e.visitDate} ${e.addedOn} ${e.addedBy} ${e.doctor?.name ?? ''} ${e.doctor?.specialty.join(' ') ?? ''}`.toLowerCase()
        return tokens.every((t) => haystack.includes(t))
      })
    : visibleHistory

  const totalDoctors = new Set(visibleHistory.filter(e => e.doctor).map(e => e.doctor?.id)).size

  // Watch the content-area scroll container (not window)
  useEffect(() => {
    const contentArea = document.querySelector('.ch-content-area') as HTMLElement | null
    if (!contentArea) return
    const onScroll = () => setShowScrollTop(contentArea.scrollTop > 300)
    contentArea.addEventListener('scroll', onScroll)
    return () => contentArea.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = () => {
    const contentArea = document.querySelector('.ch-content-area') as HTMLElement | null
    contentArea?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="ch-page ch-history-page" style={{ paddingBottom: 96 }}>
      {/* "Viewing" badge */}
      <div style={{ marginBottom: 24 }}>
        <span className="ch-badge ch-badge-navy">Viewing: Ravi (You)</span>
        <span style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--text-sec)', marginLeft: 10 }}>Built from your confirmed records.</span>
      </div>

      {/* Summary strip */}
      <div className="ch-summary-strip" style={{ marginTop: 0 }}>
        <div className="ch-summary-item">
          <div className="ch-summary-value">{totalDoctors}</div>
          <div className="ch-label">Doctors consulted</div>
        </div>
        <div className="ch-summary-item">
          <div className="ch-summary-value">{confirmed.length}</div>
          <div className="ch-label">Total visits</div>
        </div>
        <div className="ch-summary-item">
          <div className="ch-summary-value" style={{ fontSize: 20 }}>14 Mar 2026</div>
          <div className="ch-label">Last visit</div>
        </div>
      </div>

      {/* Filter row */}
      <div className="ch-history-filters" style={{ marginTop: 24, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 180 }}>
          <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-sec)', pointerEvents: 'none' }}
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            style={{ width: '100%', height: 36, paddingLeft: 32, paddingRight: 12, fontSize: 13, border: '1px solid var(--ch-border)', borderRadius: 8, background: 'var(--bg-card)', fontFamily: 'inherit', outline: 'none', color: 'var(--text-primary)' }}
            placeholder="Filter by doctor, hospital, disease, date or time…"
            value={activeQuery}
            onChange={e => setActiveQuery(e.target.value)}
          />
        </div>
        {['Specialty', 'Hospital', 'Year', 'Date range'].map(f => (
          <button key={f} className="ch-chip">{f} ▾</button>
        ))}
        <button className="ch-chip">Sort: Recently added ▾</button>
      </div>

      {/* Feed */}
      <div style={{ marginTop: 40 }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--text-sec)' }}>
            <div style={{ fontSize: 16, marginBottom: 8 }}>No history matches your search.</div>
          </div>
        )}

        {filtered.map((entry, i) => {
          const isNewDate = i === 0 || filtered[i - 1].dateHeading !== entry.dateHeading
          const initials = entry.doctor ? entry.doctor.name.split(' ').map(n => n[0]).join('').slice(0, 2) : '?'
          return (
            <div key={entry.id}>
              {isNewDate && (
                <div className="ch-sticky-heading">
                  <span>{entry.dateHeading}</span>
                  <span style={{ color: 'var(--gold)', fontWeight: 600, marginLeft: 'auto', marginRight: 12, letterSpacing: 0 }}>
                    {filtered.filter(e => e.dateHeading === entry.dateHeading).length} record{filtered.filter(e => e.dateHeading === entry.dateHeading).length !== 1 ? 's' : ''} added
                  </span>
                </div>
              )}
              <div className={`ch-history-entry${entry.needsReview ? ' needs-review' : ''}`}>
                {/* Avatar */}
                {entry.doctor ? (
                  <div
                    className="ch-history-avatar-placeholder"
                    style={{ background: 'linear-gradient(135deg,#0B2F3A,#14566A)', color: '#fff', cursor: 'pointer', flexShrink: 0 }}
                    onClick={() => setSelectedDoctor(DOCTORS.find(d => d.id === entry.doctor?.id) ?? null)}
                  >
                    {initials}
                  </div>
                ) : (
                  <div className="ch-history-avatar-placeholder" style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', flexShrink: 0 }}>—</div>
                )}

                {/* Main content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {entry.needsReview && (
                    <div style={{ marginBottom: 8 }}>
                      <span className="ch-badge ch-badge-amber">Needs review</span>
                    </div>
                  )}
                  {entry.doctor ? (
                    <>
                      <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 18, color: 'var(--navy)', cursor: 'pointer', marginBottom: 2 }}
                        onClick={() => setSelectedDoctor(DOCTORS.find(d => d.id === entry.doctor?.id) ?? null)}>
                        {entry.doctor.name}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 4 }}>
                        {entry.doctor.qualifications} · {entry.doctor.specialty.join(', ')}
                      </div>
                    </>
                  ) : (
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                      {entry.hospital.split(',')[0]}
                      <span style={{ fontSize: 12, color: 'var(--text-sec)', marginLeft: 8, fontWeight: 400 }}>Not listed on Chraka AI</span>
                    </div>
                  )}
                  <div style={{ fontSize: 14, color: 'var(--text-primary)', marginBottom: 8 }}>{entry.hospital}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 8 }}>{entry.recordName}</div>
                  <span className="ch-badge ch-badge-navy">{entry.reason}</span>

                  <div className="ch-history-meta-grid" style={{ marginTop: 14 }}>
                    <div className="ch-history-meta-item">
                      <div className="ch-history-meta-label">Visit date</div>
                      <div className="ch-history-meta-value">{entry.visitDate}</div>
                    </div>
                    <div className="ch-history-meta-item">
                      <div className="ch-history-meta-label">Added on</div>
                      <div className="ch-history-meta-value">{entry.addedOn}</div>
                    </div>
                    <div className="ch-history-meta-item">
                      <div className="ch-history-meta-label">Added by</div>
                      <div className="ch-history-meta-value">{entry.addedBy}</div>
                    </div>
                  </div>
                </div>

                {/* Open record — aligned to top-right, no overlap */}
                <div style={{ flexShrink: 0, alignSelf: 'flex-start' }}>
                  <button className="ch-btn ch-btn-ghost" onClick={() => onViewRecord(entry.recordId)} style={{ whiteSpace: 'nowrap', padding: '0 4px' }}>
                    Open record →
                  </button>
                </div>
              </div>
            </div>
          )
        })}

        {filtered.length > 0 && (
          <div style={{ textAlign: 'center', paddingTop: 40, fontSize: 14, fontStyle: 'italic', color: 'var(--text-sec)' }}>
            You&apos;ve reached the beginning of your history.
          </div>
        )}
      </div>

      {/* Doctor side panel */}
      {selectedDoctor && (
        <>
          <div className="ch-backdrop" onClick={() => setSelectedDoctor(null)} />
          <div className="ch-side-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 22, color: 'var(--navy)' }}>{selectedDoctor.name}</h2>
              <button className="ch-modal-close" onClick={() => setSelectedDoctor(null)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <div style={{ display: 'flex', gap: 16, marginBottom: 20, alignItems: 'center' }}>
              <div style={{ width: 72, height: 72, borderRadius: 12, background: 'linear-gradient(135deg,#0B2F3A,#14566A)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 22 }}>
                {selectedDoctor.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--navy)' }}>{selectedDoctor.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{selectedDoctor.qualifications}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                  {selectedDoctor.specialty.map(s => <span key={s} className="ch-badge ch-badge-navy">{s}</span>)}
                </div>
              </div>
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-primary)', marginBottom: 4 }}>{selectedDoctor.hospital}</div>
            <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 20 }}>{selectedDoctor.location}</div>

            <h3 style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 18, color: 'var(--navy)', marginBottom: 14 }}>All visits</h3>
            {visibleHistory.filter(e => e.doctor?.id === selectedDoctor.id).map(e => (
              <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--ch-border)' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--navy)' }}>{e.visitDate}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{e.reason}</div>
                </div>
                <button className="ch-btn ch-btn-ghost ch-btn-sm" onClick={() => { onViewRecord(e.recordId); setSelectedDoctor(null) }}>Open →</button>
              </div>
            ))}

            <div style={{ marginTop: 24 }}>
              <button className="ch-btn ch-btn-primary" style={{ width: '100%' }} onClick={() => { onViewDoctor(selectedDoctor.id); setSelectedDoctor(null) }}>
                View full profile
              </button>
            </div>
          </div>
        </>
      )}

      {/* Back to top — only shown after scrolling, inside content flow so it never overlaps */}
      {showScrollTop && (
        <button
          className="ch-btn ch-btn-primary"
          style={{ position: 'fixed', bottom: 32, right: 40, width: 44, height: 44, padding: 0, borderRadius: '50%', zIndex: 150, opacity: 0.92 }}
          onClick={scrollToTop}
          title="Back to top"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="18 15 12 9 6 15"/></svg>
        </button>
      )}
    </div>
  )
}
