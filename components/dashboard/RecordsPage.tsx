'use client'

import { useState, useRef, useEffect } from 'react'
import { RECORDS, FAMILY_RECORDS, FAMILY_MEMBERS, OWNER, PRESCRIPTIONS, STORAGE_USED_GB, STORAGE_TOTAL_GB } from '@/components/dashboard/data'
import type { BannerSlide } from '@/components/dashboard/data'
import Banner from '@/components/dashboard/Banner'
import { matchesTokens } from '@/components/dashboard/searchIndex'
import type { RecordWorkspaceItem } from '@/components/dashboard/RecordWorkspace'

// ─── Types ───────────────────────────────────────────────────────────────────

type RecordEntry = typeof RECORDS[number] | typeof FAMILY_RECORDS[number]
type PrescriptionEntry = typeof PRESCRIPTIONS[number]
type AnyRecordEntry = RecordWorkspaceItem

interface RecordsPageProps {
  onViewRecord: (recordId: string) => void
  onShareRecord: (recordId: string) => void
  externalShowModal?: boolean
  onExternalModalClose?: () => void
  onAddRecordClick?: () => void
  familyMemberName?: string | null
  onBackToAllRecords?: () => void
  slides: BannerSlide[]
  searchQuery?: string
  onClearSearch?: () => void
  recordOverrides?: Record<string, Partial<RecordWorkspaceItem>>
  deletedRecordIds?: string[]
  uploadedRecords?: RecordWorkspaceItem[]
  onAddFiles?: (files: File[], personName: string, category: string) => void
}

// ─── Thumbnail colour map (by category) ──────────────────────────────────────

const THUMB_COLORS: Record<string, string> = {
  hospital:     '#D4E8EF',
  lab:          '#D4EBE0',
  dental:       '#EDE9D4',
  eye:          '#E4D4EB',
  prescription: '#D4DEF0',
}

// ─── Banner slides ────────────────────────────────────────────────────────────

const BANNER_SLIDES = [
  {
    headline: 'Full-body diagnostics in one visit',
    desc:     'Thyrocare — lab packages from ₹499',
    btnText:  'Book a test',
    bgColor:  '#0D3D4A',
  },
  {
    headline: 'Award-winning dental care',
    desc:     'Clove Dental, Banjara Hills — now accepting walk-ins',
    btnText:  'Find a clinic',
    bgColor:  '#1A4A3A',
  },
  {
    headline: 'See clearly with LASIK',
    desc:     "Dr. Agarwal's Eye Hospital — free consultation this month",
    btnText:  'Learn more',
    bgColor:  '#2D3E50',
  },
]

// ─── Record Card ─────────────────────────────────────────────────────────────

function RecordCard({
  record,
  featured = false,
  needsReview = false,
  onView,
  onShare,
}: {
  record: AnyRecordEntry
  featured?: boolean
  needsReview?: boolean
  onView: () => void
  onShare: () => void
}) {
  const thumbColor = THUMB_COLORS[record.category] ?? '#EEF2F2'

  return (
    <article className={`ch-record-card${featured ? ' featured' : ''}`}>
      {/* Thumbnail — coloured placeholder div */}
      <div
        className="ch-record-thumb"
        style={{ background: thumbColor }}
        aria-hidden="true"
      >
        {/* Category icon hint */}
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0.35,
          }}
        >
          {record.category === 'hospital' && (
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0B2F3A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
          )}
          {record.category === 'lab' && (
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0B2F3A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 3H15M12 3V9M9 9L4 19H20L15 9"/>
            </svg>
          )}
          {record.category === 'dental' && (
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0B2F3A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2C8 2 5 5 5 8c0 2 1 4 2 5l1 9h1l1-5 2 2 2-2 1 5h1l1-9c1-1 2-3 2-5 0-3-3-6-7-6z"/>
            </svg>
          )}
          {record.category === 'eye' && (
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0B2F3A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          )}
          {record.category === 'prescription' && (
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0B2F3A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="8" y1="13" x2="16" y2="13"/>
              <line x1="8" y1="17" x2="13" y2="17"/>
            </svg>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="ch-record-body">
        {/* Needs review badge */}
        {needsReview && (
          <div style={{ marginBottom: 8 }}>
            <span className="ch-badge ch-badge-amber">⚠ Check details</span>
          </div>
        )}

        {'demoRecord' in record && record.demoRecord && <div style={{ marginBottom: 7 }}><span className="ch-badge" style={{ background: '#eef2f0', color: '#5e6b67' }}>Demo record</span></div>}

        <div className="ch-record-date">{record.date}{'time' in record && record.time ? ` · ${record.time}` : ''}</div>
        <div className="ch-record-hospital">{record.hospital}</div>

        {record.doctor && (
          <div className="ch-record-doctor">{record.doctor}</div>
        )}

        {/* Reason chip + file count */}
        <div className="ch-record-footer">
          <span className="ch-badge ch-badge-navy">{record.reason}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
            </svg>
            {record.files} {record.files === 1 ? 'file' : 'files'}
          </span>
        </div>
      </div>

      {/* Hover action buttons */}
      <div className="ch-record-card-actions">
        <button
          className="ch-btn ch-btn-primary ch-btn-sm"
          style={{ flex: 1 }}
          onClick={(e) => { e.stopPropagation(); onView(); }}
        >
          Open
        </button>
        <button
          className="ch-btn ch-btn-secondary ch-btn-sm"
          style={{ flex: 1 }}
          onClick={(e) => { e.stopPropagation(); onShare(); }}
        >
          Share
        </button>
      </div>
    </article>
  )
}

