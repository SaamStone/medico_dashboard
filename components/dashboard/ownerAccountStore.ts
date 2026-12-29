'use client'

import { useEffect, useState } from 'react'
import { OWNER } from './data'

export interface OwnerProfileOverride {
  name?: string
  dob?: string
  gender?: string
  bloodGroup?: string
  phone?: string
  email?: string
}

const OWNER_OVERRIDE_KEY = 'chraka_owner_override_v1'
const OWNER_OVERRIDE_EVENT = 'chraka:owner-updated'
const OWNER_OVERRIDE_CHANNEL = 'chraka_owner_sync'

function maskPhone(full: string): string {
  const clean = full.trim()
  if (clean.includes('XXX')) return clean
  if (clean.length <= 6) return clean
  return `${clean.slice(0, 6)}XXX XXX${clean.slice(-2)}`
}

function maskEmail(full: string): string {
  const parts = full.trim().split('@')
  if (parts.length !== 2) return full
  const first = parts[0][0] ?? 'u'
  return `${first}••••@${parts[1]}`
}

export function loadOwnerOverride(): OwnerProfileOverride {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(OWNER_OVERRIDE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveOwnerOverrideFromFounder(patch: OwnerProfileOverride): void {
  saveOwnerProfile(patch, true)
}

export function saveOwnerProfile(patch: OwnerProfileOverride, maskContact = false): void {
  if (typeof window === 'undefined') return
  try {
    const next: OwnerProfileOverride = {
      ...loadOwnerOverride(),
      ...patch,
    }
    if (maskContact && next.phone) next.phone = maskPhone(next.phone)
    if (maskContact && next.email) next.email = maskEmail(next.email)
    window.localStorage.setItem(OWNER_OVERRIDE_KEY, JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(OWNER_OVERRIDE_EVENT))
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(OWNER_OVERRIDE_CHANNEL)
      ch.postMessage({ type: 'owner-updated' })
      ch.close()
    }
  } catch {
    // ignore quota errors
  }
}

/**
 * Returns the primary member profile (`OWNER`) merged with any updates applied from Founders Dashboard.
 * Read-only on the patient dashboard.
 */
export function useOwnerProfile() {
  const [override, setOverride] = useState<OwnerProfileOverride>({})

  useEffect(() => {
    const refresh = () => setOverride(loadOwnerOverride())
    refresh()
    window.addEventListener(OWNER_OVERRIDE_EVENT, refresh)
    window.addEventListener('storage', refresh)
    let ch: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(OWNER_OVERRIDE_CHANNEL)
      ch.onmessage = refresh
    }
    return () => {
      window.removeEventListener(OWNER_OVERRIDE_EVENT, refresh)
      window.removeEventListener('storage', refresh)
      ch?.close()
    }
  }, [])

  return {
    ...OWNER,
    ...override,
  }
}
