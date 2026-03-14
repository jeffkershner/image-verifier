import { useCallback, useRef, useState } from 'react'

interface Props {
  onFileSelected: (file: File) => void
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']

export default function UploadZone({ onFileSelected }: Props) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const validateAndSelect = useCallback((file: File) => {
    if (!ACCEPTED_TYPES.includes(file.type) && !file.name.match(/\.(jpe?g|png|webp|heic)$/i)) {
      setError('Unsupported file type. Use JPG, PNG, WebP, or HEIC.')
      return
    }
    setError(null)
    onFileSelected(file)
  }, [onFileSelected])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) validateAndSelect(file)
  }, [validateAndSelect])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => setIsDragging(false), [])

  const handleClick = useCallback(() => inputRef.current?.click(), [])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) validateAndSelect(file)
  }, [validateAndSelect])

  return (
    <div
      onClick={handleClick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      style={{
        width: '100%',
        maxWidth: '520px',
        padding: '3rem 2rem',
        border: `2px dashed ${isDragging ? 'var(--accent-amber)' : 'var(--border)'}`,
        borderRadius: '12px',
        background: isDragging ? 'rgba(245, 166, 35, 0.05)' : 'var(--bg-secondary)',
        cursor: 'pointer',
        transition: 'all 0.2s',
        textAlign: 'center',
        animation: isDragging ? 'none' : 'pulse-border 3s ease-in-out infinite',
      }}
    >
      {/* Reticle icon */}
      <svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        fill="none"
        style={{ margin: '0 auto 1rem', display: 'block', opacity: 0.6 }}
      >
        <circle cx="24" cy="24" r="16" stroke="var(--accent-amber)" strokeWidth="1.5" />
        <line x1="24" y1="4" x2="24" y2="12" stroke="var(--accent-amber)" strokeWidth="1.5" />
        <line x1="24" y1="36" x2="24" y2="44" stroke="var(--accent-amber)" strokeWidth="1.5" />
        <line x1="4" y1="24" x2="12" y2="24" stroke="var(--accent-amber)" strokeWidth="1.5" />
        <line x1="36" y1="24" x2="44" y2="24" stroke="var(--accent-amber)" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="4" stroke="var(--accent-amber)" strokeWidth="1.5" />
      </svg>

      <div style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '0.9rem',
        color: 'var(--text-primary)',
        marginBottom: '0.5rem',
      }}>
        Drop a field photo to verify authenticity
      </div>
      <div style={{
        fontSize: '0.8rem',
        color: 'var(--text-muted)',
      }}>
        JPG, PNG, WebP, HEIC
      </div>

      {error && (
        <div style={{
          marginTop: '1rem',
          fontSize: '0.8rem',
          color: 'var(--fail)',
          fontFamily: 'var(--font-mono)',
        }}>
          {error}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.heic"
        onChange={handleChange}
        style={{ display: 'none' }}
      />
    </div>
  )
}
