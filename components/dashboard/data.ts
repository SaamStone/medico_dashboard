// ─── CHRAKA AI — SAMPLE DATA ─────────────────────────────────────────────────
// All data is fictional. No real patient data.
import type { RecordWorkspaceItem } from './RecordWorkspace'

export type Plan = 'basic' | 'care' | 'family-care'

export const CURRENT_PLAN: Plan = 'family-care'
export const STORAGE_USED_GB = 2.1
export const STORAGE_TOTAL_GB = 50

// ─── BANNER SLIDE & AD DISPLAY SPEC ──────────────────────────────────────────
export type AdMediaType = 'card' | 'image' | 'video' | 'html'

export const AD_DISPLAY_SPEC = {
  aspectRatio: '16/6',
  recommendedWidth: 1600,
  recommendedHeight: 600,
  minWidth: 1200,
  minHeight: 450,
  maxFileSizeMB: 25,
  acceptedImageTypes: 'image/jpeg,image/png,image/webp,image/gif',
  acceptedVideoTypes: 'video/mp4,video/webm,video/ogg',
} as const

export const AD_STORAGE_KEYS = {
  records: 'chraka_ads_records_v1',
  doctors: 'chraka_ads_doctors_v1',
  channel: 'chraka_ads_sync',
  event: 'chraka:ads-updated',
} as const

export interface BannerSlide {
  id: string
  headline: string
  desc: string
  btnText: string
  bgColor: string
  mediaType?: AdMediaType
  mediaUrl?: string
  posterUrl?: string
  htmlContent?: string
  objectFit?: 'cover' | 'contain'
  linkUrl?: string
  openInNewTab?: boolean
  showOverlayText?: boolean
  durationSec?: number
  active?: boolean
}

// ─── INITIAL AD SLIDES ───────────────────────────────────────────────────────
export const INITIAL_RECORDS_SLIDES: BannerSlide[] = [
  { id: 'rs-1', mediaType: 'card', headline: 'Full-body diagnostics in one visit',      desc: 'Thyrocare — lab packages from ₹499',                        btnText: 'Book a test',   bgColor: '#0D3D4A', linkUrl: 'https://www.thyrocare.com', active: true },
  { id: 'rs-2', mediaType: 'card', headline: 'Award-winning dental care',                desc: 'Clove Dental, Banjara Hills — now accepting walk-ins',        btnText: 'Find a clinic', bgColor: '#1A4A3A', linkUrl: 'https://clovedental.in', active: true },
  { id: 'rs-3', mediaType: 'card', headline: 'See clearly with LASIK',                   desc: "Dr. Agarwal's Eye Hospital — free consultation this month",   btnText: 'Learn more',    bgColor: '#2D3E50', linkUrl: 'https://www.dragarwal.com', active: true },
]

export const INITIAL_DOCTORS_SLIDES: BannerSlide[] = [
  { id: 'ds-1', mediaType: 'card', headline: 'World-class cardiac care, now in Hyderabad', desc: 'KIMS Hospital — new cardiac wing open',                   btnText: 'Learn more',    bgColor: '#0A2535', linkUrl: 'https://www.kimshospitals.com', active: true },
  { id: 'ds-2', mediaType: 'card', headline: 'Expert orthopaedic surgeons under one roof',  desc: 'Yashoda Hospitals — sports medicine specialists',         btnText: 'Meet the team', bgColor: '#0D3A2A', linkUrl: 'https://www.yashodahospitals.com', active: true },
  { id: 'ds-3', mediaType: 'card', headline: 'Complete health checkup in 3 hours',          desc: 'Apollo Health & Lifestyle — packages from ₹1,499',       btnText: 'Book now',      bgColor: '#1A3045', linkUrl: 'https://www.apollohospitals.com', active: true },
]

