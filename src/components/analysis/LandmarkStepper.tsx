import { LANDMARKS, GROUP_COLOR, GROUP_LABEL } from '../../utils/scoring'
import { Check } from 'lucide-react'

interface Props {
  activeIndex: number
  placed: Set<string>
  onJumpTo: (index: number) => void
}

export default function LandmarkStepper({ activeIndex, placed, onJumpTo }: Props) {
  let lastGroup = ''

  return (
    <>
      {LANDMARKS.map((lm, i) => {
        const isDone      = placed.has(lm.id)
        const isActive    = i === activeIndex
        const newGroup    = lm.group !== lastGroup
        if (newGroup) lastGroup = lm.group

        return (
          <div key={lm.id}>
            {newGroup && (
              <div style={{
                padding: '8px 12px 3px',
                fontSize: 9,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: GROUP_COLOR[lm.group],
                fontWeight: 600,
                borderTop: i > 0 ? '1px solid var(--stone)' : undefined,
              }}>
                {GROUP_LABEL[lm.group]}
              </div>
            )}
            <button
              onClick={() => onJumpTo(i)}
              className={`landmark-item${isActive ? ' landmark-item--active' : isDone ? ' landmark-item--done' : ''}`}
            >
              <div
                className="landmark-item__badge"
                style={isActive ? {} : isDone
                  ? { borderColor: GROUP_COLOR[lm.group], background: GROUP_COLOR[lm.group] }
                  : { borderColor: GROUP_COLOR[lm.group] + '55', color: GROUP_COLOR[lm.group] }
                }
              >
                {isDone && !isActive ? <Check size={10} /> : i + 1}
              </div>
              <span className="landmark-item__label">{lm.label}</span>
            </button>
          </div>
        )
      })}
    </>
  )
}
