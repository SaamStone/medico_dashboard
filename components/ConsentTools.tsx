const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
)
const ShieldCheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)
const BotIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 8V4H8" /><rect width="16" height="12" x="4" y="8" rx="2" />
    <path d="M2 14h2" /><path d="M20 14h2" /><path d="M15 13v2" /><path d="M9 13v2" />
  </svg>
)
const WatchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="6" /><polyline points="12 10 12 12 13 13" />
    <path d="m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05" />
    <path d="m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05" />
  </svg>
)

const cards = [
  {
    icon: <BotIcon />,
    label: 'AI HEALTH ASSISTANT',
    title: 'Ask. Understand. Decide.',
    desc: 'Ask questions about your records, get plain-language summaries, and understand what your results mean. The assistant only turns on when you give consent — and you can switch it off anytime.',
    points: ['Plain-language summaries of your records', 'Answers to questions about your results', 'Always optional, always reversible'],
  },
  {
    icon: <WatchIcon />,
    label: 'FITNESS APP CONNECTIONS',
    title: 'Bring your everyday in',
    desc: 'Connect the apps you already use to sync steps, sleep and activity alongside your health records. Nothing connects without your permission, and you choose what to share.',
    points: ['Sync steps, sleep and activity', 'See lifestyle next to lab results', 'You approve every connection'],
  },
]

export default function ConsentTools() {
  return (
    <section className="consent-section">
      <div className="section-rail">
        <div className="reveal">
          <div className="section-topline">
            <div>
              <p className="eyebrow eyebrow-green">YOUR CONSENT, ALWAYS</p>
              <h2 style={{ marginTop: '0.5rem' }}>
                Powerful tools,<br />on your terms.
              </h2>
            </div>
            <p className="body-copy" style={{ maxWidth: 320 }}>
              The AI health assistant and fitness app connections stay off until you choose to turn them
              on — and you can switch them off anytime.
            </p>
          </div>
        </div>

        <div className="consent-grid">
          {cards.map((c, i) => (
            <div key={c.label} className="reveal" data-delay={String(i + 1)}>
              <article className="consent-card">
                <div className="consent-icon">{c.icon}</div>
                <p className="eyebrow">{c.label}</p>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
                <ul className="consent-points">
                  {c.points.map((pt) => (
                    <li key={pt}><CheckIcon /> {pt}</li>
                  ))}
                </ul>
                <span className="consent-badge">
                  <ShieldCheckIcon />
                  Requires your consent to enable
                </span>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
