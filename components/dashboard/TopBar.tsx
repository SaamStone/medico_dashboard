'use client'

import { useState, useRef, useEffect } from 'react'
import { FAMILY_MEMBERS, OWNER, STORAGE_USED_GB, STORAGE_TOTAL_GB } from '@/components/dashboard/data'

const NAV_PAGES = ['Records', 'Family', 'AI', 'Doctors', 'History']

interface TopBarProps {
  activePage: string
  onNavigate: (page: string) => void
  onProfilePage: () => void
  onPlansPage: () => void
}

export default function TopBar({ activePage, onNavigate, onProfilePage, onPlansPage }: TopBarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const storagePercent = (STORAGE_USED_GB / STORAGE_TOTAL_GB) * 100

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="ch-topbar">
      {/* Logo */}
      <button
        className="ch-topbar-logo"
        onClick={() => onNavigate('Records')}
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        Chraka AI
      </button>

      {/* Center Nav */}
      <nav className="ch-nav">
        {NAV_PAGES.map((page) => (
          <button
            key={page}
            className={`ch-nav-link${activePage === page ? ' active' : ''}`}
            onClick={() => onNavigate(page)}
          >
            {page}
          </button>
        ))}
      </nav>

      {/* Right Side */}
      <div className="ch-topbar-right">
        {/* Storage */}
        <div className="ch-storage-wrap">
          <span>{STORAGE_USED_GB} GB of {STORAGE_TOTAL_GB} GB used</span>
          <div className="ch-storage-bar">
            <div
              className="ch-storage-fill"
              style={{ width: `${storagePercent}%` }}
            />
          </div>
          <button className="ch-upgrade-link" onClick={onPlansPage}>
            Upgrade
          </button>
        </div>

        {/* Profile switcher dropdown */}
        <div className="ch-profile-switcher" ref={dropdownRef}>
          <button
            className="ch-profile-chip"
            onClick={() => setDropdownOpen((v) => !v)}
            aria-expanded={dropdownOpen}
          >
            <span
              style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: 'var(--gold)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 10,
                fontWeight: 700,
                color: '#fff',
                flexShrink: 0,
              }}
            >
              RK
            </span>
            Ravi (You)&nbsp;▾
          </button>

          {dropdownOpen && (
            <div className="ch-dropdown">
              <button
                className="ch-dropdown-item active"
                onClick={() => { setDropdownOpen(false); onNavigate('Records'); }}
              >
                <span
                  style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: 'var(--gold)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0,
                  }}
                >
                  RK
                </span>
                <div>
                  <div style={{ fontWeight: 600 }}>{OWNER.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-sec)' }}>You</div>
                </div>
              </button>

              <div className="ch-dropdown-divider" />

              {FAMILY_MEMBERS.map((m) => {
                const initials = m.name.split(' ').map((n) => n[0]).join('').slice(0, 2)
                return (
                  <button
                    key={m.id}
                    className="ch-dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <span
                      style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: 'var(--bg-surface)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 11, fontWeight: 700, color: 'var(--navy)', flexShrink: 0,
                      }}
                    >
                      {initials}
                    </span>
                    <div>
                      <div>{m.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-sec)' }}>{m.relationship}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Avatar */}
        <button
          className="ch-profile-avatar"
          onClick={onProfilePage}
          style={{ width: 36, height: 36, fontSize: 13 }}
          aria-label="Open profile"
        >
          RK
        </button>
      </div>
    </header>
  )
}
