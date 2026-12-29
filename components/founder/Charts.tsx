'use client'

import { useState } from 'react'

/* ─── MINI SPARKLINE (for KPI cards) ───────────────────────────────────────── */
export function Sparkline({ values, stroke = '#0B2F3A' }: { values: number[]; stroke?: string }) {
  if (values.length < 2) return null
  const w = 100
  const h = 30
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w
      const y = h - 3 - ((v - min) / range) * (h - 6)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <polyline fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" points={pts} />
    </svg>
  )
}

/* ─── DUAL / SINGLE LINE CHART (thin teal & gold lines, light grid, tooltips) */
export interface LineSeries {
  name: string
  color: string // '#0B2F3A' or '#B8955A'
  values: number[]
}

export function LineChart({
  labels,
  series,
  height = 220,
  formatValue = (v: number) => v.toLocaleString('en-IN'),
}: {
  labels: string[]
  series: LineSeries[]
  height?: number
  formatValue?: (v: number) => string
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const w = 560
  const padL = 48
  const padR = 16
  const padT = 16
  const padB = 30
  const plotW = w - padL - padR
  const plotH = height - padT - padB

  const allVals = series.flatMap((s) => s.values)
  const maxVal = Math.max(...allVals, 1)
  const minVal = 0

  const getX = (i: number) =>
    labels.length <= 1 ? padL + plotW / 2 : padL + (i / (labels.length - 1)) * plotW
  const getY = (v: number) => padT + plotH - ((v - minVal) / (maxVal - minVal || 1)) * plotH

  const gridSteps = [0, 0.25, 0.5, 0.75, 1]

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {/* Legend */}
      <div style={{ display: 'flex', gap: 18, marginBottom: 10, flexWrap: 'wrap' }}>
        {series.map((s) => (
          <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-sec)' }}>
            <span style={{ width: 14, height: 2, background: s.color, display: 'inline-block' }} />
            <span>{s.name}</span>
          </div>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${w} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {/* Horizontal hairline gridlines */}
        {gridSteps.map((step) => {
          const val = Math.round(maxVal * step)
          const y = getY(val)
          return (
            <g key={step}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#EEF2F2" strokeWidth="1" />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#5B6B73"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {val >= 1000 ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : val}
              </text>
            </g>
          )
        })}

        {/* Series polylines */}
        {series.map((s) => {
          const pts = s.values.map((v, i) => `${getX(i).toFixed(1)},${getY(v).toFixed(1)}`).join(' ')
          return (
            <polyline
              key={s.name}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={pts}
            />
          )
        })}

        {/* Active hover line + dots */}
        {hoverIdx !== null && (
          <line
            x1={getX(hoverIdx)}
            y1={padT}
            x2={getX(hoverIdx)}
            y2={padT + plotH}
            stroke="#E3E7E7"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        {labels.map((lbl, i) => {
          const x = getX(i)
          const colW = plotW / Math.max(labels.length, 1)
          const showLabel = labels.length <= 8 || i === 0 || i === labels.length - 1 || i % Math.ceil(labels.length / 6) === 0
          return (
            <g key={`${lbl}-${i}`}>
              {showLabel && (
                <text x={x} y={height - 6} textAnchor="middle" fontSize="11" fill="#5B6B73">
                  {lbl}
                </text>
              )}
              {hoverIdx === i &&
                series.map((s) => (
                  <circle
                    key={s.name}
                    cx={x}
                    cy={getY(s.values[i] ?? 0)}
                    r="4"
                    fill="#FFFFFF"
                    stroke={s.color}
                    strokeWidth="2"
                  />
                ))}
              <rect
                x={x - colW / 2}
                y={padT}
                width={colW}
                height={plotH}
                fill="transparent"
                style={{ cursor: 'crosshair' }}
                onMouseEnter={() => setHoverIdx(i)}
              />
            </g>
          )
        })}
      </svg>

      {/* Clear tooltip */}
      {hoverIdx !== null && (
        <div
          style={{
            position: 'absolute',
            top: 28,
            right: 8,
            background: '#FFFFFF',
            border: '1px solid #E3E7E7',
            borderRadius: 10,
            padding: '8px 12px',
            fontSize: 13,
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 600, color: '#0B2F3A', marginBottom: 4 }}>
            {labels[hoverIdx]}
          </div>
          {series.map((s) => (
            <div key={s.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ color: '#5B6B73' }}>{s.name}</span>
              <strong style={{ color: s.color }}>{formatValue(s.values[hoverIdx] ?? 0)}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ─── BAR CHART (thin teal/gold bars, light gridlines, hover tooltip) ──────── */
export function BarChart({
  labels,
  values,
  color = '#0B2F3A',
  height = 200,
  unit = '',
}: {
  labels: string[]
  values: number[]
  color?: string
  height?: number
  unit?: string
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const w = 540
  const padL = 42
  const padR = 12
  const padT = 14
  const padB = 28
  const plotW = w - padL - padR
  const plotH = height - padT - padB
  const maxVal = Math.max(...values, 1)
  const barStep = plotW / Math.max(values.length, 1)
  const barW = Math.min(28, Math.max(6, barStep * 0.58))

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg
        viewBox={`0 0 ${w} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {[0, 0.5, 1].map((step) => {
          const val = Math.round(maxVal * step)
          const y = padT + plotH - step * plotH
          return (
            <g key={step}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#EEF2F2" strokeWidth="1" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#5B6B73" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {val}
              </text>
            </g>
          )
        })}

        {values.map((v, i) => {
          const barH = Math.max(2, (v / maxVal) * plotH)
          const cx = padL + barStep * i + barStep / 2
          const x = cx - barW / 2
          const y = padT + plotH - barH
          const showLbl = labels.length <= 10 || i === 0 || i === labels.length - 1 || i % Math.ceil(labels.length / 6) === 0
          return (
            <g key={`${labels[i]}-${i}`} onMouseEnter={() => setHoverIdx(i)} style={{ cursor: 'pointer' }}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx="3"
                fill={hoverIdx === i ? '#B8955A' : color}
              />
              {showLbl && (
                <text x={cx} y={height - 6} textAnchor="middle" fontSize="11" fill="#5B6B73">
                  {labels[i]}
                </text>
              )}
            </g>
          )
        })}
      </svg>

      {hoverIdx !== null && (
        <div
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            background: '#FFFFFF',
            border: '1px solid #E3E7E7',
            borderRadius: 8,
            padding: '6px 10px',
            fontSize: 13,
            pointerEvents: 'none',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span style={{ color: '#5B6B73', marginRight: 8 }}>{labels[hoverIdx]}:</span>
          <strong style={{ color: '#0B2F3A' }}>
            {values[hoverIdx].toLocaleString('en-IN')}
            {unit ? ` ${unit}` : ''}
          </strong>
        </div>
      )}
    </div>
  )
}

/* ─── DONUT CHART (Plans distribution — teal, muted slate, gold) ───────────── */
export function DonutChart({
  segments,
  centerLabel,
  centerValue,
}: {
  segments: { label: string; value: number; color: string }[]
  centerLabel: string
  centerValue: string
}) {
  const total = segments.reduce((acc, s) => acc + s.value, 0) || 1
  const radius = 52
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <svg width="144" height="144" viewBox="0 0 144 144" style={{ flexShrink: 0 }}>
      <g transform="rotate(-90 72 72)">
        {segments.map((seg) => {
          const dash = (seg.value / total) * circumference
          const el = (
            <circle
              key={seg.label}
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="16"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
            />
          )
          offset += dash
          return el
        })}
      </g>
      <text x="72" y="68" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0B2F3A" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {centerValue}
      </text>
      <text x="72" y="86" textAnchor="middle" fontSize="11" fill="#5B6B73">
        {centerLabel}
      </text>
    </svg>
  )
}
