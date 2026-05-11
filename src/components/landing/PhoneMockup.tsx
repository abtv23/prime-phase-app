import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function PhoneMockup() {
  const phoneRef = useRef<HTMLDivElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!phoneRef.current) return
    gsap.fromTo(phoneRef.current,
      { y: 80, opacity: 0, rotateX: 12 },
      { y: 0, opacity: 1, rotateX: 0, duration: 1.4, ease: 'power3.out', delay: 0.6 }
    )
    gsap.to(phoneRef.current, {
      y: -12, duration: 3.5, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2,
    })
    if (screenRef.current) {
      gsap.fromTo(
        screenRef.current.querySelectorAll('.screen-el'),
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.15, delay: 1.4, ease: 'power2.out' }
      )
    }
  }, [])

  return (
    <div className="phone-wrap" ref={phoneRef} style={{ opacity: 0 }}>
      <div className="phone-shell">
        <div className="phone-notch" />
        <div className="phone-screen" ref={screenRef}>
          <div className="phone-screen__bar screen-el">Analysis</div>

          <div className="phone-screen__face-area screen-el">
            <svg viewBox="0 0 80 90" width="80" height="90" fill="none">
              <ellipse cx="40" cy="38" rx="22" ry="27" fill="#D4CFC5" />
              <ellipse cx="40" cy="80" rx="30" ry="16" fill="#E8E4DC" />
              <line x1="18" y1="32" x2="62" y2="32" stroke="#1A1A1A" strokeWidth="0.5" strokeOpacity="0.4" strokeDasharray="2 2" />
              <line x1="18" y1="44" x2="62" y2="44" stroke="#1A1A1A" strokeWidth="0.5" strokeOpacity="0.4" strokeDasharray="2 2" />
              <circle cx="27" cy="32" r="2.5" fill="#1A1A1A" />
              <circle cx="53" cy="32" r="2.5" fill="#1A1A1A" />
              <circle cx="40" cy="50" r="2.5" fill="#1A1A1A" />
              <circle cx="32" cy="57" r="2" fill="#1A1A1A" />
              <circle cx="48" cy="57" r="2" fill="#1A1A1A" />
            </svg>
            <span className="phone-screen__face-tag">5 points set</span>
          </div>

          <div className="phone-scores screen-el">
            {[['92','Symmetry'],['88','Harmony'],['95','Ratio']].map(([val, lbl]) => (
              <div key={lbl} className="phone-score-item">
                <div className="phone-score-item__val">{val}</div>
                <div className="phone-score-item__lbl">{lbl}</div>
              </div>
            ))}
          </div>

          <div className="phone-overall screen-el">
            <div className="phone-overall__lbl">Overall Score</div>
            <div className="phone-overall__val">91.7</div>
          </div>
        </div>
      </div>
      <div className="phone-reflection" />
    </div>
  )
}
