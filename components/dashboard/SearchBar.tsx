'use client'

import { useState, useRef, useEffect, useCallback } from 'react'

interface SearchBarProps {
  placeholder: string
  scopeLabel: string
  suggestions?: string[]
  onNavigateHint?: () => void
  hintSection?: string
  onSearch?: (q: string) => void
  hintText?: string
}

export default function SearchBar({
  placeholder,
  scopeLabel,
  suggestions = [],
  onNavigateHint,
  hintSection,
  onSearch,
  hintText,
}: SearchBarProps) {
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  // "/" to focus, Esc to clear
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault()
        inputRef.current?.focus()
      }
      if (e.key === 'Escape') {
        setValue('')
        inputRef.current?.blur()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filtered = value
    ? suggestions.filter((s) => s.toLowerCase().includes(value.toLowerCase()))
    : suggestions

  const showDropdown = focused && (filtered.length > 0 || !!hintSection)

  return (
    <div className="ch-search-wrap" ref={wrapRef}>
      <div className="ch-search-input-row">
        {/* Search icon */}
        <span className="ch-search-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>

        <input
          ref={inputRef}
          className="ch-search-input"
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => { setValue(e.target.value); onSearch?.(e.target.value); }}
          onFocus={() => setFocused(true)}
        />

        {/* Right: clear button when typing, else "/" keycap */}
        {value ? (
          <button
            className="ch-search-clear"
            onClick={() => { setValue(''); inputRef.current?.focus(); }}
            aria-label="Clear search"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        ) : (
          <span className="ch-search-kbd">/</span>
        )}
      </div>

      <div className="ch-scope-label">{scopeLabel}</div>

      {/* Dropdown */}
      {showDropdown && (
        <div className="ch-search-dropdown">
          {filtered.length > 0 ? (
            filtered.map((s) => (
              <div
                key={s}
                className="ch-search-suggestion"
                onMouseDown={(e) => { e.preventDefault(); setValue(s); setFocused(false); }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                {s}
              </div>
            ))
          ) : (
            <div className="ch-search-empty">
              {hintSection && onNavigateHint ? (
                <span>
                  No results.{' '}
                  <button className="ch-search-hint-link" onMouseDown={(e) => { e.preventDefault(); onNavigateHint(); }}>
                    Go to {hintSection}
                  </button>
                </span>
              ) : (
                'No results found.'
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
