'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { searchSection } from './searchIndex'
import type { SectionSearchItem } from './searchIndex'

interface TopHeaderProps {
  activePage: string
  searchQuery: string
  onSearchChange: (q: string) => void
  onSelectSearchItem: (item: SectionSearchItem) => void
  onNavigate: (page: string) => void
  action?: ReactNode
}

const PAGE_TITLES: Record<string, string> = {
  Records: 'Your health vault',
  Doctors: 'Find a doctor',
  'Book OP': 'Book OP consultation',
  AI: 'Ask Chraka AI',
  Family: 'Family records',
  'family-records': 'Family member records',
  'record-detail': 'Record details',
  History: 'Consultation history',
  profile: 'Your profile',
  support: 'Report an issue',
  plans: 'Plans & billing',
  payment: 'Payment gateway',
  ads: 'Ad Campaigns',
  'doctor-profile': 'Doctor profile',
  'hospital-profile': 'Hospital & doctors',
}

const NOTIFICATIONS = [
  { id: 'n1', title: 'Record needs review', desc: 'Your Yashoda Hospitals record from 14 Mar needs confirmation.', time: '2 days ago', unread: true },
  { id: 'n2', title: 'Storage at 4%',       desc: '2.1 GB of 50 GB used. You have plenty of space.', time: '1 week ago', unread: false },
  { id: 'n3', title: 'New doctor listed',   desc: 'Dr. Kavitha Rao (Paediatrics) is now on Chraka AI near you.', time: '2 weeks ago', unread: false },
]

