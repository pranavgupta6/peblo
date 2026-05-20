import { useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '1.5rem',
        background: 'var(--bg-page)',
      }}
    >
      <div>
        <div style={{ fontSize: '5rem', fontWeight: 900, color: 'var(--primary)', lineHeight: 1 }}>404</div>
        <h1 style={{ marginTop: '0.5rem' }}>Page not found</h1>
        <p style={{ marginTop: '0.35rem', color: 'var(--text-secondary)' }}>
          The page you're looking for doesn't exist.
        </p>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          style={{
            marginTop: '1rem',
            background: 'var(--primary)',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '0.6rem 1rem',
            fontWeight: 600,
          }}
        >
          Go Home
        </button>
      </div>
    </div>
  )
}