// ─── Row Section ──────────────────────────────────────────────────────────────

function RowSection({
  title,
  records,
  featuredFirst = false,
  grid = false,
  needsReviewAll = false,
  onViewRecord,
  onShareRecord,
  onAddRecordClick,
}: {
  title: string
  records: AnyRecordEntry[]
  featuredFirst?: boolean
  grid?: boolean
  needsReviewAll?: boolean
  onViewRecord: (id: string) => void
  onShareRecord: (id: string) => void
  onAddRecordClick?: () => void
}) {
  if (records.length === 0) return null

  return (
    <section className={`ch-row-section${grid ? ' ch-row-section-grid' : ''}`}>
      <div className="ch-row-header">
        <div>
          <h2 className="ch-row-title">{title}</h2>
          <p className="ch-row-sub">{records.length} record{records.length !== 1 ? 's' : ''}</p>
        </div>
        {onAddRecordClick && (
          <button type="button" className="ch-btn ch-btn-primary ch-row-add-record" onClick={onAddRecordClick}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add record
          </button>
        )}
      </div>
      <div className={`ch-row-scroll${grid ? ' ch-record-grid' : ''}`}>
        {records.map((rec, idx) => (
          <RecordCard
            key={rec.id}
            record={rec}
            featured={featuredFirst && idx === 0}
            needsReview={needsReviewAll ? !!rec.needsReview : false}
            onView={() => onViewRecord(rec.id)}
            onShare={() => onShareRecord(rec.id)}
          />
        ))}
      </div>
    </section>
  )
}

// ─── Add Record Modal ─────────────────────────────────────────────────────────

