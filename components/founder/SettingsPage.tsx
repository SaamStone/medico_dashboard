'use client'

import { useState, useMemo, useRef } from 'react'
import type { FounderSettingsState, TeamRole, TeamMember } from './founderTypes'
import { PageSearchBar, ConfirmModal, badgeClassForStatus } from './CommonUI'
import { exportCsv } from './founderData'
import { useDirectoryData } from '../dashboard/directoryStore'
import type { DirectoryDoctor, DirectoryHospital } from '../dashboard/directoryStore'
import { saveDoctorPhotoOverride, uploadDoctorBackgroundImage, useDoctorPhoto } from '../dashboard/doctorPhotoStore'
import { saveHospitalPhotoOverride, uploadHospitalBackgroundImage, useHospitalPhoto } from '../dashboard/hospitalPhotoStore'
import HospitalDoctorRegistryPanel from './HospitalDoctorRegistryPanel'

export type SettingsSectionId =
  | 'profile'
  | 'security'
  | 'team'
  | 'plans'
  | 'ads'
  | 'notifications'
  | 'support-policy'
  | 'privacy'
  | 'branding'
  | 'hospitals-doctors'
  | 'system'

interface SettingsPageProps {
  settings: FounderSettingsState
  onSaveSettings: (updated: FounderSettingsState, sectionLabel: string, sensitive: boolean) => void
  onExportAuditLog: () => void
  onToast: (msg: string) => void
}

const SECTION_META: { id: SettingsSectionId; label: string; keywords: string }[] = [
  { id: 'profile', label: 'Profile & account', keywords: 'founder name email phone photo language telugu hindi timezone ist utc date format inr' },
  { id: 'security', label: 'Security', keywords: 'password two-factor 2fa authenticator backup codes sessions sign out login alerts' },
  { id: 'team', label: 'Team & roles', keywords: 'team member invite role founder support ad manager viewer permissions' },
  { id: 'plans', label: 'Plans & pricing', keywords: 'basic care family care price storage limit ai slots features preview renewal' },
  { id: 'ads', label: 'Ad settings', keywords: 'slots rotation seconds image size rate card rules blocked categories review checklist target' },
  { id: 'notifications', label: 'Notifications', keywords: 'email in-app signups review queue storage limit failed uploads overdue alerts' },
  { id: 'support-policy', label: 'Support access policy', keywords: '1 hour 24 hours patient approval technical diagnostics locked' },
  { id: 'privacy', label: 'Data & privacy', keywords: 'retention deleted accounts 30 days consent notice version history data requests export audit' },
  { id: 'branding', label: 'Branding & images', keywords: 'logo product name support email phone footer shared using chraka doctor photo image' },
  { id: 'hospitals-doctors', label: 'Hospitals & Doctors', keywords: 'hospital doctor specialist register cardiology neurology clinics' },
  { id: 'system', label: 'System status', keywords: 'backup hosting storage version technical support' },
]

function DoctorPhotoRow({
  doctor,
  onChanged,
}: {
  doctor: DirectoryDoctor
  onChanged: (msg: string) => void
}) {
  const { photoSrc, hasCustomPhoto } = useDoctorPhoto(doctor.id, doctor.photo)
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <div
      className="chf-surface"
      style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            overflow: 'hidden',
            background: 'var(--navy)',
            flexShrink: 0,
            border: '1px solid var(--ch-border)',
          }}
        >
          {photoSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoSrc}
              alt={doctor.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
            />
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: 14 }}>{doctor.name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>
            {doctor.hospital} · {hasCustomPhoto ? 'Custom image active' : 'Default image'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            await uploadDoctorBackgroundImage(doctor.id, f)
            onChanged(`Updated display image for ${doctor.name}`)
          }}
        />
        <button
          type="button"
          className="chf-btn chf-btn-secondary"
          style={{ height: 34, padding: '0 12px', fontSize: 12 }}
          onClick={() => fileRef.current?.click()}
        >
          {hasCustomPhoto ? 'Change image' : 'Upload image'}
        </button>
        {hasCustomPhoto && (
          <button
            type="button"
            className="chf-btn chf-btn-ghost"
            style={{ height: 34, padding: '0 10px', fontSize: 12 }}
            onClick={() => {
              saveDoctorPhotoOverride(doctor.id, null)
              onChanged(`Reset image for ${doctor.name} to default`)
            }}
          >
            Reset
          </button>
        )}
      </div>
    </div>
  )
}

