interface GaugeProps {
  score: number // 0-100
  size?: number
  strokeWidth?: number
}

/** Radial gauge for the Financial Health Score. Colors are theme-driven via CSS vars. */
export function Gauge({ score, size = 140, strokeWidth = 14 }: GaugeProps) {
  const clamped = Math.max(0, Math.min(100, score))
  const radius = (size - strokeWidth) / 2
  const circumference = Math.PI * radius // half circle
  const offset = circumference * (1 - clamped / 100)
  const color = clamped >= 85 ? 'var(--color-success)' : clamped >= 70 ? 'var(--color-primary)' : clamped >= 50 ? 'var(--color-warning)' : 'var(--color-danger)'

  return (
    <svg width={size} height={size / 2 + strokeWidth / 2} viewBox={`0 0 ${size} ${size / 2 + strokeWidth / 2}`}>
      <path
        d={describeArc(size / 2, size / 2, radius, 180, 0)}
        fill="none"
        stroke="var(--color-bg-alt)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d={describeArc(size / 2, size / 2, radius, 180, 0)}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.3s ease' }}
      />
      <text x={size / 2} y={size / 2 - 2} textAnchor="middle" className="fill-text" fontSize={size * 0.24} fontWeight={700}>
        {Math.round(clamped)}
      </text>
    </svg>
  )
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = ((angleDeg - 180) * Math.PI) / 180
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) }
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, startAngle)
  const end = polarToCartesian(cx, cy, r, endAngle)
  return `M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`
}
