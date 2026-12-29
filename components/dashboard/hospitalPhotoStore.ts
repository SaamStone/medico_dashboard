'use client'

import { useEffect, useState } from 'react'
import { isIndexedDbMediaRef, resolveAdMediaUrl, storeAdMediaFile } from './adMediaStore'

const HOSPITAL_PHOTOS_STORAGE_KEY = 'chraka_hospital_photos_v1'
const HOSPITAL_PHOTOS_EVENT = 'chraka:hospital-photos-updated'
const HOSPITAL_PHOTOS_CHANNEL = 'chraka_hospital_photos_sync'

export function loadHospitalPhotoMap(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(HOSPITAL_PHOTOS_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveHospitalPhotoOverride(hospitalId: string, mediaRef: string | null): void {
  if (typeof window === 'undefined') return
  try {
    const map = loadHospitalPhotoMap()
    if (mediaRef) {
      map[hospitalId] = mediaRef
    } else {
      delete map[hospitalId]
    }
    window.localStorage.setItem(HOSPITAL_PHOTOS_STORAGE_KEY, JSON.stringify(map))
    window.dispatchEvent(new CustomEvent(HOSPITAL_PHOTOS_EVENT, { detail: { hospitalId } }))
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(HOSPITAL_PHOTOS_CHANNEL)
      ch.postMessage({ hospitalId })
      ch.close()
    }
  } catch {
    // ignore storage errors
  }
}

export async function uploadHospitalBackgroundImage(hospitalId: string, file: File): Promise<string> {
  const ref = await storeAdMediaFile(file)
  saveHospitalPhotoOverride(hospitalId, ref)
  return ref
}

/**
 * Resolves the background photo URL for a hospital (custom uploaded image if present, else default hospital.photo).
 */
export function useHospitalPhoto(hospitalId: string, defaultPhoto?: string): {
  photoSrc: string | undefined
  hasCustomPhoto: boolean
} {
  const [rawOverride, setRawOverride] = useState<string | undefined>(() => loadHospitalPhotoMap()[hospitalId])
  const [resolvedUrl, setResolvedUrl] = useState<string | undefined>(() => {
    const initial = loadHospitalPhotoMap()[hospitalId] ?? defaultPhoto
    return initial && !isIndexedDbMediaRef(initial) ? initial : undefined
  })

  useEffect(() => {
    const sync = () => setRawOverride(loadHospitalPhotoMap()[hospitalId])
    sync()
    window.addEventListener(HOSPITAL_PHOTOS_EVENT, sync)
    window.addEventListener('storage', sync)
    let ch: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(HOSPITAL_PHOTOS_CHANNEL)
      ch.onmessage = sync
    }
    return () => {
      window.removeEventListener(HOSPITAL_PHOTOS_EVENT, sync)
      window.removeEventListener('storage', sync)
      ch?.close()
    }
  }, [hospitalId])

  useEffect(() => {
    let cancelled = false
    let objectUrl: string | undefined

    async function resolve() {
      const target = rawOverride ?? defaultPhoto
      if (!target) {
        setResolvedUrl(undefined)
        return
      }
      if (!isIndexedDbMediaRef(target)) {
        setResolvedUrl(target)
        return
      }
      const url = await resolveAdMediaUrl(target)
      if (!cancelled) {
        if (url) {
          objectUrl = url
          setResolvedUrl(url)
        } else {
          setResolvedUrl(rawOverride && defaultPhoto && !isIndexedDbMediaRef(defaultPhoto) ? defaultPhoto : undefined)
        }
      } else if (url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url)
      }
    }

    resolve()
    return () => {
      cancelled = true
      if (objectUrl && objectUrl.startsWith('blob:')) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [rawOverride, defaultPhoto])

  return {
    photoSrc: resolvedUrl,
    hasCustomPhoto: !!rawOverride,
  }
}
