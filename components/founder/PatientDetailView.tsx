'use client'

import { useState } from 'react'
import type { FounderPatient, PatientPlan, PatientStatus } from './founderTypes'
import { badgeClassForStatus } from './CommonUI'
import { BarChart } from './Charts'

interface PatientDetailViewProps {
  patient: FounderPatient
  allPatients: FounderPatient[]
  onBack: () => void
  onSelectPatient: (patientId: string) => void
  onCopyId: (id: string) => void
  onChangeStatus: (patientId: string, newStatus: PatientStatus, reason: string) => void
  onRevealContact: (patientId: string, reason: string) => void
  onRequestSupportAccess: (patientId: string, reason: string, duration: '1 hour' | '24 hours') => void
  onSimulateSupportDecision: (patientId: string, decision: 'Approved' | 'Declined') => void
  onViewTechnicalDiagnostics: (patientId: string) => void
  onContactPatient: (patientId: string, channel: string, note: string) => void
  onEditPatientDetails: (
    patientId: string,
    updates: { name: string; dob: string; phoneFull: string; emailFull: string },
    reason: string
  ) => void
}

const PLAN_CARD_FINISH: Record<PatientPlan, { bg: string; label: string; gold: string }> = {
  Basic:         { bg: 'linear-gradient(135deg,#1E262B,#2B353B)', label: 'BASIC',       gold: '#C9B27C' },
  Care:          { bg: 'linear-gradient(135deg,#0B2F3A,#14566A)', label: 'CARE',        gold: '#D9BC7A' },
  'Family Care': { bg: 'linear-gradient(135deg,#0B0F12,#151B1F)', label: 'FAMILY CARE', gold: '#E3C16F' },
}

function PatientIDCardReplica({ patient }: { patient: FounderPatient }) {
  const style = PLAN_CARD_FINISH[patient.plan]
  return (
    <div
      style={{
        width: 248,
        height: 156,
        borderRadius: 14,
        background: style.bg,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
        border: '1px solid rgba(184,149,90,0.45)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 14, fontWeight: 600, color: style.gold }}>
          Chraka AI
        </span>
        <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', color: style.gold }}>
          {style.label}
        </span>
      </div>
      <div className="chf-mono" style={{ fontSize: 15, fontWeight: 700, letterSpacing: '0.12em', color: style.gold }}>
        {patient.id}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ fontSize: 9, letterSpacing: '0.1em', color: style.gold, opacity: 0.7 }}>MEMBER</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: style.gold, textTransform: 'uppercase' }}>{patient.name}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 9, letterSpacing: '0.1em', color: style.gold, opacity: 0.7 }}>JOINED</div>
          <div style={{ fontSize: 11, color: style.gold }}>{patient.joinedDate}</div>
        </div>
      </div>
    </div>
  )
}

