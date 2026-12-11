'use client'

import { useState, useEffect } from 'react'
import { RECORDS, DOCTORS, PAST_AI_QUESTIONS } from '@/components/dashboard/data'

interface AIPageProps {
  plan: 'basic' | 'care' | 'family-care'
  onNavigate: (page: string) => void
  externalSearchAction?: { kind: 'ai-question' | 'ai-record'; payload: string; key: number } | null
}

const ORTHO_DOCTOR_IDS = ['doc-2', 'doc-7', 'doc-8']

function SourceChip({ label }: { label: string }) {
  return (
    <span className="ch-source-chip">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
      {label}
    </span>
  )
}

function DoctorAccordion({ doctorIds, showAll, onViewDoctor }: { doctorIds: string[], showAll: boolean, onViewDoctor: (id: string) => void }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const doctors = DOCTORS.filter(d => doctorIds.includes(d.id))
  const visible = showAll ? doctors : doctors.slice(0, 2)

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      {visible.map(doc => (
        <div key={doc.id} className={`ch-doctor-accordion-item${openId === doc.id ? ' open' : ''}`}>
          <div
            className="ch-doctor-accordion-header"
            onClick={() => setOpenId(openId === doc.id ? null : doc.id)}
            style={{ cursor: 'pointer' }}
          >
            <div
              className="ch-accordion-photo"
              style={{
                background: 'linear-gradient(135deg, #0B2F3A, #14566A)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontWeight: 700, fontSize: 18,
                borderRadius: 10,
              }}
            >
              {doc.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 17, color: 'var(--navy)' }}>{doc.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>{doc.qualifications}</div>
              <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 2 }}>{doc.hospital} · {doc.location} · {doc.distance}</div>
              <span className="ch-badge ch-badge-navy" style={{ marginTop: 6, display: 'inline-flex' }}>Matches: Orthopaedics</span>
            </div>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-sec)" strokeWidth="2"
              style={{ transform: openId === doc.id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }}>
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </div>
          {openId === doc.id && (
            <div className="ch-accordion-body">
              <div
                className="ch-accordion-photo-lg"
                style={{
                  background: 'linear-gradient(135deg, #0B2F3A, #14566A)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontWeight: 700, fontSize: 28,
                  borderRadius: 10,
                }}
              >
                {doc.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 22, color: 'var(--navy)', marginBottom: 4 }}>{doc.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 10 }}>{doc.qualifications}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                  {doc.specialty.map(s => <span key={s} className="ch-badge ch-badge-navy">{s}</span>)}
                </div>
                <div style={{ fontSize: 14, color: 'var(--text-primary)', marginBottom: 4 }}>{doc.hospital}</div>
                <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 12 }}>{doc.location}, Hyderabad</div>
                <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 4 }}>📞 {doc.phone}</div>
                <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 16 }}>✉ {doc.email}</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={() => window.open(`tel:${doc.phone}`)}>Call</button>
                  <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={() => window.open(`mailto:${doc.email}`)}>Email</button>
                  <button className="ch-btn ch-btn-ghost" style={{ marginLeft: 4 }} onClick={() => onViewDoctor(doc.id)}>View full profile →</button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function AIPage({ plan, onNavigate, externalSearchAction }: AIPageProps) {
  const [view, setView] = useState<'empty' | 'answer'>('empty')
  const [inputValue, setInputValue] = useState('')
  const [showPastPanel, setShowPastPanel] = useState(false)
  const [showAllDoctors, setShowAllDoctors] = useState(false)
  const [selectedRecords, setSelectedRecords] = useState<string[]>([])
  const [showSelectPanel, setShowSelectPanel] = useState(false)

  useEffect(() => {
    if (!externalSearchAction) return
    if (externalSearchAction.kind === 'ai-question') {
      setInputValue(externalSearchAction.payload)
      setView('answer')
    } else if (externalSearchAction.kind === 'ai-record') {
      setSelectedRecords((prev) =>
        prev.includes(externalSearchAction.payload) ? prev : [...prev, externalSearchAction.payload]
      )
      setView('empty')
    }
  }, [externalSearchAction])

  const handleSend = () => {
    if (inputValue.trim() || true) setView('answer')
  }

  if (plan === 'basic') {
    return (
      <div className="ch-page">
        <div className="ch-lock-wrap">
          <div className="ch-lock-blur" style={{ minHeight: '60vh', background: 'var(--bg-page)' }}>
            <div className="ch-ai-empty">
              <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 28, color: 'var(--navy)' }}>Chraka AI</div>
              <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 24, color: 'var(--text-sec)' }}>Ask about your medical records</div>
              <div className="ch-ai-search-wrap">
                <input className="ch-ai-input" placeholder="Ask a question about your records" disabled />
              </div>
            </div>
          </div>
          <div className="ch-lock-card-wrap">
            <div className="ch-lock-card">
              <div className="ch-lock-icon">🔒</div>
              <div className="ch-lock-title">AI is available on Care and Family Care</div>
              <div className="ch-lock-desc">Upgrade your plan to ask AI questions about your medical records with source-grounded answers.</div>
              <button className="ch-btn ch-btn-primary" onClick={() => onNavigate('plans')}>See plans</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="ch-page" style={{ paddingBottom: view === 'answer' ? 100 : 48 }}>
      {/* Top right: Past questions */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 24 }}>
        <button className="ch-btn ch-btn-ghost" onClick={() => setShowPastPanel(true)} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Past questions
        </button>
      </div>

      {/* ── EMPTY STATE ── */}
      {view === 'empty' && (
        <div className="ch-ai-empty">
          <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 32, color: 'var(--navy)' }}>Chraka AI</div>
          <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 400, fontSize: 20, color: 'var(--text-sec)' }}>Ask about your medical records</div>

          {/* Selected record chips */}
          {selectedRecords.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              {selectedRecords.map(id => {
                const rec = RECORDS.find(r => r.id === id)
                if (!rec) return null
                return (
                  <span key={id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', background: 'var(--bg-surface)', border: '1px solid var(--ch-border)', borderRadius: 999, fontSize: 13 }}>
                    {rec.hospital.split(',')[0]}
                    <button onClick={() => setSelectedRecords(s => s.filter(x => x !== id))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-sec)', lineHeight: 1, padding: 0 }}>×</button>
                  </span>
                )
              })}
            </div>
          )}

          <div className="ch-ai-search-wrap">
            <button className="ch-ai-select-records-btn" onClick={() => setShowSelectPanel(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
              Select records
            </button>
            <input
              className="ch-ai-input"
              placeholder="Ask a question about your records"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button className="ch-ai-send-btn" onClick={handleSend}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>

          <div className="ch-ai-prompt-chips">
            {['Summarise my last visit', 'Explain my medicines and timings', 'When is my next check-up?'].map(chip => (
              <button key={chip} className="ch-chip" onClick={handleSend}>{chip}</button>
            ))}
          </div>
        </div>
      )}

      {/* ── ANSWER STATE ── */}
      {view === 'answer' && (
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          {/* Question */}
          <div style={{ fontSize: 20, fontWeight: 500, color: 'var(--navy)', marginBottom: 24 }}>
            My knee has been paining after the fracture
          </div>

          {/* Answer card */}
          <div className="ch-answer-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 13, color: 'var(--text-sec)' }}>
              <span>🤖</span> Based on your selected records
            </div>

            <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--text-primary)', marginBottom: 16 }}>
              Based on your records from <strong>Yashoda Hospitals</strong> (14 Mar 2026, Dr. Anjali Reddy):
            </p>

            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 16 }}>
              <li style={{ paddingLeft: 16, borderLeft: '2px solid var(--ch-border)', fontSize: 15, lineHeight: 1.7 }}>
                Your right wrist fracture was treated on 14 Mar 2026. Dr. Anjali Reddy recommended 6 weeks of rest and a follow-up on 25 Apr 2026.{' '}
                <SourceChip label="Yashoda Hospitals, 14 Mar · Treatment notes" />
                <div style={{ marginTop: 6, fontSize: 12, color: 'var(--ch-success)' }}>✓ Clear in document</div>
              </li>
              <li style={{ paddingLeft: 16, borderLeft: '2px solid var(--ch-border)', fontSize: 15, lineHeight: 1.7 }}>
                Your current medicines include Ibuprofen 400 mg (1-0-1, after food) and Pantoprazole 40 mg (1-0-0, before food).{' '}
                <SourceChip label="Prescription, 14 Mar" />
                <div style={{ marginTop: 6, fontSize: 12, color: 'var(--ch-success)' }}>✓ Clear in document</div>
              </li>
              <li style={{ paddingLeft: 16, borderLeft: '2px solid var(--ch-border)', fontSize: 15, lineHeight: 1.7 }}>
                Your next check-up is in approximately 5 weeks. Consider confirming this appointment.{' '}
                <SourceChip label="Yashoda Hospitals, 14 Mar · Follow-up" />
                <div style={{ marginTop: 6, fontSize: 12, color: 'var(--ch-amber)' }}>⚠ Not clearly readable, please check the original.</div>
              </li>
              <li style={{ paddingLeft: 16, borderLeft: '2px solid var(--ch-border)', fontSize: 15, lineHeight: 1.7, color: 'var(--text-sec)', fontStyle: 'italic' }}>
                I couldn't find information about your knee specifically in the selected records. If the knee pain is new, please consult an orthopaedic specialist.
              </li>
            </ul>

            <div className="ch-answer-disclaimer">
              <span>⚠</span>
              <span>This is not a medical diagnosis or a replacement for a doctor. Please consult your doctor.</span>
            </div>
          </div>

          {/* Doctors who may help */}
          <div style={{ marginTop: 48 }}>
            <h2 style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 24, color: 'var(--navy)', marginBottom: 4 }}>
              Doctors who may help
            </h2>
            <p style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--text-sec)', marginBottom: 24 }}>
              Suggested from doctors listed on Chraka AI, based on your records and location. This is not a diagnosis.
            </p>
            <DoctorAccordion doctorIds={ORTHO_DOCTOR_IDS} showAll={showAllDoctors} onViewDoctor={(id) => { onNavigate(`doctor-profile:${id}`) }} />
            {!showAllDoctors && (
              <div style={{ textAlign: 'center', marginTop: 16 }}>
                <button className="ch-btn ch-btn-ghost" onClick={() => setShowAllDoctors(true)}>Show all 3 doctors</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fixed follow-up bar */}
      {view === 'answer' && (
        <div className="ch-ai-followup">
          <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={() => setShowSelectPanel(true)}>
            Select records ▸
          </button>
          <input
            className="ch-search-input"
            placeholder="Ask a follow-up question..."
            style={{ flex: 1, height: 44, borderRadius: 999 }}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button className="ch-ai-send-btn" onClick={handleSend} style={{ flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      )}

      {/* Select records panel */}
      {showSelectPanel && (
        <>
          <div className="ch-backdrop" onClick={() => setShowSelectPanel(false)} />
          <div className="ch-side-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 22, color: 'var(--navy)' }}>Select records</h2>
              <button className="ch-modal-close" onClick={() => setShowSelectPanel(false)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 20 }}>
              Select at least one record so answers are based on your documents.
            </p>
            {RECORDS.map(rec => (
              <div key={rec.id} onClick={() => setSelectedRecords(s => s.includes(rec.id) ? s.filter(x => x !== rec.id) : [...s, rec.id])}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--ch-border)', cursor: 'pointer' }}>
                <input type="checkbox" readOnly checked={selectedRecords.includes(rec.id)} style={{ width: 16, height: 16, accentColor: 'var(--navy)' }} />
                <div style={{ width: 40, height: 56, background: 'var(--bg-surface)', borderRadius: 6, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)' }}>{rec.hospital.split(',')[0]}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{rec.date}</div>
                  <span className="ch-badge ch-badge-navy" style={{ fontSize: 11, marginTop: 4 }}>{rec.reason}</span>
                </div>
              </div>
            ))}
            <div style={{ marginTop: 24 }}>
              <button className="ch-btn ch-btn-primary" style={{ width: '100%' }} onClick={() => setShowSelectPanel(false)}>
                Done ({selectedRecords.length} selected)
              </button>
            </div>
          </div>
        </>
      )}

      {/* Past questions panel */}
      {showPastPanel && (
        <>
          <div className="ch-backdrop" onClick={() => setShowPastPanel(false)} />
          <div className="ch-side-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 22, color: 'var(--navy)' }}>Past questions</h2>
              <button className="ch-modal-close" onClick={() => setShowPastPanel(false)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
            {PAST_AI_QUESTIONS.map((q, i) => (
              <div key={i} onClick={() => { setView('answer'); setShowPastPanel(false) }}
                style={{ padding: '14px 0', borderBottom: '1px solid var(--ch-border)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ fontSize: 14, color: 'var(--navy)', flex: 1 }}>{q.q}</div>
                <div style={{ fontSize: 12, color: 'var(--text-sec)', whiteSpace: 'nowrap', marginTop: 2 }}>{q.date}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
