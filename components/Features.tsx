const FileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />
  </svg>
)
const FlaskIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" />
    <path d="M6.453 15h11.094" /><path d="M8.5 2h7" />
  </svg>
)
const DropletIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
  </svg>
)
const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)

const features = [
  {
    num: '01',
    icon: <FileIcon />,
    label: 'MEDICAL RECORDS',
    title: 'Every record, kept clearly',
    desc: 'Diagnoses, prescriptions, visits and history — organised, searchable and ready when you need them. No more digging through folders.',
  },
  {
    num: '02',
    icon: <FlaskIcon />,
    label: 'LAB RESULTS',
    title: 'Results that make sense',
    desc: 'Track lab results over time with clear, readable timelines. See how markers change, and spot patterns at a glance.',
  },
  {
    num: '03',
    icon: <DropletIcon />,
    label: 'BLOOD PROFILES',
    title: 'A card for every person',
    desc: "Each person gets their own blood profile card with key markers and trends — never mixed up, always easy to find.",
  },
  {
    num: '04',
    icon: <UsersIcon />,
    label: 'FAMILY HEALTH',
    title: 'Everyone, together',
    desc: "Bring your family's health details into one calm space, with a separate profile for each person and their story.",
  },
]

export default function Features() {
  return (
    <section id="features" className="features-section">
      <div className="section-rail">
        <div className="reveal">
          <div className="section-topline">
            <div>
              <p className="eyebrow eyebrow-green">WHAT MEDICO DOES</p>
              <h2 style={{ marginTop: '0.5rem' }}>
                Everything that matters,<br />kept clearly.
              </h2>
            </div>
            <p className="body-copy" style={{ maxWidth: 320 }}>
              Four calm, connected spaces for your health — designed to be easy to use and easy to understand.
            </p>
          </div>
        </div>

        <div className="features-grid">
          {features.map((f, i) => (
            <div key={f.num} className="reveal" data-delay={String((i % 2) + 1)}>
              <article className="feature-card">
                <span className="feature-num" aria-hidden="true">{f.num}</span>
                <div className="feature-icon">{f.icon}</div>
                <p className="eyebrow">{f.label}</p>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
