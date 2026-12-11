const testimonials = [
  {
    quote: '"I finally have one place for every result. No more folders full of PDFs — just calm, clear cards."',
    name: 'Priya N.',
    plan: 'Individual plan',
    initial: 'P',
    avClass: 'db-av-teal',
  },
  {
    quote: '"Each of our kids has their own blood profile card. It\'s the organisation I didn\'t know I needed."',
    name: 'Marcus & Lila',
    plan: 'Family plan',
    initial: 'M',
    avClass: 't-av-green',
  },
  {
    quote: '"The AI assistant explained my cholesterol trend in plain words. I turned it on, used it, turned it off."',
    name: 'Dana R.',
    plan: 'Complete plan',
    initial: 'D',
    avClass: 't-av-amber',
  },
]

export default function Testimonials() {
  return (
    <section className="testimonials-section">
      <div className="section-rail">
        <div className="reveal">
          <div className="section-topline">
            <div>
              <p className="eyebrow eyebrow-teal">CALM BY DESIGN</p>
              <h2 className="testimonials-heading">
                Loved for being<br />uncomplicated.
              </h2>
            </div>
            <p className="body-copy" style={{ color: 'rgba(255,255,255,0.65)', maxWidth: 320 }}>
              Sample testimonials for a product prototype — the kind of calm, clear experience
              Medico is built around.
            </p>
          </div>
        </div>

        <div className="testimonials-grid">
          {testimonials.map((t, i) => (
            <div key={t.name} className="reveal" data-delay={String(i + 1)}>
              <figure className="testimonial-card">
                <blockquote className="testimonial-quote">{t.quote}</blockquote>
                <figcaption className="testimonial-who">
                  <div className={`t-av ${t.avClass}`}>{t.initial}</div>
                  <div>
                    <span className="t-name">{t.name}</span>
                    <span className="t-plan">{t.plan} · Sample prototype</span>
                  </div>
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
