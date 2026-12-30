'use client'

import type { ReactElement } from 'react'
import type { FounderNavPage } from './founderTypes'

interface FounderSidebarProps {
  activePage: FounderNavPage
  onNavigate: (page: FounderNavPage) => void
  reviewQueueCount: number
  founderName: string
  founderEmail: string
  founderInitials: string
  onOpenSettingsProfile: () => void
}

const NAV_ICONS: Record<FounderNavPage, ReactElement> = {
  Overview: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </svg>
  ),
  Patients: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  'Ad runners': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="6" y1="10" x2="14" y2="10" />
      <line x1="6" y1="14" x2="11" y2="14" />
    </svg>
  ),
  Discounts: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  ),
  'Audit log': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="13" y2="17" />
    </svg>
  ),
  Settings: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
}

const ITEMS: FounderNavPage[] = ['Overview', 'Patients', 'Ad runners', 'Discounts', 'Audit log', 'Settings']

export default function FounderSidebar({
  activePage,
  onNavigate,
  reviewQueueCount,
  founderName,
  founderEmail,
  founderInitials,
  onOpenSettingsProfile,
}: FounderSidebarProps) {
  return (
    <aside className="chf-sidebar">
      <button type="button" className="chf-sidebar-logo" onClick={() => onNavigate('Overview')}>
        <span className="chf-sidebar-wordmark">Chraka AI</span>
        <span className="chf-sidebar-sub">Founder Admin</span>
      </button>

      <nav className="chf-sidebar-nav" aria-label="Founder navigation">
        {ITEMS.map((item) => {
          const isActive = activePage === item
          return (
            <button
              key={item}
              type="button"
              className={`chf-nav-item${isActive ? ' active' : ''}`}
              onClick={() => onNavigate(item)}
            >
              {isActive && <span className="chf-nav-active-bar" />}
              {NAV_ICONS[item]}
              <span>{item}</span>
              {item === 'Ad runners' && reviewQueueCount > 0 && (
                <span className="chf-sidebar-badge" title="Campaigns waiting for review">
                  {reviewQueueCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="chf-sidebar-footer">
        <button type="button" className="chf-founder-card" onClick={onOpenSettingsProfile}>
          <div className="chf-founder-avatar">{founderInitials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {founderName}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {founderEmail}
            </div>
          </div>
        </button>
      </div>
    </aside>
  )
}
