'use client'

import { useMemo, useState } from 'react'

export interface RecordWorkspaceItem {
  id: string
  category: string
  reason: string
  hospital: string
  date: string
  doctor?: string
  files: number
  needsReview?: boolean
  demoRecord?: boolean
  personName?: string
}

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
  backLabel = 'Back to records',
}: {
  record: RecordWorkspaceItem
  onBack: () => void
  onShare: () => void
  backLabel?: string
}) {
  const [activeReport, setActiveReport] = useState<ReportKind>('original')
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
          <p className="ch-page-subtitle">{record.hospital} · {record.date}{record.doctor ? ` · ${record.doctor}` : ''}</p>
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
        <button className="ch-btn ch-btn-primary" onClick={onShare}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4m0-11-6.8 4"/></svg>
          Share records
        </button>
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
    </main>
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

