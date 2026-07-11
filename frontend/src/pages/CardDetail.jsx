import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import client from '../api/client'
import Sidebar from '../components/Sidebar'
import { colors, fonts } from '../styles'

export default function CardDetail() {
  const { cardId } = useParams()
  const navigate = useNavigate()
  const [card, setCard] = useState(null)
  const [transactions, setTransactions] = useState([])

  useEffect(() => {
    client.get(`/cards/${cardId}`).then((res) => setCard(res.data))
    client.get(`/cards/${cardId}/transactions`).then((res) => setTransactions(res.data))
  }, [cardId])

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />

      <div style={styles.main}>
        <div style={styles.header}>
          <button className="tap" style={styles.backBtn} onClick={() => navigate('/profile')}>&#8592;</button>
          <div style={styles.headerTitle}>Card Details</div>
          {card && (
            <button className="tap" style={styles.settingsBtn} onClick={() => navigate(`/cards/${cardId}/settings`)}>
              Settings
            </button>
          )}
        </div>

        {!card ? (
          <div style={{ padding: 40, color: colors.subtext }}>Loading...</div>
        ) : (
          <div style={styles.content} className="fade-in">
            <div style={styles.cardVisual}>
              <div style={styles.cardSheen} />
              <div style={styles.cardVisualTop}>
                <div style={styles.chip} />
                <div style={styles.mastercard}>
                  <span style={{ ...styles.circle, background: '#eb001b' }} />
                  <span style={{ ...styles.circle, background: '#f79e1b', marginLeft: -10 }} />
                </div>
              </div>
              <div style={styles.cardVisualNumber}>{card.number_display}</div>
              <div style={styles.cardVisualBottom}>
                <div>
                  <div style={styles.cardVisualCaption}>Card Holder</div>
                  <div style={styles.cardVisualValue}>Name Here</div>
                </div>
                <div style={styles.cardVisualCaption}>{card.label}</div>
              </div>
            </div>

            <div style={styles.sectionLabel}>Transactions</div>
            <div className="stagger" style={styles.txList}>
              {transactions.map((t) => (
                <div key={t.id} style={styles.txRow}>
                  <div style={styles.txIcon}>{t.merchant[0]}</div>
                  <div style={{ flex: 1 }}>
                    <div style={styles.txMerchant}>{t.merchant}</div>
                    <div style={styles.txDate}>{new Date(t.timestamp).toLocaleString()}</div>
                  </div>
                  {t.type === 'verification' ? (
                    <div style={styles.verifiedBadge}>Verified</div>
                  ) : (
                    <div style={{ ...styles.txAmount, color: t.amount >= 0 ? '#4ade80' : '#ff6b6b' }}>
                      {t.amount >= 0 ? '+' : ''}{t.amount.toFixed(2)}
                    </div>
                  )}
                </div>
              ))}
              {transactions.length === 0 && <div style={styles.empty}>No transactions yet</div>}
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
  headerTitle: { fontSize: 20, fontWeight: 700, color: colors.text, flex: 1, fontFamily: fonts.display },
  settingsBtn: { padding: '9px 16px', borderRadius: 10, border: `1px solid ${colors.border}`, background: 'rgba(255,255,255,0.04)', fontSize: 12.5, fontWeight: 600, color: colors.text, cursor: 'pointer' },
  content: { padding: '14px 44px 44px', maxWidth: 620 },
  cardVisual: {
    position: 'relative',
    overflow: 'hidden',
    padding: '26px 26px 22px',
    borderRadius: 20,
    background: 'linear-gradient(150deg, #14151d 0%, #1c1e28 60%, #14151d 100%)',
    border: `1px solid ${colors.border}`,
    marginBottom: 32,
  },
  cardSheen: {
    position: 'absolute',
    top: -70,
    right: -70,
    width: 200,
    height: 200,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(139,123,247,0.2), transparent 70%)',
  },
  cardVisualTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, position: 'relative' },
  chip: { width: 40, height: 29, borderRadius: 6, background: 'linear-gradient(135deg, #3ee8dc, #8ff5ec)' },
  mastercard: { display: 'flex' },
  circle: { width: 24, height: 24, borderRadius: '50%', display: 'inline-block', opacity: 0.9 },
  cardVisualNumber: { fontSize: 19, color: '#fff', letterSpacing: 2.5, marginBottom: 24, position: 'relative', fontFamily: fonts.display },
  cardVisualBottom: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', position: 'relative' },
  cardVisualCaption: { fontSize: 10, color: '#8b8f98', textTransform: 'uppercase', marginBottom: 4, letterSpacing: 0.5 },
  cardVisualValue: { fontSize: 13.5, color: '#fff', fontWeight: 600 },
  sectionLabel: { fontSize: 12, fontWeight: 700, color: colors.subtext, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 14 },
  txList: { background: 'rgba(255,255,255,0.035)', border: `1px solid ${colors.border}`, borderRadius: 16, padding: '4px 20px' },
  txRow: { display: 'flex', alignItems: 'center', gap: 14, padding: '15px 0', borderBottom: `1px solid ${colors.border}` },
  txIcon: {
    width: 38, height: 38, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', color: colors.text,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0,
  },
  txMerchant: { fontSize: 14, fontWeight: 600, color: colors.text },
  txDate: { fontSize: 11, color: colors.subtext, marginTop: 1 },
  txAmount: { fontSize: 14, fontWeight: 700 },
  verifiedBadge: {
    fontSize: 11,
    fontWeight: 700,
    color: colors.cyan,
    background: 'rgba(62,232,220,0.12)',
    padding: '4px 10px',
    borderRadius: 20,
  },
  empty: { color: colors.subtext, fontSize: 13, textAlign: 'center', padding: '30px 0' },
}
