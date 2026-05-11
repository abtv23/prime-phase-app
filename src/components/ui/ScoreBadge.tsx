interface ScoreBadgeProps {
  score: number
  label: string
  size?: 'sm' | 'lg'
}

export default function ScoreBadge({ score, label, size = 'sm' }: ScoreBadgeProps) {
  const dim = size === 'lg' ? 96 : 64
  const r = size === 'lg' ? 40 : 26
  const circumference = 2 * Math.PI * r
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="score-badge">
      <div className="score-badge__circle" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={dim/2} cy={dim/2} r={r} fill="none" stroke="#E8E4DC" strokeWidth="2" />
          <circle
            cx={dim/2} cy={dim/2} r={r} fill="none"
            stroke="#1A1A1A" strokeWidth="2"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="score-badge__value" style={{ fontSize: size === 'lg' ? 24 : 15 }}>
          {score}
        </div>
      </div>
      <span className="score-badge__label">{label}</span>
    </div>
  )
}
