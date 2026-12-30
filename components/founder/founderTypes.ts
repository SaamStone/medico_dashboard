export type FounderNavPage = 'Overview' | 'Patients' | 'Ad runners' | 'Discounts' | 'Audit log' | 'Settings'

export type PatientPlan = 'Basic' | 'Care' | 'Family Care'
export type PatientStatus = 'Active' | 'Inactive' | 'Suspended'
export type AccountType = 'Owner' | 'Family member'

export type SupportAccessState = 'none' | 'Waiting for patient approval' | 'Approved' | 'Declined'

export interface LinkedFamilyMember {
  chrakaId: string
  relationship: string
  status: 'accepted' | 'pending'
}

export interface PatientEvent {
  id: string
  timestamp: string
  type: 'Record added' | 'File uploaded' | 'AI question asked' | 'Doctor viewed' | 'Share link created' | 'Account signed in' | 'Plan changed' | 'Status changed' | 'Account edited'
}

export interface SupportTicket {
  id: string
  subject: string
  status: 'Open' | 'Resolved'
  updatedAt: string
}

export interface TechnicalDiagnostics {
  uploadErrors: number
  lastErrorDetail: string
  totalFileSizeMB: number
  syncStatus: 'Synced' | 'Delayed' | 'Retry queued'
  lastSyncAt: string
}

export interface FounderPatient {
  id: string // format: CHK XXXX XXXX
  name: string
  dob: string
  phoneMasked: string
  phoneFull: string
  emailMasked: string
  emailFull: string
  verified: boolean
  plan: PatientPlan
  planStartDate: string
  renewalDate: string
  planHistory: { change: string; date: string }[]
  accountType: AccountType
  ownerId?: string
  familyCount: number
  familySlotLimit: number
  linkedMembers: LinkedFamilyMember[]
  joinedDate: string
  joinedSort: number
  lastActive: string
  lastActiveDaysAgo: number
  recordsCount: number
  filesUploaded: number
  aiQuestionsAsked: number
  doctorsViewed: number
  sharesCreated: number
  logins30d: number
  storageUsedGB: number
  storageLimitGB: number
  status: PatientStatus
  activity30d: number[]
  recentEvents: PatientEvent[]
  supportTickets: SupportTicket[]
  supportAccess: {
    state: SupportAccessState
    reason?: string
    duration?: '1 hour' | '24 hours'
    approvedUntil?: string
  }
  diagnostics: TechnicalDiagnostics
}

export type AdvertiserType = 'Clinic' | 'Lab' | 'Pharmacy' | 'Wellness' | 'Other'
export type AdvertiserStatus = 'Pending' | 'Verified' | 'Suspended'

export interface AdvertiserInvoice {
  id: string
  date: string
  amount: number
  status: 'Paid' | 'Unpaid' | 'Overdue'
}

export interface Advertiser {
  id: string // format: ADV XXXX
  businessName: string
  type: AdvertiserType
  contactPerson: string
  phone: string
  email: string
  city: string
  website: string
  verificationDocName?: string
  status: AdvertiserStatus
  businessVerified: boolean
  contactVerified: boolean
  termsAccepted: boolean
  totalSpend: number
  joinedDate: string
  notes: string
  spendHistory: { month: string; amount: number }[]
  invoices: AdvertiserInvoice[]
}

export type CampaignPlacement = 'Records banner' | 'Doctors banner' | 'Both'
export type CampaignStatus = 'Draft' | 'In review' | 'Approved' | 'Live' | 'Paused' | 'Ended' | 'Rejected'

export interface Campaign {
  id: string // format: CMP XXXX
  name: string
  advertiserId: string
  advertiserName: string
  placement: CampaignPlacement
  startDate: string // DD MMM YYYY
  endDate: string   // DD MMM YYYY
  runDays?: number  // configured duration in days
  slidePosition: number // 1 to 10
  status: CampaignStatus
  impressions: number
  clicks: number
  fee: number
  paymentStatus: 'Paid' | 'Unpaid' | 'Overdue'
  headline: string
  description: string
  buttonLabel: string
  destinationLink: string
  bgColor: string
  imageUrl?: string
  mediaUrl?: string
  htmlContent?: string
  mediaFileName?: string
  mediaType?: 'card' | 'image' | 'video' | 'html'
  objectFit?: 'cover' | 'contain'
  showOverlayText?: boolean
  durationSec?: number
  rejectionReason?: string
  timeline: { label: string; time: string }[]
  dailySeries: { label: string; impressions: number; clicks: number }[]
}