/** Highlights matching query tokens in subtle gold tint */
function HighlightMatch({ text, query }: { text: string; query: string }) {
  const tokens = query.trim().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return <>{text}</>
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = text.split(regex)
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark
            key={i}
            style={{
              background: 'rgba(184,149,90,0.26)',
              color: 'var(--navy)',
              borderRadius: 3,
              padding: '0 2px',
              fontWeight: 600,
            }}
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

export default function TopHeader({
  activePage,
  searchQuery,
  onSearchChange,
  onSelectSearchItem,
  onNavigate,
  action,
}: TopHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)
  const [readIds, setReadIds] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const searchWrapRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  const unreadCount = NOTIFICATIONS.filter((n) => n.unread && !readIds.includes(n.id)).length

  const sectionData = useMemo(
    () => searchSection(activePage, searchQuery),
    [activePage, searchQuery]
  )
  const hasQuery = searchQuery.trim().length > 0
  const hasResults = sectionData.keywords.length > 0 || sectionData.items.length > 0

  // Close search dropdown when activePage changes
  useEffect(() => {
    setSearchOpen(false)
  }, [activePage])

  // "/" to focus search, Escape to close & clear
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault()
        inputRef.current?.focus()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') {
        onSearchChange('')
        setSearchOpen(false)
        inputRef.current?.blur()
        setShowNotifs(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onSearchChange])

  // Close panels on outside click
  useEffect(() => {
    function outside(e: MouseEvent) {
      const target = e.target as Node
      if (notifRef.current && !notifRef.current.contains(target)) setShowNotifs(false)
      if (searchWrapRef.current && !searchWrapRef.current.contains(target)) setSearchOpen(false)
    }
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [])

  const pickKeyword = (keyword: string) => {
    onSearchChange(keyword)
    setSearchOpen(true)
    inputRef.current?.focus()
  }

  const closeSearch = () => {
    setSearchOpen(false)
    inputRef.current?.blur()
  }

  const pageTitle = PAGE_TITLES[activePage] ?? activePage

  return (
    <div className="ch-top-header">
      {/* Page title */}
      <div className="ch-top-header-title" style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif" }}>
        {pageTitle}
      </div>

      {/* Optional action button */}
      {action && <div style={{ marginLeft: 'auto', marginRight: 16 }}>{action}</div>}

      {/* Right side: section-scoped search + icons */}
      <div className="ch-top-header-right" style={{ marginLeft: action ? 0 : 'auto' }}>
        {activePage !== 'AI' && activePage !== 'support' && (
        <div className="ch-top-search-wrap" ref={searchWrapRef}>
          <svg className="ch-top-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            className="ch-top-search-input"
            type="text"
            placeholder={sectionData.placeholder}
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              onSearchChange(e.target.value)
              setSearchOpen(true)
            }}
            aria-label={sectionData.scopeLabel}
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange('')
                inputRef.current?.focus()
              }}
              aria-label="Clear search"
              style={{
                position: 'absolute',
                right: 8,
                background: 'none',
                border: 'none',
                color: 'var(--text-sec)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: 4,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          ) : (
            <span className="ch-top-search-kbd">/</span>
          )}

          {/* Section-Scoped Linear Search Dropdown — opens ONLY after typing */}
          {searchOpen && hasQuery && (
            <div className="ch-global-search-dropdown">
              {/* Scope header */}
              <div
                style={{
                  padding: '7px 12px',
                  background: 'var(--bg-surface)',
                  borderBottom: '1px solid var(--ch-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                  color: 'var(--text-sec)',
                }}
              >
                <span>{sectionData.scopeLabel}</span>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    onSearchChange('')
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--navy)',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                    textTransform: 'none',
                    letterSpacing: 0,
                  }}
                >
                  Clear
                </button>
              </div>

              {/* Matching keywords in linear vertical order */}
              {sectionData.keywords.length > 0 && (
                <div style={{ borderBottom: sectionData.items.length > 0 ? '1px solid var(--ch-border)' : 'none' }}>
                  <div style={{ padding: '7px 12px 3px', fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-sec)' }}>
                    Keywords
                  </div>
                  {sectionData.keywords.map((kw) => (
                    <button
                      key={`${kw.kind}-${kw.label}`}
                      type="button"
                      className="ch-global-search-row"
                      onMouseDown={(e) => {
                        e.preventDefault()
                        pickKeyword(kw.label)
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-sec)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--navy)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          <HighlightMatch text={kw.label} query={searchQuery} />
                        </span>
                      </div>
                      <span style={{ fontSize: 10, color: 'var(--text-sec)', textTransform: 'uppercase', letterSpacing: '0.05em', flexShrink: 0 }}>
                        {kw.kind}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Relevant section items in linear vertical order */}
              {sectionData.items.length > 0 && (
                <div>
                  <div style={{ padding: '7px 12px 3px', fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-sec)' }}>
                    Relevant results
                  </div>
                  {sectionData.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="ch-global-search-row"
                      onMouseDown={(e) => {
                        e.preventDefault()
                        onSelectSearchItem(item)
                        closeSearch()
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--navy)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          <HighlightMatch text={item.title} query={searchQuery} />
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          <HighlightMatch text={item.subtitle} query={searchQuery} />
                        </div>
                      </div>
                      {item.badge && (
                        <span className="ch-badge ch-badge-navy" style={{ fontSize: 10, textTransform: 'capitalize', flexShrink: 0 }}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* Empty search state */}
              {!hasResults && (
                <div style={{ padding: '18px 14px', textAlign: 'center', fontSize: 13, color: 'var(--text-sec)' }}>
                  No results in this section for &ldquo;{searchQuery}&rdquo;.
                </div>
              )}
            </div>
          )}
        </div>
        )}

        {/* Notification bell */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            className="ch-top-icon-btn"
            aria-label="Notifications"
            onClick={() => {
              setShowNotifs((v) => !v)
              setReadIds(NOTIFICATIONS.map((n) => n.id))
            }}
            style={{ position: 'relative' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: 4, right: 4,
                width: 8, height: 8, borderRadius: '50%',
                background: 'var(--ch-error)', border: '2px solid var(--bg-card)',
              }} />
            )}
          </button>

          {showNotifs && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0,
              width: 320, background: 'var(--bg-card)',
              border: '1px solid var(--ch-border)', borderRadius: 14,
              boxShadow: '0 12px 32px rgba(11,47,58,0.12)',
              zIndex: 200, overflow: 'hidden',
              animation: 'ch-dropdown-in 0.2s ease-out',
            }}>
              <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--ch-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--navy)' }}>Notifications</span>
                <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>{NOTIFICATIONS.length} total</span>
              </div>
              {NOTIFICATIONS.map((n) => (
                <div key={n.id} style={{
                  padding: '12px 16px', borderBottom: '1px solid var(--ch-border)',
                  background: !readIds.includes(n.id) ? 'rgba(11,47,58,0.03)' : 'transparent',
                  cursor: 'default',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--navy)' }}>{n.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-sec)', whiteSpace: 'nowrap', marginTop: 1 }}>{n.time}</div>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 3, lineHeight: 1.5 }}>{n.desc}</div>
                </div>
              ))}
              <div style={{ padding: '10px 16px', textAlign: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>You&apos;re all caught up</span>
              </div>
            </div>
          )}
        </div>

        {/* Profile icon */}
        <button className="ch-top-icon-btn" aria-label="Profile" onClick={() => onNavigate('profile')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
          </svg>
        </button>
      </div>
    </div>
  )
}
