'use client'

import { useState } from 'react'
import { OWNER, FAMILY_MEMBERS } from '@/components/dashboard/data'

interface ProfilePageProps {
  plan: 'basic' | 'care' | 'family-care'
  onNavigate: (page: string) => void
}

const PLAN_CARD_STYLES = {
  basic:        { bg: 'linear-gradient(135deg,#1E262B,#2B353B)', label: 'BASIC',       textColor: '#C9B27C' },
  care:         { bg: 'linear-gradient(135deg,#0B2F3A,#14566A)', label: 'CARE',        textColor: '#D9BC7A' },
  'family-care':{ bg: 'linear-gradient(135deg,#0B0F12,#0B0F12)', label: 'FAMILY CARE', textColor: '#E3C16F' },
}

function IDCardFront({ plan, name, memberId, memberSince, dob, relationship }: {
  plan: keyof typeof PLAN_CARD_STYLES, name: string, memberId: string, memberSince: string, dob: string, relationship?: string
}) {
  const style = PLAN_CARD_STYLES[plan]
  const goldGrad = `linear-gradient(180deg, ${style.textColor} 0%, ${style.textColor}99 100%)`
  const GoldText = ({ children, size = 14 }: { children: React.ReactNode, size?: number }) => (
    <span style={{ background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: size }}>{children}</span>
  )
  return (
    <div style={{ position: 'absolute', inset: 0, background: style.bg, padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      {/* Pattern overlay */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.04,
        backgroundImage: plan === 'basic'
          ? 'repeating-linear-gradient(-45deg,#fff 0,#fff 1px,transparent 1px,transparent 8px)'
          : plan === 'care'
          ? 'repeating-linear-gradient(0deg,#fff 0,#fff 1px,transparent 1px,transparent 10px),repeating-linear-gradient(90deg,#fff 0,#fff 1px,transparent 1px,transparent 10px)'
          : 'repeating-linear-gradient(0deg,#fff 0,#fff 2px,rgba(0,0,0,0.5) 2px,rgba(0,0,0,0.5) 4px)',
        pointerEvents: 'none',
      }} />
      {/* Inset border */}
      <div style={{ position: 'absolute', inset: 10, border: '1px solid rgba(184,149,90,0.45)', borderRadius: 12, pointerEvents: 'none' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
        <span style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontSize: 18, fontWeight: 600, background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Chraka AI</span>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.75 }}>{style.label}</div>
          {relationship && <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.6, marginTop: 2 }}>{relationship}</div>}
        </div>
      </div>

      {/* Chip + ID */}
      <div style={{ position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div style={{ width: 42, height: 32, border: '1px solid rgba(184,149,90,0.6)', borderRadius: 4, background: 'rgba(184,149,90,0.08)' }} />
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(184,149,90,0.7)" strokeWidth="1.25">
            <path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>
          </svg>
        </div>
        <div className="ch-id-number" style={{ fontSize: 22, letterSpacing: '0.14em' }}>{memberId}</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', position: 'relative' }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.6, marginBottom: 2 }}>MEMBER NAME</div>
          <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontSize: 16, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{name}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.6, marginBottom: 2 }}>MEMBER SINCE</div>
          <div style={{ fontSize: 13, fontFamily: "'Courier New',monospace", letterSpacing: '0.06em', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{memberSince}</div>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.6, marginTop: 6, marginBottom: 2 }}>DATE OF BIRTH</div>
          <div style={{ fontSize: 12, fontFamily: "'Courier New',monospace", background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{dob}</div>
        </div>
      </div>
    </div>
  )
}

function IDCardBack({ plan, bloodGroup, phone, email }: { plan: keyof typeof PLAN_CARD_STYLES, bloodGroup: string, phone: string, email: string }) {
  const style = PLAN_CARD_STYLES[plan]
  const goldGrad = `linear-gradient(180deg, ${style.textColor} 0%, ${style.textColor}99 100%)`
  return (
    <div style={{ position: 'absolute', inset: 0, background: style.bg, transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}>
      {/* Magnetic stripe */}
      <div style={{ background: 'rgba(0,0,0,0.65)', height: 44, marginBottom: 20 }} />
      <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 10, height: 'calc(100% - 64px)', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.6, marginBottom: 2 }}>BLOOD GROUP</div>
              <div style={{ fontSize: 20, fontWeight: 700, background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{bloodGroup}</div>
              <div style={{ marginTop: 12, fontSize: 13, background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{phone}</div>
              <div style={{ fontSize: 13, background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginTop: 4 }}>{email}</div>
            </div>
            {/* QR placeholder */}
            <div style={{ width: 60, height: 60, border: '1.5px solid rgba(184,149,90,0.5)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: 'rgba(184,149,90,0.6)', fontWeight: 600 }}>QR</div>
          </div>
        </div>
        <div style={{ fontSize: 10, background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.55, lineHeight: 1.5 }}>
          This card is a Chraka AI member ID. It is not a medical record.
        </div>
      </div>
    </div>
  )
}

function FullIDCard({ plan, name, memberId, memberSince, dob, bloodGroup, phone, email, relationship }: {
  plan: keyof typeof PLAN_CARD_STYLES, name: string, memberId: string, memberSince: string, dob: string, bloodGroup: string, phone: string, email: string, relationship?: string
}) {
  const [flipped, setFlipped] = useState(false)
  return (
    <div>
      <div className="ch-id-card-scene">
        <div className={`ch-id-card-flip ch-id-card-hover${flipped ? ' flipped' : ''}`} style={{ width: 480, height: 303 }}>
          <div className="ch-id-card-face" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', borderRadius: 20, overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.25),0 2px 8px rgba(0,0,0,0.15)' }}>
            <IDCardFront plan={plan} name={name} memberId={memberId} memberSince={memberSince} dob={dob} relationship={relationship} />
          </div>
          <div className="ch-id-card-face" style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', borderRadius: 20, overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.25),0 2px 8px rgba(0,0,0,0.15)' }}>
            <IDCardBack plan={plan} bloodGroup={bloodGroup} phone={phone} email={email} />
          </div>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <button className="ch-btn ch-btn-secondary" onClick={() => setFlipped(f => !f)}>
          {flipped ? '← Show front' : 'Flip card →'}
        </button>
      </div>
    </div>
  )
}

function MiniCard({ plan, name, memberId, onClick }: { plan: keyof typeof PLAN_CARD_STYLES, name: string, memberId: string, onClick: () => void }) {
  const style = PLAN_CARD_STYLES[plan]
  const goldGrad = `linear-gradient(180deg, ${style.textColor} 0%, ${style.textColor}99 100%)`
  return (
    <div onClick={onClick} style={{ width: 200, height: 126, borderRadius: 12, background: style.bg, padding: 14, cursor: 'pointer', position: 'relative', overflow: 'hidden', flexShrink: 0, boxShadow: '0 4px 16px rgba(0,0,0,0.2)', transition: 'transform 0.2s' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'none'}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Chraka AI</span>
        <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.75 }}>{style.label}</span>
      </div>
      <div style={{ fontFamily: "'Courier New',monospace", fontSize: 13, letterSpacing: '0.1em', fontWeight: 700, background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginTop: 'auto', position: 'absolute', bottom: 36, left: 14 }}>{memberId}</div>
      <div style={{ position: 'absolute', bottom: 14, left: 14 }}>
        <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: 0.6 }}>MEMBER NAME</div>
        <div style={{ fontSize: 11, fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', background: goldGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{name}</div>
      </div>
    </div>
  )
}

export default function ProfilePage({ plan, onNavigate }: ProfilePageProps) {
  const [editMode, setEditMode] = useState(false)
  const [modalCard, setModalCard] = useState<{ name: string, memberId: string } | null>(null)

  const storagePercent = (2.1 / 50) * 100

  return (
    <div className="ch-page ch-profile-page">
      <div className="ch-page-header">
        <div>
          <p className="ch-label">Profile</p>
          <h1 className="ch-page-title">Your Chraka ID</h1>
        </div>
      </div>

      {/* Main two-column layout */}
      <div className="ch-profile-layout" style={{ display: 'grid', gridTemplateColumns: '520px 1fr', gap: 48, alignItems: 'flex-start' }}>
        {/* Left: ID card */}
        <div>
          <FullIDCard
            plan={plan}
            name={OWNER.name}
            memberId={OWNER.id}
            memberSince={OWNER.memberSince}
            dob={OWNER.dob}
            bloodGroup={OWNER.bloodGroup}
            phone={OWNER.phone}
            email={OWNER.email}
          />
        </div>

        {/* Right: Details */}
        <div>
          <div className="ch-card" style={{ padding: 28, marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 20, color: 'var(--navy)' }}>Your details</h2>
              <button className="ch-btn ch-btn-ghost ch-btn-sm" onClick={() => setEditMode(e => !e)}>
                {editMode ? 'Cancel' : 'Edit details ✎'}
              </button>
            </div>

            {/* Basic details */}
            <div style={{ marginBottom: 20, paddingBottom: 20, borderBottom: '1px solid var(--ch-border)' }}>
              <div className="ch-label" style={{ marginBottom: 12 }}>Basic details</div>
              <div className="ch-form-row">
                {[['Full name', OWNER.name], ['Date of birth', OWNER.dob], ['Gender', OWNER.gender], ['Blood group', OWNER.bloodGroup]].map(([label, value]) => (
                  <div key={label}>
                    <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-sec)', marginBottom: 4 }}>{label}</div>
                    {editMode ? <input className="ch-input" defaultValue={value} style={{ height: 38 }} /> : <div style={{ fontSize: 15, color: 'var(--text-primary)' }}>{value}</div>}
                  </div>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div style={{ marginBottom: 20, paddingBottom: 20, borderBottom: '1px solid var(--ch-border)' }}>
              <div className="ch-label" style={{ marginBottom: 12 }}>Contact</div>
              <div className="ch-form-row">
                {[['Phone', OWNER.phone], ['Email', OWNER.email]].map(([label, value]) => (
                  <div key={label}>
                    <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-sec)', marginBottom: 4 }}>{label}</div>
                    {editMode ? <input className="ch-input" defaultValue={value} style={{ height: 38 }} /> : <div style={{ fontSize: 15, color: 'var(--text-primary)' }}>{value}</div>}
                  </div>
                ))}
              </div>
            </div>

            {/* Account (read-only) */}
            <div>
              <div className="ch-label" style={{ marginBottom: 12 }}>Account</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[['Member ID', OWNER.id], ['Member since', OWNER.memberSince], ['Plan', 'Family Care']].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-sec)' }}>{label}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: 'var(--text-primary)' }}>
                      {value}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-sec)" strokeWidth="1.5" aria-label="Cannot be changed"><title>Cannot be changed</title><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {editMode && (
              <div style={{ display: 'flex', gap: 12, marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--ch-border)' }}>
                <button className="ch-btn ch-btn-primary" onClick={() => setEditMode(false)}>Save changes</button>
                <button className="ch-btn ch-btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
              </div>
            )}
          </div>

          {/* Plan summary */}
          <div className="ch-card" style={{ padding: 24 }}>
            <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 18, color: 'var(--navy)', marginBottom: 16 }}>Plan summary</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              {[['Plan', 'Family Care'], ['Family slots', '3 of 5 used'], ['Renewal', '25 Jan 2027']].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-sec)' }}>{k}</span>
                  <span style={{ fontWeight: 600, color: 'var(--navy)' }}>{v}</span>
                </div>
              ))}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-sec)' }}>Storage</span>
                  <span style={{ fontWeight: 600, color: 'var(--navy)' }}>2.1 GB of 50 GB</span>
                </div>
                <div style={{ height: 4, background: 'var(--bg-surface)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${storagePercent}%`, background: 'var(--navy)', borderRadius: 2 }} />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={() => onNavigate('plans')}>View all plans</button>
              <button className="ch-btn ch-btn-ghost ch-btn-sm" onClick={() => onNavigate('plans')}>Change plan</button>
            </div>
          </div>
        </div>
      </div>

      {/* Plan card designs */}
      <div style={{ marginTop: 64 }}>
        <h2 style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 22, color: 'var(--navy)', marginBottom: 20 }}>Plan card designs</h2>
        <div style={{ display: 'flex', gap: 20 }}>
          {(['basic', 'care', 'family-care'] as const).map(p => (
            <div key={p} style={{ position: 'relative' }}>
              <MiniCard plan={p} name={OWNER.name} memberId={OWNER.id} onClick={() => setModalCard({ name: OWNER.name, memberId: OWNER.id })} />
              {p === plan && <div style={{ position: 'absolute', top: -8, right: -8, background: 'var(--navy)', color: '#fff', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', padding: '2px 8px', borderRadius: 999, textTransform: 'uppercase' }}>Current</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Family cards */}
      <div style={{ marginTop: 48 }}>
        <h2 style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 22, color: 'var(--navy)', marginBottom: 20 }}>Family cards</h2>
        <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 8 }}>
          <MiniCard plan={plan} name={OWNER.name} memberId={OWNER.id} onClick={() => setModalCard({ name: OWNER.name, memberId: OWNER.id })} />
          {FAMILY_MEMBERS.map((m, i) => (
            <MiniCard key={m.id} plan={plan} name={m.name} memberId={m.id} onClick={() => setModalCard({ name: m.name, memberId: m.id })} />
          ))}
        </div>
      </div>

      {/* Card detail modal */}
      {modalCard && (
        <div className="ch-backdrop" onClick={() => setModalCard(null)}>
          <div className="ch-modal" style={{ maxWidth: 580 }} onClick={e => e.stopPropagation()}>
            <div className="ch-modal-header">
              <h2 className="ch-modal-title">{modalCard.name}</h2>
              <button className="ch-modal-close" onClick={() => setModalCard(null)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <FullIDCard
                plan={plan}
                name={modalCard.name}
                memberId={modalCard.memberId}
                memberSince={OWNER.memberSince}
                dob={OWNER.dob}
                bloodGroup={OWNER.bloodGroup}
                phone={OWNER.phone}
                email={OWNER.email}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
