'use client'

import './dashboard.css'
import { useState, useCallback, useEffect } from 'react'
import Sidebar from '@/components/dashboard/Sidebar'
import TopHeader from '@/components/dashboard/TopHeader'
import RecordsPage from '@/components/dashboard/RecordsPage'
import DoctorsPage from '@/components/dashboard/DoctorsPage'
import AIPage from '@/components/dashboard/AIPage'
import FamilyPage from '@/components/dashboard/FamilyPage'
import HistoryPage from '@/components/dashboard/HistoryPage'
import ProfilePage from '@/components/dashboard/ProfilePage'
import PlansPage from '@/components/dashboard/PlansPage'
import PaymentGatewayPage from '@/components/dashboard/PaymentGatewayPage'
import type { CheckoutSelection, PaymentMethod } from '@/components/dashboard/PaymentGatewayPage'
import DoctorProfilePage from '@/components/dashboard/DoctorProfilePage'
import BookOPPage from '@/components/dashboard/BookOPPage'
import type { SectionSearchItem } from '@/components/dashboard/searchIndex'
import {
  CURRENT_PLAN,
  INITIAL_RECORDS_SLIDES,
  INITIAL_DOCTORS_SLIDES,
  RECORDS,
  PRESCRIPTIONS,
  AD_STORAGE_KEYS,
  loadAdSlides,
} from '@/components/dashboard/data'
import type { BannerSlide, Plan, OPBooking } from '@/components/dashboard/data'

type Page = 'Records' | 'Doctors' | 'Book OP' | 'AI' | 'Family' | 'History' | 'profile' | 'plans' | 'payment' | 'doctor-profile'

