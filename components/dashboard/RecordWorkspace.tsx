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
  ocrText?: string
  originalReportUrl?: string
  originalReportType?: 'pdf' | 'image'
  originalReportName?: string
}

export type RecordEditableFields = Pick<RecordWorkspaceItem, 'reason' | 'hospital' | 'date' | 'time' | 'doctor' | 'personName'>


const clinicalSections = [
  { key: 'findings', title: 'Key findings', pattern: /^(?:important (?:details|findings)|clinical findings|findings|diagnos(?:is|es)|impression|observations?|results?|assessment|symptoms?)$/i },
  { key: 'treatment', title: 'Treatment details', pattern: /^(?:treatment(?: details| plan)?|care plan|procedures?|plan|management)$/i },
  { key: 'medications', title: 'Medicines prescribed', pattern: /^(?:medications?(?: prescribed)?|medicines?(?: prescribed)?|prescriptions?|rx)$/i },
  { key: 'specialists', title: 'Specialist consultations', pattern: /^(?:specialists?(?: needed| to consult)?|referrals?|refer to|consultations?|consult)$/i },
  { key: 'tests', title: 'Tests & measurements', pattern: /^(?:lab(?:oratory)? results?|test results?|investigations?|vitals?|vital signs|measurements?|blood tests?|test values?)$/i },
  { key: 'followup', title: 'Follow-up & instructions', pattern: /^(?:follow[ -]?up(?: instructions)?|next visit|instructions?|advice|recommendations?|discharge instructions?)$/i },
  { key: 'other', title: 'Other report details', pattern: /^(?:notes?|clinical history|history|reason for visit|complaints?|examination)$/i },
] as const

type ClinicalKey = typeof clinicalSections[number]['key']
type ClinicalEntry = { text: string; line: number }

// Group only wording present in the source. Unrecognized text stays in the
// additional-details group so it can be reviewed without clinical inference.
function extractClinicalSections(source: string) {
  const result: Record<ClinicalKey, ClinicalEntry[]> = {
    findings: [], treatment: [], medications: [], specialists: [], tests: [], followup: [], other: [],
  }
  let current: ClinicalKey = 'other'
  const seen = new Set<string>()
  source.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim().replace(/^(?:[•*]|\d+[.)])\s*/, '')
    if (!line) { if (current !== 'medications') current = 'other'; return }
    const parts = line.match(/^([^:–—]{1,55})\s*[:–—]\s*(.*)$/)
    const heading = (parts?.[1] || line).trim()
    const section = clinicalSections.find(item => item.pattern.test(heading))
    if (section) {
      current = section.key
      const value = parts?.[2]?.trim()
      if (value) add(current, value, index + 1)
      return
    }
    // Keep separately printed dose and timing lines with the preceding medicine.
    if (current === 'medications' && result.medications.length && /^(?:(?:dose|dosage|strength|route|frequency|timing|schedule|duration|directions|instructions|sig)\s*[:–—]|\d+(?:\.\d+)?\s*[-–—]\s*\d+(?:\.\d+)?\s*[-–—]\s*\d+)/i.test(line)) {
      result.medications[result.medications.length - 1].text += '\n' + line
      return
    }
    // A medicine row can contain labeled fields after a pipe. Its colon
    // belongs to the field, not to a new report section.
    if (current === 'medications' && /^[^|]+\|\s*(?:dose|dosage|strength|route|frequency|timing|schedule|duration|directions|instructions|sig)\s*:/i.test(line)) {
      add('medications', line, index + 1)
      return
    }
    // Skip administrative identifiers and page furniture.
    if (/^(?:patient(?: name| id)?|name|age|sex|gender|dob|date(?: of birth)?|hospital|clinic|doctor|dr\.?|provider|report id|page)\s*[:–—]/i.test(line) || /^page\s+\d+(?:\s+of\s+\d+)?$/i.test(line)) {
      current = 'other'
      return
    }
    // Lab rows often have their own labels, such as “Glucose: 92 mg/dL”.
    // Keep them in the results section instead of treating each label as a heading.
    if (current === 'tests' || /^(?:fasting (?:blood |plasma )?(?:glucose|sugar)|(?:blood |plasma )?glucose|blood sugar|hba1c|hemoglobin|haemoglobin|creatinine|cholesterol|triglycerides|platelets|wbc|rbc)\b/i.test(line)) {
      add('tests', line, index + 1)
      return
    }
    if (parts) current = 'other'
    add(current, line, index + 1)
  })
  function add(key: ClinicalKey, text: string, line: number) {
    const identity = key + ':' + text.toLowerCase().replace(/\s+/g, ' ')
    if (key === 'medications' || !seen.has(identity)) {
      seen.add(identity)
      result[key].push({ text, line })
    }
  }
  return result
}

