const EcgIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
  </svg>
)

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="section-rail">
        <div className="footer-top">
          {/* Brand */}
          <div className="footer-brand">
            <a href="#" className="brand" aria-label="Medico home" style={{ display: 'inline-flex', textDecoration: 'none', marginBottom: '0.75rem' }}>
              <span className="brand-mark">
                <EcgIcon />
              </span>
              <span style={{ marginLeft: '0.6rem' }}>
                <span className="brand-name">Medico</span>
                <span className="brand-sub">YOUR HEALTH, ORGANISED</span>
              </span>
            </a>
            <p>
              A calm, trustworthy place to keep your medical records, lab results, blood profiles
              and family health details — together.
            </p>
          </div>

          {/* Explore */}
          <div className="footer-col">
            <h3>Explore</h3>
            <a href="#features">Features</a>
            <a href="#dashboard">Dashboard</a>
            <a href="#profiles">Blood profiles</a>
            <a href="#family">Family health</a>
            <a href="#pricing">Pricing</a>
          </div>

          {/* Account */}
          <div className="footer-col">
            <h3>Account</h3>
            <a href="#login">Sign in</a>
            <a href="#signup">Create account</a>
            <a href="#faq">Questions</a>
          </div>

          {/* Legal */}
          <div className="footer-col">
            <h3>Legal</h3>
            <a href="#privacy">Privacy policy</a>
            <a href="#terms">Terms &amp; disclaimer</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Medico. A product prototype — sample information only, not medical advice.</span>
          <span>Made for calmer health.</span>
        </div>
      </div>
    </footer>
  )
}
