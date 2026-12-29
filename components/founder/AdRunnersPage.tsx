'use client'

import { useState, useMemo, useEffect } from 'react'
import type {
  Advertiser,
  Campaign,
  CampaignStatus,
  CampaignPlacement,
  FounderPatient,
  PaymentRecord,
  DisplayToggleState,
} from './founderTypes'
import { PageSearchBar, EmptyState, badgeClassForStatus } from './CommonUI'
import { exportCsv } from './founderData'
import { LineChart, BarChart } from './Charts'
import PaymentsPanel from './PaymentsPanel'
import {
  BannerLivePreview,
  AdvertiserFormModal,
  CampaignWizardModal,
  AdvertiserDetailView,
  CampaignDetailView,
  BannerScheduleView,
  PatientDisplayMonitor,
} from './AdModalsAndPreviews'

export type AdRunnerTab = 'Advertisers' | 'Campaigns' | 'Review queue' | 'Performance' | 'Payments'

interface AdRunnersPageProps {
  advertisers: Advertiser[]
  campaigns: Campaign[]
  patients: FounderPatient[]
  payments: PaymentRecord[]
  displayToggles: DisplayToggleState
  adRulesText: string
  reviewChecklistItems: string[]
  slotsPerPlacement: number
  rotationSeconds: number
  initialTab?: AdRunnerTab
  onClearInitialTab?: () => void
  onSaveAdvertiser: (
    data: Omit<Advertiser, 'id' | 'joinedDate' | 'totalSpend' | 'spendHistory' | 'invoices'> & { id?: string }
  ) => void
  onSuspendAdvertiser: (id: string) => void
  onRemoveAdvertiser: (id: string) => void
  onSaveCampaign: (
    data: Omit<Campaign, 'id' | 'impressions' | 'clicks' | 'timeline' | 'dailySeries'> & { id?: string },
    submitMode: 'Draft' | 'In review'
  ) => void
  onPauseResumeCampaign: (id: string) => void
  onEndCampaign: (id: string) => void
  onDeleteCampaign: (id: string) => void
  onReviewDecision: (campaignId: string, decision: 'Approved' | 'Rejected', reason: string) => void
  onExportPerformanceLog: () => void
  onTogglePlacementDisplay: (placement: 'records' | 'doctors') => void
  onAssignSlide: (slotNum: number, placement: 'Records banner' | 'Doctors banner', campaignId: string) => void
  onRemoveFromSlot: (campaignId: string) => void
  onSetSlideDuration: (campaignId: string, days: number) => void
  onAddPayment: (record: Omit<PaymentRecord, 'id' | 'date'>) => void
  onMarkPaymentPaid: (paymentId: string) => void
  onExportPaymentsLog: () => void
}

