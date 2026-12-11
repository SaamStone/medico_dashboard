const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
)
const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)
const ArrowIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
)

const items = [
  { title: 'A profile for each person', desc: "Every family member has their own space — records, results and notes, never shared or mixed up." },
  { title: 'A blood profile card each',  desc: 'Separate cards mean separate markers, tracked for the right person every time.' },
  { title: 'One shared timeline',         desc: "See the household's health at a glance, with reminders for each member." },
]

const members = [
  { initials: 'AM', name: 'Alex Morgan',   role: 'You',     bg: 'var(--green)' },
  { initials: 'JM', name: 'Jordan Morgan', role: 'Partner', bg: 'var(--teal)' },
  { initials: 'RM', name: 'Riley Morgan',  role: 'Child',   bg: 'var(--amber)' },
  { initials: 'SM', name: 'Sam Morgan',    role: 'Child',   bg: 'var(--sage)' },
]

export default function FamilyHealth() {
  return (
    <section id="family" className="family-section">
      <div className="section-rail family-layout">
        {/* Copy */}
        <div className="reveal">
          <p className="eyebrow">EVERYONE, TOGETHER</p>
          <h2 className="family-heading">
            Family health,<br />made simple.
          </h2>
          <p className="body-copy">
            Bring your family&apos;s health details into one calm space. Each person gets a separate profile
            and their own blood profile card — so the right information is always with the right person.
          </p>
          <div className="family-items">
            {items.map((item) => (
              <div key={item.title} className="family-item">
                <span className="check"><CheckIcon /></span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Family card */}
        <div className="reveal family-card" data-delay="2">
          <span className="plan-tag">
            <UsersIcon />
            Family plan
          </span>
          <h3>The Morgan household</h3>
          <p>Up to 6 people, each with their own profile.</p>

          <div className="family-members">
            {members.map((m) => (
              <div key={m.initials} className="family-member">
                <span className="fm-av" style={{ background: m.bg }}>{m.initials}</span>
                <span className="fm-name">{m.name}</span>
                <span className="fm-rel">{m.role}</span>
              </div>
            ))}
          </div>

          <div className="family-cta">
            <a href="#pricing" className="btn btn-light">
              See family plans <ArrowIcon />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
