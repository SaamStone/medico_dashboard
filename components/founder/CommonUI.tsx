'use client'

import { useEffect, useRef } from 'react'

/* ─── PAGE-SCOPED SEARCH BAR (52px tall, "/" focus, "Esc" clear) ──────────── */
interface PageSearchBarProps {
  value: string
  onChange: (val: string) => void
  placeholder: string
  scopeLabel: string
  onEnterExact?: () => void
}

export function PageSearchBar({
  value,
  onChange,
  placeholder,
  scopeLabel,
  onEnterExact,
}: PageSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      const tag = el?.tagName ?? ''
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault()
        inputRef.current?.focus()
      } else if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        onChange('')
        inputRef.current?.blur()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onChange])

  return (
    <div className="chf-search-block">
      <div className="chf-search-wrap">
        <span className="chf-search-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>
        <input
          ref={inputRef}
          className="chf-search-input"
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onEnterExact) onEnterExact()
          }}
          aria-label={scopeLabel}
        />
        {value ? (
          <button
            type="button"
            className="chf-search-clear"
            onClick={() => {
              onChange('')
              inputRef.current?.focus()
            }}
          >
            Clear
          </button>
        ) : (
          <span className="chf-search-kbd">/</span>
        )}
      </div>
      <div className="chf-scope-label">{scopeLabel}</div>
    </div>
  )
}

/* ─── LOADING SKELETON ─────────────────────────────────────────────────────── */
export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="chf-card chf-stack" style={{ gap: 14 }}>
      <div className="chf-skeleton" style={{ height: 18, width: '32%' }} />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="chf-skeleton" style={{ height: 38, width: '100%' }} />
      ))}
    </div>
  )
}

/* ─── ERROR BANNER ─────────────────────────────────────────────────────────── */
export function ErrorBanner({
  message = "We couldn't load this data. Try again.",
  onRetry,
}: {
  message?: string
  onRetry: () => void
}) {
  return (
    <div
      className="chf-card"
      style={{
        borderColor: 'rgba(181, 65, 65, 0.35)',
        background: 'rgba(181, 65, 65, 0.05)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--ch-error)' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <span style={{ fontWeight: 500 }}>{message}</span>
      </div>
      <button type="button" className="chf-btn chf-btn-secondary" onClick={onRetry}>
        Try again
      </button>
    </div>
  )
}

/* ─── EMPTY STATE WITH SIMPLE LINE ILLUSTRATION ────────────────────────────── */
export function EmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string
  subtitle?: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <div
      className="chf-card"
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#5B6B73" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <line x1="7" y1="9" x2="17" y2="9" />
        <line x1="7" y1="13" x2="13" y2="13" />
      </svg>
      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--navy)' }}>{title}</div>
      {subtitle && <div style={{ fontSize: 14, color: 'var(--text-sec)', maxWidth: 420 }}>{subtitle}</div>}
      {actionLabel && onAction && (
        <button type="button" className="chf-btn chf-btn-secondary" style={{ marginTop: 4 }} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}

/* ─── CONFIRMATION MODAL (20px radius, dimmed navy backdrop) ───────────────── */
export function ConfirmModal({
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onClose,
}: {
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="chf-modal" style={{ maxWidth: 480 }} role="dialog" aria-modal="true" aria-label={title}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
          <h3 className="chf-section-title">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{ background: 'none', border: '1px solid var(--ch-border)', borderRadius: 8, width: 34, height: 34, cursor: 'pointer', color: 'var(--text-sec)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <p style={{ fontSize: 14, color: 'var(--text-sec)', marginBottom: 24, lineHeight: 1.6 }}>{message}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button type="button" className="chf-btn chf-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className={`chf-btn ${danger ? 'chf-btn-danger' : 'chf-btn-primary'}`}
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export function badgeClassForStatus(status: string): string {
  switch (status) {
    case 'Active':
    case 'Verified':
    case 'Live':
    case 'Approved':
    case 'Paid':
    case 'Success':
    case 'Completed':
    case 'accepted':
    case 'Synced':
    case 'Resolved':
      return 'chf-badge chf-badge-success'
    case 'Pending':
    case 'In review':
    case 'Paused':
    case 'Unpaid':
    case 'Waiting for patient approval':
    case 'In progress':
    case 'pending':
    case 'Open':
      return 'chf-badge chf-badge-amber'
    case 'Suspended':
    case 'Rejected':
    case 'Overdue':
    case 'Declined':
    case 'Blocked':
      return 'chf-badge chf-badge-error'
    default:
      return 'chf-badge chf-badge-slate'
  }
}
