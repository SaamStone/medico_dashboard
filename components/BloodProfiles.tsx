const DropletIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
  </svg>
)

type MarkerStatus = 'Normal' | 'Watch'

interface Marker {
  label: string
  value: string
  unit: string
  status: MarkerStatus
}

interface Profile {
  initials: string
  name: string
  relation: string
  avatarClass: string
  updated: string
  markers: Marker[]
}

const profiles: Profile[] = [
  {
    initials: 'AM',
    name: 'Alex Morgan',
    relation: 'You',
    avatarClass: '',
    updated: 'Updated 3 days ago',
    markers: [
      { label: 'Haemoglobin', value: '14.2', unit: 'g/dL',   status: 'Normal' },
      { label: 'Vitamin D',   value: '38',   unit: 'ng/mL',  status: 'Watch'  },
      { label: 'Cholesterol', value: '4.8',  unit: 'mmol/L', status: 'Normal' },
      { label: 'Iron',        value: '22',   unit: 'µmol/L', status: 'Normal' },
    ],
  },
  {
    initials: 'JM',
    name: 'Jordan Morgan',
    relation: 'Partner',
    avatarClass: 'profile-av-teal',
    updated: 'Updated 2 weeks ago',
    markers: [
      { label: 'Haemoglobin', value: '13.6', unit: 'g/dL',   status: 'Normal' },
      { label: 'Vitamin D',   value: '52',   unit: 'ng/mL',  status: 'Normal' },
      { label: 'Cholesterol', value: '5.6',  unit: 'mmol/L', status: 'Watch'  },
      { label: 'Iron',        value: '18',   unit: 'µmol/L', status: 'Normal' },
    ],
  },
  {
    initials: 'RM',
    name: 'Riley Morgan',
    relation: 'Child',
    avatarClass: 'profile-av-amber',
    updated: 'Updated 1 month ago',
    markers: [
      { label: 'Haemoglobin', value: '12.9', unit: 'g/dL',   status: 'Normal' },
      { label: 'Vitamin D',   value: '41',   unit: 'ng/mL',  status: 'Normal' },
      { label: 'Cholesterol', value: '4.2',  unit: 'mmol/L', status: 'Normal' },
      { label: 'Iron',        value: '14',   unit: 'µmol/L', status: 'Watch'  },
    ],
  },
]

export default function BloodProfiles() {
  return (
    <section id="profiles" className="profiles-section">
      <div className="section-rail">
        <div className="reveal">
          <div className="section-topline">
            <div>
              <p className="eyebrow eyebrow-green">A CARD FOR EVERY PERSON</p>
              <h2 style={{ marginTop: '0.5rem' }}>
                Blood profiles,<br />kept separate.
              </h2>
            </div>
            <p className="body-copy" style={{ maxWidth: 320 }}>
              Each person gets their own blood profile card with key markers and
              trends — never mixed up, always easy to find.
            </p>
          </div>
        </div>

        <div className="profiles-grid">
          {profiles.map((p, i) => (
            <div key={p.initials} className="reveal" data-delay={String(i + 1)}>
              <article className="profile-card">
                <div className="profile-head">
                  <span className={`profile-av ${p.avatarClass}`}>{p.initials}</span>
                  <div>
                    <span className="profile-name">{p.name}</span>
                    <span className="profile-rel">{p.relation}</span>
                  </div>
                </div>

                <div>
                  {p.markers.map((m) => (
                    <div key={m.label} className="marker-row">
                      <span className="marker-label">{m.label}</span>
                      <div className="marker-right">
                        <span className="marker-val">{m.value}</span>
                        <span className="marker-unit">{m.unit}</span>
                        <span className={`pill ${m.status === 'Normal' ? 'pill-normal' : 'pill-watch'}`}>
                          {m.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="profile-updated">{p.updated}</p>
              </article>
            </div>
          ))}
        </div>

        <p className="profiles-note">
          <DropletIcon />
          Sample data shown for demonstration. Family profiles require a Family or Complete plan.
        </p>
      </div>
    </section>
  )
}
