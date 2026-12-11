const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
)
const ArrowIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
)

interface Plan {
  name: string
  people: string
  price: string
  period: string
  tagline: string
  features: string[]
  cta: string
  ctaHref: string
  featured?: boolean
}

const plans: Plan[] = [
  {
    name: 'Individual',
    people: '1 person',
    price: 'Free',
    period: '',
    tagline: 'For one person keeping their own health story.',
    features: [
      'Medical records & history',
      'Lab results timeline',
      'One blood profile card',
      'Secure, encrypted storage',
      'Export your data anytime',
    ],
    cta: 'Create your account',
    ctaHref: '#signup',
  },
  {
    name: 'Family',
    people: 'Up to 6 people',
    price: '$12',
    period: '/month',
    tagline: 'For households who share the care.',
    features: [
      'Everything in Individual',
      'A separate profile for each person',
      'A blood profile card per person',
      'Shared family health timeline',
      'Reminders for each member',
    ],
    cta: 'Start with Family',
    ctaHref: '#signup',
    featured: true,
  },
  {
    name: 'Complete',
    people: 'Up to 6 people',
    price: '$24',
    period: '/month',
    tagline: 'For those who want every tool.',
    features: [
      'Everything in Family',
      'AI health assistant (with consent)',
      'Fitness app connections (with consent)',
      'Priority support',
      'Advanced trends & insights',
    ],
    cta: 'Go Complete',
    ctaHref: '#signup',
  },
]

export default function Pricing() {
  return (
    <section id="pricing" className="pricing-section">
      <div className="section-rail">
        <div className="reveal">
          <div className="section-topline">
            <div>
              <p className="eyebrow eyebrow-green">TRANSPARENT PRICING</p>
              <h2 style={{ marginTop: '0.5rem' }}>
                Simple plans,<br />clear choices.
              </h2>
            </div>
            <p className="body-copy" style={{ maxWidth: 320 }}>
              Family profiles need a plan that supports multiple people. AI and fitness features are
              included in Complete — and always need your consent.
            </p>
          </div>
        </div>

        <div className="pricing-grid">
          {plans.map((plan, i) => (
            <div key={plan.name} className="reveal" data-delay={String(i + 1)}>
              <article className={`plan-card${plan.featured ? ' featured' : ''}`}>
                {plan.featured && <span className="popular-badge">Most popular</span>}
                <p className="plan-name">{plan.name}</p>
                <p className="plan-people">{plan.people}</p>
                <p className="plan-price">
                  {plan.price}
                  {plan.period && <span className="period">{plan.period}</span>}
                </p>
                <p className="plan-tagline">{plan.tagline}</p>
                <ul className="plan-features">
                  {plan.features.map((f) => (
                    <li key={f}><CheckIcon /> {f}</li>
                  ))}
                </ul>
                <div className="plan-cta">
                  <a
                    href={plan.ctaHref}
                    className={`btn ${plan.featured ? 'btn-green' : 'btn-outline'}`}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    {plan.cta} <ArrowIcon />
                  </a>
                </div>
              </article>
            </div>
          ))}
        </div>

        <p className="pricing-note">
          Sample pricing for a product prototype — no payment is taken. All plans include secure, encrypted storage.
        </p>
      </div>
    </section>
  )
}
