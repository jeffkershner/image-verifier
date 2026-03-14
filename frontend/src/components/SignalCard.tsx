interface Signal {
  id: string
  label: string
  status: 'PASS' | 'WARN' | 'FAIL'
  score_delta: number
  detail: string
  value: number
  value_label: string
}

interface Props {
  signal: Signal
  revealed: boolean
  index: number
}

const statusIcon: Record<string, string> = {
  PASS: '\u2705',
  WARN: '\u26a0\ufe0f',
  FAIL: '\u274c',
}

const statusColor: Record<string, string> = {
  PASS: 'var(--pass)',
  WARN: 'var(--warn)',
  FAIL: 'var(--fail)',
}

export default function SignalCard({ signal, revealed, index }: Props) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: `1px solid ${revealed ? statusColor[signal.status] + '44' : 'var(--border)'}`,
      borderRadius: '8px',
      padding: '1rem',
      animation: `fade-in 0.3s ease-out ${index * 100}ms both`,
      transition: 'border-color 0.3s',
    }}>
      {!revealed ? (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
        }}>
          <div style={{
            width: '20px',
            height: '20px',
            border: '2px solid var(--accent-amber)',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
          }}>
            Analyzing {signal.label}...
          </span>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : (
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.5rem',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}>
              <span style={{ fontSize: '1rem' }}>{statusIcon[signal.status]}</span>
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                fontWeight: 500,
                color: 'var(--text-primary)',
              }}>
                {signal.label}
              </span>
            </div>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              fontWeight: 500,
              color: statusColor[signal.status],
              padding: '0.15rem 0.5rem',
              background: statusColor[signal.status] + '15',
              borderRadius: '4px',
            }}>
              {signal.status}
            </span>
          </div>
          <div style={{
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
            marginBottom: '0.4rem',
          }}>
            {signal.detail}
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            color: 'var(--text-muted)',
          }}>
            {signal.value_label}: {signal.value}
          </div>
        </div>
      )}
    </div>
  )
}
