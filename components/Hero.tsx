const ArrowIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
)

const SparkleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    <path d="M20 3v4" /><path d="M22 5h-4" /><path d="M4 17v2" /><path d="M5 18H3" />
  </svg>
)

const ShieldIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
)

export default function Hero() {
  return (
    <section className="hero" aria-label="Welcome to Medico">
      {/* Background */}
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-blob hero-blob-1" />
        <div className="hero-blob hero-blob-2" />
        <div className="hero-blob hero-blob-3" />
      </div>

      <div className="hero-content-wrap">
        {/* Copy */}
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <SparkleIcon />
            A product prototype
          </span>

          <h1 className="hero-title">
            Your health story,<br />
            <em>all in one place.</em>
          </h1>

          <p className="hero-desc">
            Medico brings your medical records, lab results, blood profiles and family health details
            together in one calm, trustworthy space — easy to use, and always yours.
          </p>

          <div className="hero-actions">
            <a href="#signup" className="btn btn-light">
              Create your account <ArrowIcon />
            </a>
            <a href="#features" className="text-link" style={{ color: 'var(--charcoal)' }}>
              Explore features <ArrowIcon />
            </a>
          </div>

          <div className="hero-trust">
            <span className="hero-trust-item">
              <SparkleIcon />
              Product prototype
            </span>
            <span className="hero-trust-item">
              <ShieldIcon />
              Sample information only
            </span>
            <span className="hero-trust-item">
              <LockIcon />
              Not medical advice
            </span>
          </div>
        </div>

        {/* Product preview card */}
        <div className="hero-visual">
          <div className="hero-card-preview reveal" data-delay="2">
            <span className="preview-label">Sample Data — Not Medical Advice</span>

            <div className="preview-profile">
              <div className="preview-av">AM</div>
              <div>
                <div className="preview-name">Alex Morgan</div>
                <div className="preview-role">Blood profile · Updated 3 days ago</div>
              </div>
              {/* Mini trend sparkline */}
              <svg className="preview-sparkline" viewBox="0 0 60 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <polyline points="2,18 12,14 22,16 32,10 42,12 52,8 60,10" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="60" cy="10" r="3" fill="var(--green)" />
              </svg>
            </div>

            <div className="preview-markers">
              <div className="preview-marker">
                <span className="preview-marker-label">Haemoglobin</span>
                <div className="preview-marker-right">
                  <span className="preview-val">14.2 <span style={{ fontSize: '0.68rem', color: 'var(--muted)', fontWeight: 400 }}>g/dL</span></span>
                  <span className="pill pill-normal">Normal</span>
                </div>
              </div>
              <div className="preview-marker">
                <span className="preview-marker-label">Vitamin D</span>
                <div className="preview-marker-right">
                  <span className="preview-val">38 <span style={{ fontSize: '0.68rem', color: 'var(--muted)', fontWeight: 400 }}>ng/mL</span></span>
                  <span className="pill pill-watch">Watch</span>
                </div>
              </div>
              <div className="preview-marker">
                <span className="preview-marker-label">Cholesterol</span>
                <div className="preview-marker-right">
                  <span className="preview-val">4.8 <span style={{ fontSize: '0.68rem', color: 'var(--muted)', fontWeight: 400 }}>mmol/L</span></span>
                  <span className="pill pill-normal">Normal</span>
                </div>
              </div>
              <div className="preview-marker">
                <span className="preview-marker-label">Iron</span>
                <div className="preview-marker-right">
                  <span className="preview-val">22 <span style={{ fontSize: '0.68rem', color: 'var(--muted)', fontWeight: 400 }}>µmol/L</span></span>
                  <span className="pill pill-normal">Normal</span>
                </div>
              </div>
            </div>

            {/* Mini family row */}
            <div className="preview-family-row">
              <span className="preview-family-label">Also in this household</span>
              <div className="preview-family-avs">
                <div className="preview-fam-av" style={{ background: 'var(--teal)' }}>JM</div>
                <div className="preview-fam-av" style={{ background: 'var(--amber)' }}>RM</div>
                <div className="preview-fam-av" style={{ background: 'var(--sage)' }}>SM</div>
              </div>
            </div>
          </div>

          {/* Floating accent card */}
          <div className="hero-accent-card">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg>
            <span>Your data, always yours</span>
          </div>
        </div>
      </div>
    </section>
  )
}
