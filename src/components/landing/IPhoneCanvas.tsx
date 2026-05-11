import { useRef, useEffect, useState, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Environment, ContactShadows, Html } from '@react-three/drei'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as THREE from 'three'

gsap.registerPlugin(ScrollTrigger)
useGLTF.preload('/iphone.glb')

const state = { rotY: 0 }

function ScreenUI() {
  return (
    <div style={{
      width: 200, height: 430,
      background: '#0a0a0a',
      borderRadius: 36,
      overflow: 'hidden',
      fontFamily: 'Inter, sans-serif',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 16px 16px',
      boxSizing: 'border-box',
      gap: 10,
    }}>
      <div style={{ fontSize: 9, letterSpacing: '0.15em', color: '#888', textAlign: 'center' }}>VISAGE AI</div>

      {/* Face SVG */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <svg viewBox="0 0 80 90" width="72" height="80" fill="none">
          <ellipse cx="40" cy="38" rx="22" ry="27" fill="#222" />
          <line x1="18" y1="32" x2="62" y2="32" stroke="#444" strokeWidth="0.5" strokeDasharray="2 2" />
          <line x1="18" y1="44" x2="62" y2="44" stroke="#444" strokeWidth="0.5" strokeDasharray="2 2" />
          {[[27,32],[53,32],[40,50],[32,57],[48,57]].map(([cx,cy],i) => (
            <circle key={i} cx={cx} cy={cy} r="2.5" fill="#fff" />
          ))}
        </svg>
      </div>

      {/* Scores */}
      <div style={{ display: 'flex', justifyContent: 'space-around' }}>
        {[['92','Sym'],['88','Ratio'],['95','Eyes']].map(([v,l]) => (
          <div key={l} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{v}</div>
            <div style={{ fontSize: 7, color: '#666', letterSpacing: '0.1em' }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Overall */}
      <div style={{
        margin: '4px 0', padding: '10px',
        background: '#fff', borderRadius: 12,
        textAlign: 'center', color: '#0a0a0a',
      }}>
        <div style={{ fontSize: 8, letterSpacing: '0.12em', color: '#666' }}>OVERALL SCORE</div>
        <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1 }}>91.7</div>
      </div>

      {/* Bar */}
      <div style={{ fontSize: 7, color: '#555', display: 'flex', flexDirection: 'column', gap: 5 }}>
        {[['Symmetry', 92],['Golden Ratio', 88],['Jaw', 79]].map(([l, v]) => (
          <div key={l as string}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
              <span>{l}</span><span style={{ color: '#aaa' }}>{v}</span>
            </div>
            <div style={{ height: 2, background: '#222', borderRadius: 1 }}>
              <div style={{ height: '100%', width: `${v}%`, background: '#fff', borderRadius: 1 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function IPhoneModel() {
  const { scene } = useGLTF('/iphone.glb')
  const groupRef = useRef<THREE.Group>(null)
  const model = useRef(scene.clone(true))
  const [htmlPos, setHtmlPos] = useState<[number, number, number]>([0, 0.3, 0.1])
  const [modelScale, setModelScale] = useState(1)

  useEffect(() => {
    const obj = model.current

    // Fix transparent / invisible materials
    obj.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh) return
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      mats.forEach((m: THREE.Material) => {
        m.transparent = false
        m.opacity = 1
        m.depthWrite = true
        m.needsUpdate = true
      })
    })

    // Auto-scale so phone is ~2 units tall
    const box = new THREE.Box3().setFromObject(obj)
    const size = box.getSize(new THREE.Vector3())
    const maxH = Math.max(size.y, 0.001)
    const s = 2 / maxH
    setModelScale(s)

    // Screen sits roughly 20% above center, and at front face depth
    const center = box.getCenter(new THREE.Vector3())
    const frontZ = box.max.z
    setHtmlPos([
      -center.x * s,
      (center.y + size.y * 0.18) * s,
      frontZ * s + 0.01,
    ])
  }, [])

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.rotY + clock.getElapsedTime() * 0.4
    }
  })

  return (
    <group ref={groupRef} position={[0, -0.3, 0]} scale={modelScale}>
      <primitive object={model.current} />
      <Html
        transform
        position={htmlPos}
        distanceFactor={2.4}
      >
        <ScreenUI />
      </Html>
    </group>
  )
}

interface Props {
  zoneRef: React.RefObject<HTMLDivElement | null>
  wrapperRef: React.RefObject<HTMLDivElement | null>
}

export default function IPhoneCanvas({ zoneRef, wrapperRef }: Props) {
  useEffect(() => {
    const zone = zoneRef.current
    const wrapper = wrapperRef.current
    if (!zone || !wrapper) return

    gsap.set(wrapper, { y: 0, opacity: 1 })

    const st = ScrollTrigger.create({
      trigger: zone,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.5,
      onUpdate(self) {
        const p = self.progress
        gsap.set(wrapper, {
          y: p * (window.innerHeight * 0.45),
          opacity: p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1,
        })
        state.rotY = p * Math.PI * 2
      },
    })

    const t = setTimeout(() => ScrollTrigger.refresh(), 300)
    return () => { st.kill(); clearTimeout(t) }
  }, [zoneRef, wrapperRef])

  return (
    <Canvas
      frameloop="always"
      camera={{ position: [0, 0, 3.8], fov: 44 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent', width: '100%', height: '100%' }}
    >
      <ambientLight intensity={1.4} />
      <directionalLight position={[4, 6, 4]} intensity={2.2} castShadow />
      <directionalLight position={[-4, 2, -2]} intensity={0.7} />
      <Suspense fallback={null}>
        <IPhoneModel />
        <Environment preset="city" />
        <ContactShadows position={[0, -1.8, 0]} opacity={0.18} scale={6} blur={2.5} far={3} />
      </Suspense>
    </Canvas>
  )
}
