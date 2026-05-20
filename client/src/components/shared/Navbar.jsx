import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav style={{
      background: 'var(--bg-card)',
      borderBottom: '1px solid var(--border)',
      padding: '1rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <span
        onClick={() => navigate('/dashboard')}
        style={{ fontWeight: 700, fontSize: '1.2rem', cursor: 'pointer', color: 'var(--primary)' }}
      >
        📝 Peblo Notes
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <ThemeToggle />
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Hi, {user?.name?.split(' ')[0]}
        </span>
        <button
          onClick={handleLogout}
          style={{
            padding: '0.4rem 1rem',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            background: 'white',
            color: 'var(--text-secondary)',
            fontWeight: 500,
            fontSize: '0.875rem'
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  )
}
