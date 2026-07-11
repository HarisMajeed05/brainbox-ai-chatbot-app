import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { colors, fonts } from '../styles'

const LINKS = [
  { label: 'Assistant', path: '/assistant', icon: 'home' },
  { label: 'Discover', path: '/discover', icon: 'compass' },
  { label: 'History', path: '/history', icon: 'clock' },
  { label: 'Cards', path: '/profile', icon: 'card' },
]

function Icon({ name, active }) {
  const stroke = active ? '#08090d' : colors.subtext
  const common = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  if (name === 'home') return <svg {...common}><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" /></svg>
  if (name === 'compass') return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M15 9l-2 6-6 2 2-6z" /></svg>
  if (name === 'clock') return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
  return <svg {...common}><rect x="2" y="6" width="20" height="13" rx="2.5" /><path d="M2 10h20" /></svg>
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={styles.sidebar}>
      <Link to="/assistant" style={styles.logoRow}>
        <div style={styles.logoBadge}>B</div>
        <div style={styles.logoText}>BrainBox</div>
      </Link>

      <div style={styles.nav}>
        {LINKS.map((link) => {
          const active = location.pathname.startsWith(link.path)
          return (
            <Link
              key={link.path}
              to={link.path}
              className="nav-link"
              style={{
                ...styles.navLink,
                background: active ? 'linear-gradient(135deg, #3ee8dc, #8b7bf7)' : 'transparent',
                color: active ? '#08090d' : colors.subtext,
                boxShadow: active ? '0 6px 18px rgba(62,232,220,0.22)' : 'none',
              }}
            >
              <Icon name={link.icon} active={active} />
              {link.label}
            </Link>
          )
        })}
      </div>

      <div style={styles.footer}>
        <div style={styles.userRow}>
          <div style={styles.userAvatar}>{(user?.name || '?')[0].toUpperCase()}</div>
          <div style={styles.userName}>{user?.name}</div>
        </div>
        <Link to="/settings" className="nav-link" style={styles.footerLink}>Settings</Link>
        <div className="nav-link" style={styles.footerLink} onClick={handleLogout}>Logout</div>
      </div>
    </div>
  )
}

const styles = {
  sidebar: {
    width: 250,
    background: 'rgba(255,255,255,0.03)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRight: `1px solid ${colors.border}`,
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    padding: '26px 16px',
    flexShrink: 0,
  },
  logoRow: { display: 'flex', alignItems: 'center', gap: 11, marginBottom: 34, textDecoration: 'none' },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    background: 'linear-gradient(135deg, #3ee8dc, #8b7bf7)',
    color: '#08090d',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    fontWeight: 800,
    fontFamily: fonts.display,
    boxShadow: '0 6px 20px rgba(62,232,220,0.28)',
  },
  logoText: { fontSize: 18, fontWeight: 700, color: colors.text, fontFamily: fonts.display, letterSpacing: 0.2 },
  nav: { display: 'flex', flexDirection: 'column', gap: 5, flex: 1 },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: 11,
    padding: '11px 14px',
    borderRadius: 12,
    fontSize: 13.5,
    fontWeight: 600,
    textDecoration: 'none',
    cursor: 'pointer',
  },
  footer: { borderTop: `1px solid ${colors.border}`, paddingTop: 16 },
  userRow: { display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12, padding: '0 4px' },
  userAvatar: {
    width: 30,
    height: 30,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #3ee8dc, #8b7bf7)',
    color: '#08090d',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 12.5,
    fontWeight: 800,
  },
  userName: { fontSize: 13, fontWeight: 600, color: colors.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  footerLink: { padding: '9px 14px', borderRadius: 10, fontSize: 12.5, color: colors.subtext, cursor: 'pointer', display: 'block' },
}
