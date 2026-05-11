import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

const BANDS = [
  { color: '#1A1A1A', opacity: 0.06, offset: 0 },
  { color: '#1A1A1A', opacity: 0.04, offset: 30 },
  { color: '#1A1A1A', opacity: 0.03, offset: 60 },
]

function generatePath(width: number, height: number, offset: number, t: number) {
  const mid = height / 2 + offset
  const amp = 28
  const freq = 0.004
  let d = `M 0 ${mid}`
  for (let x = 0; x <= width; x += 4) {
    const y = mid + Math.sin(x * freq + t) * amp + Math.sin(x * freq * 2.3 + t * 1.4) * amp * 0.4
    d += ` L ${x} ${y}`
  }
  d += ` L ${width} ${height + 100} L 0 ${height + 100} Z`
  return d
}

export default function WavyBands() {
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRefs = useRef<SVGPathElement[]>([])
  const timeRef = useRef(0)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const W = svg.clientWidth || 1200
    const H = svg.clientHeight || 400

    const animate = () => {
      timeRef.current += 0.008
      pathRefs.current.forEach((path, i) => {
        if (path) {
          path.setAttribute('d', generatePath(W, H, BANDS[i].offset, timeRef.current))
        }
      })
      rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)

    gsap.fromTo(
      pathRefs.current,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 1.8, stagger: 0.2, ease: 'power2.out', delay: 0.5 }
    )

    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return (
    <svg
      ref={svgRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      preserveAspectRatio="none"
    >
      {BANDS.map((band, i) => (
        <path
          key={i}
          ref={el => { if (el) pathRefs.current[i] = el }}
          fill={band.color}
          opacity={0}
          style={{ opacity: band.opacity }}
        />
      ))}
    </svg>
  )
}
