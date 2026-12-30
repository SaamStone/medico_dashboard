'use client'

import type { Plan } from './data'
import type { PartnerDiscountRule, ResolvedPlanDiscount } from './discountStore'
import { PLAN_DISPLAY_LABEL, resolveDiscountForPlan } from './discountStore'

/** Plain white discount text placed directly over card photography — no box or pill. */
export function PhotoDiscountLabel({ discount }: { discount?: ResolvedPlanDiscount | null }) {
  if (!discount) return null
  return (
    <div
      style={{
        position: 'absolute',
        top: 13,
        left: 14,
        right: 52,
        zIndex: 2,
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: '0.01em',
        lineHeight: 1.3,
        textShadow: '0 1px 6px rgba(11,47,58,0.75), 0 1px 2px rgba(0,0,0,0.45)',
        fontVariantNumeric: 'tabular-nums',
        pointerEvents: 'none',
      }}
      title={`${discount.planLabel} priority discount: ${discount.discountPercent}% off up to ₹${discount.maxBillAmount.toLocaleString('en-IN')} bill`}
    >
      {discount.badgeText}
    </div>
  )
}

interface PlanDiscountBannerProps {
  rule: PartnerDiscountRule | undefined
  currentPlan: Plan
  providerName: string
}

const PLAN_ORDER: Plan[] = ['family-care', 'care', 'basic']

export default function PlanDiscountBanner({
  rule,
  currentPlan,
  providerName,
}: PlanDiscountBannerProps) {
  if (!rule || !rule.enabled) return null
  const active = resolveDiscountForPlan(rule, currentPlan)

  return (
    <div
      className="ch-card"
      style={{
        padding: '18px 22px',
        marginBottom: 24,
        background: '#FFFFFF',
        border: '1px solid var(--ch-border)',
        borderLeft: '3px solid #286C51',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 18 }}>
        <div style={{ minWidth: 260, flex: '1 1 320px' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#286C51', marginBottom: 4 }}>
            {PLAN_DISPLAY_LABEL[currentPlan]} member privilege
          </div>
          {active ? (
            <div style={{ fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif", fontSize: 23, fontWeight: 600, color: 'var(--navy)', lineHeight: 1.2 }}>
              {active.discountPercent}% off counter bills up to ₹{active.maxBillAmount.toLocaleString('en-IN')}
            </div>
          ) : (
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--navy)' }}>
              Care &amp; Family Care bill discount at {providerName}
            </div>
          )}
          <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 4 }}>
            {active
              ? `Save up to ₹${active.maxSavings.toLocaleString('en-IN')} on your ${providerName} bill.${active.note ? ` ${active.note}` : ''}`
              : rule.note || 'Upgrade from Basic to unlock member bill savings here.'}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(112px, 1fr))',
            border: '1px solid var(--ch-border)',
            borderRadius: 10,
            overflow: 'hidden',
            background: '#FBFAF7',
          }}
        >
          {PLAN_ORDER.map((p, idx) => {
            const tier = rule.plans[p]
            const isCurrent = p === currentPlan
            return (
              <div
                key={p}
                style={{
                  padding: '9px 12px',
                  background: isCurrent ? '#EEF5F2' : 'transparent',
                  borderLeft: idx > 0 ? '1px solid var(--ch-border)' : 'none',
                  fontSize: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 600, color: isCurrent ? '#0B2F3A' : '#4A555B' }}>
                  <span>{PLAN_DISPLAY_LABEL[p]}</span>
                  {isCurrent && (
                    <span style={{ fontSize: 10, fontWeight: 600, color: '#286C51' }}>· Active</span>
                  )}
                </div>
                <div style={{ marginTop: 3, color: isCurrent ? '#0B2F3A' : '#5B6B73', fontWeight: isCurrent ? 600 : 500, fontVariantNumeric: 'tabular-nums' }}>
                  {tier.discountPercent > 0 && tier.maxBillAmount > 0
                    ? `${tier.discountPercent}% · ≤ ₹${tier.maxBillAmount.toLocaleString('en-IN')}`
                    : 'Not covered'}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
