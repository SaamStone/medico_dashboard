const steps = [
  {
    num: '01',
    title: 'Add your records',
    desc: 'Upload or type in your medical records, prescriptions and visit notes. Medico keeps them tidy and searchable.',
  },
  {
    num: '02',
    title: 'Track your results',
    desc: 'Log lab results and blood markers over time. Watch trends emerge on a clear, calm timeline.',
  },
  {
    num: '03',
    title: 'Bring in your family',
    desc: 'Add a profile for each person on a Family or Complete plan — everyone stays separate and organised.',
  },
  {
    num: '04',
    title: 'Turn on what you want',
    desc: 'Enable the AI assistant or fitness connections only when you consent. Switch them off anytime.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="how-section">
      <div className="how-bg" aria-hidden="true" />
      <div className="section-rail how-content">
        <div className="how-intro reveal">
          <p className="eyebrow eyebrow-teal">HOW MEDICO WORKS</p>
          <h2 className="how-heading">
            Your health story,<br />in four calm steps.
          </h2>
          <p className="how-desc">
            From your first record to a full family picture, Medico grows with you — gently, and always on your terms.
          </p>
        </div>

        <div className="how-grid">
          {steps.map((s, i) => (
            <div key={s.num} className="reveal" data-delay={String(i + 1)}>
              <div className="how-step">
                <span className="how-num">{s.num}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
