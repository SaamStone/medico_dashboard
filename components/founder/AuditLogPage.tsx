'use client'

import { useState, useMemo } from 'react'
import type { AuditLogEntry, AuditActionType } from './founderTypes'
import { PageSearchBar, EmptyState, badgeClassForStatus } from './CommonUI'
import { exportCsv } from './founderData'

interface AuditLogPageProps {
  entries: AuditLogEntry[]
  onExportAuditLog: (count: number) => void
}

const ACTION_TYPES: AuditActionType[] = [
  'Patient status',
  'Contact reveal',
  'Support access',
  'Ad review',
  'Advertiser action',
  'Campaign action',
  'Export',
  'Settings change',
  'Team change',
]

export default function AuditLogPage({ entries, onExportAuditLog }: AuditLogPageProps) {
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState<string>('All')
  const [dateFilter, setDateFilter] = useState<string>('All')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return entries.filter((e) => {
      if (q && !(`${e.time} ${e.actor} ${e.action} ${e.target} ${e.reason}`.toLowerCase().includes(q))) {
        return false
      }
      if (actionFilter !== 'All' && e.actionType !== actionFilter) return false
      if (dateFilter === 'Dec 2026' && !e.time.includes('Dec 2026')) return false
      if (dateFilter === 'Nov 2026' && !e.time.includes('Nov 2026')) return false
      if (dateFilter === 'Sep 2025' && !e.time.includes('Sep 2025')) return false
      return true
    })
  }, [entries, search, actionFilter, dateFilter])

  const handleExport = () => {
    const headers = ['Time', 'Actor', 'Action type', 'Action', 'Target', 'Reason', 'Result']
    const rows = filtered.map((e) => [e.time, e.actor, e.actionType, e.action, e.target, e.reason, e.result])
    exportCsv('chraka-founder-audit-log.csv', headers, rows)
    onExportAuditLog(filtered.length)
  }

  return (
    <div>
      <div className="chf-page-header">
        <div>
          <h1 className="chf-page-title">Audit log</h1>
          <p style={{ color: 'var(--text-sec)', marginTop: 6 }}>
            Read-only, time-ordered record of every sensitive founder and team action.
          </p>
        </div>

        <button type="button" className="chf-btn chf-btn-secondary" onClick={handleExport}>
          Export log ({filtered.length})
        </button>
      </div>

      {/* Immutable Notice */}
      <div className="chf-notice" style={{ marginBottom: 24 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        <span>This log cannot be changed. Entries cannot be edited or deleted.</span>
      </div>

      {/* Audit Log Search Bar */}
      <PageSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search the audit log by ID, action or date"
        scopeLabel="Searching in: Audit log"
      />

      {/* Filters */}
      <div className="chf-card" style={{ padding: 18, marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <select className="chf-select-compact" value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} aria-label="Filter by action type">
            <option value="All">Action type: All</option>
            {ACTION_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select className="chf-select-compact" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} aria-label="Filter by date range">
            <option value="All">Date: All</option>
            <option value="Dec 2026">Dec 2026</option>
            <option value="Nov 2026">Nov 2026</option>
            <option value="Sep 2025">Sep 2025</option>
          </select>
        </div>

        {(search || actionFilter !== 'All' || dateFilter !== 'All') && (
          <button
            type="button"
            className="chf-btn chf-btn-ghost"
            style={{ height: 34 }}
            onClick={() => { setSearch(''); setActionFilter('All'); setDateFilter('All') }}
          >
            Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No audit entries match your search." />
      ) : (
        <div className="chf-table-wrap">
          <table className="chf-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Target</th>
                <th>Reason</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry) => (
                <tr key={entry.id}>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--text-sec)' }}>{entry.time}</td>
                  <td style={{ whiteSpace: 'nowrap', fontWeight: 500 }}>{entry.actor}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{entry.action}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{entry.actionType}</div>
                  </td>
                  <td className="chf-mono" style={{ whiteSpace: 'nowrap', color: 'var(--navy)', fontWeight: 600 }}>{entry.target}</td>
                  <td>{entry.reason}</td>
                  <td>
                    <span className={badgeClassForStatus(entry.result)}>{entry.result}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
