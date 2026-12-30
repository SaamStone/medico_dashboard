'use client'

import { useState, useMemo } from 'react'
import { useDirectoryData } from '../dashboard/directoryStore'
import {
  usePartnerDiscounts,
  upsertDiscountRuleFromFounder,
  toggleDiscountRuleFromFounder,
  removeDiscountRuleFromFounder,
} from '../dashboard/discountStore'
import type { PartnerDiscountRule } from '../dashboard/discountStore'
import { PageSearchBar, EmptyState, ConfirmModal } from './CommonUI'

interface DiscountsPageProps {
  onAudit: (action: string, target: string, reason: string) => void
  onToast: (msg: string) => void
}

export default function DiscountsPage({ onAudit, onToast }: DiscountsPageProps) {
  const rules = usePartnerDiscounts()
  const { hospitals, doctors } = useDirectoryData()
  const [tab, setTab] = useState<'hospital' | 'doctor'>('hospital')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingRule, setEditingRule] = useState<PartnerDiscountRule | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<PartnerDiscountRule | null>(null)

  // Modal form state
  const [targetType, setTargetType] = useState<'hospital' | 'doctor'>('hospital')
  const [targetId, setTargetId] = useState('')
  const [enabled, setEnabled] = useState(true)
  const [familyPct, setFamilyPct] = useState(20)
  const [familyCap, setFamilyCap] = useState(5000)
  const [carePct, setCarePct] = useState(12)
  const [careCap, setCareCap] = useState(3000)
  const [basicPct, setBasicPct] = useState(5)
  const [basicCap, setBasicCap] = useState(1000)
  const [note, setNote] = useState('')

  const hospitalCount = useMemo(
    () => rules.filter((r) => r.targetType === 'hospital' && r.enabled).length,
    [rules]
  )
  const doctorCount = useMemo(
    () => rules.filter((r) => r.targetType === 'doctor' && r.enabled).length,
    [rules]
  )
  const highestCap = useMemo(
    () =>
      rules
        .filter((r) => r.enabled)
        .reduce((max, r) => Math.max(max, r.plans['family-care'].maxBillAmount), 0),
    [rules]
  )

  const filteredRules = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rules
      .filter((r) => r.targetType === tab)
      .filter(
        (r) =>
          !q ||
          r.targetName.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          (r.note ?? '').toLowerCase().includes(q)
      )
      .sort((a, b) => b.plans['family-care'].discountPercent - a.plans['family-care'].discountPercent)
  }, [rules, tab, search])

  const openCreateModal = (kind: 'hospital' | 'doctor') => {
    setEditingRule(null)
    setTargetType(kind)
    setTargetId(kind === 'hospital' ? hospitals[0]?.id ?? '' : doctors[0]?.id ?? '')
    setEnabled(true)
    setFamilyPct(20)
    setFamilyCap(5000)
    setCarePct(12)
    setCareCap(3000)
    setBasicPct(5)
    setBasicCap(1000)
    setNote(
      kind === 'hospital'
        ? 'Valid on hospital counter OP & lab billing.'
        : 'Valid on clinic consultation & follow-up billing.'
    )
    setShowModal(true)
  }

  const openEditModal = (rule: PartnerDiscountRule) => {
    setEditingRule(rule)
    setTargetType(rule.targetType)
    setTargetId(rule.targetId)
    setEnabled(rule.enabled)
    setFamilyPct(rule.plans['family-care'].discountPercent)
    setFamilyCap(rule.plans['family-care'].maxBillAmount)
    setCarePct(rule.plans.care.discountPercent)
    setCareCap(rule.plans.care.maxBillAmount)
    setBasicPct(rule.plans.basic.discountPercent)
    setBasicCap(rule.plans.basic.maxBillAmount)
    setNote(rule.note ?? '')
    setShowModal(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const targetObj =
      targetType === 'hospital'
        ? hospitals.find((h) => h.id === targetId)
        : doctors.find((d) => d.id === targetId)
    const targetName = targetObj?.name ?? editingRule?.targetName
    if (!targetId || !targetName) return

    upsertDiscountRuleFromFounder({
      id: editingRule?.id,
      targetType,
      targetId,
      targetName,
      enabled,
      plans: {
        'family-care': {
          discountPercent: Math.min(60, Math.max(0, Number(familyPct) || 0)),
          maxBillAmount: Math.max(0, Number(familyCap) || 0),
        },
        care: {
          discountPercent: Math.min(60, Math.max(0, Number(carePct) || 0)),
          maxBillAmount: Math.max(0, Number(careCap) || 0),
        },
        basic: {
          discountPercent: Math.min(60, Math.max(0, Number(basicPct) || 0)),
          maxBillAmount: Math.max(0, Number(basicCap) || 0),
        },
      },
      note: note.trim() || undefined,
    })

    onAudit(
      editingRule ? 'Updated partner bill discount' : 'Added partner bill discount',
      `${targetName} (${targetType})`,
      `Family Care ${familyPct}% up to ₹${familyCap} · Care ${carePct}% up to ₹${careCap} · Basic ${basicPct}% up to ₹${basicCap}`
    )
    onToast(`Saved plan-prioritized discount for ${targetName}`)
    setShowModal(false)
  }

  const priorityOrderValid = familyPct >= carePct && carePct >= basicPct

  return (
    <div>
      <div className="chf-page-header">
        <div>
          <h1 className="chf-page-title">Partner discounts</h1>
          <p style={{ color: 'var(--text-sec)', marginTop: 6 }}>
            Choose which registered hospitals and doctors offer patient bill discounts up to a bill limit, prioritized by subscription plan.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="chf-btn chf-btn-secondary" onClick={() => openCreateModal('hospital')}>
            + Set hospital discount
          </button>
          <button type="button" className="chf-btn chf-btn-primary" onClick={() => openCreateModal('doctor')}>
            + Set doctor discount
          </button>
        </div>
      </div>

      {/* Priority Rule Notice */}
      <div className="chf-notice" style={{ marginBottom: 24 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <line x1="7" y1="7" x2="7.01" y2="7" />
        </svg>
        <span>
          Plan prioritization active: <strong>Family Care</strong> receives the highest discount &amp; max bill cap, followed by <strong>Care</strong>, then <strong>Basic</strong>. Patient Dashboard blocks prioritize discounted partners for the user&rsquo;s current plan.
        </span>
      </div>

      {/* KPI Cards */}
      <div className="chf-kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
        <div className="chf-kpi-card">
          <div className="chf-kpi-label">Active hospital discounts</div>
          <div className="chf-kpi-value chf-tabular">{hospitalCount}</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Out of {hospitals.length} registered hospitals</div>
        </div>
        <div className="chf-kpi-card">
          <div className="chf-kpi-label">Active doctor discounts</div>
          <div className="chf-kpi-value chf-tabular">{doctorCount}</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Out of {doctors.length} registered doctors</div>
        </div>
        <div className="chf-kpi-card">
          <div className="chf-kpi-label">Highest Family Care bill cap</div>
          <div className="chf-kpi-value chf-tabular">₹{highestCap.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Maximum eligible counter bill</div>
        </div>
        <div className="chf-kpi-card">
          <div className="chf-kpi-label">Plan priority tiering</div>
          <div className="chf-kpi-value" style={{ fontSize: 18 }}>Family Care → Care → Basic</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Higher plans prioritized automatically</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="chf-tabs">
        <button
          type="button"
          className={`chf-tab${tab === 'hospital' ? ' active' : ''}`}
          onClick={() => { setTab('hospital'); setSearch('') }}
        >
          Hospitals ({rules.filter((r) => r.targetType === 'hospital').length})
        </button>
        <button
          type="button"
          className={`chf-tab${tab === 'doctor' ? ' active' : ''}`}
          onClick={() => { setTab('doctor'); setSearch('') }}
        >
          Doctors ({rules.filter((r) => r.targetType === 'doctor').length})
        </button>
      </div>

      <PageSearchBar
        value={search}
        onChange={setSearch}
        placeholder={tab === 'hospital' ? 'Search hospitals with discounts…' : 'Search doctors with discounts…'}
        scopeLabel={`Searching in: ${tab === 'hospital' ? 'Hospital discounts' : 'Doctor discounts'}`}
      />

      {filteredRules.length === 0 ? (
        <EmptyState
          title={`No ${tab} discount rules match your search.`}
          actionLabel={`+ Set ${tab} discount`}
          onAction={() => openCreateModal(tab)}
        />
      ) : (
        <div className="chf-table-wrap">
          <table className="chf-table">
            <thead>
              <tr>
                <th>Rule ID</th>
                <th>{tab === 'hospital' ? 'Hospital' : 'Doctor'}</th>
                <th>Priority #1 · Family Care</th>
                <th>Priority #2 · Care</th>
                <th>Priority #3 · Basic</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRules.map((r) => (
                <tr key={r.id}>
                  <td className="chf-mono" style={{ fontWeight: 600 }}>{r.id}</td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{r.targetName}</div>
                    {r.note && <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{r.note}</div>}
                  </td>
                  <td className="chf-tabular">
                    {r.plans['family-care'].discountPercent > 0 ? (
                      <div>
                        <span className="chf-badge chf-badge-gold">{r.plans['family-care'].discountPercent}% off</span>
                        <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 4 }}>
                          Up to ₹{r.plans['family-care'].maxBillAmount.toLocaleString('en-IN')} bill
                        </div>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-sec)' }}>—</span>
                    )}
                  </td>
                  <td className="chf-tabular">
                    {r.plans.care.discountPercent > 0 ? (
                      <div>
                        <span className="chf-badge chf-badge-success">{r.plans.care.discountPercent}% off</span>
                        <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 4 }}>
                          Up to ₹{r.plans.care.maxBillAmount.toLocaleString('en-IN')} bill
                        </div>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-sec)' }}>—</span>
                    )}
                  </td>
                  <td className="chf-tabular">
                    {r.plans.basic.discountPercent > 0 ? (
                      <div>
                        <span className="chf-badge chf-badge-neutral">{r.plans.basic.discountPercent}% off</span>
                        <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 4 }}>
                          Up to ₹{r.plans.basic.maxBillAmount.toLocaleString('en-IN')} bill
                        </div>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>Not eligible</span>
                    )}
                  </td>
                  <td>
                    <span className={`chf-badge ${r.enabled ? 'chf-badge-success' : 'chf-badge-neutral'}`}>
                      {r.enabled ? 'Active' : 'Paused'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="chf-btn chf-btn-secondary"
                        style={{ height: 32, padding: '0 10px', fontSize: 12 }}
                        onClick={() => openEditModal(r)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="chf-btn chf-btn-secondary"
                        style={{ height: 32, padding: '0 10px', fontSize: 12 }}
                        onClick={() => {
                          toggleDiscountRuleFromFounder(r.id)
                          onAudit(
                            `${r.enabled ? 'Paused' : 'Activated'} partner discount`,
                            r.targetName,
                            'Founder discount toggle'
                          )
                          onToast(`${r.targetName} discount ${r.enabled ? 'paused' : 'activated'}`)
                        }}
                      >
                        {r.enabled ? 'Pause' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        className="chf-btn chf-btn-danger"
                        style={{ height: 32, padding: '0 10px', fontSize: 12 }}
                        onClick={() => setConfirmDelete(r)}
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Discount Modal */}
      {showModal && (
        <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="chf-modal chf-modal-lg">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <div className="chf-label-upper">Founder discount control</div>
                <h3 className="chf-section-title">
                  {editingRule ? `Edit ${editingRule.targetName}` : `Set ${targetType} bill discount`}
                </h3>
              </div>
              <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 34, padding: '0 12px' }} onClick={() => setShowModal(false)}>
                Close
              </button>
            </div>

            <form onSubmit={handleSave} className="chf-stack" style={{ gap: 16 }}>
              <div className="chf-grid-2" style={{ gap: 14 }}>
                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Target type</label>
                  <select
                    className="chf-select"
                    disabled={!!editingRule}
                    value={targetType}
                    onChange={(e) => {
                      const nextType = e.target.value as 'hospital' | 'doctor'
                      setTargetType(nextType)
                      setTargetId(nextType === 'hospital' ? hospitals[0]?.id ?? '' : doctors[0]?.id ?? '')
                    }}
                  >
                    <option value="hospital">Hospital</option>
                    <option value="doctor">Doctor</option>
                  </select>
                </div>

                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>
                    Select {targetType}
                  </label>
                  <select
                    className="chf-select"
                    disabled={!!editingRule}
                    value={targetId}
                    onChange={(e) => setTargetId(e.target.value)}
                  >
                    {(targetType === 'hospital' ? hospitals : doctors).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="chf-surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ fontWeight: 700, color: 'var(--navy)' }}>Plan-prioritized discount &amp; max bill limits</div>
                  {!priorityOrderValid && (
                    <span className="chf-badge chf-badge-amber">
                      Tip: Keep Family Care % ≥ Care % ≥ Basic % for clear plan priority
                    </span>
                  )}
                </div>

                {/* Tier 1: Family Care */}
                <div className="chf-grid-3" style={{ gap: 12, alignItems: 'center', background: '#FFFFFF', padding: 12, borderRadius: 10, border: '1px solid var(--ch-border)' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--navy)' }}>Priority #1 · Family Care</div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Highest plan benefit</div>
                  </div>
                  <div>
                    <label className="chf-label-upper">Discount (%)</label>
                    <input type="number" min={0} max={60} className="chf-input-compact" style={{ width: '100%', marginTop: 4 }} value={familyPct} onChange={(e) => setFamilyPct(Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="chf-label-upper">Up to bill (₹)</label>
                    <input type="number" min={0} step={100} className="chf-input-compact" style={{ width: '100%', marginTop: 4 }} value={familyCap} onChange={(e) => setFamilyCap(Number(e.target.value))} />
                  </div>
                </div>

                {/* Tier 2: Care */}
                <div className="chf-grid-3" style={{ gap: 12, alignItems: 'center', background: '#FFFFFF', padding: 12, borderRadius: 10, border: '1px solid var(--ch-border)' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--navy)' }}>Priority #2 · Care</div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Mid-tier plan benefit</div>
                  </div>
                  <div>
                    <label className="chf-label-upper">Discount (%)</label>
                    <input type="number" min={0} max={60} className="chf-input-compact" style={{ width: '100%', marginTop: 4 }} value={carePct} onChange={(e) => setCarePct(Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="chf-label-upper">Up to bill (₹)</label>
                    <input type="number" min={0} step={100} className="chf-input-compact" style={{ width: '100%', marginTop: 4 }} value={careCap} onChange={(e) => setCareCap(Number(e.target.value))} />
                  </div>
                </div>

                {/* Tier 3: Basic */}
                <div className="chf-grid-3" style={{ gap: 12, alignItems: 'center', background: '#FFFFFF', padding: 12, borderRadius: 10, border: '1px solid var(--ch-border)' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--navy)' }}>Priority #3 · Basic</div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Set 0% if excluded</div>
                  </div>
                  <div>
                    <label className="chf-label-upper">Discount (%)</label>
                    <input type="number" min={0} max={60} className="chf-input-compact" style={{ width: '100%', marginTop: 4 }} value={basicPct} onChange={(e) => setBasicPct(Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="chf-label-upper">Up to bill (₹)</label>
                    <input type="number" min={0} step={100} className="chf-input-compact" style={{ width: '100%', marginTop: 4 }} value={basicCap} onChange={(e) => setBasicCap(Number(e.target.value))} />
                  </div>
                </div>
              </div>

              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Counter / clinic note</label>
                <input
                  className="chf-input"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Valid on OP billing & diagnostics at hospital counter"
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--navy)' }} />
                <span>Show this discount live on the Patient Dashboard</span>
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="chf-btn chf-btn-primary">Save discount rule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <ConfirmModal
          title="Remove partner discount?"
          message={`Stop showing the bill discount badge for ${confirmDelete.targetName} on the Patient Dashboard?`}
          confirmLabel="Remove discount"
          danger
          onConfirm={() => {
            removeDiscountRuleFromFounder(confirmDelete.id)
            onAudit('Removed partner discount', confirmDelete.targetName, `Removed ${confirmDelete.id}`)
            onToast(`Removed discount for ${confirmDelete.targetName}`)
            setConfirmDelete(null)
          }}
          onClose={() => setConfirmDelete(null)}
        />
      )}
    </div>
  )
}
