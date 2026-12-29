'use client'

import { useState, useMemo, useEffect } from 'react'
import type { FounderPatient, PatientStatus } from './founderTypes'
import { PageSearchBar, TableSkeleton, EmptyState, badgeClassForStatus } from './CommonUI'
import { exportCsv } from './founderData'
import PatientDetailView from './PatientDetailView'

interface PatientsPageProps {
  patients: FounderPatient[]
  selectedPatientId: string | null
  onSelectPatient: (patientId: string | null) => void
  initialNearLimitFilter?: boolean
  onClearInitialFilter?: () => void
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
  onExportPatientsLog: (count: number) => void
}

const PAGE_SIZE = 10

export default function PatientsPage({
  patients,
  selectedPatientId,
  onSelectPatient,
  initialNearLimitFilter = false,
  onClearInitialFilter,
  onCopyId,
  onChangeStatus,
  onRevealContact,
  onRequestSupportAccess,
  onSimulateSupportDecision,
  onViewTechnicalDiagnostics,
  onContactPatient,
  onEditPatientDetails,
  onExportPatientsLog,
}: PatientsPageProps) {
  const [search, setSearch] = useState('')
  const [planFilter, setPlanFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [joinedRange, setJoinedRange] = useState('All')
  const [storageFilter, setStorageFilter] = useState(initialNearLimitFilter ? 'Near limit' : 'All')
  const [accountTypeFilter, setAccountTypeFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'joined' | 'lastActive' | 'storage'>('joined')
  const [page, setPage] = useState(1)
  const [loadingPage, setLoadingPage] = useState(false)

  useEffect(() => {
    if (initialNearLimitFilter) {
      setStorageFilter('Near limit')
      setPage(1)
      onClearInitialFilter?.()
    }
  }, [initialNearLimitFilter, onClearInitialFilter])

  // Exact ID search jumps straight to that patient
  const handleSearchChange = (val: string) => {
    setSearch(val)
    setPage(1)
    const normalized = val.trim().toUpperCase()
    if (/^CHK\s\d{4}\s\d{4}$/.test(normalized)) {
      const exact = patients.find((p) => p.id.toUpperCase() === normalized)
      if (exact) onSelectPatient(exact.id)
    }
  }

  const handleEnterExact = () => {
    const normalized = search.trim().toUpperCase()
    const exact = patients.find((p) => p.id.toUpperCase() === normalized)
    if (exact) onSelectPatient(exact.id)
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = patients.filter((p) => {
      if (q) {
        const match =
          p.id.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.phoneMasked.toLowerCase().includes(q) ||
          p.phoneFull.toLowerCase().includes(q) ||
          p.emailMasked.toLowerCase().includes(q) ||
          p.emailFull.toLowerCase().includes(q)
        if (!match) return false
      }
      if (planFilter !== 'All' && p.plan !== planFilter) return false
      if (statusFilter !== 'All' && p.status !== statusFilter) return false
      if (accountTypeFilter !== 'All' && p.accountType !== accountTypeFilter) return false
      if (joinedRange === '2024' && p.joinedSort >= 20250101) return false
      if (joinedRange === '2025' && p.joinedSort < 20250101) return false
      if (joinedRange === 'Last 90 days' && p.joinedSort < 20250901) return false

      const ratio = p.storageUsedGB / Math.max(p.storageLimitGB, 1)
      if (storageFilter === 'Under 50%' && ratio >= 0.5) return false
      if (storageFilter === '50% - 85%' && (ratio < 0.5 || ratio >= 0.85)) return false
      if (storageFilter === 'Near limit' && ratio < 0.85) return false
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'joined') return b.joinedSort - a.joinedSort
      if (sortBy === 'lastActive') return a.lastActiveDaysAgo - b.lastActiveDaysAgo
      return b.storageUsedGB - a.storageUsedGB
    })
  }, [patients, search, planFilter, statusFilter, joinedRange, storageFilter, accountTypeFilter, sortBy])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const changePage = (next: number) => {
    setLoadingPage(true)
    setPage(next)
    setTimeout(() => setLoadingPage(false), 180)
  }

  const clearAllFilters = () => {
    setSearch('')
    setPlanFilter('All')
    setStatusFilter('All')
    setJoinedRange('All')
    setStorageFilter('All')
    setAccountTypeFilter('All')
    setPage(1)
  }

  const handleExport = () => {
    const headers = [
      'Chraka ID',
      'Name',
      'Plan',
      'Account type',
      'Family members / Owner ID',
      'Joined date',
      'Last active',
      'Records',
      'Storage used',
      'Status',
    ]
    const rows = filtered.map((p) => [
      p.id,
      p.name,
      p.plan,
      p.accountType,
      p.accountType === 'Owner' ? `${p.familyCount}` : `Owner: ${p.ownerId ?? '—'}`,
      p.joinedDate,
      p.lastActive,
      p.recordsCount,
      `${p.storageUsedGB} / ${p.storageLimitGB} GB`,
      p.status,
    ])
    exportCsv('chraka-patients-account-list.csv', headers, rows)
    onExportPatientsLog(filtered.length)
  }

  const selectedPatient = selectedPatientId
    ? patients.find((p) => p.id === selectedPatientId) ?? null
    : null

  if (selectedPatient) {
    return (
      <PatientDetailView
        patient={selectedPatient}
        allPatients={patients}
        onBack={() => onSelectPatient(null)}
        onSelectPatient={(id) => onSelectPatient(id)}
        onCopyId={onCopyId}
        onChangeStatus={onChangeStatus}
        onRevealContact={onRevealContact}
        onRequestSupportAccess={onRequestSupportAccess}
        onSimulateSupportDecision={onSimulateSupportDecision}
        onViewTechnicalDiagnostics={onViewTechnicalDiagnostics}
        onContactPatient={onContactPatient}
        onEditPatientDetails={onEditPatientDetails}
      />
    )
  }

  const hasFilters =
    search !== '' ||
    planFilter !== 'All' ||
    statusFilter !== 'All' ||
    joinedRange !== 'All' ||
    storageFilter !== 'All' ||
    accountTypeFilter !== 'All'

  return (
    <div>
      <div className="chf-page-header">
        <div>
          <h1 className="chf-page-title">Patients</h1>
          <p style={{ color: 'var(--text-sec)', marginTop: 6 }}>
            Account, usage, and storage metadata identified by unique Chraka ID.
          </p>
        </div>

        <button type="button" className="chf-btn chf-btn-secondary" onClick={handleExport}>
          Export list ({filtered.length})
        </button>
      </div>

      {/* Persistent Privacy Note */}
      <div className="chf-notice" style={{ marginBottom: 24 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        <span>Medical record contents are never visible here.</span>
      </div>

      {/* Patients Search Bar */}
      <PageSearchBar
        value={search}
        onChange={handleSearchChange}
        onEnterExact={handleEnterExact}
        placeholder="Search by Chraka ID, name, phone or email"
        scopeLabel="Searching in: Patients"
      />

      {/* Filters & Sort */}
      <div className="chf-card" style={{ padding: 18, marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <select className="chf-select-compact" value={planFilter} onChange={(e) => { setPlanFilter(e.target.value); setPage(1) }} aria-label="Filter by plan">
            <option value="All">Plan: All</option>
            <option value="Basic">Basic</option>
            <option value="Care">Care</option>
            <option value="Family Care">Family Care</option>
          </select>

          <select className="chf-select-compact" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} aria-label="Filter by status">
            <option value="All">Status: All</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Suspended">Suspended</option>
          </select>

          <select className="chf-select-compact" value={joinedRange} onChange={(e) => { setJoinedRange(e.target.value); setPage(1) }} aria-label="Filter by joined date">
            <option value="All">Joined: All</option>
            <option value="Last 90 days">Last 90 days</option>
            <option value="2025">Joined 2025</option>
            <option value="2024">Joined 2024</option>
          </select>

          <select className="chf-select-compact" value={storageFilter} onChange={(e) => { setStorageFilter(e.target.value); setPage(1) }} aria-label="Filter by storage used">
            <option value="All">Storage used: All</option>
            <option value="Under 50%">Under 50%</option>
            <option value="50% - 85%">50% – 85%</option>
            <option value="Near limit">Near limit (85%+)</option>
          </select>

          <select className="chf-select-compact" value={accountTypeFilter} onChange={(e) => { setAccountTypeFilter(e.target.value); setPage(1) }} aria-label="Filter by account type">
            <option value="All">Account type: All</option>
            <option value="Owner">Owner</option>
            <option value="Family member">Family member</option>
          </select>

          <select className="chf-select-compact" value={sortBy} onChange={(e) => setSortBy(e.target.value as 'joined' | 'lastActive' | 'storage')} aria-label="Sort patients">
            <option value="joined">Sort: Joined date</option>
            <option value="lastActive">Sort: Last active</option>
            <option value="storage">Sort: Storage used</option>
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--ch-border)' }}>
          <span className="chf-tabular" style={{ color: 'var(--text-sec)', fontWeight: 500 }}>
            Showing {filtered.length} {filtered.length === 1 ? 'patient' : 'patients'}
          </span>
          {hasFilters && (
            <button type="button" className="chf-btn chf-btn-ghost" style={{ height: 32 }} onClick={clearAllFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Table or Empty State */}
      {loadingPage ? (
        <TableSkeleton rows={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No patients match your search."
          subtitle="Try searching by another Chraka ID, name, or clear active filters."
          actionLabel="Clear filters"
          onAction={clearAllFilters}
        />
      ) : (
        <div className="chf-stack">
          <div className="chf-table-wrap">
            <table className="chf-table">
              <thead>
                <tr>
                  <th>Chraka ID</th>
                  <th>Name</th>
                  <th>Plan</th>
                  <th>Account type</th>
                  <th>Family</th>
                  <th>Joined date</th>
                  <th>Last active</th>
                  <th>Records</th>
                  <th>Storage used</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((p) => {
                  const pct = Math.min(100, Math.round((p.storageUsedGB / Math.max(p.storageLimitGB, 1)) * 100))
                  return (
                    <tr key={p.id} className="clickable" onClick={() => onSelectPatient(p.id)}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="chf-mono" style={{ fontWeight: 600, color: 'var(--navy)', whiteSpace: 'nowrap' }}>{p.id}</span>
                          <button
                            type="button"
                            className="chf-btn chf-btn-ghost"
                            style={{ height: 26, padding: '0 6px', fontSize: 12 }}
                            onClick={(e) => {
                              e.stopPropagation()
                              onCopyId(p.id)
                            }}
                            aria-label={`Copy ${p.id}`}
                          >
                            Copy
                          </button>
                        </div>
                      </td>
                      <td style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>{p.name}</td>
                      <td>
                        <span className="chf-chip" style={{ fontSize: 12, padding: '2px 10px' }}>{p.plan}</span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{p.accountType}</td>
                      <td className="chf-tabular" style={{ whiteSpace: 'nowrap' }}>
                        {p.accountType === 'Owner' ? `${p.familyCount}` : <span className="chf-mono" style={{ fontSize: 12, color: 'var(--text-sec)' }}>Owner: {p.ownerId}</span>}
                      </td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--text-sec)' }}>{p.joinedDate}</td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--text-sec)' }}>{p.lastActive}</td>
                      <td className="chf-tabular" style={{ fontWeight: 600 }}>{p.recordsCount}</td>
                      <td style={{ minWidth: 130 }}>
                        <div className="chf-tabular" style={{ fontSize: 12, marginBottom: 4 }}>
                          {p.storageUsedGB} / {p.storageLimitGB} GB
                        </div>
                        <div style={{ height: 6, background: 'var(--bg-surface)', borderRadius: 999, overflow: 'hidden' }}>
                          <div
                            style={{
                              height: '100%',
                              width: `${pct}%`,
                              background: pct >= 85 ? 'var(--ch-amber)' : 'var(--navy)',
                              borderRadius: 999,
                            }}
                          />
                        </div>
                      </td>
                      <td>
                        <span className={badgeClassForStatus(p.status)}>{p.status}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="chf-tabular" style={{ color: 'var(--text-sec)' }}>
                Page {currentPage} of {totalPages}
              </span>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="chf-btn chf-btn-secondary"
                  disabled={currentPage === 1}
                  onClick={() => changePage(currentPage - 1)}
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  className="chf-btn chf-btn-secondary"
                  disabled={currentPage === totalPages}
                  onClick={() => changePage(currentPage + 1)}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
