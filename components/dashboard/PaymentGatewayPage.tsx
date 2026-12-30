'use client'

import { useState, useEffect } from 'react'
import type { Plan, OPBooking } from './data'
import { OWNER } from './data'

export interface CheckoutSelection {
  plan: Plan
  billing: 'monthly' | 'yearly'
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet'

interface PaymentGatewayPageProps {
  initialSelection?: CheckoutSelection
  opBooking?: OPBooking | null
  externalMethod?: { method: PaymentMethod; key: number } | null
  onBack: () => void
  onNavigate: (page: string) => void
}

const PLAN_DETAILS: Record<Plan, { name: string; storage: string; monthly: number; yearly: number }> = {
  basic:         { name: 'Basic',       storage: '1 GB',  monthly: 0,   yearly: 0 },
  care:          { name: 'Care',        storage: '10 GB', monthly: 299, yearly: 2990 },
  'family-care': { name: 'Family Care', storage: '50 GB', monthly: 599, yearly: 5990 },
}

const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra']
const WALLETS = ['Amazon Pay', 'Paytm Wallet', 'PhonePe Wallet']

/**
 * Payment gateway placeholder page.
 * Ready to connect a live provider SDK (e.g. Razorpay, Stripe, Cashfree) later.
 */
export default function PaymentGatewayPage({
  initialSelection,
  opBooking,
  externalMethod,
  onBack,
}: PaymentGatewayPageProps) {
  const [checkoutKind, setCheckoutKind] = useState<'plan' | 'op'>(opBooking ? 'op' : 'plan')
  const [selectedPlan, setSelectedPlan] = useState<Plan>(initialSelection?.plan ?? 'family-care')
  const [billing, setBilling] = useState<'monthly' | 'yearly'>(initialSelection?.billing ?? 'monthly')
  const [method, setMethod] = useState<PaymentMethod>('upi')

  useEffect(() => {
    if (opBooking) setCheckoutKind('op')
  }, [opBooking])

  useEffect(() => {
    if (externalMethod) {
      setMethod(externalMethod.method)
    }
  }, [externalMethod])

  // Method form inputs
  const [upiId, setUpiId] = useState('')
  const [cardHolder, setCardHolder] = useState(OWNER.name)
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [selectedBank, setSelectedBank] = useState(BANKS[0])
  const [selectedWallet, setSelectedWallet] = useState(WALLETS[0])

  // Pending-gateway submission notice
  const [gatewayNotice, setGatewayNotice] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const isOpCheckout = checkoutKind === 'op' && !!opBooking
  const planInfo = PLAN_DETAILS[selectedPlan]
  const amount = isOpCheckout
    ? opBooking.totalPayable
    : billing === 'monthly'
    ? planInfo.monthly
    : planInfo.yearly
  const isFree = amount === 0

  const handleMethodChange = (nextMethod: PaymentMethod) => {
    setMethod(nextMethod)
    setFormError(null)
    setGatewayNotice(null)
  }

  const handleCheckout = () => {
    setFormError(null)
    setGatewayNotice(null)

    if (!isFree) {
      if (method === 'upi' && !upiId.trim()) {
        setFormError('Enter a UPI ID (for example, name@okhdfcbank) to continue.')
        return
      }
      if (method === 'card' && (!cardHolder.trim() || cardNumber.replace(/\s+/g, '').length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3)) {
        setFormError('Enter complete card details before proceeding.')
        return
      }
    }

    // TODO: Replace this block with live payment gateway SDK call (Razorpay / Stripe / Cashfree)
    const methodLabel =
      method === 'upi'
        ? `UPI (${upiId.trim()})`
        : method === 'card'
        ? 'Card'
        : method === 'netbanking'
        ? `Netbanking (${selectedBank})`
        : `Wallet (${selectedWallet})`

    const shortMethod: 'UPI' | 'Card' | 'Netbanking' | 'Wallet' =
      method === 'upi'
        ? 'UPI'
        : method === 'card'
        ? 'Card'
        : method === 'netbanking'
        ? 'Netbanking'
        : 'Wallet'

    try {
      const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const d = new Date()
      const dateStr = `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
      const payId = `PAY ${Math.floor(1000 + Math.random() * 9000)}`
      const entry = {
        id: payId,
        date: dateStr,
        source: isOpCheckout ? 'Patient · OP Fee' : 'Patient · Plan',
        payerName: OWNER.name,
        payerId: OWNER.id,
        referenceId: isOpCheckout ? opBooking.doctorName : `${planInfo.name} (${billing})`,
        description: isOpCheckout
          ? `${opBooking.mode === 'online' ? 'Online OP' : 'Offline OP'} · ${opBooking.hospital} · ${opBooking.dateLabel}`
          : `${planInfo.name} subscription (${billing})`,
        amount,
        status: isFree ? 'Paid' : 'Pending',
        method: shortMethod,
        addedManually: false,
      }
      const existingRaw = window.localStorage.getItem('chraka_payments_v1')
      const existing = existingRaw ? JSON.parse(existingRaw) : []
      const nextList = Array.isArray(existing) ? [entry, ...existing] : [entry]
      window.localStorage.setItem('chraka_payments_v1', JSON.stringify(nextList))
      window.dispatchEvent(new CustomEvent('chraka:payments-updated'))
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('chraka_payments_sync')
        ch.postMessage({ type: 'payments-updated' })
        ch.close()
      }
    } catch {
      // Ignore storage errors cleanly
    }

    if (isOpCheckout) {
      setGatewayNotice(
        `Payment gateway integration is pending. OP booking payload prepared for ${opBooking.doctorName} (${opBooking.mode === 'online' ? 'Online OP' : 'Offline OP'}, ${opBooking.dateLabel} at ${opBooking.timeSlot}) — ₹${amount.toLocaleString('en-IN')} (includes ₹${opBooking.platformFee} platform fee) via ${methodLabel}.`
      )
      return
    }

    setGatewayNotice(
      isFree
        ? `Basic plan selected (Free). Ready to confirm downgrade without payment.`
        : `Payment gateway integration is pending. Checkout payload prepared for ${planInfo.name} (${billing}) — ₹${amount.toLocaleString('en-IN')} via ${methodLabel}.`
    )
  }

  return (
    <div className="ch-page" style={{ paddingTop: 28 }}>
      {/* Back navigation */}
      <button
        type="button"
        className="ch-btn ch-btn-ghost"
        onClick={onBack}
        style={{ marginBottom: 20, paddingLeft: 0 }}
      >
        {isOpCheckout ? '← Back to Book OP' : '← Back to Plans & Billing'}
      </button>

      {/* Pending gateway status banner */}
      <div
        className="ch-card"
        style={{
          padding: '16px 20px',
          marginBottom: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          borderColor: 'rgba(201,138,27,0.35)',
          background: 'rgba(201,138,27,0.05)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ch-amber)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
            <line x1="1" y1="10" x2="23" y2="10" />
          </svg>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)' }}>
              Payment gateway integration pending
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 2 }}>
              Checkout UI and plan order summary are ready. Live payment provider (UPI / Card / Netbanking) will be connected here later.
            </div>
          </div>
        </div>
        <span className="ch-badge ch-badge-amber">Setup pending</span>
      </div>

      {/* Main two-column checkout layout */}
      <div className="ch-checkout-grid">
        {/* LEFT COLUMN — Payment Method */}
        <div className="ch-card" style={{ padding: 28 }}>
          <p className="ch-label">Checkout</p>
          <h2
            style={{
              fontFamily: "'Cormorant Garamond','Lora',Georgia,serif",
              fontSize: 26,
              fontWeight: 600,
              color: 'var(--navy)',
              marginBottom: 20,
            }}
          >
            Select payment method
          </h2>

          {/* Payment method selector tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
            {(
              [
                { id: 'upi', label: 'UPI' },
                { id: 'card', label: 'Card' },
                { id: 'netbanking', label: 'Netbanking' },
                { id: 'wallet', label: 'Wallet' },
              ] as const
            ).map((opt) => {
              const active = method === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleMethodChange(opt.id)}
                  style={{
                    flex: '1 1 88px',
                    height: 42,
                    padding: '0 14px',
                    borderRadius: 10,
                    border: `1.5px solid ${active ? 'var(--navy)' : 'var(--ch-border)'}`,
                    background: active ? 'var(--navy)' : 'var(--bg-surface)',
                    color: active ? '#fff' : 'var(--text-primary)',
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s',
                  }}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          {isFree ? (
            <div
              style={{
                padding: '20px',
                borderRadius: 12,
                background: 'var(--bg-surface)',
                border: '1px solid var(--ch-border)',
                fontSize: 14,
                color: 'var(--text-sec)',
                lineHeight: 1.6,
              }}
            >
              The Basic plan is free (₹0). No payment instrument is required to switch to Basic.
            </div>
          ) : (
            <>
              {/* UPI form */}
              {method === 'upi' && (
                <div className="ch-form-group" style={{ marginBottom: 0 }}>
                  <label className="ch-label-text" htmlFor="ch-upi-id">UPI ID / VPA</label>
                  <input
                    id="ch-upi-id"
                    className="ch-input"
                    type="text"
                    placeholder="e.g. ravikumar@okhdfcbank"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                  <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 8 }}>
                    Supports Google Pay, PhonePe, Paytm, and BHIM UPI.
                  </div>
                </div>
              )}

              {/* Card form */}
              {method === 'card' && (
                <div>
                  <div className="ch-form-group">
                    <label className="ch-label-text" htmlFor="ch-card-name">Name on card</label>
                    <input
                      id="ch-card-name"
                      className="ch-input"
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                    />
                  </div>
                  <div className="ch-form-group">
                    <label className="ch-label-text" htmlFor="ch-card-number">Card number</label>
                    <input
                      id="ch-card-number"
                      className="ch-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={19}
                      placeholder="4111 1111 1111 1111"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                    />
                  </div>
                  <div className="ch-form-row" style={{ marginBottom: 0 }}>
                    <div>
                      <label className="ch-label-text" htmlFor="ch-card-exp">Expiry (MM/YY)</label>
                      <input
                        id="ch-card-exp"
                        className="ch-input"
                        type="text"
                        maxLength={5}
                        placeholder="08/29"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="ch-label-text" htmlFor="ch-card-cvv">CVV</label>
                      <input
                        id="ch-card-cvv"
                        className="ch-input"
                        type="password"
                        maxLength={4}
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Netbanking selector */}
              {method === 'netbanking' && (
                <div>
                  <label className="ch-label-text" htmlFor="ch-bank-select">Select bank</label>
                  <select
                    id="ch-bank-select"
                    className="ch-input"
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                  >
                    {BANKS.map((bank) => (
                      <option key={bank} value={bank}>{bank}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Wallet selector */}
              {method === 'wallet' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {WALLETS.map((w) => (
                    <label
                      key={w}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '12px 14px',
                        borderRadius: 10,
                        border: `1px solid ${selectedWallet === w ? 'var(--navy)' : 'var(--ch-border)'}`,
                        background: selectedWallet === w ? 'var(--bg-surface)' : 'var(--bg-card)',
                        cursor: 'pointer',
                        fontSize: 14,
                      }}
                    >
                      <input
                        type="radio"
                        name="wallet"
                        checked={selectedWallet === w}
                        onChange={() => setSelectedWallet(w)}
                        style={{ accentColor: 'var(--navy)' }}
                      />
                      <span>{w}</span>
                    </label>
                  ))}
                </div>
              )}
            </>
          )}

          {formError && (
            <div style={{ marginTop: 16, fontSize: 13, color: 'var(--ch-error)', fontWeight: 500 }}>
              {formError}
            </div>
          )}

          {gatewayNotice && (
            <div
              style={{
                marginTop: 18,
                padding: '14px 16px',
                borderRadius: 10,
                background: 'var(--bg-surface)',
                border: '1px solid var(--ch-border)',
                fontSize: 13,
                color: 'var(--navy)',
                lineHeight: 1.55,
              }}
            >
              {gatewayNotice}
            </div>
          )}

          {/* Security footer */}
          <div
            style={{
              marginTop: 24,
              paddingTop: 16,
              borderTop: '1px solid var(--ch-border)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12,
              color: 'var(--text-sec)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>256-bit encrypted checkout slot · Payment provider will be connected in production</span>
          </div>
        </div>

        {/* RIGHT COLUMN — Order Summary */}
        <div className="ch-card" style={{ padding: 28 }}>
          <p className="ch-label">Order summary</p>
          <h2
            style={{
              fontFamily: "'Cormorant Garamond','Lora',Georgia,serif",
              fontSize: 24,
              fontWeight: 600,
              color: 'var(--navy)',
              marginBottom: 18,
            }}
          >
            {isOpCheckout ? 'OP booking & platform fee' : 'Plan & billing details'}
          </h2>

          {opBooking && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 18 }}>
              <button
                type="button"
                onClick={() => { setCheckoutKind('op'); setGatewayNotice(null) }}
                style={{
                  height: 36,
                  borderRadius: 8,
                  border: `1px solid ${checkoutKind === 'op' ? 'var(--navy)' : 'var(--ch-border)'}`,
                  background: checkoutKind === 'op' ? 'var(--navy)' : 'var(--bg-surface)',
                  color: checkoutKind === 'op' ? '#fff' : 'var(--text-primary)',
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              >
                OP Booking Fee
              </button>
              <button
                type="button"
                onClick={() => { setCheckoutKind('plan'); setGatewayNotice(null) }}
                style={{
                  height: 36,
                  borderRadius: 8,
                  border: `1px solid ${checkoutKind === 'plan' ? 'var(--navy)' : 'var(--ch-border)'}`,
                  background: checkoutKind === 'plan' ? 'var(--navy)' : 'var(--bg-surface)',
                  color: checkoutKind === 'plan' ? '#fff' : 'var(--text-primary)',
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              >
                Plan Upgrade
              </button>
            </div>
          )}

          {isOpCheckout ? (
            <div
              style={{
                padding: '16px 0',
                borderTop: '1px solid var(--ch-border)',
                borderBottom: '1px solid var(--ch-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                fontSize: 14,
                marginBottom: 20,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>Mode</span>
                <span style={{ fontWeight: 600, color: 'var(--navy)', textAlign: 'right' }}>
                  {opBooking.mode === 'online' ? 'Online OP (Video)' : 'Offline OP (In-person)'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>Doctor</span>
                <span style={{ fontWeight: 500, color: 'var(--text-primary)', textAlign: 'right' }}>{opBooking.doctorName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>Hospital</span>
                <span style={{ color: 'var(--text-primary)', textAlign: 'right' }}>{opBooking.hospital}, {opBooking.location}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>Schedule</span>
                <span style={{ fontWeight: 500, color: 'var(--navy)', textAlign: 'right' }}>
                  {opBooking.dateLabel} · {opBooking.timeSlot}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>Patient</span>
                <span style={{ color: 'var(--text-primary)', textAlign: 'right' }}>{opBooking.patientName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>
                  Consultation fee {opBooking.mode === 'offline' ? '(at hospital)' : ''}
                </span>
                <span style={{ color: 'var(--text-primary)', textAlign: 'right' }}>₹{opBooking.consultationFee}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>Platform fee</span>
                <span style={{ fontWeight: 600, color: 'var(--navy)', textAlign: 'right' }}>₹{opBooking.platformFee}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px dashed var(--ch-border)' }}>
                <span style={{ fontWeight: 600, color: 'var(--navy)' }}>Total payable</span>
                <span style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontSize: 24, fontWeight: 700, color: 'var(--navy)' }}>
                  ₹{amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ) : (
            <>
              {/* Plan selector */}
              <div className="ch-form-group">
                <label className="ch-label-text" htmlFor="ch-plan-select">Plan</label>
                <select
                  id="ch-plan-select"
                  className="ch-input"
                  value={selectedPlan}
                  onChange={(e) => {
                    setSelectedPlan(e.target.value as Plan)
                    setGatewayNotice(null)
                  }}
                >
                  <option value="basic">Basic — Free (1 GB)</option>
                  <option value="care">Care — {billing === 'monthly' ? '₹299/mo' : '₹2,990/yr'} (10 GB)</option>
                  <option value="family-care">Family Care — {billing === 'monthly' ? '₹599/mo' : '₹5,990/yr'} (50 GB)</option>
                </select>
              </div>

              {/* Billing cycle toggle */}
              <div className="ch-form-group">
                <span className="ch-label-text">Billing cycle</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {(['monthly', 'yearly'] as const).map((cycle) => (
                    <button
                      key={cycle}
                      type="button"
                      onClick={() => {
                        setBilling(cycle)
                        setGatewayNotice(null)
                      }}
                      style={{
                        height: 38,
                        padding: '0 8px',
                        borderRadius: 8,
                        border: `1px solid ${billing === cycle ? 'var(--navy)' : 'var(--ch-border)'}`,
                        background: billing === cycle ? 'var(--navy)' : 'var(--bg-surface)',
                        color: billing === cycle ? '#fff' : 'var(--text-primary)',
                        fontSize: 12,
                        fontWeight: 600,
                        fontFamily: 'inherit',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {cycle === 'monthly' ? 'Monthly' : 'Yearly · -20%'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Account + line items */}
              <div
                style={{
                  padding: '16px 0',
                  borderTop: '1px solid var(--ch-border)',
                  borderBottom: '1px solid var(--ch-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  fontSize: 14,
                  marginBottom: 20,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>Account</span>
                  <span style={{ fontWeight: 500, color: 'var(--text-primary)', textAlign: 'right' }}>{OWNER.name} ({OWNER.id})</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>Storage included</span>
                  <span style={{ fontWeight: 500, color: 'var(--text-primary)', textAlign: 'right' }}>{planInfo.storage}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ color: 'var(--text-sec)', flexShrink: 0 }}>Taxes</span>
                  <span style={{ color: 'var(--text-sec)', textAlign: 'right' }}>Inclusive of GST</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px dashed var(--ch-border)' }}>
                  <span style={{ fontWeight: 600, color: 'var(--navy)' }}>Total payable</span>
                  <span style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontSize: 24, fontWeight: 700, color: 'var(--navy)' }}>
                    {isFree ? '₹0' : `₹${amount.toLocaleString('en-IN')}`}
                  </span>
                </div>
              </div>
            </>
          )}

          <button
            type="button"
            className="ch-btn ch-btn-primary"
            style={{ width: '100%' }}
            onClick={handleCheckout}
          >
            {isFree ? 'Confirm Basic plan' : `Proceed to Pay ₹${amount.toLocaleString('en-IN')}`}
          </button>

          <button
            type="button"
            className="ch-btn ch-btn-secondary"
            style={{ width: '100%', marginTop: 10 }}
            onClick={onBack}
          >
            {isOpCheckout ? 'Modify OP booking' : 'Change plan'}
          </button>
        </div>
      </div>
    </div>
  )
}