export default function DashboardPage() {
  const [activePage, setActivePage]         = useState<Page>('Records')
  const [activeDoctorId, setActiveDoctorId] = useState<string | null>(null)
  const [opDoctorId, setOpDoctorId]         = useState<string | null>(null)
  const [opBookings, setOpBookings]         = useState<OPBooking[]>([])
  const [pendingOPBooking, setPendingOPBooking] = useState<OPBooking | null>(null)
  const [showAddRecord, setShowAddRecord]   = useState(false)
  const [sectionSearch, setSectionSearch]   = useState('')
  const [aiSearchAction, setAiSearchAction] = useState<{ kind: 'ai-question' | 'ai-record'; payload: string; key: number } | null>(null)
  const [paymentMethodAction, setPaymentMethodAction] = useState<{ method: PaymentMethod; key: number } | null>(null)
  const [checkoutSelection, setCheckoutSelection] = useState<CheckoutSelection>({
    plan: CURRENT_PLAN,
    billing: 'monthly',
  })

  // Record detail panel state
  const [viewingRecord, setViewingRecord]   = useState<(typeof RECORDS[0] | typeof PRESCRIPTIONS[0]) | null>(null)
  // Share toast state
  const [shareToast, setShareToast]         = useState<string | null>(null)

  // Banner slide state — read-only on client, synced live with Founders Dashboard
  const [recordsSlides, setRecordsSlides] = useState<BannerSlide[]>(INITIAL_RECORDS_SLIDES)
  const [doctorsSlides, setDoctorsSlides] = useState<BannerSlide[]>(INITIAL_DOCTORS_SLIDES)

  useEffect(() => {
    setRecordsSlides(loadAdSlides('records'))
    setDoctorsSlides(loadAdSlides('doctors'))

    const onStorage = (e: StorageEvent) => {
      if (e.key === AD_STORAGE_KEYS.records) setRecordsSlides(loadAdSlides('records'))
      if (e.key === AD_STORAGE_KEYS.doctors) setDoctorsSlides(loadAdSlides('doctors'))
    }

    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<{ slot?: string }>).detail
      if (detail?.slot === 'records') setRecordsSlides(loadAdSlides('records'))
      if (detail?.slot === 'doctors') setDoctorsSlides(loadAdSlides('doctors'))
    }

    window.addEventListener('storage', onStorage)
    window.addEventListener(AD_STORAGE_KEYS.event, onCustom)

    let bc: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(AD_STORAGE_KEYS.channel)
      bc.onmessage = (msg) => {
        if (msg.data?.slot === 'records' && Array.isArray(msg.data.slides)) {
          setRecordsSlides(msg.data.slides)
        }
        if (msg.data?.slot === 'doctors' && Array.isArray(msg.data.slides)) {
          setDoctorsSlides(msg.data.slides)
        }
      }
    }

    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(AD_STORAGE_KEYS.event, onCustom)
      bc?.close()
    }
  }, [])

  const navigate = useCallback((page: string) => {
    // Clear search whenever switching sections so queries never bleed across sections
    setSectionSearch('')
    // Support "doctor-profile:doc-id" format from AI page
    if (page.startsWith('doctor-profile:')) {
      const id = page.replace('doctor-profile:', '')
      setActiveDoctorId(id)
      setActivePage('doctor-profile')
    } else {
      setActivePage(page as Page)
    }
    document.querySelector('.ch-content-area')?.scrollTo({ top: 0 })
    window.scrollTo({ top: 0 })
  }, [])

  const viewDoctor = useCallback((id: string) => {
    setSectionSearch('')
    setActiveDoctorId(id)
    setActivePage('doctor-profile')
  }, [])

  // Open record detail side panel
  const viewRecord = useCallback((recordId: string) => {
    const rec = [...RECORDS, ...PRESCRIPTIONS].find(r => r.id === recordId)
    if (rec) setViewingRecord(rec)
  }, [])

  // Section-scoped search item action handler
  const handleSelectSearchItem = useCallback((item: SectionSearchItem) => {
    switch (item.kind) {
      case 'record':
      case 'history':
        viewRecord(item.payload)
        break
      case 'doctor':
        viewDoctor(item.payload)
        break
      case 'op-doctor':
        setOpDoctorId(item.payload)
        setSectionSearch('')
        break
      case 'family':
        setSectionSearch(item.title)
        break
      case 'ai-question':
      case 'ai-record':
        setAiSearchAction({ kind: item.kind, payload: item.payload, key: Date.now() })
        break
      case 'plan':
        setPendingOPBooking(null)
        setCheckoutSelection({ plan: item.payload as Plan, billing: 'monthly' })
        navigate('payment')
        break
      case 'payment-method':
        setPaymentMethodAction({ method: item.payload as PaymentMethod, key: Date.now() })
        break
      case 'profile':
        setSectionSearch('')
        break
    }
  }, [navigate, viewDoctor, viewRecord])

  // Share record — copy link + show toast
  const shareRecord = useCallback((recordId: string) => {
    const rec = [...RECORDS, ...PRESCRIPTIONS].find(r => r.id === recordId)
    const label = rec ? rec.hospital.split(',')[0] : 'Record'
    navigator.clipboard.writeText(`https://chraka.ai/record/${recordId}`).catch(() => {})
    setShareToast(`Link to "${label}" copied to clipboard`)
    setTimeout(() => setShareToast(null), 3000)
  }, [])

  // "Add record" button shown in TopHeader only on Records page
  const addRecordBtn = activePage === 'Records' ? (
    <button
      className="ch-btn ch-btn-primary"
      style={{ height: 38, padding: '0 18px', fontSize: 13 }}
      onClick={() => setShowAddRecord(true)}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
      Add record
    </button>
  ) : undefined

  return (
    <div className="chraka">
      {/* Google Fonts */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Inter+Tight:wght@400;500;600&display=swap" rel="stylesheet" />

      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
        onProfilePage={() => navigate('profile')}
        onPlansPage={() => navigate('plans')}
      />

      <div className="ch-main-wrap">
        <TopHeader
          activePage={activePage}
          searchQuery={sectionSearch}
          onSearchChange={setSectionSearch}
          onSelectSearchItem={handleSelectSearchItem}
          onNavigate={navigate}
          action={addRecordBtn}
        />

        <div className="ch-content-area">
          {activePage === 'Records'  && (
            <RecordsPage
              onViewRecord={viewRecord}
              onShareRecord={shareRecord}
              slides={recordsSlides}
              externalShowModal={showAddRecord}
              onExternalModalClose={() => setShowAddRecord(false)}
              searchQuery={sectionSearch}
              onClearSearch={() => setSectionSearch('')}
            />
          )}
          {activePage === 'Doctors'       && (
            <DoctorsPage
              onViewDoctor={viewDoctor}
              slides={doctorsSlides}
              searchQuery={sectionSearch}
              onClearSearch={() => setSectionSearch('')}
            />
          )}
          {activePage === 'Book OP'       && (
            <BookOPPage
              preselectedDoctorId={opDoctorId}
              searchQuery={sectionSearch}
              onClearSearch={() => setSectionSearch('')}
              bookings={opBookings}
              onProceedToPayment={(booking) => {
                setOpBookings((prev) => [booking, ...prev])
                setPendingOPBooking(booking)
                navigate('payment')
              }}
              onCancelBooking={(bookingId) => {
                setOpBookings((prev) => prev.filter((b) => b.id !== bookingId))
                if (pendingOPBooking?.id === bookingId) setPendingOPBooking(null)
              }}
            />
          )}
          {activePage === 'AI'            && (
            <AIPage
              plan={CURRENT_PLAN}
              onNavigate={navigate}
              externalSearchAction={aiSearchAction}
            />
          )}
          {activePage === 'Family'        && (
            <FamilyPage
              plan={CURRENT_PLAN}
              onNavigate={navigate}
              onViewMemberRecords={() => navigate('Records')}
              searchQuery={sectionSearch}
              onClearSearch={() => setSectionSearch('')}
            />
          )}
          {activePage === 'History'       && (
            <HistoryPage
              onViewRecord={viewRecord}
              onViewDoctor={viewDoctor}
              searchQuery={sectionSearch}
              onSearchQueryChange={setSectionSearch}
            />
          )}
          {activePage === 'profile'       && <ProfilePage plan={CURRENT_PLAN} onNavigate={navigate} />}
          {activePage === 'plans'         && (
            <PlansPage
              currentPlan={CURRENT_PLAN}
              onNavigate={navigate}
              onSelectPlan={(plan: Plan, billing: 'monthly' | 'yearly') => {
                setPendingOPBooking(null)
                setCheckoutSelection({ plan, billing })
                navigate('payment')
              }}
            />
          )}
          {activePage === 'payment'       && (
            <PaymentGatewayPage
              initialSelection={checkoutSelection}
              opBooking={pendingOPBooking}
              externalMethod={paymentMethodAction}
              onBack={() => navigate(pendingOPBooking ? 'Book OP' : 'plans')}
              onNavigate={navigate}
            />
          )}
          {activePage === 'doctor-profile' && (
            <DoctorProfilePage
              doctorId={activeDoctorId}
              onBack={() => navigate('Doctors')}
              onViewRecord={viewRecord}
              onBookOP={(docId) => {
                setOpDoctorId(docId)
                navigate('Book OP')
              }}
            />
          )}
        </div>
      </div>

      {/* ── Record Detail Side Panel ── */}
      {viewingRecord && (
        <>
          <div className="ch-backdrop" onClick={() => setViewingRecord(null)} />
          <div className="ch-side-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 22, color: 'var(--navy)' }}>
                Record details
              </h2>
              <button className="ch-modal-close" onClick={() => setViewingRecord(null)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>

            {/* Category badge */}
            <div style={{ marginBottom: 20 }}>
              <span className="ch-badge ch-badge-navy" style={{ textTransform: 'capitalize' }}>{viewingRecord.category}</span>
              {viewingRecord.needsReview && <span className="ch-badge ch-badge-amber" style={{ marginLeft: 8 }}>Needs review</span>}
            </div>

            {/* Core info */}
            <div style={{ background: 'var(--bg-surface)', borderRadius: 12, padding: '16px 20px', marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-sec)', marginBottom: 2 }}>Hospital</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--navy)' }}>{viewingRecord.hospital}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-sec)', marginBottom: 2 }}>Date</div>
                <div style={{ fontSize: 14, color: 'var(--text-primary)' }}>{viewingRecord.date}</div>
              </div>
              {viewingRecord.doctor && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-sec)', marginBottom: 2 }}>Doctor</div>
                  <div style={{ fontSize: 14, color: 'var(--text-primary)' }}>{viewingRecord.doctor}</div>
                </div>
              )}
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-sec)', marginBottom: 2 }}>Reason</div>
                <div style={{ fontSize: 14, color: 'var(--text-primary)' }}>{viewingRecord.reason}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-sec)', marginBottom: 2 }}>Files</div>
                <div style={{ fontSize: 14, color: 'var(--text-primary)' }}>{viewingRecord.files} {viewingRecord.files === 1 ? 'file' : 'files'} attached</div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button className="ch-btn ch-btn-primary" style={{ width: '100%' }}
                onClick={() => { shareRecord(viewingRecord.id); setViewingRecord(null) }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                Share record link
              </button>
              <button className="ch-btn ch-btn-secondary" style={{ width: '100%' }} onClick={() => setViewingRecord(null)}>
                Close
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Share toast ── */}
      {shareToast && (
        <div style={{
          position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--navy)', color: '#fff', padding: '12px 24px',
          borderRadius: 999, fontSize: 14, fontWeight: 500, zIndex: 500,
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          animation: 'ch-fade-in 0.2s ease',
          whiteSpace: 'nowrap',
        }}>
          {shareToast}
        </div>
      )}
    </div>
  )
}
