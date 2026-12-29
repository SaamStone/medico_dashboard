import {
  RECORDS,
  PRESCRIPTIONS,
  DOCTORS,
  HISTORY_ENTRIES,
  FAMILY_MEMBERS,
  PENDING_MEMBERS,
  PAST_AI_QUESTIONS,
  OWNER,
} from './data'
import { loadDirectoryDoctors, loadDirectoryHospitals } from './directoryStore'

export interface KeywordSuggestion {
  label: string
  kind: string
}

export interface SectionSearchItem {
  id: string
  title: string
  subtitle: string
  badge?: string
  kind: 'record' | 'doctor' | 'op-doctor' | 'history' | 'family' | 'ai-question' | 'ai-record' | 'plan' | 'payment-method' | 'profile'
  payload: string
}

export interface SectionSearchResponse {
  placeholder: string
  scopeLabel: string
  keywords: KeywordSuggestion[]
  items: SectionSearchItem[]
}

const ALL_RECORDS = [...RECORDS, ...PRESCRIPTIONS]

export function matchesTokens(haystack: string, rawQuery: string): boolean {
  const trimmed = rawQuery.trim().toLowerCase()
  if (!trimmed) return true
  const tokens = trimmed.split(/\s+/).filter(Boolean)
  const lower = haystack.toLowerCase()
  return tokens.every((t) => lower.includes(t))
}

function dedupeKeywords(candidates: KeywordSuggestion[], query: string, limit = 8): KeywordSuggestion[] {
  const seen = new Set<string>()
  const out: KeywordSuggestion[] = []
  for (const c of candidates) {
    const label = c.label.trim()
    if (!label) continue
    const key = `${c.kind}:${label.toLowerCase()}`
    if (seen.has(key)) continue
    seen.add(key)
    if (!query.trim() || matchesTokens(`${label} ${c.kind}`, query)) {
      out.push({ label, kind: c.kind })
      if (out.length >= limit) break
    }
  }
  return out
}

const PLAN_ITEMS = [
  { id: 'basic',       name: 'Basic',       price: 'Free',        storage: '1 GB storage',  features: 'Own medical records, Browse doctors, 1 GB storage' },
  { id: 'care',        name: 'Care',        price: '₹299/month',  storage: '10 GB storage', features: 'Own medical records, Browse doctors, 10 GB storage, AI suggestions, Up to 4 family members' },
  { id: 'family-care', name: 'Family Care', price: '₹599/month',  storage: '50 GB storage', features: 'Own medical records, Browse doctors, 50 GB storage, AI suggestions, Up to 5 family members' },
]

const PAYMENT_OPTIONS = [
  { id: 'upi',        title: 'UPI',        subtitle: 'Google Pay, PhonePe, Paytm, BHIM UPI', badge: 'Method' },
  { id: 'card',       title: 'Card',       subtitle: 'Credit or Debit card (Visa, Mastercard, RuPay)', badge: 'Method' },
  { id: 'netbanking', title: 'Netbanking', subtitle: 'HDFC Bank, ICICI Bank, SBI, Axis Bank, Kotak', badge: 'Method' },
  { id: 'wallet',     title: 'Wallet',     subtitle: 'Amazon Pay, Paytm Wallet, PhonePe Wallet', badge: 'Method' },
]

const PROFILE_ITEMS = [
  { id: 'name',       title: OWNER.name,        subtitle: `Member ID: ${OWNER.id} · ${OWNER.plan} plan`, badge: 'Owner' },
  { id: 'blood',      title: `Blood group · ${OWNER.bloodGroup}`, subtitle: `DOB: ${OWNER.dob} · Gender: ${OWNER.gender}`, badge: 'ID Card Back' },
  { id: 'contact',    title: OWNER.phone,       subtitle: `Email: ${OWNER.email} · Since ${OWNER.memberSince}`, badge: 'Contact' },
]

/**
 * Strictly section-scoped search. Only searches and returns keywords/items
 * belonging to `activePage` — never cross-referencing unrelated sections.
 */