// Display only timing explicitly present in the source. Numeric schedules are
// kept verbatim because their time slots can vary between prescriptions.
function reportedMedicationTiming(text: string) {
  const numeric = text.match(/\b\d+(?:\.\d+)?\s*[-–—]\s*\d+(?:\.\d+)?\s*[-–—]\s*\d+(?:\.\d+)?(?:\s*[-–—]\s*\d+(?:\.\d+)?)?\b/)
  if (numeric) return { value: numeric[0], numeric: true }
  const written = text.match(/\b(?:once|twice|three times|four times)\s+(?:a day|per day|daily)\b|\bevery\s+\d+\s*(?:hours?|hrs?)\b|\b(?:morning|afternoon|evening|night|bedtime)(?:\s*(?:and|&)\s*(?:morning|afternoon|evening|night|bedtime))?\b|\b(?:once|twice|three times|four times)\s+daily\b/i)
  return written ? { value: written[0], numeric: false } : null
}

type MedicationField = { label: string; value: string }

function describeMedication(entry: ClinicalEntry) {
  const segments = entry.text.split(/[|\n]/).map(part => part.trim()).filter(Boolean)
  const first = segments[0] || ''
  const name = first.replace(/^(?:medicine|medication|drug|name)\s*:\s*/i, '')
  const fields: MedicationField[] = []
  const fieldNames: Record<string, string> = {
    strength: 'Strength', dose: 'Dose', dosage: 'Dose', timing: 'Timing',
    schedule: 'Timing', frequency: 'Frequency', duration: 'Duration',
    route: 'Route', directions: 'Directions', instructions: 'Instructions', sig: 'Directions',
  }
  for (const segment of segments.slice(1)) {
    const match = segment.match(/^([a-z]+)\s*:\s*(.+)$/i)
    const label = match && fieldNames[match[1].toLowerCase()]
    fields.push(label && match ? { label, value: match[2].trim() } : { label: 'Directions', value: segment })
  }
  if (!fields.some(field => field.label === 'Strength')) {
    const strength = name.match(/\b\d+(?:\.\d+)?\s*(?:mg|mcg|µg|g|IU)\s+(?:tablets?|capsules?|pills?)\b/i)
    if (strength) fields.unshift({ label: 'Strength', value: strength[0] })
  }
  const timing = reportedMedicationTiming(entry.text)
  if (timing && !fields.some(field => field.label === 'Timing' || field.label === 'Frequency')) {
    fields.push({ label: 'Recorded timing', value: timing.value })
  }
  return { name: name.length <= 100 ? name : '', fields, timing }
}