export function loadAdSlides(slot: 'records' | 'doctors'): BannerSlide[] {
  const fallback = slot === 'records' ? INITIAL_RECORDS_SLIDES : INITIAL_DOCTORS_SLIDES
  if (typeof window === 'undefined') return fallback
  try {
    const key = slot === 'records' ? AD_STORAGE_KEYS.records : AD_STORAGE_KEYS.doctors
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

export function saveAdSlides(slot: 'records' | 'doctors', slides: BannerSlide[]): void {
  if (typeof window === 'undefined') return
  try {
    const key = slot === 'records' ? AD_STORAGE_KEYS.records : AD_STORAGE_KEYS.doctors
    window.localStorage.setItem(key, JSON.stringify(slides))
    window.dispatchEvent(new CustomEvent(AD_STORAGE_KEYS.event, { detail: { slot, slides } }))
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(AD_STORAGE_KEYS.channel)
      ch.postMessage({ slot, slides })
      ch.close()
    }
  } catch {
    // ignore storage quota errors gracefully
  }
}

export const OWNER = {
  id: 'CHK 4821 7390',
  name: 'Ravi Kumar',
  dob: '12 May 1988',
  gender: 'Male',
  bloodGroup: 'O+',
  phone: '+91 96XXX XXX34',
  email: 'r••••@gmail.com',
  memberSince: 'Jan 2024',
  plan: 'Family Care' as const,
  relationship: 'You',
}

export const FAMILY_MEMBERS = [
  {
    id: 'CHK 5134 8821',
    name: 'Lakshmi Ravi',
    relationship: 'Mother',
    dob: '14 Jun 1958',
    bloodGroup: 'B+',
    phone: '+91 98XXX XXX22',
    email: 'l••••@gmail.com',
    recordBlocks: 5,
    lastRecord: '10 Nov 2025',
    nextCheckup: '25 Jan 2027',
    memberSince: 'Mar 2024',
  },
  {
    id: 'CHK 6209 3147',
    name: 'Suresh Ravi',
    relationship: 'Father',
    dob: '03 Mar 1955',
    bloodGroup: 'O+',
    phone: '+91 94XXX XXX88',
    email: 's••••@gmail.com',
    recordBlocks: 3,
    lastRecord: '22 Sep 2025',
    nextCheckup: '15 Mar 2027',
    memberSince: 'Mar 2024',
  },
  {
    id: 'CHK 7843 1065',
    name: 'Priya Ravi',
    relationship: 'Spouse',
    dob: '22 Sep 1990',
    bloodGroup: 'A+',
    phone: '+91 91XXX XXX55',
    email: 'p••••@gmail.com',
    recordBlocks: 4,
    lastRecord: '05 Oct 2025',
    nextCheckup: '10 Apr 2027',
    memberSince: 'Apr 2024',
  },
]

export const PENDING_MEMBERS = [
  { name: 'Arjun Ravi', relationship: 'Brother' },
]

export const RECORDS: Array<RecordWorkspaceItem & { thumbnail: string }> = [
  {
    id: 'rec-1',
    hospital: 'Illustrative sample clinic',
    date: '14 Mar 2026',
    doctor: 'Fictional sample clinician',
    reason: 'Sample fracture visit',
    demoRecord: true,
    ocrText: 'Treatment: Wrist immobilized in a splint. Follow-up imaging advised.\nMedications: Paracetamol 500 mg tablet | Timing: 1-0-1 | Duration: 5 days\nCalcium carbonate 500 mg tablet | Timing: 0-0-1 | Duration: 14 days\nReferral: Orthopaedic follow-up requested.\nFindings: Imaging notes a right wrist fracture; swelling noted on examination.',
    originalReportUrl: '/sample/illustrative-fracture-report.pdf',
    originalReportType: 'pdf',
    originalReportName: 'illustrative-fracture-report.pdf',
    originalReportUploadedAt: '2026-03-14T10:18:00.000Z',
    originalReports: [
      {
        id: 'sample-report-fracture',
        name: 'illustrative-fracture-report.pdf',
        url: '/sample/illustrative-fracture-report.pdf',
        type: 'pdf' as const,
        uploadedAt: '2026-03-14T10:18:00.000Z',
        ocrText: 'Findings: Imaging notes a right wrist fracture; swelling noted on examination.\nTreatment: Wrist immobilized in a splint. Follow-up imaging advised.\nMedications: Paracetamol 500 mg tablet | Timing: 1-0-1 | Duration: 5 days\nCalcium carbonate 500 mg tablet | Timing: 0-0-1 | Duration: 14 days\nReferral: Orthopaedic follow-up requested.',
        extractionStatus: 'ready' as const,
      },
      {
        id: 'sample-report-labs',
        name: 'illustrative-lab-results.pdf',
        url: '/sample/illustrative-lab-results.pdf',
        type: 'pdf' as const,
        uploadedAt: '2026-03-14T10:42:00.000Z',
        ocrText: 'Lab results:\nGlucose: 104 mg/dL\nHbA1c: 5.8%\nCalcium: 9.1 mg/dL\nHemoglobin: 14.1 g/dL',
        extractionStatus: 'ready' as const,
      },
      {
        id: 'sample-report-followup',
        name: 'illustrative-follow-up-report.pdf',
        url: '/sample/illustrative-follow-up-report.pdf',
        type: 'pdf' as const,
        uploadedAt: '2026-03-14T11:06:00.000Z',
        ocrText: 'Findings: Follow-up imaging notes stable alignment of the right wrist.\nTreatment: Splint use and follow-up imaging are documented.\nReferral: Orthopaedic follow-up recorded.',
        extractionStatus: 'ready' as const,
      },
    ],
    files: 3,
    category: 'hospital',
    needsReview: true,
    thumbnail: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400&q=80',
  },
  {
    id: 'rec-2',
    hospital: 'Apollo Hospitals, Jubilee Hills',
    date: '02 Jan 2026',
    doctor: 'Dr. Kiran Rao',
    reason: 'Annual health checkup',
    files: 4,
    category: 'hospital',
    needsReview: false,
    thumbnail: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&q=80',
  },
  {
    id: 'rec-3',
    hospital: 'Thyrocare Lab',
    date: '18 Nov 2025',
    doctor: '',
    reason: 'Blood panel',
    demoRecord: true,
    ocrText: 'Lab results:\nGlucose: 92 mg/dL\nHemoglobin: 14.2 g/dL\nPlatelets: 245,000 /µL',
    files: 2,
    category: 'lab',
    needsReview: true,
    thumbnail: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&q=80',
  },
  {
    id: 'rec-4',
    hospital: 'Clove Dental, Banjara Hills',
    date: '05 Oct 2025',
    doctor: 'Dr. Priya Sharma',
    reason: 'Root canal',
    files: 3,
    category: 'dental',
    needsReview: false,
    thumbnail: 'https://images.unsplash.com/photo-1588776814546-1ffedea44ae5?w=400&q=80',
  },
  {
    id: 'rec-5',
    hospital: "Dr. Agarwal's Eye Hospital",
    date: '22 Aug 2025',
    doctor: 'Dr. Suresh Iyer',
    reason: 'Myopia review',
    files: 2,
    category: 'eye',
    needsReview: false,
    thumbnail: 'https://images.unsplash.com/photo-1512678080530-7760d81faba6?w=400&q=80',
  },
  {
    id: 'rec-6',
    hospital: 'Care Hospital, Nampally',
    date: '10 Jul 2025',
    doctor: 'Dr. Ramesh Gupta',
    reason: 'Hypertension follow-up',
    files: 5,
    category: 'hospital',
    needsReview: false,
    thumbnail: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=400&q=80',
  },
  {
    id: 'rec-7',
    hospital: 'Star Hospitals, Banjara Hills',
    date: '03 May 2025',
    doctor: 'Dr. Meena Krishnan',
    reason: 'Gastritis',
    files: 3,
    category: 'hospital',
    needsReview: false,
    thumbnail: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400&q=80',
  },
]

// Demo-only family document entries so member-specific record views can be
// previewed before records storage and family ownership are connected.
export const FAMILY_RECORDS = [
  { id: 'fam-lakshmi-1', personId: FAMILY_MEMBERS[0].id, personName: FAMILY_MEMBERS[0].name, hospital: 'Family archive · demo', date: 'Sample · 10 Nov 2025', doctor: '', reason: 'Visit summary', files: 1, category: 'hospital', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-lakshmi-2', personId: FAMILY_MEMBERS[0].id, personName: FAMILY_MEMBERS[0].name, hospital: 'Family archive · demo', date: 'Sample · 04 Nov 2025', doctor: '', reason: 'Lab report', files: 1, category: 'lab', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-lakshmi-3', personId: FAMILY_MEMBERS[0].id, personName: FAMILY_MEMBERS[0].name, hospital: 'Family archive · demo', date: 'Sample · 28 Oct 2025', doctor: '', reason: 'Prescription', files: 1, category: 'prescription', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-lakshmi-4', personId: FAMILY_MEMBERS[0].id, personName: FAMILY_MEMBERS[0].name, hospital: 'Family archive · demo', date: 'Sample · 16 Oct 2025', doctor: '', reason: 'Dental record', files: 1, category: 'dental', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-lakshmi-5', personId: FAMILY_MEMBERS[0].id, personName: FAMILY_MEMBERS[0].name, hospital: 'Family archive · demo', date: 'Sample · 02 Oct 2025', doctor: '', reason: 'Eye care record', files: 1, category: 'eye', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-suresh-1', personId: FAMILY_MEMBERS[1].id, personName: FAMILY_MEMBERS[1].name, hospital: 'Family archive · demo', date: 'Sample · 22 Sep 2025', doctor: '', reason: 'Visit summary', files: 1, category: 'hospital', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-suresh-2', personId: FAMILY_MEMBERS[1].id, personName: FAMILY_MEMBERS[1].name, hospital: 'Family archive · demo', date: 'Sample · 12 Sep 2025', doctor: '', reason: 'Lab report', files: 1, category: 'lab', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-suresh-3', personId: FAMILY_MEMBERS[1].id, personName: FAMILY_MEMBERS[1].name, hospital: 'Family archive · demo', date: 'Sample · 02 Sep 2025', doctor: '', reason: 'Prescription', files: 1, category: 'prescription', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-priya-1', personId: FAMILY_MEMBERS[2].id, personName: FAMILY_MEMBERS[2].name, hospital: 'Family archive · demo', date: 'Sample · 05 Oct 2025', doctor: '', reason: 'Visit summary', files: 1, category: 'hospital', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-priya-2', personId: FAMILY_MEMBERS[2].id, personName: FAMILY_MEMBERS[2].name, hospital: 'Family archive · demo', date: 'Sample · 25 Sep 2025', doctor: '', reason: 'Dental record', files: 1, category: 'dental', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-priya-3', personId: FAMILY_MEMBERS[2].id, personName: FAMILY_MEMBERS[2].name, hospital: 'Family archive · demo', date: 'Sample · 12 Sep 2025', doctor: '', reason: 'Lab report', files: 1, category: 'lab', needsReview: false, thumbnail: '', demoRecord: true },
  { id: 'fam-priya-4', personId: FAMILY_MEMBERS[2].id, personName: FAMILY_MEMBERS[2].name, hospital: 'Family archive · demo', date: 'Sample · 28 Aug 2025', doctor: '', reason: 'Prescription', files: 1, category: 'prescription', needsReview: false, thumbnail: '', demoRecord: true },
]

export const PRESCRIPTIONS = [
  {
    id: 'presc-1',
    hospital: 'Yashoda Hospitals',
    date: '14 Mar 2026',
    doctor: 'Dr. Anjali Reddy',
    reason: 'Post-fracture meds',
    files: 1,
    category: 'prescription',
    needsReview: false,
    thumbnail: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
  },
]

export const DOCTORS = [
  {
    id: 'doc-1',
    name: 'Dr. Anjali Reddy',
    qualifications: 'MBBS, MD (Dermatology)',
    specialty: ['Dermatology'],
    hospital: 'Yashoda Hospitals',
    location: 'Secunderabad',
    distance: '1.2 km',
    phone: '+91 40 2345 6789',
    email: 'anjali.reddy@yashodahospitals.com',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&q=80',
  },
  {
    id: 'doc-2',
    name: 'Dr. Kiran Rao',
    qualifications: 'MBBS, MS (Orthopaedics)',
    specialty: ['Orthopaedics'],
    hospital: 'Apollo Hospitals',
    location: 'Jubilee Hills',
    distance: '3.1 km',
    phone: '+91 40 2222 1111',
    email: 'kiran.rao@apollohospitals.com',
    photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80',
  },
  {
    id: 'doc-3',
    name: 'Dr. Priya Sharma',
    qualifications: 'BDS, MDS (Endodontics)',
    specialty: ['Dental'],
    hospital: 'Clove Dental',
    location: 'Banjara Hills',
    distance: '2.4 km',
    phone: '+91 40 3333 4444',
    email: 'priya.sharma@clovedental.in',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&q=80',
  },
  {
    id: 'doc-4',
    name: 'Dr. Suresh Iyer',
    qualifications: 'MBBS, MS (Ophthalmology)',
    specialty: ['Eye care'],
    hospital: "Dr. Agarwal's Eye Hospital",
    location: 'Himayatnagar',
    distance: '4.0 km',
    phone: '+91 40 5555 6666',
    email: 'suresh.iyer@dragarwal.com',
    photo: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&q=80',
  },
  {
    id: 'doc-5',
    name: 'Dr. Ramesh Gupta',
    qualifications: 'MBBS, MD (Cardiology)',
    specialty: ['Cardiology'],
    hospital: 'Care Hospital',
    location: 'Nampally',
    distance: '5.6 km',
    phone: '+91 40 7777 8888',
    email: 'ramesh.gupta@carehospitals.in',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
  },
  {
    id: 'doc-6',
    name: 'Dr. Meena Krishnan',
    qualifications: 'MBBS, MD (General Medicine)',
    specialty: ['General medicine'],
    hospital: 'Star Hospitals',
    location: 'Banjara Hills',
    distance: '2.9 km',
    phone: '+91 40 9999 0000',
    email: 'meena.krishnan@starhospitals.in',
    photo: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=400&q=80',
  },
  {
    id: 'doc-7',
    name: 'Dr. Arun Verma',
    qualifications: 'MBBS, MS (Orthopaedics), Fellowship (Sports Medicine)',
    specialty: ['Orthopaedics', 'Sports medicine'],
    hospital: 'KIMS Hospital',
    location: 'Secunderabad',
    distance: '6.2 km',
    phone: '+91 40 1111 2222',
    email: 'arun.verma@kimshospitals.com',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&q=80',
  },
  {
    id: 'doc-8',
    name: 'Dr. Fatima Sheikh',
    qualifications: 'MBBS, MD (Orthopaedics)',
    specialty: ['Orthopaedics'],
    hospital: 'Yashoda Hospitals',
    location: 'Secunderabad',
    distance: '1.4 km',
    phone: '+91 40 3344 5566',
    email: 'fatima.sheikh@yashodahospitals.com',
    photo: 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?w=400&q=80',
  },
  {
    id: 'doc-9',
    name: 'Dr. Kavitha Rao',
    qualifications: 'MBBS, MD (Paediatrics)',
    specialty: ['Paediatrics', 'Child care'],
    hospital: "Rainbow Children's Hospital",
    location: 'Banjara Hills',
    distance: '2.1 km',
    phone: '+91 40 4455 6677',
    email: 'kavitha.rao@rainbowhospitals.in',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&q=80',
  },
  {
    id: 'doc-10',
    name: 'Dr. Vikram Nair',
    qualifications: 'MBBS, DCH, DNB (Paediatrics)',
    specialty: ['Paediatrics', 'Child care'],
    hospital: 'Fernandez Hospital',
    location: 'Hyderguda',
    distance: '3.8 km',
    phone: '+91 40 6677 8899',
    email: 'vikram.nair@fernandez.foundation',
    photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80',
  },
]

export const HISTORY_ENTRIES = [
  {
    id: 'h-1',
    recordId: 'rec-1',
    doctor: DOCTORS[0],
    hospital: 'Yashoda Hospitals, Secunderabad',
    recordName: 'Yashoda Hospitals — 14 Mar (6 files)',
    reason: 'Fracture — right wrist',
    visitDate: '14 Mar 2026',
    addedOn: '14 Mar 2026, 02:41 PM',
    addedBy: 'You',
    needsReview: false,
    dateHeading: '14 Mar 2026',
  },
  {
    id: 'h-2',
    recordId: 'rec-3',
    doctor: null,
    hospital: 'Thyrocare Lab',
    recordName: 'Thyrocare Lab — 18 Nov 2025 (2 files)',
    reason: 'Blood panel',
    visitDate: '18 Nov 2025',
    addedOn: '18 Nov 2025, 10:15 AM',
    addedBy: 'You',
    needsReview: true,
    dateHeading: '18 Nov 2025',
  },
  {
    id: 'h-3',
    recordId: 'rec-2',
    doctor: DOCTORS[1],
    hospital: 'Apollo Hospitals, Jubilee Hills',
    recordName: 'Apollo Hospitals — 02 Jan 2026 (4 files)',
    reason: 'Annual health checkup',
    visitDate: '02 Jan 2026',
    addedOn: '02 Jan 2026, 09:00 AM',
    addedBy: 'You',
    needsReview: false,
    dateHeading: '02 Jan 2026',
  },
  {
    id: 'h-4',
    recordId: 'rec-4',
    doctor: DOCTORS[2],
    hospital: 'Clove Dental, Banjara Hills',
    recordName: 'Clove Dental — 05 Oct 2025 (3 files)',
    reason: 'Root canal',
    visitDate: '05 Oct 2025',
    addedOn: '05 Oct 2025, 03:20 PM',
    addedBy: 'You',
    needsReview: false,
    dateHeading: '05 Oct 2025',
  },
]

export const PAST_AI_QUESTIONS = [
  { q: 'My knee has been paining after the fracture', date: 'Today' },
  { q: 'When is my next check-up?', date: '20 Nov 2025' },
  { q: 'Explain my Ibuprofen dosage', date: '15 Nov 2025' },
]

// ─── OP BOOKING CONFIG (REGISTERED HOSPITALS & DOCTORS ONLY) ────────────────
export type OPMode = 'offline' | 'online'

export const OP_PLATFORM_FEE_INR = 49

export const OP_TIME_SLOTS = {
  Morning:   ['09:30 AM', '10:15 AM', '11:00 AM', '11:45 AM'],
  Afternoon: ['02:00 PM', '02:45 PM', '03:30 PM'],
  Evening:   ['05:00 PM', '05:45 PM', '06:30 PM'],
} as const

export const DOCTOR_OP_META: Record<
  string,
  { consultationFee: number; supportsOnline: boolean; supportsOffline: boolean }
> = {
  'doc-1':  { consultationFee: 600, supportsOnline: true,  supportsOffline: true },
  'doc-2':  { consultationFee: 750, supportsOnline: true,  supportsOffline: true },
  'doc-3':  { consultationFee: 500, supportsOnline: false, supportsOffline: true }, // Dental in-person procedure
  'doc-4':  { consultationFee: 550, supportsOnline: true,  supportsOffline: true },
  'doc-5':  { consultationFee: 850, supportsOnline: true,  supportsOffline: true },
  'doc-6':  { consultationFee: 450, supportsOnline: true,  supportsOffline: true },
  'doc-7':  { consultationFee: 800, supportsOnline: true,  supportsOffline: true },
  'doc-8':  { consultationFee: 700, supportsOnline: true,  supportsOffline: true },
  'doc-9':  { consultationFee: 600, supportsOnline: true,  supportsOffline: true },
  'doc-10': { consultationFee: 650, supportsOnline: true,  supportsOffline: true },
}

export interface OPBooking {
  id: string
  mode: OPMode
  doctorId: string
  doctorName: string
  specialty: string
  hospital: string
  location: string
  patientName: string
  dateLabel: string
  timeSlot: string
  reason: string
  consultationFee: number
  platformFee: number
  totalPayable: number
  status: 'Payment pending' | 'Confirmed'
}
