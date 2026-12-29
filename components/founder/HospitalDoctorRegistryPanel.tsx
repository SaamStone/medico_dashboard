'use client'

import { useState, useRef } from 'react'
import {
  useDirectoryData,
  registerHospitalFromFounder,
  removeHospitalFromFounder,
  registerDoctorFromFounder,
  removeDoctorFromFounder,
} from '../dashboard/directoryStore'
import { storeAdMediaFile } from '../dashboard/adMediaStore'
import { uploadHospitalBackgroundImage } from '../dashboard/hospitalPhotoStore'

interface HospitalDoctorRegistryPanelProps {
  onToast: (msg: string) => void
}

export default function HospitalDoctorRegistryPanel({ onToast }: HospitalDoctorRegistryPanelProps) {
  const { hospitals, doctors } = useDirectoryData()
  const [subTab, setSubTab] = useState<'hospitals' | 'doctors'>('hospitals')

  // Register Hospital form state
  const [showHospitalForm, setShowHospitalForm] = useState(false)
  const [hospName, setHospName] = useState('')
  const [hospLocation, setHospLocation] = useState('')
  const [hospDistance, setHospDistance] = useState('2.5 km')
  const [hospPhone, setHospPhone] = useState('')
  const [hospEmail, setHospEmail] = useState('')
  const [hospSpecs, setHospSpecs] = useState('General medicine')
  const [hospPhotoRef, setHospPhotoRef] = useState('')
  const [hospPhotoName, setHospPhotoName] = useState('')
  const hospPhotoInputRef = useRef<HTMLInputElement>(null)

  // Register Doctor form state
  const [showDoctorForm, setShowDoctorForm] = useState(false)
  const [docName, setDocName] = useState('')
  const [docQuals, setDocQuals] = useState('')
  const [docHospital, setDocHospital] = useState(hospitals[0]?.name ?? '')
  const [docCustomHospital, setDocCustomHospital] = useState('')
  const [docLocation, setDocLocation] = useState('')
  const [docDistance, setDocDistance] = useState('2.5 km')
  const [docPhone, setDocPhone] = useState('')
  const [docEmail, setDocEmail] = useState('')
  const [docSelectedSpecs, setDocSelectedSpecs] = useState<string[]>(['Cardiology'])
  const [docNewSpecialty, setDocNewSpecialty] = useState('')
  const [docPhotoRef, setDocPhotoRef] = useState('')
  const [docPhotoName, setDocPhotoName] = useState('')
  const docPhotoInputRef = useRef<HTMLInputElement>(null)

  const existingSpecialties = Array.from(
    new Set([
      'Cardiology',
      'Orthopaedics',
      'Dental',
      'Eye care',
      'General medicine',
      'Dermatology',
      'Paediatrics',
      'Child care',
      'Sports medicine',
      ...doctors.flatMap((d) => d.specialty),
    ])
  )

  const handleRegisterHospital = (e: React.FormEvent) => {
    e.preventDefault()
    if (!hospName.trim()) return
    const specs = hospSpecs
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const created = registerHospitalFromFounder({
      name: hospName,
      location: hospLocation,
      distance: hospDistance,
      phone: hospPhone,
      email: hospEmail,
      specialties: specs,
      photo: hospPhotoRef || undefined,
    })
    onToast(`Registered hospital: ${created.name}`)
    setHospName('')
    setHospLocation('')
    setHospPhone('')
    setHospEmail('')
    setHospSpecs('General medicine')
    setHospPhotoRef('')
    setHospPhotoName('')
    setShowHospitalForm(false)
  }

  const toggleSpec = (spec: string) => {
    setDocSelectedSpecs((prev) =>
      prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
    )
  }

  const handleRegisterDoctor = (e: React.FormEvent) => {
    e.preventDefault()
    const targetHospital = docHospital === '__custom__' ? docCustomHospital.trim() : docHospital.trim()
    if (!docName.trim() || !targetHospital) return

    const extraSpecs = docNewSpecialty
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const combinedSpecs = Array.from(new Set([...docSelectedSpecs, ...extraSpecs]))

    const created = registerDoctorFromFounder({
      name: docName,
      qualifications: docQuals,
      specialty: combinedSpecs.length > 0 ? combinedSpecs : ['General medicine'],
      hospital: targetHospital,
      location: docLocation,
      distance: docDistance,
      phone: docPhone,
      email: docEmail,
      photo: docPhotoRef || undefined,
    })
    onToast(`Registered ${created.name} at ${created.hospital} (${created.specialty.join(', ')})`)
    setDocName('')
    setDocQuals('')
    setDocCustomHospital('')
    setDocLocation('')
    setDocPhone('')
    setDocEmail('')
    setDocNewSpecialty('')
    setDocPhotoRef('')
    setDocPhotoName('')
    setShowDoctorForm(false)
  }

  return (
    <div className="chf-stack" style={{ gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 className="chf-section-title">Hospitals &amp; Doctors directory</h2>
          <p style={{ color: 'var(--text-sec)', fontSize: 13, marginTop: 4 }}>
            Register hospitals and doctors from here. Registered doctors appear inside their Hospital and under Specialist rows (new specialties automatically create a new row on the Patient Dashboard).
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="chf-btn chf-btn-secondary"
            style={{ height: 40 }}
            onClick={() => { setShowHospitalForm((v) => !v); setShowDoctorForm(false) }}
          >
            + Register hospital
          </button>
          <button
            type="button"
            className="chf-btn chf-btn-primary"
            style={{ height: 40 }}
            onClick={() => {
              if (!docHospital && hospitals[0]) setDocHospital(hospitals[0].name)
              setShowDoctorForm((v) => !v)
              setShowHospitalForm(false)
            }}
          >
            + Register doctor
          </button>
        </div>
      </div>

      {/* Register Hospital Form */}
      {showHospitalForm && (
        <form onSubmit={handleRegisterHospital} className="chf-surface" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontWeight: 700, color: 'var(--navy)' }}>Register new hospital</div>
          <div className="chf-grid-2" style={{ gap: 12 }}>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Hospital name *</label>
              <input className="chf-input" value={hospName} onChange={(e) => setHospName(e.target.value)} placeholder="e.g. Continental Hospitals" required />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Location / area</label>
              <input className="chf-input" value={hospLocation} onChange={(e) => setHospLocation(e.target.value)} placeholder="e.g. Gachibowli" />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Distance</label>
              <input className="chf-input" value={hospDistance} onChange={(e) => setHospDistance(e.target.value)} placeholder="e.g. 4.2 km" />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Phone</label>
              <input className="chf-input chf-mono" value={hospPhone} onChange={(e) => setHospPhone(e.target.value)} placeholder="+91 40 6700 0000" />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Email</label>
              <input className="chf-input" value={hospEmail} onChange={(e) => setHospEmail(e.target.value)} placeholder="desk@hospital.in" />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Departments / specialties (comma-separated)</label>
              <input className="chf-input" value={hospSpecs} onChange={(e) => setHospSpecs(e.target.value)} placeholder="e.g. Neurology, Cardiology" />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Hospital display image (optional)</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 42 }} onClick={() => hospPhotoInputRef.current?.click()}>
                  Upload image
                </button>
                <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>{hospPhotoName || 'Default hospital image'}</span>
                <input
                  ref={hospPhotoInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    if (!f) return
                    const ref = await storeAdMediaFile(f)
                    setHospPhotoRef(ref)
                    setHospPhotoName(f.name)
                  }}
                />
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 38 }} onClick={() => setShowHospitalForm(false)}>
              Cancel
            </button>
            <button type="submit" className="chf-btn chf-btn-primary" style={{ height: 38 }}>
              Save hospital
            </button>
          </div>
        </form>
      )}

      {/* Register Doctor Form */}
      {showDoctorForm && (
        <form onSubmit={handleRegisterDoctor} className="chf-surface" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontWeight: 700, color: 'var(--navy)' }}>Register new doctor / specialist</div>
          <div className="chf-grid-2" style={{ gap: 12 }}>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Doctor name *</label>
              <input className="chf-input" value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="e.g. Dr. Neha Kulkarni" required />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Qualifications</label>
              <input className="chf-input" value={docQuals} onChange={(e) => setDocQuals(e.target.value)} placeholder="e.g. MBBS, DM (Neurology)" />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Hospital *</label>
              <select className="chf-select" value={docHospital} onChange={(e) => setDocHospital(e.target.value)}>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.name}>{h.name} ({h.location})</option>
                ))}
                <option value="__custom__">+ Enter new hospital name…</option>
              </select>
            </div>
            {docHospital === '__custom__' ? (
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>New hospital name *</label>
                <input className="chf-input" value={docCustomHospital} onChange={(e) => setDocCustomHospital(e.target.value)} placeholder="Hospital name" required />
              </div>
            ) : (
              <div>
                <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Location / area override</label>
                <input className="chf-input" value={docLocation} onChange={(e) => setDocLocation(e.target.value)} placeholder="Leave blank to use hospital location" />
              </div>
            )}
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Distance</label>
              <input className="chf-input" value={docDistance} onChange={(e) => setDocDistance(e.target.value)} placeholder="e.g. 3.4 km" />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Phone</label>
              <input className="chf-input chf-mono" value={docPhone} onChange={(e) => setDocPhone(e.target.value)} placeholder="+91 40 4000 5555" />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Email</label>
              <input className="chf-input" value={docEmail} onChange={(e) => setDocEmail(e.target.value)} placeholder="doctor@hospital.com" />
            </div>
            <div>
              <label className="chf-label-upper" style={{ display: 'block', marginBottom: 4 }}>Doctor photo (optional)</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 42 }} onClick={() => docPhotoInputRef.current?.click()}>
                  Upload image
                </button>
                <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>{docPhotoName || 'Default portrait'}</span>
                <input
                  ref={docPhotoInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    if (!f) return
                    const ref = await storeAdMediaFile(f)
                    setDocPhotoRef(ref)
                    setDocPhotoName(f.name)
                  }}
                />
              </div>
            </div>
          </div>

          <div>
            <div className="chf-label-upper" style={{ marginBottom: 6 }}>Specialties (pick existing or type a new specialty to auto-create a row)</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              {existingSpecialties.map((s) => {
                const active = docSelectedSpecs.includes(s)
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSpec(s)}
                    className={`chf-btn ${active ? 'chf-btn-primary' : 'chf-btn-secondary'}`}
                    style={{ height: 32, padding: '0 12px', fontSize: 12 }}
                  >
                    {active ? `✓ ${s}` : s}
                  </button>
                )
              })}
            </div>
            <input
              className="chf-input"
              value={docNewSpecialty}
              onChange={(e) => setDocNewSpecialty(e.target.value)}
              placeholder="Or add new specialist category (e.g. Neurology, Oncology, ENT)…"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="chf-btn chf-btn-secondary" style={{ height: 38 }} onClick={() => setShowDoctorForm(false)}>
              Cancel
            </button>
            <button type="submit" className="chf-btn chf-btn-primary" style={{ height: 38 }}>
              Save doctor
            </button>
          </div>
        </form>
      )}

      {/* Sub-tabs: Hospitals vs Doctors */}
      <div className="chf-tabs">
        <button type="button" className={`chf-tab${subTab === 'hospitals' ? ' active' : ''}`} onClick={() => setSubTab('hospitals')}>
          Registered hospitals ({hospitals.length})
        </button>
        <button type="button" className={`chf-tab${subTab === 'doctors' ? ' active' : ''}`} onClick={() => setSubTab('doctors')}>
          Registered doctors ({doctors.length})
        </button>
      </div>

      {subTab === 'hospitals' ? (
        <div className="chf-table-wrap">
          <table className="chf-table">
            <thead>
              <tr>
                <th>Hospital</th>
                <th>Location</th>
                <th>Specialties</th>
                <th>Doctors present</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {hospitals.map((h) => {
                const docsInHosp = doctors.filter((d) => d.hospital.toLowerCase() === h.name.toLowerCase())
                return (
                  <tr key={h.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{h.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{h.phone}</div>
                    </td>
                    <td>{h.location} · {h.distance}</td>
                    <td>{h.specialties.join(', ')}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{docsInHosp.length} {docsInHosp.length === 1 ? 'doctor' : 'doctors'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>
                        {docsInHosp.map((d) => d.name).join(', ') || 'No doctors yet'}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        <label
                          className="chf-btn chf-btn-secondary"
                          style={{ height: 30, padding: '0 10px', fontSize: 12, cursor: 'pointer' }}
                        >
                          Upload image
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const f = e.target.files?.[0]
                              e.target.value = ''
                              if (!f) return
                              await uploadHospitalBackgroundImage(h.id, f)
                              onToast(`Updated image for ${h.name}`)
                            }}
                          />
                        </label>
                        {h.addedByFounder ? (
                          <button
                            type="button"
                            className="chf-btn chf-btn-danger"
                            style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                            onClick={() => {
                              removeHospitalFromFounder(h.id)
                              onToast(`Removed hospital ${h.name}`)
                            }}
                          >
                            Remove
                          </button>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>Core</span>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="chf-table-wrap">
          <table className="chf-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialist category</th>
                <th>Hospital</th>
                <th>Distance</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((d) => (
                <tr key={d.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{d.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{d.qualifications}</div>
                  </td>
                  <td>{d.specialty.join(', ')}</td>
                  <td>
                    <div>{d.hospital}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{d.location}</div>
                  </td>
                  <td className="chf-tabular">{d.distance}</td>
                  <td>
                    {d.addedByFounder ? (
                      <button
                        type="button"
                        className="chf-btn chf-btn-danger"
                        style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                        onClick={() => {
                          removeDoctorFromFounder(d.id)
                          onToast(`Removed ${d.name}`)
                        }}
                      >
                        Remove
                      </button>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>Core</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
