import { useState, useCallback } from 'react'
import UploadZone from './components/UploadZone'
import ScanOverlay from './components/ScanOverlay'
import ScoreGauge from './components/ScoreGauge'
import SignalCard from './components/SignalCard'

interface SignalResult {
  id: string
  label: string
  status: 'PASS' | 'WARN' | 'FAIL'
  score_delta: number
  detail: string
  value: number
  value_label: string
}

interface VerifyResponse {
  score: number
  verdict: 'PASS' | 'WARN' | 'FAIL'
  elapsed_ms: number
  signals: SignalResult[]
  summary: string
  preview: string | null
}

type AppState = 'idle' | 'scanning' | 'results' | 'error'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function App() {
  const [state, setState] = useState<AppState>('idle')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [result, setResult] = useState<VerifyResponse | null>(null)
  const [revealedCount, setRevealedCount] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const handleFileSelected = useCallback(async (file: File) => {
    const url = URL.createObjectURL(file)
    setImageUrl(url)
    setState('scanning')
    setResult(null)
    setRevealedCount(0)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch(`${API_URL}/api/verify`, {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) throw new Error(`Server error: ${res.status}`)

      const data: VerifyResponse = await res.json()
      if (data.preview) {
        setImageUrl(data.preview)
      }
      setResult(data)
      setState('results')

      // Stagger signal card reveals
      data.signals.forEach((_, i) => {
        setTimeout(() => setRevealedCount(i + 1), (i + 1) * 250)
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify image')
      setState('error')
    }
  }, [])

  const handleReset = useCallback(() => {
    if (imageUrl) URL.revokeObjectURL(imageUrl)
    setState('idle')
    setImageUrl(null)
    setResult(null)
    setRevealedCount(0)
    setError(null)
  }, [imageUrl])

  if (state === 'idle') {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '2rem',
      }}>
        <h1 style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '1.5rem',
          color: 'var(--accent-amber)',
          marginBottom: '0.5rem',
          letterSpacing: '0.05em',
        }}>
          IMAGE VERIFIER
        </h1>
        <p style={{
          color: 'var(--text-secondary)',
          marginBottom: '2rem',
          fontSize: '0.9rem',
        }}>
          Forensic authenticity analysis
        </p>
        <UploadZone onFileSelected={handleFileSelected} />
      </div>
    )
  }

  const verdictColor = result
    ? result.verdict === 'PASS' ? 'var(--pass)'
    : result.verdict === 'WARN' ? 'var(--warn)'
    : 'var(--fail)'
    : 'var(--accent-amber)'

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      padding: '2rem',
      gap: '2rem',
      maxWidth: '1200px',
      margin: '0 auto',
      width: '100%',
    }}>
      {/* Left panel — image with scan overlay */}
      <div style={{ flex: '1 1 50%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
        }}>
          {state === 'scanning' ? 'Analyzing...' : 'Analysis Complete'}
        </div>
        <ScanOverlay
          imageUrl={imageUrl!}
          scanning={state === 'scanning'}
          verdict={result?.verdict}
        />
        {result && (
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
          }}>
            Processed in {result.elapsed_ms}ms
          </div>
        )}
      </div>

      {/* Right panel — results */}
      <div style={{
        flex: '1 1 50%',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        paddingTop: '1.5rem',
      }}>
        {/* Score gauge */}
        {result && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <ScoreGauge score={result.score} verdict={result.verdict} />
            <div>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '1.5rem',
                fontWeight: 500,
                color: verdictColor,
                animation: 'drop-in 0.4s ease-out',
              }}>
                {result.verdict}
              </div>
              <div style={{
                color: 'var(--text-secondary)',
                fontSize: '0.85rem',
                marginTop: '0.25rem',
              }}>
                Confidence Score
              </div>
            </div>
          </div>
        )}

        {/* Signal cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {(result?.signals || []).map((signal, i) => (
            <SignalCard
              key={signal.id}
              signal={signal}
              revealed={i < revealedCount}
              index={i}
            />
          ))}
          {state === 'scanning' && (
            <>
              {['EXIF Metadata', 'Moiré / Screen Pattern', 'Error Level Analysis', 'Noise Analysis'].map((label, i) => (
                <div key={i} style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  animation: `fade-in 0.3s ease-out ${i * 100}ms both`,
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
                    Analyzing {label}...
                  </span>
                  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Summary */}
        {result && revealedCount >= result.signals.length && (
          <div style={{
            background: 'var(--bg-card)',
            border: `1px solid ${verdictColor}33`,
            borderRadius: '8px',
            padding: '1rem',
            fontSize: '0.9rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            animation: 'fade-in 0.4s ease-out',
          }}>
            {result.summary}
          </div>
        )}

        {/* Error state */}
        {state === 'error' && (
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--fail)',
            borderRadius: '8px',
            padding: '1rem',
            color: 'var(--fail)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.85rem',
          }}>
            Error: {error}
          </div>
        )}

        {/* Reset button */}
        {(state === 'results' || state === 'error') && (
          <button
            onClick={handleReset}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              padding: '0.75rem 1.5rem',
              background: 'transparent',
              border: '1px solid var(--border-light)',
              borderRadius: '6px',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              transition: 'all 0.2s',
              alignSelf: 'flex-start',
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = 'var(--accent-amber)'
              e.currentTarget.style.color = 'var(--accent-amber)'
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'var(--border-light)'
              e.currentTarget.style.color = 'var(--text-primary)'
            }}
          >
            Verify Another
          </button>
        )}
      </div>
    </div>
  )
}
