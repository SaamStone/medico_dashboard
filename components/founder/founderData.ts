import type {
  FounderPatient,
  Advertiser,
  Campaign,
  AuditLogEntry,
  FounderSettingsState,
  PatientPlan,
  PatientStatus,
  AccountType,
  LinkedFamilyMember,
  DisplayToggleState,
  PaymentRecord,
} from './founderTypes'
import type { BannerSlide } from '../dashboard/data'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function formatFounderNow(): string {
  const now = new Date()
  const day = String(now.getDate()).padStart(2, '0')
  const mon = MONTHS[now.getMonth()]
  const yr = now.getFullYear()
  let h = now.getHours()
  const m = String(now.getMinutes()).padStart(2, '0')
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  return `${day} ${mon} ${yr}, ${String(h).padStart(2, '0')}:${m} ${ampm}`
}

export function formatDateDDMMMYYYY(isoOrDate: Date | string): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate
  if (Number.isNaN(d.getTime())) return String(isoOrDate)
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

function makeMaskEmail(email: string): string {
  const [local, domain] = email.split('@')
  if (!domain) return email
  return `${local[0]}••••@${domain}`
}

function makeMaskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  const tail = digits.slice(-2)
  const head = digits.slice(2, 4) || '98'
  return `+91 ${head}XXX XXX${tail}`
}

const PLAN_LIMITS: Record<PatientPlan, { storage: number; slots: number }> = {
  Basic:         { storage: 1,  slots: 1 },
  Care:          { storage: 10, slots: 1 },
  'Family Care': { storage: 50, slots: 5 },
}

interface RawPatientSeed {
  id: string
  name: string
  dob: string
  phone: string
  email: string
  verified: boolean
  plan: PatientPlan
  accountType: AccountType
  ownerId?: string
  familyCount: number
  joinedDate: string
  joinedSort: number
  lastActive: string
  lastActiveDaysAgo: number
  recordsCount: number
  storageUsedGB: number
  status: PatientStatus
  nearLimit?: boolean
  failedUpload?: boolean
}

