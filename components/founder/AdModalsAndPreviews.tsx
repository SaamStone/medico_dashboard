'use client'

import { useState, useRef, useEffect } from 'react'
import type {
  Advertiser,
  AdvertiserType,
  Campaign,
  CampaignPlacement,
  DisplayToggleState,
} from './founderTypes'
import {
  formatDateDDMMMYYYY,
  computeDaysBetweenDDMMMYYYY,
} from './founderData'
import { isIndexedDbMediaRef, resolveAdMediaUrl, storeAdMediaFile } from '../dashboard/adMediaStore'
import { badgeClassForStatus, ConfirmModal } from './CommonUI'
import { LineChart, BarChart } from './Charts'

/* ─── LIVE BANNER PREVIEW (exact patient look: Card, Image, Video, or HTML) ─ */
export function BannerLivePreview({
  headline,
  description,
  buttonLabel,
  bgColor,
  mediaType = 'card',
  mediaUrl,
  imageUrl,
  htmlContent,
  objectFit = 'cover',
  showOverlayText = true,
  destinationLink,
}: {
  headline: string
  description: string
  buttonLabel: string
  bgColor: string
  mediaType?: 'card' | 'image' | 'video' | 'html'
  mediaUrl?: string
  imageUrl?: string
  htmlContent?: string
  objectFit?: 'cover' | 'contain'
  showOverlayText?: boolean
  destinationLink?: string
}) {
  const rawUrl = mediaUrl ?? imageUrl
  const [resolvedUrl, setResolvedUrl] = useState<string | undefined>(
    rawUrl && !isIndexedDbMediaRef(rawUrl) ? rawUrl : undefined
  )

  useEffect(() => {
    let cancelled = false
    let objectUrl: string | undefined

    async function load() {
      if (!rawUrl) {
        setResolvedUrl(undefined)
        return
      }
      if (!isIndexedDbMediaRef(rawUrl)) {
        setResolvedUrl(rawUrl)
        return
      }
      const url = await resolveAdMediaUrl(rawUrl)
      if (!cancelled) {
        objectUrl = url
        setResolvedUrl(url)
      } else if (url?.startsWith('blob:')) {
        URL.revokeObjectURL(url)
      }
    }

    load()
    return () => {
      cancelled = true
      if (objectUrl?.startsWith('blob:')) URL.revokeObjectURL(objectUrl)
    }
  }, [rawUrl])

  const hasImage = mediaType === 'image' && !!resolvedUrl
  const hasVideo = mediaType === 'video' && !!resolvedUrl
  const hasHtml = mediaType === 'html' && !!htmlContent
  const showOverlay = !hasHtml && (mediaType === 'card' || showOverlayText)

  return (
    <div>
      <div className="chf-banner-preview" style={{ backgroundColor: bgColor || '#0B2F3A' }}>
        {hasImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resolvedUrl}
            alt={headline || 'Banner creative'}
            className="chf-banner-preview-bg"
            style={{ objectFit }}
          />
        )}

        {hasVideo && (
          <video
            src={resolvedUrl}
            className="chf-banner-preview-bg"
            style={{ objectFit }}
            muted
            autoPlay
            loop
            playsInline
          />
        )}

        {hasHtml && (
          <iframe
            title={headline || 'HTML Banner Preview'}
            srcDoc={htmlContent}
            sandbox="allow-popups allow-popups-to-escape-sandbox"
            style={{ width: '100%', height: '100%', border: 'none', display: 'block', position: 'relative', zIndex: 1 }}
          />
        )}

        {showOverlay && <div className="chf-banner-preview-overlay" />}
        <span className="chf-banner-sponsored">SPONSORED</span>

        {showOverlay && (
          <div className="chf-banner-preview-content">
            <div
              style={{
                fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                fontSize: 28,
                fontWeight: 600,
                color: '#FFFFFF',
                lineHeight: 1.15,
              }}
            >
              {headline || 'Campaign headline'}
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.84)' }}>
              {description || 'Short campaign description'}
            </div>
            {buttonLabel && (
              <div style={{ marginTop: 4 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    height: 38,
                    padding: '0 20px',
                    borderRadius: 999,
                    background: '#FFFFFF',
                    color: '#0B2F3A',
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  {buttonLabel}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
      {destinationLink && (
        <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text-sec)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span>
            Destination link: <span style={{ color: 'var(--navy)' }}>{destinationLink}</span>
          </span>
          <span className="chf-label-upper">
            Patient display slot · 16:6 (1600 × 600 px) · {mediaType.toUpperCase()}
          </span>
        </div>
      )}
    </div>
  )
}

/* ─── ADD / EDIT ADVERTISER MODAL ──────────────────────────────────────────── */
export function AdvertiserFormModal({
  initial,
  onSave,
  onClose,
}: {
  initial?: Advertiser
  onSave: (data: Omit<Advertiser, 'id' | 'joinedDate' | 'totalSpend' | 'spendHistory' | 'invoices'> & { id?: string }) => void
  onClose: () => void
}) {
  const [businessName, setBusinessName] = useState(initial?.businessName ?? '')
  const [type, setType] = useState<AdvertiserType>(initial?.type ?? 'Clinic')
  const [contactPerson, setContactPerson] = useState(initial?.contactPerson ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [city, setCity] = useState(initial?.city ?? 'Hyderabad')
  const [website, setWebsite] = useState(initial?.website ?? '')
  const [docName, setDocName] = useState(initial?.verificationDocName ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleSubmit = () => {
    if (!businessName.trim() || !contactPerson.trim()) return
    onSave({
      id: initial?.id,
      businessName: businessName.trim(),
      type,
      contactPerson: contactPerson.trim(),
      phone: phone.trim() || '+91 40 2000 0000',
      email: email.trim() || 'contact@example.in',
      city: city.trim() || 'Hyderabad',
      website: website.trim() || 'https://',
      verificationDocName: docName || undefined,
      status: initial?.status ?? 'Pending',
      businessVerified: initial?.businessVerified ?? false,
      contactVerified: initial?.contactVerified ?? false,
      termsAccepted: initial?.termsAccepted ?? true,
      notes: notes.trim(),
    })
    onClose()
  }

  return (
    <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="chf-modal chf-modal-lg">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 className="chf-section-title">{initial ? `Edit ${initial.businessName}` : 'Add advertiser'}</h3>
          <button type="button" onClick={onClose} className="chf-btn chf-btn-secondary" style={{ height: 34, padding: '0 12px' }}>
            Close
          </button>
        </div>

        <div className="chf-grid-2" style={{ gap: 16 }}>
          <div>
            <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Business name</label>
            <input className="chf-input" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Rainbow Diagnostics" />
          </div>
          <div>
            <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Type</label>
            <select className="chf-select" value={type} onChange={(e) => setType(e.target.value as AdvertiserType)}>
              {(['Clinic', 'Lab', 'Pharmacy', 'Wellness', 'Other'] as AdvertiserType[]).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Contact person</label>
            <input className="chf-input" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="Full name" />
          </div>
          <div>
            <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Phone</label>
            <input className="chf-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 40 XXXX XXXX" />
          </div>
          <div>
            <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Email</label>
            <input className="chf-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ads@clinic.in" />
          </div>
          <div>
            <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>City</label>
            <input className="chf-input" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div>
            <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Website</label>
            <input className="chf-input" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." />
          </div>
          <div>
            <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Verification documents</label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 52 }} onClick={() => fileRef.current?.click()}>
                Upload PDF / Reg.
              </button>
              <span style={{ color: 'var(--text-sec)', fontSize: 13 }}>{docName || 'No file selected'}</span>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) setDocName(f.name)
                }}
              />
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Notes</label>
          <textarea className="chf-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Compliance notes or slot preferences…" />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
          <button type="button" className="chf-btn chf-btn-secondary" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="chf-btn chf-btn-primary"
            disabled={!businessName.trim() || !contactPerson.trim()}
            onClick={handleSubmit}
          >
            {initial ? 'Save changes' : 'Add advertiser'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─── NEW / EDIT CAMPAIGN 3-STEP MODAL ─────────────────────────────────────── */
const BG_SWATCHES = ['#0B2F3A', '#0D3D4A', '#1A4A3A', '#2D3E50', '#1C3B47', '#0E3440']

export function CampaignWizardModal({
  advertisers,
  initial,
  defaultSlot,
  defaultPlacement,
  slotsMax = 10,
  onSave,
  onClose,
}: {
  advertisers: Advertiser[]
  initial?: Campaign
  defaultSlot?: number
  defaultPlacement?: CampaignPlacement
  slotsMax?: number
  onSave: (campaign: Omit<Campaign, 'id' | 'impressions' | 'clicks' | 'timeline' | 'dailySeries'> & { id?: string }, submitMode: 'Draft' | 'In review') => void
  onClose: () => void
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [advertiserId, setAdvertiserId] = useState(initial?.advertiserId ?? advertisers[0]?.id ?? '')
  const [name, setName] = useState(initial?.name ?? '')
  const [placement, setPlacement] = useState<CampaignPlacement>(initial?.placement ?? defaultPlacement ?? 'Records banner')

  const [headline, setHeadline] = useState(initial?.headline ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [buttonLabel, setButtonLabel] = useState(initial?.buttonLabel ?? 'Learn more')
  const [destinationLink, setDestinationLink] = useState(initial?.destinationLink ?? 'https://')
  const [bgColor, setBgColor] = useState(initial?.bgColor ?? '#0B2F3A')
  const [mediaType, setMediaType] = useState<'card' | 'image' | 'video' | 'html'>(
    initial?.mediaType ?? (initial?.imageUrl ? 'image' : 'card')
  )
  const [mediaUrl, setMediaUrl] = useState(initial?.mediaUrl ?? initial?.imageUrl ?? '')
  const [htmlContent, setHtmlContent] = useState(
    initial?.htmlContent ??
      '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#0B2F3A;color:#fff;font-family:sans-serif;"><div style="text-align:center;"><h2 style="margin:0 0 8px;">Custom Creative</h2><p style="margin:0;opacity:.8;">16:6 Patient Display</p></div></div>'
  )
  const [mediaFileName, setMediaFileName] = useState(initial?.mediaFileName ?? '')
  const [objectFit, setObjectFit] = useState<'cover' | 'contain'>(initial?.objectFit ?? 'cover')
  const [showOverlayText, setShowOverlayText] = useState<boolean>(initial?.showOverlayText ?? true)
  const [durationSec, setDurationSec] = useState<number>(initial?.durationSec ?? 5)
  const [uploadingMedia, setUploadingMedia] = useState(false)

  const [startDateInput, setStartDateInput] = useState('2026-12-18')
  const [endDateInput, setEndDateInput] = useState('2027-01-17')
  const [runDays, setRunDays] = useState<number>(initial?.runDays ?? 30)
  const [slidePosition, setSlidePosition] = useState<number>(initial?.slidePosition ?? defaultSlot ?? 1)
  const [fee, setFee] = useState<number>(initial?.fee ?? 18000)
  const [paymentStatus, setPaymentStatus] = useState<'Paid' | 'Unpaid' | 'Overdue'>(initial?.paymentStatus ?? 'Unpaid')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleRunDaysChange = (daysVal: number) => {
    const clean = Math.min(365, Math.max(1, daysVal || 1))
    setRunDays(clean)
    const startD = new Date(startDateInput)
    if (!Number.isNaN(startD.getTime())) {
      const endD = new Date(startD.getTime())
      endD.setDate(endD.getDate() + clean)
      setEndDateInput(endD.toISOString().slice(0, 10))
    }
  }

  const selectedAdv = advertisers.find((a) => a.id === advertiserId) ?? advertisers[0]

  const handleMediaFileUpload = async (file: File) => {
    setUploadingMedia(true)
    try {
      const ref = await storeAdMediaFile(file)
      setMediaUrl(ref)
      setMediaFileName(file.name)
      if (file.type.startsWith('video/')) {
        setMediaType('video')
      } else if (file.type.startsWith('image/')) {
        setMediaType('image')
      }
    } finally {
      setUploadingMedia(false)
    }
  }

  const canProceedFromCreative =
    mediaType === 'card'
      ? headline.trim().length > 0
      : mediaType === 'html'
      ? htmlContent.trim().length > 0
      : mediaUrl.trim().length > 0

  const submit = (targetStatus: 'Draft' | 'In review') => {
    if (!selectedAdv || !canProceedFromCreative) return
    onSave(
      {
        id: initial?.id,
        name: name.trim() || headline.trim() || mediaFileName || `${selectedAdv.businessName} ${mediaType.toUpperCase()}`,
        advertiserId: selectedAdv.id,
        advertiserName: selectedAdv.businessName,
        placement,
        startDate: initial?.startDate && step !== 3 ? initial.startDate : formatDateDDMMMYYYY(startDateInput),
        endDate: initial?.endDate && step !== 3 ? initial.endDate : formatDateDDMMMYYYY(endDateInput),
        runDays,
        slidePosition,
        status: targetStatus,
        fee,
        paymentStatus,
        headline: headline.trim() || (showOverlayText ? selectedAdv.businessName : ''),
        description: description.trim() || (showOverlayText ? selectedAdv.businessName : ''),
        buttonLabel: buttonLabel.trim() || (showOverlayText ? 'Learn more' : ''),
        destinationLink: destinationLink.trim() || 'https://chraka.ai',
        bgColor,
        imageUrl: mediaType === 'image' ? mediaUrl.trim() || undefined : undefined,
        mediaUrl: mediaType === 'image' || mediaType === 'video' ? mediaUrl.trim() || undefined : undefined,
        htmlContent: mediaType === 'html' ? htmlContent : undefined,
        mediaFileName: mediaFileName || undefined,
        mediaType,
        objectFit,
        showOverlayText,
        durationSec,
      },
      targetStatus
    )
    onClose()
  }

  return (
    <div className="chf-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="chf-modal chf-modal-lg">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div className="chf-label-upper">Step {step} of 3</div>
            <h3 className="chf-section-title">{initial ? `Edit ${initial.id}` : 'New campaign'}</h3>
          </div>
          <button type="button" onClick={onClose} className="chf-btn chf-btn-secondary" style={{ height: 34, padding: '0 12px' }}>
            Close
          </button>
        </div>

        {/* Stepper */}
        <div className="chf-tabs" style={{ marginBottom: 20 }}>
          {[
            { n: 1 as const, label: '1. Advertiser & placement' },
            { n: 2 as const, label: '2. Creative & preview' },
            { n: 3 as const, label: '3. Schedule & fee' },
          ].map((s) => (
            <button key={s.n} type="button" className={`chf-tab${step === s.n ? ' active' : ''}`} onClick={() => setStep(s.n)}>
              {s.label}
            </button>
          ))}
        </div>

        {step === 1 && (
          <div className="chf-stack" style={{ gap: 16 }}>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Campaign name</label>
              <input className="chf-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Winter Preventive Panel" />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Advertiser</label>
              <select className="chf-select" value={advertiserId} onChange={(e) => setAdvertiserId(e.target.value)}>
                {advertisers.map((a) => (
                  <option key={a.id} value={a.id}>{a.id} — {a.businessName} ({a.status})</option>
                ))}
              </select>
            </div>
            <div>
              <div className="chf-label-upper" style={{ marginBottom: 8 }}>Placement</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {(['Records banner', 'Doctors banner', 'Both'] as CampaignPlacement[]).map((pl) => (
                  <button
                    key={pl}
                    type="button"
                    className={`chf-btn ${placement === pl ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                    onClick={() => setPlacement(pl)}
                  >
                    {pl}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="chf-btn chf-btn-primary" onClick={() => setStep(2)}>
                Next: Creative →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="chf-stack" style={{ gap: 16 }}>
            <BannerLivePreview
              headline={headline}
              description={description}
              buttonLabel={buttonLabel}
              bgColor={bgColor}
              mediaType={mediaType}
              mediaUrl={mediaUrl}
              htmlContent={htmlContent}
              objectFit={objectFit}
              showOverlayText={showOverlayText}
              destinationLink={destinationLink}
            />

            {/* Creative Format Selector (Card, Image, Video, HTML) */}
            <div>
              <div className="chf-label-upper" style={{ marginBottom: 8 }}>Creative format for patient display (16:6 · 1600×600)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {(
                  [
                    { id: 'card' as const, label: 'Card' },
                    { id: 'image' as const, label: 'Image' },
                    { id: 'video' as const, label: 'Video' },
                    { id: 'html' as const, label: 'HTML / Embed' },
                  ]
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    className={`chf-btn ${mediaType === fmt.id ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                    style={{ height: 40, padding: '0 12px' }}
                    onClick={() => setMediaType(fmt.id)}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Video or Image Upload / URL */}
            {(mediaType === 'image' || mediaType === 'video') && (
              <div className="chf-surface" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--navy)' }}>
                      {mediaType === 'video' ? 'Upload video ad (.mp4, .webm, .ogg)' : 'Upload image banner (1600×600 px recommended)'}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>
                      {mediaFileName ? `Uploaded: ${mediaFileName}` : 'Upload a file from your computer or paste a direct media URL below'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="chf-btn chf-btn-secondary"
                      style={{ height: 40 }}
                      disabled={uploadingMedia}
                      onClick={() => fileRef.current?.click()}
                    >
                      {uploadingMedia ? 'Uploading…' : `Choose ${mediaType}`}
                    </button>
                    {mediaUrl && (
                      <button
                        type="button"
                        className="chf-btn chf-btn-ghost"
                        style={{ height: 40 }}
                        onClick={() => { setMediaUrl(''); setMediaFileName('') }}
                      >
                        Clear
                      </button>
                    )}
                    <input
                      ref={fileRef}
                      type="file"
                      accept={mediaType === 'video' ? 'video/mp4,video/webm,video/ogg,video/*' : 'image/*'}
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) handleMediaFileUpload(f)
                      }}
                    />
                  </div>
                </div>

                <div className="chf-grid-2" style={{ gap: 12 }}>
                  <div>
                    <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Or paste {mediaType} URL</label>
                    <input
                      className="chf-input-compact"
                      style={{ width: '100%' }}
                      value={isIndexedDbMediaRef(mediaUrl) ? '' : mediaUrl}
                      onChange={(e) => { setMediaUrl(e.target.value); setMediaFileName('') }}
                      placeholder={mediaType === 'video' ? 'https://.../promo.mp4' : 'https://.../banner-1600x600.jpg'}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
                    <div style={{ flex: 1 }}>
                      <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Fit mode</label>
                      <select className="chf-select-compact" style={{ width: '100%' }} value={objectFit} onChange={(e) => setObjectFit(e.target.value as 'cover' | 'contain')}>
                        <option value="cover">Fill 16:6 (Cover)</option>
                        <option value="contain">Fit inside (Contain)</option>
                      </select>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      <input
                        type="checkbox"
                        checked={showOverlayText}
                        onChange={(e) => setShowOverlayText(e.target.checked)}
                        style={{ width: 16, height: 16, accentColor: 'var(--navy)' }}
                      />
                      <span>Text overlay</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* HTML / Rich Creative */}
            {mediaType === 'html' && (
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>
                  Custom HTML banner markup (rendered sandboxed in 16:6 display)
                </label>
                <textarea
                  className="chf-textarea chf-mono"
                  style={{ minHeight: 110, fontSize: 13 }}
                  value={htmlContent}
                  onChange={(e) => setHtmlContent(e.target.value)}
                />
              </div>
            )}

            <div className="chf-grid-2" style={{ gap: 14 }}>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Headline</label>
                <input className="chf-input" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Clear non-cure headline" />
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Button label</label>
                <input className="chf-input" value={buttonLabel} onChange={(e) => setButtonLabel(e.target.value)} />
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Short description</label>
                <input className="chf-input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Clinic or package details" />
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Destination link</label>
                <input className="chf-input" value={destinationLink} onChange={(e) => setDestinationLink(e.target.value)} placeholder="https://..." />
              </div>
            </div>

            <div className="chf-grid-2" style={{ gap: 14, alignItems: 'center' }}>
              <div>
                <div className="chf-label-upper" style={{ marginBottom: 6 }}>Background tone</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {BG_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setBgColor(c)}
                      aria-label={`Color ${c}`}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        background: c,
                        border: bgColor === c ? '2px solid var(--gold)' : '1px solid var(--ch-border)',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>
                  Slide duration (seconds)
                </label>
                <input
                  type="number"
                  min={3}
                  max={60}
                  className="chf-input-compact"
                  value={durationSec}
                  onChange={(e) => setDurationSec(Math.max(3, Number(e.target.value) || 5))}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setStep(1)}>← Back</button>
              <button type="button" className="chf-btn chf-btn-primary" disabled={!canProceedFromCreative} onClick={() => setStep(3)}>
                Next: Schedule &amp; fee →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="chf-stack" style={{ gap: 16 }}>
            <div className="chf-grid-2" style={{ gap: 14 }}>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Start date</label>
                <input
                  type="date"
                  className="chf-input"
                  value={startDateInput}
                  onChange={(e) => {
                    const nextStart = e.target.value
                    setStartDateInput(nextStart)
                    const sd = new Date(nextStart)
                    if (!Number.isNaN(sd.getTime())) {
                      const ed = new Date(sd.getTime())
                      ed.setDate(ed.getDate() + runDays)
                      setEndDateInput(ed.toISOString().slice(0, 10))
                    }
                  }}
                />
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>
                  Run for how many days (auto-sets end date)
                </label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    className="chf-input"
                    value={runDays}
                    onChange={(e) => handleRunDaysChange(Number(e.target.value))}
                  />
                  {[7, 14, 30, 60].map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`chf-btn ${runDays === d ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                      style={{ height: 40, padding: '0 10px', fontSize: 12 }}
                      onClick={() => handleRunDaysChange(d)}
                    >
                      {d}d
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>End date</label>
                <input type="date" className="chf-input" value={endDateInput} onChange={(e) => setEndDateInput(e.target.value)} />
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Slide position (1 to {Math.min(10, slotsMax)})</label>
                <select className="chf-select" value={slidePosition} onChange={(e) => setSlidePosition(Number(e.target.value))}>
                  {Array.from({ length: Math.min(10, slotsMax) }, (_, idx) => idx + 1).map((pos) => (
                    <option key={pos} value={pos}>Slide #{pos}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Fee amount (₹)</label>
                <input type="number" className="chf-input" value={fee} onChange={(e) => setFee(Number(e.target.value) || 0)} />
              </div>
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 6 }}>Payment status</label>
                <select className="chf-select" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as 'Paid' | 'Unpaid' | 'Overdue')}>
                  <option value="Paid">Paid</option>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginTop: 12 }}>
              <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setStep(2)}>← Back</button>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="chf-btn chf-btn-secondary" onClick={() => submit('Draft')}>
                  Save as draft
                </button>
                <button type="button" className="chf-btn chf-btn-primary" onClick={() => submit('In review')}>
                  Submit for review
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── ADVERTISER DETAIL PAGE ───────────────────────────────────────────────── */
export function AdvertiserDetailView({
  advertiser,
  campaigns,
  onBack,
  onEdit,
  onSuspend,
  onRemove,
  onOpenCampaign,
}: {
  advertiser: Advertiser
  campaigns: Campaign[]
  onBack: () => void
  onEdit: () => void
  onSuspend: () => void
  onRemove: () => void
  onOpenCampaign: (id: string) => void
}) {
  const [confirmAction, setConfirmAction] = useState<'suspend' | 'remove' | null>(null)
  const advCampaigns = campaigns.filter((c) => c.advertiserId === advertiser.id)

  return (
    <div className="chf-stack">
      <div>
        <button type="button" className="chf-btn chf-btn-ghost" style={{ paddingLeft: 0 }} onClick={onBack}>
          ← Back to Advertisers
        </button>
      </div>

      <div className="chf-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <span className="chf-mono" style={{ fontWeight: 700, color: 'var(--navy)' }}>{advertiser.id}</span>
            <span className={badgeClassForStatus(advertiser.status)}>{advertiser.status}</span>
            <span className="chf-chip">{advertiser.type}</span>
          </div>
          <h1 className="chf-page-title" style={{ fontSize: 30 }}>{advertiser.businessName}</h1>
          <p style={{ color: 'var(--text-sec)', marginTop: 4 }}>
            {advertiser.contactPerson} · {advertiser.phone} · {advertiser.email} · {advertiser.city}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="chf-btn chf-btn-secondary" onClick={onEdit}>Edit advertiser</button>
          <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setConfirmAction('suspend')}>
            {advertiser.status === 'Suspended' ? 'Unsuspend' : 'Suspend'}
          </button>
          <button type="button" className="chf-btn chf-btn-danger" onClick={() => setConfirmAction('remove')}>Remove</button>
        </div>
      </div>

      {/* Verification steps + Spend history */}
      <div className="chf-grid-2">
        <div className="chf-card">
          <h2 className="chf-section-title" style={{ marginBottom: 16 }}>Verification steps</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Business verified', done: advertiser.businessVerified },
              { label: 'Contact verified', done: advertiser.contactVerified },
              { label: 'Terms accepted', done: advertiser.termsAccepted },
            ].map((s) => (
              <div key={s.label} className="chf-surface" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 500 }}>{s.label}</span>
                <span className={s.done ? 'chf-badge chf-badge-success' : 'chf-badge chf-badge-amber'}>
                  {s.done ? 'Completed' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
          {advertiser.notes && (
            <div style={{ marginTop: 16, color: 'var(--text-sec)' }}>
              <strong>Notes:</strong> {advertiser.notes}
            </div>
          )}
        </div>

        <div className="chf-card">
          <h2 className="chf-section-title" style={{ marginBottom: 16 }}>Spend history (₹)</h2>
          <BarChart
            labels={advertiser.spendHistory.map((s) => s.month)}
            values={advertiser.spendHistory.map((s) => s.amount)}
            color="#B8955A"
            height={180}
            unit="INR"
          />
        </div>
      </div>

      {/* Campaigns & Invoices */}
      <div className="chf-grid-2">
        <div className="chf-card">
          <h2 className="chf-section-title" style={{ marginBottom: 14 }}>Campaigns ({advCampaigns.length})</h2>
          {advCampaigns.length === 0 ? (
            <p style={{ color: 'var(--text-sec)' }}>No campaigns created yet.</p>
          ) : (
            advCampaigns.map((c) => (
              <div
                key={c.id}
                onClick={() => onOpenCampaign(c.id)}
                style={{ padding: '12px 0', borderBottom: '1px solid var(--ch-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{c.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{c.placement} · Slide #{c.slidePosition}</div>
                </div>
                <span className={badgeClassForStatus(c.status)}>{c.status}</span>
              </div>
            ))
          )}
        </div>

        <div className="chf-card">
          <h2 className="chf-section-title" style={{ marginBottom: 14 }}>Payment status (invoices)</h2>
          {advertiser.invoices.map((inv) => (
            <div key={inv.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--ch-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="chf-mono" style={{ fontWeight: 600 }}>{inv.id}</div>
                <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{inv.date}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <strong className="chf-tabular">₹{inv.amount.toLocaleString('en-IN')}</strong>
                <span className={badgeClassForStatus(inv.status)}>{inv.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {confirmAction === 'suspend' && (
        <ConfirmModal
          title={advertiser.status === 'Suspended' ? 'Unsuspend advertiser?' : 'Suspend advertiser?'}
          message={`${advertiser.businessName} (${advertiser.id}) will be ${advertiser.status === 'Suspended' ? 'restored to Verified' : 'marked Suspended and prevented from running live ads'}.`}
          confirmLabel={advertiser.status === 'Suspended' ? 'Unsuspend' : 'Suspend'}
          danger={advertiser.status !== 'Suspended'}
          onConfirm={onSuspend}
          onClose={() => setConfirmAction(null)}
        />
      )}

      {confirmAction === 'remove' && (
        <ConfirmModal
          title="Remove advertiser?"
          message={`Remove ${advertiser.businessName} (${advertiser.id}) from the active advertisers list? You can undo right after removing.`}
          confirmLabel="Remove advertiser"
          danger
          onConfirm={onRemove}
          onClose={() => setConfirmAction(null)}
        />
      )}
    </div>
  )
}

/* ─── CAMPAIGN DETAIL PAGE ─────────────────────────────────────────────────── */
export function CampaignDetailView({
  campaign,
  onBack,
  onEdit,
  onPauseResume,
  onEnd,
  onDelete,
}: {
  campaign: Campaign
  onBack: () => void
  onEdit: () => void
  onPauseResume: () => void
  onEnd: () => void
  onDelete: () => void
}) {
  const [confirmType, setConfirmType] = useState<'pause' | 'end' | 'delete' | null>(null)
  const ctr = campaign.impressions > 0 ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2) : '0.00'

  return (
    <div className="chf-stack">
      <div>
        <button type="button" className="chf-btn chf-btn-ghost" style={{ paddingLeft: 0 }} onClick={onBack}>
          ← Back to Campaigns
        </button>
      </div>

      <div className="chf-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <span className="chf-mono" style={{ fontWeight: 700, color: 'var(--navy)' }}>{campaign.id}</span>
            <span className={badgeClassForStatus(campaign.status)}>{campaign.status}</span>
            <span className="chf-chip">{campaign.placement} · Slide #{campaign.slidePosition}</span>
          </div>
          <h1 className="chf-page-title" style={{ fontSize: 30 }}>{campaign.name}</h1>
          <p style={{ color: 'var(--text-sec)', marginTop: 4 }}>
            {campaign.advertiserName} ({campaign.advertiserId}) · {campaign.startDate} – {campaign.endDate} · Fee ₹{campaign.fee.toLocaleString('en-IN')} ({campaign.paymentStatus})
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="chf-btn chf-btn-secondary" onClick={onEdit}>Edit</button>
          {(campaign.status === 'Live' || campaign.status === 'Paused') && (
            <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setConfirmType('pause')}>
              {campaign.status === 'Live' ? 'Pause' : 'Resume'}
            </button>
          )}
          {campaign.status !== 'Ended' && (
            <button type="button" className="chf-btn chf-btn-secondary" onClick={() => setConfirmType('end')}>
              End campaign
            </button>
          )}
          <button type="button" className="chf-btn chf-btn-danger" onClick={() => setConfirmType('delete')}>
            Delete
          </button>
        </div>
      </div>

      {campaign.rejectionReason && (
        <div className="chf-card" style={{ borderColor: 'rgba(181,65,65,0.35)', background: 'rgba(181,65,65,0.05)' }}>
          <strong style={{ color: 'var(--ch-error)' }}>Rejection reason sent to advertiser:</strong>{' '}
          <span>{campaign.rejectionReason}</span>
        </div>
      )}

      {/* Banner Preview */}
      <div className="chf-card">
        <h2 className="chf-section-title" style={{ marginBottom: 16 }}>Patient banner preview</h2>
        <BannerLivePreview
          headline={campaign.headline}
          description={campaign.description}
          buttonLabel={campaign.buttonLabel}
          bgColor={campaign.bgColor}
          mediaType={campaign.mediaType}
          mediaUrl={campaign.mediaUrl ?? campaign.imageUrl}
          htmlContent={campaign.htmlContent}
          objectFit={campaign.objectFit}
          showOverlayText={campaign.showOverlayText}
          destinationLink={campaign.destinationLink}
        />
      </div>

      {/* Performance chart + Status timeline */}
      <div className="chf-grid-2">
        <div className="chf-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
            <h2 className="chf-section-title">Performance</h2>
            <span className="chf-tabular" style={{ color: 'var(--navy)', fontWeight: 600 }}>CTR {ctr}%</span>
          </div>
          <LineChart
            labels={campaign.dailySeries.map((d) => d.label)}
            series={[
              { name: 'Impressions', color: '#0B2F3A', values: campaign.dailySeries.map((d) => d.impressions) },
              { name: 'Clicks', color: '#B8955A', values: campaign.dailySeries.map((d) => d.clicks) },
            ]}
          />
        </div>

        <div className="chf-card">
          <h2 className="chf-section-title" style={{ marginBottom: 16 }}>Status timeline</h2>
          {campaign.timeline.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--ch-border)' }}>
              <span style={{ fontWeight: 500 }}>{item.label}</span>
              <span style={{ color: 'var(--text-sec)' }}>{item.time}</span>
            </div>
          ))}
        </div>
      </div>

      {confirmType === 'pause' && (
        <ConfirmModal
          title={campaign.status === 'Live' ? 'Pause campaign?' : 'Resume campaign?'}
          message={`${campaign.name} (${campaign.id}) will be ${campaign.status === 'Live' ? 'paused and removed from patient banners' : 'resumed as Live on patient banners'}.`}
          confirmLabel={campaign.status === 'Live' ? 'Pause' : 'Resume'}
          onConfirm={onPauseResume}
          onClose={() => setConfirmType(null)}
        />
      )}

      {confirmType === 'end' && (
        <ConfirmModal
          title="End campaign?"
          message={`Mark ${campaign.name} (${campaign.id}) as Ended? It will stop showing in patient banners.`}
          confirmLabel="End campaign"
          onConfirm={onEnd}
          onClose={() => setConfirmType(null)}
        />
      )}

      {confirmType === 'delete' && (
        <ConfirmModal
          title="Delete campaign?"
          message={`Delete ${campaign.name} (${campaign.id})? You can undo right after deleting.`}
          confirmLabel="Delete campaign"
          danger
          onConfirm={onDelete}
          onClose={() => setConfirmType(null)}
        />
      )}
    </div>
  )
}

/* ─── BANNER SCHEDULE VIEW (5 slides max, amber conflict highlight) ────────── */
const SCHEDULE_DAYS = ['18 Dec', '19 Dec', '20 Dec', '21 Dec', '22 Dec', '23 Dec', '24 Dec']

export function BannerScheduleView({
  campaigns,
  slotsMax = 5,
  onOpenCampaign,
}: {
  campaigns: Campaign[]
  slotsMax?: number
  onOpenCampaign: (id: string) => void
}) {
  const placements: ('Records banner' | 'Doctors banner')[] = ['Records banner', 'Doctors banner']

  return (
    <div className="chf-stack">
      <div className="chf-notice">
        <span>
          Maximum <strong>{slotsMax} slide positions</strong> per placement. Slots occupied by multiple scheduled campaigns are highlighted in amber.
        </span>
      </div>

      {placements.map((placementName) => {
        const matching = campaigns.filter(
          (c) =>
            (c.placement === placementName || c.placement === 'Both') &&
            (c.status === 'Live' || c.status === 'Approved' || c.status === 'In review')
        )

        return (
          <div key={placementName} className="chf-card">
            <h3 className="chf-section-title" style={{ marginBottom: 16 }}>{placementName} schedule</h3>
            <div className="chf-table-wrap">
              <table className="chf-table">
                <thead>
                  <tr>
                    <th>Slide slot</th>
                    {SCHEDULE_DAYS.map((d) => (
                      <th key={d}>{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].slice(0, Math.min(10, slotsMax)).map((slotNum) => {
                    const occupying = matching.filter((c) => c.slidePosition === slotNum)
                    const conflict = occupying.length > 1
                    return (
                      <tr key={slotNum}>
                        <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                          Slot #{slotNum}
                          {conflict && (
                            <span className="chf-badge chf-badge-amber" style={{ marginLeft: 8 }}>
                              Conflict
                            </span>
                          )}
                        </td>
                        {SCHEDULE_DAYS.map((d) => (
                          <td
                            key={d}
                            style={{
                              background: conflict
                                ? 'rgba(201, 138, 27, 0.12)'
                                : occupying.length === 1
                                ? 'rgba(11, 47, 58, 0.03)'
                                : 'transparent',
                              minWidth: 120,
                            }}
                          >
                            {occupying.length === 0 ? (
                              <span style={{ color: 'var(--text-sec)' }}>Open</span>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                {occupying.map((c) => (
                                  <button
                                    key={c.id}
                                    type="button"
                                    onClick={() => onOpenCampaign(c.id)}
                                    style={{
                                      textAlign: 'left',
                                      padding: '4px 8px',
                                      borderRadius: 6,
                                      border: `1px solid ${conflict ? 'var(--ch-amber)' : 'var(--ch-border)'}`,
                                      background: '#FFFFFF',
                                      fontSize: 12,
                                      fontWeight: 600,
                                      color: 'var(--navy)',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    {c.id} · {c.status}
                                  </button>
                                ))}
                              </div>
                            )}
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ─── PATIENT DISPLAY MONITOR (live 10-slide simulation + founder display controls) ─ */
export function PatientDisplayMonitor({
  campaigns,
  displayToggles,
  rotationSeconds = 5,
  slotsMax = 10,
  onOpenCampaign,
  onTogglePlacementDisplay,
  onAssignSlide,
  onRemoveFromSlot,
  onSetSlideDuration,
  onToggleSlideLive,
  onCreateForSlot,
}: {
  campaigns: Campaign[]
  displayToggles: DisplayToggleState
  rotationSeconds?: number
  slotsMax?: number
  onOpenCampaign: (id: string) => void
  onTogglePlacementDisplay: (placement: 'records' | 'doctors') => void
  onAssignSlide: (slotNum: number, placement: 'Records banner' | 'Doctors banner', campaignId: string) => void
  onRemoveFromSlot: (campaignId: string) => void
  onSetSlideDuration: (campaignId: string, days: number) => void
  onToggleSlideLive: (campaignId: string) => void
  onCreateForSlot: (slotNum: number, placement: 'Records banner' | 'Doctors banner') => void
}) {
  const [placement, setPlacement] = useState<'Records banner' | 'Doctors banner'>('Records banner')
  const [slideIdx, setSlideIdx] = useState(0)
  const [dayDrafts, setDayDrafts] = useState<Record<string, string>>({})

  const slotKey = placement === 'Records banner' ? 'records' : 'doctors'
  const isDisplayEnabled =
    placement === 'Records banner' ? displayToggles.recordsEnabled : displayToggles.doctorsEnabled

  const cappedSlots = Math.min(10, Math.max(1, slotsMax))
  const liveSlides = isDisplayEnabled
    ? campaigns
        .filter((c) => c.status === 'Live' && (c.placement === placement || c.placement === 'Both'))
        .sort((a, b) => a.slidePosition - b.slidePosition)
        .slice(0, cappedSlots)
    : []

  const eligibleCampaigns = campaigns.filter(
    (c) => c.placement === placement || c.placement === 'Both'
  )

  const safeIdx = liveSlides.length > 0 ? slideIdx % liveSlides.length : 0
  const activeSlide = liveSlides[safeIdx]

  useEffect(() => {
    setSlideIdx(0)
  }, [placement, isDisplayEnabled])

  useEffect(() => {
    if (!isDisplayEnabled || liveSlides.length <= 1) return
    const ms = Math.max(2, activeSlide?.durationSec ?? rotationSeconds) * 1000
    const timer = setTimeout(() => {
      setSlideIdx((i) => (i + 1) % liveSlides.length)
    }, ms)
    return () => clearTimeout(timer)
  }, [isDisplayEnabled, liveSlides.length, safeIdx, activeSlide?.durationSec, rotationSeconds])

  return (
    <div className="chf-stack">
      <div className="chf-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div>
            <div className="chf-label-upper" style={{ marginBottom: 4 }}>Live patient-side ads display (up to {cappedSlots} slides)</div>
            <h3 className="chf-section-title">
              What patients see on /dashboard ({liveSlides.length} / {cappedSlots} running)
            </h3>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {(['Records banner', 'Doctors banner'] as const).map((pl) => (
              <button
                key={pl}
                type="button"
                className={`chf-btn ${placement === pl ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                style={{ height: 38, padding: '0 16px' }}
                onClick={() => setPlacement(pl)}
              >
                {pl}
              </button>
            ))}

            <button
              type="button"
              className={`chf-btn ${isDisplayEnabled ? 'chf-btn-primary' : 'chf-btn-danger'}`}
              style={{ height: 38, padding: '0 16px' }}
              onClick={() => onTogglePlacementDisplay(slotKey)}
            >
              {isDisplayEnabled ? 'Display ads: ON' : 'Display ads: OFF (Hidden)'}
            </button>

            <a
              href="/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="chf-btn chf-btn-secondary"
              style={{ height: 38, padding: '0 16px', textDecoration: 'none' }}
            >
              Open patient dashboard ↗
            </a>
          </div>
        </div>

        {!isDisplayEnabled ? (
          <div className="chf-surface" style={{ padding: 32, textAlign: 'center', borderStyle: 'dashed' }}>
            <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: 6 }}>
              Ads turned OFF on {placement} by Founder
            </div>
            <p style={{ color: 'var(--text-sec)', marginBottom: 14 }}>
              No advertisements appear on the patient {placement} while disabled. Turn display ON anytime to resume running your active slides.
            </p>
            <button
              type="button"
              className="chf-btn chf-btn-primary"
              style={{ height: 40 }}
              onClick={() => onTogglePlacementDisplay(slotKey)}
            >
              Turn {placement} ads ON
            </button>
          </div>
        ) : activeSlide ? (
          <div>
            <BannerLivePreview
              headline={activeSlide.headline}
              description={activeSlide.description}
              buttonLabel={activeSlide.buttonLabel}
              bgColor={activeSlide.bgColor}
              mediaType={activeSlide.mediaType ?? (activeSlide.imageUrl ? 'image' : 'card')}
              mediaUrl={activeSlide.mediaUrl ?? activeSlide.imageUrl}
              htmlContent={activeSlide.htmlContent}
              objectFit={activeSlide.objectFit}
              showOverlayText={activeSlide.showOverlayText}
              destinationLink={activeSlide.destinationLink}
            />

            {/* Rotation & active slide pills */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 16 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {liveSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`chf-btn ${idx === safeIdx ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                    style={{ height: 34, padding: '0 12px', fontSize: 12 }}
                    onClick={() => setSlideIdx(idx)}
                  >
                    Slide #{s.slidePosition} · {s.id}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="chf-btn chf-btn-ghost"
                style={{ height: 34 }}
                onClick={() => onOpenCampaign(activeSlide.id)}
              >
                Edit / manage {activeSlide.id} →
              </button>
            </div>
          </div>
        ) : (
          <div className="chf-surface" style={{ padding: 36, textAlign: 'center', color: 'var(--text-sec)' }}>
            No Live campaigns assigned to {placement}. Assign or upload an ad into Slide #1–#{cappedSlots} below.
          </div>
        )}
      </div>

      {/* 10 Display Slides Control Grid — per-slide Replace, Remove, Days duration, and ON/OFF */}
      <div className="chf-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <h3 className="chf-section-title">Display slides manager ({placement} · 1 to {cappedSlots})</h3>
            <p style={{ color: 'var(--text-sec)', fontSize: 13, marginTop: 4 }}>
              Each slide runs its own ad. Replace an ad, remove it from the slide, toggle ON/OFF, or set how many days it runs.
            </p>
          </div>
        </div>

        <div className="chf-grid-2" style={{ gap: 16 }}>
          {Array.from({ length: cappedSlots }, (_, idx) => idx + 1).map((slotNum) => {
            // Prefer Live campaign in this slot, otherwise any campaign assigned to this slot
            const assignedLive = eligibleCampaigns.find(
              (c) => c.slidePosition === slotNum && c.status === 'Live'
            )
            const assigned =
              assignedLive ?? eligibleCampaigns.find((c) => c.slidePosition === slotNum)

            const daysValue = assigned
              ? dayDrafts[assigned.id] ??
                String(assigned.runDays ?? computeDaysBetweenDDMMMYYYY(assigned.startDate, assigned.endDate))
              : '30'

            return (
              <div
                key={slotNum}
                className="chf-surface"
                style={{
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  borderColor:
                    assigned?.status === 'Live' && isDisplayEnabled
                      ? 'var(--navy)'
                      : 'var(--ch-border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 28,
                        height: 28,
                        borderRadius: 999,
                        background: assigned?.status === 'Live' ? 'var(--navy)' : '#DCE4E5',
                        color: assigned?.status === 'Live' ? '#FFFFFF' : 'var(--navy)',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {slotNum}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: 14 }}>
                        Slide #{slotNum}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>
                        {assigned ? `${assigned.id} · ${(assigned.mediaType ?? 'card').toUpperCase()}` : 'Empty slide slot'}
                      </div>
                    </div>
                  </div>
                  {assigned ? (
                    <span className={`chf-badge ${badgeClassForStatus(assigned.status)}`}>
                      {assigned.status}
                    </span>
                  ) : (
                    <span className="chf-badge chf-badge-neutral">Empty</span>
                  )}
                </div>

                {assigned ? (
                  <>
                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid var(--ch-border)',
                        borderRadius: 10,
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: 14 }}>{assigned.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>
                        {assigned.advertiserName} · Ends {assigned.endDate} (
                        {assigned.runDays ?? computeDaysBetweenDDMMMYYYY(assigned.startDate, assigned.endDate)} days)
                      </div>
                    </div>

                    {/* Run days editor */}
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <label className="chf-label-upper" style={{ whiteSpace: 'nowrap' }}>Run days:</label>
                      <input
                        type="number"
                        min={1}
                        max={365}
                        className="chf-input-compact chf-tabular"
                        style={{ width: 82 }}
                        value={daysValue}
                        onChange={(e) => setDayDrafts((d) => ({ ...d, [assigned.id]: e.target.value }))}
                      />
                      <button
                        type="button"
                        className="chf-btn chf-btn-secondary"
                        style={{ height: 34, padding: '0 12px', fontSize: 12 }}
                        onClick={() => onSetSlideDuration(assigned.id, Math.max(1, Number(daysValue) || 1))}
                      >
                        Set days
                      </button>
                      <button
                        type="button"
                        className={`chf-btn ${assigned.status === 'Live' ? 'chf-btn-secondary' : 'chf-btn-primary'}`}
                        style={{ height: 34, padding: '0 12px', fontSize: 12, marginLeft: 'auto' }}
                        onClick={() => onToggleSlideLive(assigned.id)}
                      >
                        {assigned.status === 'Live' ? 'Turn OFF' : 'Run ad'}
                      </button>
                    </div>

                    {/* Replace or Remove */}
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <select
                        className="chf-select-compact"
                        style={{ flex: 1, minWidth: 160 }}
                        value=""
                        onChange={(e) => {
                          if (e.target.value) onAssignSlide(slotNum, placement, e.target.value)
                        }}
                      >
                        <option value="">Replace ad on Slide #{slotNum}…</option>
                        {campaigns
                          .filter((c) => c.id !== assigned.id)
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.id} · {c.name} ({c.status})
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        className="chf-btn chf-btn-secondary"
                        style={{ height: 36, padding: '0 12px', fontSize: 12 }}
                        onClick={() => onOpenCampaign(assigned.id)}
                      >
                        Preview / Edit
                      </button>
                      <button
                        type="button"
                        className="chf-btn chf-btn-danger"
                        style={{ height: 36, padding: '0 12px', fontSize: 12 }}
                        onClick={() => onRemoveFromSlot(assigned.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </>
                ) : (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 4 }}>
                    <select
                      className="chf-select-compact"
                      style={{ flex: 1, minWidth: 160 }}
                      value=""
                      onChange={(e) => {
                        if (e.target.value) onAssignSlide(slotNum, placement, e.target.value)
                      }}
                    >
                      <option value="">Assign existing ad to Slide #{slotNum}…</option>
                      {campaigns.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.id} · {c.name} ({c.status})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="chf-btn chf-btn-primary"
                      style={{ height: 36, padding: '0 14px', fontSize: 12 }}
                      onClick={() => onCreateForSlot(slotNum, placement)}
                    >
                      + Upload / Add ad
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