function MedicationSummaryCard({ entries }: { entries: ClinicalEntry[] }) {
  return (
    <article className="ch-clinical-card ch-medication-card">
      <div className="ch-clinical-card-head">
        <span className="ch-clinical-icon" aria-hidden="true">Rx</span>
        <h4>Medicines prescribed</h4>
        <span className="ch-medication-count">{entries.length}</span>
      </div>
      <div className="ch-medication-table-head" aria-hidden="true"><span>Medicine</span><span>Timing</span><span>Duration</span></div>
      <ol className="ch-medication-rows">
        {entries.map((entry, index) => {
          const medicine = describeMedication(entry)
          const timing = medicine.fields.find(field => field.label === 'Timing' || field.label === 'Recorded timing' || field.label === 'Frequency')?.value
          const duration = medicine.fields.find(field => field.label === 'Duration')?.value
          return (
            <li key={entry.line + '-' + index}>
              <details className="ch-medication-source ch-medication-row-name">
                <summary><strong>{medicine.name || 'Medicine ' + (index + 1)}</strong></summary>
                <p>{entry.text}</p>
                {medicine.timing?.numeric && <p>Confirm schedule slots with the prescriber if the report does not define them.</p>}
              </details>
              <div className="ch-medication-row-value"><small>Timing</small><span>{timing || 'Not recorded'}</span></div>
              <div className="ch-medication-row-value"><small>Duration</small><span>{duration || 'Not recorded'}</span></div>
            </li>
          )
        })}
      </ol>
      {entries.some(entry => reportedMedicationTiming(entry.text)?.numeric) && <p className="ch-medication-hint">Schedule codes are shown as written. Confirm undefined slots with the prescriber.</p>}
    </article>
  )
}

function LabResultsCard({ entries }: { entries: ClinicalEntry[] }) {
  return (
    <article className="ch-clinical-card ch-lab-card">
      <div className="ch-clinical-card-head">
        <span className="ch-clinical-icon" aria-hidden="true">Lab</span>
        <h4>Lab results &amp; measurements</h4>
        <span className="ch-medication-count">{entries.length}</span>
      </div>
      <ul className="ch-lab-rows">
        {entries.map((entry, index) => {
          const parts = entry.text.match(/^([^:]{1,55}):\s*(.+)$/)
          return <li key={entry.line + '-' + index}>
            <span>{parts ? parts[1] : entry.text}</span>
            {parts && <strong>{parts[2]}</strong>}
          </li>
        })}
      </ul>
    </article>
  )
}

function OriginalReportPane({ record, onUpdate }: { record: RecordWorkspaceItem; onUpdate: (record: RecordWorkspaceItem) => void }) {
  return (
    <aside className="ch-original-pane" aria-label="Original report">
      <div className="ch-original-pane-head">
        <div><p className="ch-record-section-kicker">Reference</p><h3>Original report</h3></div>
        {record.originalReportUrl && <a className="ch-btn ch-btn-secondary ch-btn-sm" href={record.originalReportUrl} download={record.originalReportName || true} target="_blank" rel="noreferrer">Download original</a>}
      </div>
      {record.originalReportUrl ? (
        record.originalReportType === 'image'
          ? <img className="ch-original-image" src={record.originalReportUrl} alt="Original medical report" />
          : <iframe className="ch-original-frame" src={record.originalReportUrl} title="Original medical report" />
      ) : <div className="ch-original-unavailable"><FileGlyph size={22}/><p>Original file unavailable</p><small>Add the original report file to preview it here.</small>
        <label className="ch-btn ch-btn-secondary ch-btn-sm ch-original-upload">Choose report file
          <input type="file" accept="application/pdf,image/png,image/jpeg,image/webp" onChange={event => {
            const file = event.currentTarget.files?.[0]
            if (!file || !(file.type === 'application/pdf' || ['image/png', 'image/jpeg', 'image/webp'].includes(file.type))) return
            onUpdate({ ...record, originalReportUrl: URL.createObjectURL(file), originalReportType: file.type === 'application/pdf' ? 'pdf' : 'image', originalReportName: file.name })
          }}/>
        </label>
      </div>}
    </aside>
  )
}

