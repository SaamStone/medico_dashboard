'use client'

import { useEffect, useState } from 'react'
import { DOCTORS } from './data'

export interface DirectoryDoctor {
  id: string
  name: string
  qualifications: string
  specialty: string[]
  hospital: string
  location: string
  distance: string
  phone: string
  email: string
  photo: string
  addedByFounder?: boolean
}

export interface DirectoryHospital {
  id: string
  name: string
  location: string
  distance: string
  phone: string
  email: string
  specialties: string[]
  photo?: string
  addedByFounder?: boolean
}

const DEFAULT_HOSPITAL_PHOTOS = [
  'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&q=80',
  'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&q=80',
  'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=600&q=80',
  'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=600&q=80',
  'https://images.unsplash.com/photo-1512678080530-7760d81faba6?w=600&q=80',
  'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=600&q=80',
  'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&q=80',
  'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?w=600&q=80',
  'https://images.unsplash.com/photo-1632833239869-a37e3a5806d2?w=600&q=80',
]

const DOCTORS_STORAGE_KEY = 'chraka_directory_doctors_v1'
const HOSPITALS_STORAGE_KEY = 'chraka_directory_hospitals_v1'
const DIRECTORY_EVENT = 'chraka:directory-updated'
const DIRECTORY_CHANNEL = 'chraka_directory_sync'

export const INITIAL_DOCTORS: DirectoryDoctor[] = DOCTORS.map((d) => ({
  ...d,
  specialty: [...d.specialty],
}))

function deriveInitialHospitals(doctors: DirectoryDoctor[]): DirectoryHospital[] {
  const map = new Map<string, DirectoryHospital>()
  for (const doc of doctors) {
    const key = doc.hospital.trim().toLowerCase()
    const existing = map.get(key)
    if (existing) {
      for (const s of doc.specialty) {
        if (!existing.specialties.includes(s)) existing.specialties.push(s)
      }
      const docDist = parseFloat(doc.distance)
      const curDist = parseFloat(existing.distance)
      if (!Number.isNaN(docDist) && (Number.isNaN(curDist) || docDist < curDist)) {
        existing.distance = doc.distance
      }
    } else {
      map.set(key, {
        id: `hosp-${map.size + 1}`,
        name: doc.hospital,
        location: doc.location,
        distance: doc.distance,
        phone: doc.phone,
        email: doc.email.includes('@') ? `desk@${doc.email.split('@')[1]}` : 'care@hospital.in',
        specialties: [...doc.specialty],
        photo: DEFAULT_HOSPITAL_PHOTOS[map.size % DEFAULT_HOSPITAL_PHOTOS.length],
      })
    }
  }
  return Array.from(map.values())
}

export const INITIAL_HOSPITALS: DirectoryHospital[] = deriveInitialHospitals(INITIAL_DOCTORS)

export function loadDirectoryDoctors(): DirectoryDoctor[] {
  if (typeof window === 'undefined') return INITIAL_DOCTORS
  try {
    const raw = window.localStorage.getItem(DOCTORS_STORAGE_KEY)
    if (!raw) return INITIAL_DOCTORS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DOCTORS
  } catch {
    return INITIAL_DOCTORS
  }
}

export function loadDirectoryHospitals(): DirectoryHospital[] {
  if (typeof window === 'undefined') return INITIAL_HOSPITALS
  try {
    const raw = window.localStorage.getItem(HOSPITALS_STORAGE_KEY)
    if (!raw) return INITIAL_HOSPITALS
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_HOSPITALS
    return parsed.map((h: DirectoryHospital, idx: number) => ({
      ...h,
      photo:
        h.photo ||
        INITIAL_HOSPITALS.find((seed) => seed.id === h.id)?.photo ||
        DEFAULT_HOSPITAL_PHOTOS[idx % DEFAULT_HOSPITAL_PHOTOS.length],
    }))
  } catch {
    return INITIAL_HOSPITALS
  }
}

function broadcastDirectoryUpdate() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(DIRECTORY_EVENT))
  if (typeof BroadcastChannel !== 'undefined') {
    const ch = new BroadcastChannel(DIRECTORY_CHANNEL)
    ch.postMessage({ type: 'directory-updated' })
    ch.close()
  }
}

export function saveDirectoryDoctors(doctors: DirectoryDoctor[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(doctors))
    broadcastDirectoryUpdate()
  } catch {
    // ignore storage errors
  }
}

export function saveDirectoryHospitals(hospitals: DirectoryHospital[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(HOSPITALS_STORAGE_KEY, JSON.stringify(hospitals))
    broadcastDirectoryUpdate()
  } catch {
    // ignore storage errors
  }
}

