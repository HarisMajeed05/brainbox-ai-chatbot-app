import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import client from '../api/client'
import Sidebar from '../components/Sidebar'
import { colors, fonts } from '../styles'

const TOGGLE_LABELS = [
  { key: 'frozen', label: 'Freeze Card', invertColor: true },
  { key: 'online_payment', label: 'Online Payment' },
  { key: 'atm_withdrawals', label: 'ATM Withdraws' },
  { key: 'international', label: 'International' },
]

export default function CardSettings() {
  const { cardId } = useParams()
  const navigate = useNavigate()
  const [card, setCard] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    client.get(`/cards/${cardId}`).then((res) => setCard(res.data))
  }, [cardId])

  const toggle = async (key) => {
    if (!card || saving) return
    const newValue = !card.settings[key]
    setCard((prev) => ({ ...prev, settings: { ...prev.settings, [key]: newValue } }))
    setSaving(true)
    try {
      await client.put(`/cards/${cardId}/settings`, { [key]: newValue })
    } catch (err) {
      setCard((prev) => ({ ...prev, settings: { ...prev.settings, [key]: !newValue } }))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />

      <div style={styles.main}>
        <div style={styles.header}>
          <button className="tap" style={styles.backBtn} onClick={() => navigate(`/cards/${cardId}`)}>&#8592;</button>
          <div style={styles.headerTitle}>Card Settings</div>
        </div>

        {!card ? (
          <div style={{ padding: 40, color: colors.subtext }}>Loading...</div>
        ) : (
          <div style={styles.content} className="fade-in">
            <div style={styles.sectionLabel}>Card</div>
            <div style={styles.miniCard}>
              <div style={styles.miniCardNumber}>{card.number_display}</div>
              <div style={styles.miniCardLabel}>{card.label}</div>
            </div>

            <div style={styles.sectionLabel}>Permissions</div>
            <div className="stagger" style={styles.toggleList}>
              {TOGGLE_LABELS.map((t) => (
                <div key={t.key} style={styles.toggleRow}>
                  <div style={styles.toggleLabel}>{t.label}</div>
                  <div
                    className="tap"
                    style={{
                      ...styles.switch,
                      background: card.settings[t.key] ? 'linear-gradient(135deg, #3ee8dc, #8b7bf7)' : 'rgba(255,255,255,0.1)',
                      boxShadow: card.settings[t.key] ? '0 0 14px rgba(62,232,220,0.4)' : 'none',
                    }}
                    onClick={() => toggle(t.key)}
                  >
                    <div style={{ ...styles.knob, transform: card.settings[t.key] ? 'translateX(18px)' : 'translateX(0)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  main: { flex: 1, overflowY: 'auto' },
  header: { display: 'flex', alignItems: 'center', gap: 14, padding: '32px 44px 10px' },
  backBtn: { width: 34, height: 34, borderRadius: 10, border: `1px solid ${colors.border}`, background: 'rgba(255,255,255,0.04)', color: colors.text, cursor: 'pointer', fontSize: 15 },
  headerTitle: { fontSize: 20, fontWeight: 700, color: colors.text, fontFamily: fonts.display },
  content: { padding: '14px 44px 44px', maxWidth: 480 },
  sectionLabel: { fontSize: 12, fontWeight: 700, color: colors.subtext, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 14, marginTop: 24 },
  miniCard: { padding: '18px 20px', borderRadius: 16, background: 'rgba(255,255,255,0.035)', border: `1px solid ${colors.border}` },
  miniCardNumber: { fontSize: 15, color: colors.text, letterSpacing: 1.8, marginBottom: 7, fontFamily: fonts.display },
  miniCardLabel: { fontSize: 11.5, color: colors.subtext },
  toggleList: { display: 'flex', flexDirection: 'column', gap: 10 },
  toggleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    background: 'rgba(255,255,255,0.035)',
    border: `1px solid ${colors.border}`,
    borderRadius: 16,
  },
  toggleLabel: { fontSize: 14, color: colors.text, fontWeight: 500 },
  switch: { width: 42, height: 24, borderRadius: 12, padding: 3, cursor: 'pointer', transition: 'all 0.2s ease' },
  knob: { width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'transform 0.2s ease' },
}