function ClinicalSummaryCard({ title, sectionKey, entries }: { title: string; sectionKey: ClinicalKey; entries: ClinicalEntry[] }) {
  const [expanded, setExpanded] = useState(false)
  if (sectionKey === 'medications') return <MedicationSummaryCard entries={entries} />
  if (sectionKey === 'tests') return <LabResultsCard entries={entries} />
  const visible = expanded ? entries : entries.slice(0, 4)
  return (
    <article className="ch-clinical-card">
      <div className="ch-clinical-card-head">
        <span className="ch-clinical-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d={sectionKey === 'specialists' ? 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M18 8v6m-3-3h6' : 'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7'} />
          </svg>
        </span>
        <h4>{title}</h4>
      </div>
      <ul>{visible.map(entry => <li key={entry.line}><span>{entry.text}</span><small title="Line in report text">L{entry.line}</small></li>)}</ul>
      {entries.length > 4 && <button type="button" className="ch-clinical-expand" onClick={() => setExpanded(!expanded)}>{expanded ? 'Show less' : 'Show all ' + entries.length + ' details'}</button>}
    </article>
  )
}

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
  const [editing, setEditing] = useState(false)
  const [activeReport, setActiveReport] = useState<'extracted' | 'original'>('extracted')
  const demo = !!record.demoRecord
  const clinicalData = useMemo(() => extractClinicalSections(record.ocrText || ''), [record.ocrText])

  const extractedJson = useMemo(() => JSON.stringify({
    record: {
      title: record.reason,
      provider: record.hospital,
      date: record.date,
      category: record.category,
      clinician: record.doctor || null,
    },
    extraction: {
      status: record.ocrText ? 'review-required' : 'no-ocr-text',
      fields: clinicalData,
      note: 'Grouped from report text for review. Verify wording against the original report.',
    },
  }, null, 2), [clinicalData, record.ocrText, record.category, record.date, record.doctor, record.hospital, record.reason])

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
            <h2>Extracted data and original report</h2>
          </div>
          <span className="ch-record-file-count"><FileGlyph size={14}/>{record.files} {record.files === 1 ? 'file' : 'files'} listed</span>
        </div>

        <div className="ch-record-report-tabs" role="tablist" aria-label="Report views">
          {([['extracted', 'Extracted data'], ['original', 'Original report']] as const).map(([key, label]) => (
            <button key={key} id={'report-tab-' + key} type="button" role="tab" aria-selected={activeReport === key} aria-controls="report-view-panel" tabIndex={activeReport === key ? 0 : -1}
              className={'ch-record-report-tab' + (activeReport === key ? ' is-active' : '')}
              onClick={() => setActiveReport(key)}
              onKeyDown={event => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') return
                event.preventDefault()
                const next = event.key === 'Home' ? 'extracted' : event.key === 'End' ? 'original' : key === 'extracted' ? 'original' : 'extracted'
                setActiveReport(next)
                document.getElementById('report-tab-' + next)?.focus()
              }}>{label}</button>
          ))}
        </div>
        <div id="report-view-panel" role="tabpanel" aria-labelledby={'report-tab-' + activeReport} className="ch-record-report-panel">
          {activeReport === 'extracted' ? <div className="ch-record-text-report">
            <div className="ch-record-report-inline-head ch-summary-head">
              <div><h3>Extracted data</h3><span>{demo ? 'Fictional sample data' : 'From the report text'}</span></div>
              <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={downloadExtracted} disabled={!record.ocrText}>Download data</button>
            </div>
            {record.ocrText && Object.values(clinicalData).some(entries => entries.length > 0) ? (
              <div className="ch-clinical-grid">
                {clinicalSections.filter(section => clinicalData[section.key].length > 0).map(section => (
                  <ClinicalSummaryCard key={section.key} title={section.title} sectionKey={section.key} entries={clinicalData[section.key]} />
                ))}
              </div>
            ) : <div className="ch-clinical-empty-state">No report details available to summarize yet.</div>}
            <p className="ch-clinical-note">Check the summary against the original report.</p>
          </div> : <OriginalReportPane record={record} onUpdate={onUpdate} />}
        </div>
      </section>

      <section className="ch-record-processing-card" aria-label="Record processing status">
        <div><span className="ch-record-section-kicker">Processing</span><h2>How these reports become available</h2></div>
        <ol>
          <li className="is-current"><span>01</span><div><strong>Original report</strong><small>{demo ? 'No source file attached' : 'Waiting for secure cloud storage'}</small></div></li>
          <li><span>02</span><div><strong>Extracted data</strong><small>Values will need user review</small></div></li>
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
