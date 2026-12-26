const SKIN = '#8d5a3b'

// Same kit as the 3D team. Legs and arms are two-segment so the knees and elbows bend.
function Leg({ side }: { side: 'near' | 'far' }) {
  return (
    <g className={`leg ${side}`}>
      <path d="M45 78 L45 100" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
      <g className="shin">
        <path d="M45 100 L45 125" stroke="#0b3d91" strokeWidth="9" strokeLinecap="round" />
        <path d="M43 127 L56 127" stroke="#e0262b" strokeWidth="9" strokeLinecap="round" />
      </g>
      <path d="M45 78 L45 90" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
    </g>
  )
}

function Arm({ side }: { side: 'near' | 'far' }) {
  return (
    <g className={`arm ${side}`}>
      <path d="M45 45 L45 62" stroke="#0b3d91" strokeWidth="10" strokeLinecap="round" />
      <path d="M45 62 L60 70" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
    </g>
  )
}

export function Runner() {
  return (
    <svg viewBox="0 0 90 134" aria-hidden="true">
      <g className="torso">
        <Arm side="far" />
        <Leg side="far" />
        <path d="M45 46 L43 72" stroke="#0b3d91" strokeWidth="24" strokeLinecap="round" />
        <path d="M43 72 L44 80" stroke="#fff" strokeWidth="21" strokeLinecap="round" />
        <circle cx="49" cy="21" r="13" fill={SKIN} />
        <path d="M36 21 a13 13 0 0 1 25 -5 q-10 -3 -15 2 q-4 4 -5 10 z" fill="#17100c" />
        <circle cx="56" cy="20" r="1.8" fill="#17100c" />
        <Leg side="near" />
        <Arm side="near" />
      </g>
    </svg>
  )
}

export function BallIcon() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="48" fill="#fff" stroke="#c9d2cc" strokeWidth="2" />
      <path d="M0-17 16-5 10 14-10 14-16-5z" fill="#111" />
      {[0, 72, 144, 216, 288].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0-17 V-33" stroke="#111" strokeWidth="3" />
          <path d="M0-32 13-41 8-47-8-47-13-41z" fill="#111" />
        </g>
      ))}
    </svg>
  )
}
