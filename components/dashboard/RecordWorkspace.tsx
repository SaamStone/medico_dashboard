'use client'

import { useMemo, useState, type FormEvent } from 'react'

export interface RecordWorkspaceItem {
  id: string
  category: string
  reason: string
  hospital: string
  date: string
  time?: string
  doctor?: string
  files: number
  needsReview?: boolean
  demoRecord?: boolean
  personName?: string
}

export type RecordEditableFields = Pick<RecordWorkspaceItem, 'reason' | 'hospital' | 'date' | 'time' | 'doctor' | 'personName'>

type ReportKind = 'original' | 'ocr' | 'extracted'

function FileGlyph({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>
}

function saveTextFile(filename: string, contents: string, mime = 'text/plain') {
  const blob = new Blob([contents], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function RecordWorkspace({
  record,
  onBack,
  onShare,
  onUpdate,
  backLabel = 'Back to records',
}: {
  record: RecordWorkspaceItem
  onBack: () => void
  onShare: () => void
  onUpdate: (record: RecordWorkspaceItem) => void
  backLabel?: string
}) {
  const [activeReport, setActiveReport] = useState<ReportKind>('original')
  const [editing, setEditing] = useState(false)
  const demo = !!record.demoRecord

  const reportText = useMemo(() => [
    `Chraka AI — OCR report preview`,
    `Status: ${demo ? 'Demo record; no source file is attached' : 'OCR service is not connected'}`,
    `Record: ${record.reason}`,
    `Provider: ${record.hospital}`,
    `Date: ${record.date}`,
    '',
    `No OCR text is available yet. Upload and securely store the original report, then connect an OCR service to generate a transcript.`,
  ].join('\n'), [demo, record.date, record.hospital, record.reason])

  const extractedJson = useMemo(() => JSON.stringify({
    record: {
      title: record.reason,
      provider: record.hospital,
      date: record.date,
      category: record.category,
      clinician: record.doctor || null,
    },
    extraction: {
      status: demo ? 'demo-no-source-file' : 'ocr-not-connected',
      fields: [],
      note: 'No clinical values have been extracted. Connect cloud storage and OCR before relying on this export.',
    },
  }, null, 2), [demo, record.category, record.date, record.doctor, record.hospital, record.reason])

  const downloadOcr = () => saveTextFile(`${record.id}-ocr-preview.txt`, reportText)
  const downloadExtracted = () => saveTextFile(`${record.id}-extracted-data.json`, extractedJson, 'application/json')

  return (
    <main className="ch-page ch-record-detail-page ch-record-workspace">
      <button className="ch-record-detail-back" onClick={onBack}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/><path d="M20 12H9"/></svg>
        {backLabel}
      </button>

      <header className="ch-record-detail-page-header">
        <div>
          <span className="ch-label">{record.category} record</span>
          <h1 className="ch-page-title">{record.reason}</h1>
          <p className="ch-page-subtitle">{record.personName ? `${record.personName} · ` : ''}{record.hospital} · {record.date}{record.time ? ` · ${record.time}` : ''}{record.doctor ? ` · ${record.doctor}` : ''}</p>
        </div>
        <div className="ch-record-detail-badges">
          <span className="ch-badge ch-badge-navy" style={{ textTransform: 'capitalize' }}>{record.category}</span>
          {record.needsReview && <span className="ch-badge ch-badge-amber">Needs review</span>}
          {demo && <span className="ch-badge ch-record-demo-badge">Demo record</span>}
        </div>
      </header>

      <div className="ch-record-workspace-toolbar">
        <div className="ch-record-storage-status">
          <span className="ch-record-status-dot" />
          <span>Share your health records with your care team</span>
        </div>
        <div className="ch-record-toolbar-actions">
        <button className="ch-btn ch-btn-secondary" onClick={() => setEditing(true)}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>
          Edit details
        </button>
        <button className="ch-btn ch-btn-primary" onClick={onShare}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4m0-11-6.8 4"/></svg>
          Share records
        </button>
        </div>
      </div>

      <section className="ch-record-report-card" aria-label="Record reports">
        <div className="ch-record-report-topline">
          <div>
            <p className="ch-record-section-kicker">Record reports</p>
            <h2>Original, OCR and extracted data</h2>
          </div>
          <span className="ch-record-file-count"><FileGlyph size={14}/>{record.files} {record.files === 1 ? 'file' : 'files'} listed</span>
        </div>

        <div className="ch-record-report-tabs" role="tablist" aria-label="Choose a report view">
          {([
            ['original', 'Original report'],
            ['ocr', 'OCR transcript'],
            ['extracted', 'Extracted data'],
          ] as const).map(([key, label]) => (
            <button key={key} id={`report-tab-${key}`} role="tab" aria-selected={activeReport === key} aria-controls="record-report-panel" className={`ch-record-report-tab${activeReport === key ? ' is-active' : ''}`} onClick={() => setActiveReport(key)}>
              {label}
            </button>
          ))}
        </div>

        <div id="record-report-panel" role="tabpanel" aria-labelledby={`report-tab-${activeReport}`} className="ch-record-report-panel">
          {activeReport === 'original' && (
            <div className="ch-record-report-empty">
              <div className="ch-record-empty-icon"><FileGlyph size={23}/></div>
              <h3>{demo ? 'No original report is attached' : 'Original file is not available here'}</h3>
              <p>{demo ? 'This sample record has no uploaded document to preview or download.' : 'The original report will appear once a private cloud storage provider is connected.'}</p>
              <button className="ch-btn ch-btn-secondary" disabled title="Original file is not attached">
                <FileGlyph size={14}/> Download original
              </button>
            </div>
          )}
          {activeReport === 'ocr' && (
            <div className="ch-record-text-report">
              <div className="ch-record-report-inline-head">
                <div><h3>OCR transcript</h3><span>Source-linked text from the original document</span></div>
                <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={downloadOcr}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></svg>Download OCR report</button>
              </div>
              <div className="ch-record-report-notice"><strong>Preview export only</strong><span>No document is attached, so no OCR has been performed. This downloadable note contains record metadata and the current processing status.</span></div>
              <pre>{reportText}</pre>
            </div>
          )}
          {activeReport === 'extracted' && (
            <div className="ch-record-text-report">
              <div className="ch-record-report-inline-head">
                <div><h3>Extracted data</h3><span>Structured values parsed from this report</span></div>
                <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={downloadExtracted}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></svg>Download extracted data</button>
              </div>
              <div className="ch-record-extraction-state">
                <div className="ch-record-empty-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16M4 10h16M4 15h10M4 20h7"/><circle cx="18" cy="17" r="3"/><path d="m20.2 19.2 1.3 1.3"/></svg></div>
                <h3>No clinical values extracted yet</h3>
                <p>After a source report is uploaded, Chraka AI can show detected values with their page and text source for review.</p>
                <span className="ch-record-not-connected-tag">OCR service not connected</span>
              </div>
              <pre className="ch-record-json-preview">{extractedJson}</pre>
            </div>
          )}
        </div>
      </section>

      <section className="ch-record-processing-card" aria-label="Record processing status">
        <div><span className="ch-record-section-kicker">Processing</span><h2>How these reports become available</h2></div>
        <ol>
          <li className="is-current"><span>01</span><div><strong>Original report</strong><small>{demo ? 'No source file attached' : 'Waiting for secure cloud storage'}</small></div></li>
          <li><span>02</span><div><strong>OCR transcript</strong><small>Waiting for an OCR service</small></div></li>
          <li><span>03</span><div><strong>Extracted data</strong><small>Values will need user review</small></div></li>
        </ol>
      </section>
      {editing && <EditRecordDialog record={record} onClose={() => setEditing(false)} onSave={(updated) => { onUpdate(updated); setEditing(false) }} />}
    </main>
  )
}

function dateInputValue(value: string) {
  const match = value.match(/(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/)
  const parsed = match ? new Date(`${match[1]} ${match[2]} ${match[3]}`) : new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`
}

function dateDisplayValue(value: string, fallback: string) {
  if (!value) return fallback
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day, 12)
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}

function timeInputValue(value = '') {
  const twelveHour = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (twelveHour) {
    let hour = Number(twelveHour[1]) % 12
    if (twelveHour[3].toUpperCase() === 'PM') hour += 12
    return `${String(hour).padStart(2, '0')}:${twelveHour[2]}`
  }
  return /^\d{2}:\d{2}$/.test(value) ? value : ''
}

function timeDisplayValue(value: string, fallback?: string) {
  if (!value) return fallback || ''
  const [hour, minute] = value.split(':').map(Number)
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`
}

function EditRecordDialog({ record, onClose, onSave }: { record: RecordWorkspaceItem; onClose: () => void; onSave: (record: RecordWorkspaceItem) => void }) {
  const [form, setForm] = useState({
    reason: record.reason,
    personName: record.personName || '',
    hospital: record.hospital,
    doctor: record.doctor || '',
    date: dateInputValue(record.date),
    time: timeInputValue(record.time),
  })

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({
      ...record,
      reason: form.reason.trim() || record.reason,
      personName: form.personName.trim() || record.personName || '',
      hospital: form.hospital.trim() || record.hospital,
      doctor: form.doctor.trim(),
      date: dateDisplayValue(form.date, record.date),
      time: timeDisplayValue(form.time, record.time),
    })
  }

  return (
    <div className="ch-backdrop" role="dialog" aria-modal="true" aria-labelledby="ch-edit-record-title" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <form className="ch-modal ch-record-edit-modal" onSubmit={submit}>
        <div className="ch-modal-header">
          <div><p className="ch-record-section-kicker">Record details</p><h2 className="ch-modal-title" id="ch-edit-record-title">Correct this record</h2></div>
          <button type="button" className="ch-modal-close" onClick={onClose} aria-label="Close edit record form"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button>
        </div>
        <p className="ch-record-edit-intro">Update details that were read incorrectly. Changes apply in this dashboard session.</p>
        <div className="ch-record-edit-grid">
          <label className="ch-record-edit-field ch-record-edit-wide"><span>Record name</span><input autoFocus required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></label>
          <label className="ch-record-edit-field"><span>Patient name</span><input value={form.personName} onChange={(e) => setForm({ ...form, personName: e.target.value })} placeholder="Add or correct a name" /></label>
          <label className="ch-record-edit-field"><span>Doctor or specialist</span><input value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} placeholder="Doctor name" /></label>
          <label className="ch-record-edit-field ch-record-edit-wide"><span>Clinic, hospital, or lab</span><input value={form.hospital} onChange={(e) => setForm({ ...form, hospital: e.target.value })} /></label>
          <label className="ch-record-edit-field"><span>Record date</span><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
          <label className="ch-record-edit-field"><span>Record time</span><input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></label>
        </div>
        <div className="ch-record-edit-note">Corrections stay in this dashboard preview. Secure record saving across devices needs a connected records service.</div>
        <div className="ch-record-edit-actions"><button type="button" className="ch-btn ch-btn-secondary" onClick={onClose}>Cancel</button><button type="submit" className="ch-btn ch-btn-primary">Save changes</button></div>
      </form>
    </div>
  )
}

const SHARE_EXPIRY_OPTIONS = [
  { value: '1-hour', label: '1 hour' },
  { value: '1-day', label: '24 hours' },
  { value: '7-days', label: '7 days' },
  { value: '30-days', label: '30 days' },
  { value: 'custom', label: 'Set a custom time' },
  { value: 'never', label: 'No time limit' },
] as const

export function ShareRecordDialog({ record, onClose }: { record: RecordWorkspaceItem; onClose: () => void }) {
  const [expiry, setExpiry] = useState<(typeof SHARE_EXPIRY_OPTIONS)[number]['value']>('7-days')
  const [customAmount, setCustomAmount] = useState('2')
  const [customUnit, setCustomUnit] = useState('days')
  const demo = !!record.demoRecord

  return (
    <div className="ch-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose() }} role="dialog" aria-modal="true" aria-labelledby="ch-share-dialog-title">
      <div className="ch-modal ch-share-record-modal">
        <div className="ch-modal-header">
          <div><p className="ch-record-section-kicker">Secure sharing</p><h2 className="ch-modal-title" id="ch-share-dialog-title">Share this record</h2></div>
          <button className="ch-modal-close" onClick={onClose} aria-label="Close share dialog"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button>
        </div>
        <div className="ch-share-record-summary"><span className="ch-share-record-file"><FileGlyph size={17}/></span><div><strong>{record.reason}</strong><span>{record.hospital} · {record.date}</span></div></div>

        <div className="ch-share-control-group">
          <span className="ch-share-control-label">Link expires</span>
          <select value={expiry} onChange={(e) => setExpiry(e.target.value as typeof expiry)} aria-label="Link expiration">
            {SHARE_EXPIRY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          {expiry === 'custom' && <div className="ch-share-custom-expiry"><input type="number" min="1" max="365" value={customAmount} onChange={(e) => setCustomAmount(e.target.value)} aria-label="Custom expiration amount"/><select value={customUnit} onChange={(e) => setCustomUnit(e.target.value)} aria-label="Custom expiration unit"><option value="hours">hours</option><option value="days">days</option><option value="weeks">weeks</option></select></div>}
          {expiry === 'never' && <p className="ch-share-warning">A link without an expiry stays accessible until you revoke it.</p>}
        </div>

        <div className="ch-share-includes">
          <span className="ch-share-control-label">Shared with the link</span>
          <label><input type="checkbox" defaultChecked/> Original report</label>
          <label><input type="checkbox" defaultChecked/> OCR transcript</label>
          <label><input type="checkbox" defaultChecked/> Extracted data</label>
        </div>

        <div className="ch-share-unavailable" role="status">
          <strong>{demo ? 'Sample record only' : 'Share your health records'}</strong>
          <p>{demo ? 'Choose which reports to share and set a time limit. This sample has no source documents, so connect private storage and secure sharing before sharing real health records.' : 'Choose which reports to share and set a time limit. Secure sharing will be available once private storage and link services are connected. Nothing has been uploaded or shared.'}</p>
        </div>

        <div className="ch-share-dialog-footer"><span>WhatsApp · Gmail · Telegram · Other apps</span><button className="ch-btn ch-btn-primary" disabled title="Connect secure cloud sharing first">Create secure link</button></div>
      </div>
    </div>
  )
}