function AddRecordModal({ onClose, onAddFiles }: { onClose: () => void; onAddFiles: (files: File[], personName: string, category: string) => void }) {
  const [mode, setMode] = useState<'choose' | 'upload' | 'camera'>('choose')
  const [recordOwner, setRecordOwner] = useState(OWNER.name)
  const [recordCategory, setRecordCategory] = useState('hospital')
  const [dragging, setDragging] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [uploadNotice, setUploadNotice] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const selectFiles = (files: File[]) => {
    const valid = files.filter(file => /\.(pdf|jpe?g|png)$/i.test(file.name) && file.size <= 20 * 1024 * 1024)
    setSelectedFiles(previous => [...previous, ...valid])
    setUploadNotice(valid.length === files.length ? '' : 'Only PDF, JPG and PNG files up to 20 MB can be added.')
  }

  const storagePercent = (STORAGE_USED_GB / STORAGE_TOTAL_GB) * 100

  return (
    <div
      className="ch-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label="Add a record"
    >
      <div className="ch-modal">
        {/* Header */}
        <div className="ch-modal-header">
          <div>
            {mode !== 'choose' && (
              <button
                onClick={() => setMode('choose')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-sec)', fontSize: 13, marginBottom: 4, padding: 0, display: 'flex', alignItems: 'center', gap: 4 }}
              >
                ← Back
              </button>
            )}
            <h2 className="ch-modal-title">
              {mode === 'choose' && 'Add a record'}
              {mode === 'upload' && 'Upload files'}
              {mode === 'camera' && 'Scan with camera'}
            </h2>
          </div>
          <button className="ch-modal-close" onClick={onClose} aria-label="Close modal">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Choose mode */}
        {mode === 'choose' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <button
              onClick={() => setMode('upload')}
              style={{
                padding: '32px 24px',
                border: '1.5px solid var(--ch-border)',
                borderRadius: 14,
                background: 'var(--bg-card)',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--navy)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--ch-border)'; }}
            >
              <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'center' }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--navy)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--navy)', marginBottom: 4 }}>Upload files</div>
              <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>PDF, JPG, PNG up to 20 MB</div>
            </button>

            <button
              onClick={() => setMode('camera')}
              style={{
                padding: '32px 24px',
                border: '1.5px solid var(--ch-border)',
                borderRadius: 14,
                background: 'var(--bg-card)',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--navy)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--ch-border)'; }}
            >
              <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'center' }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--navy)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
              </div>
              <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--navy)', marginBottom: 4 }}>Scan with camera</div>
              <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>Capture a document with your camera</div>
            </button>
          </div>
        )}

        {/* Upload mode */}
        {mode === 'upload' && (
          <div>
            <div className="ch-record-cloud-notice" role="status">
              Add reports and scans for this dashboard session. The original files will appear in each record’s Original report tab.
            </div>
            <label style={{ display: 'grid', gap: 8, marginBottom: 18, color: 'var(--text-primary)', fontSize: 13, fontWeight: 600 }}>
              Save records to
              <select
                value={recordOwner}
                onChange={(event) => setRecordOwner(event.target.value)}
                style={{ width: '100%', minHeight: 44, padding: '0 12px', border: '1px solid var(--ch-border)', borderRadius: 9, background: 'var(--bg-card)', color: 'var(--text-primary)', font: 'inherit' }}
              >
                <option value={OWNER.name}>My records ({OWNER.name})</option>
                {FAMILY_MEMBERS.map((member) => <option key={member.id} value={member.name}>{member.name} ({member.relationship})</option>)}
              </select>
            </label>
            <label style={{ display: 'grid', gap: 8, marginBottom: 18, color: 'var(--text-primary)', fontSize: 13, fontWeight: 600 }}>
              Save as
              <select
                value={recordCategory}
                onChange={(event) => setRecordCategory(event.target.value)}
                style={{ width: '100%', minHeight: 44, padding: '0 12px', border: '1px solid var(--ch-border)', borderRadius: 9, background: 'var(--bg-card)', color: 'var(--text-primary)', font: 'inherit' }}
              >
                <option value="hospital">Health check-up</option>
                <option value="eye">Eye or lens</option>
                <option value="lab">Lab report</option>
                <option value="other">Other record</option>
              </select>
            </label>
            {/* Drag/drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); selectFiles(Array.from(e.dataTransfer.files)); }}
              onClick={() => fileRef.current?.click()}
              style={{
                border: `2px dashed ${dragging ? 'var(--navy)' : 'var(--ch-border)'}`,
                borderRadius: 14,
                padding: '48px 24px',
                textAlign: 'center',
                cursor: 'pointer',
                background: dragging ? 'rgba(11,47,58,0.03)' : 'var(--bg-surface)',
                transition: 'border-color 0.2s, background 0.2s',
                marginBottom: 24,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-sec)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <p style={{ fontWeight: 600, color: 'var(--navy)', marginBottom: 4 }}>
                Drop files here or <span style={{ color: 'var(--gold)', textDecoration: 'underline' }}>browse</span>
              </p>
              <p style={{ fontSize: 13, color: 'var(--text-sec)' }}>PDF, JPG, PNG — up to 20 MB per file</p>
              <input ref={fileRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png" style={{ display: 'none' }}
                onChange={(e) => { if (e.target.files) selectFiles(Array.from(e.target.files)); e.target.value = '' }} />
            </div>

            {/* Selected files list */}
            {selectedFiles.length > 0 && (
              <div style={{ marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selectedFiles.map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-surface)', borderRadius: 8, fontSize: 13 }}>
                    <span style={{ color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '80%' }}>{f.name}</span>
                    <button onClick={() => setSelectedFiles(prev => prev.filter((_, j) => j !== i))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-sec)', fontSize: 16, lineHeight: 1, flexShrink: 0 }}>×</button>
                  </div>
                ))}
              </div>
            )}

            {/* Storage meter */}
            <div style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--ch-border)',
              borderRadius: 10,
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-sec)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12H2M22 12a10 10 0 11-20 0 10 10 0 0120 0z"/>
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83"/>
              </svg>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 6 }}>
                  Storage: {STORAGE_USED_GB} GB of {STORAGE_TOTAL_GB} GB used
                </div>
                <div style={{ height: 4, background: 'var(--ch-border)', borderRadius: 2, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${storagePercent}%`,
                      background: 'var(--navy)',
                      borderRadius: 2,
                    }}
                  />
                </div>
              </div>
              <span style={{ fontSize: 12, color: 'var(--text-sec)', whiteSpace: 'nowrap' }}>
                {(STORAGE_TOTAL_GB - STORAGE_USED_GB).toFixed(1)} GB free
              </span>
            </div>

            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button className="ch-btn ch-btn-secondary" onClick={onClose}>Cancel</button>
              <button className="ch-btn ch-btn-primary"
                disabled={selectedFiles.length === 0}
                onClick={() => { if (selectedFiles.length > 0) onAddFiles(selectedFiles, recordOwner, recordCategory) }}>
                {selectedFiles.length > 0 ? `Save ${selectedFiles.length} file${selectedFiles.length !== 1 ? 's' : ''}` : 'Select files first'}
              </button>
            </div>
            {uploadNotice && <p className="ch-record-upload-notice" role="alert">{uploadNotice}</p>}
          </div>
        )}

        {/* Camera mode */}
        {mode === 'camera' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--ch-border)',
              borderRadius: 14,
              padding: '64px 32px',
              marginBottom: 24,
            }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-sec)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
              </div>
              <p style={{ color: 'var(--text-sec)', fontSize: 14 }}>
                Camera access is available on mobile devices.<br />Open Chraka AI on your phone to scan a document.
              </p>
            </div>
            <button className="ch-btn ch-btn-secondary" onClick={onClose}>Close</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Records Page ─────────────────────────────────────────────────────────────

export default function RecordsPage({
  onViewRecord,
  onShareRecord,
  externalShowModal,
  onExternalModalClose,
  onAddRecordClick,
  familyMemberName = null,
  onBackToAllRecords,
  slides,
  searchQuery = '',
  onClearSearch,
  recordOverrides,
  deletedRecordIds = [],
  uploadedRecords = [],
  onAddFiles,
}: RecordsPageProps) {
  const [showModal, setShowModal] = useState(false)

  // Sync external trigger (button in TopHeader) with local modal state
  useEffect(() => {
    if (externalShowModal) {
      setShowModal(true)
      onExternalModalClose?.()
    }
  }, [externalShowModal, onExternalModalClose])

  // Filter records & prescriptions by Records-section search query, newest first
  const matchesRecord = (r: AnyRecordEntry) =>
    matchesTokens(`${r.hospital} ${r.doctor} ${r.reason} ${r.date} ${r.category}`, searchQuery)

  const sorted = [...uploadedRecords, ...RECORDS].filter((record) => !deletedRecordIds.includes(record.id)).map((record) => ({ ...record, ...recordOverrides?.[record.id] }))
    .filter((record) => !record.personName || record.personName === OWNER.name)
    .filter(matchesRecord)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const filteredPrescriptions = PRESCRIPTIONS.filter((record) => !deletedRecordIds.includes(record.id)).map((record) => ({ ...record, ...recordOverrides?.[record.id] })).filter(matchesRecord)
  const familyMemberRecords = [...FAMILY_RECORDS, ...uploadedRecords]
    .filter((record) => !deletedRecordIds.includes(record.id))
    .map((record) => ({ ...record, ...recordOverrides?.[record.id] }))
    .filter(record => record.personName === familyMemberName)

  const needsReview     = sorted.filter((r) => r.needsReview)
  const hospitalVisits  = sorted.filter((r) => r.category === 'hospital')
  const labReports      = sorted.filter((r) => r.category === 'lab')
  const dental          = sorted.filter((r) => r.category === 'dental')
  const eyeAndLens      = sorted.filter((r) => r.category === 'eye')
  const otherRecords    = sorted.filter((r) => r.category === 'other')
  const totalMatches    = sorted.length + filteredPrescriptions.length

  return (
    <>
      <div className={`ch-page${familyMemberName ? ' ch-family-records-page' : ''}`}>
        {familyMemberName ? <>
          <div className="ch-page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
            <div>
              <h1 className="ch-page-title">{familyMemberName}&rsquo;s records</h1>
              <p className="ch-page-subtitle">Records saved in this family profile. Demo examples are labeled.</p>
            </div>
            <button className="ch-btn ch-btn-secondary" onClick={onBackToAllRecords}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/><path d="M20 12H9"/></svg>
              Back to family
            </button>
          </div>
          {familyMemberRecords.length > 0 ? <RowSection
            title="Family records"
            records={familyMemberRecords}
            grid
            onViewRecord={onViewRecord}
            onShareRecord={onShareRecord}
          /> : <div className="ch-card" style={{ padding: 32, color: 'var(--text-sec)' }}>No records are linked to this family profile yet.</div>}
        </> : <>
        {/* Banner — straight after top header, no search bar */}
        <div style={{ marginBottom: 0 }}>
          <Banner slides={slides} />
        </div>
        {/* Active Records filter status */}
        {searchQuery.trim() && (
          <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="ch-badge ch-badge-navy">
              Showing {totalMatches} record{totalMatches !== 1 ? 's' : ''} for &ldquo;{searchQuery.trim()}&rdquo;
            </span>
            {onClearSearch && (
              <button type="button" className="ch-btn ch-btn-ghost ch-btn-sm" onClick={onClearSearch}>
                Clear filter
              </button>
            )}
          </div>
        )}

        {searchQuery.trim() && totalMatches === 0 && (
          <div className="ch-card" style={{ marginTop: 24, padding: 40, textAlign: 'center', color: 'var(--text-sec)' }}>
            No records match &ldquo;{searchQuery.trim()}&rdquo;.
          </div>
        )}

        {/* Record rows */}
        <RowSection
          title="Needs review"
          records={needsReview}
          needsReviewAll
          onViewRecord={onViewRecord}
          onShareRecord={onShareRecord}
        />

        <RowSection
          title="Recent records"
          records={sorted}
          featuredFirst
          onViewRecord={onViewRecord}
          onShareRecord={onShareRecord}
          onAddRecordClick={onAddRecordClick}
        />

        <RowSection
          title="Hospital visits"
          records={hospitalVisits}
          onViewRecord={onViewRecord}
          onShareRecord={onShareRecord}
        />

        <RowSection
          title="Lab reports"
          records={labReports}
          onViewRecord={onViewRecord}
          onShareRecord={onShareRecord}
        />

        <RowSection
          title="Dental"
          records={dental}
          onViewRecord={onViewRecord}
          onShareRecord={onShareRecord}
        />

        <RowSection
          title="Eye and lens"
          records={eyeAndLens}
          onViewRecord={onViewRecord}
          onShareRecord={onShareRecord}
        />

        <RowSection
          title="Prescriptions"
          records={filteredPrescriptions}
          onViewRecord={onViewRecord}
          onShareRecord={onShareRecord}
        />

        <RowSection
          title="Other records"
          records={otherRecords}
          onViewRecord={onViewRecord}
          onShareRecord={onShareRecord}
        />
        </>}
      </div>

      {/* Add Record Modal */}
      {showModal && <AddRecordModal onClose={() => setShowModal(false)} onAddFiles={(files, personName, category) => { onAddFiles?.(files, personName, category); setShowModal(false) }} />}
    </>
  )
}

