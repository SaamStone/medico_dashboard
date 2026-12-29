'use client'

import { useState } from 'react'
import { FAMILY_MEMBERS, PENDING_MEMBERS } from '@/components/dashboard/data'
import { matchesTokens } from '@/components/dashboard/searchIndex'

interface FamilyPageProps {
  plan: 'basic' | 'care' | 'family-care'
  onNavigate: (page: string) => void
  onViewMemberRecords: (memberName: string) => void
  searchQuery?: string
  onClearSearch?: () => void
}

const BG_COLORS = ['linear-gradient(135deg,#0B2F3A,#14566A)', 'linear-gradient(135deg,#0B2F3A,#1A4A5A)', 'linear-gradient(135deg,#0D3545,#0B2F3A)']

function MiniIDCard({ member, bgIndex, flipped }: { member: typeof FAMILY_MEMBERS[0], bgIndex: number, flipped: boolean }) {
  const initials = member.name.split(' ').map(n => n[0]).join('').slice(0, 2)
  return (
    <div style={{ perspective: 600, width: 240, height: 151, flexShrink: 0 }}>
      <div style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d', transition: 'transform 0.6s ease-in-out', transform: flipped ? 'rotateY(180deg)' : 'none' }}>
        {/* Front */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 12,
          background: BG_COLORS[bgIndex % BG_COLORS.length],
          backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
          padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: 11, fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, background: 'linear-gradient(180deg,#D4B56A,#A87B30)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Chraka AI</span>
            <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', background: 'linear-gradient(180deg,#D4B56A,#A87B30)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.8 }}>{member.relationship}</span>
          </div>
          <div style={{ textAlign: 'center', fontFamily: "'Courier New',monospace", letterSpacing: '0.12em', fontSize: 15, fontWeight: 700, background: 'linear-gradient(90deg,#A87B30,#D4B56A,#A87B30)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {member.id}
          </div>
          <div>
            <div style={{ fontSize: 8, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', background: 'linear-gradient(180deg,#D4B56A,#A87B30)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.65 }}>MEMBER NAME</div>
            <div style={{ fontSize: 12, fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'linear-gradient(180deg,#D4B56A,#A87B30)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{member.name}</div>
          </div>
        </div>
        {/* Back */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 12,
          background: BG_COLORS[bgIndex % BG_COLORS.length],
          backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)', padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
        }}>
          <div style={{ height: 24, background: 'rgba(0,0,0,0.6)', borderRadius: 3, marginBottom: 8 }} />
          <div style={{ fontSize: 10, background: 'linear-gradient(180deg,#D4B56A,#A87B30)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 4 }}>Blood Group · {member.bloodGroup}</div>
          <div style={{ fontSize: 8, background: 'linear-gradient(180deg,#D4B56A,#A87B30)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.75 }}>This card is a Chraka AI member ID.</div>
        </div>
      </div>
    </div>
  )
}

function FamilyMemberCard({ member, bgIndex, onViewRecords }: { member: typeof FAMILY_MEMBERS[0], bgIndex: number, onViewRecords: () => void }) {
  const [flipped, setFlipped] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  return (
    <div className="ch-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <MiniIDCard member={member} bgIndex={bgIndex} flipped={flipped} />
      <div>
        <span className="ch-badge ch-badge-navy" style={{ marginBottom: 8 }}>{member.relationship}</span>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)', marginBottom: 4 }}>{member.name}</div>
        <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 2 }}>{member.recordBlocks} record blocks · Last record: {member.lastRecord}</div>
        <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>Next check-up: {member.nextCheckup}</div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="ch-btn ch-btn-primary ch-btn-sm" onClick={onViewRecords}>View records</button>
        <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={() => setFlipped(f => !f)}>Flip card</button>
        <button className="ch-btn ch-btn-ghost ch-btn-sm" onClick={() => setShowEdit(true)}>Edit</button>
      </div>
      {showEdit && (
        <>
          <div className="ch-backdrop" onClick={() => setShowEdit(false)} />
          <div className="ch-side-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 22, color: 'var(--navy)' }}>Edit — {member.name}</h2>
              <button className="ch-modal-close" onClick={() => setShowEdit(false)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <div className="ch-form-group"><label className="ch-label-text">Full name</label><input className="ch-input" defaultValue={member.name} /></div>
            <div className="ch-form-group"><label className="ch-label-text">Relationship</label><input className="ch-input" defaultValue={member.relationship} /></div>
            <div className="ch-form-group"><label className="ch-label-text">Date of birth</label><input className="ch-input" defaultValue={member.dob} /></div>
            <div className="ch-form-group"><label className="ch-label-text">Blood group</label><input className="ch-input" defaultValue={member.bloodGroup} /></div>
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button className="ch-btn ch-btn-primary" style={{ flex: 1 }} onClick={() => setShowEdit(false)}>Save changes</button>
              <button className="ch-btn ch-btn-secondary" onClick={() => setShowEdit(false)}>Cancel</button>
            </div>
            <div style={{ marginTop: 24, paddingTop: 24, borderTop: '1px solid var(--ch-border)' }}>
              <button className="ch-btn ch-btn-destructive" style={{ width: '100%' }}>Remove member</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function AddMemberModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1)
  const [manageSelf, setManageSelf] = useState(false)
  return (
    <div className="ch-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="ch-modal">
        <div className="ch-modal-header">
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)', marginBottom: 4 }}>Step {step} of 2</div>
            <h2 className="ch-modal-title">{step === 1 ? 'Add a family member' : 'Confirm and send'}</h2>
          </div>
          <button className="ch-modal-close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        {step === 1 && (
          <div>
            <div className="ch-form-group"><label className="ch-label-text">Full name</label><input className="ch-input" placeholder="e.g. Priya Sharma" /></div>
            <div className="ch-form-group">
              <label className="ch-label-text">Relationship</label>
              <select className="ch-input" style={{ appearance: 'auto' }}>
                {['Mother','Father','Spouse','Child','Brother','Sister','Other'].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="ch-form-group"><label className="ch-label-text">Date of birth</label><input className="ch-input" type="date" /></div>
            <div className="ch-form-group"><label className="ch-label-text">Phone number</label><input className="ch-input" placeholder="+91 XXXXX XXXXX" /></div>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--ch-border)', borderRadius: 10, padding: 16, marginBottom: 16 }}>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', fontSize: 14 }}>
                <input type="checkbox" checked={manageSelf} onChange={e => setManageSelf(e.target.checked)} style={{ marginTop: 2, accentColor: 'var(--navy)' }} />
                <span>This person doesn't use the app. I will manage their records.</span>
              </label>
              {manageSelf && (
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', fontSize: 13, color: 'var(--text-sec)', marginTop: 12, marginLeft: 26 }}>
                  <input type="checkbox" style={{ marginTop: 2, accentColor: 'var(--navy)' }} />
                  <span>I am allowed to manage this person's medical records.</span>
                </label>
              )}
            </div>
            {!manageSelf && <p style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 20 }}>They will get a message asking them to accept. You can see their records only after they accept.</p>}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="ch-btn ch-btn-secondary" onClick={onClose}>Cancel</button>
              <button className="ch-btn ch-btn-primary" onClick={() => setStep(2)}>Next →</button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--ch-border)', borderRadius: 10, padding: 20, marginBottom: 24, fontSize: 14, lineHeight: 1.7, color: 'var(--text-primary)' }}>
              <div><strong>Name:</strong> (name from step 1)</div>
              <div><strong>Relationship:</strong> (selected relationship)</div>
              <div style={{ marginTop: 12, color: 'var(--text-sec)' }}>You will send a message to their phone number.</div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="ch-btn ch-btn-secondary" onClick={() => setStep(1)}>← Back</button>
              <button className="ch-btn ch-btn-secondary" onClick={onClose}>Add member</button>
              <button className="ch-btn ch-btn-primary" onClick={onClose}>Send invitation</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function FamilyPage({
  plan,
  onNavigate,
  onViewMemberRecords,
  searchQuery = '',
  onClearSearch,
}: FamilyPageProps) {
  const [showAddModal, setShowAddModal] = useState(false)

  const filteredMembers = FAMILY_MEMBERS.filter((m) =>
    matchesTokens(`${m.name} ${m.relationship} ${m.bloodGroup} ${m.lastRecord} ${m.nextCheckup}`, searchQuery)
  )
  const filteredPending = PENDING_MEMBERS.filter((m) =>
    matchesTokens(`${m.name} ${m.relationship}`, searchQuery)
  )

  if (plan !== 'family-care' && plan !== 'care') {
    return (
      <div className="ch-page">
        <div className="ch-lock-wrap">
          <div className="ch-lock-blur" style={{ minHeight: '50vh' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, padding: '40px 0' }}>
              {[0,1,2].map(i => <div key={i} className="ch-card" style={{ height: 300 }} />)}
            </div>
          </div>
          <div className="ch-lock-card-wrap">
            <div className="ch-lock-card">
              <div className="ch-lock-icon">👨‍👩‍👧</div>
              <div className="ch-lock-title">Add family members with Care or Family Care</div>
              <div className="ch-lock-desc">Add up to 4 family members on Care or 5 on Family Care. Everyone gets their own Chraka ID.</div>
              <button className="ch-btn ch-btn-primary" onClick={() => onNavigate('plans')}>See plans</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const maxMembers = plan === 'family-care' ? 5 : 4

  return (
    <div className="ch-page">
      <div className="ch-page-header">
        <div>
          <p className="ch-label">Family</p>
          <h1 className="ch-page-title">Family records</h1>
          <p className="ch-page-subtitle">Manage records for the people in your account.</p>
          <p style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 4 }}>{FAMILY_MEMBERS.length} of {maxMembers} members used</p>
        </div>
      </div>

      {searchQuery.trim() && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <span className="ch-badge ch-badge-navy">
            Showing {filteredMembers.length + filteredPending.length} member{(filteredMembers.length + filteredPending.length) !== 1 ? 's' : ''} for &ldquo;{searchQuery.trim()}&rdquo;
          </span>
          {onClearSearch && (
            <button type="button" className="ch-btn ch-btn-ghost ch-btn-sm" onClick={onClearSearch}>
              Clear filter
            </button>
          )}
        </div>
      )}

      <div className="ch-family-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginTop: 24 }}>
        {filteredMembers.map((member, i) => (
          <FamilyMemberCard key={member.id} member={member} bgIndex={i} onViewRecords={() => onViewMemberRecords(member.name)} />
        ))}

        {/* Pending member */}
        {filteredPending.map((m, i) => (
          <div key={i} className="ch-card" style={{ padding: 20, opacity: 0.6 }}>
            <div style={{ width: 240, height: 151, background: 'var(--bg-surface)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: 13, color: 'var(--text-sec)' }}>ID pending</span>
            </div>
            <span className="ch-badge ch-badge-amber" style={{ marginBottom: 8 }}>Invitation pending</span>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)', marginBottom: 2 }}>{m.name}</div>
            <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{m.relationship}</div>
          </div>
        ))}

        {/* Add member card */}
        <div onClick={() => setShowAddModal(true)} style={{ border: '1.5px dashed var(--ch-border)', borderRadius: 14, padding: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', minHeight: 240, flexDirection: 'column', gap: 10, transition: 'border-color 0.2s' }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--navy)'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--ch-border)'}>
          <div style={{ width: 48, height: 48, border: '1.5px dashed var(--ch-border)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, color: 'var(--text-sec)' }}>+</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-sec)' }}>Add family member</div>
        </div>
      </div>

      {showAddModal && <AddMemberModal onClose={() => setShowAddModal(false)} />}
    </div>
  )
}