export default function AdRunnersPage({
  advertisers,
  campaigns,
  patients,
  payments,
  displayToggles,
  adRulesText,
  reviewChecklistItems,
  slotsPerPlacement,
  rotationSeconds,
  initialTab,
  onClearInitialTab,
  onSaveAdvertiser,
  onSuspendAdvertiser,
  onRemoveAdvertiser,
  onSaveCampaign,
  onPauseResumeCampaign,
  onEndCampaign,
  onDeleteCampaign,
  onReviewDecision,
  onExportPerformanceLog,
  onTogglePlacementDisplay,
  onAssignSlide,
  onRemoveFromSlot,
  onSetSlideDuration,
  onAddPayment,
  onMarkPaymentPaid,
  onExportPaymentsLog,
}: AdRunnersPageProps) {
  const [activeTab, setActiveTab] = useState<AdRunnerTab>(initialTab ?? 'Advertisers')
  const [search, setSearch] = useState('')

  const [selectedAdvId, setSelectedAdvId] = useState<string | null>(null)
  const [showAdvModal, setShowAdvModal] = useState(false)
  const [editingAdv, setEditingAdv] = useState<Advertiser | undefined>(undefined)

  const [campaignsSubView, setCampaignsSubView] = useState<'table' | 'schedule' | 'display'>('table')
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null)
  const [showCampaignModal, setShowCampaignModal] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<Campaign | undefined>(undefined)
  const [wizardDefaultSlot, setWizardDefaultSlot] = useState<number | undefined>(undefined)
  const [wizardDefaultPlacement, setWizardDefaultPlacement] = useState<CampaignPlacement | undefined>(undefined)

  // Campaign filters
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [placementFilter, setPlacementFilter] = useState<string>('All')
  const [advFilter, setAdvFilter] = useState<string>('All')
  const [dateFilter, setDateFilter] = useState<string>('All')

  // Review queue panel state
  const [reviewingId, setReviewingId] = useState<string | null>(null)
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({})
  const [rejectReason, setRejectReason] = useState('')

  // Performance range
  const [perfRange, setPerfRange] = useState<'7 days' | '30 days' | '90 days'>('30 days')

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab)
      setSelectedAdvId(null)
      setSelectedCampaignId(null)
      onClearInitialTab?.()
    }
  }, [initialTab, onClearInitialTab])

  const filteredAdvertisers = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return advertisers
    return advertisers.filter(
      (a) =>
        a.id.toLowerCase().includes(q) ||
        a.businessName.toLowerCase().includes(q) ||
        a.contactPerson.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q)
    )
  }, [advertisers, search])

  const filteredCampaigns = useMemo(() => {
    const q = search.trim().toLowerCase()
    return campaigns.filter((c) => {
      if (q && !(`${c.id} ${c.name} ${c.advertiserName}`.toLowerCase().includes(q))) return false
      if (statusFilter !== 'All' && c.status !== statusFilter) return false
      if (placementFilter !== 'All' && c.placement !== placementFilter) return false
      if (advFilter !== 'All' && c.advertiserId !== advFilter) return false
      if (dateFilter === 'Dec 2026' && !c.startDate.includes('Dec 2026')) return false
      if (dateFilter === 'Jan 2027' && !c.startDate.includes('Jan 2027')) return false
      return true
    })
  }, [campaigns, search, statusFilter, placementFilter, advFilter, dateFilter])

  const reviewQueue = useMemo(() => {
    const q = search.trim().toLowerCase()
    return campaigns.filter(
      (c) =>
        c.status === 'In review' &&
        (!q || `${c.id} ${c.name} ${c.advertiserName}`.toLowerCase().includes(q))
    )
  }, [campaigns, search])

  const selectedAdv = selectedAdvId ? advertisers.find((a) => a.id === selectedAdvId) ?? null : null
  const selectedCampaign = selectedCampaignId ? campaigns.find((c) => c.id === selectedCampaignId) ?? null : null
  const reviewingCampaign = reviewingId ? campaigns.find((c) => c.id === reviewingId) ?? null : null

  const openReviewPanel = (c: Campaign) => {
    setReviewingId(c.id)
    setRejectReason('')
    const init: Record<string, boolean> = {}
    reviewChecklistItems.forEach((item) => {
      init[item] = true
    })
    setCheckedItems(init)
  }

  const allChecklistPassed = reviewChecklistItems.every((item) => checkedItems[item])

  if (selectedAdv) {
    return (
      <>
        <AdvertiserDetailView
          advertiser={selectedAdv}
          campaigns={campaigns}
          onBack={() => setSelectedAdvId(null)}
          onEdit={() => {
            setEditingAdv(selectedAdv)
            setShowAdvModal(true)
          }}
          onSuspend={() => onSuspendAdvertiser(selectedAdv.id)}
          onRemove={() => {
            onRemoveAdvertiser(selectedAdv.id)
            setSelectedAdvId(null)
          }}
          onOpenCampaign={(cid) => {
            setSelectedAdvId(null)
            setActiveTab('Campaigns')
            setSelectedCampaignId(cid)
          }}
        />
        {showAdvModal && (
          <AdvertiserFormModal
            initial={editingAdv}
            onSave={onSaveAdvertiser}
            onClose={() => { setShowAdvModal(false); setEditingAdv(undefined) }}
          />
        )}
      </>
    )
  }

  if (selectedCampaign) {
    return (
      <>
        <CampaignDetailView
          campaign={selectedCampaign}
          onBack={() => setSelectedCampaignId(null)}
          onEdit={() => {
            setEditingCampaign(selectedCampaign)
            setShowCampaignModal(true)
          }}
          onPauseResume={() => onPauseResumeCampaign(selectedCampaign.id)}
          onEnd={() => onEndCampaign(selectedCampaign.id)}
          onDelete={() => {
            onDeleteCampaign(selectedCampaign.id)
            setSelectedCampaignId(null)
          }}
        />
        {showCampaignModal && (
          <CampaignWizardModal
            advertisers={advertisers}
            initial={editingCampaign}
            onSave={onSaveCampaign}
            onClose={() => { setShowCampaignModal(false); setEditingCampaign(undefined) }}
          />
        )}
      </>
    )
  }

  // Performance aggregates (aggregate only — zero individual patient data)
  const perfMult = perfRange === '7 days' ? 0.35 : perfRange === '30 days' ? 1 : 2.5
  const totalImpressions = Math.round(campaigns.reduce((s, c) => s + c.impressions, 0) * perfMult)
  const totalClicks = Math.round(campaigns.reduce((s, c) => s + c.clicks, 0) * perfMult)
  const avgCtr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00'
  const activeCount = campaigns.filter((c) => c.status === 'Live').length
  const totalRevenue = Math.round(
    campaigns.filter((c) => c.status === 'Live' || c.status === 'Ended' || c.status === 'Approved').reduce((s, c) => s + c.fee, 0) *
      (perfRange === '7 days' ? 0.4 : perfRange === '30 days' ? 1 : 2.4)
  )

  const handleExportPerf = () => {
    const headers = ['Campaign ID', 'Name', 'Advertiser', 'Placement', 'Status', 'Impressions', 'Clicks', 'Click rate', 'Fee (INR)']
    const rows = campaigns.map((c) => [
      c.id,
      c.name,
      c.advertiserName,
      c.placement,
      c.status,
      c.impressions,
      c.clicks,
      c.impressions > 0 ? `${((c.clicks / c.impressions) * 100).toFixed(2)}%` : '0.00%',
      c.fee,
    ])
    exportCsv('chraka-ad-performance-aggregate.csv', headers, rows)
    onExportPerformanceLog()
  }

  return (
    <div>
      {/* Header */}
      <div className="chf-page-header">
        <div>
          <h1 className="chf-page-title">Ad runners</h1>
          <p style={{ color: 'var(--text-sec)', marginTop: 6 }}>
            Manage advertisers, review campaigns, and control rotating banners in the patient dashboard.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="chf-btn chf-btn-secondary"
            onClick={() => {
              setActiveTab('Campaigns')
              setCampaignsSubView('display')
            }}
          >
            Live patient display
          </button>
          <button
            type="button"
            className="chf-btn chf-btn-secondary"
            onClick={() => {
              setEditingAdv(undefined)
              setShowAdvModal(true)
            }}
          >
            + Add advertiser
          </button>
          <button
            type="button"
            className="chf-btn chf-btn-primary"
            onClick={() => {
              setEditingCampaign(undefined)
              setShowCampaignModal(true)
            }}
          >
            + New campaign
          </button>
        </div>
      </div>

      {/* Policy Card */}
      <div className="chf-notice" style={{ marginBottom: 24 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        <span>{adRulesText}</span>
      </div>

      {/* Tabs */}
      <div className="chf-tabs">
        {(['Advertisers', 'Campaigns', 'Review queue', 'Performance', 'Payments'] as AdRunnerTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            className={`chf-tab${activeTab === tab ? ' active' : ''}`}
            onClick={() => {
              setActiveTab(tab)
              setSearch('')
            }}
          >
            {tab}
            {tab === 'Review queue' && reviewQueue.length > 0 && (
              <span className="chf-badge chf-badge-amber" style={{ marginLeft: 8 }}>
                {reviewQueue.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── TAB 1: ADVERTISERS ────────────────────────────────────────── */}
      {activeTab === 'Advertisers' && (
        <div>
          <PageSearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search advertisers by name, ID or contact"
            scopeLabel="Searching in: Ad runners"
          />

          {filteredAdvertisers.length === 0 ? (
            <EmptyState title="No advertisers match your search." actionLabel="Clear search" onAction={() => setSearch('')} />
          ) : (
            <div className="chf-table-wrap">
              <table className="chf-table">
                <thead>
                  <tr>
                    <th>Advertiser ID</th>
                    <th>Business name</th>
                    <th>Type</th>
                    <th>Contact person</th>
                    <th>Phone &amp; email</th>
                    <th>City</th>
                    <th>Status</th>
                    <th>Active campaigns</th>
                    <th>Total spend</th>
                    <th>Joined date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdvertisers.map((adv) => {
                    const activeCountAdv = campaigns.filter((c) => c.advertiserId === adv.id && c.status === 'Live').length
                    return (
                      <tr key={adv.id} className="clickable" onClick={() => setSelectedAdvId(adv.id)}>
                        <td className="chf-mono" style={{ fontWeight: 600, color: 'var(--navy)', whiteSpace: 'nowrap' }}>{adv.id}</td>
                        <td style={{ fontWeight: 600 }}>{adv.businessName}</td>
                        <td><span className="chf-chip" style={{ fontSize: 12 }}>{adv.type}</span></td>
                        <td>{adv.contactPerson}</td>
                        <td>
                          <div>{adv.phone}</div>
                          <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{adv.email}</div>
                        </td>
                        <td>{adv.city}</td>
                        <td><span className={badgeClassForStatus(adv.status)}>{adv.status}</span></td>
                        <td className="chf-tabular" style={{ fontWeight: 600 }}>{activeCountAdv}</td>
                        <td className="chf-tabular" style={{ fontWeight: 600 }}>₹{adv.totalSpend.toLocaleString('en-IN')}</td>
                        <td style={{ color: 'var(--text-sec)', whiteSpace: 'nowrap' }}>{adv.joinedDate}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: CAMPAIGNS (+ Banner schedule toggle) ───────────────── */}
      {activeTab === 'Campaigns' && (
        <div>
          <PageSearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search campaigns by name or ID"
            scopeLabel="Searching in: Ad runners"
          />

          <div className="chf-card" style={{ padding: 18, marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <select className="chf-select-compact" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter campaigns by status">
                <option value="All">Status: All</option>
                {(['Draft', 'In review', 'Approved', 'Live', 'Paused', 'Ended', 'Rejected'] as CampaignStatus[]).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>

              <select className="chf-select-compact" value={placementFilter} onChange={(e) => setPlacementFilter(e.target.value)} aria-label="Filter campaigns by placement">
                <option value="All">Placement: All</option>
                {(['Records banner', 'Doctors banner', 'Both'] as CampaignPlacement[]).map((pl) => (
                  <option key={pl} value={pl}>{pl}</option>
                ))}
              </select>

              <select className="chf-select-compact" value={advFilter} onChange={(e) => setAdvFilter(e.target.value)} aria-label="Filter campaigns by advertiser">
                <option value="All">Advertiser: All</option>
                {advertisers.map((a) => (
                  <option key={a.id} value={a.id}>{a.businessName}</option>
                ))}
              </select>

              <select className="chf-select-compact" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} aria-label="Filter campaigns by date range">
                <option value="All">Dates: All</option>
                <option value="Dec 2026">Starts Dec 2026</option>
                <option value="Jan 2027">Starts Jan 2027</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`chf-btn ${campaignsSubView === 'table' ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                style={{ height: 38, padding: '0 16px' }}
                onClick={() => setCampaignsSubView('table')}
              >
                Campaigns list
              </button>
              <button
                type="button"
                className={`chf-btn ${campaignsSubView === 'schedule' ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                style={{ height: 38, padding: '0 16px' }}
                onClick={() => setCampaignsSubView('schedule')}
              >
                Banner schedule
              </button>
              <button
                type="button"
                className={`chf-btn ${campaignsSubView === 'display' ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                style={{ height: 38, padding: '0 16px' }}
                onClick={() => setCampaignsSubView('display')}
              >
                Patient display
              </button>
            </div>
          </div>

          {campaignsSubView === 'display' ? (
            <PatientDisplayMonitor
              campaigns={campaigns}
              displayToggles={displayToggles}
              rotationSeconds={rotationSeconds}
              slotsMax={slotsPerPlacement}
              onOpenCampaign={(cid) => setSelectedCampaignId(cid)}
              onTogglePlacementDisplay={onTogglePlacementDisplay}
              onAssignSlide={onAssignSlide}
              onRemoveFromSlot={onRemoveFromSlot}
              onSetSlideDuration={onSetSlideDuration}
              onToggleSlideLive={onPauseResumeCampaign}
              onCreateForSlot={(slotNum, pl) => {
                setEditingCampaign(undefined)
                setWizardDefaultSlot(slotNum)
                setWizardDefaultPlacement(pl)
                setShowCampaignModal(true)
              }}
            />
          ) : campaignsSubView === 'schedule' ? (
            <BannerScheduleView
              campaigns={campaigns}
              slotsMax={slotsPerPlacement}
              onOpenCampaign={(cid) => setSelectedCampaignId(cid)}
            />
          ) : filteredCampaigns.length === 0 ? (
            <EmptyState title="No campaigns match your filters." />
          ) : (
            <div className="chf-table-wrap">
              <table className="chf-table">
                <thead>
                  <tr>
                    <th>Campaign ID</th>
                    <th>Name</th>
                    <th>Advertiser</th>
                    <th>Placement</th>
                    <th>Dates</th>
                    <th>Status</th>
                    <th>Impressions</th>
                    <th>Clicks</th>
                    <th>Click rate</th>
                    <th>Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCampaigns.map((c) => {
                    const ctr = c.impressions > 0 ? `${((c.clicks / c.impressions) * 100).toFixed(2)}%` : '—'
                    return (
                      <tr key={c.id} className="clickable" onClick={() => setSelectedCampaignId(c.id)}>
                        <td className="chf-mono" style={{ fontWeight: 600, color: 'var(--navy)', whiteSpace: 'nowrap' }}>{c.id}</td>
                        <td style={{ fontWeight: 600 }}>{c.name}</td>
                        <td>{c.advertiserName}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{c.placement} (#{c.slidePosition})</td>
                        <td style={{ color: 'var(--text-sec)', whiteSpace: 'nowrap' }}>{c.startDate} – {c.endDate}</td>
                        <td><span className={badgeClassForStatus(c.status)}>{c.status}</span></td>
                        <td className="chf-tabular">{c.impressions.toLocaleString('en-IN')}</td>
                        <td className="chf-tabular">{c.clicks.toLocaleString('en-IN')}</td>
                        <td className="chf-tabular">{ctr}</td>
                        <td className="chf-tabular" style={{ fontWeight: 600 }}>₹{c.fee.toLocaleString('en-IN')}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: REVIEW QUEUE ───────────────────────────────────────── */}
      {activeTab === 'Review queue' && (
        <div>
          <PageSearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search campaigns waiting for founder approval"
            scopeLabel="Searching in: Ad runners"
          />

          {reviewQueue.length === 0 ? (
            <EmptyState
              title="No campaigns waiting for review."
              subtitle="All submitted ad creatives have been reviewed."
            />
          ) : (
            <div className="chf-table-wrap">
              <table className="chf-table">
                <thead>
                  <tr>
                    <th>Campaign ID</th>
                    <th>Campaign</th>
                    <th>Advertiser</th>
                    <th>Placement</th>
                    <th>Start date</th>
                    <th>Fee</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reviewQueue.map((c) => (
                    <tr key={c.id} className="clickable" onClick={() => openReviewPanel(c)}>
                      <td className="chf-mono" style={{ fontWeight: 600, color: 'var(--navy)' }}>{c.id}</td>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td>{c.advertiserName}</td>
                      <td>{c.placement} · Slide #{c.slidePosition}</td>
                      <td>{c.startDate}</td>
                      <td className="chf-tabular">₹{c.fee.toLocaleString('en-IN')}</td>
                      <td>
                        <button
                          type="button"
                          className="chf-btn chf-btn-primary"
                          style={{ height: 34, padding: '0 14px' }}
                          onClick={(e) => {
                            e.stopPropagation()
                            openReviewPanel(c)
                          }}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Review Drawer */}
          {reviewingCampaign && (
            <div className="chf-drawer-backdrop" onClick={(e) => e.target === e.currentTarget && setReviewingId(null)}>
              <div className="chf-drawer chf-stack" style={{ gap: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span className="chf-mono" style={{ fontWeight: 700, color: 'var(--gold)' }}>{reviewingCampaign.id}</span>
                    <h3 className="chf-section-title" style={{ marginTop: 4 }}>{reviewingCampaign.name}</h3>
                  </div>
                  <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 36, padding: '0 14px' }} onClick={() => setReviewingId(null)}>
                    Close
                  </button>
                </div>

                <BannerLivePreview
                  headline={reviewingCampaign.headline}
                  description={reviewingCampaign.description}
                  buttonLabel={reviewingCampaign.buttonLabel}
                  bgColor={reviewingCampaign.bgColor}
                  mediaType={reviewingCampaign.mediaType}
                  mediaUrl={reviewingCampaign.mediaUrl ?? reviewingCampaign.imageUrl}
                  htmlContent={reviewingCampaign.htmlContent}
                  objectFit={reviewingCampaign.objectFit}
                  showOverlayText={reviewingCampaign.showOverlayText}
                  destinationLink={reviewingCampaign.destinationLink}
                />

                <div className="chf-surface" style={{ padding: 16 }}>
                  <div className="chf-label-upper" style={{ marginBottom: 8 }}>Advertiser details</div>
                  <div style={{ fontWeight: 600 }}>{reviewingCampaign.advertiserName} ({reviewingCampaign.advertiserId})</div>
                  <div style={{ color: 'var(--text-sec)', marginTop: 4 }}>
                    {reviewingCampaign.placement} · Slide #{reviewingCampaign.slidePosition} · {reviewingCampaign.startDate} – {reviewingCampaign.endDate}
                  </div>
                </div>

                <div>
                  <div className="chf-label-upper" style={{ marginBottom: 10 }}>Policy checklist</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {reviewChecklistItems.map((item) => (
                      <label key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={!!checkedItems[item]}
                          onChange={(e) => setCheckedItems((prev) => ({ ...prev, [item]: e.target.checked }))}
                          style={{ width: 16, height: 16, accentColor: 'var(--navy)' }}
                        />
                        <span>{item}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>
                    Written reason (required if rejecting; shown to advertiser)
                  </label>
                  <textarea
                    className="chf-textarea"
                    placeholder="e.g. Unverified medical claim or broken destination URL…"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                  <button
                    type="button"
                    className="chf-btn chf-btn-danger"
                    style={{ flex: 1 }}
                    disabled={!rejectReason.trim()}
                    onClick={() => {
                      onReviewDecision(reviewingCampaign.id, 'Rejected', rejectReason.trim())
                      setReviewingId(null)
                    }}
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    className="chf-btn chf-btn-primary"
                    style={{ flex: 1 }}
                    disabled={!allChecklistPassed}
                    onClick={() => {
                      onReviewDecision(reviewingCampaign.id, 'Approved', 'Passed all founder policy checks')
                      setReviewingId(null)
                    }}
                  >
                    Approve
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 4: PERFORMANCE ────────────────────────────────────────── */}
      {activeTab === 'Performance' && (
        <div className="chf-stack">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {(['7 days', '30 days', '90 days'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`chf-btn ${perfRange === r ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                  style={{ height: 40, padding: '0 16px' }}
                  onClick={() => setPerfRange(r)}
                >
                  {r}
                </button>
              ))}
            </div>
            <button type="button" className="chf-btn chf-btn-secondary" onClick={handleExportPerf}>
              Export report
            </button>
          </div>

          <div className="chf-grid-4">
            {[
              { label: 'Total impressions', val: totalImpressions.toLocaleString('en-IN') },
              { label: 'Total clicks', val: totalClicks.toLocaleString('en-IN') },
              { label: 'Click rate', val: `${avgCtr}%` },
              { label: 'Active campaigns / Revenue', val: `${activeCount} · ₹${totalRevenue.toLocaleString('en-IN')}` },
            ].map((card) => (
              <div key={card.label} className="chf-card" style={{ padding: 20 }}>
                <div className="chf-label-upper" style={{ marginBottom: 8 }}>{card.label}</div>
                <div className="chf-tabular" style={{ fontSize: 26, fontWeight: 700, color: 'var(--navy)' }}>
                  {card.val}
                </div>
              </div>
            ))}
          </div>

          <div className="chf-grid-2">
            <div className="chf-card">
              <h3 className="chf-section-title" style={{ marginBottom: 14 }}>Impressions &amp; clicks over time</h3>
              <LineChart
                labels={['05 Dec', '08 Dec', '11 Dec', '14 Dec', '16 Dec', '18 Dec']}
                series={[
                  { name: 'Impressions', color: '#0B2F3A', values: [31200, 34800, 36900, 39400, 41200, 44900] },
                  { name: 'Clicks', color: '#B8955A', values: [1020, 1140, 1210, 1290, 1360, 1480] },
                ]}
              />
            </div>

            <div className="chf-card">
              <h3 className="chf-section-title" style={{ marginBottom: 14 }}>Revenue over time (₹)</h3>
              <BarChart
                labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
                values={[128000, 141000, 154000, 169000, 178000, totalRevenue]}
                color="#B8955A"
                unit="INR"
              />
            </div>
          </div>

          <div className="chf-grid-2">
            <div className="chf-card">
              <h3 className="chf-section-title" style={{ marginBottom: 14 }}>Performance by placement</h3>
              <BarChart
                labels={['Records banner', 'Doctors banner', 'Both slots']}
                values={[
                  campaigns.filter((c) => c.placement === 'Records banner').reduce((s, c) => s + c.impressions, 0),
                  campaigns.filter((c) => c.placement === 'Doctors banner').reduce((s, c) => s + c.impressions, 0),
                  campaigns.filter((c) => c.placement === 'Both').reduce((s, c) => s + c.impressions, 0),
                ]}
                color="#0B2F3A"
                height={180}
                unit="impr."
              />
            </div>

            <div className="chf-card">
              <h3 className="chf-section-title" style={{ marginBottom: 14 }}>Top campaigns (aggregate)</h3>
              {[...campaigns]
                .sort((a, b) => b.impressions - a.impressions)
                .slice(0, 5)
                .map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--ch-border)' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{c.advertiserName}</div>
                    </div>
                    <div className="chf-tabular" style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{c.impressions.toLocaleString('en-IN')} impr.</div>
                      <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{c.clicks.toLocaleString('en-IN')} clicks</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="chf-card">
            <h3 className="chf-section-title" style={{ marginBottom: 14 }}>Advertiser breakdown (aggregate only)</h3>
            <div className="chf-table-wrap">
              <table className="chf-table">
                <thead>
                  <tr>
                    <th>Advertiser ID</th>
                    <th>Business name</th>
                    <th>Campaigns</th>
                    <th>Total impressions</th>
                    <th>Total clicks</th>
                    <th>Spend</th>
                  </tr>
                </thead>
                <tbody>
                  {advertisers.map((adv) => {
                    const list = campaigns.filter((c) => c.advertiserId === adv.id)
                    const imp = list.reduce((s, c) => s + c.impressions, 0)
                    const clk = list.reduce((s, c) => s + c.clicks, 0)
                    return (
                      <tr key={adv.id}>
                        <td className="chf-mono">{adv.id}</td>
                        <td style={{ fontWeight: 600 }}>{adv.businessName}</td>
                        <td className="chf-tabular">{list.length}</td>
                        <td className="chf-tabular">{imp.toLocaleString('en-IN')}</td>
                        <td className="chf-tabular">{clk.toLocaleString('en-IN')}</td>
                        <td className="chf-tabular" style={{ fontWeight: 600 }}>₹{adv.totalSpend.toLocaleString('en-IN')}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 5: PAYMENTS (Patient + Doctor/Hospital Ad Promotions) ─────── */}
      {activeTab === 'Payments' && (
        <PaymentsPanel
          payments={payments}
          patients={patients}
          advertisers={advertisers}
          campaigns={campaigns}
          onAddPayment={onAddPayment}
          onMarkPaid={onMarkPaymentPaid}
          onExportPayments={() => {
            exportCsv(
              'chraka-payments-ledger.csv',
              ['Payment ID', 'Date', 'Source', 'Payer', 'ID', 'Reference', 'Description', 'Method', 'Amount (INR)', 'Status'],
              payments.map((p) => [p.id, p.date, p.source, p.payerName, p.payerId, p.referenceId, p.description, p.method, p.amount, p.status])
            )
            onExportPaymentsLog()
          }}
        />
      )}

      {showAdvModal && (
        <AdvertiserFormModal
          initial={editingAdv}
          onSave={onSaveAdvertiser}
          onClose={() => { setShowAdvModal(false); setEditingAdv(undefined) }}
        />
      )}

      {showCampaignModal && (
        <CampaignWizardModal
          advertisers={advertisers}
          initial={editingCampaign}
          defaultSlot={wizardDefaultSlot}
          defaultPlacement={wizardDefaultPlacement}
          slotsMax={slotsPerPlacement}
          onSave={onSaveCampaign}
          onClose={() => {
            setShowCampaignModal(false)
            setEditingCampaign(undefined)
            setWizardDefaultSlot(undefined)
            setWizardDefaultPlacement(undefined)
          }}
        />
      )}
    </div>
  )
}
