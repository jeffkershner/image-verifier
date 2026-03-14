interface Props {
  imageUrl: string
  scanning: boolean
  verdict?: 'PASS' | 'WARN' | 'FAIL'
}

export default function ScanOverlay({ imageUrl, scanning, verdict }: Props) {
  const bracketColor = verdict
    ? verdict === 'PASS' ? 'var(--pass)'
    : verdict === 'WARN' ? 'var(--warn)'
    : 'var(--fail)'
    : 'var(--accent-amber)'

  const bracketStyle = (corner: string): React.CSSProperties => {
    const size = '20px'
    const weight = '2px'
    const base: React.CSSProperties = {
      position: 'absolute',
      width: size,
      height: size,
      transition: 'border-color 0.3s',
    }

    switch (corner) {
      case 'tl':
        return { ...base, top: 8, left: 8, borderTop: `${weight} solid ${bracketColor}`, borderLeft: `${weight} solid ${bracketColor}` }
      case 'tr':
        return { ...base, top: 8, right: 8, borderTop: `${weight} solid ${bracketColor}`, borderRight: `${weight} solid ${bracketColor}` }
      case 'bl':
        return { ...base, bottom: 8, left: 8, borderBottom: `${weight} solid ${bracketColor}`, borderLeft: `${weight} solid ${bracketColor}` }
      case 'br':
        return { ...base, bottom: 8, right: 8, borderBottom: `${weight} solid ${bracketColor}`, borderRight: `${weight} solid ${bracketColor}` }
      default:
        return base
    }
  }

  return (
    <div style={{
      position: 'relative',
      borderRadius: '8px',
      overflow: 'hidden',
      border: `1px solid ${bracketColor}22`,
      background: 'var(--bg-secondary)',
    }}>
      <img
        src={imageUrl}
        alt="Uploaded image"
        style={{
          width: '100%',
          display: 'block',
          maxHeight: '500px',
          objectFit: 'contain',
        }}
      />

      {/* Grid overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `
          linear-gradient(rgba(245, 166, 35, 0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(245, 166, 35, 0.03) 1px, transparent 1px)
        `,
        backgroundSize: '20px 20px',
        pointerEvents: 'none',
      }} />

      {/* Scan line */}
      {scanning && <div className="scan-line" />}
      {!scanning && verdict && <div className="scan-line frozen" />}

      {/* Corner brackets */}
      <div style={bracketStyle('tl')} />
      <div style={bracketStyle('tr')} />
      <div style={bracketStyle('bl')} />
      <div style={bracketStyle('br')} />
    </div>
  )
}
