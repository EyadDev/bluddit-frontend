import '../styles/auth.css'

export default function AuthCard({ headingId, title, subtitle, footer, children }) {
  return (
    <main className="page-shell">
      <div className="auth-stage">
        <section className="auth-card" aria-labelledby={headingId}>
          <header className="auth-card__header">
            <h1 id={headingId}>{title}</h1>
            <p>{subtitle}</p>
          </header>

          {children}

          {footer && <p className="auth-card__footer">{footer}</p>}
        </section>
      </div>
    </main>
  )
}