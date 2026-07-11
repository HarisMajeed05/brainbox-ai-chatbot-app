import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authStyle as s, heroBlobs } from '../authStyle'

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signup(name, email, password)
      navigate('/assistant')
    } catch (err) {
      if (err.response) {
        setError(err.response.data?.detail || 'Signup failed, please try again')
      } else if (err.request) {
        setError('Could not reach the backend, is it running on port 8000?')
      } else {
        setError(`Unexpected error: ${err.message}`)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.page}>
      {heroBlobs}
      <div style={s.wrap} className="fade-in">
        <div style={s.logoBadge}>B</div>
        <div style={s.title}>Create your account</div>
        <div style={s.subtitle}>Start using BrainBox in seconds</div>

        {error && <div style={s.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <label style={s.label}>Name</label>
          <input className="input-glow" style={s.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
          <label style={s.label}>Email</label>
          <input className="input-glow" style={s.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          <label style={s.label}>Password</label>
          <input className="input-glow" style={s.input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required />
          <button className="btn-gradient" style={{ ...s.button, opacity: loading ? 0.6 : 1 }} disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <div style={s.switchText}>
          Already have an account? <Link to="/login" style={s.switchLink}>Log in</Link>
        </div>
      </div>
    </div>
  )
}
