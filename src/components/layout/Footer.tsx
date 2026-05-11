import { Link } from 'react-router-dom'

const cols = [
  ['Продукт',  ['Анализ', 'Glow-up Plan', 'Ергенът Match', 'Wrapped 2026']],
  ['Компания', ['За нас', 'Press kit', 'Кариери', 'Manifesto']],
  ['Помощ',    ['FAQ', 'Контакт', 'Privacy', 'Terms']],
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__grid">
          <div>
            <div className="footer__logo wordmark">AURA<span className="reg">®</span></div>
            <p className="footer__tagline">
              AI огледало за твоето лице. Направено в София с точност и уважение към данните ти.
            </p>
          </div>
          {cols.map(([heading, items]) => (
            <div key={heading as string}>
              <h4 className="footer__col-title">{heading}</h4>
              <ul className="footer__links">
                {(items as string[]).map(item => (
                  <li key={item}><Link to="#">{item}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer__bottom">
          <span>© AURA LABS, 2026 · ЕИК 207842611</span>
          <span>v3.2.4 · MODEL: aura-vision-l · last update 2 days ago</span>
        </div>
      </div>
    </footer>
  )
}