export default function PatientDetailView({
  patient,
  allPatients,
  onBack,
  onSelectPatient,
  onCopyId,
  onChangeStatus,
  onRevealContact,
  onRequestSupportAccess,
  onSimulateSupportDecision,
  onViewTechnicalDiagnostics,
  onContactPatient,
  onEditPatientDetails,
}: PatientDetailViewProps) {
  const [revealed, setRevealed] = useState(false)
  const [showRevealModal, setShowRevealModal] = useState(false)
  const [revealReason, setRevealReason] = useState('')

  const [showEditModal, setShowEditModal] = useState(false)
  const [editName, setEditName] = useState(patient.name)
  const [editDob, setEditDob] = useState(patient.dob)
  const [editPhone, setEditPhone] = useState(patient.phoneFull)
  const [editEmail, setEditEmail] = useState(patient.emailFull)
  const [editReason, setEditReason] = useState('')

  const [showStatusModal, setShowStatusModal] = useState(false)
  const [targetStatus, setTargetStatus] = useState<'Active' | 'Suspended'>(
    patient.status === 'Suspended' ? 'Active' : 'Suspended'
  )
  const [statusReason, setStatusReason] = useState('')

  const [showContactModal, setShowContactModal] = useState(false)
  const [contactChannel, setContactChannel] = useState<'Email' | 'Phone'>('Email')
  const [contactNote, setContactNote] = useState('')

  const [showAccessModal, setShowAccessModal] = useState(false)
  const [accessReason, setAccessReason] = useState('Investigate failed upload / sync error')
  const [accessDuration, setAccessDuration] = useState<'1 hour' | '24 hours'>('1 hour')
  const [diagnosticsExpanded, setDiagnosticsExpanded] = useState(false)

  const storagePct = Math.min(100, Math.round((patient.storageUsedGB / Math.max(patient.storageLimitGB, 1)) * 100))
  const dayLabels = patient.activity30d.map((_, i) => (i === 0 ? '30d ago' : i === 15 ? '15d ago' : i === 29 ? 'Today' : `D-${29 - i}`))

  const handleConfirmReveal = () => {
    if (!revealReason.trim()) return
    onRevealContact(patient.id, revealReason.trim())
    setRevealed(true)
    setRevealReason('')
    setShowRevealModal(false)
  }

  const handleConfirmStatus = () => {
    if (!statusReason.trim()) return
    onChangeStatus(patient.id, targetStatus, statusReason.trim())
    setStatusReason('')
    setShowStatusModal(false)
  }

  const handleRequestAccess = () => {
    if (!accessReason.trim()) return
    onRequestSupportAccess(patient.id, accessReason.trim(), accessDuration)
    setDiagnosticsExpanded(false)
    setShowAccessModal(false)
  }

  const handleSendContact = () => {
    if (!contactNote.trim()) return
    onContactPatient(patient.id, contactChannel, contactNote.trim())
    setContactNote('')
    setShowContactModal(false)
  }

  return (
    <div className="chf-stack">
      <div>
        <button type="button" className="chf-btn chf-btn-ghost" style={{ paddingLeft: 0 }} onClick={onBack}>
          ← Back to Patients
        </button>
      </div>

      {/* Persistent Privacy Notice Box */}
      <div className="chf-notice">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        <span>
          <strong>Medical record contents are never visible here.</strong> Troubleshooting access needs the patient&apos;s consent.
        </span>
      </div>

      {/* Header Card with Large Copyable Chraka ID + Plan Card Replica */}
      <div className="chf-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="chf-mono" style={{ fontSize: 28, fontWeight: 700, color: 'var(--navy)', letterSpacing: '0.04em' }}>
              {patient.id}
            </span>
            <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 34, padding: '0 14px' }} onClick={() => onCopyId(patient.id)}>
              Copy ID
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h1 className="chf-page-title" style={{ fontSize: 30 }}>{patient.name}</h1>
            <span className="chf-chip">{patient.plan}</span>
            <span className={badgeClassForStatus(patient.status)}>{patient.status}</span>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
            <button
              type="button"
              className="chf-btn chf-btn-primary"
              onClick={() => {
                setTargetStatus(patient.status === 'Suspended' ? 'Active' : 'Suspended')
                setStatusReason('')
                setShowStatusModal(true)
              }}
            >
              Change status
            </button>
            <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setShowContactModal(true)}>
              Contact patient
            </button>
            <button
              type="button"
              className="chf-btn chf-btn-secondary"
              onClick={() => {
                setEditName(patient.name)
                setEditDob(patient.dob)
                setEditPhone(patient.phoneFull)
                setEditEmail(patient.emailFull)
                setEditReason('')
                setShowEditModal(true)
              }}
            >
              Edit account
            </button>
          </div>
        </div>

        <PatientIDCardReplica patient={patient} />
      </div>

      {/* Account + Plan & Storage */}
      <div className="chf-grid-2">
        {/* Account */}
        <div className="chf-card">
          <h2 className="chf-section-title" style={{ marginBottom: 18 }}>Account</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Full name</span>
              <span style={{ fontWeight: 500 }}>{patient.name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Date of birth</span>
              <span>{patient.dob}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Phone</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="chf-mono">{revealed ? patient.phoneFull : patient.phoneMasked}</span>
                {!revealed && (
                  <button
                    type="button"
                    className="chf-btn chf-btn-secondary"
                    style={{ height: 30, padding: '0 12px', fontSize: 12 }}
                    onClick={() => setShowRevealModal(true)}
                  >
                    Reveal
                  </button>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Email</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span>{revealed ? patient.emailFull : patient.emailMasked}</span>
                {!revealed && (
                  <button
                    type="button"
                    className="chf-btn chf-btn-secondary"
                    style={{ height: 30, padding: '0 12px', fontSize: 12 }}
                    onClick={() => setShowRevealModal(true)}
                  >
                    Reveal
                  </button>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Account type</span>
              <span>{patient.accountType}</span>
            </div>
            {patient.accountType === 'Family member' && patient.ownerId && (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ color: 'var(--text-sec)' }}>Owner ID</span>
                <button
                  type="button"
                  className="chf-btn chf-btn-ghost chf-mono"
                  style={{ height: 28, padding: '0 6px' }}
                  onClick={() => onSelectPatient(patient.ownerId!)}
                >
                  {patient.ownerId} →
                </button>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Joined date</span>
              <span>{patient.joinedDate}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Last active</span>
              <span>{patient.lastActive}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Verification status</span>
              <span className={patient.verified ? 'chf-badge chf-badge-success' : 'chf-badge chf-badge-amber'}>
                {patient.verified ? 'Verified' : 'Unverified'}
              </span>
            </div>
          </div>
        </div>

        {/* Plan and storage */}
        <div className="chf-card">
          <h2 className="chf-section-title" style={{ marginBottom: 18 }}>Plan and storage</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Current plan</span>
              <span style={{ fontWeight: 600, color: 'var(--navy)' }}>{patient.plan}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Start date</span>
              <span>{patient.planStartDate}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Renewal date</span>
              <span>{patient.renewalDate}</span>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: 'var(--text-sec)' }}>Storage used</span>
                <span className="chf-tabular" style={{ fontWeight: 600 }}>
                  {patient.storageUsedGB} GB of {patient.storageLimitGB} GB ({storagePct}%)
                </span>
              </div>
              <div style={{ height: 8, background: 'var(--bg-surface)', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${storagePct}%`,
                    background: storagePct >= 85 ? 'var(--ch-amber)' : 'var(--navy)',
                    borderRadius: 999,
                  }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-sec)' }}>Family slots used</span>
              <span className="chf-tabular">{patient.familyCount} / {patient.familySlotLimit}</span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--ch-border)', paddingTop: 14 }}>
            <div className="chf-label-upper" style={{ marginBottom: 10 }}>Plan history</div>
            {patient.planHistory.map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, padding: '4px 0' }}>
                <span>{h.change}</span>
                <span style={{ color: 'var(--text-sec)' }}>{h.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Family */}
      <div className="chf-card">
        <h2 className="chf-section-title" style={{ marginBottom: 16 }}>Family</h2>
        {patient.accountType === 'Family member' && patient.ownerId ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <span>
              This profile is a linked family member under owner{' '}
              <strong className="chf-mono">{patient.ownerId}</strong>.
            </span>
            <button type="button" className="chf-btn chf-btn-secondary" onClick={() => onSelectPatient(patient.ownerId!)}>
              Open owner profile ({patient.ownerId}) →
            </button>
          </div>
        ) : patient.linkedMembers.length === 0 ? (
          <p style={{ color: 'var(--text-sec)' }}>No linked family members on this account.</p>
        ) : (
          <div className="chf-table-wrap">
            <table className="chf-table">
              <thead>
                <tr>
                  <th>Chraka ID</th>
                  <th>Relationship</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {patient.linkedMembers.map((m) => {
                  const exists = allPatients.some((p) => p.id === m.chrakaId)
                  return (
                    <tr key={m.chrakaId}>
                      <td className="chf-mono">{m.chrakaId}</td>
                      <td>{m.relationship}</td>
                      <td>
                        <span className={badgeClassForStatus(m.status)}>{m.status}</span>
                      </td>
                      <td>
                        {exists && m.status === 'accepted' ? (
                          <button type="button" className="chf-btn chf-btn-ghost" style={{ height: 32 }} onClick={() => onSelectPatient(m.chrakaId)}>
                            Open member →
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-sec)' }}>Awaiting acceptance</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Activity (counts only) */}
      <div className="chf-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
          <h2 className="chf-section-title">Activity (counts only)</h2>
          <span className="chf-label-upper">No document names, diagnoses, or AI text</span>
        </div>

        <div className="chf-grid-3" style={{ marginBottom: 24, gap: 16 }}>
          {[
            { label: 'Records added', val: patient.recordsCount },
            { label: 'Files uploaded', val: patient.filesUploaded },
            { label: 'AI questions asked', val: patient.aiQuestionsAsked },
            { label: 'Doctors viewed', val: patient.doctorsViewed },
            { label: 'Shares created', val: patient.sharesCreated },
            { label: 'Logins (last 30 days)', val: patient.logins30d },
          ].map((c) => (
            <div key={c.label} className="chf-surface" style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-sec)' }}>{c.label}</span>
              <strong className="chf-tabular" style={{ fontSize: 20, color: 'var(--navy)' }}>{c.val}</strong>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: 24 }}>
          <div className="chf-label-upper" style={{ marginBottom: 10 }}>30-day activity count</div>
          <BarChart labels={dayLabels} values={patient.activity30d} color="#0B2F3A" height={170} unit="events" />
        </div>

        <div>
          <div className="chf-label-upper" style={{ marginBottom: 10 }}>Recent event types</div>
          {patient.recentEvents.map((ev) => (
            <div key={ev.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--ch-border)' }}>
              <span style={{ fontWeight: 500 }}>{ev.type}</span>
              <span style={{ color: 'var(--text-sec)' }}>{ev.timestamp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Support & Temporary Troubleshooting Access */}
      <div className="chf-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 18 }}>
          <div>
            <h2 className="chf-section-title">Support</h2>
            <p style={{ color: 'var(--text-sec)', marginTop: 4 }}>
              Support tickets and patient-consented technical diagnostics.
            </p>
          </div>
          <button type="button" className="chf-btn chf-btn-primary" onClick={() => setShowAccessModal(true)}>
            Request temporary access
          </button>
        </div>

        {/* Support Access State Banner */}
        {patient.supportAccess.state !== 'none' && (
          <div className="chf-surface" style={{ padding: 18, marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className={badgeClassForStatus(patient.supportAccess.state)}>
                  {patient.supportAccess.state === 'Approved' && patient.supportAccess.approvedUntil
                    ? `Approved until ${patient.supportAccess.approvedUntil}`
                    : patient.supportAccess.state}
                </span>
                {patient.supportAccess.reason && (
                  <span style={{ color: 'var(--text-sec)' }}>Reason: {patient.supportAccess.reason}</span>
                )}
              </div>

              {patient.supportAccess.state === 'Waiting for patient approval' && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="chf-btn chf-btn-secondary"
                    style={{ height: 34, padding: '0 14px' }}
                    onClick={() => onSimulateSupportDecision(patient.id, 'Approved')}
                  >
                    Simulate patient approval
                  </button>
                  <button
                    type="button"
                    className="chf-btn chf-btn-danger"
                    style={{ height: 34, padding: '0 14px' }}
                    onClick={() => onSimulateSupportDecision(patient.id, 'Declined')}
                  >
                    Simulate decline
                  </button>
                </div>
              )}

              {patient.supportAccess.state === 'Approved' && !diagnosticsExpanded && (
                <button
                  type="button"
                  className="chf-btn chf-btn-secondary"
                  style={{ height: 36, padding: '0 16px' }}
                  onClick={() => {
                    onViewTechnicalDiagnostics(patient.id)
                    setDiagnosticsExpanded(true)
                  }}
                >
                  View technical diagnostics
                </button>
              )}
            </div>

            {patient.supportAccess.state === 'Approved' && diagnosticsExpanded && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--ch-border)' }}>
                <div className="chf-label-upper" style={{ marginBottom: 10 }}>
                  Technical diagnostics only (never record contents)
                </div>
                <div className="chf-grid-3" style={{ gap: 12 }}>
                  <div className="chf-card" style={{ padding: 14 }}>
                    <div className="chf-label-upper">Upload errors</div>
                    <div className="chf-tabular" style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{patient.diagnostics.uploadErrors}</div>
                  </div>
                  <div className="chf-card" style={{ padding: 14 }}>
                    <div className="chf-label-upper">Total file sizes</div>
                    <div className="chf-tabular" style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{patient.diagnostics.totalFileSizeMB} MB</div>
                  </div>
                  <div className="chf-card" style={{ padding: 14 }}>
                    <div className="chf-label-upper">Sync status</div>
                    <div style={{ fontSize: 16, fontWeight: 600, marginTop: 6, color: 'var(--navy)' }}>{patient.diagnostics.syncStatus}</div>
                  </div>
                </div>
                <div style={{ marginTop: 10, fontSize: 14, color: 'var(--text-sec)' }}>
                  Last diagnostic note: {patient.diagnostics.lastErrorDetail}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tickets list */}
        {patient.supportTickets.length === 0 ? (
          <p style={{ color: 'var(--text-sec)' }}>No support tickets opened by this account.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {patient.supportTickets.map((t) => (
              <div key={t.id} className="chf-surface" style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--navy)' }}>
                    <span className="chf-mono" style={{ marginRight: 10 }}>{t.id}</span>
                    {t.subject}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 2 }}>Updated: {t.updatedAt}</div>
                </div>
                <span className={badgeClassForStatus(t.status)}>{t.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── MODAL: REVEAL CONTACT DETAILS (writes to audit log) ───────── */}
      {showRevealModal && (
        <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && setShowRevealModal(false)}>
          <div className="chf-modal" style={{ maxWidth: 480 }}>
            <h3 className="chf-section-title" style={{ marginBottom: 8 }}>Reveal masked contact details</h3>
            <p style={{ color: 'var(--text-sec)', marginBottom: 18 }}>
              Enter a reason for revealing phone and email for <span className="chf-mono">{patient.id}</span>. This action is recorded in the Audit log.
            </p>
            <label className="chf-label-upper" htmlFor="chf-reveal-reason" style={{ display: 'block', marginBottom: 6 }}>
              Required reason
            </label>
            <input
              id="chf-reveal-reason"
              className="chf-input"
              placeholder="e.g. Support callback for ticket TKT-1045"
              value={revealReason}
              onChange={(e) => setRevealReason(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setShowRevealModal(false)}>
                Cancel
              </button>
              <button type="button" className="chf-btn chf-btn-primary" disabled={!revealReason.trim()} onClick={handleConfirmReveal}>
                Reveal &amp; log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: STATUS CHANGE (Active / Suspended + required reason) ─ */}
      {showStatusModal && (
        <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && setShowStatusModal(false)}>
          <div className="chf-modal" style={{ maxWidth: 500 }}>
            <h3 className="chf-section-title" style={{ marginBottom: 8 }}>Change account status</h3>
            <p style={{ color: 'var(--text-sec)', marginBottom: 18 }}>
              Suspending <span className="chf-mono">{patient.id}</span> blocks sign-in and deletes nothing. Every change is written to the Audit log.
            </p>

            <div className="chf-label-upper" style={{ marginBottom: 8 }}>New status</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 18 }}>
              {(['Active', 'Suspended'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`chf-btn ${targetStatus === st ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                  onClick={() => setTargetStatus(st)}
                >
                  {st}
                </button>
              ))}
            </div>

            <label className="chf-label-upper" htmlFor="chf-status-reason" style={{ display: 'block', marginBottom: 6 }}>
              Reason (required)
            </label>
            <textarea
              id="chf-status-reason"
              className="chf-textarea"
              placeholder="Explain why the account status is being updated…"
              value={statusReason}
              onChange={(e) => setStatusReason(e.target.value)}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setShowStatusModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className={`chf-btn ${targetStatus === 'Suspended' ? 'chf-btn-danger' : 'chf-btn-primary'}`}
                disabled={!statusReason.trim()}
                onClick={handleConfirmStatus}
              >
                Confirm {targetStatus}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: REQUEST TEMPORARY ACCESS ───────────────────────────── */}
      {showAccessModal && (
        <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && setShowAccessModal(false)}>
          <div className="chf-modal" style={{ maxWidth: 520 }}>
            <h3 className="chf-section-title" style={{ marginBottom: 8 }}>Request temporary troubleshooting access</h3>
            <p style={{ color: 'var(--text-sec)', marginBottom: 18 }}>
              The patient must approve this request in their own app. Even when approved, only technical diagnostics are visible — never record contents.
            </p>

            <div style={{ marginBottom: 18 }}>
              <label className="chf-label-upper" htmlFor="chf-access-reason" style={{ display: 'block', marginBottom: 6 }}>
                Reason
              </label>
              <input
                id="chf-access-reason"
                className="chf-input"
                value={accessReason}
                onChange={(e) => setAccessReason(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <div className="chf-label-upper" style={{ marginBottom: 8 }}>Duration</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {(['1 hour', '24 hours'] as const).map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    className={`chf-btn ${accessDuration === dur ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                    onClick={() => setAccessDuration(dur)}
                  >
                    {dur}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setShowAccessModal(false)}>
                Cancel
              </button>
              <button type="button" className="chf-btn chf-btn-primary" disabled={!accessReason.trim()} onClick={handleRequestAccess}>
                Send approval request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: CONTACT PATIENT ────────────────────────────────────── */}
      {showContactModal && (
        <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && setShowContactModal(false)}>
          <div className="chf-modal" style={{ maxWidth: 500 }}>
            <h3 className="chf-section-title" style={{ marginBottom: 8 }}>Contact patient</h3>
            <p style={{ color: 'var(--text-sec)', marginBottom: 16 }}>
              Send a non-medical account notice to <span className="chf-mono">{patient.id}</span> ({patient.name}).
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
              {(['Email', 'Phone'] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  className={`chf-btn ${contactChannel === ch ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                  onClick={() => setContactChannel(ch)}
                >
                  {ch}
                </button>
              ))}
            </div>
            <textarea
              className="chf-textarea"
              placeholder="Write account message (billing, storage limit, or support follow-up)…"
              value={contactNote}
              onChange={(e) => setContactNote(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setShowContactModal(false)}>
                Cancel
              </button>
              <button type="button" className="chf-btn chf-btn-primary" disabled={!contactNote.trim()} onClick={handleSendContact}>
                Send notice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: EDIT ACCOUNT DETAILS (FOUNDER ONLY) ────────────────── */}
      {showEditModal && (
        <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && setShowEditModal(false)}>
          <div className="chf-modal" style={{ maxWidth: 520 }}>
            <h3 className="chf-section-title" style={{ marginBottom: 8 }}>Edit patient account details</h3>
            <p style={{ color: 'var(--text-sec)', marginBottom: 16 }}>
              Patients cannot edit profile identity or contact info directly. Updates for <span className="chf-mono">{patient.id}</span> sync to the dashboard and are written to the audit log.
            </p>
            <div className="chf-stack" style={{ gap: 12 }}>
              <div className="chf-grid-2" style={{ gap: 12 }}>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Full name</label>
                  <input className="chf-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Date of birth</label>
                  <input className="chf-input" value={editDob} onChange={(e) => setEditDob(e.target.value)} />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Phone number</label>
                  <input className="chf-input chf-mono" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Email address</label>
                  <input className="chf-input" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Reason (required for audit log)</label>
                <input
                  className="chf-input"
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="e.g. Verified patient request via support ticket"
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="chf-btn chf-btn-primary"
                disabled={!editName.trim() || !editReason.trim()}
                onClick={() => {
                  onEditPatientDetails(
                    patient.id,
                    {
                      name: editName.trim(),
                      dob: editDob.trim(),
                      phoneFull: editPhone.trim(),
                      emailFull: editEmail.trim(),
                    },
                    editReason.trim()
                  )
                  setShowEditModal(false)
                }}
              >
                Save account updates
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
