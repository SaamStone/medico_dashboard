'use client'

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'

export interface RecordReportFile {
  id: string
  name: string
  url: string
  type: 'pdf' | 'image'
  uploadedAt: string
  ocrText?: string
  extractionStatus: 'pending' | 'ready' | 'failed'
}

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
  originalReportUploadedAt?: string
  originalReports?: RecordReportFile[]
}

export function getRecordReportFiles(record: RecordWorkspaceItem): RecordReportFile[] {
  if (record.originalReports?.length) return record.originalReports
  if (!record.originalReportUrl) return []
  return [{
    id: `${record.id}-source`,
    name: record.originalReportName || 'Uploaded report',
    url: record.originalReportUrl,
    type: record.originalReportType || 'pdf',
    uploadedAt: record.originalReportUploadedAt || new Date().toISOString(),
    ocrText: record.ocrText,
    extractionStatus: record.ocrText?.trim() ? 'ready' : 'pending',
  }]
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
type ExtractedBlock = { key: string; title?: string; entries: ClinicalEntry[] }

// Retain OCR text in source order. Known headings get familiar labels,
// unfamiliar headings stay as written, and unheaded text stays unheaded.
function extractClinicalSections(source: string): ExtractedBlock[] {
  const blocks: ExtractedBlock[] = []
  let current: ExtractedBlock | undefined
  let previousBlank = true
  const setCurrent = (key: string, title?: string) => {
    let block = blocks.find(item => item.key === key)
    if (!block) { block = { key, title, entries: [] }; blocks.push(block) }
    current = block
    return block
  }
  const add = (text: string, line: number) => {
    const value = text.trim()
    if (!value) return
    const block = current || setCurrent('body')
    block.entries.push({ text: value, line })
  }

  source.replace(/\f/g, '\n').split(/\r?\n/).forEach((raw, index, lines) => {
    const trimmed = raw.trim()
    if (!trimmed) { previousBlank = true; return }
    const markdownHeading = /^#{1,6}\s/.test(trimmed)
    const line = trimmed.replace(/^#{1,6}\s*/, '').replace(/^(?:[•*]|\d+[.)])\s*/, '')
    if (!line || /^page\s+\d+(?:\s+of\s+\d+)?$/i.test(line)) return
    const labeled = line.match(/^([^:–—]{1,70})\s*[:–—]\s*(.*)$/)
    const label = labeled?.[1].trim().replace(/[*_]+/g, '')
    const known = label ? clinicalSections.find(section => section.pattern.test(label)) : undefined
    if (known) {
      const block = setCurrent(known.key, known.title)
      if (labeled?.[2].trim()) block.entries.push({ text: labeled[2].trim(), line: index + 1 })
      previousBlank = false
      return
    }

    const isMeasurement = /^(?:fasting (?:blood |plasma )?(?:glucose|sugar)|(?:blood |plasma )?glucose|blood sugar|hba1c|hemoglobin|haemoglobin|creatinine|cholesterol|triglycerides|platelets|wbc|rbc|calcium|sodium|potassium|tsh|vitamin [a-z0-9]+)\b/i.test(line)
    if (isMeasurement || current?.key === 'tests') {
      setCurrent('tests', 'Tests & measurements')
      add(line, index + 1)
      previousBlank = false
      return
    }

    if (current?.key === 'medications' && current.entries.length && /^(?:(?:dose|dosage|strength|route|frequency|timing|schedule|duration|directions|instructions|sig)\s*[:–—]|\d+(?:\.\d+)?\s*[-–—]\s*\d+(?:\.\d+)?\s*[-–—]\s*\d+)/i.test(line)) {
      current.entries[current.entries.length - 1].text += '\n' + line
      previousBlank = false
      return
    }

    const isMetadata = /^(?:patient(?: name| id)?|name|age|sex|gender|dob|date(?: of birth)?|hospital|clinic|doctor|dr\.?|provider|report id)$/i.test(label || '')
    if (labeled && label && !isMetadata && !isMeasurement) {
      const custom = setCurrent(`custom:${label.toLowerCase()}`, label)
      if (labeled[2].trim()) custom.entries.push({ text: labeled[2].trim(), line: index + 1 })
      previousBlank = false
      return
    }

    const next = lines[index + 1]?.trim() || ''
    const words = line.match(/[A-Za-z]+/g) || []
    const titleCase = words.length > 0 && words.length <= 8 && /^[A-Z]/.test(words[0] || '') &&
      words.every((word, wordIndex) => wordIndex === 0 || /^(?:of|and|for|in|to|with|by|on|the|a)$/i.test(word) || /^[A-Z]/.test(word))
    const allCaps = line === line.toLocaleUpperCase() && /[A-Z]/.test(line)
    const plainHeading = !/[.!?]$/.test(line) && line.length <= 80 &&
      (markdownHeading || line.endsWith(':') || (previousBlank && next.length > 0 && (titleCase || allCaps)))
    if (plainHeading && !isMetadata) {
      const title = line.replace(/:$/, '').replace(/[*_]+/g, '').trim()
      if (title) {
        setCurrent(`custom:${title.toLowerCase()}`, title)
        previousBlank = false
        return
      }
    }

    // Page breaks and blank lines don't discard text; unlabeled passages are
    // rendered as paragraphs without a made-up clinical heading.
    if (!current) setCurrent('body')
    add(line, index + 1)
    previousBlank = false
  })
  return blocks.filter(block => block.entries.length > 0)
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

function formatUploadTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function OriginalReportPane({
  reports,
  selectedReport,
  onSelectReport,
  onDeleteReport,
}: {
  reports: RecordReportFile[]
  selectedReport: RecordReportFile
  onSelectReport: (id: string) => void
  onDeleteReport: (report: RecordReportFile) => void
}) {
  return (
    <div className="ch-original-pane" aria-label="Original report">
      <div className="ch-original-report-layout">
        <div className="ch-original-file-list" aria-label="Uploaded report files">
          {reports.map((report) => <div className="ch-original-file-entry" key={report.id}>
            <button type="button" className={`ch-original-file-item${selectedReport.id === report.id ? ' is-selected' : ''}`} aria-pressed={selectedReport.id === report.id} onClick={() => onSelectReport(report.id)}>
              <span className="ch-original-file-name">{report.name}</span>
              <span className="ch-original-file-time">Added {formatUploadTime(report.uploadedAt)}</span>
              <span className={`ch-report-file-status is-${report.extractionStatus}`}>{report.extractionStatus === 'ready' ? 'Data ready' : report.extractionStatus === 'failed' ? 'OCR failed' : 'Waiting for OCR'}</span>
            </button>
            <button type="button" className="ch-delete-report-btn" aria-label={`Delete original report ${report.name}`} title="Delete this file and its extracted data" onClick={() => onDeleteReport(report)}>Delete file</button>
          </div>)}
        </div>
        <div className="ch-original-preview-column">
          <div className="ch-original-pane-head">
            <div className="ch-original-pane-title">
              <span className="ch-original-filename" title={selectedReport.name}>{selectedReport.name}</span>
              <span className="ch-original-file-time">Added {formatUploadTime(selectedReport.uploadedAt)}</span>
            </div>
            <a className="ch-btn ch-btn-secondary ch-btn-sm" href={selectedReport.url} download={selectedReport.name} target="_blank" rel="noreferrer">Download</a>
          </div>
          {selectedReport.type === 'image'
            ? <div className="ch-original-viewer"><img className="ch-original-image" src={selectedReport.url} alt={`Original report: ${selectedReport.name}`} /></div>
            : <iframe className="ch-original-frame" src={selectedReport.url} title={`Original report: ${selectedReport.name}`} />}
        </div>
      </div>
    </div>
  )
}

function ClinicalSummaryCard({ title, sectionKey, entries }: { title?: string; sectionKey?: ClinicalKey; entries: ClinicalEntry[] }) {
  const [expanded, setExpanded] = useState(true)
  if (sectionKey === 'medications') return <MedicationSummaryCard entries={entries} />
  if (sectionKey === 'tests') return <LabResultsCard entries={entries} />
  const visible = expanded ? entries : entries.slice(0, 4)
  return (
    <article className="ch-clinical-card">
      {title && <div className="ch-clinical-card-head">
        <span className="ch-clinical-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d={sectionKey === 'specialists' ? 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M18 8v6m-3-3h6' : 'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7'} />
          </svg>
        </span>
        <h4>{title}</h4>
      </div>}
      {title ? <ul>{visible.map(entry => <li key={entry.line}><span>{entry.text}</span><small title="Line in report text">L{entry.line}</small></li>)}</ul> : <div className="ch-extracted-body">{visible.map(entry => <p key={entry.line}>{entry.text}</p>)}</div>}
      {entries.length > 4 && <button type="button" className="ch-clinical-expand" onClick={() => setExpanded(!expanded)}>{expanded ? 'Show less' : 'Show all ' + entries.length + ' details'}</button>}
    </article>
  )
}

function FileGlyph({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>
}

function escapeReportHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    if (char === '&') return '&amp;'
    if (char === '<') return '&lt;'
    if (char === '>') return '&gt;'
    if (char === '"') return '&quot;'
    return '&#39;'
  })
}

function printableSection(section: { key: string; title?: string }, entries: ClinicalEntry[]) {
  const title = section.title ? `<h2>${escapeReportHtml(section.title)}</h2>` : ''
  if (section.key === 'medications') {
    return `<section class="report-section">${title}<table><thead><tr><th>Medicine</th><th>Timing</th><th>Duration</th></tr></thead><tbody>${entries.map((entry, index) => {
      const medication = describeMedication(entry)
      const timing = medication.fields.find((field) => ['Timing', 'Recorded timing', 'Frequency'].includes(field.label))?.value || 'Not recorded'
      const duration = medication.fields.find((field) => field.label === 'Duration')?.value || 'Not recorded'
      return `<tr><td>${escapeReportHtml(medication.name || `Medicine ${index + 1}`)}</td><td>${escapeReportHtml(timing)}</td><td>${escapeReportHtml(duration)}</td></tr>`
    }).join('')}</tbody></table></section>`
  }
  if (section.key === 'tests') {
    return `<section class="report-section">${title}<table><tbody>${entries.map((entry) => {
      const parts = entry.text.match(/^([^:]{1,55}):\s*(.+)$/)
      return `<tr><th>${escapeReportHtml(parts?.[1] || 'Result')}</th><td>${escapeReportHtml(parts?.[2] || entry.text)}</td></tr>`
    }).join('')}</tbody></table></section>`
  }
  return `<section class="report-section">${title}${section.title ? `<ul>${entries.map((entry) => `<li>${escapeReportHtml(entry.text)}</li>`).join('')}</ul>` : entries.map((entry) => `<p class="body-line">${escapeReportHtml(entry.text)}</p>`).join('')}</section>`
}

export function RecordWorkspace({
  record,
  onBack,
  onShare,
  onUpdate,
  onAddReports,
  onDeleteRecord,
  onDeleteReport,
  backLabel = 'Back to records',
}: {
  record: RecordWorkspaceItem
  onBack: () => void
  onShare: () => void
  onUpdate: (record: RecordWorkspaceItem) => void
  onAddReports: (files: File[]) => RecordReportFile[]
  onDeleteRecord: () => void
  onDeleteReport: (reportId: string) => void
  backLabel?: string
}) {
  const [editing, setEditing] = useState(false)
  const [activeReportTab, setActiveReportTab] = useState<'extracted' | 'original'>('extracted')
  const [selectedReportId, setSelectedReportId] = useState('')
  const [uploadFeedback, setUploadFeedback] = useState('')
  const [exportFeedback, setExportFeedback] = useState('')
  const [actionsOpen, setActionsOpen] = useState(false)
  const reportInputRef = useRef<HTMLInputElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  const demo = !!record.demoRecord
  const reportFiles = useMemo(() => getRecordReportFiles(record), [record])
  const selectedReport = reportFiles.find((file) => file.id === selectedReportId) || reportFiles[0]
  const extractedReports = useMemo(() => reportFiles.map((file) => ({
    file,
    sections: extractClinicalSections(file.ocrText || ''),
  })), [reportFiles])

  const downloadExtracted = () => {
    if (!reportFiles.some((file) => file.ocrText?.trim())) return
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      setExportFeedback('Allow pop-ups to open the A4 report for printing or saving as PDF.')
      return
    }
    setExportFeedback('')
    const metadata = [
      ['Record', record.reason],
      ['Record date', record.date],
      ['Clinic or hospital', record.hospital],
      ['Clinician', record.doctor],
      ['Person', record.personName],
      ['Source reports', String(reportFiles.length)],
    ].filter((item): item is [string, string] => Boolean(item[1]))
    const metadataHtml = metadata.map(([label, value]) => `<div class="meta-item"><span>${escapeReportHtml(label)}</span><strong>${escapeReportHtml(value)}</strong></div>`).join('')
    const sectionsHtml = reportFiles.map((file) => {
      const data = extractClinicalSections(file.ocrText || '')
      const details = data.map((block) => printableSection(block, block.entries)).join('')
      return `<section class="source-report"><h2>${escapeReportHtml(file.name)}</h2><p class="source-time">Uploaded ${escapeReportHtml(formatUploadTime(file.uploadedAt))}</p>${details || '<div class="no-data">No extracted details are available for this report.</div>'}</section>`
    }).join('')
    const title = `Chraka AI - ${record.reason} - Extracted reports`
    const reportHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeReportHtml(title)}</title>
      <style>
        @page{size:A4;margin:16mm 16mm 19mm}*{box-sizing:border-box}body{margin:0;background:#fff;color:#182628;font:10.5pt/1.5 Arial,Helvetica,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sheet{width:100%;max-width:900px;margin:0 auto;padding:28px}.brand{display:flex;align-items:center;gap:12px;padding-bottom:15px;border-bottom:1px solid #d9e2de}.brand svg{width:42px;height:36px;flex:0 0 42px}.brand-name{font-size:17pt;font-weight:700;letter-spacing:-.04em}.brand-tag{margin-top:2px;color:#5e716d;font-size:8.5pt}.document-type{margin:23px 0 5px;color:#31675d;font-size:8pt;font-weight:700;letter-spacing:.12em;text-transform:uppercase}h1{margin:0;color:#172729;font-size:23pt;line-height:1.2;letter-spacing:-.035em}.generated{margin:7px 0 18px;color:#667571;font-size:9pt}.sample{margin:0 0 18px;padding:10px 12px;border:1px solid #e5d9b9;border-left:3px solid #b78c47;border-radius:4px;background:#fbf8ef;color:#6e572b;font-size:9pt}.metadata{display:grid;grid-template-columns:1fr 1fr;gap:0 22px;margin:0 0 22px;padding:13px 15px;border:1px solid #dce5e0;border-radius:8px;background:#f7f9f8}.meta-item{display:grid;gap:2px;padding:6px 0}.meta-item span{color:#63736f;font-size:8pt}.meta-item strong{font-size:9.5pt;font-weight:600;overflow-wrap:anywhere}.report-section{margin:0 0 17px;break-inside:avoid}.report-section h2{margin:0 0 7px;padding-bottom:5px;border-bottom:1px solid #dce5e0;color:#20594f;font-size:12pt;line-height:1.3}.source-report{margin:0 0 22px;break-inside:auto}.source-report>h2{margin:0 0 2px;color:#172729;font-size:14pt}.source-time{margin:0 0 14px;color:#667571;font-size:9pt}.report-section ul{margin:0;padding-left:19px}.report-section li{margin:0 0 5px;padding-left:2px;overflow-wrap:anywhere}.report-section table{width:100%;border-collapse:collapse;font-size:9.5pt}.report-section th,.report-section td{padding:8px 9px;border-bottom:1px solid #e2e9e5;text-align:left;vertical-align:top;overflow-wrap:anywhere}.report-section thead th{color:#61716d;font-size:8pt;font-weight:600}.report-section tbody th{width:34%;color:#425451;font-weight:600}.report-section tbody td{font-weight:500}.report-footer{margin-top:24px;padding-top:10px;border-top:1px solid #d9e2de;color:#687773;font-size:8pt}.no-data{padding:18px;border:1px dashed #cbd8d2;border-radius:6px;color:#566763}.print-controls{display:flex;justify-content:flex-end;margin:16px auto;max-width:900px;padding:0 28px}.print-controls button{padding:10px 16px;border:0;border-radius:5px;background:#145e64;color:#fff;font:600 10pt Arial,Helvetica,sans-serif;cursor:pointer}@media print{body{font-size:10pt}.sheet{max-width:none;padding:0}.print-controls{display:none}.report-section h2{break-after:avoid}.report-section tr{break-inside:avoid}.report-footer{position:running(report-footer)}}@media screen{body{background:#eef2f0}.sheet{margin:20px auto;background:#fff;box-shadow:0 8px 32px rgba(17,38,35,.12)}.report-footer{margin-bottom:20px}}
      </style></head><body><div class="print-controls"><button onclick="window.print()">Print / Save as PDF</button></div><main class="sheet"><div class="brand"><svg viewBox="0 0 34 28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.2 21.5h17.2a5.6 5.6 0 0 0 .4-11.2A9.4 9.4 0 0 0 9 8.2a6.7 6.7 0 0 0 .2 13.3Z" stroke="#155e63" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.6 16.5h4.2l2-3.2 2.5 7.1 2-4h3.9" stroke="#155e63" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg><div><div class="brand-name">Chraka AI</div><div class="brand-tag">Connected care</div></div></div><p class="document-type">Extracted health record</p><h1>${escapeReportHtml(record.reason)}</h1><p class="generated">Prepared ${escapeReportHtml(formatUploadTime(new Date().toISOString()))}</p>${demo ? '<div class="sample"><strong>Fictional sample · preview only</strong><br>This is not a real patient report or medical advice.</div>' : ''}<div class="metadata">${metadataHtml}</div>${sectionsHtml || '<div class="no-data">No extracted report details are available for this source.</div>'}<footer class="report-footer">Organized from uploaded source reports. Compare details with the original before making care decisions.</footer></main></body></html>`
    printWindow.document.open()
    printWindow.document.write(reportHtml)
    printWindow.document.close()
    window.setTimeout(() => {
      printWindow.focus()
      printWindow.print()
    }, 350)
  }

  const handleRelatedFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.currentTarget.files || [])
    event.currentTarget.value = ''
    if (!picked.length) return
    const accepted = picked.filter((file) => {
      const validType = file.type === 'application/pdf' || ['image/jpeg', 'image/png'].includes(file.type) || /\.(pdf|jpe?g|png)$/i.test(file.name)
      return validType && file.size <= 20 * 1024 * 1024
    })
    const rejectedCount = picked.length - accepted.length
    if (rejectedCount) setUploadFeedback(`${rejectedCount} file${rejectedCount === 1 ? ' was' : 's were'} skipped. Choose PDF, JPG or PNG files up to 20 MB each.`)
    else setUploadFeedback('')
    if (!accepted.length) return
    const added = onAddReports(accepted)
    if (added.length) {
      setSelectedReportId(added[0].id)
      setActiveReportTab('original')
    }
  }

  const removeReport = (report: RecordReportFile) => {
    if (!window.confirm(`Delete “${report.name}” and its extracted data from this record?`)) return
    onDeleteReport(report.id)
    const remaining = reportFiles.filter((item) => item.id !== report.id)
    setSelectedReportId(remaining[0]?.id || '')
  }

  const removeRecord = () => {
    if (!window.confirm(`Delete “${record.reason}” and all its uploaded reports and extracted data from your dashboard? This cannot be undone.`)) return
    setActionsOpen(false)
    onDeleteRecord()
  }

  const openPdf = () => {
    setActionsOpen(false)
    setActiveReportTab('extracted')
    downloadExtracted()
  }

  return (
    <main className="ch-page ch-record-detail-page ch-record-workspace">
      <button className="ch-record-detail-back" onClick={onBack}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/><path d="M20 12H9"/></svg>
        {backLabel}
      </button>

      <header className="ch-record-detail-page-header">
        <div>
          <h1 className="ch-page-title">{record.reason}</h1>
          <p className="ch-page-subtitle">{record.personName ? `${record.personName} · ` : ''}{record.hospital} · {record.date}{record.time ? ` · ${record.time}` : ''}{record.doctor ? ` · ${record.doctor}` : ''}</p>
        </div>
        <div className="ch-record-toolbar-actions" aria-label="Record actions">
          <div className="ch-record-actions-menu" ref={actionsRef} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActionsOpen(false) }} onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setActionsOpen(false)
              actionsRef.current?.querySelector<HTMLButtonElement>('.ch-record-actions-trigger')?.focus()
              return
            }
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
            event.preventDefault()
            if (!actionsOpen) {
              setActionsOpen(true)
              window.requestAnimationFrame(() => actionsRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus())
              return
            }
            const items = Array.from(actionsRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') || [])
            const currentIndex = items.indexOf(event.target as HTMLButtonElement)
            const nextIndex = currentIndex < 0 ? 0 : (currentIndex + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length
            items[nextIndex]?.focus()
          }}>
            <button type="button" className="ch-btn ch-btn-secondary ch-record-actions-trigger" aria-label="More record actions" aria-haspopup="menu" aria-expanded={actionsOpen} onClick={() => setActionsOpen((open) => !open)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>
            </button>
            {actionsOpen && <div className="ch-record-actions-popover" role="menu" aria-label="Record actions">
              <button type="button" role="menuitem" onClick={() => { setActionsOpen(false); setEditing(true) }}>Edit details</button>
              <button type="button" role="menuitem" onClick={() => { setActionsOpen(false); onShare() }}>Share records</button>
              <button type="button" role="menuitem" onClick={openPdf} disabled={!reportFiles.some((file) => file.ocrText?.trim())} title={!reportFiles.some((file) => file.ocrText?.trim()) ? 'Available after report text has been extracted' : undefined}>Save as PDF</button>
              <div className="ch-record-actions-divider" role="separator" />
              <button type="button" role="menuitem" className="is-danger" onClick={removeRecord}>Delete record</button>
            </div>}
          </div>
        </div>
      </header>
      {exportFeedback && <p className="ch-related-upload-feedback" role="alert">{exportFeedback}</p>}

      {reportFiles.length > 0 && <section className="ch-record-report-card" aria-label="Record reports">
        <div className="ch-record-report-topline">
          <p className="ch-record-section-kicker">Reports</p>
          <div className="ch-record-report-actions">
            <span className="ch-record-file-count"><FileGlyph size={14}/>{reportFiles.length} {reportFiles.length === 1 ? 'file' : 'files'}</span>
            <button type="button" className="ch-btn ch-btn-secondary ch-btn-sm" onClick={() => reportInputRef.current?.click()}>
              <FileGlyph size={14}/> Add related files
            </button>
            <input ref={reportInputRef} hidden type="file" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={handleRelatedFiles} aria-label="Add related medical reports" />
          </div>
        </div>
        {uploadFeedback && <p className="ch-related-upload-feedback" role="status">{uploadFeedback}</p>}
        <div className="ch-record-report-tabs" role="group" aria-label="Report view">
          <button type="button" aria-pressed={activeReportTab === 'extracted'} className={`ch-record-report-tab${activeReportTab === 'extracted' ? ' is-active' : ''}`} onClick={() => setActiveReportTab('extracted')}>Extracted data</button>
          <button type="button" aria-pressed={activeReportTab === 'original'} className={`ch-record-report-tab${activeReportTab === 'original' ? ' is-active' : ''}`} onClick={() => setActiveReportTab('original')}>Original report</button>
        </div>
        {activeReportTab === 'extracted' ? <div className="ch-record-report-panel" aria-live="polite" aria-label="Extracted data">
          <div className="ch-record-report-inline-head ch-summary-head">
            <div><span>Fields grouped by source file</span></div>
          </div>
          {demo && <div className="ch-record-report-notice"><strong>Fictional example · preview only</strong><span>This is not a real patient report or medical advice.</span></div>}
          <div className="ch-extracted-report-list">
            {extractedReports.map(({ file, sections }) => {
              const hasData = sections.some(block => block.entries.length > 0)
              return <section className="ch-extracted-report-source" key={file.id} aria-label={`Extracted data from ${file.name}`}>
                <header className="ch-extracted-report-source-head">
                  <div><h3>{file.name}</h3><time dateTime={file.uploadedAt}>Uploaded {formatUploadTime(file.uploadedAt)}</time></div>
                  <span className={`ch-report-file-status is-${file.extractionStatus}`}>{file.extractionStatus === 'ready' ? 'Data ready' : file.extractionStatus === 'failed' ? 'OCR failed' : 'Waiting for OCR'}</span>
                </header>
                {hasData ? <div className="ch-clinical-grid">
                  {sections.map(block => (
                    <ClinicalSummaryCard key={`${file.id}-${block.key}`} title={block.title} sectionKey={clinicalSections.find(section => section.key === block.key)?.key} entries={block.entries} />
                  ))}
                </div> : <div className="ch-extraction-pending" role="status"><span className="ch-extraction-pending-mark" aria-hidden="true"><FileGlyph size={19}/></span><div><strong>{file.extractionStatus === 'failed' ? 'OCR could not read this file' : file.extractionStatus === 'ready' ? 'No report details found' : 'Waiting for OCR'}</strong><p>{file.extractionStatus === 'failed' ? 'Check the file is clear and readable before trying again.' : file.extractionStatus === 'ready' ? 'The file was processed, but no readable report details were found.' : 'This file is attached. Its extracted details will appear here after the OCR service is connected.'}</p></div></div>}
              </section>
            })}
          </div>
          {reportFiles.some(file => file.ocrText?.trim()) && <p className="ch-clinical-note">Compare extracted details with the original reports before relying on them.</p>}
        </div> : <div className="ch-record-report-panel" aria-live="polite" aria-label="Original report">
          {selectedReport && <OriginalReportPane reports={reportFiles} selectedReport={selectedReport} onSelectReport={setSelectedReportId} onDeleteReport={removeReport} />}
        </div>}
      </section>}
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
          <div><p className="ch-record-section-kicker">Record sharing</p><h2 className="ch-modal-title" id="ch-share-dialog-title">Share this record</h2></div>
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
