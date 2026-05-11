import { useLang } from '../../i18n/useLang'

export default function LangToggle({ white = false }: { white?: boolean }) {
  const { lang, toggle } = useLang()
  return (
    <button
      onClick={toggle}
      className={`lang-toggle${white ? ' lang-toggle--white' : ''}`}
      title={lang === 'bg' ? 'Switch to English' : 'Смени на Български'}
    >
      <span className={lang === 'bg' ? 'lang-toggle__active' : ''}>BG</span>
      <span className="lang-toggle__sep">|</span>
      <span className={lang === 'en' ? 'lang-toggle__active' : ''}>EN</span>
    </button>
  )
}
