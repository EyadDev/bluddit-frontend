import usePointerGlow from '../hooks/usePointerGlow'
import '../styles/auth.css'

export default function AuthCard({ headingId, title, subtitle, footer, children }) {
  const { surfaceRef, glowRef, handlePointerMove, handlePointerLeave } = usePointerGlow()

  return (
    <main className="page-shell">
      <div
        ref={surfaceRef}
        className="auth-stage"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div ref={glowRef} className="auth-stage__glow" aria-hidden="true" />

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