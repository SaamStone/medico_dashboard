const ArrowIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
)

export default function FinalCTA() {
  return (
    <section className="cta-section">
      <div className="section-rail">
        <div className="cta-inner reveal">
          <p className="eyebrow cta-eyebrow">START YOUR HEALTH STORY</p>
          <h2 className="cta-heading">
            Bring your health<br />into one calm place.
          </h2>
          <p className="cta-desc">
            Create a free account and start organising your records, results and profiles.
            This is a product prototype — sample information only, and never medical advice.
          </p>
          <div className="cta-actions">
            <a href="#signup" className="btn btn-light">
              Create your account <ArrowIcon />
            </a>
            <a href="#login" className="btn btn-outline-white">
              Sign in
            </a>
          </div>
          <p className="cta-note">
            Product prototype · Sample data only · Not medical advice
          </p>
        </div>
      </div>
    </section>
  )
}