function HospitalPhotoRow({
  hospital,
  onChanged,
}: {
  hospital: DirectoryHospital
  onChanged: (msg: string) => void
}) {
  const { photoSrc, hasCustomPhoto } = useHospitalPhoto(hospital.id, hospital.photo)
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <div
      className="chf-surface"
      style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <div
          style={{
            width: 56,
            height: 40,
            borderRadius: 8,
            overflow: 'hidden',
            background: 'var(--navy)',
            flexShrink: 0,
            border: '1px solid var(--ch-border)',
          }}
        >
          {photoSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoSrc}
              alt={hospital.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: 14 }}>{hospital.name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>
            {hospital.location} · {hasCustomPhoto ? 'Custom image active' : 'Default image'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            await uploadHospitalBackgroundImage(hospital.id, f)
            onChanged(`Updated display image for ${hospital.name}`)
          }}
        />
        <button
          type="button"
          className="chf-btn chf-btn-secondary"
          style={{ height: 34, padding: '0 12px', fontSize: 12 }}
          onClick={() => fileRef.current?.click()}
        >
          {hasCustomPhoto ? 'Change image' : 'Upload image'}
        </button>
        {hasCustomPhoto && (
          <button
            type="button"
            className="chf-btn chf-btn-ghost"
            style={{ height: 34, padding: '0 10px', fontSize: 12 }}
            onClick={() => {
              saveHospitalPhotoOverride(hospital.id, null)
              onChanged(`Reset image for ${hospital.name} to default`)
            }}
          >
            Reset
          </button>
        )}
      </div>
    </div>
  )
}