export type AuditActionType =
  | 'Patient status'
  | 'Contact reveal'
  | 'Support access'
  | 'Ad review'
  | 'Advertiser action'
  | 'Campaign action'
  | 'Export'
  | 'Settings change'
  | 'Team change'

export interface AuditLogEntry {
  id: string
  time: string
  actor: string
  actionType: AuditActionType
  action: string
  target: string
  reason: string
  result: 'Success' | 'Rejected' | 'Pending' | 'Declined'
}

export type TeamRole = 'Founder' | 'Support' | 'Ad manager' | 'Viewer'

export interface TeamMember {
  id: string
  name: string
  email: string
  role: TeamRole
  status: 'Active' | 'Disabled'
  lastActive: string
}

export interface PlanPricingConfig {
  id: 'basic' | 'care' | 'family-care'
  name: PatientPlan
  monthlyPrice: number
  yearlyPrice: number
  storageLimitGB: number
  aiIncluded: boolean
  familySlots: number
  features: string[]
}

export interface DataRequestItem {
  id: string
  requestDate: string
  patientId: string
  type: 'Download' | 'Deletion'
  status: 'New' | 'In progress' | 'Completed'
  dueDate: string
}

export interface FounderSettingsState {
  profile: {
    name: string
    email: string
    phone: string
    photoInitials: string
    language: 'English' | 'Telugu' | 'Hindi'
    timezone: string
    dateFormat: 'DD MMM YYYY'
    currency: 'INR'
  }
  security: {
    twoFactorRequired: boolean
    twoFactorMethod: 'Authenticator app' | 'Backup codes'
    loginAlerts: boolean
    sessions: { id: string; device: string; location: string; lastSeen: string; current?: boolean }[]
    signInHistory: { time: string; device: string; location: string; result: 'Success' | 'Blocked' }[]
  }
  team: TeamMember[]
  plansPricing: {
    plans: PlanPricingConfig[]
    applyOnRenewal: boolean
  }
  adSettings: {
    slotsPerPlacement: number
    rotationSeconds: number
    recommendedImageSize: string
    rateCard: { placement: string; slot1: number; slot2: number; slot3: number; slot4: number; slot5: number }[]
    adRulesText: string
    blockedCategories: string[]
    reviewChecklist: string[]
    neverTargetMedicalData: true // locked ON
  }
  notifications: {
    id: string
    label: string
    email: boolean
    inApp: boolean
  }[]
  dataPrivacy: {
    deletedRetentionDays: number
    auditRetentionYears: number
    privacyNoticeText: string
    versionHistory: { version: string; updatedAt: string; summary: string }[]
    dataRequests: DataRequestItem[]
  }
  branding: {
    productName: string
    logoName: string
    supportEmail: string
    supportPhone: string
    sharedFooterText: string
  }
}

export interface DisplayToggleState {
  recordsEnabled: boolean
  doctorsEnabled: boolean
}

export type PaymentSourceType =
  | 'Patient · Plan'
  | 'Patient · OP Fee'
  | 'Doctor / Hospital · Ad Promotion'

export interface PaymentRecord {
  id: string // e.g., PAY 9041
  date: string // DD MMM YYYY
  source: PaymentSourceType
  payerName: string
  payerId: string // CHR ID, DOC/HOSP ID, or ADV ID
  referenceId: string // Plan name, OP ID, or CMP ID
  description: string
  amount: number
  status: 'Paid' | 'Pending' | 'Overdue'
  method: 'UPI' | 'Card' | 'Netbanking' | 'Wallet' | 'Manual Entry'
  addedManually?: boolean
}
