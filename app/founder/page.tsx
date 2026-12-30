'use client'

import './founder.css'
import { useState, useCallback, useEffect } from 'react'
import type {
  FounderNavPage,
  FounderPatient,
  PatientStatus,
  Advertiser,
  Campaign,
  AuditLogEntry,
  AuditActionType,
  FounderSettingsState,
  DisplayToggleState,
  PaymentRecord,
} from '@/components/founder/founderTypes'
import {
  INITIAL_PATIENTS,
  INITIAL_ADVERTISERS,
  INITIAL_CAMPAIGNS,
  INITIAL_AUDIT_LOG,
  INITIAL_SETTINGS,
  INITIAL_PAYMENTS,
  DEFAULT_DISPLAY_TOGGLES,
  formatFounderNow,
  formatDDMMMYYYY,
  addDaysToDDMMMYYYY,
  buildLiveSlidesForSlot,
  loadFounderCampaigns,
  saveFounderCampaigns,
  loadDisplayToggles,
  saveDisplayToggles,
  loadPaymentRecords,
  savePaymentRecords,
} from '@/components/founder/founderData'
import { saveAdSlides } from '@/components/dashboard/data'
import { saveOwnerOverrideFromFounder } from '@/components/dashboard/ownerAccountStore'
import FounderSidebar from '@/components/founder/FounderSidebar'
import OverviewPage from '@/components/founder/OverviewPage'
import PatientsPage from '@/components/founder/PatientsPage'
import AdRunnersPage from '@/components/founder/AdRunnersPage'
import type { AdRunnerTab } from '@/components/founder/AdRunnersPage'
import DiscountsPage from '@/components/founder/DiscountsPage'
import AuditLogPage from '@/components/founder/AuditLogPage'
import SettingsPage from '@/components/founder/SettingsPage'

interface ToastState {
  message: string
  undoLabel?: string
  onUndo?: () => void
}

