const ArrowIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
)

const LayoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" />
    <rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" />
  </svg>
)
const TrendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </svg>
)
const ShieldIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)

const dbPoints = [
  { icon: <LayoutIcon />, title: 'One calm dashboard', desc: 'Records, results and profiles summarised in a single, readable view.' },
  { icon: <TrendIcon />,  title: 'Trends at a glance',  desc: 'See how your markers move over time, with gentle visual cues.' },
  { icon: <ShieldIcon />, title: 'Consent up front',   desc: 'AI and fitness tools stay clearly off until you choose to switch them on.' },
]

const profiles = [
  { initials: 'AM', name: 'Alex Morgan',   role: 'You',     bg: 'db-av-green' },
  { initials: 'JM', name: 'Jordan Morgan', role: 'Partner', bg: 'db-av-teal' },
  { initials: 'RM', name: 'Riley Morgan',  role: 'Child',   bg: 'db-av-amber' },
]

const chartData = [
  { label: 'Haemoglobin', pct: 72, val: '14.2', unit: 'g/dL',   status: 'Normal' },
  { label: 'Vitamin D',   pct: 50, val: '38',   unit: 'ng/mL',  status: 'Watch' },
  { label: 'Cholesterol', pct: 60, val: '4.8',  unit: 'mmol/L', status: 'Normal' },
  { label: 'Iron',        pct: 65, val: '22',   unit: 'µmol/L', status: 'Normal' },
]

export default function Dashboard() {
  return (
    <section id="dashboard" className="dashboard-section">
      <div className="section-rail dashboard-layout">
        {/* Copy */}
        <div>
          <div className="reveal">
            <p className="eyebrow eyebrow-green">A DASHBOARD YOU&apos;LL ACTUALLY USE</p>
            <h2 className="dashboard-heading">
              Everything,<br />at a glance.
            </h2>
            <p className="body-copy">
              Medico&apos;s dashboard brings your records, lab trends and family profiles together on one
              calm screen — clear and easy to read, with the details you need never more than a glance away.
            </p>
          </div>

          <div className="dashboard-points">
            {dbPoints.map((p, i) => (
              <div key={p.title} className="reveal db-point" data-delay={String(i + 1)}>
                <span className="dot">{p.icon}</span>
                <div>
                  <strong>{p.title}</strong>
                  <span>{p.desc}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="reveal db-actions" data-delay="3">
            <a href="#features" className="btn btn-green">
              Explore features <ArrowIcon />
            </a>
          </div>
        </div>

        {/* Dashboard mockup */}
        <div className="reveal" data-delay="2">
          <div className="db-mockup">
            {/* Top bar */}
            <div className="db-topbar">
              <div className="db-topbar-dots">
                <div className="db-topbar-dot" style={{ background: '#ef5350' }} />
                <div className="db-topbar-dot" style={{ background: '#ffa726' }} />
                <div className="db-topbar-dot" style={{ background: '#66bb6a' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)' }}>medico.app</span>
              </div>
              <span className="db-live-badge">LIVE PREVIEW</span>
            </div>

            {/* Nav strip */}
            <div className="db-navstrip">
              <span className="db-navitem active">Dashboard</span>
              <span className="db-navitem">Records</span>
              <span className="db-navitem">Lab Results</span>
              <span className="db-navitem">Family</span>
            </div>

            {/* Body */}
            <div className="db-body">
              {/* Sidebar */}
              <div className="db-sidebar">
                <div className="db-sidebar-label">Profiles</div>
                {profiles.map((p) => (
                  <div key={p.initials} className="db-profile">
                    <div className={`db-av ${p.bg}`}>{p.initials}</div>
                    <div>
                      <span className="db-pname">{p.name}</span>
                      <span className="db-prole">{p.role}</span>
                    </div>
                  </div>
                ))}
                <div className="db-profile">
                  <div className="db-av db-av-sage">SM</div>
                  <div>
                    <span className="db-pname">Sam Morgan</span>
                    <span className="db-prole">Child</span>
                  </div>
                </div>
              </div>

              {/* Main */}
              <div className="db-main">
                <div className="db-section-label">Lab Trends · Alex Morgan</div>
                {chartData.map((c) => (
                  <div key={c.label} className="db-chart-row">
                    <span className="db-chart-label">{c.label}</span>
                    <div className="db-chart-bar-wrap">
                      <div className="db-chart-bar" style={{ width: `${c.pct}%` }} />
                    </div>
                    <span className="db-chart-val">{c.val}</span>
                    <span className={`pill ${c.status === 'Watch' ? 'pill-watch' : 'pill-normal'}`} style={{ fontSize: '0.58rem', padding: '0.1rem 0.4rem' }}>{c.status}</span>
                  </div>
                ))}

                <div className="db-divider" />

                <div className="db-section-label">Family members</div>
                <div className="db-family-row">
                  {[
                    { i: 'AM', c: 'db-av-green', n: 'Alex' },
                    { i: 'JM', c: 'db-av-teal', n: 'Jordan' },
                    { i: 'RM', c: 'db-av-amber', n: 'Riley' },
                    { i: 'SM', c: 'db-av-sage', n: 'Sam' },
                  ].map((m) => (
                    <div key={m.i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem' }}>
                      <div className={`db-fam-av ${m.c}`}>{m.i}</div>
                      <span style={{ fontSize: '0.56rem', color: 'var(--muted)' }}>{m.n}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="db-footer">
              <span className="db-footer-note">⚠ Sample data — not medical advice</span>
              <span className="db-footer-note">Medico prototype · v0.1</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