export default function SettingsPage({
  settings,
  onSaveSettings,
  onExportAuditLog,
  onToast,
}: SettingsPageProps) {
  const { doctors: liveDoctors, hospitals: liveHospitals } = useDirectoryData()
  const [activeSection, setActiveSection] = useState<SettingsSectionId>('profile')
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState<FounderSettingsState>(settings)
  const [validationError, setValidationError] = useState<string | null>(null)

  // Security password sub-state
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')

  // Team modal & confirmation state
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [inviteName, setInviteName] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<TeamRole>('Support')
  const [confirmRemoveMember, setConfirmRemoveMember] = useState<TeamMember | null>(null)

  // Ad settings input state
  const [newBlockedCat, setNewBlockedCat] = useState('')
  const [newChecklistItem, setNewChecklistItem] = useState('')
  const logoRef = useRef<HTMLInputElement>(null)

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(settings), [draft, settings])

  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return SECTION_META
    return SECTION_META.filter((s) => `${s.label} ${s.keywords}`.toLowerCase().includes(q))
  }, [search])

  const handleSaveCurrent = () => {
    setValidationError(null)
    if (activeSection === 'profile' && (!draft.profile.name.trim() || !draft.profile.email.includes('@'))) {
      setValidationError('Enter a valid founder name and email address.')
      return
    }
    if (activeSection === 'security' && (currentPw || newPw || confirmPw)) {
      if (newPw.length < 8 || newPw !== confirmPw) {
        setValidationError('New password must be at least 8 characters and match confirmation.')
        return
      }
      setCurrentPw('')
      setNewPw('')
      setConfirmPw('')
    }
    if (activeSection === 'ads' && (draft.adSettings.slotsPerPlacement < 1 || draft.adSettings.slotsPerPlacement > 5)) {
      setValidationError('Slots per banner placement must be between 1 and 5.')
      return
    }
    const label = SECTION_META.find((s) => s.id === activeSection)?.label ?? 'Settings'
    const sensitive = activeSection !== 'profile' && activeSection !== 'notifications' && activeSection !== 'branding'
    onSaveSettings(draft, label, sensitive)
  }

  const handleInviteMember = () => {
    if (!inviteName.trim() || !inviteEmail.includes('@')) return
    const next: TeamMember = {
      id: `TM-${Math.floor(10 + Math.random() * 89)}`,
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: inviteRole,
      status: 'Active',
      lastActive: 'Invited just now',
    }
    const updated = { ...draft, team: [...draft.team, next] }
    setDraft(updated)
    onSaveSettings(updated, `Team & roles (invited ${next.email})`, true)
    setInviteName('')
    setInviteEmail('')
    setShowInviteModal(false)
  }

  const toggleTeamDisable = (id: string) => {
    const updated = {
      ...draft,
      team: draft.team.map((m) =>
        m.id === id ? { ...m, status: (m.status === 'Active' ? 'Disabled' : 'Active') as 'Active' | 'Disabled' } : m
      ),
    }
    setDraft(updated)
    onSaveSettings(updated, 'Team & roles (status toggled)', true)
  }

  const removeTeamMember = (member: TeamMember) => {
    const updated = { ...draft, team: draft.team.filter((m) => m.id !== member.id) }
    setDraft(updated)
    onSaveSettings(updated, `Team & roles (removed ${member.email})`, true)
  }

  const saveBar = (
    <div
      style={{
        marginTop: 24,
        paddingTop: 20,
        borderTop: '1px solid var(--ch-border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ fontSize: 14 }}>
        {dirty ? (
          <span className="chf-badge chf-badge-amber">Unsaved changes</span>
        ) : (
          <span style={{ color: 'var(--text-sec)' }}>All changes saved</span>
        )}
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        {dirty && (
          <button type="button" className="chf-btn chf-btn-secondary" onClick={() => { setDraft(settings); setValidationError(null) }}>
            Discard
          </button>
        )}
        <button type="button" className="chf-btn chf-btn-primary" onClick={handleSaveCurrent}>
          Save changes
        </button>
      </div>
    </div>
  )

  return (
    <div>
      <div className="chf-page-header">
        <div>
          <h1 className="chf-page-title">Settings</h1>
          <p style={{ color: 'var(--text-sec)', marginTop: 6 }}>
            Platform configuration, security, team roles, pricing, ad policies, and data privacy.
          </p>
        </div>
        {dirty && <span className="chf-badge chf-badge-amber">Unsaved changes</span>}
      </div>

      {/* Settings Search Bar */}
      <PageSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search settings"
        scopeLabel="Searching in: Settings"
      />

      {validationError && (
        <div
          className="chf-card"
          style={{
            marginBottom: 24,
            borderColor: 'rgba(181, 65, 65, 0.4)',
            background: 'rgba(181, 65, 65, 0.05)',
            color: 'var(--ch-error)',
            fontWeight: 500,
          }}
        >
          {validationError}
        </div>
      )}

      <div className="chf-settings-layout">
        {/* Left Sub-Menu */}
        <div className="chf-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {filteredSections.length === 0 ? (
            <div style={{ padding: 14, color: 'var(--text-sec)' }}>No settings match &ldquo;{search}&rdquo;.</div>
          ) : (
            filteredSections.map((sec) => {
              const active = activeSection === sec.id
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => { setActiveSection(sec.id); setValidationError(null) }}
                  style={{
                    textAlign: 'left',
                    padding: '10px 14px',
                    borderRadius: 10,
                    border: 'none',
                    background: active ? 'var(--navy)' : 'transparent',
                    color: active ? '#FFFFFF' : 'var(--text-primary)',
                    fontWeight: active ? 600 : 500,
                    fontSize: 14,
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  {sec.label}
                </button>
              )
            })
          )}
        </div>

        {/* Right Section Panel */}
        <div className="chf-card">
          {/* 8.1 PROFILE AND ACCOUNT */}
          {activeSection === 'profile' && (
            <div className="chf-stack" style={{ gap: 18 }}>
              <h2 className="chf-section-title">Profile and account</h2>
              <div className="chf-grid-2" style={{ gap: 16 }}>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Founder name</label>
                  <input className="chf-input" value={draft.profile.name} onChange={(e) => setDraft({ ...draft, profile: { ...draft.profile, name: e.target.value } })} />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Email</label>
                  <input className="chf-input" value={draft.profile.email} onChange={(e) => setDraft({ ...draft, profile: { ...draft.profile, email: e.target.value } })} />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Phone</label>
                  <input className="chf-input" value={draft.profile.phone} onChange={(e) => setDraft({ ...draft, profile: { ...draft.profile, phone: e.target.value } })} />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Language</label>
                  <select className="chf-select" value={draft.profile.language} onChange={(e) => setDraft({ ...draft, profile: { ...draft.profile, language: e.target.value as 'English' | 'Telugu' | 'Hindi' } })}>
                    <option value="English">English</option>
                    <option value="Telugu">Telugu</option>
                    <option value="Hindi">Hindi</option>
                  </select>
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Time zone</label>
                  <input className="chf-input" value={draft.profile.timezone} readOnly style={{ background: 'var(--bg-surface)', color: 'var(--text-sec)' }} />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Date format &amp; currency</label>
                  <input className="chf-input" value={`${draft.profile.dateFormat} · ${draft.profile.currency}`} readOnly style={{ background: 'var(--bg-surface)', color: 'var(--text-sec)' }} />
                </div>
              </div>
              {saveBar}
            </div>
          )}

          {/* 8.2 SECURITY */}
          {activeSection === 'security' && (
            <div className="chf-stack" style={{ gap: 20 }}>
              <h2 className="chf-section-title">Security</h2>

              <div className="chf-grid-3" style={{ gap: 12 }}>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Current password</label>
                  <input type="password" className="chf-input" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} placeholder="••••••••" />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>New password</label>
                  <input type="password" className="chf-input" value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder="Min 8 chars" />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Confirm password</label>
                  <input type="password" className="chf-input" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} placeholder="Repeat password" />
                </div>
              </div>

              <div className="chf-surface" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Two-factor sign-in (Required)</div>
                  <div style={{ color: 'var(--text-sec)', fontSize: 13 }}>Choose authenticator app or backup codes</div>
                </div>
                <select
                  className="chf-select-compact"
                  value={draft.security.twoFactorMethod}
                  onChange={(e) => setDraft({ ...draft, security: { ...draft.security, twoFactorMethod: e.target.value as 'Authenticator app' | 'Backup codes' } })}
                >
                  <option value="Authenticator app">Authenticator app</option>
                  <option value="Backup codes">Backup codes</option>
                </select>
              </div>

              <label className="chf-surface" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                <span style={{ fontWeight: 500 }}>Login alerts for unfamiliar devices</span>
                <input
                  type="checkbox"
                  checked={draft.security.loginAlerts}
                  onChange={(e) => setDraft({ ...draft, security: { ...draft.security, loginAlerts: e.target.checked } })}
                  style={{ width: 18, height: 18, accentColor: 'var(--navy)' }}
                />
              </label>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div className="chf-label-upper">Active sessions</div>
                  <button
                    type="button"
                    className="chf-btn chf-btn-danger"
                    style={{ height: 34, padding: '0 14px' }}
                    onClick={() => setDraft({ ...draft, security: { ...draft.security, sessions: draft.security.sessions.filter((s) => s.current) } })}
                  >
                    Sign out everywhere
                  </button>
                </div>
                {draft.security.sessions.map((ses) => (
                  <div key={ses.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--ch-border)' }}>
                    <div>
                      <div style={{ fontWeight: 500 }}>{ses.device}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{ses.location} · {ses.lastSeen}</div>
                    </div>
                    {ses.current ? (
                      <span className="chf-badge chf-badge-success">Current</span>
                    ) : (
                      <button
                        type="button"
                        className="chf-btn chf-btn-secondary"
                        style={{ height: 32, padding: '0 12px' }}
                        onClick={() => setDraft({ ...draft, security: { ...draft.security, sessions: draft.security.sessions.filter((x) => x.id !== ses.id) } })}
                      >
                        Sign out
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <div className="chf-label-upper" style={{ marginBottom: 10 }}>Recent sign-in history</div>
                <div className="chf-table-wrap">
                  <table className="chf-table">
                    <thead>
                      <tr><th>Time</th><th>Device</th><th>Location</th><th>Result</th></tr>
                    </thead>
                    <tbody>
                      {draft.security.signInHistory.map((h, i) => (
                        <tr key={i}>
                          <td>{h.time}</td><td>{h.device}</td><td>{h.location}</td>
                          <td><span className={badgeClassForStatus(h.result)}>{h.result}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {saveBar}
            </div>
          )}

          {/* 8.3 TEAM AND ROLES */}
          {activeSection === 'team' && (
            <div className="chf-stack" style={{ gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <h2 className="chf-section-title">Team and roles</h2>
                <button type="button" className="chf-btn chf-btn-primary" onClick={() => setShowInviteModal(true)}>
                  + Invite member
                </button>
              </div>

              <div className="chf-notice">
                <span>No role can see medical record contents.</span>
              </div>

              <div className="chf-table-wrap">
                <table className="chf-table">
                  <thead>
                    <tr>
                      <th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last active</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft.team.map((m) => (
                      <tr key={m.id}>
                        <td style={{ fontWeight: 600 }}>{m.name}</td>
                        <td>{m.email}</td>
                        <td>
                          <select
                            className="chf-select-compact"
                            value={m.role}
                            disabled={m.id === 'TM-1'}
                            onChange={(e) => {
                              const role = e.target.value as TeamRole
                              const updated = { ...draft, team: draft.team.map((x) => (x.id === m.id ? { ...x, role } : x)) }
                              setDraft(updated)
                              onSaveSettings(updated, `Team & roles (${m.email} → ${role})`, true)
                            }}
                          >
                            <option value="Founder">Founder</option>
                            <option value="Support">Support</option>
                            <option value="Ad manager">Ad manager</option>
                            <option value="Viewer">Viewer</option>
                          </select>
                        </td>
                        <td><span className={badgeClassForStatus(m.status)}>{m.status}</span></td>
                        <td style={{ color: 'var(--text-sec)' }}>{m.lastActive}</td>
                        <td>
                          {m.id === 'TM-1' ? (
                            <span style={{ color: 'var(--text-sec)' }}>Primary</span>
                          ) : (
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 32, padding: '0 10px' }} onClick={() => toggleTeamDisable(m.id)}>
                                {m.status === 'Active' ? 'Disable' : 'Enable'}
                              </button>
                              <button type="button" className="chf-btn chf-btn-danger" style={{ height: 32, padding: '0 10px' }} onClick={() => setConfirmRemoveMember(m)}>
                                Remove
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <div className="chf-label-upper" style={{ marginBottom: 10 }}>Role permissions</div>
                <div className="chf-table-wrap">
                  <table className="chf-table">
                    <thead>
                      <tr><th>Role</th><th>Overview</th><th>Patients (no contents)</th><th>Ad runners</th><th>Audit &amp; Settings</th></tr>
                    </thead>
                    <tbody>
                      <tr><td style={{ fontWeight: 600 }}>Founder</td><td>Full</td><td>Full</td><td>Full</td><td>Full</td></tr>
                      <tr><td style={{ fontWeight: 600 }}>Support</td><td>View</td><td>Accounts &amp; consented diagnostics</td><td>None</td><td>None</td></tr>
                      <tr><td style={{ fontWeight: 600 }}>Ad manager</td><td>View</td><td>None</td><td>Full</td><td>Ad settings only</td></tr>
                      <tr><td style={{ fontWeight: 600 }}>Viewer</td><td>Read-only</td><td>None</td><td>None</td><td>None</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 8.4 PLANS AND PRICING */}
          {activeSection === 'plans' && (
            <div className="chf-stack" style={{ gap: 20 }}>
              <h2 className="chf-section-title">Plans and pricing</h2>

              <label className="chf-surface" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                <span style={{ fontWeight: 500 }}>Apply price and storage changes to existing patients on renewal</span>
                <input
                  type="checkbox"
                  checked={draft.plansPricing.applyOnRenewal}
                  onChange={(e) => setDraft({ ...draft, plansPricing: { ...draft.plansPricing, applyOnRenewal: e.target.checked } })}
                  style={{ width: 18, height: 18, accentColor: 'var(--navy)' }}
                />
              </label>

              <div className="chf-grid-3" style={{ gap: 16 }}>
                {draft.plansPricing.plans.map((p, idx) => (
                  <div key={p.id} className="chf-surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: 16 }}>{p.name}</div>
                    <div>
                      <label className="chf-label-upper">Monthly (₹)</label>
                      <input
                        type="number"
                        className="chf-input-compact"
                        style={{ width: '100%', marginTop: 4 }}
                        value={p.monthlyPrice}
                        onChange={(e) => {
                          const plans = [...draft.plansPricing.plans]
                          plans[idx] = { ...p, monthlyPrice: Number(e.target.value) || 0 }
                          setDraft({ ...draft, plansPricing: { ...draft.plansPricing, plans } })
                        }}
                      />
                    </div>
                    <div>
                      <label className="chf-label-upper">Yearly (₹)</label>
                      <input
                        type="number"
                        className="chf-input-compact"
                        style={{ width: '100%', marginTop: 4 }}
                        value={p.yearlyPrice}
                        onChange={(e) => {
                          const plans = [...draft.plansPricing.plans]
                          plans[idx] = { ...p, yearlyPrice: Number(e.target.value) || 0 }
                          setDraft({ ...draft, plansPricing: { ...draft.plansPricing, plans } })
                        }}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <label className="chf-label-upper">Storage (GB)</label>
                        <input
                          type="number"
                          className="chf-input-compact"
                          style={{ width: '100%', marginTop: 4 }}
                          value={p.storageLimitGB}
                          onChange={(e) => {
                            const plans = [...draft.plansPricing.plans]
                            plans[idx] = { ...p, storageLimitGB: Math.max(1, Number(e.target.value) || 1) }
                            setDraft({ ...draft, plansPricing: { ...draft.plansPricing, plans } })
                          }}
                        />
                      </div>
                      <div>
                        <label className="chf-label-upper">Family slots</label>
                        <input
                          type="number"
                          className="chf-input-compact"
                          style={{ width: '100%', marginTop: 4 }}
                          value={p.familySlots}
                          onChange={(e) => {
                            const plans = [...draft.plansPricing.plans]
                            plans[idx] = { ...p, familySlots: Math.max(1, Number(e.target.value) || 1) }
                            setDraft({ ...draft, plansPricing: { ...draft.plansPricing, plans } })
                          }}
                        />
                      </div>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 4 }}>
                      <input
                        type="checkbox"
                        checked={p.aiIncluded}
                        onChange={(e) => {
                          const plans = [...draft.plansPricing.plans]
                          plans[idx] = { ...p, aiIncluded: e.target.checked }
                          setDraft({ ...draft, plansPricing: { ...draft.plansPricing, plans } })
                        }}
                        style={{ accentColor: 'var(--navy)' }}
                      />
                      <span>AI suggestions included</span>
                    </label>
                  </div>
                ))}
              </div>

              {/* Live preview as patients see it */}
              <div>
                <div className="chf-label-upper" style={{ marginBottom: 10 }}>Live patient preview</div>
                <div className="chf-grid-3" style={{ gap: 16 }}>
                  {draft.plansPricing.plans.map((p) => (
                    <div
                      key={p.id}
                      className="chf-card"
                      style={{
                        padding: 20,
                        background: p.id === 'family-care' ? 'var(--navy)' : 'var(--bg-card)',
                        color: p.id === 'family-care' ? '#FFFFFF' : 'var(--text-primary)',
                      }}
                    >
                      <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, fontWeight: 600 }}>{p.name}</div>
                      <div className="chf-tabular" style={{ fontSize: 26, fontWeight: 700, margin: '8px 0' }}>
                        {p.monthlyPrice === 0 ? 'Free' : `₹${p.monthlyPrice}/mo`}
                      </div>
                      <div style={{ fontSize: 13, opacity: 0.78, marginBottom: 12 }}>
                        {p.storageLimitGB} GB storage · {p.aiIncluded ? 'AI included' : 'No AI'} · {p.familySlots} slot{p.familySlots > 1 ? 's' : ''}
                      </div>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
                        {p.features.map((f) => (
                          <li key={f}>✓ {f}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
              {saveBar}
            </div>
          )}

          {/* 8.5 AD SETTINGS */}
          {activeSection === 'ads' && (
            <div className="chf-stack" style={{ gap: 20 }}>
              <h2 className="chf-section-title">Ad settings</h2>

              {/* Locked policy */}
              <div className="chf-surface" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--navy)" strokeWidth="1.8">
                    <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span style={{ fontWeight: 600, color: 'var(--navy)' }}>Never target ads using patient medical data</span>
                </div>
                <span className="chf-badge chf-badge-success">Locked ON</span>
              </div>

              <div className="chf-grid-3" style={{ gap: 14 }}>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Slots per placement (max 10)</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    className="chf-input"
                    value={draft.adSettings.slotsPerPlacement}
                    onChange={(e) => setDraft({ ...draft, adSettings: { ...draft.adSettings, slotsPerPlacement: Math.min(10, Math.max(1, Number(e.target.value) || 10)) } })}
                  />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Rotation time (seconds)</label>
                  <input
                    type="number"
                    min={2}
                    max={30}
                    className="chf-input"
                    value={draft.adSettings.rotationSeconds}
                    onChange={(e) => setDraft({ ...draft, adSettings: { ...draft.adSettings, rotationSeconds: Number(e.target.value) || 5 } })}
                  />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Recommended image size</label>
                  <input
                    className="chf-input"
                    value={draft.adSettings.recommendedImageSize}
                    onChange={(e) => setDraft({ ...draft, adSettings: { ...draft.adSettings, recommendedImageSize: e.target.value } })}
                  />
                </div>
              </div>

              <div>
                <div className="chf-label-upper" style={{ marginBottom: 8 }}>Weekly rate card per slot (₹)</div>
                <div className="chf-table-wrap">
                  <table className="chf-table">
                    <thead>
                      <tr><th>Placement</th><th>Slot 1</th><th>Slot 2</th><th>Slot 3</th><th>Slot 4</th><th>Slot 5</th></tr>
                    </thead>
                    <tbody>
                      {draft.adSettings.rateCard.map((rc, idx) => (
                        <tr key={rc.placement}>
                          <td style={{ fontWeight: 600 }}>{rc.placement}</td>
                          {(['slot1', 'slot2', 'slot3', 'slot4', 'slot5'] as const).map((k) => (
                            <td key={k}>
                              <input
                                type="number"
                                className="chf-input-compact chf-tabular"
                                style={{ width: 92 }}
                                value={rc[k]}
                                onChange={(e) => {
                                  const rateCard = [...draft.adSettings.rateCard]
                                  rateCard[idx] = { ...rc, [k]: Number(e.target.value) || 0 }
                                  setDraft({ ...draft, adSettings: { ...draft.adSettings, rateCard } })
                                }}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Ad rules text shown to advertisers</label>
                <textarea
                  className="chf-textarea"
                  value={draft.adSettings.adRulesText}
                  onChange={(e) => setDraft({ ...draft, adSettings: { ...draft.adSettings, adRulesText: e.target.value } })}
                />
              </div>

              <div className="chf-grid-2" style={{ gap: 16 }}>
                <div>
                  <div className="chf-label-upper" style={{ marginBottom: 8 }}>Blocked ad categories</div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    <input
                      className="chf-input-compact"
                      style={{ flex: 1 }}
                      placeholder="Add blocked category…"
                      value={newBlockedCat}
                      onChange={(e) => setNewBlockedCat(e.target.value)}
                    />
                    <button
                      type="button"
                      className="chf-btn chf-btn-secondary"
                      style={{ height: 44 }}
                      onClick={() => {
                        if (!newBlockedCat.trim()) return
                        setDraft({ ...draft, adSettings: { ...draft.adSettings, blockedCategories: [...draft.adSettings.blockedCategories, newBlockedCat.trim()] } })
                        setNewBlockedCat('')
                      }}
                    >
                      Add
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {draft.adSettings.blockedCategories.map((cat) => (
                      <span key={cat} className="chf-chip">
                        {cat}
                        <button
                          type="button"
                          onClick={() => setDraft({ ...draft, adSettings: { ...draft.adSettings, blockedCategories: draft.adSettings.blockedCategories.filter((c) => c !== cat) } })}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-sec)', fontWeight: 700 }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="chf-label-upper" style={{ marginBottom: 8 }}>Review checklist items</div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    <input
                      className="chf-input-compact"
                      style={{ flex: 1 }}
                      placeholder="Add checklist item…"
                      value={newChecklistItem}
                      onChange={(e) => setNewChecklistItem(e.target.value)}
                    />
                    <button
                      type="button"
                      className="chf-btn chf-btn-secondary"
                      style={{ height: 44 }}
                      onClick={() => {
                        if (!newChecklistItem.trim()) return
                        setDraft({ ...draft, adSettings: { ...draft.adSettings, reviewChecklist: [...draft.adSettings.reviewChecklist, newChecklistItem.trim()] } })
                        setNewChecklistItem('')
                      }}
                    >
                      Add
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {draft.adSettings.reviewChecklist.map((item) => (
                      <div key={item} className="chf-surface" style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => setDraft({ ...draft, adSettings: { ...draft.adSettings, reviewChecklist: draft.adSettings.reviewChecklist.filter((i) => i !== item) } })}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-sec)', fontWeight: 700 }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {saveBar}
            </div>
          )}

          {/* 8.6 NOTIFICATIONS */}
          {activeSection === 'notifications' && (
            <div className="chf-stack" style={{ gap: 18 }}>
              <h2 className="chf-section-title">Notifications</h2>
              <div className="chf-table-wrap">
                <table className="chf-table">
                  <thead>
                    <tr><th>Alert</th><th>Email</th><th>In-app</th></tr>
                  </thead>
                  <tbody>
                    {draft.notifications.map((n, idx) => (
                      <tr key={n.id}>
                        <td style={{ fontWeight: 500 }}>{n.label}</td>
                        <td>
                          <input
                            type="checkbox"
                            checked={n.email}
                            onChange={(e) => {
                              const notifications = [...draft.notifications]
                              notifications[idx] = { ...n, email: e.target.checked }
                              setDraft({ ...draft, notifications })
                            }}
                            style={{ width: 16, height: 16, accentColor: 'var(--navy)' }}
                          />
                        </td>
                        <td>
                          <input
                            type="checkbox"
                            checked={n.inApp}
                            onChange={(e) => {
                              const notifications = [...draft.notifications]
                              notifications[idx] = { ...n, inApp: e.target.checked }
                              setDraft({ ...draft, notifications })
                            }}
                            style={{ width: 16, height: 16, accentColor: 'var(--navy)' }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {saveBar}
            </div>
          )}

          {/* 8.7 SUPPORT ACCESS POLICY (READ-ONLY WITH LOCKS) */}
          {activeSection === 'support-policy' && (
            <div className="chf-stack" style={{ gap: 16 }}>
              <h2 className="chf-section-title">Support access policy</h2>
              {[
                { title: 'Default access durations', val: '1 hour, 24 hours' },
                { title: 'Consent requirement', val: 'Patient approval is always required' },
                { title: 'Scope of access', val: 'Only technical diagnostics are visible, never record contents' },
              ].map((row) => (
                <div key={row.title} className="chf-surface" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                  <div>
                    <div className="chf-label-upper" style={{ marginBottom: 4 }}>{row.title}</div>
                    <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{row.val}</div>
                  </div>
                  <span className="chf-badge chf-badge-slate">Locked</span>
                </div>
              ))}
            </div>
          )}

          {/* 8.8 DATA AND PRIVACY */}
          {activeSection === 'privacy' && (
            <div className="chf-stack" style={{ gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <h2 className="chf-section-title">Data and privacy</h2>
                <button
                  type="button"
                  className="chf-btn chf-btn-secondary"
                  onClick={() => {
                    exportCsv('chraka-privacy-audit.csv', ['Request ID', 'Date', 'Patient ID', 'Type', 'Status'], draft.dataPrivacy.dataRequests.map((r) => [r.id, r.requestDate, r.patientId, r.type, r.status]))
                    onExportAuditLog()
                  }}
                >
                  Export audit log
                </button>
              </div>

              <div className="chf-notice">
                <span>Handling of personal data follows India&apos;s data protection law. Check the wording with a legal adviser.</span>
              </div>

              <div className="chf-grid-2" style={{ gap: 16 }}>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Deleted account retention (days)</label>
                  <input
                    type="number"
                    className="chf-input"
                    value={draft.dataPrivacy.deletedRetentionDays}
                    onChange={(e) => setDraft({ ...draft, dataPrivacy: { ...draft.dataPrivacy, deletedRetentionDays: Number(e.target.value) || 30 } })}
                  />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Audit log retention (years)</label>
                  <input
                    type="number"
                    className="chf-input"
                    value={draft.dataPrivacy.auditRetentionYears}
                    onChange={(e) => setDraft({ ...draft, dataPrivacy: { ...draft.dataPrivacy, auditRetentionYears: Number(e.target.value) || 7 } })}
                  />
                </div>
              </div>

              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Privacy notice &amp; consent text</label>
                <textarea
                  className="chf-textarea"
                  value={draft.dataPrivacy.privacyNoticeText}
                  onChange={(e) => setDraft({ ...draft, dataPrivacy: { ...draft.dataPrivacy, privacyNoticeText: e.target.value } })}
                />
                <div style={{ marginTop: 10, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {draft.dataPrivacy.versionHistory.map((v) => (
                    <span key={v.version} className="chf-chip" style={{ fontSize: 12 }}>
                      {v.version} · {v.updatedAt} — {v.summary}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="chf-label-upper" style={{ marginBottom: 10 }}>Data requests queue</div>
                <div className="chf-table-wrap">
                  <table className="chf-table">
                    <thead>
                      <tr><th>Request date</th><th>Patient ID</th><th>Type</th><th>Status</th><th>Due date</th></tr>
                    </thead>
                    <tbody>
                      {draft.dataPrivacy.dataRequests.map((req, idx) => (
                        <tr key={req.id}>
                          <td>{req.requestDate}</td>
                          <td className="chf-mono">{req.patientId}</td>
                          <td>{req.type}</td>
                          <td>
                            <select
                              className="chf-select-compact"
                              value={req.status}
                              onChange={(e) => {
                                const dataRequests = [...draft.dataPrivacy.dataRequests]
                                dataRequests[idx] = { ...req, status: e.target.value as 'New' | 'In progress' | 'Completed' }
                                setDraft({ ...draft, dataPrivacy: { ...draft.dataPrivacy, dataRequests } })
                              }}
                            >
                              <option value="New">New</option>
                              <option value="In progress">In progress</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </td>
                          <td>{req.dueDate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {saveBar}
            </div>
          )}

          {/* 8.9 BRANDING */}
          {activeSection === 'branding' && (
            <div className="chf-stack" style={{ gap: 18 }}>
              <h2 className="chf-section-title">Branding</h2>
              <div className="chf-grid-2" style={{ gap: 16 }}>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Product name</label>
                  <input className="chf-input" value={draft.branding.productName} onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, productName: e.target.value } })} />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Logo upload</label>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 52 }} onClick={() => logoRef.current?.click()}>
                      Upload logo
                    </button>
                    <span style={{ color: 'var(--text-sec)' }}>{draft.branding.logoName}</span>
                    <input
                      ref={logoRef}
                      type="file"
                      accept=".svg,.png,.jpg"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) setDraft({ ...draft, branding: { ...draft.branding, logoName: f.name } })
                      }}
                    />
                  </div>
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Support email</label>
                  <input className="chf-input" value={draft.branding.supportEmail} onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, supportEmail: e.target.value } })} />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Support phone</label>
                  <input className="chf-input" value={draft.branding.supportPhone} onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, supportPhone: e.target.value } })} />
                </div>
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Shared record footer text</label>
                <input className="chf-input" value={draft.branding.sharedFooterText} onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, sharedFooterText: e.target.value } })} />
              </div>

              <div style={{ borderTop: '1px solid var(--ch-border)', paddingTop: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 6 }}>
                  <div className="chf-label-upper">Doctor display images (Patient Dashboard)</div>
                  <button
                    type="button"
                    className="chf-btn chf-btn-secondary"
                    style={{ height: 34, padding: '0 12px', fontSize: 12 }}
                    onClick={() => setActiveSection('hospitals-doctors')}
                  >
                    + Register Hospital / Doctor →
                  </button>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 12 }}>
                  Patients cannot edit doctor photos or display assets on the client dashboard. Upload or reset doctor card and profile images here.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 10 }}>
                  {liveDoctors.map((doc) => (
                    <DoctorPhotoRow key={doc.id} doctor={doc} onChanged={onToast} />
                  ))}
                </div>

                <div className="chf-label-upper" style={{ marginTop: 22, marginBottom: 8 }}>Hospital display images (Patient Dashboard)</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 10 }}>
                  {liveHospitals.map((hosp) => (
                    <HospitalPhotoRow key={hosp.id} hospital={hosp} onChanged={onToast} />
                  ))}
                </div>
              </div>
              {saveBar}
            </div>
          )}

          {/* HOSPITALS & DOCTORS DIRECTORY */}
          {activeSection === 'hospitals-doctors' && (
            <HospitalDoctorRegistryPanel onToast={onToast} />
          )}

          {/* 8.10 SYSTEM STATUS (READ-ONLY) */}
          {activeSection === 'system' && (
            <div className="chf-stack" style={{ gap: 18 }}>
              <h2 className="chf-section-title">System status</h2>
              <div className="chf-grid-3" style={{ gap: 16 }}>
                <div className="chf-surface" style={{ padding: 18 }}>
                  <div className="chf-label-upper" style={{ marginBottom: 6 }}>Backup status</div>
                  <span className="chf-badge chf-badge-success">Healthy</span>
                  <div style={{ color: 'var(--text-sec)', marginTop: 8 }}>Last backup: Today, 04:30 AM IST</div>
                </div>
                <div className="chf-surface" style={{ padding: 18 }}>
                  <div className="chf-label-upper" style={{ marginBottom: 6 }}>Hosting storage</div>
                  <div className="chf-tabular" style={{ fontSize: 22, fontWeight: 700, color: 'var(--navy)' }}>205.8 / 500 GB</div>
                  <div style={{ color: 'var(--text-sec)', marginTop: 6 }}>41% of plan limit</div>
                </div>
                <div className="chf-surface" style={{ padding: 18 }}>
                  <div className="chf-label-upper" style={{ marginBottom: 6 }}>App version</div>
                  <div className="chf-mono" style={{ fontSize: 20, fontWeight: 700, color: 'var(--navy)' }}>v2.4.0</div>
                  <div style={{ color: 'var(--text-sec)', marginTop: 6 }}>Production admin build</div>
                </div>
              </div>
              <div>
                <a
                  href="mailto:infra@chraka.ai?subject=Chraka%20AI%20Founder%20Support"
                  className="chf-btn chf-btn-secondary"
                  onClick={() => onToast('Opening technical support mail draft…')}
                >
                  Contact technical support →
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Invite Team Member Modal */}
      {showInviteModal && (
        <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && setShowInviteModal(false)}>
          <div className="chf-modal" style={{ maxWidth: 480 }}>
            <h3 className="chf-section-title" style={{ marginBottom: 16 }}>Invite team member</h3>
            <div className="chf-stack" style={{ gap: 14 }}>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Full name</label>
                <input className="chf-input" value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="e.g. Karthik Rao" />
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Email</label>
                <input className="chf-input" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="name@chraka.ai" />
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Role</label>
                <select className="chf-select" value={inviteRole} onChange={(e) => setInviteRole(e.target.value as TeamRole)}>
                  <option value="Support">Support (Patients only, no ad data)</option>
                  <option value="Ad manager">Ad manager (Ad runners only, no patient data)</option>
                  <option value="Viewer">Viewer (Overview only)</option>
                  <option value="Founder">Founder (Full access)</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setShowInviteModal(false)}>Cancel</button>
              <button type="button" className="chf-btn chf-btn-primary" disabled={!inviteName.trim() || !inviteEmail.includes('@')} onClick={handleInviteMember}>
                Send invite
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmRemoveMember && (
        <ConfirmModal
          title="Remove team member?"
          message={`Revoke admin access for ${confirmRemoveMember.name} (${confirmRemoveMember.email})? This action is recorded in the Audit log.`}
          confirmLabel="Remove member"
          danger
          onConfirm={() => removeTeamMember(confirmRemoveMember)}
          onClose={() => setConfirmRemoveMember(null)}
        />
      )}
    </div>
  )
}
