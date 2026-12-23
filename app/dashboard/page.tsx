'use client'

import './dashboard.css'
import './dashboard-refresh.css'
import './dashboard-features.css'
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
import IssueReportPage from '@/components/dashboard/IssueReportPage'
import { getRecordReportFiles, RecordWorkspace, ShareRecordDialog, type RecordReportFile, type RecordWorkspaceItem } from '@/components/dashboard/RecordWorkspace'
import type { SectionSearchItem } from '@/components/dashboard/searchIndex'
import {
  CURRENT_PLAN,
  INITIAL_RECORDS_SLIDES,
  INITIAL_DOCTORS_SLIDES,
  RECORDS,
  FAMILY_RECORDS,
  PRESCRIPTIONS,
  AD_STORAGE_KEYS,
  loadAdSlides,
} from '@/components/dashboard/data'
import type { BannerSlide, Plan, OPBooking } from '@/components/dashboard/data'

type Page = 'Records' | 'Doctors' | 'Book OP' | 'AI' | 'Family' | 'family-records' | 'record-detail' | 'History' | 'profile' | 'plans' | 'payment' | 'doctor-profile' | 'support'

export default function DashboardPage() {
  const [activePage, setActivePage]         = useState<Page>('Records')
  const [recordReturnPage, setRecordReturnPage] = useState<Page>('Records')
  const [familyRecordsMember, setFamilyRecordsMember] = useState<string | null>(null)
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
  const [savedDoctorIds, setSavedDoctorIds] = useState<string[]>([])
  const [recordOverrides, setRecordOverrides] = useState<Record<string, Partial<RecordWorkspaceItem>>>({})
  const [uploadedRecords, setUploadedRecords] = useState<RecordWorkspaceItem[]>([])

  // Record workspace and secure-share dialog state
  const [viewingRecord, setViewingRecord] = useState<RecordWorkspaceItem | null>(null)
  const [sharingRecord, setSharingRecord] = useState<RecordWorkspaceItem | null>(null)

  // Banner slide state — read-only on client, synced live with Founders Dashboard
  const [recordsSlides, setRecordsSlides] = useState<BannerSlide[]>(INITIAL_RECORDS_SLIDES)
  const [doctorsSlides, setDoctorsSlides] = useState<BannerSlide[]>(INITIAL_DOCTORS_SLIDES)

  useEffect(() => {
    // Defer local-storage hydration until after this effect completes to avoid
    // a synchronous render cascade during client hydration.
    const hydrateSlides = window.setTimeout(() => {
      setRecordsSlides(loadAdSlides('records'))
      setDoctorsSlides(loadAdSlides('doctors'))
    }, 0)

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
      window.clearTimeout(hydrateSlides)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(AD_STORAGE_KEYS.event, onCustom)
      bc?.close()
    }
  }, [])

  const navigate = useCallback((page: string) => {
    // Clear search whenever switching sections so queries never bleed across sections
    setSectionSearch('')
    if (page !== 'family-records') setFamilyRecordsMember(null)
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

  const openFamilyRecords = useCallback((memberName: string) => {
    setFamilyRecordsMember(memberName)
    setSectionSearch('')
    setActivePage('family-records')
    document.querySelector('.ch-content-area')?.scrollTo({ top: 0 })
    window.scrollTo({ top: 0 })
  }, [])

  const viewDoctor = useCallback((id: string) => {
    setSectionSearch('')
    setActiveDoctorId(id)
    setActivePage('doctor-profile')
  }, [])

  // Open a dedicated record page and remember the page to return to.
  const viewRecord = useCallback((recordId: string) => {
    const rec = [...uploadedRecords, ...RECORDS, ...FAMILY_RECORDS, ...PRESCRIPTIONS].find(r => r.id === recordId)
    if (rec) {
      setRecordReturnPage(activePage)
      setViewingRecord({ ...rec, ...recordOverrides[recordId] })
      setActivePage('record-detail')
      document.querySelector('.ch-content-area')?.scrollTo({ top: 0 })
      window.scrollTo({ top: 0 })
    }
  }, [activePage, recordOverrides, uploadedRecords])

  const backFromRecord = useCallback(() => {
    setViewingRecord(null)
    setActivePage(recordReturnPage)
    document.querySelector('.ch-content-area')?.scrollTo({ top: 0 })
    window.scrollTo({ top: 0 })
  }, [recordReturnPage])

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

  // Open the share configuration. A real link is created only after secure cloud storage is connected.
  const shareRecord = useCallback((recordId: string) => {
    const rec = [...uploadedRecords, ...RECORDS, ...FAMILY_RECORDS, ...PRESCRIPTIONS].find(r => r.id === recordId)
    if (rec) setSharingRecord({ ...rec, ...recordOverrides[recordId] })
  }, [recordOverrides, uploadedRecords])

  const toggleSavedDoctor = useCallback((doctorId: string) => {
    setSavedDoctorIds((current) => current.includes(doctorId)
      ? current.filter((id) => id !== doctorId)
      : [...current, doctorId])
  }, [])

  const updateRecord = useCallback((record: RecordWorkspaceItem) => {
    setRecordOverrides((current) => ({ ...current, [record.id]: record }))
    setViewingRecord(record)
  }, [])

  const addUploadedFiles = useCallback((files: File[]) => {
    const added: RecordWorkspaceItem[] = files.map((file) => {
      const name = file.name.replace(/\.[^.]+$/, '')
      const uploadedAt = new Date().toISOString()
      const reportFile: RecordReportFile = {
        id: `report-${crypto.randomUUID()}`,
        name: file.name,
        url: URL.createObjectURL(file),
        type: file.type === 'application/pdf' || /\.pdf$/i.test(file.name) ? 'pdf' : 'image',
        uploadedAt,
        extractionStatus: 'pending',
      }
      return {
        id: `upload-${crypto.randomUUID()}`,
        category: /lab|blood|test|glucose/i.test(name) ? 'lab' : 'hospital',
        reason: name || file.name,
        hospital: 'Uploaded report',
        date: new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()),
        files: 1,
        originalReports: [reportFile],
        originalReportUrl: reportFile.url,
        originalReportType: reportFile.type,
        originalReportName: file.name,
        originalReportUploadedAt: uploadedAt,
      }
    })
    setUploadedRecords(current => [...added, ...current])
  }, [])

  const addRelatedFiles = useCallback((recordId: string, files: File[]): RecordReportFile[] => {
    const source = [...uploadedRecords, ...RECORDS, ...FAMILY_RECORDS, ...PRESCRIPTIONS].find((item) => item.id === recordId)
    if (!source) return []
    const current = { ...source, ...recordOverrides[recordId] }
    const existingReports = getRecordReportFiles(current)
    const uploadedAt = new Date().toISOString()
    const addedReports: RecordReportFile[] = files.map((file) => ({
      id: `report-${crypto.randomUUID()}`,
      name: file.name,
      url: URL.createObjectURL(file),
      type: file.type === 'application/pdf' || /\.pdf$/i.test(file.name) ? 'pdf' : 'image',
      uploadedAt,
      extractionStatus: 'pending',
    }))
    const reports = [...existingReports, ...addedReports]
    const updated: RecordWorkspaceItem = {
      ...current,
      originalReports: reports,
      files: reports.length,
      originalReportUrl: reports[0]?.url,
      originalReportType: reports[0]?.type,
      originalReportName: reports[0]?.name,
      originalReportUploadedAt: reports[0]?.uploadedAt,
    }
    setRecordOverrides((previous) => ({ ...previous, [recordId]: updated }))
    setViewingRecord(updated)
    return addedReports
  }, [recordOverrides, uploadedRecords])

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
      <Sidebar
        activePage={activePage === 'family-records' || (activePage === 'record-detail' && recordReturnPage === 'family-records') ? 'Family' : activePage === 'record-detail' ? recordReturnPage : activePage}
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
              recordOverrides={recordOverrides}
              uploadedRecords={uploadedRecords}
              onAddFiles={addUploadedFiles}
            />
          )}
          {activePage === 'family-records' && familyRecordsMember && (
            <RecordsPage
              onViewRecord={viewRecord}
              onShareRecord={shareRecord}
              slides={recordsSlides}
              familyMemberName={familyRecordsMember}
              recordOverrides={recordOverrides}
              onBackToAllRecords={() => { setFamilyRecordsMember(null); setActivePage('Family') }}
            />
          )}
          {activePage === 'record-detail' && viewingRecord && (
            <RecordWorkspace
              record={viewingRecord}
              onBack={backFromRecord}
              onShare={() => shareRecord(viewingRecord.id)}
              onUpdate={updateRecord}
              onAddReports={(files) => addRelatedFiles(viewingRecord.id, files)}
              backLabel={recordReturnPage === 'family-records' && familyRecordsMember ? `Back to ${familyRecordsMember}’s records` : recordReturnPage === 'History' ? 'Back to consultation history' : 'Back to records'}
            />
          )}
          {activePage === 'Doctors'       && (
            <DoctorsPage
              onViewDoctor={viewDoctor}
              savedDoctorIds={savedDoctorIds}
              onToggleSavedDoctor={toggleSavedDoctor}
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
              records={[...uploadedRecords, ...RECORDS, ...FAMILY_RECORDS, ...PRESCRIPTIONS].map((record) => ({
                ...record,
                ...recordOverrides[record.id],
              }))}
            />
          )}
          {activePage === 'Family'        && (
            <FamilyPage
              plan={CURRENT_PLAN}
              onNavigate={navigate}
              onViewMemberRecords={openFamilyRecords}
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
          {activePage === 'support' && <IssueReportPage />}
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

      {sharingRecord && <ShareRecordDialog record={sharingRecord} onClose={() => setSharingRecord(null)} />}
    </div>
  )
}

