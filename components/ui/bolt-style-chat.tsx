'use client'

import { useEffect, useRef } from 'react'

interface BoltStyleChatProps {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  onSelectRecords: () => void
  selectedCount: number
  disabled?: boolean
}

export default function BoltStyleChat({ value, onChange, onSend, onSelectRecords, selectedCount, disabled }: BoltStyleChatProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const input = inputRef.current
    if (!input) return
    input.style.height = 'auto'
    input.style.height = `${Math.min(input.scrollHeight, 180)}px`
  }, [value])

  return (
    <form className="ch-bolt-composer" onSubmit={(event) => { event.preventDefault(); if (value.trim() && !disabled) onSend() }}>
      <textarea
        ref={inputRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            if (value.trim() && !disabled) onSend()
          }
        }}
        placeholder="Ask a question about your selected medical records..."
        aria-label="Ask about your selected health records"
        rows={2}
        disabled={disabled}
      />
      <div className="ch-bolt-actions">
        <div className="ch-bolt-tools">
          <button type="button" className="ch-bolt-add" onClick={onSelectRecords} aria-label="Select records" title="Select records">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
          </button>
          <span className="ch-bolt-model"><span aria-hidden="true">✳</span> MedGemma</span>
        </div>
        <div className="ch-bolt-tools">
          <button type="button" className="ch-bolt-records" onClick={onSelectRecords}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
            Records{selectedCount > 0 ? ` (${selectedCount})` : ''}
          </button>
          <button type="submit" className="ch-bolt-send" disabled={!value.trim() || disabled}>
            Ask AI
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4zM22 2 11 13"/></svg>
          </button>
        </div>
      </div>
    </form>
  )
}