export function registerHospitalFromFounder(input: {
  name: string
  location: string
  distance: string
  phone: string
  email: string
  specialties: string[]
  photo?: string
}): DirectoryHospital {
  const current = loadDirectoryHospitals()
  const cleanName = input.name.trim()
  const existingIdx = current.findIndex((h) => h.name.trim().toLowerCase() === cleanName.toLowerCase())
  if (existingIdx >= 0) {
    const mergedSpecs = Array.from(new Set([...current[existingIdx].specialties, ...input.specialties]))
    const updated: DirectoryHospital = {
      ...current[existingIdx],
      location: input.location.trim() || current[existingIdx].location,
      distance: input.distance.trim() || current[existingIdx].distance,
      phone: input.phone.trim() || current[existingIdx].phone,
      email: input.email.trim() || current[existingIdx].email,
      specialties: mergedSpecs,
      photo: input.photo?.trim() || current[existingIdx].photo,
    }
    const nextList = [...current]
    nextList[existingIdx] = updated
    saveDirectoryHospitals(nextList)
    return updated
  }
  const created: DirectoryHospital = {
    id: `hosp-${Date.now().toString().slice(-5)}`,
    name: cleanName,
    location: input.location.trim() || 'Hyderabad',
    distance: input.distance.trim() || '2.0 km',
    phone: input.phone.trim() || '+91 40 4000 1000',
    email: input.email.trim() || 'desk@hospital.in',
    specialties: input.specialties.length > 0 ? input.specialties : ['General medicine'],
    photo: input.photo?.trim() || DEFAULT_HOSPITAL_PHOTOS[current.length % DEFAULT_HOSPITAL_PHOTOS.length],
    addedByFounder: true,
  }
  saveDirectoryHospitals([created, ...current])
  return created
}

export function removeHospitalFromFounder(hospitalId: string): void {
  const current = loadDirectoryHospitals()
  saveDirectoryHospitals(current.filter((h) => h.id !== hospitalId))
}

export function registerDoctorFromFounder(input: {
  name: string
  qualifications: string
  specialty: string[]
  hospital: string
  location: string
  distance: string
  phone: string
  email: string
  photo?: string
}): DirectoryDoctor {
  const doctors = loadDirectoryDoctors()
  const hospitals = loadDirectoryHospitals()
  const cleanHospital = input.hospital.trim()
  const matchedHospital = hospitals.find((h) => h.name.trim().toLowerCase() === cleanHospital.toLowerCase())

  const created: DirectoryDoctor = {
    id: `doc-${Date.now().toString().slice(-5)}`,
    name: input.name.trim(),
    qualifications: input.qualifications.trim() || 'MBBS, MD',
    specialty: input.specialty.length > 0 ? input.specialty : ['General medicine'],
    hospital: matchedHospital ? matchedHospital.name : cleanHospital,
    location: input.location.trim() || matchedHospital?.location || 'Hyderabad',
    distance: input.distance.trim() || matchedHospital?.distance || '2.5 km',
    phone: input.phone.trim() || matchedHospital?.phone || '+91 40 4000 2000',
    email: input.email.trim() || 'doctor@chraka.ai',
    photo:
      input.photo?.trim() ||
      'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80',
    addedByFounder: true,
  }

  saveDirectoryDoctors([...doctors, created])

  // Ensure the hospital exists and includes this doctor's specialties
  if (cleanHospital) {
    registerHospitalFromFounder({
      name: created.hospital,
      location: created.location,
      distance: created.distance,
      phone: created.phone,
      email: matchedHospital?.email || created.email,
      specialties: created.specialty,
    })
  }

  return created
}

export function removeDoctorFromFounder(doctorId: string): void {
  const current = loadDirectoryDoctors()
  saveDirectoryDoctors(current.filter((d) => d.id !== doctorId))
}

export function useDirectoryData(): {
  doctors: DirectoryDoctor[]
  hospitals: DirectoryHospital[]
} {
  const [doctors, setDoctors] = useState<DirectoryDoctor[]>(INITIAL_DOCTORS)
  const [hospitals, setHospitals] = useState<DirectoryHospital[]>(INITIAL_HOSPITALS)

  useEffect(() => {
    const sync = () => {
      setDoctors(loadDirectoryDoctors())
      setHospitals(loadDirectoryHospitals())
    }
    sync()
    window.addEventListener(DIRECTORY_EVENT, sync)
    window.addEventListener('storage', sync)
    let ch: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(DIRECTORY_CHANNEL)
      ch.onmessage = sync
    }
    return () => {
      window.removeEventListener(DIRECTORY_EVENT, sync)
      window.removeEventListener('storage', sync)
      ch?.close()
    }
  }, [])

  return { doctors, hospitals }
}
