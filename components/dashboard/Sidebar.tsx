'use client'

import { useState, useRef, useEffect } from 'react'
import type { ReactElement } from 'react'
import { FAMILY_MEMBERS, OWNER, STORAGE_USED_GB, STORAGE_TOTAL_GB } from '@/components/dashboard/data'
import { useOwnerProfile } from '@/components/dashboard/ownerAccountStore'

interface SidebarProps {
  activePage: string
  onNavigate: (page: string) => void
  onProfilePage: () => void
  onPlansPage: () => void
}

// SVG icons — 1.25px stroke, thin-line set
const Icons: Record<string, ReactElement> = {
  Records: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>
    </svg>
  ),
  Family: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  AI: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
      <circle cx="9" cy="14" r="1" fill="currentColor"/><circle cx="15" cy="14" r="1" fill="currentColor"/>
    </svg>
  ),
  Doctors: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
  ),
  'Book OP': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="12" y1="14" x2="12" y2="18"/><line x1="10" y1="16" x2="14" y2="16"/>
    </svg>
  ),
  History: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/>
    </svg>
  ),
  Profile: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  support: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5Z"/><path d="M12 7.5v5"/><path d="M12 15.5h.01"/>
    </svg>
  ),
  Plans: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26 12,2"/>
    </svg>
  ),
  payment: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
    </svg>
  ),
  ads: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11l19-9-9 19-2-8-8-2z"/>
    </svg>
  ),
}
const PLAN_LABEL: Record<string, string> = {
  'family-care': 'Family Care',
  'care': 'Care',
  'basic': 'Basic',
}

export default function Sidebar({ activePage, onNavigate, onProfilePage, onPlansPage }: SidebarProps) {
  const [familySwitcherOpen, setFamilySwitcherOpen] = useState(false)
  const owner = useOwnerProfile()
  const ownerInitials = owner.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const switcherRef = useRef<HTMLDivElement>(null)

  const storagePercent = (STORAGE_USED_GB / STORAGE_TOTAL_GB) * 100
  const storageAlmost = storagePercent >= 90

  useEffect(() => {
    function outside(e: MouseEvent) {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setFamilySwitcherOpen(false)
      }
    }
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [])

  const NavItem = ({ page, label }: { page: string; label?: string }) => {
    const isActive =
      activePage.toLowerCase() === page.toLowerCase() ||
      (page === 'Doctors' && (activePage === 'doctor-profile' || activePage === 'hospital-profile'))
    const handleClick = page === 'Profile' ? onProfilePage : page === 'Plans' ? onPlansPage : () => onNavigate(page)
    return (
      <button
        className={`ch-sidebar-nav-item${isActive ? ' active' : ''}`}
        onClick={handleClick}
      >
        <span className="ch-sidebar-nav-icon">{Icons[page]}</span>
        <span>{label ?? page}</span>
        {isActive && <span className="ch-sidebar-active-bar" />}
      </button>
    )
  }

  return (
    <aside className="ch-sidebar">
      {/* ── Logo ── */}
      <button
        className="ch-sidebar-logo"
        onClick={() => onNavigate('Records')}
        aria-label="Chraka AI home — Connected care"
      >
        <span className="ch-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 34 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9.2 21.5h17.2a5.6 5.6 0 0 0 .4-11.2A9.4 9.4 0 0 0 9 8.2a6.7 6.7 0 0 0 .2 13.3Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10.6 16.5h4.2l2-3.2 2.5 7.1 2-4h3.9" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="ch-brand-copy">
          <span className="ch-brand-name">Chraka AI</span>
          <span className="ch-brand-tagline">Connected care</span>
        </span>
      </button>

      {/* ── Profile card ── */}
      <div className="ch-sidebar-profile" ref={switcherRef}>
        <button
          className="ch-sidebar-profile-btn"
          onClick={() => setFamilySwitcherOpen(v => !v)}
          aria-expanded={familySwitcherOpen}
        >
          <div className="ch-sidebar-avatar">{ownerInitials}</div>
          <div style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{owner.name}</div>
            <div style={{ fontSize: 11, color: 'var(--gold)', marginTop: 1 }}>{PLAN_LABEL['family-care']} plan</div>
          </div>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round">
            <polyline points="6,9 12,15 18,9"/>
          </svg>
        </button>

        {/* Family switcher dropdown */}
        {familySwitcherOpen && (
          <div className="ch-sidebar-switcher">
            <div className="ch-sidebar-switcher-item active" onClick={() => { setFamilySwitcherOpen(false); onNavigate('Records') }}>
              <div className="ch-sidebar-sw-avatar" style={{ background: 'var(--gold)' }}>{ownerInitials}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{owner.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-sec)' }}>You</div>
              </div>
            </div>
            <div style={{ height: 1, background: 'var(--ch-border)', margin: '4px 0' }} />
            {FAMILY_MEMBERS.map((m) => {
              const initials = m.name.split(' ').map((n) => n[0]).join('').slice(0, 2)
              return (
                <div key={m.id} className="ch-sidebar-switcher-item" onClick={() => setFamilySwitcherOpen(false)}>
                  <div className="ch-sidebar-sw-avatar" style={{ background: 'var(--bg-surface)', color: 'var(--navy)', fontSize: 10 }}>{initials}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{m.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-sec)' }}>{m.relationship}</div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Nav groups ── */}
      <nav aria-label="Dashboard navigation" style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        <div className="ch-sidebar-group-label">MENU</div>
        <NavItem page="Records" />
        <NavItem page="Doctors" />
        <NavItem page="Book OP" />
        <NavItem page="AI" />
        <NavItem page="Family" />
        <NavItem page="History" />

        <div className="ch-sidebar-divider" />

        <div className="ch-sidebar-group-label">ACCOUNT</div>
        <NavItem page="Profile" />
        <NavItem page="Plans" label="Plans & Billing" />
        <NavItem page="payment" label="Payment Gateway" />
        <div className="ch-sidebar-divider" />
        <div className="ch-sidebar-group-label">HELP & SUPPORT</div>
        <NavItem page="support" label="Report an issue" />
      </nav>

      {/* ── Storage meter ── */}
      <div className="ch-sidebar-storage">
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(255,255,255,0.55)', marginBottom: 6 }}>
          <span>Storage</span>
          <span style={{ color: storageAlmost ? 'var(--ch-amber)' : 'rgba(255,255,255,0.55)' }}>
            {STORAGE_USED_GB} / {STORAGE_TOTAL_GB} GB
          </span>
        </div>
        <div className="ch-sidebar-storage-bar">
          <div
            className={`ch-sidebar-storage-fill${storageAlmost ? ' amber' : ''}`}
            style={{ width: `${Math.min(storagePercent, 100)}%` }}
          />
        </div>
        {storageAlmost && (
          <div style={{ fontSize: 10, color: 'var(--ch-amber)', marginTop: 4 }}>Almost full.</div>
        )}
        <button className="ch-sidebar-upgrade-btn" onClick={onPlansPage}>
          Upgrade storage
        </button>
      </div>
    </aside>
  )
}
