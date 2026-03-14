import { useEffect, useState } from 'react'

interface Props {
  score: number
  verdict: 'PASS' | 'WARN' | 'FAIL'
}

export default function ScoreGauge({ score, verdict }: Props) {
  const [displayScore, setDisplayScore] = useState(0)

  const size = 120
  const strokeWidth = 8
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const arc = circumference * 0.75 // 270 degrees
  const offset = arc - (arc * displayScore) / 100

  const color = verdict === 'PASS' ? 'var(--pass)'
    : verdict === 'WARN' ? 'var(--warn)'
    : 'var(--fail)'

  // Count-up animation
  useEffect(() => {
    let frame: number
    const duration = 800
    const start = performance.now()

    const animate = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayScore(Math.round(eased * score))
      if (progress < 1) frame = requestAnimationFrame(animate)
    }

    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [score])

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-225deg)' }}>
        {/* Background arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${arc} ${circumference}`}
          strokeLinecap="round"
        />
        {/* Score arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${arc} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.33, 1, 0.68, 1)' }}
        />
      </svg>
      {/* Center score */}
      <div style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-mono)',
        fontSize: '2rem',
        fontWeight: 500,
        color,
      }}>
        {displayScore}
      </div>
    </div>
  )
}
