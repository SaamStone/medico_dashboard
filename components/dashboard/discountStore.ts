'use client'

import { useEffect, useState } from 'react'
import type { Plan } from './data'

export interface PlanDiscountTier {
  discountPercent: number // 0 means no discount for this plan
  maxBillAmount: number   // discount applies up to this bill (INR)
}

export interface PartnerDiscountRule {
  id: string
  targetType: 'hospital' | 'doctor'
  targetId: string
  targetName: string
  enabled: boolean
  plans: {
    basic: PlanDiscountTier
    care: PlanDiscountTier
    'family-care': PlanDiscountTier
  }
  note?: string
  updatedAt: string
}

export interface ResolvedPlanDiscount {
  ruleId: string
  plan: Plan
  planLabel: string
  priorityRank: number // 3 = Family Care (highest), 2 = Care, 1 = Basic
  discountPercent: number
  maxBillAmount: number
  maxSavings: number
  badgeText: string
  note?: string
}

const DISCOUNTS_STORAGE_KEY = 'chraka_partner_discounts_v1'
const DISCOUNTS_EVENT = 'chraka:discounts-updated'
const DISCOUNTS_CHANNEL = 'chraka_discounts_sync'

export const PLAN_PRIORITY_RANK: Record<Plan, number> = {
  'family-care': 3,
  care: 2,
  basic: 1,
}

export const PLAN_DISPLAY_LABEL: Record<Plan, string> = {
  'family-care': 'Family Care',
  care: 'Care',
  basic: 'Basic',
}

export const INITIAL_DISCOUNT_RULES: PartnerDiscountRule[] = [
  {
    id: 'DISC-101',
    targetType: 'hospital',
    targetId: 'hosp-1',
    targetName: 'Yashoda Hospitals',
    enabled: true,
    plans: {
      'family-care': { discountPercent: 20, maxBillAmount: 5000 },
      care: { discountPercent: 12, maxBillAmount: 3000 },
      basic: { discountPercent: 5, maxBillAmount: 1000 },
    },
    note: 'Valid on OP billing & diagnostics at Yashoda counter.',
    updatedAt: '30 Dec 2026',
  },
  {
    id: 'DISC-102',
    targetType: 'hospital',
    targetId: 'hosp-2',
    targetName: 'Apollo Hospitals',
    enabled: true,
    plans: {
      'family-care': { discountPercent: 15, maxBillAmount: 6000 },
      care: { discountPercent: 10, maxBillAmount: 3500 },
      basic: { discountPercent: 0, maxBillAmount: 0 },
    },
    note: 'Applicable on consultation & lab bills for Care and Family Care.',
    updatedAt: '30 Dec 2026',
  },
  {
    id: 'DISC-103',
    targetType: 'hospital',
    targetId: 'hosp-8',
    targetName: "Rainbow Children's Hospital",
    enabled: true,
    plans: {
      'family-care': { discountPercent: 18, maxBillAmount: 4000 },
      care: { discountPercent: 12, maxBillAmount: 2500 },
      basic: { discountPercent: 5, maxBillAmount: 1000 },
    },
    note: 'Paediatric OP & vaccination counter discount.',
    updatedAt: '30 Dec 2026',
  },
  {
    id: 'DISC-201',
    targetType: 'doctor',
    targetId: 'doc-1',
    targetName: 'Dr. Anjali Reddy',
    enabled: true,
    plans: {
      'family-care': { discountPercent: 20, maxBillAmount: 3000 },
      care: { discountPercent: 12, maxBillAmount: 2000 },
      basic: { discountPercent: 5, maxBillAmount: 1000 },
    },
    note: 'Valid on dermatology clinic consultation & procedures.',
    updatedAt: '30 Dec 2026',
  },
  {
    id: 'DISC-202',
    targetType: 'doctor',
    targetId: 'doc-9',
    targetName: 'Dr. Kavitha Rao',
    enabled: true,
    plans: {
      'family-care': { discountPercent: 15, maxBillAmount: 2500 },
      care: { discountPercent: 10, maxBillAmount: 1500 },
      basic: { discountPercent: 0, maxBillAmount: 0 },
    },
    note: 'Child care & paediatric consultation discount.',
    updatedAt: '30 Dec 2026',
  },
  {
    id: 'DISC-203',
    targetType: 'doctor',
    targetId: 'doc-2',
    targetName: 'Dr. Kiran Rao',
    enabled: true,
    plans: {
      'family-care': { discountPercent: 15, maxBillAmount: 4000 },
      care: { discountPercent: 8, maxBillAmount: 2000 },
      basic: { discountPercent: 0, maxBillAmount: 0 },
    },
    note: 'Orthopaedics clinic OP & follow-up billing.',
    updatedAt: '30 Dec 2026',
  },
  {
    id: 'DISC-204',
    targetType: 'doctor',
    targetId: 'doc-5',
    targetName: 'Dr. Ramesh Gupta',
    enabled: true,
    plans: {
      'family-care': { discountPercent: 18, maxBillAmount: 5000 },
      care: { discountPercent: 10, maxBillAmount: 2500 },
      basic: { discountPercent: 5, maxBillAmount: 1000 },
    },
    note: 'Cardiology consultation & ECG package bill.',
    updatedAt: '30 Dec 2026',
  },
]

