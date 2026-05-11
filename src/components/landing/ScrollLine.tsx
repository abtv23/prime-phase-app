import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function ScrollLine({ containerRef }: { containerRef: React.RefObject<HTMLDivElement> }) {
  const pathRef = useRef<SVGPathElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const path = pathRef.current
    const svg = svgRef.current
    if (!container || !path || !svg) return

    const update = () => {
      const W = container.offsetWidth
      const H = container.offsetHeight

      svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
      svg.setAttribute('width', String(W))
      svg.setAttribute('height', String(H))

      // S-крива от ляво на дясно, преминава през секциите
      const d = [
        `M 0 ${H * 0.18}`,
        `C ${W * 0.6} ${H * 0.12}, ${W * 0.4} ${H * 0.38}, ${W} ${H * 0.35}`,
        `C ${W * 1.05} ${H * 0.35}, ${W * 0.4} ${H * 0.55}, ${W * 0.1} ${H * 0.58}`,
        `C -${W * 0.05} ${H * 0.6}, ${W * 0.5} ${H * 0.78}, ${W} ${H * 0.75}`,
      ].join(' ')

      path.setAttribute('d', d)

      const len = path.getTotalLength()
      path.style.strokeDasharray = String(len)
      path.style.strokeDashoffset = String(len)

      ScrollTrigger.getAll().forEach(st => st.kill())

      ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 2,
        onUpdate(self) {
          path.style.strokeDashoffset = String(len * (1 - self.progress))
        },
      })
    }

    update()
    const ro = new ResizeObserver(update)
    ro.observe(container)
    return () => { ro.disconnect(); ScrollTrigger.getAll().forEach(st => st.kill()) }
  }, [containerRef])

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'visible',
      }}
    >
      <path
        ref={pathRef}
        fill="none"
        stroke="#1A1A1A"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.18"
      />
    </svg>
  )
}
