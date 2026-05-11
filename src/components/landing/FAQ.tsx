import { useState } from 'react'

const faqs = [
  {
    q: 'Колко точен е анализът?',
    a: 'Алгоритъмът постига 98% точност при симетрия и пропорции, когато ключовите точки са поставени правилно. Оценката се основава на рецензирана естетична математика — не на субективно мнение.'
  },
  {
    q: 'Снимката ми съхранява ли се?',
    a: 'Не. Снимките се обработват само в паметта и се изтриват веднага след анализа. Никога не съхраняваме изображенията ти и не ги използваме за тренировка на модели. Поверителността ти е абсолютна.'
  },
  {
    q: 'Какъв резултат е "добър"?',
    a: 'Резултати над 80 са отлични. Средното глобално е около 65–70. Много малко хора получават над 90 и в трите измерения — по математически дизайн, тъй като перфектните пропорции са изключително редки.'
  },
  {
    q: 'Мога ли да подобря резултата си?',
    a: 'Анализът е моментна снимка на текущите ти пропорции. Той може да информира решения за естетични процедури, грим, прически или ъгли на снимане, подчертаващи най-силните ти черти.'
  },
  {
    q: 'Различен ли е резултатът за различни етноси?',
    a: 'Оценката се основава на универсални математически пропорции, не на етнически стандарти за красота. Златното сечение и двустранната симетрия са геометрични принципи без cultural bias.'
  },
  {
    q: 'Какво е Ергенят match?',
    a: 'Сравняваме 64 лицеви точки на твоето лице с участничките от всички 6 сезона на Ергенят и намираме твоя максимален съвпад. Резултатът е анонимен — само ти виждаш резултата.'
  },
]

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="faq-item" style={{ borderBottom: '1px solid var(--line)' }}>
      <button className="faq-item__btn" onClick={() => setOpen(!open)}>
        <span style={{ fontSize: 16, color: 'var(--ink)' }}>{q}</span>
        <span className="faq-item__icon" style={{
          width: 28, height: 28, borderRadius: '50%',
          border: '1px solid var(--line-2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, color: 'var(--ink-3)', transition: 'transform .3s',
          transform: open ? 'rotate(45deg)' : 'rotate(0deg)',
        }}>+</span>
      </button>
      {open && (
        <p className="faq-item__answer" style={{
          fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.65,
          paddingBottom: 20, marginTop: 0,
        }}>{a}</p>
      )}
    </div>
  )
}

export default function FAQ() {
  return (
    <section id="faq" style={{ padding: '80px 80px' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span className="eyebrow"><span className="dot" />FAQ</span>
          <h2 className="serif" style={{ fontSize: 56, lineHeight: 1, margin: '20px 0 0' }}>
            Честите <em>въпроси</em>
          </h2>
        </div>
        <div>
          {faqs.map(item => <FAQItem key={item.q} {...item} />)}
        </div>
      </div>
    </section>
  )
}