export default function FounderDashboardPage() {
  const [activePage, setActivePage] = useState<FounderNavPage>('Overview')
  const [patients, setPatients] = useState<FounderPatient[]>(INITIAL_PATIENTS)
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null)
  const [patientsNearLimitInit, setPatientsNearLimitInit] = useState(false)

  const [advertisers, setAdvertisers] = useState<Advertiser[]>(INITIAL_ADVERTISERS)
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS)
  const [campaignsHydrated, setCampaignsHydrated] = useState(false)
  const [displayToggles, setDisplayToggles] = useState<DisplayToggleState>(DEFAULT_DISPLAY_TOGGLES)
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS)
  const [adTabInit, setAdTabInit] = useState<AdRunnerTab | undefined>(undefined)

  useEffect(() => {
    setCampaigns(loadFounderCampaigns())
    setDisplayToggles(loadDisplayToggles())
    setPayments(loadPaymentRecords())
    setCampaignsHydrated(true)

    const reloadPayments = () => setPayments(loadPaymentRecords())
    window.addEventListener('chraka:payments-updated', reloadPayments)
    window.addEventListener('storage', reloadPayments)
    let ch: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel('chraka_payments_sync')
      ch.onmessage = reloadPayments
    }
    return () => {
      window.removeEventListener('chraka:payments-updated', reloadPayments)
      window.removeEventListener('storage', reloadPayments)
      ch?.close()
    }
  }, [])

  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOG)
  const [settings, setSettings] = useState<FounderSettingsState>(INITIAL_SETTINGS)
  const [toast, setToast] = useState<ToastState | null>(null)

  const showToast = useCallback((message: string, onUndo?: () => void, undoLabel = 'Undo') => {
    setToast({ message, onUndo, undoLabel })
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(t)
  }, [toast])

  // Sync Live campaigns directly to the Patient Dashboard rotating banners & persist locally
  useEffect(() => {
    if (!campaignsHydrated) return
    saveFounderCampaigns(campaigns)
    saveDisplayToggles(displayToggles)
    const maxSlots = settings.adSettings.slotsPerPlacement
    saveAdSlides(
      'records',
      buildLiveSlidesForSlot(campaigns, 'records', displayToggles.recordsEnabled, maxSlots)
    )
    saveAdSlides(
      'doctors',
      buildLiveSlidesForSlot(campaigns, 'doctors', displayToggles.doctorsEnabled, maxSlots)
    )
  }, [campaigns, displayToggles, settings.adSettings.slotsPerPlacement, campaignsHydrated])

  // Persist payment ledger updates
  useEffect(() => {
    if (!campaignsHydrated) return
    savePaymentRecords(payments)
  }, [payments, campaignsHydrated])

  const appendAudit = useCallback(
    (
      actionType: AuditActionType,
      action: string,
      target: string,
      reason: string,
      result: AuditLogEntry['result'] = 'Success'
    ) => {
      const entry: AuditLogEntry = {
        id: `AUD-${Date.now().toString().slice(-5)}`,
        time: formatFounderNow(),
        actor: `${settings.profile.name.split(' ')[0]} (Founder)`,
        actionType,
        action,
        target,
        reason,
        result,
      }
      setAuditLog((prev) => [entry, ...prev])
    },
    [settings.profile.name]
  )

  const handleCopyId = useCallback(
    (id: string) => {
      navigator.clipboard?.writeText(id).catch(() => {})
      showToast(`Copied ${id}`)
    },
    [showToast]
  )

  // ─── Patient actions ───────────────────────────────────────────────────────
  const handleChangePatientStatus = useCallback(
    (patientId: string, newStatus: PatientStatus, reason: string) => {
      const prevPatient = patients.find((p) => p.id === patientId)
      if (!prevPatient) return
      const oldStatus = prevPatient.status
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId
            ? {
                ...p,
                status: newStatus,
                recentEvents: [{ id: `ev-${Date.now()}`, timestamp: 'Just now', type: 'Status changed' }, ...p.recentEvents],
              }
            : p
        )
      )
      appendAudit('Patient status', `Changed status ${oldStatus} → ${newStatus}`, patientId, reason)
      showToast(`${patientId} set to ${newStatus}`, () => {
        setPatients((prev) => prev.map((p) => (p.id === patientId ? { ...p, status: oldStatus } : p)))
        appendAudit('Patient status', `Reverted status ${newStatus} → ${oldStatus}`, patientId, 'Founder undo')
      })
    },
    [patients, appendAudit, showToast]
  )

  const handleRevealContact = useCallback(
    (patientId: string, reason: string) => {
      appendAudit('Contact reveal', 'Revealed masked phone & email', patientId, reason)
      showToast(`Contact revealed and logged for ${patientId}`)
    },
    [appendAudit, showToast]
  )

  const handleRequestSupportAccess = useCallback(
    (patientId: string, reason: string, duration: '1 hour' | '24 hours') => {
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId
            ? {
                ...p,
                supportAccess: {
                  state: 'Waiting for patient approval',
                  reason,
                  duration,
                },
              }
            : p
        )
      )
      appendAudit('Support access', `Requested temporary technical access (${duration})`, patientId, reason, 'Pending')
      showToast(`Temporary access request sent to ${patientId}`)
    },
    [appendAudit, showToast]
  )

  const handleSimulateSupportDecision = useCallback(
    (patientId: string, decision: 'Approved' | 'Declined') => {
      const target = patients.find((p) => p.id === patientId)
      const dur = target?.supportAccess.duration ?? '1 hour'
      const expiryDate = new Date(Date.now() + (dur === '24 hours' ? 24 : 1) * 3600 * 1000)
      const approvedUntil = expiryDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId
            ? {
                ...p,
                supportAccess: {
                  ...p.supportAccess,
                  state: decision,
                  approvedUntil: decision === 'Approved' ? approvedUntil : undefined,
                },
              }
            : p
        )
      )
      appendAudit(
        'Support access',
        decision === 'Approved' ? `Patient approved technical access (${dur})` : 'Patient declined temporary access',
        patientId,
        target?.supportAccess.reason ?? 'Troubleshooting consent response',
        decision === 'Approved' ? 'Success' : 'Declined'
      )
      showToast(decision === 'Approved' ? `Access approved until ${approvedUntil}` : `Access declined by ${patientId}`)
    },
    [patients, appendAudit, showToast]
  )

  const handleViewTechnicalDiagnostics = useCallback(
    (patientId: string) => {
      appendAudit('Support access', 'Viewed technical diagnostics (no record contents)', patientId, 'Consented troubleshooting session')
    },
    [appendAudit]
  )

  const handleContactPatient = useCallback(
    (patientId: string, channel: string, note: string) => {
      appendAudit('Support access', `Contacted patient via ${channel}`, patientId, note)
      showToast(`${channel} notice recorded for ${patientId}`)
    },
    [appendAudit, showToast]
  )

  const handleEditPatientDetails = useCallback(
    (
      patientId: string,
      updates: { name: string; dob: string; phoneFull: string; emailFull: string },
      reason: string
    ) => {
      const maskPhone = (s: string) => (s.length > 6 ? `${s.slice(0, 6)}XXX XXX${s.slice(-2)}` : s)
      const maskEmail = (s: string) => {
        const [u, dom] = s.split('@')
        return dom ? `${u?.[0] ?? 'u'}••••@${dom}` : s
      }
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId
            ? {
                ...p,
                name: updates.name,
                dob: updates.dob,
                phoneFull: updates.phoneFull,
                phoneMasked: maskPhone(updates.phoneFull),
                emailFull: updates.emailFull,
                emailMasked: maskEmail(updates.emailFull),
                recentEvents: [{ id: `ev-${Date.now()}`, timestamp: 'Just now', type: 'Account edited' }, ...p.recentEvents],
              }
            : p
        )
      )
      if (patientId === 'CHK 4821 7390') {
        saveOwnerOverrideFromFounder({
          name: updates.name,
          dob: updates.dob,
          phone: updates.phoneFull,
          email: updates.emailFull,
        })
      }
      appendAudit('Patient status', `Updated account details (${updates.name})`, patientId, reason)
      showToast(`Updated ${patientId} account details`)
    },
    [appendAudit, showToast]
  )

  // ─── Advertiser & Campaign actions ─────────────────────────────────────────
  const handleSaveAdvertiser = useCallback(
    (data: Omit<Advertiser, 'id' | 'joinedDate' | 'totalSpend' | 'spendHistory' | 'invoices'> & { id?: string }) => {
      if (data.id) {
        setAdvertisers((prev) => prev.map((a) => (a.id === data.id ? { ...a, ...data } : a)))
        appendAudit('Advertiser action', 'Updated advertiser details', data.id, `Updated ${data.businessName}`)
        showToast(`Updated ${data.businessName}`)
      } else {
        const newId = `ADV ${Math.floor(3320 + Math.random() * 600)}`
        const created: Advertiser = {
          ...data,
          id: newId,
          joinedDate: formatFounderNow().split(',')[0],
          totalSpend: 0,
          spendHistory: [{ month: 'Dec', amount: 0 }],
          invoices: [],
        }
        setAdvertisers((prev) => [created, ...prev])
        appendAudit('Advertiser action', 'Added new advertiser', newId, data.businessName)
        showToast(`Added advertiser ${newId}`)
      }
    },
    [appendAudit, showToast]
  )

  const handleSuspendAdvertiser = useCallback(
    (id: string) => {
      const target = advertisers.find((a) => a.id === id)
      if (!target) return
      const prevStatus = target.status
      const nextStatus = prevStatus === 'Suspended' ? 'Verified' : 'Suspended'
      setAdvertisers((prev) => prev.map((a) => (a.id === id ? { ...a, status: nextStatus } : a)))
      appendAudit('Advertiser action', `Changed status ${prevStatus} → ${nextStatus}`, id, 'Founder moderation action')
      showToast(`${id} marked ${nextStatus}`, () => {
        setAdvertisers((prev) => prev.map((a) => (a.id === id ? { ...a, status: prevStatus } : a)))
      })
    },
    [advertisers, appendAudit, showToast]
  )

  const handleRemoveAdvertiser = useCallback(
    (id: string) => {
      const removed = advertisers.find((a) => a.id === id)
      if (!removed) return
      setAdvertisers((prev) => prev.filter((a) => a.id !== id))
      appendAudit('Advertiser action', 'Removed advertiser', id, `Removed ${removed.businessName}`)
      showToast(`Removed ${removed.businessName}`, () => {
        setAdvertisers((prev) => [removed, ...prev])
        appendAudit('Advertiser action', 'Restored removed advertiser', id, 'Founder undo')
      })
    },
    [advertisers, appendAudit, showToast]
  )

  const handleSaveCampaign = useCallback(
    (
      data: Omit<Campaign, 'id' | 'impressions' | 'clicks' | 'timeline' | 'dailySeries'> & { id?: string },
      submitMode: 'Draft' | 'In review'
    ) => {
      const nowStr = formatFounderNow().split(',')[0]
      if (data.id) {
        setCampaigns((prev) =>
          prev.map((c) =>
            c.id === data.id
              ? {
                  ...c,
                  ...data,
                  status: submitMode,
                  timeline: [...c.timeline, { label: `Edited & saved (${submitMode})`, time: nowStr }],
                }
              : c
          )
        )
        appendAudit('Campaign action', `Edited campaign (${submitMode})`, data.id, data.name)
        showToast(`Updated ${data.id}`)
      } else {
        const newId = `CMP ${Math.floor(9020 + Math.random() * 900)}`
        const created: Campaign = {
          ...data,
          id: newId,
          status: submitMode,
          impressions: 0,
          clicks: 0,
          timeline: [{ label: submitMode === 'Draft' ? 'Saved as draft' : 'Submitted for review', time: nowStr }],
          dailySeries: [
            { label: 'Day 1', impressions: 0, clicks: 0 },
            { label: 'Day 2', impressions: 0, clicks: 0 },
          ],
        }
        setCampaigns((prev) => [created, ...prev])
        appendAudit('Campaign action', `Created campaign (${submitMode})`, newId, data.name)
        showToast(submitMode === 'In review' ? `${newId} submitted to review queue` : `${newId} saved as draft`)
      }
    },
    [appendAudit, showToast]
  )

  const handlePauseResumeCampaign = useCallback(
    (id: string) => {
      const c = campaigns.find((x) => x.id === id)
      if (!c) return
      const nextStatus = c.status === 'Live' ? 'Paused' : 'Live'
      const nowStr = formatFounderNow().split(',')[0]
      setCampaigns((prev) =>
        prev.map((x) =>
          x.id === id
            ? { ...x, status: nextStatus, timeline: [...x.timeline, { label: `${nextStatus} by Founder`, time: nowStr }] }
            : x
        )
      )
      appendAudit('Campaign action', `${nextStatus} campaign`, id, c.name)
      showToast(`${id} is now ${nextStatus}`)
    },
    [campaigns, appendAudit, showToast]
  )

  const handleEndCampaign = useCallback(
    (id: string) => {
      const c = campaigns.find((x) => x.id === id)
      if (!c) return
      const nowStr = formatFounderNow().split(',')[0]
      setCampaigns((prev) =>
        prev.map((x) =>
          x.id === id
            ? { ...x, status: 'Ended', timeline: [...x.timeline, { label: 'Ended by Founder', time: nowStr }] }
            : x
        )
      )
      appendAudit('Campaign action', 'Ended campaign', id, c.name)
      showToast(`${id} ended`)
    },
    [campaigns, appendAudit, showToast]
  )

  const handleDeleteCampaign = useCallback(
    (id: string) => {
      const deleted = campaigns.find((c) => c.id === id)
      if (!deleted) return
      setCampaigns((prev) => prev.filter((c) => c.id !== id))
      appendAudit('Campaign action', 'Deleted campaign', id, deleted.name)
      showToast(`Deleted ${deleted.name}`, () => {
        setCampaigns((prev) => [deleted, ...prev])
        appendAudit('Campaign action', 'Restored deleted campaign', id, 'Founder undo')
      })
    },
    [campaigns, appendAudit, showToast]
  )

  const handleReviewDecision = useCallback(
    (campaignId: string, decision: 'Approved' | 'Rejected', reason: string) => {
      const target = campaigns.find((c) => c.id === campaignId)
      if (!target) return
      const nowStr = formatFounderNow().split(',')[0]
      const startMs = new Date(target.startDate).getTime()
      const nextStatus: Campaign['status'] =
        decision === 'Rejected'
          ? 'Rejected'
          : !Number.isNaN(startMs) && startMs <= Date.now()
          ? 'Live'
          : 'Approved'

      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === campaignId
            ? {
                ...c,
                status: nextStatus,
                rejectionReason: decision === 'Rejected' ? reason : undefined,
                timeline: [...c.timeline, { label: `${decision} (${nextStatus})`, time: nowStr }],
              }
            : c
        )
      )
      appendAudit(
        'Ad review',
        `${decision} campaign (${nextStatus})`,
        campaignId,
        reason,
        decision === 'Approved' ? 'Success' : 'Rejected'
      )
      showToast(
        decision === 'Approved'
          ? `${campaignId} ${nextStatus === 'Live' ? 'is now Live on patient banners' : 'approved for scheduled start'}`
          : `${campaignId} rejected`
      )
    },
    [campaigns, appendAudit, showToast]
  )

  // ─── 10-Slide Display & Payment Ledger handlers ────────────────────────────
  const handleTogglePlacementDisplay = useCallback(
    (placement: 'records' | 'doctors') => {
      setDisplayToggles((prev) => {
        const nextVal = placement === 'records' ? !prev.recordsEnabled : !prev.doctorsEnabled
        const updated =
          placement === 'records'
            ? { ...prev, recordsEnabled: nextVal }
            : { ...prev, doctorsEnabled: nextVal }
        appendAudit(
          'Campaign action',
          `${nextVal ? 'Enabled' : 'Disabled'} patient ${placement} ads display`,
          placement === 'records' ? 'Records banner' : 'Doctors banner',
          'Founder display preference'
        )
        showToast(
          `${placement === 'records' ? 'Records' : 'Doctors'} banner ads ${nextVal ? 'turned ON' : 'turned OFF (hidden)'}`
        )
        return updated
      })
    },
    [appendAudit, showToast]
  )

  const handleAssignSlide = useCallback(
    (slotNum: number, placement: 'Records banner' | 'Doctors banner', campaignId: string) => {
      const target = campaigns.find((c) => c.id === campaignId)
      if (!target) return
      const nowDate = formatDDMMMYYYY(new Date())
      setCampaigns((prev) =>
        prev.map((c) => {
          // Pause any currently live campaign occupying this exact slot & placement
          if (
            c.id !== campaignId &&
            c.slidePosition === slotNum &&
            c.status === 'Live' &&
            (c.placement === placement || c.placement === 'Both' || target.placement === 'Both')
          ) {
            return {
              ...c,
              status: 'Paused',
              timeline: [...c.timeline, { label: `Replaced on Slide #${slotNum}`, time: nowDate }],
            }
          }
          if (c.id === campaignId) {
            return {
              ...c,
              slidePosition: slotNum,
              placement: c.placement === 'Both' ? 'Both' : placement,
              status: 'Live',
              timeline: [...c.timeline, { label: `Assigned to Slide #${slotNum} (${placement})`, time: nowDate }],
            }
          }
          return c
        })
      )
      appendAudit('Campaign action', `Assigned ${campaignId} to Slide #${slotNum}`, placement, target.name)
      showToast(`${campaignId} is now Live on ${placement} Slide #${slotNum}`)
    },
    [campaigns, appendAudit, showToast]
  )

  const handleRemoveFromSlot = useCallback(
    (campaignId: string) => {
      const prevTarget = campaigns.find((c) => c.id === campaignId)
      if (!prevTarget) return
      const prevStatus = prevTarget.status
      const nowDate = formatDDMMMYYYY(new Date())
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === campaignId
            ? { ...c, status: 'Paused', timeline: [...c.timeline, { label: `Removed from Slide #${c.slidePosition}`, time: nowDate }] }
            : c
        )
      )
      appendAudit('Campaign action', `Removed ${campaignId} from Slide #${prevTarget.slidePosition}`, prevTarget.placement, prevTarget.name)
      showToast(`Removed ${prevTarget.name} from Slide #${prevTarget.slidePosition}`, () => {
        setCampaigns((prev) =>
          prev.map((c) => (c.id === campaignId ? { ...c, status: prevStatus } : c))
        )
        appendAudit('Campaign action', `Restored ${campaignId} to Slide #${prevTarget.slidePosition}`, prevTarget.placement, 'Founder undo')
      })
    },
    [campaigns, appendAudit, showToast]
  )

  const handleSetSlideDuration = useCallback(
    (campaignId: string, days: number) => {
      const target = campaigns.find((c) => c.id === campaignId)
      if (!target) return
      const nextEnd = addDaysToDDMMMYYYY(target.startDate, days)
      const nowDate = formatDDMMMYYYY(new Date())
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === campaignId
            ? {
                ...c,
                runDays: days,
                endDate: nextEnd,
                timeline: [...c.timeline, { label: `Run duration set to ${days} days (ends ${nextEnd})`, time: nowDate }],
              }
            : c
        )
      )
      appendAudit('Campaign action', `Set run duration to ${days} days`, campaignId, `Ends ${nextEnd}`)
      showToast(`${campaignId} set to run for ${days} days (ends ${nextEnd})`)
    },
    [campaigns, appendAudit, showToast]
  )

  const handleAddPayment = useCallback(
    (record: Omit<PaymentRecord, 'id' | 'date'>) => {
      const nextId = `PAY ${Math.floor(9105 + Math.random() * 890)}`
      const entry: PaymentRecord = {
        ...record,
        id: nextId,
        date: formatDDMMMYYYY(new Date()),
      }
      setPayments((prev) => [entry, ...prev])
      appendAudit('Campaign action', `Recorded manual payment ₹${entry.amount}`, entry.id, `${entry.source} · ${entry.payerName}`)
      showToast(`Added payment ${entry.id} (₹${entry.amount.toLocaleString('en-IN')})`)
    },
    [appendAudit, showToast]
  )

  const handleMarkPaymentPaid = useCallback(
    (paymentId: string) => {
      const target = payments.find((p) => p.id === paymentId)
      if (!target) return
      setPayments((prev) => prev.map((p) => (p.id === paymentId ? { ...p, status: 'Paid' } : p)))
      appendAudit('Campaign action', 'Marked payment Paid', paymentId, `${target.payerName} · ₹${target.amount}`)
      showToast(`${paymentId} marked as Paid`)
    },
    [payments, appendAudit, showToast]
  )

  // ─── Settings save ─────────────────────────────────────────────────────────
  const handleSaveSettings = useCallback(
    (updated: FounderSettingsState, sectionLabel: string, sensitive: boolean) => {
      setSettings(updated)
      if (sensitive) {
        appendAudit(
          sectionLabel.startsWith('Team') ? 'Team change' : 'Settings change',
          `Updated ${sectionLabel}`,
          `Settings · ${sectionLabel}`,
          'Saved in Founder Settings'
        )
      }
      showToast(`${sectionLabel} saved`)
    },
    [appendAudit, showToast]
  )

  const reviewQueueCount = campaigns.filter((c) => c.status === 'In review').length

  return (
    <div className="chf">
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Inter+Tight:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <FounderSidebar
        activePage={activePage}
        onNavigate={(p) => {
          setActivePage(p)
          if (p !== 'Patients') setSelectedPatientId(null)
          window.scrollTo({ top: 0 })
        }}
        reviewQueueCount={reviewQueueCount}
        founderName={settings.profile.name}
        founderEmail={settings.profile.email}
        founderInitials={settings.profile.photoInitials}
        onOpenSettingsProfile={() => setActivePage('Settings')}
      />

      <main className="chf-main">
        <div className="chf-container">
          {activePage === 'Overview' && (
            <OverviewPage
              patients={patients}
              campaigns={campaigns}
              auditLog={auditLog}
              onNavigate={(p) => setActivePage(p)}
              onOpenNeedsAttentionPatients={() => {
                setPatientsNearLimitInit(true)
                setSelectedPatientId(null)
                setActivePage('Patients')
              }}
              onOpenReviewQueue={() => {
                setAdTabInit('Review queue')
                setActivePage('Ad runners')
              }}
              onOpenPatientDetail={(pid) => {
                setSelectedPatientId(pid)
                setActivePage('Patients')
              }}
            />
          )}

          {activePage === 'Patients' && (
            <PatientsPage
              patients={patients}
              selectedPatientId={selectedPatientId}
              onSelectPatient={setSelectedPatientId}
              initialNearLimitFilter={patientsNearLimitInit}
              onClearInitialFilter={() => setPatientsNearLimitInit(false)}
              onCopyId={handleCopyId}
              onChangeStatus={handleChangePatientStatus}
              onRevealContact={handleRevealContact}
              onRequestSupportAccess={handleRequestSupportAccess}
              onSimulateSupportDecision={handleSimulateSupportDecision}
              onViewTechnicalDiagnostics={handleViewTechnicalDiagnostics}
              onContactPatient={handleContactPatient}
              onEditPatientDetails={handleEditPatientDetails}
              onExportPatientsLog={(count) => {
                appendAudit('Export', `Exported ${count} patient account rows (metadata only)`, 'Patients CSV', 'Founder export')
                showToast(`Exported ${count} patient rows`)
              }}
            />
          )}

          {activePage === 'Ad runners' && (
            <AdRunnersPage
              advertisers={advertisers}
              campaigns={campaigns}
              patients={patients}
              payments={payments}
              displayToggles={displayToggles}
              adRulesText={settings.adSettings.adRulesText}
              reviewChecklistItems={settings.adSettings.reviewChecklist}
              slotsPerPlacement={settings.adSettings.slotsPerPlacement}
              rotationSeconds={settings.adSettings.rotationSeconds}
              initialTab={adTabInit}
              onClearInitialTab={() => setAdTabInit(undefined)}
              onSaveAdvertiser={handleSaveAdvertiser}
              onSuspendAdvertiser={handleSuspendAdvertiser}
              onRemoveAdvertiser={handleRemoveAdvertiser}
              onSaveCampaign={handleSaveCampaign}
              onPauseResumeCampaign={handlePauseResumeCampaign}
              onEndCampaign={handleEndCampaign}
              onDeleteCampaign={handleDeleteCampaign}
              onReviewDecision={handleReviewDecision}
              onExportPerformanceLog={() => {
                appendAudit('Export', 'Exported aggregate ad performance report', 'Performance CSV', 'Founder reporting')
                showToast('Aggregate performance report exported')
              }}
              onTogglePlacementDisplay={handleTogglePlacementDisplay}
              onAssignSlide={handleAssignSlide}
              onRemoveFromSlot={handleRemoveFromSlot}
              onSetSlideDuration={handleSetSlideDuration}
              onAddPayment={handleAddPayment}
              onMarkPaymentPaid={handleMarkPaymentPaid}
              onExportPaymentsLog={() => {
                appendAudit('Export', 'Exported payments ledger CSV', 'Payments CSV', 'Founder reporting')
                showToast('Payments ledger CSV exported')
              }}
            />
          )}

          {activePage === 'Discounts' && (
            <DiscountsPage
              onAudit={(action, target, reason) =>
                appendAudit('Settings change', action, target, reason)
              }
              onToast={(msg) => showToast(msg)}
            />
          )}

          {activePage === 'Audit log' && (
            <AuditLogPage
              entries={auditLog}
              onExportAuditLog={(count) => {
                appendAudit('Export', `Exported ${count} audit log entries`, 'Audit log CSV', 'Compliance export')
                showToast(`Exported ${count} audit log entries`)
              }}
            />
          )}

          {activePage === 'Settings' && (
            <SettingsPage
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onExportAuditLog={() => {
                appendAudit('Export', 'Exported privacy & data requests log', 'Privacy CSV', 'Compliance export')
                showToast('Privacy audit CSV exported')
              }}
              onToast={(msg) => showToast(msg)}
            />
          )}
        </div>
      </main>

      {toast && (
        <div className="chf-toast" role="status">
          <span>{toast.message}</span>
          {toast.onUndo && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo?.()
                setToast(null)
              }}
              style={{
                background: 'rgba(184,149,90,0.22)',
                color: '#E3C16F',
                border: '1px solid rgba(184,149,90,0.5)',
                borderRadius: 999,
                padding: '4px 12px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {toast.undoLabel ?? 'Undo'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