const RAW_SEEDS: RawPatientSeed[] = [
  { id: 'CHK 4821 7390', name: 'Ravi Kumar', dob: '12 May 1988', phone: '+91 96123 44534', email: 'ravi.kumar@gmail.com', verified: true, plan: 'Family Care', accountType: 'Owner', familyCount: 4, joinedDate: '14 Jan 2024', joinedSort: 20240114, lastActive: 'Today, 09:42 AM', lastActiveDaysAgo: 0, recordsCount: 7, storageUsedGB: 2.1, status: 'Active' },
  { id: 'CHK 5134 8821', name: 'Lakshmi Ravi', dob: '14 Jun 1958', phone: '+91 98490 11222', email: 'lakshmi.ravi@gmail.com', verified: true, plan: 'Family Care', accountType: 'Family member', ownerId: 'CHK 4821 7390', familyCount: 0, joinedDate: '03 Mar 2024', joinedSort: 20240303, lastActive: 'Yesterday, 06:15 PM', lastActiveDaysAgo: 1, recordsCount: 5, storageUsedGB: 1.4, status: 'Active' },
  { id: 'CHK 6209 3147', name: 'Suresh Ravi', dob: '03 Mar 1955', phone: '+91 94401 33488', email: 'suresh.ravi@gmail.com', verified: true, plan: 'Family Care', accountType: 'Family member', ownerId: 'CHK 4821 7390', familyCount: 0, joinedDate: '03 Mar 2024', joinedSort: 20240303, lastActive: '3 days ago', lastActiveDaysAgo: 3, recordsCount: 3, storageUsedGB: 0.9, status: 'Active' },
  { id: 'CHK 7843 1065', name: 'Priya Ravi', dob: '22 Sep 1990', phone: '+91 91774 22155', email: 'priya.ravi@gmail.com', verified: true, plan: 'Family Care', accountType: 'Family member', ownerId: 'CHK 4821 7390', familyCount: 0, joinedDate: '12 Apr 2024', joinedSort: 20240412, lastActive: 'Today, 11:05 AM', lastActiveDaysAgo: 0, recordsCount: 4, storageUsedGB: 1.2, status: 'Active' },
  { id: 'CHK 3910 5542', name: 'Ananya Deshmukh', dob: '18 Nov 1992', phone: '+91 98480 65119', email: 'ananya.d@outlook.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '21 Feb 2024', joinedSort: 20240221, lastActive: 'Today, 08:20 AM', lastActiveDaysAgo: 0, recordsCount: 14, storageUsedGB: 9.2, status: 'Active', nearLimit: true },
  { id: 'CHK 2048 9173', name: 'Karthikeya Reddy', dob: '07 Aug 1984', phone: '+91 99890 41207', email: 'karthik.reddy@gmail.com', verified: true, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '19 May 2024', joinedSort: 20240519, lastActive: '2 days ago', lastActiveDaysAgo: 2, recordsCount: 9, storageUsedGB: 0.94, status: 'Active', nearLimit: true, failedUpload: true },
  { id: 'CHK 6612 4098', name: 'Meenakshi Sundaram', dob: '29 Dec 1979', phone: '+91 97012 88340', email: 'meenakshi.s@yahoo.co.in', verified: true, plan: 'Family Care', accountType: 'Owner', familyCount: 3, joinedDate: '08 Jun 2024', joinedSort: 20240608, lastActive: 'Today, 07:55 AM', lastActiveDaysAgo: 0, recordsCount: 18, storageUsedGB: 11.4, status: 'Active' },
  { id: 'CHK 6612 4099', name: 'Raghav Sundaram', dob: '11 Feb 1977', phone: '+91 97012 88341', email: 'raghav.s@yahoo.co.in', verified: true, plan: 'Family Care', accountType: 'Family member', ownerId: 'CHK 6612 4098', familyCount: 0, joinedDate: '09 Jun 2024', joinedSort: 20240609, lastActive: '4 days ago', lastActiveDaysAgo: 4, recordsCount: 6, storageUsedGB: 2.8, status: 'Active' },
  { id: 'CHK 6612 4100', name: 'Divya Sundaram', dob: '05 Jul 2012', phone: '+91 97012 88342', email: 'divya.s@yahoo.co.in', verified: false, plan: 'Family Care', accountType: 'Family member', ownerId: 'CHK 6612 4098', familyCount: 0, joinedDate: '09 Jun 2024', joinedSort: 20240609, lastActive: '12 days ago', lastActiveDaysAgo: 12, recordsCount: 4, storageUsedGB: 1.5, status: 'Active' },
  { id: 'CHK 8451 2290', name: 'Mohammed Irfan Ali', dob: '16 Apr 1986', phone: '+91 93910 77823', email: 'irfan.ali@gmail.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '14 Jul 2024', joinedSort: 20240714, lastActive: 'Yesterday, 03:40 PM', lastActiveDaysAgo: 1, recordsCount: 11, storageUsedGB: 6.4, status: 'Active' },
  { id: 'CHK 5590 1124', name: 'Sneha Kulkarni', dob: '25 Oct 1995', phone: '+91 90001 55210', email: 'sneha.kulkarni@gmail.com', verified: true, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '02 Aug 2024', joinedSort: 20240802, lastActive: 'Yesterday, 09:10 PM', lastActiveDaysAgo: 1, recordsCount: 8, storageUsedGB: 0.91, status: 'Active', nearLimit: true },
  { id: 'CHK 7732 8841', name: 'Venkateshwar Rao P', dob: '09 Jan 1964', phone: '+91 94901 66712', email: 'venkat.rao@gmail.com', verified: true, plan: 'Family Care', accountType: 'Owner', familyCount: 2, joinedDate: '18 Aug 2024', joinedSort: 20240818, lastActive: 'Today, 10:12 AM', lastActiveDaysAgo: 0, recordsCount: 22, storageUsedGB: 14.8, status: 'Active' },
  { id: 'CHK 7732 8842', name: 'Padma Rao P', dob: '14 Mar 1969', phone: '+91 94901 66713', email: 'padma.rao@gmail.com', verified: true, plan: 'Family Care', accountType: 'Family member', ownerId: 'CHK 7732 8841', familyCount: 0, joinedDate: '19 Aug 2024', joinedSort: 20240819, lastActive: '6 days ago', lastActiveDaysAgo: 6, recordsCount: 9, storageUsedGB: 3.1, status: 'Active' },
  { id: 'CHK 9120 3384', name: 'Siddharth Malhotra', dob: '30 Jun 1991', phone: '+91 98660 32109', email: 'sid.malhotra@gmail.com', verified: false, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '04 Sep 2024', joinedSort: 20240904, lastActive: '42 days ago', lastActiveDaysAgo: 42, recordsCount: 2, storageUsedGB: 0.2, status: 'Inactive' },
  { id: 'CHK 3340 6618', name: 'Nandini Nair', dob: '19 Nov 1989', phone: '+91 95502 44819', email: 'nandini.nair@icloud.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '22 Sep 2024', joinedSort: 20240922, lastActive: '2 days ago', lastActiveDaysAgo: 2, recordsCount: 15, storageUsedGB: 9.4, status: 'Active', nearLimit: true, failedUpload: true },
  { id: 'CHK 4419 7702', name: 'Pranav Joshi', dob: '02 Feb 1994', phone: '+91 98850 19284', email: 'pranav.joshi@gmail.com', verified: true, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '11 Oct 2024', joinedSort: 20241011, lastActive: '5 days ago', lastActiveDaysAgo: 5, recordsCount: 5, storageUsedGB: 0.45, status: 'Active' },
  { id: 'CHK 1189 4520', name: 'Zoya Begum', dob: '27 May 1987', phone: '+91 96661 80432', email: 'zoya.begum@gmail.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '29 Oct 2024', joinedSort: 20241029, lastActive: 'Today, 06:50 AM', lastActiveDaysAgo: 0, recordsCount: 12, storageUsedGB: 5.7, status: 'Active' },
  { id: 'CHK 6029 8840', name: 'Harish Chandra Goud', dob: '15 Aug 1974', phone: '+91 98495 77102', email: 'harish.goud@gmail.com', verified: true, plan: 'Family Care', accountType: 'Owner', familyCount: 3, joinedDate: '15 Nov 2024', joinedSort: 20241115, lastActive: '3 days ago', lastActiveDaysAgo: 3, recordsCount: 19, storageUsedGB: 45.8, status: 'Active', nearLimit: true },
  { id: 'CHK 6029 8841', name: 'Swapna Goud', dob: '20 Jan 1978', phone: '+91 98495 77103', email: 'swapna.goud@gmail.com', verified: true, plan: 'Family Care', accountType: 'Family member', ownerId: 'CHK 6029 8840', familyCount: 0, joinedDate: '16 Nov 2024', joinedSort: 20241116, lastActive: '8 days ago', lastActiveDaysAgo: 8, recordsCount: 7, storageUsedGB: 4.1, status: 'Active' },
  { id: 'CHK 6029 8842', name: 'Aarav Goud', dob: '11 Sep 2016', phone: '+91 98495 77104', email: 'aarav.goud@gmail.com', verified: false, plan: 'Family Care', accountType: 'Family member', ownerId: 'CHK 6029 8840', familyCount: 0, joinedDate: '16 Nov 2024', joinedSort: 20241116, lastActive: '15 days ago', lastActiveDaysAgo: 15, recordsCount: 3, storageUsedGB: 0.8, status: 'Active' },
  { id: 'CHK 2274 9012', name: 'Deepika Sharma', dob: '08 Dec 1993', phone: '+91 97045 61209', email: 'deepika.sharma@gmail.com', verified: true, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '02 Dec 2024', joinedSort: 20241202, lastActive: 'Today, 12:15 PM', lastActiveDaysAgo: 0, recordsCount: 6, storageUsedGB: 0.92, status: 'Active', nearLimit: true },
  { id: 'CHK 8810 3471', name: 'Sandeep Chatterjee', dob: '17 Jul 1981', phone: '+91 99081 55329', email: 'sandeep.c@gmail.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '19 Dec 2024', joinedSort: 20241219, lastActive: '9 days ago', lastActiveDaysAgo: 9, recordsCount: 10, storageUsedGB: 4.3, status: 'Active' },
  { id: 'CHK 3102 6649', name: 'Keerthi Varma', dob: '04 Apr 1996', phone: '+91 91003 44291', email: 'keerthi.varma@gmail.com', verified: false, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '07 Jan 2025', joinedSort: 20250107, lastActive: '58 days ago', lastActiveDaysAgo: 58, recordsCount: 1, storageUsedGB: 0.08, status: 'Inactive' },
  { id: 'CHK 5492 1083', name: 'Nikhil Agarwal', dob: '23 Mar 1989', phone: '+91 98482 33018', email: 'nikhil.agarwal@gmail.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '25 Jan 2025', joinedSort: 20250125, lastActive: 'Yesterday, 04:05 PM', lastActiveDaysAgo: 1, recordsCount: 13, storageUsedGB: 9.1, status: 'Active', nearLimit: true, failedUpload: true },
  { id: 'CHK 7094 5521', name: 'Bhavana Sastry', dob: '13 Jun 1983', phone: '+91 94408 21904', email: 'bhavana.sastry@gmail.com', verified: true, plan: 'Family Care', accountType: 'Owner', familyCount: 2, joinedDate: '14 Feb 2025', joinedSort: 20250214, lastActive: 'Today, 09:05 AM', lastActiveDaysAgo: 0, recordsCount: 16, storageUsedGB: 19.2, status: 'Active' },
  { id: 'CHK 7094 5522', name: 'Madhav Sastry', dob: '28 Nov 1953', phone: '+91 94408 21905', email: 'madhav.sastry@gmail.com', verified: true, plan: 'Family Care', accountType: 'Family member', ownerId: 'CHK 7094 5521', familyCount: 0, joinedDate: '15 Feb 2025', joinedSort: 20250215, lastActive: '4 days ago', lastActiveDaysAgo: 4, recordsCount: 8, storageUsedGB: 3.6, status: 'Active' },
  { id: 'CHK 1940 8827', name: 'Rajeshwari Devi', dob: '10 Aug 1961', phone: '+91 98491 99201', email: 'rajeshwari.devi@gmail.com', verified: true, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '03 Mar 2025', joinedSort: 20250303, lastActive: '2 days ago', lastActiveDaysAgo: 2, recordsCount: 7, storageUsedGB: 0.95, status: 'Active', nearLimit: true },
  { id: 'CHK 4628 3319', name: 'Varun Tej K', dob: '21 Sep 1998', phone: '+91 90109 87412', email: 'varun.tej@gmail.com', verified: true, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '27 Mar 2025', joinedSort: 20250327, lastActive: '35 days ago', lastActiveDaysAgo: 35, recordsCount: 2, storageUsedGB: 0.14, status: 'Suspended' },
  { id: 'CHK 8301 7745', name: 'Ayesha Siddiqui', dob: '16 May 1991', phone: '+91 99492 31044', email: 'ayesha.siddiqui@gmail.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '18 Apr 2025', joinedSort: 20250418, lastActive: 'Today, 01:30 PM', lastActiveDaysAgo: 0, recordsCount: 11, storageUsedGB: 9.5, status: 'Active', nearLimit: true },
  { id: 'CHK 6723 9904', name: 'Srinivasulu Naidu', dob: '06 Oct 1972', phone: '+91 98481 67239', email: 'srinivas.naidu@gmail.com', verified: true, plan: 'Family Care', accountType: 'Owner', familyCount: 2, joinedDate: '09 May 2025', joinedSort: 20250509, lastActive: 'Yesterday, 07:45 PM', lastActiveDaysAgo: 1, recordsCount: 14, storageUsedGB: 46.2, status: 'Active', nearLimit: true, failedUpload: true },
  { id: 'CHK 6723 9905', name: 'Latha Naidu', dob: '12 Feb 1976', phone: '+91 98481 67240', email: 'latha.naidu@gmail.com', verified: true, plan: 'Family Care', accountType: 'Family member', ownerId: 'CHK 6723 9904', familyCount: 0, joinedDate: '10 May 2025', joinedSort: 20250510, lastActive: '7 days ago', lastActiveDaysAgo: 7, recordsCount: 5, storageUsedGB: 2.2, status: 'Active' },
  { id: 'CHK 5218 4407', name: 'Tarun Bhasin', dob: '30 Jan 1988', phone: '+91 98854 71290', email: 'tarun.bhasin@gmail.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '02 Jun 2025', joinedSort: 20250602, lastActive: '3 days ago', lastActiveDaysAgo: 3, recordsCount: 9, storageUsedGB: 3.9, status: 'Active' },
  { id: 'CHK 9540 1268', name: 'Pooja Deshpande', dob: '14 Jul 1994', phone: '+91 97015 33490', email: 'pooja.deshpande@gmail.com', verified: true, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '24 Jun 2025', joinedSort: 20250624, lastActive: 'Yesterday, 11:20 AM', lastActiveDaysAgo: 1, recordsCount: 6, storageUsedGB: 0.91, status: 'Active', nearLimit: true },
  { id: 'CHK 1472 6093', name: 'Gautam Menon', dob: '19 Dec 1985', phone: '+91 98492 50112', email: 'gautam.menon@gmail.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '19 Jul 2025', joinedSort: 20250719, lastActive: 'Today, 08:55 AM', lastActiveDaysAgo: 0, recordsCount: 10, storageUsedGB: 6.1, status: 'Active', failedUpload: true },
  { id: 'CHK 3894 2150', name: 'Shruti Hegde', dob: '05 Apr 1997', phone: '+91 91779 84023', email: 'shruti.hegde@gmail.com', verified: false, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '11 Aug 2025', joinedSort: 20250811, lastActive: '47 days ago', lastActiveDaysAgo: 47, recordsCount: 1, storageUsedGB: 0.05, status: 'Inactive' },
  { id: 'CHK 7415 8832', name: 'Mahesh Babu V', dob: '22 Mar 1980', phone: '+91 94402 78115', email: 'mahesh.v@gmail.com', verified: true, plan: 'Family Care', accountType: 'Owner', familyCount: 2, joinedDate: '04 Sep 2025', joinedSort: 20250904, lastActive: 'Today, 10:40 AM', lastActiveDaysAgo: 0, recordsCount: 13, storageUsedGB: 22.4, status: 'Active' },
  { id: 'CHK 2963 4418', name: 'Kavya Subramanian', dob: '09 Nov 1992', phone: '+91 99895 62310', email: 'kavya.s@gmail.com', verified: true, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '28 Oct 2025', joinedSort: 20251028, lastActive: '4 days ago', lastActiveDaysAgo: 4, recordsCount: 4, storageUsedGB: 0.93, status: 'Active', nearLimit: true },
  { id: 'CHK 8156 3309', name: 'Rohan Malhotra', dob: '17 Feb 1990', phone: '+91 98499 44120', email: 'rohan.m@gmail.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '16 Nov 2025', joinedSort: 20251116, lastActive: 'Yesterday, 05:15 PM', lastActiveDaysAgo: 1, recordsCount: 7, storageUsedGB: 3.4, status: 'Active' },
  { id: 'CHK 4092 7716', name: 'Swathi Reddy K', dob: '26 Aug 1995', phone: '+91 96668 12398', email: 'swathi.reddy@gmail.com', verified: true, plan: 'Basic', accountType: 'Owner', familyCount: 1, joinedDate: '02 Dec 2025', joinedSort: 20251202, lastActive: 'Today, 11:48 AM', lastActiveDaysAgo: 0, recordsCount: 3, storageUsedGB: 0.32, status: 'Active' },
  { id: 'CHK 6519 2044', name: 'Arvind Krishnan', dob: '01 May 1978', phone: '+91 98483 90876', email: 'arvind.k@gmail.com', verified: true, plan: 'Care', accountType: 'Owner', familyCount: 1, joinedDate: '11 Dec 2025', joinedSort: 20251211, lastActive: '19 days ago', lastActiveDaysAgo: 19, recordsCount: 4, storageUsedGB: 1.9, status: 'Suspended' },
]

export const INITIAL_PATIENTS: FounderPatient[] = RAW_SEEDS.map((s, idx) => {
  const limits = PLAN_LIMITS[s.plan]
  const linkedMembers: LinkedFamilyMember[] =
    s.accountType === 'Owner'
      ? RAW_SEEDS.filter((m) => m.ownerId === s.id).map((m) => ({
          chrakaId: m.id,
          relationship: m.id === 'CHK 5134 8821' ? 'Mother' : m.id === 'CHK 6209 3147' ? 'Father' : m.id === 'CHK 7843 1065' ? 'Spouse' : 'Family member',
          status: 'accepted',
        }))
      : []

  if (s.id === 'CHK 4821 7390') {
    linkedMembers.push({ chrakaId: 'CHK 7991 0412', relationship: 'Brother', status: 'pending' })
  }

  const activity30d = Array.from({ length: 30 }, (_, d) => {
    if (s.status === 'Suspended' || s.status === 'Inactive') return d % 9 === 0 ? 1 : 0
    return ((idx + d * 3) % 5 === 0 ? 3 : (idx + d) % 3 === 0 ? 2 : d % 2)
  })

  return {
    id: s.id,
    name: s.name,
    dob: s.dob,
    phoneMasked: makeMaskPhone(s.phone),
    phoneFull: s.phone,
    emailMasked: makeMaskEmail(s.email),
    emailFull: s.email,
    verified: s.verified,
    plan: s.plan,
    planStartDate: s.joinedDate,
    renewalDate: s.plan === 'Basic' ? '—' : '14 Jan 2027',
    planHistory:
      s.plan === 'Basic'
        ? [{ change: 'Joined on Basic', date: s.joinedDate }]
        : s.plan === 'Care'
        ? [
            { change: 'Joined on Basic', date: s.joinedDate },
            { change: 'Upgraded Basic to Care', date: '04 Nov 2025' },
          ]
        : [
            { change: 'Joined on Basic', date: s.joinedDate },
            { change: 'Upgraded Care to Family Care', date: '18 Dec 2025' },
          ],
    accountType: s.accountType,
    ownerId: s.ownerId,
    familyCount: s.familyCount,
    familySlotLimit: limits.slots,
    linkedMembers,
    joinedDate: s.joinedDate,
    joinedSort: s.joinedSort,
    lastActive: s.lastActive,
    lastActiveDaysAgo: s.lastActiveDaysAgo,
    recordsCount: s.recordsCount,
    filesUploaded: s.recordsCount * 2 + (idx % 4),
    aiQuestionsAsked: s.plan === 'Basic' ? 0 : 4 + (idx % 12),
    doctorsViewed: 2 + (idx % 9),
    sharesCreated: idx % 5,
    logins30d: s.status === 'Inactive' ? 0 : s.status === 'Suspended' ? 1 : 4 + (idx % 16),
    storageUsedGB: s.storageUsedGB,
    storageLimitGB: limits.storage,
    status: s.status,
    activity30d,
    recentEvents: [
      { id: `${s.id}-e1`, timestamp: s.lastActive, type: 'Account signed in' },
      { id: `${s.id}-e2`, timestamp: '3 days ago, 04:12 PM', type: 'Record added' },
      { id: `${s.id}-e3`, timestamp: '8 days ago, 11:25 AM', type: 'File uploaded' },
      ...(s.plan !== 'Basic'
        ? [{ id: `${s.id}-e4`, timestamp: '12 days ago, 06:40 PM', type: 'AI question asked' as const }]
        : []),
      { id: `${s.id}-e5`, timestamp: '18 days ago, 09:15 AM', type: 'Share link created' },
    ],
    supportTickets:
      s.failedUpload || idx % 4 === 0
        ? [
            {
              id: `TKT-${1040 + idx}`,
              subject: s.failedUpload ? 'PDF upload timed out on mobile network' : 'Question about storage billing cycle',
              status: s.failedUpload ? 'Open' : 'Resolved',
              updatedAt: 'Today, 10:15 AM',
            },
          ]
        : [],
    supportAccess: {
      state: 'none',
    },
    diagnostics: {
      uploadErrors: s.failedUpload ? 2 : 0,
      lastErrorDetail: s.failedUpload
        ? 'HTTP 408 upload timeout on 14.2 MB PDF packet (client retry succeeded on attempt 3)'
        : 'No recent upload errors recorded',
      totalFileSizeMB: Math.round(s.storageUsedGB * 1024),
      syncStatus: s.failedUpload ? 'Retry queued' : 'Synced',
      lastSyncAt: s.lastActive,
    },
  }
})

export const INITIAL_ADVERTISERS: Advertiser[] = [
  {
    id: 'ADV 3057',
    businessName: 'Thyrocare Diagnostics',
    type: 'Lab',
    contactPerson: 'Suresh Menon',
    phone: '+91 40 2789 4410',
    email: 'partners@thyrocare-hyd.in',
    city: 'Hyderabad',
    website: 'https://www.thyrocare.com',
    verificationDocName: 'thyrocare-gst-cert.pdf',
    status: 'Verified',
    businessVerified: true,
    contactVerified: true,
    termsAccepted: true,
    totalSpend: 185000,
    joinedDate: '12 Jan 2025',
    notes: 'Prefers Records banner slot #1 for preventive lab packages.',
    spendHistory: [
      { month: 'Jul', amount: 24000 },
      { month: 'Aug', amount: 28000 },
      { month: 'Sep', amount: 31000 },
      { month: 'Oct', amount: 34000 },
      { month: 'Nov', amount: 32000 },
      { month: 'Dec', amount: 36000 },
    ],
    invoices: [
      { id: 'INV-8812', date: '01 Dec 2026', amount: 36000, status: 'Paid' },
      { id: 'INV-8740', date: '01 Nov 2026', amount: 32000, status: 'Paid' },
    ],
  },
  {
    id: 'ADV 3104',
    businessName: 'Clove Dental Banjara Hills',
    type: 'Clinic',
    contactPerson: 'Dr. Rohit Bansal',
    phone: '+91 40 3311 2299',
    email: 'hyd.marketing@clovedental.in',
    city: 'Hyderabad',
    website: 'https://clovedental.in',
    verificationDocName: 'clove-clinic-reg.pdf',
    status: 'Verified',
    businessVerified: true,
    contactVerified: true,
    termsAccepted: true,
    totalSpend: 124000,
    joinedDate: '04 Feb 2025',
    notes: 'Walk-in dental checkup banners.',
    spendHistory: [
      { month: 'Jul', amount: 18000 },
      { month: 'Aug', amount: 19000 },
      { month: 'Sep', amount: 21000 },
      { month: 'Oct', amount: 22000 },
      { month: 'Nov', amount: 20000 },
      { month: 'Dec', amount: 24000 },
    ],
    invoices: [
      { id: 'INV-8815', date: '05 Dec 2026', amount: 24000, status: 'Paid' },
      { id: 'INV-8749', date: '05 Nov 2026', amount: 20000, status: 'Paid' },
    ],
  },
  {
    id: 'ADV 3142',
    businessName: "Dr. Agarwal's Eye Hospital",
    type: 'Clinic',
    contactPerson: 'Kavitha Subramanyam',
    phone: '+91 40 5512 9080',
    email: 'campaigns@dragarwal.com',
    city: 'Hyderabad',
    website: 'https://www.dragarwal.com',
    verificationDocName: 'agarwal-hyd-license.pdf',
    status: 'Verified',
    businessVerified: true,
    contactVerified: true,
    termsAccepted: true,
    totalSpend: 98000,
    joinedDate: '19 Mar 2025',
    notes: 'Seasonal LASIK screening campaigns.',
    spendHistory: [
      { month: 'Jul', amount: 14000 },
      { month: 'Aug', amount: 16000 },
      { month: 'Sep', amount: 15000 },
      { month: 'Oct', amount: 18000 },
      { month: 'Nov', amount: 17000 },
      { month: 'Dec', amount: 18000 },
    ],
    invoices: [
      { id: 'INV-8820', date: '03 Dec 2026', amount: 18000, status: 'Unpaid' },
      { id: 'INV-8761', date: '03 Nov 2026', amount: 17000, status: 'Paid' },
    ],
  },
  {
    id: 'ADV 3188',
    businessName: 'KIMS Hospitals Secunderabad',
    type: 'Clinic',
    contactPerson: 'Prakash Varma',
    phone: '+91 40 4488 5000',
    email: 'brand@kimshospitals.com',
    city: 'Hyderabad',
    website: 'https://www.kimshospitals.com',
    verificationDocName: 'kims-nabh-cert.pdf',
    status: 'Verified',
    businessVerified: true,
    contactVerified: true,
    termsAccepted: true,
    totalSpend: 210000,
    joinedDate: '10 Apr 2025',
    notes: 'Doctors banner primary sponsor.',
    spendHistory: [
      { month: 'Jul', amount: 30000 },
      { month: 'Aug', amount: 32000 },
      { month: 'Sep', amount: 35000 },
      { month: 'Oct', amount: 36000 },
      { month: 'Nov', amount: 37000 },
      { month: 'Dec', amount: 40000 },
    ],
    invoices: [
      { id: 'INV-8825', date: '01 Dec 2026', amount: 40000, status: 'Paid' },
    ],
  },
  {
    id: 'ADV 3219',
    businessName: 'Yashoda Hospitals Network',
    type: 'Clinic',
    contactPerson: 'Deepak Rao',
    phone: '+91 40 4567 4567',
    email: 'digital@yashodahospitals.com',
    city: 'Hyderabad',
    website: 'https://www.yashodahospitals.com',
    verificationDocName: 'yashoda-media-auth.pdf',
    status: 'Verified',
    businessVerified: true,
    contactVerified: true,
    termsAccepted: true,
    totalSpend: 164000,
    joinedDate: '02 May 2025',
    notes: 'Orthopaedic & sports medicine unit promotions.',
    spendHistory: [
      { month: 'Jul', amount: 22000 },
      { month: 'Aug', amount: 25000 },
      { month: 'Sep', amount: 27000 },
      { month: 'Oct', amount: 29000 },
      { month: 'Nov', amount: 30000 },
      { month: 'Dec', amount: 31000 },
    ],
    invoices: [
      { id: 'INV-8801', date: '28 Nov 2026', amount: 31000, status: 'Paid' },
    ],
  },
  {
    id: 'ADV 3255',
    businessName: 'Apollo Pharmacy Telangana',
    type: 'Pharmacy',
    contactPerson: 'Neha Sharma',
    phone: '+91 40 2355 8100',
    email: 'growth@apollopharmacy.in',
    city: 'Hyderabad',
    website: 'https://www.apollopharmacy.in',
    verificationDocName: 'apollo-pharmacy-dl.pdf',
    status: 'Verified',
    businessVerified: true,
    contactVerified: true,
    termsAccepted: true,
    totalSpend: 142000,
    joinedDate: '21 Jun 2025',
    notes: 'Full-body preventive health checkups.',
    spendHistory: [
      { month: 'Jul', amount: 20000 },
      { month: 'Aug', amount: 21000 },
      { month: 'Sep', amount: 24000 },
      { month: 'Oct', amount: 25000 },
      { month: 'Nov', amount: 26000 },
      { month: 'Dec', amount: 26000 },
    ],
    invoices: [
      { id: 'INV-8790', date: '15 Nov 2026', amount: 26000, status: 'Overdue' },
    ],
  },
  {
    id: 'ADV 3290',
    businessName: 'Vijaya Diagnostic Centre',
    type: 'Lab',
    contactPerson: 'Raghavendra K',
    phone: '+91 40 2100 0000',
    email: 'media@vijayadiagnostic.com',
    city: 'Hyderabad',
    website: 'https://www.vijayadiagnostic.com',
    verificationDocName: 'vijaya-nabl.pdf',
    status: 'Pending',
    businessVerified: true,
    contactVerified: false,
    termsAccepted: true,
    totalSpend: 18000,
    joinedDate: '04 Dec 2026',
    notes: 'New advertiser submitting first MRI & CT screening banner.',
    spendHistory: [{ month: 'Dec', amount: 18000 }],
    invoices: [
      { id: 'INV-8833', date: '08 Dec 2026', amount: 18000, status: 'Unpaid' },
    ],
  },
  {
    id: 'ADV 3311',
    businessName: 'Deccan Herbal Wellness',
    type: 'Wellness',
    contactPerson: 'Kiranmai Devi',
    phone: '+91 40 2980 1122',
    email: 'hello@deccanherbal.in',
    city: 'Hyderabad',
    website: 'https://deccanherbal.in',
    status: 'Suspended',
    businessVerified: false,
    contactVerified: true,
    termsAccepted: true,
    totalSpend: 12000,
    joinedDate: '14 Sep 2025',
    notes: 'Suspended following unverified cure claim submission.',
    spendHistory: [{ month: 'Sep', amount: 12000 }],
    invoices: [
      { id: 'INV-8590', date: '15 Sep 2025', amount: 12000, status: 'Paid' },
    ],
  },
]

function makeSeries(baseImp: number, baseClk: number) {
  const days = ['05 Dec', '07 Dec', '09 Dec', '11 Dec', '13 Dec', '15 Dec', '17 Dec']
  return days.map((label, i) => ({
    label,
    impressions: Math.round(baseImp * (0.82 + ((i * 7) % 5) * 0.08)),
    clicks: Math.round(baseClk * (0.8 + ((i * 3) % 4) * 0.1)),
  }))
}

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'CMP 9001',
    name: 'Thyrocare Preventive Lab Packages',
    advertiserId: 'ADV 3057',
    advertiserName: 'Thyrocare Diagnostics',
    placement: 'Records banner',
    startDate: '01 Dec 2026',
    endDate: '31 Dec 2026',
    slidePosition: 1,
    status: 'Live',
    impressions: 48200,
    clicks: 1640,
    fee: 36000,
    paymentStatus: 'Paid',
    headline: 'Full-body diagnostics in one visit',
    description: 'Thyrocare — lab packages from ₹499',
    buttonLabel: 'Book a test',
    destinationLink: 'https://www.thyrocare.com',
    bgColor: '#0D3D4A',
    mediaType: 'card',
    timeline: [
      { label: 'Created draft', time: '25 Nov 2026' },
      { label: 'Submitted for review', time: '26 Nov 2026' },
      { label: 'Approved by Founder', time: '27 Nov 2026' },
      { label: 'Went Live', time: '01 Dec 2026' },
    ],
    dailySeries: makeSeries(6800, 230),
  },
  {
    id: 'CMP 9002',
    name: 'Clove Dental Banjara Walk-in',
    advertiserId: 'ADV 3104',
    advertiserName: 'Clove Dental Banjara Hills',
    placement: 'Records banner',
    startDate: '01 Dec 2026',
    endDate: '28 Dec 2026',
    slidePosition: 2,
    status: 'Live',
    impressions: 35900,
    clicks: 1120,
    fee: 24000,
    paymentStatus: 'Paid',
    headline: 'Award-winning dental care',
    description: 'Clove Dental, Banjara Hills — now accepting walk-ins',
    buttonLabel: 'Find a clinic',
    destinationLink: 'https://clovedental.in',
    bgColor: '#1A4A3A',
    mediaType: 'card',
    timeline: [
      { label: 'Submitted for review', time: '28 Nov 2026' },
      { label: 'Approved by Founder', time: '29 Nov 2026' },
      { label: 'Went Live', time: '01 Dec 2026' },
    ],
    dailySeries: makeSeries(5100, 160),
  },
  {
    id: 'CMP 9003',
    name: "Dr. Agarwal's LASIK Screening",
    advertiserId: 'ADV 3142',
    advertiserName: "Dr. Agarwal's Eye Hospital",
    placement: 'Records banner',
    startDate: '03 Dec 2026',
    endDate: '30 Dec 2026',
    slidePosition: 3,
    status: 'Live',
    impressions: 29400,
    clicks: 890,
    fee: 18000,
    paymentStatus: 'Unpaid',
    headline: 'See clearly with LASIK',
    description: "Dr. Agarwal's Eye Hospital — free consultation this month",
    buttonLabel: 'Learn more',
    destinationLink: 'https://www.dragarwal.com',
    bgColor: '#2D3E50',
    mediaType: 'card',
    timeline: [
      { label: 'Submitted for review', time: '30 Nov 2026' },
      { label: 'Approved by Founder', time: '02 Dec 2026' },
      { label: 'Went Live', time: '03 Dec 2026' },
    ],
    dailySeries: makeSeries(4200, 128),
  },
  {
    id: 'CMP 9004',
    name: 'KIMS Cardiac Wing Launch',
    advertiserId: 'ADV 3188',
    advertiserName: 'KIMS Hospitals Secunderabad',
    placement: 'Doctors banner',
    startDate: '01 Dec 2026',
    endDate: '31 Dec 2026',
    slidePosition: 1,
    status: 'Live',
    impressions: 41800,
    clicks: 1490,
    fee: 40000,
    paymentStatus: 'Paid',
    headline: 'World-class cardiac care, now in Hyderabad',
    description: 'KIMS Hospital — new cardiac wing open',
    buttonLabel: 'Learn more',
    destinationLink: 'https://www.kimshospitals.com',
    bgColor: '#0A2535',
    mediaType: 'card',
    timeline: [
      { label: 'Approved by Founder', time: '29 Nov 2026' },
      { label: 'Went Live', time: '01 Dec 2026' },
    ],
    dailySeries: makeSeries(5900, 210),
  },
  {
    id: 'CMP 9005',
    name: 'Yashoda Sports Medicine Team',
    advertiserId: 'ADV 3219',
    advertiserName: 'Yashoda Hospitals Network',
    placement: 'Doctors banner',
    startDate: '02 Dec 2026',
    endDate: '31 Dec 2026',
    slidePosition: 2,
    status: 'Live',
    impressions: 37600,
    clicks: 1320,
    fee: 31000,
    paymentStatus: 'Paid',
    headline: 'Expert orthopaedic surgeons under one roof',
    description: 'Yashoda Hospitals — sports medicine specialists',
    buttonLabel: 'Meet the team',
    destinationLink: 'https://www.yashodahospitals.com',
    bgColor: '#0D3A2A',
    mediaType: 'card',
    timeline: [
      { label: 'Approved by Founder', time: '01 Dec 2026' },
      { label: 'Went Live', time: '02 Dec 2026' },
    ],
    dailySeries: makeSeries(5350, 188),
  },
  {
    id: 'CMP 9006',
    name: 'Apollo 3-Hour Health Checkup',
    advertiserId: 'ADV 3255',
    advertiserName: 'Apollo Pharmacy Telangana',
    placement: 'Doctors banner',
    startDate: '01 Dec 2026',
    endDate: '29 Dec 2026',
    slidePosition: 3,
    status: 'Live',
    impressions: 31200,
    clicks: 980,
    fee: 26000,
    paymentStatus: 'Overdue',
    headline: 'Complete health checkup in 3 hours',
    description: 'Apollo Health & Lifestyle — packages from ₹1,499',
    buttonLabel: 'Book now',
    destinationLink: 'https://www.apollohospitals.com',
    bgColor: '#1A3045',
    mediaType: 'card',
    timeline: [
      { label: 'Approved by Founder', time: '29 Nov 2026' },
      { label: 'Went Live', time: '01 Dec 2026' },
    ],
    dailySeries: makeSeries(4450, 140),
  },
  {
    id: 'CMP 9007',
    name: 'Vijaya Winter MRI & CT Screening',
    advertiserId: 'ADV 3290',
    advertiserName: 'Vijaya Diagnostic Centre',
    placement: 'Records banner',
    startDate: '19 Dec 2026',
    endDate: '15 Jan 2027',
    slidePosition: 4,
    status: 'In review',
    impressions: 0,
    clicks: 0,
    fee: 18000,
    paymentStatus: 'Unpaid',
    headline: 'Same-day digital imaging across Hyderabad',
    description: 'Vijaya Diagnostic Centre — 3T MRI & low-dose CT centres',
    buttonLabel: 'Book scan',
    destinationLink: 'https://www.vijayadiagnostic.com',
    bgColor: '#0B2F3A',
    mediaType: 'card',
    timeline: [
      { label: 'Created by advertiser', time: '16 Dec 2026' },
      { label: 'Submitted for review', time: '17 Dec 2026' },
    ],
    dailySeries: makeSeries(0, 0),
  },
  {
    id: 'CMP 9008',
    name: 'Rainbow Paediatric Checkup Week',
    advertiserId: 'ADV 3219',
    advertiserName: 'Yashoda Hospitals Network',
    placement: 'Doctors banner',
    startDate: '18 Dec 2026',
    endDate: '10 Jan 2027',
    slidePosition: 4,
    status: 'In review',
    impressions: 0,
    clicks: 0,
    fee: 22000,
    paymentStatus: 'Paid',
    headline: 'Paediatric growth & vaccination clinics',
    description: 'Weekend paediatric appointments in Banjara Hills',
    buttonLabel: 'View clinics',
    destinationLink: 'https://www.yashodahospitals.com',
    bgColor: '#14443F',
    mediaType: 'card',
    timeline: [
      { label: 'Submitted for review', time: '17 Dec 2026' },
    ],
    dailySeries: makeSeries(0, 0),
  },
  {
    id: 'CMP 9009',
    name: 'Thyrocare Vitamin D Drive',
    advertiserId: 'ADV 3057',
    advertiserName: 'Thyrocare Diagnostics',
    placement: 'Both',
    startDate: '15 Dec 2026',
    endDate: '31 Dec 2026',
    slidePosition: 2,
    status: 'In review',
    impressions: 0,
    clicks: 0,
    fee: 28000,
    paymentStatus: 'Paid',
    headline: 'Home sample collection before 8 AM',
    description: 'Vitamin D + B12 profile reports within 24 hours',
    buttonLabel: 'Schedule home visit',
    destinationLink: 'https://www.thyrocare.com',
    bgColor: '#1C3B47',
    mediaType: 'card',
    timeline: [
      { label: 'Submitted for review', time: '18 Dec 2026' },
    ],
    dailySeries: makeSeries(0, 0),
  },
  {
    id: 'CMP 9010',
    name: 'Apollo New Year Pharmacy Refill',
    advertiserId: 'ADV 3255',
    advertiserName: 'Apollo Pharmacy Telangana',
    placement: 'Records banner',
    startDate: '01 Jan 2027',
    endDate: '31 Jan 2027',
    slidePosition: 1,
    status: 'Approved',
    impressions: 0,
    clicks: 0,
    fee: 25000,
    paymentStatus: 'Paid',
    headline: 'Monthly medicine refills delivered in 2 hours',
    description: 'Apollo Pharmacy — verified stores across Hyderabad',
    buttonLabel: 'Order refill',
    destinationLink: 'https://www.apollopharmacy.in',
    bgColor: '#0E3440',
    mediaType: 'card',
    timeline: [
      { label: 'Submitted for review', time: '12 Dec 2026' },
      { label: 'Approved for 01 Jan 2027', time: '14 Dec 2026' },
    ],
    dailySeries: makeSeries(0, 0),
  },
  {
    id: 'CMP 9011',
    name: 'Clove Orthodontic Aligners Q4',
    advertiserId: 'ADV 3104',
    advertiserName: 'Clove Dental Banjara Hills',
    placement: 'Doctors banner',
    startDate: '10 Nov 2026',
    endDate: '15 Dec 2026',
    slidePosition: 5,
    status: 'Paused',
    impressions: 19400,
    clicks: 540,
    fee: 16000,
    paymentStatus: 'Paid',
    headline: 'Digital orthodontic consultations',
    description: 'Clove Dental — Jubilee Hills & Banjara Hills',
    buttonLabel: 'Book visit',
    destinationLink: 'https://clovedental.in',
    bgColor: '#233D3B',
    mediaType: 'card',
    timeline: [
      { label: 'Went Live', time: '10 Nov 2026' },
      { label: 'Paused by Founder', time: '06 Dec 2026' },
    ],
    dailySeries: makeSeries(2800, 77),
  },
  {
    id: 'CMP 9012',
    name: 'Deccan Herbal Joint Formula',
    advertiserId: 'ADV 3311',
    advertiserName: 'Deccan Herbal Wellness',
    placement: 'Records banner',
    startDate: '18 Sep 2025',
    endDate: '30 Sep 2025',
    slidePosition: 5,
    status: 'Rejected',
    impressions: 0,
    clicks: 0,
    fee: 12000,
    paymentStatus: 'Paid',
    headline: 'Guaranteed permanent knee cure in 7 days',
    description: 'Deccan Herbal Wellness tonic',
    buttonLabel: 'Buy now',
    destinationLink: 'https://deccanherbal.in',
    bgColor: '#3B2C26',
    mediaType: 'card',
    rejectionReason: 'Violates policy: contains medical claim of guaranteed cure ("Guaranteed permanent knee cure in 7 days").',
    timeline: [
      { label: 'Submitted for review', time: '16 Sep 2025' },
      { label: 'Rejected by Founder', time: '17 Sep 2025' },
    ],
    dailySeries: makeSeries(0, 0),
  },
  {
    id: 'CMP 9013',
    name: 'KIMS Diwali Heart Checkup',
    advertiserId: 'ADV 3188',
    advertiserName: 'KIMS Hospitals Secunderabad',
    placement: 'Both',
    startDate: '01 Nov 2026',
    endDate: '30 Nov 2026',
    slidePosition: 3,
    status: 'Ended',
    impressions: 52100,
    clicks: 1840,
    fee: 37000,
    paymentStatus: 'Paid',
    headline: 'Preventive cardiac screening this November',
    description: 'KIMS Secunderabad — ECG & Lipid profile clinics',
    buttonLabel: 'Learn more',
    destinationLink: 'https://www.kimshospitals.com',
    bgColor: '#0B2F3A',
    mediaType: 'card',
    timeline: [
      { label: 'Went Live', time: '01 Nov 2026' },
      { label: 'Campaign ended', time: '30 Nov 2026' },
    ],
    dailySeries: makeSeries(7400, 260),
  },
  {
    id: 'CMP 9014',
    name: 'Thyrocare Diabetes Q1 Draft',
    advertiserId: 'ADV 3057',
    advertiserName: 'Thyrocare Diagnostics',
    placement: 'Records banner',
    startDate: '05 Jan 2027',
    endDate: '05 Feb 2027',
    slidePosition: 4,
    status: 'Draft',
    impressions: 0,
    clicks: 0,
    fee: 22000,
    paymentStatus: 'Unpaid',
    headline: 'HbA1c and fasting glucose morning slots',
    description: 'Thyrocare Hyderabad — digital reports in your vault',
    buttonLabel: 'Book lab',
    destinationLink: 'https://www.thyrocare.com',
    bgColor: '#133A46',
    mediaType: 'card',
    timeline: [{ label: 'Draft saved', time: '16 Dec 2026' }],
    dailySeries: makeSeries(0, 0),
  },
]

export const INITIAL_AUDIT_LOG: AuditLogEntry[] = [
  { id: 'AUD-1012', time: '18 Dec 2026, 11:05 AM', actor: 'Vikramaditya S. (Founder)', actionType: 'Ad review', action: 'Submitted to review queue', target: 'CMP 9009', reason: 'Pending founder compliance check', result: 'Pending' },
  { id: 'AUD-1011', time: '17 Dec 2026, 04:40 PM', actor: 'Vikramaditya S. (Founder)', actionType: 'Support access', action: 'Requested temporary technical access (1 hour)', target: 'CHK 2048 9173', reason: 'Investigate PDF upload HTTP 408 timeout', result: 'Pending' },
  { id: 'AUD-1010', time: '16 Dec 2026, 02:18 PM', actor: 'Ananya K. (Support)', actionType: 'Contact reveal', action: 'Revealed masked phone & email', target: 'CHK 3340 6618', reason: 'Ticket TKT-1054 callback verification', result: 'Success' },
  { id: 'AUD-1009', time: '14 Dec 2026, 10:30 AM', actor: 'Vikramaditya S. (Founder)', actionType: 'Ad review', action: 'Approved campaign', target: 'CMP 9010', reason: 'Verified destination link & Sponsored label', result: 'Success' },
  { id: 'AUD-1008', time: '11 Dec 2026, 05:12 PM', actor: 'Vikramaditya S. (Founder)', actionType: 'Patient status', action: 'Changed status Active → Suspended', target: 'CHK 6519 2044', reason: 'Requested temporary hold during device loss', result: 'Success' },
  { id: 'AUD-1007', time: '06 Dec 2026, 01:05 PM', actor: 'Rhea M. (Ad manager)', actionType: 'Campaign action', action: 'Paused campaign', target: 'CMP 9011', reason: 'Advertiser requested slot hold', result: 'Success' },
  { id: 'AUD-1006', time: '02 Dec 2026, 09:45 AM', actor: 'Vikramaditya S. (Founder)', actionType: 'Settings change', action: 'Updated Ad Settings rate card', target: 'Settings · Ad Settings', reason: 'Updated Q4 weekly banner slot rates', result: 'Success' },
  { id: 'AUD-1005', time: '28 Nov 2026, 03:20 PM', actor: 'Vikramaditya S. (Founder)', actionType: 'Team change', action: 'Invited team member (Ad manager)', target: 'rhea@chraka.ai', reason: 'Manage advertiser onboarding', result: 'Success' },
  { id: 'AUD-1004', time: '17 Sep 2025, 11:10 AM', actor: 'Vikramaditya S. (Founder)', actionType: 'Ad review', action: 'Rejected campaign', target: 'CMP 9012', reason: 'Claimed guaranteed cure in headline', result: 'Rejected' },
  { id: 'AUD-1003', time: '17 Sep 2025, 11:12 AM', actor: 'Vikramaditya S. (Founder)', actionType: 'Advertiser action', action: 'Suspended advertiser', target: 'ADV 3311', reason: 'Repeated unverified cure claim submission', result: 'Success' },
]

export const INITIAL_SETTINGS: FounderSettingsState = {
  profile: {
    name: 'Vikramaditya Sharma',
    email: 'founder@chraka.ai',
    phone: '+91 98490 00108',
    photoInitials: 'VS',
    language: 'English',
    timezone: 'Asia/Kolkata (IST, UTC+05:30 — stored in UTC)',
    dateFormat: 'DD MMM YYYY',
    currency: 'INR',
  },
  security: {
    twoFactorRequired: true,
    twoFactorMethod: 'Authenticator app',
    loginAlerts: true,
    sessions: [
      { id: 'SES-1', device: 'Chrome on Windows 11', location: 'Hyderabad, India', lastSeen: 'Active now', current: true },
      { id: 'SES-2', device: 'Safari on MacBook Pro', location: 'Hyderabad, India', lastSeen: 'Yesterday, 08:14 PM' },
    ],
    signInHistory: [
      { time: '18 Dec 2026, 09:02 AM', device: 'Chrome · Windows 11', location: 'Hyderabad, IN', result: 'Success' },
      { time: '17 Dec 2026, 07:45 PM', device: 'Safari · macOS', location: 'Hyderabad, IN', result: 'Success' },
      { time: '15 Dec 2026, 11:18 PM', device: 'Unknown · Linux', location: 'Bengaluru, IN', result: 'Blocked' },
    ],
  },
  team: [
    { id: 'TM-1', name: 'Vikramaditya Sharma', email: 'founder@chraka.ai', role: 'Founder', status: 'Active', lastActive: 'Active now' },
    { id: 'TM-2', name: 'Ananya Kulkarni', email: 'ananya@chraka.ai', role: 'Support', status: 'Active', lastActive: '14 mins ago' },
    { id: 'TM-3', name: 'Rhea Menon', email: 'rhea@chraka.ai', role: 'Ad manager', status: 'Active', lastActive: '2 hours ago' },
    { id: 'TM-4', name: 'Arjun Deshmukh', email: 'arjun@chraka.ai', role: 'Viewer', status: 'Active', lastActive: 'Yesterday' },
  ],
  plansPricing: {
    applyOnRenewal: true,
    plans: [
      {
        id: 'basic',
        name: 'Basic',
        monthlyPrice: 0,
        yearlyPrice: 0,
        storageLimitGB: 1,
        aiIncluded: false,
        familySlots: 1,
        features: ['Own medical records', 'Browse doctors', '1 GB storage'],
      },
      {
        id: 'care',
        name: 'Care',
        monthlyPrice: 299,
        yearlyPrice: 2990,
        storageLimitGB: 10,
        aiIncluded: true,
        familySlots: 4,
        features: ['Own medical records', 'Browse doctors', '10 GB storage', 'AI suggestions', 'Up to 4 family members'],
      },
      {
        id: 'family-care',
        name: 'Family Care',
        monthlyPrice: 599,
        yearlyPrice: 5990,
        storageLimitGB: 50,
        aiIncluded: true,
        familySlots: 5,
        features: ['Own medical records', 'Browse doctors', '50 GB storage', 'AI suggestions', 'Up to 5 family members'],
      },
    ],
  },
  adSettings: {
    slotsPerPlacement: 10,
    rotationSeconds: 5,
    recommendedImageSize: '1600 × 600 px (16:6)',
    rateCard: [
      { placement: 'Records banner', slot1: 9000, slot2: 7500, slot3: 6000, slot4: 5000, slot5: 4500 },
      { placement: 'Doctors banner', slot1: 10000, slot2: 8000, slot3: 6500, slot4: 5500, slot5: 4500 },
    ],
    adRulesText:
      'Ad rules: no medical claims of cure or guaranteed results, no use of patient medical data for targeting, all ads clearly labelled Sponsored.',
    blockedCategories: ['Guaranteed cure tonics', 'Unlicensed telemedicine', 'Prescription-only narcotics', 'Weight-loss miracle claims'],
    reviewChecklist: [
      'No cure or guarantee claims',
      'Does not use patient medical data',
      'Clearly labelled Sponsored',
      'Destination link works',
      'Image is appropriate',
    ],
    neverTargetMedicalData: true,
  },
  notifications: [
    { id: 'ntf-1', label: 'New patient sign-ups (daily summary)', email: true, inApp: true },
    { id: 'ntf-2', label: 'Campaigns waiting for review', email: true, inApp: true },
    { id: 'ntf-3', label: 'Patients near storage limit', email: false, inApp: true },
    { id: 'ntf-4', label: 'Failed uploads', email: true, inApp: true },
    { id: 'ntf-5', label: 'Advertiser payment overdue', email: true, inApp: true },
    { id: 'ntf-6', label: 'Support access requests', email: true, inApp: true },
    { id: 'ntf-7', label: 'Suspicious sign-in alerts', email: true, inApp: true },
  ],
  dataPrivacy: {
    deletedRetentionDays: 30,
    auditRetentionYears: 7,
    privacyNoticeText:
      'Chraka AI stores personal health files solely under patient control. Platform administrators never inspect medical document contents. Troubleshooting access requires explicit time-bound patient consent.',
    versionHistory: [
      { version: 'v2.4', updatedAt: '01 Nov 2026', summary: 'Clarified 1-hour and 24-hour troubleshooting consent expiry' },
      { version: 'v2.3', updatedAt: '14 Jul 2026', summary: 'Updated 30-day soft-delete retention policy' },
    ],
    dataRequests: [
      { id: 'REQ-401', requestDate: '17 Dec 2026', patientId: 'CHK 9120 3384', type: 'Download', status: 'New', dueDate: '24 Dec 2026' },
      { id: 'REQ-398', requestDate: '12 Dec 2026', patientId: 'CHK 3894 2150', type: 'Deletion', status: 'In progress', dueDate: '11 Jan 2027' },
      { id: 'REQ-392', requestDate: '02 Dec 2026', patientId: 'CHK 4419 7702', type: 'Download', status: 'Completed', dueDate: '09 Dec 2026' },
    ],
  },
  branding: {
    productName: 'Chraka AI',
    logoName: 'chraka-wordmark-gold.svg',
    supportEmail: 'care@chraka.ai',
    supportPhone: '+91 40 4000 7390',
    sharedFooterText: 'Shared using Chraka AI',
  },
}

export const FOUNDER_CAMPAIGNS_STORAGE_KEY = 'chraka_founder_campaigns_v1'

export function loadFounderCampaigns(): Campaign[] {
  if (typeof window === 'undefined') return INITIAL_CAMPAIGNS
  try {
    const raw = window.localStorage.getItem(FOUNDER_CAMPAIGNS_STORAGE_KEY)
    if (!raw) return INITIAL_CAMPAIGNS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_CAMPAIGNS
  } catch {
    return INITIAL_CAMPAIGNS
  }
}

export function saveFounderCampaigns(campaigns: Campaign[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(FOUNDER_CAMPAIGNS_STORAGE_KEY, JSON.stringify(campaigns))
  } catch {
    // ignore storage quota errors gracefully
  }
}

export const DISPLAY_TOGGLES_STORAGE_KEY = 'chraka_display_toggles_v1'
export const PAYMENT_LEDGER_STORAGE_KEY = 'chraka_payments_v1'

export const DEFAULT_DISPLAY_TOGGLES: DisplayToggleState = {
  recordsEnabled: true,
  doctorsEnabled: true,
}

export function loadDisplayToggles(): DisplayToggleState {
  if (typeof window === 'undefined') return DEFAULT_DISPLAY_TOGGLES
  try {
    const raw = window.localStorage.getItem(DISPLAY_TOGGLES_STORAGE_KEY)
    if (!raw) return DEFAULT_DISPLAY_TOGGLES
    const parsed = JSON.parse(raw)
    return {
      recordsEnabled: parsed?.recordsEnabled !== false,
      doctorsEnabled: parsed?.doctorsEnabled !== false,
    }
  } catch {
    return DEFAULT_DISPLAY_TOGGLES
  }
}

export function saveDisplayToggles(toggles: DisplayToggleState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(DISPLAY_TOGGLES_STORAGE_KEY, JSON.stringify(toggles))
  } catch {
    // ignore quota errors
  }
}

export function formatDDMMMYYYY(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0')
  const mon = MONTHS[d.getMonth()]
  const yr = d.getFullYear()
  return `${day} ${mon} ${yr}`
}

export function addDaysToDDMMMYYYY(startStr: string, days: number): string {
  const parsed = new Date(startStr)
  const base = Number.isNaN(parsed.getTime()) ? new Date() : parsed
  const next = new Date(base.getTime())
  next.setDate(next.getDate() + Math.max(1, days))
  return formatDDMMMYYYY(next)
}

export function computeDaysBetweenDDMMMYYYY(startStr: string, endStr: string): number {
  const s = new Date(startStr)
  const e = new Date(endStr)
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 30
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)))
}

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'PAY 9104',
    date: '18 Dec 2026',
    source: 'Patient · OP Fee',
    payerName: 'Raghavendra Rao',
    payerId: 'CHK 4821 7390',
    referenceId: 'Dr. Kavitha Rao · Online OP',
    description: 'Cardiology Online OP + ₹49 platform fee (19 Dec, 10:30 AM)',
    amount: 849,
    status: 'Paid',
    method: 'UPI',
  },
  {
    id: 'PAY 9103',
    date: '18 Dec 2026',
    source: 'Doctor / Hospital · Ad Promotion',
    payerName: 'Apollo Diagnostics Jubilee',
    payerId: 'ADV 3057',
    referenceId: 'CMP 5101',
    description: 'Preventive Health Checkup · Slide #1 Records banner (30 days)',
    amount: 28000,
    status: 'Paid',
    method: 'Netbanking',
  },
  {
    id: 'PAY 9102',
    date: '17 Dec 2026',
    source: 'Patient · Plan',
    payerName: 'Ananya Deshmukh',
    payerId: 'CHK 9120 3384',
    referenceId: 'Family Care (Yearly)',
    description: 'Family Care yearly upgrade · 50 GB · 5 family slots',
    amount: 5990,
    status: 'Paid',
    method: 'Card',
  },
  {
    id: 'PAY 9101',
    date: '17 Dec 2026',
    source: 'Doctor / Hospital · Ad Promotion',
    payerName: 'KIMS Heart & Vascular Center',
    payerId: 'ADV 3091',
    referenceId: 'CMP 5102',
    description: 'Cardiac Screening Banner · Slide #1 Doctors banner (30 days)',
    amount: 22000,
    status: 'Paid',
    method: 'Netbanking',
  },
  {
    id: 'PAY 9100',
    date: '16 Dec 2026',
    source: 'Patient · OP Fee',
    payerName: 'Karthik Reddy',
    payerId: 'CHK 6602 1845',
    referenceId: 'Dr. S. Subramanian · Offline OP',
    description: 'Pediatrics clinic OP booking + platform fee (18 Dec, 04:00 PM)',
    amount: 649,
    status: 'Paid',
    method: 'UPI',
  },
  {
    id: 'PAY 9099',
    date: '15 Dec 2026',
    source: 'Doctor / Hospital · Ad Promotion',
    payerName: 'Rainbow Children Clinics',
    payerId: 'ADV 3118',
    referenceId: 'CMP 5106',
    description: 'Pediatric & Child Immunization Banner · Doctors banner',
    amount: 20000,
    status: 'Overdue',
    method: 'Netbanking',
  },
  {
    id: 'PAY 9098',
    date: '15 Dec 2026',
    source: 'Patient · Plan',
    payerName: 'Meenakshi Iyer',
    payerId: 'CHK 7731 4409',
    referenceId: 'Care (Monthly)',
    description: 'Care monthly plan renewal · 10 GB · AI included',
    amount: 299,
    status: 'Paid',
    method: 'Wallet',
  },
  {
    id: 'PAY 9097',
    date: '14 Dec 2026',
    source: 'Doctor / Hospital · Ad Promotion',
    payerName: 'Vijaya Diagnostic Centre',
    payerId: 'ADV 3162',
    referenceId: 'CMP 5105',
    description: 'Morning Thyroid & Lipid Panel · Slide #3 Records banner',
    amount: 16500,
    status: 'Pending',
    method: 'UPI',
  },
]

export function loadPaymentRecords(): PaymentRecord[] {
  if (typeof window === 'undefined') return INITIAL_PAYMENTS
  try {
    const raw = window.localStorage.getItem(PAYMENT_LEDGER_STORAGE_KEY)
    if (!raw) return INITIAL_PAYMENTS
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_PAYMENTS
    const existingIds = new Set(parsed.map((x: PaymentRecord) => x.id))
    const missingSeed = INITIAL_PAYMENTS.filter((seed) => !existingIds.has(seed.id))
    // Keep live patient dashboard checkouts on top alongside seeded records if not yet seeded
    const hasAnySeed = INITIAL_PAYMENTS.some((seed) => existingIds.has(seed.id))
    return hasAnySeed ? parsed : [...parsed, ...missingSeed]
  } catch {
    return INITIAL_PAYMENTS
  }
}

export function savePaymentRecords(records: PaymentRecord[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PAYMENT_LEDGER_STORAGE_KEY, JSON.stringify(records))
  } catch {
    // ignore storage errors
  }
}

/**
 * Convert Live campaigns from the Founder Dashboard into BannerSlides
 * for the patient-side Records and Doctors banners (supporting up to 10 slides and display ON/OFF toggles).
 */
export function buildLiveSlidesForSlot(
  campaigns: Campaign[],
  slot: 'records' | 'doctors',
  displayEnabled = true,
  maxSlots = 10
): BannerSlide[] {
  if (!displayEnabled) return []
  const targetPlacement = slot === 'records' ? 'Records banner' : 'Doctors banner'
  const cap = Math.min(10, Math.max(1, maxSlots))
  return campaigns
    .filter(
      (c) =>
        c.status === 'Live' &&
        (c.placement === targetPlacement || c.placement === 'Both')
    )
    .sort((a, b) => a.slidePosition - b.slidePosition)
    .slice(0, cap)
    .map((c) => {
      const mediaUrl = c.mediaUrl ?? c.imageUrl
      const inferredType =
        c.mediaType ?? (c.htmlContent ? 'html' : mediaUrl ? 'image' : 'card')
      return {
        id: c.id,
        headline: c.headline,
        desc: c.description,
        btnText: c.buttonLabel,
        bgColor: c.bgColor,
        mediaType: inferredType,
        mediaUrl,
        htmlContent: c.htmlContent,
        objectFit: c.objectFit ?? 'cover',
        linkUrl: c.destinationLink,
        showOverlayText: c.showOverlayText !== false,
        durationSec: c.durationSec,
        active: true,
      }
    })
}

export function exportCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  if (typeof window === 'undefined') return
  const escape = (val: string | number) => {
    const str = String(val ?? '')
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
  }
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
