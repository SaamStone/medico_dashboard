'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import type { BannerSlide } from './data'
import { isIndexedDbMediaRef, resolveAdMediaUrl } from './adMediaStore'

interface BannerProps {
  slides: BannerSlide[]
  className?: string
  showSponsoredBadge?: boolean
}

export default function Banner({ slides, className = '', showSponsoredBadge = false }: BannerProps) {
  const activeSlides = slides.filter((s) => s.active !== false)
  const [current, setCurrent] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [muted, setMuted] = useState(true)
  const [resolvedUrls, setResolvedUrls] = useState<Record<string, string>>({})
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({})
  const pointerStartRef = useRef<{ x: number; y: number; id: number } | null>(null)
  const suppressClickRef = useRef(false)

  // Resolve any `idb:` uploaded video/image references to playable blob URLs
  const mediaKeySig = activeSlides.map((s) => `${s.id}:${s.mediaUrl ?? ''}:${s.posterUrl ?? ''}`).join('|')
  useEffect(() => {
    let cancelled = false
    const createdObjectUrls: string[] = []

    async function hydrateMedia() {
      const nextMap: Record<string, string> = {}
      for (const s of activeSlides) {
        for (const raw of [s.mediaUrl, s.posterUrl]) {
          if (raw && isIndexedDbMediaRef(raw) && !nextMap[raw]) {
            const url = await resolveAdMediaUrl(raw)
            if (url) {
              nextMap[raw] = url
              if (url.startsWith('blob:')) createdObjectUrls.push(url)
            }
          }
        }
      }
      if (!cancelled) {
        setResolvedUrls(nextMap)
      } else {
        createdObjectUrls.forEach((u) => URL.revokeObjectURL(u))
      }
    }

    hydrateMedia()
    return () => {
      cancelled = true
      createdObjectUrls.forEach((u) => URL.revokeObjectURL(u))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaKeySig])

  // Clamp current index when slides change
  useEffect(() => {
    if (current >= activeSlides.length) {
      setCurrent(Math.max(0, activeSlides.length - 1))
    }
  }, [activeSlides.length, current])

  const goTo = useCallback(
    (idx: number) => {
      if (activeSlides.length === 0) return
      setCurrent((idx + activeSlides.length) % activeSlides.length)
    },
    [activeSlides.length]
  )

  const next = useCallback(() => goTo(current + 1), [goTo, current])
  const prev = useCallback(() => goTo(current - 1), [goTo, current])
  const currentSlide = activeSlides[current]

  // Play only the active video slide and reset inactive ones
  useEffect(() => {
    activeSlides.forEach((slide, idx) => {
      const video = videoRefs.current[slide.id]
      if (!video) return
      if (idx === current) {
        video.currentTime = 0
        video.play().catch(() => {
          // Autoplay fallback if browser blocks unmuted playback
        })
      } else {
        video.pause()
        video.currentTime = 0
      }
    })
  }, [current, activeSlides])

  // Auto-rotate non-video slides (or video slides if durationSec is explicitly set)
  useEffect(() => {
    if (hovered || activeSlides.length <= 1 || !currentSlide) return
    const isVideo = currentSlide.mediaType === 'video' && !!currentSlide.mediaUrl
    if (isVideo && !currentSlide.durationSec) {
      // Video slides advance cleanly onEnded
      return
    }
    // Keep the dashboard ad rotation brisk while allowing manual swipe navigation.
    const ms = 3 * 1000
    timerRef.current = setTimeout(() => {
      setCurrent((c) => (c + 1) % activeSlides.length)
    }, ms)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [hovered, activeSlides.length, current, currentSlide])

  const openSlideLink = (slide: BannerSlide) => {
    const raw = slide.linkUrl?.trim()
    if (!raw) return
    const url = /^https?:\/\//i.test(raw) || raw.startsWith('/') ? raw : `https://${raw}`
    if (slide.openInNewTab === false) {
      window.location.assign(url)
    } else {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  if (activeSlides.length === 0) {
    return null
  }

  return (
    <div
      className={`ch-banner ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={(event) => {
        if (event.button !== 0 || (event.target as HTMLElement).closest('button, a, iframe, video')) return
        pointerStartRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerUp={(event) => {
        const start = pointerStartRef.current
        pointerStartRef.current = null
        if (!start || start.id !== event.pointerId || activeSlides.length < 2) return
        const dx = event.clientX - start.x
        const dy = event.clientY - start.y
        if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.25) return
        suppressClickRef.current = true
        window.setTimeout(() => { suppressClickRef.current = false }, 0)
        if (dx < 0) next()
        else prev()
      }}
      onPointerCancel={() => { pointerStartRef.current = null }}
      onClickCapture={(event) => {
        if (!suppressClickRef.current) return
        suppressClickRef.current = false
        event.preventDefault()
        event.stopPropagation()
      }}
    >
      {activeSlides.map((slide, i) => {
        const isActive = i === current
        const mediaType = slide.mediaType ?? 'card'
        const resolvedMediaUrl = slide.mediaUrl ? (resolvedUrls[slide.mediaUrl] ?? (isIndexedDbMediaRef(slide.mediaUrl) ? undefined : slide.mediaUrl)) : undefined
        const resolvedPosterUrl = slide.posterUrl ? (resolvedUrls[slide.posterUrl] ?? (isIndexedDbMediaRef(slide.posterUrl) ? undefined : slide.posterUrl)) : undefined
        const hasImage = mediaType === 'image' && !!resolvedMediaUrl
        const hasVideo = mediaType === 'video' && !!resolvedMediaUrl
        const hasHtml = mediaType === 'html' && !!slide.htmlContent
        const hasLink = !!slide.linkUrl?.trim()
        const hasText = !!(slide.headline?.trim() || slide.desc?.trim() || slide.btnText?.trim())
        const showOverlay =
          !hasHtml &&
          (mediaType === 'card' || (slide.showOverlayText !== false && hasText))

        return (
          <div
            key={slide.id}
            className={`ch-banner-slide${isActive ? ' active' : ''}`}
            style={{
              backgroundColor: slide.bgColor || '#0D3D4A',
              pointerEvents: isActive ? 'auto' : 'none',
              cursor: hasLink ? 'pointer' : 'default',
            }}
            onClick={() => {
              if (hasLink) openSlideLink(slide)
            }}
          >
            {/* Image Creative */}
            {hasImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resolvedMediaUrl}
                alt={slide.headline || 'Campaign display'}
                className="ch-banner-bg"
                style={{ objectFit: slide.objectFit ?? 'cover' }}
              />
            )}

            {/* Video Creative */}
            {hasVideo && (
              <video
                ref={(el) => {
                  videoRefs.current[slide.id] = el
                }}
                src={resolvedMediaUrl}
                poster={resolvedPosterUrl}
                className="ch-banner-bg"
                style={{ objectFit: slide.objectFit ?? 'cover' }}
                muted={muted}
                playsInline
                autoPlay={isActive}
                loop={activeSlides.length === 1}
                onEnded={() => {
                  if (activeSlides.length > 1 && !hovered) next()
                }}
              />
            )}

            {showSponsoredBadge && (
              <div className="ch-banner-sponsored">Sponsored</div>
            )}

            {/* Custom HTML Creative */}
            {hasHtml && (
              <iframe
                title={slide.headline || `Campaign ${i + 1}`}
                srcDoc={slide.htmlContent}
                sandbox="allow-popups allow-popups-to-escape-sandbox"
                style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
              />
            )}

            {/* Gradient Overlay + Copy (shown for card ads, or image/video ads with overlay enabled) */}
            {showOverlay && (
              <>
                <div className="ch-banner-overlay" />
                <div className="ch-banner-content">
                  {slide.headline && <p className="ch-banner-headline">{slide.headline}</p>}
                  {slide.desc && <p className="ch-banner-desc">{slide.desc}</p>}
                  {slide.btnText && (
                    <button
                      type="button"
                      className="ch-banner-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (hasLink) openSlideLink(slide)
                      }}
                    >
                      {slide.btnText}
                      {hasLink && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="7" y1="17" x2="17" y2="7" />
                          <polyline points="7 7 17 7 17 17" />
                        </svg>
                      )}
                    </button>
                  )}
                </div>
              </>
            )}

            {/* Subtle Visit Link pill for full-bleed image/video creatives with a link */}
            {!showOverlay && hasLink && (
              <button
                type="button"
                className="ch-banner-link-pill"
                onClick={(e) => {
                  e.stopPropagation()
                  openSlideLink(slide)
                }}
              >
                {slide.btnText?.trim() || 'Visit link'} ↗
              </button>
            )}

            {/* Mute / Unmute toggle for video ads */}
            {hasVideo && (
              <button
                type="button"
                className="ch-banner-mute-btn"
                aria-label={muted ? 'Unmute video' : 'Mute video'}
                onClick={(e) => {
                  e.stopPropagation()
                  setMuted((m) => !m)
                }}
              >
                {muted ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                )}
              </button>
            )}
          </div>
        )
      })}

      {/* Slide switcher */}
      {activeSlides.length > 1 && (
        <div className="ch-banner-controls">
          {activeSlides.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`ch-banner-pill${i === current ? ' active' : ''}`}
              onClick={(e) => {
                e.stopPropagation()
                goTo(i)
              }}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}

    </div>
  )
}
