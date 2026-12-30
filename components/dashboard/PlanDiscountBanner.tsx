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
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 18,
        padding: '28px 34px',
        marginBottom: 28,
        background: 'linear-gradient(118deg, #07232B 0%, #0B2F3A 56%, #144957 100%)',
        border: '1px solid rgba(226,194,117,0.30)',
        boxShadow: '0 14px 36px rgba(11,47,58,0.14)',
        color: '#FFFFFF',
      }}
    >
      {/* Subtle studio lighting accents matching Chraka ad displays */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 88% 18%, rgba(226,194,117,0.22) 0%, rgba(226,194,117,0) 48%), radial-gradient(circle at 14% 92%, rgba(45,122,122,0.28) 0%, rgba(45,122,122,0) 50%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 24,
        }}
      >
        {/* Left — Ad spotlight headline & value copy */}
        <div style={{ minWidth: 280, flex: '1.2 1 380px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#E2C275',
              marginBottom: 10,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: '#E2C275',
              }}
            />
            {PLAN_DISPLAY_LABEL[currentPlan]} Member Privilege · Partner Offer
          </div>

          {active ? (
            <div
              style={{
                fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
                fontSize: 34,
                fontWeight: 600,
                color: '#FFFFFF',
                lineHeight: 1.08,
                letterSpacing: '-0.015em',
              }}
            >
              {active.discountPercent}% off counter bills{' '}
              <span style={{ color: '#E2C275' }}>
                up to ₹{active.maxBillAmount.toLocaleString('en-IN')}
              </span>
            </div>
          ) : (
            <div
              style={{
                fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
                fontSize: 30,
                fontWeight: 600,
                color: '#FFFFFF',
                lineHeight: 1.12,
              }}
            >
              Unlock member bill savings
            </div>
          )}

          <div
            style={{
              fontSize: 14,
              lineHeight: 1.55,
              color: 'rgba(255,255,255,0.84)',
              marginTop: 8,
              maxWidth: 560,
            }}
          >
            {active
              ? `Save up to ₹${active.maxSavings.toLocaleString('en-IN')} on your counter bill.`
              : 'Upgrade from Basic to Care or Family Care to apply counter bill discounts.'}
          </div>

          <div
            style={{
              marginTop: 14,
              fontSize: 12,
              color: 'rgba(255,255,255,0.68)',
              letterSpacing: '0.01em',
            }}
          >
            Show your Chraka AI card at the billing desk · Applied automatically
          </div>
        </div>

        {/* Right — Featured savings box + Plan tier strip */}
        <div
          style={{
            flex: '0 1 390px',
            minWidth: 300,
            background: 'rgba(255,255,255,0.07)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: 14,
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {active && (
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                paddingBottom: 10,
                borderBottom: '1px solid rgba(255,255,255,0.14)',
              }}
            >
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.66)' }}>
                  Your instant savings
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.82)', marginTop: 2 }}>
                  On counter bill up to ₹{active.maxBillAmount.toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    fontFamily: "'Cormorant Garamond', 'Lora', Georgia, serif",
                    fontSize: 30,
                    fontWeight: 700,
                    color: '#E2C275',
                    lineHeight: 1,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  Save ₹{active.maxSavings.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 8,
            }}
          >
            {PLAN_ORDER.map((p) => {
              const tier = rule.plans[p]
              const isCurrent = p === currentPlan
              return (
                <div
                  key={p}
                  style={{
                    padding: '9px 10px',
                    borderRadius: 10,
                    background: isCurrent ? 'rgba(226,194,117,0.18)' : 'rgba(255,255,255,0.04)',
                    border: isCurrent
                      ? '1px solid rgba(226,194,117,0.62)'
                      : '1px solid rgba(255,255,255,0.10)',
                    fontSize: 12,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 4,
                      fontWeight: 700,
                      color: isCurrent ? '#E2C275' : 'rgba(255,255,255,0.86)',
                    }}
                  >
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {PLAN_DISPLAY_LABEL[p]}
                    </span>
                    {isCurrent && (
                      <span style={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', color: '#E2C275', flexShrink: 0 }}>
                        You
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      color: isCurrent ? '#FFFFFF' : 'rgba(255,255,255,0.72)',
                      fontWeight: isCurrent ? 700 : 500,
                      fontVariantNumeric: 'tabular-nums',
                      fontSize: 11.5,
                    }}
                  >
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
    </div>
  )
}
