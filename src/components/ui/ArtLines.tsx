interface Props {
  dark?: boolean
  curvy?: boolean
}

export default function ArtLines({ dark = false, curvy = false }: Props) {
  const stroke = dark ? 'rgba(255,255,255,0.10)' : 'rgba(26,26,26,0.055)'

  return (
    <svg
      aria-hidden="true"
      style={{
        position: 'absolute', inset: 0,
        width: '100%', height: '100%',
        pointerEvents: 'none',
        zIndex: -1,
        overflow: 'hidden',
      }}
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1200 800"
    >
      {curvy ? (
        <>
          <path d="M-200 100 C100 -80, 600 500, 800 50 S1100 600, 1400 200" fill="none" stroke={stroke} strokeWidth="1.8" className="art-line art-line--1" />
          <path d="M-200 700 C50 400, 400 900, 700 400 S1000 750, 1400 500" fill="none" stroke={stroke} strokeWidth="1.8" className="art-line art-line--2" />
          <path d="M100 -100 C-100 200, 400 100, 300 500 S500 700, 250 900" fill="none" stroke={stroke} strokeWidth="1.2" className="art-line art-line--3" />
          <path d="M1100 -100 C1400 200, 800 300, 1000 600 S900 750, 1100 900" fill="none" stroke={stroke} strokeWidth="1.2" className="art-line art-line--4" />
          <path d="M-200 400 C200 100, 500 700, 800 350 S1100 500, 1400 300" fill="none" stroke={stroke} strokeWidth="0.9" className="art-line art-line--5" />
        </>
      ) : (
        <>
          <path d="M-100 200 C300 100, 600 350, 1300 180" fill="none" stroke={stroke} strokeWidth="1.5" className="art-line art-line--1" />
          <path d="M-100 600 C400 480, 700 650, 1300 500" fill="none" stroke={stroke} strokeWidth="1.5" className="art-line art-line--2" />
          <path d="M200 -50 C300 250, 200 550, 350 850" fill="none" stroke={stroke} strokeWidth="1" className="art-line art-line--3" />
          <path d="M900 -50 C750 200, 900 500, 800 850" fill="none" stroke={stroke} strokeWidth="1" className="art-line art-line--4" />
          <path d="M-100 400 C500 320, 700 480, 1300 350" fill="none" stroke={stroke} strokeWidth="0.8" className="art-line art-line--5" />
        </>
      )}
    </svg>
  )
}