export function searchSection(activePage: string, rawQuery: string): SectionSearchResponse {
  const q = rawQuery.trim()

  switch (activePage) {
    case 'Records': {
      const kwCandidates: KeywordSuggestion[] = []
      for (const r of ALL_RECORDS) {
        kwCandidates.push({ label: r.reason, kind: 'Treatment' })
        kwCandidates.push({ label: r.hospital, kind: 'Hospital' })
        if (r.doctor) kwCandidates.push({ label: r.doctor, kind: 'Doctor' })
        kwCandidates.push({ label: r.date, kind: 'Date' })
      }
      const items: SectionSearchItem[] = q
        ? ALL_RECORDS.filter((r) =>
            matchesTokens(`${r.hospital} ${r.doctor} ${r.reason} ${r.date} ${r.category}`, q)
          )
            .slice(0, 6)
            .map((r) => ({
              id: r.id,
              title: r.reason,
              subtitle: `${r.hospital}${r.doctor ? ` · ${r.doctor}` : ''} · ${r.date}`,
              badge: r.category,
              kind: 'record',
              payload: r.id,
            }))
        : []
      return {
        placeholder: 'Search records by hospital, doctor, disease, date…',
        scopeLabel: 'Searching in: Records',
        keywords: dedupeKeywords(kwCandidates, q),
        items,
      }
    }

    case 'Doctors':
    case 'doctor-profile':
    case 'hospital-profile': {
      const liveDoctors = loadDirectoryDoctors()
      const liveHospitals = loadDirectoryHospitals()
      const kwCandidates: KeywordSuggestion[] = []
      for (const h of liveHospitals) {
        kwCandidates.push({ label: h.name, kind: 'Hospital' })
        kwCandidates.push({ label: h.location, kind: 'Location' })
      }
      for (const d of liveDoctors) {
        for (const s of d.specialty) kwCandidates.push({ label: s, kind: 'Specialist' })
        kwCandidates.push({ label: d.name, kind: 'Doctor' })
        kwCandidates.push({ label: d.hospital, kind: 'Hospital' })
        kwCandidates.push({ label: d.location, kind: 'Location' })
      }
      const items: SectionSearchItem[] = q
        ? liveDoctors.filter((d) =>
            matchesTokens(`${d.name} ${d.qualifications} ${d.specialty.join(' ')} ${d.hospital} ${d.location}`, q)
          )
            .slice(0, 6)
            .map((d) => ({
              id: d.id,
              title: d.name,
              subtitle: `${d.specialty.join(', ')} · ${d.hospital}, ${d.location}`,
              badge: d.distance,
              kind: 'doctor',
              payload: d.id,
            }))
        : []
      return {
        placeholder: 'Search doctors, specialists, hospitals, locations…',
        scopeLabel: 'Searching in: Doctors',
        keywords: dedupeKeywords(kwCandidates, q),
        items,
      }
    }

    case 'Book OP': {
      const liveDoctors = loadDirectoryDoctors()
      const kwCandidates: KeywordSuggestion[] = []
      for (const d of liveDoctors) {
        kwCandidates.push({ label: d.hospital, kind: 'Hospital' })
        for (const s of d.specialty) kwCandidates.push({ label: s, kind: 'Specialist' })
        kwCandidates.push({ label: d.name, kind: 'Doctor' })
      }
      const items: SectionSearchItem[] = q
        ? liveDoctors.filter((d) =>
            matchesTokens(`${d.name} ${d.qualifications} ${d.specialty.join(' ')} ${d.hospital} ${d.location}`, q)
          )
            .slice(0, 6)
            .map((d) => ({
              id: `op-${d.id}`,
              title: d.name,
              subtitle: `${d.specialty.join(', ')} · ${d.hospital}, ${d.location}`,
              badge: 'Select OP',
              kind: 'op-doctor' as const,
              payload: d.id,
            }))
        : []
      return {
        placeholder: 'Search registered hospitals, doctors, specialists…',
        scopeLabel: 'Searching in: Book OP',
        keywords: dedupeKeywords(kwCandidates, q),
        items,
      }
    }

    case 'History': {
      const kwCandidates: KeywordSuggestion[] = []
      for (const h of HISTORY_ENTRIES) {
        kwCandidates.push({ label: h.reason, kind: 'Treatment' })
        kwCandidates.push({ label: h.hospital, kind: 'Hospital' })
        if (h.doctor?.name) kwCandidates.push({ label: h.doctor.name, kind: 'Doctor' })
        kwCandidates.push({ label: h.visitDate, kind: 'Date' })
        const timePart = h.addedOn.split(',')[1]?.trim()
        if (timePart) kwCandidates.push({ label: timePart, kind: 'Time' })
      }
      const items: SectionSearchItem[] = q
        ? HISTORY_ENTRIES.filter((h) =>
            matchesTokens(
              `${h.hospital} ${h.recordName} ${h.reason} ${h.visitDate} ${h.addedOn} ${h.addedBy} ${h.doctor?.name ?? ''} ${h.doctor?.specialty.join(' ') ?? ''}`,
              q
            )
          )
            .slice(0, 6)
            .map((h) => ({
              id: h.id,
              title: h.recordName,
              subtitle: `${h.reason} · Added ${h.addedOn}`,
              badge: h.visitDate,
              kind: 'history',
              payload: h.recordId,
            }))
        : []
      return {
        placeholder: 'Search history by doctor, hospital, disease, date or time…',
        scopeLabel: 'Searching in: History',
        keywords: dedupeKeywords(kwCandidates, q),
        items,
      }
    }

    case 'Family': {
      const kwCandidates: KeywordSuggestion[] = []
      for (const m of FAMILY_MEMBERS) {
        kwCandidates.push({ label: m.name, kind: 'Member' })
        kwCandidates.push({ label: m.relationship, kind: 'Relationship' })
        kwCandidates.push({ label: m.bloodGroup, kind: 'Blood' })
      }
      for (const p of PENDING_MEMBERS) {
        kwCandidates.push({ label: p.name, kind: 'Pending' })
        kwCandidates.push({ label: p.relationship, kind: 'Relationship' })
      }
      const matchedMembers = q
        ? FAMILY_MEMBERS.filter((m) =>
            matchesTokens(`${m.name} ${m.relationship} ${m.bloodGroup} ${m.lastRecord} ${m.nextCheckup}`, q)
          ).map((m) => ({
            id: m.id,
            title: m.name,
            subtitle: `${m.relationship} · Blood ${m.bloodGroup} · Last: ${m.lastRecord}`,
            badge: m.relationship,
            kind: 'family' as const,
            payload: m.name,
          }))
        : []
      return {
        placeholder: 'Search family members, relationship, blood group…',
        scopeLabel: 'Searching in: Family',
        keywords: dedupeKeywords(kwCandidates, q),
        items: matchedMembers,
      }
    }

    case 'AI': {
      const kwCandidates: KeywordSuggestion[] = [
        ...PAST_AI_QUESTIONS.map((item) => ({ label: item.q, kind: 'Past question' })),
        ...RECORDS.slice(0, 4).map((r) => ({ label: r.reason, kind: 'Record topic' })),
      ]
      const items: SectionSearchItem[] = q
        ? [
            ...PAST_AI_QUESTIONS.filter((item) => matchesTokens(`${item.q} ${item.date}`, q)).map((item, idx) => ({
              id: `ai-q-${idx}`,
              title: item.q,
              subtitle: `Asked ${item.date}`,
              badge: 'Question',
              kind: 'ai-question' as const,
              payload: item.q,
            })),
            ...RECORDS.filter((r) => matchesTokens(`${r.hospital} ${r.reason} ${r.date} ${r.doctor}`, q))
              .slice(0, 3)
              .map((r) => ({
                id: `ai-rec-${r.id}`,
                title: r.reason,
                subtitle: `${r.hospital} · ${r.date}`,
                badge: 'Context',
                kind: 'ai-record' as const,
                payload: r.id,
              })),
          ]
        : []
      return {
        placeholder: 'Search past AI questions & record context…',
        scopeLabel: 'Searching in: Chraka AI',
        keywords: dedupeKeywords(kwCandidates, q),
        items,
      }
    }

    case 'plans': {
      const kwCandidates: KeywordSuggestion[] = PLAN_ITEMS.map((p) => ({
        label: p.name,
        kind: p.price,
      }))
      const items: SectionSearchItem[] = q
        ? PLAN_ITEMS.filter((p) => matchesTokens(`${p.name} ${p.price} ${p.storage} ${p.features}`, q)).map((p) => ({
            id: p.id,
            title: `${p.name} plan`,
            subtitle: `${p.price} · ${p.storage}`,
            badge: 'Plan',
            kind: 'plan' as const,
            payload: p.id,
          }))
        : []
      return {
        placeholder: 'Search plans & features (Basic, Care, Family Care)…',
        scopeLabel: 'Searching in: Plans & Billing',
        keywords: dedupeKeywords(kwCandidates, q),
        items,
      }
    }

    case 'payment': {
      const kwCandidates: KeywordSuggestion[] = [
        ...PAYMENT_OPTIONS.map((o) => ({ label: o.title, kind: 'Method' })),
        ...PLAN_ITEMS.map((p) => ({ label: p.name, kind: 'Plan' })),
      ]
      const items: SectionSearchItem[] = q
        ? PAYMENT_OPTIONS.filter((o) => matchesTokens(`${o.title} ${o.subtitle}`, q)).map((o) => ({
            id: o.id,
            title: o.title,
            subtitle: o.subtitle,
            badge: o.badge,
            kind: 'payment-method' as const,
            payload: o.id,
          }))
        : []
      return {
        placeholder: 'Search payment methods & plans (UPI, Card, Netbanking)…',
        scopeLabel: 'Searching in: Payment Gateway',
        keywords: dedupeKeywords(kwCandidates, q),
        items,
      }
    }

    case 'profile':
    default: {
      const kwCandidates: KeywordSuggestion[] = [
        { label: OWNER.name, kind: 'Name' },
        { label: OWNER.id, kind: 'Chraka ID' },
        { label: OWNER.bloodGroup, kind: 'Blood' },
        { label: OWNER.plan, kind: 'Plan' },
      ]
      const items: SectionSearchItem[] = q
        ? PROFILE_ITEMS.filter((p) => matchesTokens(`${p.title} ${p.subtitle}`, q)).map((p) => ({
            id: p.id,
            title: p.title,
            subtitle: p.subtitle,
            badge: p.badge,
            kind: 'profile' as const,
            payload: p.id,
          }))
        : []
      return {
        placeholder: 'Search your profile, Chraka ID, blood group…',
        scopeLabel: 'Searching in: Profile',
        keywords: dedupeKeywords(kwCandidates, q),
        items,
      }
    }
  }
}
