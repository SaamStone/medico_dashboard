'use client'

import { useState } from 'react'
import type { BannerSlide } from './data'
import Banner from './Banner'

interface AdsPageProps {
  recordsSlides: BannerSlide[]
  setRecordsSlides: (slides: BannerSlide[]) => void
  doctorsSlides: BannerSlide[]
  setDoctorsSlides: (slides: BannerSlide[]) => void
}

// Preset dark background colours for slides
const BG_PRESETS = [
  { label: 'Navy teal',   value: '#0D3D4A' },
  { label: 'Forest',      value: '#1A4A3A' },
  { label: 'Steel blue',  value: '#2D3E50' },
  { label: 'Charcoal',    value: '#1A2A35' },
  { label: 'Deep green',  value: '#0D3A2A' },
  { label: 'Midnight',    value: '#1A1A2E' },
  { label: 'Plum',        value: '#2D1A3A' },
  { label: 'Rust',        value: '#3A1A1A' },
]

function genId() {
  return `slide-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

const EMPTY_FORM = { headline: '', desc: '', btnText: 'Learn more', bgColor: '#0D3D4A' }

// ─── Slide Card (view + inline edit) ─────────────────────────────────────────
function SlideCard({
  slide,
  index,
  total,
  onDelete,
  onSave,
  onMoveUp,
  onMoveDown,
}: {
  slide: BannerSlide
  index: number
  total: number
  onDelete: () => void
  onSave: (updated: BannerSlide) => void
  onMoveUp: () => void
  onMoveDown: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<BannerSlide>(slide)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const handleSave = () => {
    if (!form.headline.trim()) return
    onSave(form)
    setEditing(false)
  }

  const handleCancel = () => {
    setForm(slide)
    setEditing(false)
  }

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: `1px solid ${editing ? 'var(--navy)' : 'var(--ch-border)'}`,
        borderRadius: 12,
        overflow: 'hidden',
        transition: 'border-color 0.2s',
      }}
    >
      {/* ── View row ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px' }}>
        {/* Slide number + colour swatch */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-sec)', textTransform: 'uppercase' }}>
            #{index + 1}
          </div>
          <div style={{ width: 28, height: 28, borderRadius: 6, background: slide.bgColor, border: '1px solid rgba(0,0,0,0.12)' }} />
        </div>

        {/* Text preview */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", fontWeight: 600, fontSize: 16, color: 'var(--navy)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {slide.headline || <span style={{ color: 'var(--text-sec)', fontStyle: 'italic' }}>No headline</span>}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-sec)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
            {slide.desc} · <span style={{ color: 'var(--gold)', fontWeight: 500 }}>"{slide.btnText}"</span>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          {/* Move up/down */}
          <button
            onClick={onMoveUp}
            disabled={index === 0}
            style={{ padding: '5px 7px', border: '1px solid var(--ch-border)', borderRadius: 6, background: 'none', cursor: index === 0 ? 'not-allowed' : 'pointer', color: index === 0 ? 'var(--ch-border)' : 'var(--text-sec)', transition: 'all 0.15s' }}
            title="Move up"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="18 15 12 9 6 15"/></svg>
          </button>
          <button
            onClick={onMoveDown}
            disabled={index === total - 1}
            style={{ padding: '5px 7px', border: '1px solid var(--ch-border)', borderRadius: 6, background: 'none', cursor: index === total - 1 ? 'not-allowed' : 'pointer', color: index === total - 1 ? 'var(--ch-border)' : 'var(--text-sec)', transition: 'all 0.15s' }}
            title="Move down"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>
          </button>

          <div style={{ width: 1, height: 20, background: 'var(--ch-border)', margin: '0 2px' }} />

          {/* Edit */}
          <button
            onClick={() => { setEditing(e => !e); setForm(slide); }}
            style={{ padding: '6px 12px', border: '1px solid var(--ch-border)', borderRadius: 6, background: editing ? 'var(--navy)' : 'none', color: editing ? '#fff' : 'var(--navy)', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }}
          >
            {editing ? 'Editing…' : 'Edit'}
          </button>

          {/* Delete */}
          {confirmDelete ? (
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                onClick={onDelete}
                style={{ padding: '6px 10px', border: '1px solid var(--ch-error)', borderRadius: 6, background: 'var(--ch-error)', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                style={{ padding: '6px 10px', border: '1px solid var(--ch-border)', borderRadius: 6, background: 'none', color: 'var(--text-sec)', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              style={{ padding: '6px 10px', border: '1px solid var(--ch-error)', borderRadius: 6, background: 'none', color: 'var(--ch-error)', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }}
              title="Delete slide"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* ── Inline edit form ── */}
      {editing && (
        <div style={{ borderTop: '1px solid var(--ch-border)', padding: '20px 16px', background: 'var(--bg-surface)', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {/* Headline */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', display: 'block', marginBottom: 6 }}>Headline *</label>
              <input
                style={{ width: '100%', height: 40, padding: '0 12px', fontSize: 14, border: `1px solid ${!form.headline.trim() ? 'var(--ch-amber)' : 'var(--ch-border)'}`, borderRadius: 8, background: 'var(--bg-card)', fontFamily: 'inherit', outline: 'none', color: 'var(--text-primary)', boxSizing: 'border-box' }}
                value={form.headline}
                onChange={e => setForm(f => ({ ...f, headline: e.target.value }))}
                placeholder="e.g. Full-body diagnostics in one visit"
              />
            </div>
            {/* Description */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', display: 'block', marginBottom: 6 }}>Description</label>
              <input
                style={{ width: '100%', height: 40, padding: '0 12px', fontSize: 14, border: '1px solid var(--ch-border)', borderRadius: 8, background: 'var(--bg-card)', fontFamily: 'inherit', outline: 'none', color: 'var(--text-primary)', boxSizing: 'border-box' }}
                value={form.desc}
                onChange={e => setForm(f => ({ ...f, desc: e.target.value }))}
                placeholder="e.g. Thyrocare — lab packages from ₹499"
              />
            </div>
            {/* Button label */}
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', display: 'block', marginBottom: 6 }}>Button label</label>
              <input
                style={{ width: '100%', height: 40, padding: '0 12px', fontSize: 14, border: '1px solid var(--ch-border)', borderRadius: 8, background: 'var(--bg-card)', fontFamily: 'inherit', outline: 'none', color: 'var(--text-primary)', boxSizing: 'border-box' }}
                value={form.btnText}
                onChange={e => setForm(f => ({ ...f, btnText: e.target.value }))}
                placeholder="e.g. Book a test"
              />
            </div>
            {/* Background colour */}
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', display: 'block', marginBottom: 6 }}>Background colour</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                {BG_PRESETS.map(p => (
                  <button
                    key={p.value}
                    title={p.label}
                    onClick={() => setForm(f => ({ ...f, bgColor: p.value }))}
                    style={{ width: 24, height: 24, borderRadius: 5, background: p.value, border: form.bgColor === p.value ? '2px solid var(--gold)' : '1px solid rgba(0,0,0,0.15)', cursor: 'pointer', transition: 'border 0.1s', flexShrink: 0 }}
                  />
                ))}
                {/* Custom colour picker */}
                <label title="Custom colour" style={{ width: 24, height: 24, borderRadius: 5, border: '1px dashed var(--ch-border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', flexShrink: 0 }}>
                  <input
                    type="color"
                    value={form.bgColor}
                    onChange={e => setForm(f => ({ ...f, bgColor: e.target.value }))}
                    style={{ position: 'absolute', width: '200%', height: '200%', top: '-50%', left: '-50%', cursor: 'pointer', opacity: 0 }}
                  />
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-sec)" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/></svg>
                </label>
                {/* Current custom colour swatch */}
                <div style={{ width: 24, height: 24, borderRadius: 5, background: form.bgColor, border: '1px solid rgba(0,0,0,0.15)', flexShrink: 0 }} title={form.bgColor} />
              </div>
            </div>
          </div>

          {/* Mini preview */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', display: 'block', marginBottom: 6 }}>Preview</label>
            <div style={{ borderRadius: 10, overflow: 'hidden', pointerEvents: 'none' }}>
              <Banner slides={[{ ...form, id: 'preview' }]} />
            </div>
          </div>

          {/* Save / Cancel */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className="ch-btn ch-btn-primary ch-btn-sm"
              onClick={handleSave}
              disabled={!form.headline.trim()}
            >
              Save changes
            </button>
            <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Add Slide Form ───────────────────────────────────────────────────────────
function AddSlideForm({ onAdd }: { onAdd: (slide: BannerSlide) => void }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ ...EMPTY_FORM })

  const handleAdd = () => {
    if (!form.headline.trim()) return
    onAdd({ ...form, id: genId() })
    setForm({ ...EMPTY_FORM })
    setOpen(false)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '14px 0', border: '1.5px dashed var(--ch-border)', borderRadius: 12, background: 'none', color: 'var(--navy)', fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'border-color 0.2s, background 0.2s', fontFamily: 'inherit' }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--navy)'; (e.currentTarget as HTMLElement).style.background = 'rgba(11,47,58,0.03)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--ch-border)'; (e.currentTarget as HTMLElement).style.background = 'none'; }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Add new slide
      </button>
    )
  }

  return (
    <div style={{ background: 'var(--bg-card)', border: '1.5px solid var(--navy)', borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ padding: '14px 16px', background: 'var(--navy)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>New slide</span>
        <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', display: 'flex' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div style={{ padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', display: 'block', marginBottom: 6 }}>Headline *</label>
            <input
              autoFocus
              style={{ width: '100%', height: 40, padding: '0 12px', fontSize: 14, border: `1px solid ${!form.headline.trim() ? 'var(--ch-amber)' : 'var(--ch-border)'}`, borderRadius: 8, background: 'var(--bg-surface)', fontFamily: 'inherit', outline: 'none', color: 'var(--text-primary)', boxSizing: 'border-box' }}
              value={form.headline}
              onChange={e => setForm(f => ({ ...f, headline: e.target.value }))}
              placeholder="e.g. Award-winning dental care"
            />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', display: 'block', marginBottom: 6 }}>Description</label>
            <input
              style={{ width: '100%', height: 40, padding: '0 12px', fontSize: 14, border: '1px solid var(--ch-border)', borderRadius: 8, background: 'var(--bg-surface)', fontFamily: 'inherit', outline: 'none', color: 'var(--text-primary)', boxSizing: 'border-box' }}
              value={form.desc}
              onChange={e => setForm(f => ({ ...f, desc: e.target.value }))}
              placeholder="Sponsor name and offer"
            />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', display: 'block', marginBottom: 6 }}>Button label</label>
            <input
              style={{ width: '100%', height: 40, padding: '0 12px', fontSize: 14, border: '1px solid var(--ch-border)', borderRadius: 8, background: 'var(--bg-surface)', fontFamily: 'inherit', outline: 'none', color: 'var(--text-primary)', boxSizing: 'border-box' }}
              value={form.btnText}
              onChange={e => setForm(f => ({ ...f, btnText: e.target.value }))}
              placeholder="Learn more"
            />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', display: 'block', marginBottom: 6 }}>Background colour</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              {BG_PRESETS.map(p => (
                <button key={p.value} title={p.label} onClick={() => setForm(f => ({ ...f, bgColor: p.value }))}
                  style={{ width: 24, height: 24, borderRadius: 5, background: p.value, border: form.bgColor === p.value ? '2px solid var(--gold)' : '1px solid rgba(0,0,0,0.15)', cursor: 'pointer', flexShrink: 0 }}
                />
              ))}
              <label title="Custom" style={{ width: 24, height: 24, borderRadius: 5, border: '1px dashed var(--ch-border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', flexShrink: 0 }}>
                <input type="color" value={form.bgColor} onChange={e => setForm(f => ({ ...f, bgColor: e.target.value }))}
                  style={{ position: 'absolute', width: '200%', height: '200%', top: '-50%', left: '-50%', cursor: 'pointer', opacity: 0 }}
                />
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-sec)" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/></svg>
              </label>
              <div style={{ width: 24, height: 24, borderRadius: 5, background: form.bgColor, border: '1px solid rgba(0,0,0,0.15)', flexShrink: 0 }} />
            </div>
          </div>
        </div>

        {/* Preview */}
        {form.headline.trim() && (
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-sec)', display: 'block', marginBottom: 6 }}>Preview</label>
            <div style={{ borderRadius: 10, overflow: 'hidden', pointerEvents: 'none' }}>
              <Banner slides={[{ ...form, id: 'preview' }]} />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="ch-btn ch-btn-primary ch-btn-sm" onClick={handleAdd} disabled={!form.headline.trim()}>
            Add slide
          </button>
          <button className="ch-btn ch-btn-secondary ch-btn-sm" onClick={() => { setForm({ ...EMPTY_FORM }); setOpen(false); }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Banner Manager Panel ─────────────────────────────────────────────────────
function BannerManager({
  label,
  slides,
  setSlides,
}: {
  label: string
  slides: BannerSlide[]
  setSlides: (s: BannerSlide[]) => void
}) {
  const handleDelete = (id: string) => setSlides(slides.filter(s => s.id !== id))
  const handleSave = (id: string, updated: BannerSlide) => setSlides(slides.map(s => s.id === id ? updated : s))
  const handleAdd = (slide: BannerSlide) => setSlides([...slides, slide])
  const handleMoveUp = (i: number) => {
    if (i === 0) return
    const next = [...slides]
    ;[next[i - 1], next[i]] = [next[i], next[i - 1]]
    setSlides(next)
  }
  const handleMoveDown = (i: number) => {
    if (i === slides.length - 1) return
    const next = [...slides]
    ;[next[i], next[i + 1]] = [next[i + 1], next[i]]
    setSlides(next)
  }

  return (
    <div>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--navy)' }}>{label}</div>
          <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 2 }}>
            {slides.length} slide{slides.length !== 1 ? 's' : ''} · Auto-rotates every 5 s · Pauses on hover
          </div>
        </div>
        <span className="ch-badge ch-badge-success" style={{ fontSize: 11 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--ch-success)', display: 'inline-block', marginRight: 4 }} />
          Live
        </span>
      </div>

      {/* Live preview (small) */}
      <div style={{ marginBottom: 24, borderRadius: 12, overflow: 'hidden', pointerEvents: slides.length === 0 ? 'none' : 'auto' }}>
        <Banner slides={slides} />
        <div style={{ fontSize: 11, color: 'var(--text-sec)', marginTop: 6, fontStyle: 'italic' }}>
          Live preview — changes apply instantly to the {label.toLowerCase()}.
        </div>
      </div>

      {/* Slide list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {slides.length === 0 && (
          <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-sec)', fontSize: 14, border: '1px dashed var(--ch-border)', borderRadius: 12 }}>
            No slides yet. Add your first slide below.
          </div>
        )}
        {slides.map((slide, i) => (
          <SlideCard
            key={slide.id}
            slide={slide}
            index={i}
            total={slides.length}
            onDelete={() => handleDelete(slide.id)}
            onSave={updated => handleSave(slide.id, updated)}
            onMoveUp={() => handleMoveUp(i)}
            onMoveDown={() => handleMoveDown(i)}
          />
        ))}
        <AddSlideForm onAdd={handleAdd} />
      </div>
    </div>
  )
}

// ─── Ads Page ─────────────────────────────────────────────────────────────────
export default function AdsPage({ recordsSlides, setRecordsSlides, doctorsSlides, setDoctorsSlides }: AdsPageProps) {
  const [activeTab, setActiveTab] = useState<'records' | 'doctors'>('records')

  return (
    <div className="ch-page">
      {/* Page intro */}
      <div style={{ marginBottom: 36 }}>
        <div className="ch-label" style={{ marginBottom: 6 }}>Chraka AI</div>
        <h1 className="ch-page-title" style={{ fontFamily: "'Cormorant Garamond','Lora',Georgia,serif", marginBottom: 8 }}>
          Ad Campaigns
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-sec)', maxWidth: 540, lineHeight: 1.6 }}>
          Manage the banner displays shown to users on the Records and Doctors pages.
          Add, edit, reorder, or delete slides — changes are reflected live instantly.
        </p>
        <div className="ch-banner-privacy" style={{ marginTop: 10 }}>
          Advertisements are never targeted using patient medical data.
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--ch-border)', marginBottom: 36 }}>
        {([
          { id: 'records', label: 'Records page banner', count: recordsSlides.length },
          { id: 'doctors', label: 'Doctors page banner', count: doctorsSlides.length },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '10px 20px',
              fontSize: 14,
              fontWeight: 600,
              color: activeTab === tab.id ? 'var(--navy)' : 'var(--text-sec)',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid var(--gold)' : '2px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: -1,
              fontFamily: 'inherit',
              transition: 'color 0.2s',
            }}
          >
            {tab.label}
            <span style={{ background: activeTab === tab.id ? 'var(--navy)' : 'var(--bg-surface)', color: activeTab === tab.id ? '#fff' : 'var(--text-sec)', fontSize: 11, fontWeight: 700, padding: '1px 7px', borderRadius: 999, border: '1px solid var(--ch-border)' }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Panel */}
      {activeTab === 'records' && (
        <BannerManager
          label="Records page banner"
          slides={recordsSlides}
          setSlides={setRecordsSlides}
        />
      )}
      {activeTab === 'doctors' && (
        <BannerManager
          label="Doctors page banner"
          slides={doctorsSlides}
          setSlides={setDoctorsSlides}
        />
      )}
    </div>
  )
}
