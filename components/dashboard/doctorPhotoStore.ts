'use client'

import { useEffect, useState } from 'react'
import { isIndexedDbMediaRef, resolveAdMediaUrl, storeAdMediaFile } from './adMediaStore'

const DOCTOR_PHOTOS_STORAGE_KEY = 'chraka_doctor_photos_v1'
const DOCTOR_PHOTOS_EVENT = 'chraka:doctor-photos-updated'
const DOCTOR_PHOTOS_CHANNEL = 'chraka_doctor_photos_sync'

export function loadDoctorPhotoMap(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(DOCTOR_PHOTOS_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveDoctorPhotoOverride(doctorId: string, mediaRef: string | null): void {
  if (typeof window === 'undefined') return
  try {
    const map = loadDoctorPhotoMap()
    if (mediaRef) {
      map[doctorId] = mediaRef
    } else {
      delete map[doctorId]
    }
    window.localStorage.setItem(DOCTOR_PHOTOS_STORAGE_KEY, JSON.stringify(map))
    window.dispatchEvent(new CustomEvent(DOCTOR_PHOTOS_EVENT, { detail: { doctorId } }))
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(DOCTOR_PHOTOS_CHANNEL)
      ch.postMessage({ doctorId })
      ch.close()
    }
  } catch {
    // ignore storage errors gracefully
  }
}

export async function uploadDoctorBackgroundImage(doctorId: string, file: File): Promise<string> {
  const ref = await storeAdMediaFile(file)
  saveDoctorPhotoOverride(doctorId, ref)
  return ref
}

/**
 * Resolves the background photo URL for a doctor (custom uploaded image if present, else default doctor.photo).
 */
export function useDoctorPhoto(doctorId: string, defaultPhoto?: string): {
  photoSrc: string | undefined
  hasCustomPhoto: boolean
} {
  const [rawOverride, setRawOverride] = useState<string | undefined>(() => loadDoctorPhotoMap()[doctorId])
  const [resolvedUrl, setResolvedUrl] = useState<string | undefined>(() => {
    const initial = loadDoctorPhotoMap()[doctorId] ?? defaultPhoto
    return initial && !isIndexedDbMediaRef(initial) ? initial : undefined
  })

  useEffect(() => {
    const sync = () => setRawOverride(loadDoctorPhotoMap()[doctorId])
    sync()
    window.addEventListener(DOCTOR_PHOTOS_EVENT, sync)
    window.addEventListener('storage', sync)
    let ch: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(DOCTOR_PHOTOS_CHANNEL)
      ch.onmessage = sync
    }
    return () => {
      window.removeEventListener(DOCTOR_PHOTOS_EVENT, sync)
      window.removeEventListener('storage', sync)
      ch?.close()
    }
  }, [doctorId])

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
