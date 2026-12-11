const FileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />
  </svg>
)

const FlaskIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" />
    <path d="M6.453 15h11.094" /><path d="M8.5 2h7" />
  </svg>
)

const DropletIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
  </svg>
)

const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)

const points = [
  { icon: <FileIcon />, label: 'Medical records', desc: 'Visits, prescriptions and history, organised.' },
  { icon: <FlaskIcon />, label: 'Lab results', desc: 'Tracked over time, easy to read.' },
  { icon: <DropletIcon />, label: 'Blood profiles', desc: 'A separate card for every person.' },
  { icon: <UsersIcon />, label: 'Family health', desc: "Everyone's details, kept together." },
]

const members = [
  { initials: 'AM', name: 'Alex Morgan',   role: 'You',     bg: 'var(--green)' },
  { initials: 'JM', name: 'Jordan Morgan', role: 'Partner', bg: 'var(--teal)' },
  { initials: 'RM', name: 'Riley Morgan',  role: 'Child',   bg: 'var(--amber)' },
  { initials: 'SM', name: 'Sam Morgan',    role: 'Child',   bg: 'var(--sage)' },
]

export default function Overview() {
  return (
    <section className="overview-section">
      <div className="section-rail overview-layout">
        {/* Copy */}
        <div className="reveal">
          <p className="eyebrow eyebrow-green">ONE CALM PLACE</p>
          <h2 className="overview-heading">
            Health, kept simply.<br />Yours to understand.
          </h2>
          <p className="body-copy">
            Medico helps you keep the pieces of your health story in one place — clear, readable and
            uncluttered. No jargon, no clutter, no stress. Just your records, results and the people
            you care about, organised with calm.
          </p>
          <div className="overview-points">
            {points.map((p) => (
              <div key={p.label} className="overview-point">
                <span className="dot">{p.icon}</span>
                <div>
                  <strong>{p.label}</strong>
                  <span>{p.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Visual */}
        <div className="overview-visual reveal" data-delay="2">
          {/* Household art */}
          <div className="overview-art">
            {members.map((m) => (
              <div key={m.initials} className="oa-row">
                <div className="oa-av" style={{ background: m.bg }}>{m.initials}</div>
                <div>
                  <div className="oa-name">{m.name}</div>
                  <div className="oa-role">{m.role}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Float card */}
          <div className="glass-card overview-float">
            <p className="eyebrow eyebrow-green">SAMPLE VIEW</p>
            <p className="overview-float-heading">4 profiles · 1 household</p>
            <p className="overview-float-sub">Each person has their own card.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
