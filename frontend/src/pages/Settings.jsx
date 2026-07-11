import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'
import { colors, fonts } from '../styles'

export default function Settings() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState(user?.name || '')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordMsg, setPasswordMsg] = useState('')

  const saveProfile = async (e) => {
    e.preventDefault()
    setProfileMsg('')
    setSavingProfile(true)
    try {
      const res = await client.put('/auth/me', { name })
      updateUser(res.data)
      setProfileMsg('Saved')
    } catch (err) {
      setProfileMsg(err.response?.data?.detail || 'Could not save')
    } finally {
      setSavingProfile(false)
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    setPasswordMsg('')
    setSavingPassword(true)
    try {
      await client.post('/auth/change-password', { current_password: currentPassword, new_password: newPassword })
      setPasswordMsg('Password updated')
      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      setPasswordMsg(err.response?.data?.detail || 'Could not update password')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />

      <div style={styles.main}>
        <div style={styles.header}>
          <div style={styles.headerEyebrow}>Account</div>
          <div style={styles.headerTitle}>Settings</div>
        </div>

        <div style={styles.body}>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Profile</div>
            <form onSubmit={saveProfile}>
              <label style={styles.label}>Name</label>
              <input className="input-glow" style={styles.input} value={name} onChange={(e) => setName(e.target.value)} />
              {profileMsg && <div style={styles.msg}>{profileMsg}</div>}
              <button className="btn-gradient" style={{ ...styles.btn, opacity: savingProfile ? 0.6 : 1 }} disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save'}
              </button>
            </form>
          </div>

          <div style={styles.card}>
            <div style={styles.cardTitle}>Change Password</div>
            <form onSubmit={savePassword}>
              <label style={styles.label}>Current Password</label>
              <input className="input-glow" style={styles.input} type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
              <label style={styles.label}>New Password</label>
              <input className="input-glow" style={styles.input} type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} required />
              {passwordMsg && <div style={styles.msg}>{passwordMsg}</div>}
              <button className="btn-gradient" style={{ ...styles.btn, opacity: savingPassword ? 0.6 : 1 }} disabled={savingPassword}>
                {savingPassword ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  main: { flex: 1, overflowY: 'auto' },
  header: { padding: '40px 44px 20px' },
  headerEyebrow: { fontSize: 11.5, fontWeight: 700, color: colors.cyan, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8 },
  headerTitle: { fontSize: 34, fontWeight: 700, color: colors.text, fontFamily: fonts.display, letterSpacing: -0.5 },
  body: { padding: '10px 44px 44px', maxWidth: 480 },
  card: { background: 'rgba(255,255,255,0.035)', border: `1px solid ${colors.border}`, borderRadius: 18, padding: '22px 22px', marginBottom: 18, backdropFilter: 'blur(16px)' },
  cardTitle: { fontSize: 15.5, fontWeight: 700, color: colors.text, marginBottom: 16, fontFamily: fonts.display },
  label: { fontSize: 10.5, fontWeight: 700, color: colors.subtext, marginBottom: 7, display: 'block', letterSpacing: 0.4, textTransform: 'uppercase' },
  input: { width: '100%', padding: '11px 14px', borderRadius: 11, border: `1px solid ${colors.border}`, fontSize: 14, marginBottom: 16, outline: 'none', background: 'rgba(255,255,255,0.04)', color: colors.text, transition: 'border-color 0.2s ease, box-shadow 0.2s ease' },
  msg: { fontSize: 12, color: colors.subtext, marginBottom: 12 },
  btn: { width: '100%', padding: '12px 0', borderRadius: 11, border: 'none', color: '#08090d', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' },
}
