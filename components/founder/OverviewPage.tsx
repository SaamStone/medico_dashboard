'use client'

import { useState, useMemo } from 'react'
import type { FounderPatient, Campaign, AuditLogEntry, FounderNavPage } from './founderTypes'
import { PageSearchBar } from './CommonUI'
import { Sparkline, LineChart, BarChart, DonutChart } from './Charts'

type DateRangePreset = 'Today' | '7 days' | '30 days' | '90 days' | 'Custom'

interface OverviewPageProps {
  patients: FounderPatient[]
  campaigns: Campaign[]
  auditLog: AuditLogEntry[]
  onNavigate: (page: FounderNavPage) => void
  onOpenNeedsAttentionPatients: () => void
  onOpenReviewQueue: () => void
  onOpenPatientDetail: (patientId: string) => void
}

const RANGE_MULTIPLIER: Record<DateRangePreset, number> = {
  Today: 0.14,
  '7 days': 0.42,
  '30 days': 1,
  '90 days': 2.6,
  Custom: 0.85,
}

export default function OverviewPage({
  patients,
  campaigns,
  auditLog,
  onOpenNeedsAttentionPatients,
  onOpenReviewQueue,
  onOpenPatientDetail,
}: OverviewPageProps) {
  const [search, setSearch] = useState('')
  const [range, setRange] = useState<DateRangePreset>('30 days')
  const [customStart, setCustomStart] = useState('2026-11-18')
  const [customEnd, setCustomEnd] = useState('2026-12-18')

  const mult = RANGE_MULTIPLIER[range]

  const totalPatients = patients.length
  const paidPatients = patients.filter((p) => p.plan !== 'Basic').length
  const basicCount = patients.filter((p) => p.plan === 'Basic').length
  const careCount = patients.filter((p) => p.plan === 'Care').length
  const familyCount = patients.filter((p) => p.plan === 'Family Care').length
  const totalRecords = patients.reduce((sum, p) => sum + p.recordsCount, 0)
  const totalStorageGB = Number(patients.reduce((sum, p) => sum + p.storageUsedGB, 0).toFixed(1))

  const activePatientsInPeriod = useMemo(() => {
    const windowDays = range === 'Today' ? 0 : range === '7 days' ? 7 : range === '30 days' ? 30 : 90
    return patients.filter((p) => p.status === 'Active' && p.lastActiveDaysAgo <= windowDays).length
  }, [patients, range])

  const newPatientsInPeriod = Math.max(1, Math.round(9 * mult))
  const recordsAddedInPeriod = Math.max(3, Math.round(totalRecords * 0.28 * mult))
  const liveCampaigns = campaigns.filter((c) => c.status === 'Live')
  const reviewQueueCount = campaigns.filter((c) => c.status === 'In review').length
  const baseAdRev = campaigns
    .filter((c) => c.status === 'Live' || c.status === 'Approved' || c.status === 'Ended')
    .reduce((sum, c) => sum + c.fee, 0)
  const adRevenueInPeriod = Math.round(baseAdRev * Math.min(mult, 1.8))

  const kpis = [
    { label: 'Total patients', value: totalPatients.toLocaleString('en-IN'), delta: '+14.2%', trend: [24, 27, 29, 31, 34, 37, totalPatients], stroke: '#0B2F3A' },
    { label: 'New patients', value: newPatientsInPeriod.toLocaleString('en-IN'), delta: '+8.5%', trend: [2, 3, 2, 4, 3, 5, newPatientsInPeriod], stroke: '#0B2F3A' },
    { label: 'Active patients', value: activePatientsInPeriod.toLocaleString('en-IN'), delta: '+6.1%', trend: [18, 20, 21, 22, 24, 26, activePatientsInPeriod], stroke: '#0B2F3A' },
    { label: 'Paid patients', value: paidPatients.toLocaleString('en-IN'), delta: '+11.4%', trend: [15, 16, 17, 19, 21, 23, paidPatients], stroke: '#B8955A' },
    { label: 'Records added', value: recordsAddedInPeriod.toLocaleString('en-IN'), delta: '+19.0%', trend: [18, 22, 25, 29, 34, 39, recordsAddedInPeriod], stroke: '#0B2F3A' },
    { label: 'Storage used (total)', value: `${totalStorageGB} GB`, delta: '+12.8%', trend: [140, 156, 168, 181, 194, 206, Math.round(totalStorageGB)], stroke: '#0B2F3A' },
    { label: 'Active ad campaigns', value: liveCampaigns.length.toLocaleString('en-IN'), delta: `${reviewQueueCount} in review`, trend: [3, 4, 4, 5, 5, 6, liveCampaigns.length], stroke: '#B8955A' },
    { label: 'Ad revenue', value: `₹${adRevenueInPeriod.toLocaleString('en-IN')}`, delta: '+16.4%', trend: [92000, 108000, 119000, 134000, 152000, 171000, adRevenueInPeriod], stroke: '#B8955A' },
  ]

  const growthLabels = range === 'Today'
    ? ['06 AM', '09 AM', '12 PM', '03 PM', '06 PM', 'Now']
    : range === '7 days'
    ? ['12 Dec', '13 Dec', '14 Dec', '15 Dec', '16 Dec', '17 Dec', '18 Dec']
    : ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

  const growthSeries = [
    {
      name: 'Total patients',
      color: '#0B2F3A',
      values: growthLabels.map((_, i) => Math.max(8, Math.round(totalPatients * (0.48 + (i / Math.max(growthLabels.length - 1, 1)) * 0.52)))),
    },
    {
      name: 'New patients',
      color: '#B8955A',
      values: growthLabels.map((_, i) => Math.max(1, Math.round((newPatientsInPeriod / growthLabels.length) * (0.7 + (i % 3) * 0.35)))),
    },
  ]

  const activityLabels = ['12 Dec', '13 Dec', '14 Dec', '15 Dec', '16 Dec', '17 Dec', '18 Dec']
  const activityValues = [14, 19, 16, 24, 21, 28, Math.max(12, Math.round(25 * Math.min(mult, 1.4)))]

  const conversionPct = Math.round((paidPatients / Math.max(totalPatients, 1)) * 100)

  const featureUsage = [
    { name: 'Records', count: Math.round(36 * Math.min(mult, 1.15)) },
    { name: 'AI', count: Math.round(22 * Math.min(mult, 1.15)) },
    { name: 'Doctors', count: Math.round(29 * Math.min(mult, 1.15)) },
    { name: 'History', count: Math.round(24 * Math.min(mult, 1.15)) },
    { name: 'Family', count: Math.round(14 * Math.min(mult, 1.15)) },
    { name: 'Sharing', count: Math.round(18 * Math.min(mult, 1.15)) },
  ]

  const nearLimitCount = patients.filter((p) => p.storageUsedGB / p.storageLimitGB >= 0.85).length
  const failedUploadsCount = patients.reduce((sum, p) => sum + (p.diagnostics.uploadErrors > 0 ? 1 : 0), 0)

  const attentionItems = [
    { id: 'att-1', text: `${nearLimitCount} patients near storage limit`, actionLabel: 'View patients', onClick: onOpenNeedsAttentionPatients },
    { id: 'att-2', text: `${reviewQueueCount} ad campaigns waiting for review`, actionLabel: 'Open review queue', onClick: onOpenReviewQueue },
    { id: 'att-3', text: `${failedUploadsCount} failed uploads today`, actionLabel: 'Inspect accounts', onClick: onOpenNeedsAttentionPatients },
  ]

  const recentEvents = [
    { id: 'evt-1', time: 'Today, 11:18 AM', patientId: 'CHK 4821 7390', text: 'CHK 4821 7390 upgraded to Family Care' },
    { id: 'evt-2', time: 'Today, 10:42 AM', patientId: 'CHK 3910 5542', text: 'CHK 3910 5542 reached 92% of Care storage' },
    { id: 'evt-3', time: 'Today, 09:50 AM', patientId: 'CHK 2048 9173', text: 'CHK 2048 9173 reported upload retry' },
    { id: 'evt-4', time: 'Yesterday, 06:20 PM', patientId: 'CHK 8451 2290', text: 'CHK 8451 2290 upgraded to Care' },
    { id: 'evt-5', time: 'Yesterday, 03:15 PM', patientId: 'CHK 7094 5521', text: 'CHK 7094 5521 linked family member CHK 7094 5522' },
    ...auditLog.slice(0, 2).map((a, idx) => ({
      id: `aud-ov-${idx}`,
      time: a.time,
      patientId: a.target.startsWith('CHK') ? a.target : '',
      text: `${a.target} — ${a.action}`,
    })),
  ]

  const q = search.trim().toLowerCase()
  const visibleAttention = q ? attentionItems.filter((i) => i.text.toLowerCase().includes(q)) : attentionItems
  const visibleEvents = q ? recentEvents.filter((e) => `${e.text} ${e.time}`.toLowerCase().includes(q)) : recentEvents
  const visibleFeatures = q ? featureUsage.filter((f) => f.name.toLowerCase().includes(q)) : featureUsage

  return (
    <div>
      {/* Header + Date Range Selector */}
      <div className="chf-page-header">
        <div>
          <h1 className="chf-page-title">Overview</h1>
          <p style={{ color: 'var(--text-sec)', marginTop: 6 }}>
            Aggregate platform metrics and account status. Medical record contents are never shown.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {(['Today', '7 days', '30 days', '90 days', 'Custom'] as DateRangePreset[]).map((preset) => {
            const active = range === preset
            return (
              <button
                key={preset}
                type="button"
                className={`chf-btn ${active ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                style={{ height: 40, padding: '0 16px' }}
                onClick={() => setRange(preset)}
              >
                {preset}
              </button>
            )
          })}
        </div>
      </div>

      {range === 'Custom' && (
        <div className="chf-card" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <span className="chf-label-upper">Custom range</span>
          <input type="date" className="chf-input-compact" value={customStart} onChange={(e) => setCustomStart(e.target.value)} aria-label="Start date" />
          <span style={{ color: 'var(--text-sec)' }}>to</span>
          <input type="date" className="chf-input-compact" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} aria-label="End date" />
        </div>
      )}

      {/* Overview Page-Scoped Search Bar */}
      <PageSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search overview metrics, attention items or recent events…"
        scopeLabel="Searching in: Overview"
      />

      <div className="chf-stack">
        {/* 8 KPI Cards */}
        <div className="chf-grid-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="chf-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="chf-label-upper">{kpi.label}</div>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div className="chf-tabular" style={{ fontSize: 28, fontWeight: 700, color: 'var(--navy)', lineHeight: 1.1 }}>
                    {kpi.value}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ch-success)', fontWeight: 600, marginTop: 6 }}>
                    {kpi.delta} <span style={{ color: 'var(--text-sec)', fontWeight: 400 }}>vs prev.</span>
                  </div>
                </div>
                <Sparkline values={kpi.trend} stroke={kpi.stroke} />
              </div>
            </div>
          ))}
        </div>

        {/* Patient growth + Activity charts */}
        <div className="chf-grid-2">
          <div className="chf-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
              <h2 className="chf-section-title">Patient growth</h2>
              <span className="chf-label-upper">{range}</span>
            </div>
            <LineChart labels={growthLabels} series={growthSeries} />
          </div>

          <div className="chf-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
              <h2 className="chf-section-title">Activity</h2>
              <span className="chf-label-upper">Records added per day (counts only)</span>
            </div>
            <BarChart labels={activityLabels} values={activityValues} color="#0B2F3A" unit="records" />
          </div>
        </div>

        {/* Plans + Retention + Signup funnel + Feature usage */}
        <div className="chf-grid-2">
          {/* Plans */}
          <div className="chf-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 className="chf-section-title">Plans</h2>
              <span className="chf-badge chf-badge-gold">Free to paid: {conversionPct}%</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
              <DonutChart
                segments={[
                  { label: 'Basic', value: basicCount, color: '#5B6B73' },
                  { label: 'Care', value: careCount, color: '#0B2F3A' },
                  { label: 'Family Care', value: familyCount, color: '#B8955A' },
                ]}
                centerValue={`${paidPatients}`}
                centerLabel="Paid accounts"
              />
              <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'Basic', count: basicCount, color: '#5B6B73' },
                  { label: 'Care', count: careCount, color: '#0B2F3A' },
                  { label: 'Family Care', count: familyCount, color: '#B8955A' },
                ].map((row) => {
                  const pct = Math.round((row.count / Math.max(totalPatients, 1)) * 100)
                  return (
                    <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: row.color }} />
                        <span style={{ fontWeight: 500 }}>{row.label}</span>
                      </div>
                      <div className="chf-tabular" style={{ fontWeight: 600, color: 'var(--navy)' }}>
                        {row.count} <span style={{ color: 'var(--text-sec)', fontWeight: 400 }}>({pct}%)</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Retention */}
          <div className="chf-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <h2 className="chf-section-title" style={{ marginBottom: 16 }}>Retention</h2>
            <div className="chf-grid-2">
              <div className="chf-surface" style={{ padding: 20 }}>
                <div className="chf-label-upper" style={{ marginBottom: 8 }}>Active after 7 days</div>
                <div className="chf-tabular" style={{ fontSize: 32, fontWeight: 700, color: 'var(--navy)' }}>78%</div>
                <div style={{ fontSize: 13, color: 'var(--ch-success)', marginTop: 4 }}>+3.2% vs previous cohort</div>
              </div>
              <div className="chf-surface" style={{ padding: 20 }}>
                <div className="chf-label-upper" style={{ marginBottom: 8 }}>Active after 30 days</div>
                <div className="chf-tabular" style={{ fontSize: 32, fontWeight: 700, color: 'var(--navy)' }}>64%</div>
                <div style={{ fontSize: 13, color: 'var(--ch-success)', marginTop: 4 }}>+2.1% vs previous cohort</div>
              </div>
            </div>
          </div>
        </div>

        <div className="chf-grid-2">
          {/* Signup funnel */}
          <div className="chf-card">
            <h2 className="chf-section-title" style={{ marginBottom: 18 }}>Signup funnel</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { stage: 'Signed up', count: 40, drop: '—' },
                { stage: 'Completed profile', count: 36, drop: '-10% drop-off' },
                { stage: 'Added first record', count: 32, drop: '-11% drop-off' },
                { stage: 'Confirmed first record', count: 29, drop: '-9% drop-off' },
              ].map((step) => (
                <div key={step.stage}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontWeight: 500 }}>{step.stage}</span>
                    <span className="chf-tabular" style={{ color: 'var(--navy)', fontWeight: 600 }}>
                      {step.count} <span style={{ color: 'var(--text-sec)', fontWeight: 400, marginLeft: 8 }}>{step.drop}</span>
                    </span>
                  </div>
                  <div style={{ height: 8, background: 'var(--bg-surface)', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(step.count / 40) * 100}%`, background: 'var(--navy)', borderRadius: 999 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Feature usage */}
          <div className="chf-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18 }}>
              <h2 className="chf-section-title">Feature usage</h2>
              <span className="chf-label-upper">Patients in period (counts only)</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {visibleFeatures.map((f) => (
                <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 80, fontWeight: 500 }}>{f.name}</span>
                  <div style={{ flex: 1, height: 8, background: 'var(--bg-surface)', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, (f.count / Math.max(totalPatients, 1)) * 100)}%`, background: 'var(--gold)', borderRadius: 999 }} />
                  </div>
                  <span className="chf-tabular" style={{ width: 44, textAlign: 'right', fontWeight: 600, color: 'var(--navy)' }}>
                    {f.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Needs attention + Recent activity */}
        <div className="chf-grid-2">
          <div className="chf-card">
            <h2 className="chf-section-title" style={{ marginBottom: 16 }}>Needs attention</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {visibleAttention.map((item) => (
                <div
                  key={item.id}
                  className="chf-surface"
                  style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ch-amber)', flexShrink: 0 }} />
                    <span style={{ fontWeight: 500 }}>{item.text}</span>
                  </div>
                  <button type="button" className="chf-btn chf-btn-ghost" style={{ height: 34 }} onClick={item.onClick}>
                    {item.actionLabel} →
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="chf-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
              <h2 className="chf-section-title">Recent activity</h2>
              <span className="chf-label-upper">IDs &amp; aggregate events only</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {visibleEvents.map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    padding: '12px 0',
                    borderBottom: '1px solid var(--ch-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500 }}>{ev.text}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>{ev.time}</div>
                  </div>
                  {ev.patientId && (
                    <button
                      type="button"
                      className="chf-btn chf-btn-ghost"
                      style={{ height: 32, fontSize: 13 }}
                      onClick={() => onOpenPatientDetail(ev.patientId)}
                    >
                      Inspect
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