export function loadDiscountRules(): PartnerDiscountRule[] {
  if (typeof window === 'undefined') return INITIAL_DISCOUNT_RULES
  try {
    const raw = window.localStorage.getItem(DISCOUNTS_STORAGE_KEY)
    if (!raw) return INITIAL_DISCOUNT_RULES
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : INITIAL_DISCOUNT_RULES
  } catch {
    return INITIAL_DISCOUNT_RULES
  }
}

export function saveDiscountRules(rules: PartnerDiscountRule[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(DISCOUNTS_STORAGE_KEY, JSON.stringify(rules))
    window.dispatchEvent(new CustomEvent(DISCOUNTS_EVENT))
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(DISCOUNTS_CHANNEL)
      ch.postMessage({ type: 'discounts-updated' })
      ch.close()
    }
  } catch {
    // ignore storage errors gracefully
  }
}

export function upsertDiscountRuleFromFounder(
  rule: Omit<PartnerDiscountRule, 'id' | 'updatedAt'> & { id?: string }
): PartnerDiscountRule[] {
  const current = loadDiscountRules()
  const now = new Date()
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const updatedAt = `${String(now.getDate()).padStart(2, '0')} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`

  const existingIdx = current.findIndex(
    (r) =>
      (rule.id && r.id === rule.id) ||
      (r.targetType === rule.targetType && r.targetId === rule.targetId)
  )

  let next: PartnerDiscountRule[]
  if (existingIdx >= 0) {
    next = [...current]
    next[existingIdx] = {
      ...current[existingIdx],
      ...rule,
      id: current[existingIdx].id,
      updatedAt,
    }
  } else {
    const created: PartnerDiscountRule = {
      ...rule,
      id: `DISC-${Date.now().toString().slice(-4)}`,
      updatedAt,
    }
    next = [created, ...current]
  }
  saveDiscountRules(next)
  return next
}

export function toggleDiscountRuleFromFounder(ruleId: string): PartnerDiscountRule[] {
  const next = loadDiscountRules().map((r) =>
    r.id === ruleId ? { ...r, enabled: !r.enabled } : r
  )
  saveDiscountRules(next)
  return next
}

export function removeDiscountRuleFromFounder(ruleId: string): PartnerDiscountRule[] {
  const next = loadDiscountRules().filter((r) => r.id !== ruleId)
  saveDiscountRules(next)
  return next
}

export function findRuleForTarget(
  rules: PartnerDiscountRule[],
  targetType: 'hospital' | 'doctor',
  targetId: string,
  targetName?: string
): PartnerDiscountRule | undefined {
  return rules.find(
    (r) =>
      r.targetType === targetType &&
      (r.targetId === targetId ||
        (targetName && r.targetName.trim().toLowerCase() === targetName.trim().toLowerCase()))
  )
}

export function resolveDiscountForPlan(
  rule: PartnerDiscountRule | undefined,
  plan: Plan
): ResolvedPlanDiscount | null {
  if (!rule || !rule.enabled) return null
  const tier = rule.plans[plan]
  if (!tier || tier.discountPercent <= 0 || tier.maxBillAmount <= 0) return null
  const maxSavings = Math.round((tier.maxBillAmount * tier.discountPercent) / 100)
  return {
    ruleId: rule.id,
    plan,
    planLabel: PLAN_DISPLAY_LABEL[plan],
    priorityRank: PLAN_PRIORITY_RANK[plan],
    discountPercent: tier.discountPercent,
    maxBillAmount: tier.maxBillAmount,
    maxSavings,
    badgeText: `${tier.discountPercent}% off · Up to ₹${tier.maxBillAmount.toLocaleString('en-IN')} bill`,
    note: rule.note,
  }
}

export function usePartnerDiscounts(): PartnerDiscountRule[] {
  const [rules, setRules] = useState<PartnerDiscountRule[]>(INITIAL_DISCOUNT_RULES)

  useEffect(() => {
    const sync = () => setRules(loadDiscountRules())
    sync()
    window.addEventListener(DISCOUNTS_EVENT, sync)
    window.addEventListener('storage', sync)
    let ch: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(DISCOUNTS_CHANNEL)
      ch.onmessage = sync
    }
    return () => {
      window.removeEventListener(DISCOUNTS_EVENT, sync)
      window.removeEventListener('storage', sync)
      ch?.close()
    }
  }, [])

  return rules
}
