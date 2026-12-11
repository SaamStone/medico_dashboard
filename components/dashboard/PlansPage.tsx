'use client'

import { useState } from 'react'
import type { Plan } from './data'

interface PlansPageProps {
  currentPlan: Plan
  onNavigate: (page: string) => void
  onSelectPlan?: (plan: Plan, billing: 'monthly' | 'yearly') => void
}

const FEATURES = [
  { label: 'Own medical records', basic: true, care: true, family: true },
  { label: 'Browse doctors',      basic: true, care: true, family: true },
  { label: '1 GB storage',        basic: true, care: false, family: false },
  { label: '10 GB storage',       basic: false, care: true, family: false },
  { label: '50 GB storage',       basic: false, care: false, family: true },
  { label: 'AI suggestions',      basic: false, care: true, family: true },
  { label: 'Up to 5 family members', basic: false, care: false, family: true },
]

function Check({ yes, gold = false }: { yes: boolean, gold?: boolean }) {
  return yes
    ? <span style={{ color: gold ? 'var(--gold)' : 'var(--ch-success)', fontSize: 16 }}>✓</span>
    : <span style={{ color: 'var(--ch-border)', fontSize: 16 }}>✗</span>
}

export default function PlansPage({ currentPlan, onNavigate, onSelectPlan }: PlansPageProps) {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly')

  const isCurrent = (p: string) => currentPlan === p
  const proceedToGateway = (plan: Plan) => {
    if (onSelectPlan) {
      onSelectPlan(plan, billing)
    } else {
      onNavigate('payment')
    }
  }

  return (
    <div className="ch-page ch-plans-page">
      <div className="ch-page-header">
        <div>
          <p className="ch-label">Plans</p>
          <h1 className="ch-page-title">Choose the right plan</h1>
          <p className="ch-page-subtitle">Simple, transparent pricing. Change or cancel anytime.</p>
        </div>
        <button
          type="button"
          className="ch-btn ch-btn-secondary ch-btn-sm"
          onClick={() => proceedToGateway(currentPlan)}
        >
          Payment gateway →
        </button>
      </div>

      {/* Billing toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 48 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--ch-border)', borderRadius: 999, padding: 4, gap: 2 }}>
          {(['monthly', 'yearly'] as const).map(b => (
            <button key={b} onClick={() => setBilling(b)}
              style={{ height: 36, padding: '0 20px', borderRadius: 999, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500, fontFamily: 'inherit', transition: 'background 0.2s, color 0.2s',
                background: billing === b ? 'var(--navy)' : 'transparent',
                color: billing === b ? '#fff' : 'var(--text-sec)',
              }}>
              {b.charAt(0).toUpperCase() + b.slice(1)}
              {b === 'yearly' && billing !== 'yearly' && <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--gold)', fontWeight: 700 }}>Save 20%</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Plan cards */}
      <div className="ch-plan-grid" style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>

        {/* BASIC */}
        <div className="ch-plan-card">
          <div className="ch-plan-name" style={{ color: 'var(--navy)' }}>Basic</div>
          <div className="ch-plan-price" style={{ color: 'var(--navy)' }}>Free</div>
          <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>Forever free</div>
          <div style={{ height: 1, background: 'var(--ch-border)', margin: '4px 0' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
            {FEATURES.map(f => (
              <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                <Check yes={f.basic} />
                <span style={{ color: f.basic ? 'var(--text-primary)' : 'var(--text-sec)', textDecoration: !f.basic ? 'line-through' : 'none' }}>{f.label}</span>
              </div>
            ))}
          </div>
          <button
            className={`ch-btn ${isCurrent('basic') ? 'ch-btn-secondary' : 'ch-btn-primary'}`}
            style={{ width: '100%', marginTop: 8 }}
            disabled={isCurrent('basic')}
            onClick={() => proceedToGateway('basic')}
          >
            {isCurrent('basic') ? 'Current plan' : 'Switch to Basic'}
          </button>
        </div>

        {/* CARE */}
        <div className="ch-plan-card">
          <div className="ch-plan-name" style={{ color: 'var(--navy)' }}>Care</div>
          <div className="ch-plan-price" style={{ color: 'var(--navy)' }}>
            {billing === 'monthly' ? '₹299' : '₹2,990'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>per {billing === 'monthly' ? 'month' : 'year'}</div>
          <div style={{ height: 1, background: 'var(--ch-border)', margin: '4px 0' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
            {FEATURES.map(f => (
              <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                <Check yes={f.care} />
                <span style={{ color: f.care ? 'var(--text-primary)' : 'var(--text-sec)', textDecoration: !f.care ? 'line-through' : 'none' }}>{f.label}</span>
              </div>
            ))}
          </div>
          <button
            className={`ch-btn ${isCurrent('care') ? 'ch-btn-secondary' : 'ch-btn-primary'}`}
            style={{ width: '100%', marginTop: 8 }}
            disabled={isCurrent('care')}
            onClick={() => proceedToGateway('care')}
          >
            {isCurrent('care') ? 'Current plan' : 'Upgrade to Care'}
          </button>
        </div>

        {/* FAMILY CARE — featured */}
        <div className="ch-plan-card featured" style={{ position: 'relative' }}>
          {/* Best for families badge */}
          <div style={{ position: 'absolute', top: -12, right: 20, background: 'var(--navy)', border: '1px solid var(--gold)', color: 'var(--gold)', fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '3px 10px', borderRadius: 999 }}>
            Best for families
          </div>
          <div className="ch-plan-name" style={{ color: '#fff' }}>Family Care</div>
          <div className="ch-plan-price" style={{ color: '#fff' }}>
            {billing === 'monthly' ? '₹599' : '₹5,990'}
          </div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>per {billing === 'monthly' ? 'month' : 'year'}</div>
          <div style={{ height: 1, background: 'rgba(255,255,255,0.15)', margin: '4px 0' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
            {FEATURES.map(f => (
              <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                <Check yes={f.family} gold />
                <span style={{ color: f.family ? '#fff' : 'rgba(255,255,255,0.4)', textDecoration: !f.family ? 'line-through' : 'none' }}>{f.label}</span>
              </div>
            ))}
          </div>
          <button
            className="ch-btn"
            style={{ width: '100%', marginTop: 8, background: isCurrent('family-care') ? 'transparent' : 'var(--gold)', color: '#fff', border: isCurrent('family-care') ? '1.5px solid rgba(255,255,255,0.4)' : 'none' }}
            onClick={() => proceedToGateway('family-care')}
          >
            {isCurrent('family-care') ? 'Renew / Billing cycle' : 'Upgrade to Family Care'}
          </button>
        </div>
      </div>

      {/* Footer note */}
      <p style={{ textAlign: 'center', marginTop: 40, fontSize: 13, color: 'var(--text-sec)' }}>
        All prices in INR. Plans auto-renew. Cancel anytime from your profile.
      </p>
    </div>
  )
}
