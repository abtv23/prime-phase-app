import { Link } from 'react-router-dom'

export default function CTABanner() {
  return (
    <section className="cta-section">
      <div className="glass cta-inner" style={{
        background: `radial-gradient(80% 100% at 100% 0%, oklch(0.82 0.12 295 / 0.22), transparent 60%),
          radial-gradient(80% 100% at 0% 100%, oklch(0.84 0.08 250 / 0.16), transparent 60%),
          var(--glass)`,
      }}>
        <span className="eyebrow"><span className="dot" />27 СЕКУНДИ ДО РЕЗУЛТАТА</span>
        <h2 className="serif">
          Качи снимка.<br /><em>Виж себе си</em> различно.
        </h2>
        <div className="cta-actions">
          <Link to="/auth?mode=register">
            <button className="btn btn--primary">Започни — безплатно</button>
          </Link>
          <Link to="/#pricing">
            <button className="btn btn--ghost">Сравни плановете</button>
          </Link>
        </div>
        <div className="cta-note">
          БЕЗ КАРТА · БЕЗ ИМЕЙЛ · СНИМКАТА НЕ СЕ СЪХРАНЯВА
        </div>
      </div>
    </section>
  )
}
