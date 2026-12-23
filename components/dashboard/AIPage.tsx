'use client'

import { useState, useEffect } from 'react'
import { PAST_AI_QUESTIONS, FAMILY_MEMBERS, OWNER } from '@/components/dashboard/data'
import type { RecordWorkspaceItem } from '@/components/dashboard/RecordWorkspace'

type AIRecord = Pick<RecordWorkspaceItem, 'id' | 'reason' | 'hospital' | 'date' | 'ocrText'> & Partial<Pick<RecordWorkspaceItem, 'demoRecord'>> & { personId?: string; personName?: string }

interface AIPageProps {
  plan: 'basic' | 'care' | 'family-care'
  onNavigate: (page: string) => void
  externalSearchAction?: { kind: 'ai-question' | 'ai-record'; payload: string; key: number } | null
  records: AIRecord[]
}

function SourceChip({ label }: { label: string }) {
  return (
    <span className="ch-source-chip">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
      {label}
    </span>
  )
}

export default function AIPage({ plan, onNavigate, externalSearchAction, records }: AIPageProps) {
  const [view, setView] = useState<'empty' | 'answer'>('empty')
  const [inputValue, setInputValue] = useState('')
  const [submittedQuestion, setSubmittedQuestion] = useState('')
  const [followupValue, setFollowupValue] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [answer, setAnswer] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showPastPanel, setShowPastPanel] = useState(false)
  const [selectedRecords, setSelectedRecords] = useState<string[]>([])
  const [selectedRecordPerson, setSelectedRecordPerson] = useState('owner')
  const [showSelectPanel, setShowSelectPanel] = useState(false)

  const handleSend = async (question = inputValue) => {
    if (isLoading) return
    const cleanQuestion = question.trim()
    if (!cleanQuestion) {
      setSubmitError('Enter a question to continue.')
      return
    }
    const selected = records.filter((record) => selectedRecords.includes(record.id))
    if (!selected.length) {
      setSubmitError('Select at least one record for Chraka AI to use.')
      return
    }
    const withText = selected.filter((record) => record.ocrText?.trim())
    if (!withText.length) {
      setSubmitError('The selected records do not have extracted text yet. Add OCR text before asking about them.')
      return
    }
    setSubmitError('')
    setAnswer('')
    setIsLoading(true)
    setInputValue(cleanQuestion)
    setSubmittedQuestion(cleanQuestion)
    setFollowupValue('')
    setView('answer')
    try {
      const response = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: cleanQuestion,
          records: withText.map((record) => ({
            id: record.id,
            title: `${record.reason} · ${record.hospital}`,
            date: record.date,
            person: record.personName,
            text: record.ocrText,
          })),
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'MedGemma could not answer this question.')
      setAnswer(result.answer)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Could not reach MedGemma.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!externalSearchAction) return
    queueMicrotask(() => {
      if (externalSearchAction.kind === 'ai-question') {
        void handleSend(externalSearchAction.payload)
      } else if (externalSearchAction.kind === 'ai-record') {
        setSelectedRecords((prev) => prev.includes(externalSearchAction.payload) ? prev : [...prev, externalSearchAction.payload])
        setView('empty')
      }
    })
  // The action key identifies a new external search request.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSearchAction?.key])

  const recordsForSelectedPerson = records.filter((record) => selectedRecordPerson === 'owner' ? !record.personId : record.personId === selectedRecordPerson)

  const toggleSelectedRecord = (id: string) => {
    if (selectedRecords.includes(id)) {
      setSubmitError('')
      setSelectedRecords((current) => current.filter((recordId) => recordId !== id))
      return
    }
    if (selectedRecords.length >= 8) {
      setSubmitError('Choose up to 8 records for one question.')
      return
    }
    setSubmitError('')
    setSelectedRecords((current) => current.includes(id) ? current : [...current, id])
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
    <div className="ch-page ch-ai-page" style={{ paddingBottom: view === 'answer' ? 144 : 48 }}>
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
            <div className="ch-ai-selected-records">
              {selectedRecords.map(id => {
                const rec = records.find(r => r.id === id)
                if (!rec) return null
                return (
                  <span key={id} className="ch-ai-record-chip">
                    {rec.hospital.split(',')[0]}
                    <button aria-label={`Remove ${rec.hospital.split(',')[0]}`} onClick={() => setSelectedRecords(s => s.filter(x => x !== id))}>×</button>
                  </span>
                )
              })}
            </div>
          )}

          <div className="ch-ai-search-wrap">
            <button className="ch-ai-select-records-btn" onClick={() => setShowSelectPanel(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
              Select records{selectedRecords.length > 0 && <span className="ch-ai-record-count">{selectedRecords.length}</span>}
            </button>
            <input
              className="ch-ai-input"
              placeholder="Ask a question about your records"
              value={inputValue}
              onChange={e => { setInputValue(e.target.value); setSubmitError('') }}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              aria-label="Ask about your selected health records"
            />
            <button className="ch-ai-send-btn" onClick={() => handleSend()} disabled={!inputValue.trim()} aria-label="Send question">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>

          {submitError && <p className="ch-ai-error" role="alert">{submitError}</p>}

          <div className="ch-ai-prompt-chips">
            {['Summarise my last visit', 'Explain my medicines and timings', 'When is my next check-up?'].map(chip => (
              <button key={chip} className="ch-chip" onClick={() => { setInputValue(chip); setSubmitError('') }}>{chip}</button>
            ))}
          </div>
          <p style={{ marginTop: 14, color: 'var(--text-sec)', fontSize: 11, textAlign: 'center' }}>Only selected record text and your question are sent to the configured MedGemma service.</p>
        </div>
      )}

      {/* ── ANSWER STATE ── */}
      {view === 'answer' && (
        <div className="ch-ai-answer-view">
          <div className="ch-ai-message-row ch-ai-user-row">
            <div className="ch-ai-user-message">{submittedQuestion}</div>
          </div>

          {/* Answer card */}
          <div className="ch-ai-message-row ch-ai-assistant-row">
          {isLoading ? <div className="ch-ai-not-connected" role="status"><div className="ch-ai-answer-icon" aria-hidden="true">✳</div><div><strong>Chraka AI is reviewing your selected records</strong><p>MedGemma is preparing an answer from the extracted text you selected. This can take a moment.</p></div></div> : answer ? <div className="ch-answer-card"><div className="ch-ai-answer-heading"><div className="ch-ai-answer-icon" aria-hidden="true">✳</div><div><strong>Chraka AI</strong><span>Answer based on selected record text</span></div></div><p style={{ margin: '18px 0', color: 'var(--text-primary)', fontSize: 15, lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>{answer}</p><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>{records.filter(record => selectedRecords.includes(record.id) && record.ocrText?.trim()).map(record => <SourceChip key={record.id} label={record.reason + ' · ' + record.date} />)}</div><div className="ch-answer-disclaimer"><span>⚠</span><span>AI can make mistakes. This summary is not a diagnosis or treatment instruction. Confirm medical decisions with a qualified clinician.</span></div></div> : <div className="ch-ai-not-connected" role="alert"><div className="ch-ai-answer-icon" aria-hidden="true">!</div><div><strong>MedGemma could not answer</strong><p>{submitError || 'Check that the model server is running and configured.'}</p></div></div>}
          </div>

          {/* Doctors who may help */}
        </div>
      )}

      {/* Fixed follow-up bar */}
      {view === 'answer' && (
        <div className="ch-ai-followup">
          <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={() => setShowSelectPanel(true)}>
            Records ({selectedRecords.length})
          </button>
          <input
            className="ch-ai-followup-input"
            placeholder="Ask a follow-up question..."
            value={followupValue}
            onChange={e => setFollowupValue(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend(followupValue)}
            aria-label="Ask a follow-up question"
          />
          <button className="ch-ai-send-btn" onClick={() => handleSend(followupValue)} disabled={!followupValue.trim()} aria-label="Send follow-up question" style={{ flexShrink: 0, position: 'static', transform: 'none' }}>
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
            <p style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 14 }}>
              Choose a person to view their records. Profiles stay separate; select the documents you want Chraka AI to use.
            </p>
            {submitError && <p className="ch-ai-error" role="alert" style={{ marginBottom: 12 }}>{submitError}</p>}
            <div className="ch-ai-person-tabs" role="tablist" aria-label="Choose whose records to view">
              <button type="button" role="tab" aria-selected={selectedRecordPerson === 'owner'} className={selectedRecordPerson === 'owner' ? 'active' : ''} onClick={() => setSelectedRecordPerson('owner')}>
                {OWNER.name} <span>You</span>
              </button>
              {FAMILY_MEMBERS.map(member => (
                <button type="button" role="tab" aria-selected={selectedRecordPerson === member.id} className={selectedRecordPerson === member.id ? 'active' : ''} key={member.id} onClick={() => setSelectedRecordPerson(member.id)}>
                  {member.name} <span>{member.relationship}</span>
                </button>
              ))}
            </div>
            {recordsForSelectedPerson.length > 0 ? recordsForSelectedPerson.map(rec => (
              <div key={rec.id} onClick={() => toggleSelectedRecord(rec.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--ch-border)', cursor: 'pointer' }}>
                <input type="checkbox" readOnly checked={selectedRecords.includes(rec.id)} style={{ width: 16, height: 16, accentColor: 'var(--navy)' }} />
                <div style={{ width: 40, height: 56, background: 'var(--bg-surface)', borderRadius: 6, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)' }}>{'personName' in rec ? rec.reason : rec.hospital.split(',')[0]}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{rec.date}</div>
                  <span className="ch-badge ch-badge-navy" style={{ fontSize: 11, marginTop: 4 }}>{rec.demoRecord || 'personName' in rec ? 'Sample data · ' : ''}{rec.reason}</span>
                  <div style={{ marginTop: 4, fontSize: 11, color: rec.ocrText ? 'var(--ch-success)' : 'var(--text-sec)' }}>{rec.ocrText ? 'Extracted text ready' : 'OCR text not available yet'}</div>
                </div>
              </div>
            )) : <div className="ch-ai-family-record-empty">
              <strong>No records are linked to this profile yet</strong>
              <p>Documents assigned to {FAMILY_MEMBERS.find(member => member.id === selectedRecordPerson)?.name ?? 'this profile'} will appear here.</p>
            </div>}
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
              <div key={i} onClick={() => { setInputValue(q.q); setSubmittedQuestion(q.q); setView('answer'); setShowPastPanel(false) }}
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
