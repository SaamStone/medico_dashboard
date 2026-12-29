'use client'

import { useState, useMemo } from 'react'
import type {
  Advertiser,
  Campaign,
  FounderPatient,
  PaymentRecord,
  PaymentSourceType,
} from './founderTypes'
import { formatDDMMMYYYY } from './founderData'
import { PageSearchBar, EmptyState, badgeClassForStatus } from './CommonUI'

interface PaymentsPanelProps {
  payments: PaymentRecord[]
  patients: FounderPatient[]
  advertisers: Advertiser[]
  campaigns: Campaign[]
  onAddPayment: (record: Omit<PaymentRecord, 'id' | 'date'>) => void
  onMarkPaid: (paymentId: string) => void
  onExportPayments: () => void
}

export default function PaymentsPanel({
  payments,
  patients,
  advertisers,
  campaigns,
  onAddPayment,
  onMarkPaid,
  onExportPayments,
}: PaymentsPanelProps) {
  const [sourceFilter, setSourceFilter] = useState<'All' | 'Patients' | 'Ads'>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Pending' | 'Overdue'>('All')
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)

  // Manual payment modal state
  const [source, setSource] = useState<PaymentSourceType>('Doctor / Hospital · Ad Promotion')
  const [payerName, setPayerName] = useState('')
  const [payerId, setPayerId] = useState('')
  const [referenceId, setReferenceId] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState<number>(5000)
  const [method, setMethod] = useState<PaymentRecord['method']>('Manual Entry')
  const [status, setStatus] = useState<PaymentRecord['status']>('Paid')

  const patientPaymentsTotal = useMemo(
    () =>
      payments
        .filter((p) => p.source.startsWith('Patient') && p.status === 'Paid')
        .reduce((s, p) => s + p.amount, 0),
    [payments]
  )

  const adPromotionTotal = useMemo(
    () =>
      payments
        .filter((p) => p.source.startsWith('Doctor') && p.status === 'Paid')
        .reduce((s, p) => s + p.amount, 0),
    [payments]
  )

  const pendingTotal = useMemo(
    () =>
      payments
        .filter((p) => p.status !== 'Paid')
        .reduce((s, p) => s + p.amount, 0),
    [payments]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return payments.filter((p) => {
      if (sourceFilter === 'Patients' && !p.source.startsWith('Patient')) return false
      if (sourceFilter === 'Ads' && !p.source.startsWith('Doctor')) return false
      if (statusFilter !== 'All' && p.status !== statusFilter) return false
      if (
        q &&
        !`${p.id} ${p.payerName} ${p.payerId} ${p.referenceId} ${p.description} ${p.source}`
          .toLowerCase()
          .includes(q)
      ) {
        return false
      }
      return true
    })
  }, [payments, sourceFilter, statusFilter, search])

  const openManualModal = () => {
    setSource('Doctor / Hospital · Ad Promotion')
    setPayerName(advertisers[0]?.businessName ?? '')
    setPayerId(advertisers[0]?.id ?? '')
    setReferenceId(campaigns[0]?.id ?? '')
    setDescription('Ad promotion slot fee')
    setAmount(12000)
    setMethod('Manual Entry')
    setStatus('Paid')
    setShowAddModal(true)
  }

  const handleSourceSwitch = (next: PaymentSourceType) => {
    setSource(next)
    if (next === 'Doctor / Hospital · Ad Promotion') {
      setPayerName(advertisers[0]?.businessName ?? '')
      setPayerId(advertisers[0]?.id ?? '')
      setReferenceId(campaigns[0]?.id ?? '')
      setDescription('Ad promotion slot fee')
      setAmount(12000)
    } else if (next === 'Patient · OP Fee') {
      setPayerName(patients[0]?.name ?? 'Raghavendra Rao')
      setPayerId(patients[0]?.id ?? 'CHK 4821 7390')
      setReferenceId('Offline / Online OP')
      setDescription('Doctor consultation + platform fee')
      setAmount(649)
    } else {
      setPayerName(patients[0]?.name ?? 'Raghavendra Rao')
      setPayerId(patients[0]?.id ?? 'CHK 4821 7390')
      setReferenceId('Care (Monthly)')
      setDescription('Patient plan subscription')
      setAmount(299)
    }
  }

  const submitManual = (e: React.FormEvent) => {
    e.preventDefault()
    if (!payerName.trim() || amount <= 0) return
    onAddPayment({
      source,
      payerName: payerName.trim(),
      payerId: payerId.trim() || 'MANUAL',
      referenceId: referenceId.trim() || 'Custom entry',
      description: description.trim() || `${source} · ${formatDDMMMYYYY(new Date())}`,
      amount,
      status,
      method,
      addedManually: true,
    })
    setShowAddModal(false)
  }

  return (
    <div className="chf-stack">
      {/* KPI summary */}
      <div className="chf-kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="chf-kpi-card">
          <div className="chf-kpi-label">Patient payments (Plans &amp; OP)</div>
          <div className="chf-kpi-value chf-tabular">₹{patientPaymentsTotal.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Synced from patient /dashboard checkouts</div>
        </div>
        <div className="chf-kpi-card">
          <div className="chf-kpi-label">Doctor &amp; Hospital ad payments</div>
          <div className="chf-kpi-value chf-tabular">₹{adPromotionTotal.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Sponsored banner slot promotions</div>
        </div>
        <div className="chf-kpi-card">
          <div className="chf-kpi-label">Pending / overdue</div>
          <div className="chf-kpi-value chf-tabular" style={{ color: pendingTotal > 0 ? 'var(--ch-amber)' : 'var(--navy)' }}>
            ₹{pendingTotal.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Awaiting settlement or confirmation</div>
        </div>
        <div className="chf-kpi-card">
          <div className="chf-kpi-label">Total settled revenue</div>
          <div className="chf-kpi-value chf-tabular">₹{(patientPaymentsTotal + adPromotionTotal).toLocaleString('en-IN')}</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{payments.length} recorded transactions</div>
        </div>
      </div>

      {/* Header controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {([
            { id: 'All', label: 'All payments' },
            { id: 'Patients', label: 'Patient dashboard (Plans & OP)' },
            { id: 'Ads', label: 'Doctors & Hospitals (Ad promotions)' },
          ] as const).map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chf-btn ${sourceFilter === f.id ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
              style={{ height: 38, padding: '0 16px' }}
              onClick={() => setSourceFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
          <select
            className="chf-select-compact"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          >
            <option value="All">All statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 40 }} onClick={onExportPayments}>
            Export CSV
          </button>
          <button type="button" className="chf-btn chf-btn-primary" style={{ height: 40 }} onClick={openManualModal}>
            + Add payment
          </button>
        </div>
      </div>

      <PageSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search payments by ID, patient CHK ID, doctor/hospital, or campaign"
        scopeLabel="Searching in: Payments ledger"
      />

      {filtered.length === 0 ? (
        <EmptyState title="No payment records match your filters." actionLabel="Reset filters" onAction={() => { setSearch(''); setSourceFilter('All'); setStatusFilter('All') }} />
      ) : (
        <div className="chf-table-wrap">
          <table className="chf-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Date</th>
                <th>Source</th>
                <th>Payer</th>
                <th>Reference</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="chf-mono" style={{ fontWeight: 600 }}>
                    {p.id}
                    {p.addedManually && (
                      <div style={{ fontSize: 11, color: 'var(--gold)', fontFamily: 'inherit' }}>Manual</div>
                    )}
                  </td>
                  <td className="chf-tabular">{p.date}</td>
                  <td>
                    <span className={`chf-badge ${p.source.startsWith('Patient') ? 'chf-badge-neutral' : 'chf-badge-gold'}`}>
                      {p.source}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.payerName}</div>
                    <div className="chf-mono" style={{ fontSize: 12, color: 'var(--text-sec)' }}>{p.payerId}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{p.referenceId}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{p.description}</div>
                  </td>
                  <td>{p.method}</td>
                  <td className="chf-tabular" style={{ fontWeight: 700, color: 'var(--navy)' }}>
                    ₹{p.amount.toLocaleString('en-IN')}
                  </td>
                  <td>
                    <span className={`chf-badge ${badgeClassForStatus(p.status === 'Pending' ? 'In review' : p.status)}`}>
                      {p.status}
                    </span>
                  </td>
                  <td>
                    {p.status !== 'Paid' ? (
                      <button
                        type="button"
                        className="chf-btn chf-btn-secondary"
                        style={{ height: 32, padding: '0 12px', fontSize: 12 }}
                        onClick={() => onMarkPaid(p.id)}
                      >
                        Mark Paid
                      </button>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>Settled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Manual Payment Modal */}
      {showAddModal && (
        <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}>
          <div className="chf-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <div className="chf-label-upper">Manual ledger entry</div>
                <h3 className="chf-section-title">Add payment record</h3>
              </div>
              <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 34, padding: '0 12px' }} onClick={() => setShowAddModal(false)}>
                Close
              </button>
            </div>

            <form onSubmit={submitManual} className="chf-stack" style={{ gap: 14 }}>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Payment source</label>
                <select className="chf-select" value={source} onChange={(e) => handleSourceSwitch(e.target.value as PaymentSourceType)}>
                  <option value="Doctor / Hospital · Ad Promotion">Doctor / Hospital · Ad Promotion</option>
                  <option value="Patient · OP Fee">Patient · OP Fee</option>
                  <option value="Patient · Plan">Patient · Plan</option>
                </select>
              </div>

              <div className="chf-grid-2" style={{ gap: 12 }}>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>
                    {source.startsWith('Patient') ? 'Patient name' : 'Doctor / Hospital / Clinic name'}
                  </label>
                  <input className="chf-input" value={payerName} onChange={(e) => setPayerName(e.target.value)} required />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>
                    {source.startsWith('Patient') ? 'Chraka ID' : 'Advertiser / Doctor ID'}
                  </label>
                  <input className="chf-input chf-mono" value={payerId} onChange={(e) => setPayerId(e.target.value)} placeholder="CHK ... or ADV ..." />
                </div>
              </div>

              <div className="chf-grid-2" style={{ gap: 12 }}>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Reference (Campaign / OP / Plan)</label>
                  <input className="chf-input" value={referenceId} onChange={(e) => setReferenceId(e.target.value)} placeholder="e.g. CMP 5101 or Care Monthly" />
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Amount (₹)</label>
                  <input type="number" min={1} className="chf-input" value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} required />
                </div>
              </div>

              <div className="chf-grid-2" style={{ gap: 12 }}>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Method</label>
                  <select className="chf-select" value={method} onChange={(e) => setMethod(e.target.value as PaymentRecord['method'])}>
                    <option value="Manual Entry">Manual Entry</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Netbanking">Netbanking</option>
                    <option value="Wallet">Wallet</option>
                  </select>
                </div>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Status</label>
                  <select className="chf-select" value={status} onChange={(e) => setStatus(e.target.value as PaymentRecord['status'])}>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Notes / description</label>
                <input className="chf-input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Payment note for audit trail" />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="chf-btn chf-btn-primary">
                  Save payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
