import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'
import Sidebar from '../components/Sidebar'
import ConfirmModal from '../components/ConfirmModal'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useCountUp } from '../hooks/useCountUp'
import { colors, fonts } from '../styles'

const STARTING_BALANCE_PER_CARD = 2500

export default function Profile() {
  const [cards, setCards] = useState([])
  const [activity, setActivity] = useState([])
  const [loadingCards, setLoadingCards] = useState(true)
  const [loadingActivity, setLoadingActivity] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ label: '', card_type: 'physical', card_number: '', expiry: '', cvv: '', cardholder_name: '' })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const [confirmState, setConfirmState] = useState({ open: false, cardId: null })
  const [togglingFreeze, setTogglingFreeze] = useState(null)

  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const loadCards = async () => {
    setLoadingCards(true)
    try {
      const res = await client.get('/cards')
      setCards(res.data)
    } catch {
      showToast('Could not load your cards', 'error')
    } finally {
      setLoadingCards(false)
    }
  }

  const loadActivity = async (cardList) => {
    if (cardList.length === 0) {
      setActivity([])
      setLoadingActivity(false)
      return
    }
    setLoadingActivity(true)
    try {
      const results = await Promise.all(
        cardList.map((c) => client.get(`/cards/${c.id}/transactions`).then((res) => res.data.map((t) => ({ ...t, cardLabel: c.label }))))
      )
      const merged = results.flat().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      setActivity(merged.slice(0, 8))
    } catch {
      showToast('Could not load recent activity', 'error')
    } finally {
      setLoadingActivity(false)
    }
  }

  useEffect(() => {
    loadCards()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!loadingCards) loadActivity(cards)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingCards, cards.length])

  const stats = useMemo(() => {
    const totalBalance = cards.length * STARTING_BALANCE_PER_CARD + activity.reduce((sum, t) => sum + (t.type === 'verification' ? 0 : t.amount), 0)
    const thisMonthSpend = activity
      .filter((t) => t.type !== 'verification' && t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)
    return { totalBalance, thisMonthSpend, cardCount: cards.length }
  }, [cards, activity])

  const animatedBalance = useCountUp(stats.totalBalance)
  const animatedSpend = useCountUp(stats.thisMonthSpend)

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const formatCardNumberInput = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 19)
    return digits.replace(/(.{4})/g, '$1 ').trim()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      await client.post('/cards', {
        ...form,
        label: form.label || 'My Card',
        card_number: form.card_number.replace(/\s/g, ''),
      })
      showToast('Card added and verified')
      setForm({ label: '', card_type: 'physical', card_number: '', expiry: '', cvv: '', cardholder_name: '' })
      setShowForm(false)
      loadCards()
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Could not add this card')
    } finally {
      setSubmitting(false)
    }
  }

  const requestDelete = (e, cardId) => {
    e.stopPropagation()
    setConfirmState({ open: true, cardId })
  }

  const confirmDelete = async () => {
    const cardId = confirmState.cardId
    setConfirmState({ open: false, cardId: null })
    try {
      await client.delete(`/cards/${cardId}`)
      showToast('Card removed')
      loadCards()
    } catch {
      showToast('Could not remove this card', 'error')
    }
  }

  const toggleFreeze = async (e, card) => {
    e.stopPropagation()
    setTogglingFreeze(card.id)
    const nextFrozen = !card.settings?.frozen
    try {
      await client.put(`/cards/${card.id}/settings`, { frozen: nextFrozen })
      setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, settings: { ...c.settings, frozen: nextFrozen } } : c)))
      showToast(nextFrozen ? `${card.label} frozen` : `${card.label} unfrozen`)
    } catch {
      showToast('Could not update this card', 'error')
    } finally {
      setTogglingFreeze(null)
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />

      <div style={styles.main}>
        <div style={styles.header}>
          <div style={styles.avatar}>{(user?.name || '?')[0].toUpperCase()}</div>
          <div>
            <div style={styles.name}>{user?.name}</div>
            <div style={styles.email}>{user?.email}</div>
          </div>
        </div>

        <div className="stagger" style={styles.statsRow}>
          <div className="glow-card" style={styles.statCard}>
            <div style={styles.statLabel}>Total Balance</div>
            <div style={styles.statValue}>${animatedBalance.toFixed(2)}</div>
            <div style={styles.statHint}>Across {stats.cardCount} card{stats.cardCount !== 1 ? 's' : ''}, illustrative only</div>
          </div>
          <div className="glow-card" style={styles.statCard}>
            <div style={styles.statLabel}>Recent Spend</div>
            <div style={{ ...styles.statValue, color: '#ff8f8f' }}>-${animatedSpend.toFixed(2)}</div>
            <div style={styles.statHint}>From last {activity.length} transactions</div>
          </div>
          <div className="glow-card" style={styles.statCard}>
            <div style={styles.statLabel}>Active Cards</div>
            <div style={styles.statValue}>{stats.cardCount}</div>
            <div style={styles.statHint}>{cards.filter((c) => c.settings?.frozen).length} frozen</div>
          </div>
        </div>

        <div style={styles.sectionRow}>
          <div style={styles.sectionLabel}>My Cards</div>
          <button className="tap" style={styles.addBtn} onClick={() => { setShowForm((v) => !v); setFormError('') }}>
            {showForm ? 'Cancel' : '+ Add Card'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} style={styles.form} className="fade-in">
            {formError && <div style={styles.formError}>{formError}</div>}

            <div style={styles.formRow}>
              <div style={{ flex: 1 }}>
                <label style={styles.formLabel}>Card Nickname</label>
                <input className="input-glow" style={styles.formInput} value={form.label} onChange={(e) => updateField('label', e.target.value)} placeholder="e.g. Travel Card" />
              </div>
              <div style={{ width: 140 }}>
                <label style={styles.formLabel}>Type</label>
                <select className="input-glow" style={styles.formInput} value={form.card_type} onChange={(e) => updateField('card_type', e.target.value)}>
                  <option value="physical">Physical</option>
                  <option value="virtual">Virtual</option>
                </select>
              </div>
            </div>

            <label style={styles.formLabel}>Cardholder Name</label>
            <input className="input-glow" style={styles.formInput} value={form.cardholder_name} onChange={(e) => updateField('cardholder_name', e.target.value)} placeholder="Name on card" required />

            <label style={styles.formLabel}>Card Number</label>
            <input
              className="input-glow"
              style={styles.formInput}
              value={form.card_number}
              onChange={(e) => updateField('card_number', formatCardNumberInput(e.target.value))}
              placeholder="1234 5678 9012 3456"
              required
            />

            <div style={styles.formRow}>
              <div style={{ flex: 1 }}>
                <label style={styles.formLabel}>Expiry (MM/YY)</label>
                <input
                  className="input-glow"
                  style={styles.formInput}
                  value={form.expiry}
                  onChange={(e) => {
                    let v = e.target.value.replace(/\D/g, '').slice(0, 4)
                    if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`
                    updateField('expiry', v)
                  }}
                  placeholder="MM/YY"
                  required
                />
              </div>
              <div style={{ width: 120 }}>
                <label style={styles.formLabel}>CVV</label>
                <input
                  className="input-glow"
                  style={styles.formInput}
                  value={form.cvv}
                  onChange={(e) => updateField('cvv', e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="123"
                  required
                />
              </div>
            </div>

            <div style={styles.formHint}>
              We validate the card number format and expiry before adding it, then post a small verification entry so you can confirm it went through.
            </div>

            <button className="btn-gradient" style={{ ...styles.submitBtn, opacity: submitting ? 0.6 : 1 }} disabled={submitting}>
              {submitting ? 'Verifying...' : 'Add and Verify Card'}
            </button>
          </form>
        )}

        {loadingCards ? (
          <div style={styles.cardGrid}>
            <div className="skeleton" style={styles.cardSkeleton} />
            <div className="skeleton" style={styles.cardSkeleton} />
          </div>
        ) : (
          <div className="stagger" style={styles.cardGrid}>
            {cards.map((c) => {
              const frozen = c.settings?.frozen
              return (
                <div
                  key={c.id}
                  className="tap glow-card"
                  style={{ ...styles.cardTile, opacity: frozen ? 0.65 : 1 }}
                  onClick={() => navigate(`/cards/${c.id}`)}
                >
                  <div style={styles.cardSheen} />
                  {frozen && <div style={styles.frozenBadge}>Frozen</div>}
                  <div style={styles.cardTileTop}>
                    <div style={styles.cardTileLabel}>{c.label}</div>
                    <div style={styles.cardTileType}>{c.type}</div>
                  </div>
                  <div style={styles.cardTileNumber}>{c.number_display}</div>
                  <div style={styles.cardTileActions}>
                    <button
                      style={styles.freezeBtn}
                      onClick={(e) => toggleFreeze(e, c)}
                      disabled={togglingFreeze === c.id}
                    >
                      {togglingFreeze === c.id ? '...' : frozen ? 'Unfreeze' : 'Freeze'}
                    </button>
                    <button style={styles.deleteCardBtn} onClick={(e) => requestDelete(e, c.id)}>Remove</button>
                  </div>
                </div>
              )
            })}
            {cards.length === 0 && <div style={styles.empty}>No cards yet</div>}
          </div>
        )}

        <div style={styles.sectionLabel}>Recent Activity</div>
        {loadingActivity ? (
          <div style={styles.activityList}>
            <div className="skeleton" style={styles.activitySkeleton} />
            <div className="skeleton" style={styles.activitySkeleton} />
            <div className="skeleton" style={styles.activitySkeleton} />
          </div>
        ) : (
          <div className="stagger" style={styles.activityList}>
            {activity.map((t) => (
              <div key={t.id} style={styles.activityRow}>
                <div style={styles.activityIcon}>{t.merchant[0]}</div>
                <div style={{ flex: 1 }}>
                  <div style={styles.activityMerchant}>{t.merchant}</div>
                  <div style={styles.activityMeta}>{t.cardLabel} &middot; {new Date(t.timestamp).toLocaleDateString()}</div>
                </div>
                {t.type === 'verification' ? (
                  <div style={styles.verifiedBadge}>Verified</div>
                ) : (
                  <div style={{ ...styles.activityAmount, color: t.amount >= 0 ? '#4ade80' : '#ff6b6b' }}>
                    {t.amount >= 0 ? '+' : ''}{t.amount.toFixed(2)}
                  </div>
                )}
              </div>
            ))}
            {activity.length === 0 && <div style={styles.empty}>No activity yet</div>}
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmState.open}
        title="Remove this card?"
        message="Its transaction history will be permanently deleted along with it. This cannot be undone."
        confirmLabel="Remove Card"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setConfirmState({ open: false, cardId: null })}
      />
    </div>
  )
}

const styles = {
  main: { flex: 1, overflowY: 'auto', padding: '40px 44px 60px' },
  header: { display: 'flex', alignItems: 'center', gap: 18, marginBottom: 32 },
  avatar: {
    width: 64, height: 64, borderRadius: '50%',
    background: 'linear-gradient(135deg, #3ee8dc, #8b7bf7)', color: '#08090d',
    fontSize: 25, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: fonts.display, boxShadow: '0 10px 30px rgba(62,232,220,0.25)',
  },
  name: { fontSize: 21, fontWeight: 700, color: colors.text, fontFamily: fonts.display },
  email: { fontSize: 13, color: colors.subtext, marginTop: 3 },

  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, maxWidth: 820, marginBottom: 36 },
  statCard: { background: 'rgba(255,255,255,0.035)', border: `1px solid ${colors.border}`, borderRadius: 18, padding: '20px 22px' },
  statLabel: { fontSize: 11, fontWeight: 700, color: colors.subtext, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 10 },
  statValue: { fontSize: 26, fontWeight: 700, color: colors.text, fontFamily: fonts.display, marginBottom: 6 },
  statHint: { fontSize: 11, color: colors.faint },

  sectionRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 820, marginBottom: 14 },
  sectionLabel: { fontSize: 12, fontWeight: 700, color: colors.subtext, letterSpacing: 0.8, textTransform: 'uppercase', margin: '36px 0 14px' },
  addBtn: { padding: '9px 18px', borderRadius: 12, border: `1px solid ${colors.border}`, background: 'rgba(255,255,255,0.05)', color: colors.text, fontSize: 12.5, fontWeight: 700, cursor: 'pointer' },

  form: { maxWidth: 480, background: 'rgba(255,255,255,0.035)', border: `1px solid ${colors.border}`, borderRadius: 18, padding: '22px 22px', marginBottom: 28, backdropFilter: 'blur(16px)' },
  formError: { background: 'rgba(255,107,107,0.1)', color: '#ff8f8f', border: '1px solid rgba(255,107,107,0.25)', fontSize: 12.5, padding: '10px 14px', borderRadius: 10, marginBottom: 14 },
  formRow: { display: 'flex', gap: 12 },
  formLabel: { fontSize: 10.5, fontWeight: 700, color: colors.subtext, marginBottom: 6, display: 'block', marginTop: 14, letterSpacing: 0.4, textTransform: 'uppercase' },
  formInput: { width: '100%', padding: '11px 14px', borderRadius: 11, border: `1px solid ${colors.border}`, fontSize: 13.5, outline: 'none', background: 'rgba(255,255,255,0.04)', color: colors.text, transition: 'border-color 0.2s ease, box-shadow 0.2s ease' },
  formHint: { fontSize: 11.5, color: colors.subtext, lineHeight: 1.6, marginTop: 16, marginBottom: 16 },
  submitBtn: { width: '100%', padding: '13px 0', borderRadius: 12, border: 'none', color: '#08090d', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' },

  cardGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18, maxWidth: 820 },
  cardSkeleton: { height: 150, borderRadius: 18 },
  cardTile: {
    position: 'relative', background: 'linear-gradient(150deg, #14151d 0%, #1c1e28 60%, #14151d 100%)',
    border: `1px solid ${colors.border}`, borderRadius: 18, padding: '22px 22px 18px', cursor: 'pointer', overflow: 'hidden',
  },
  cardSheen: { position: 'absolute', top: -60, right: -60, width: 160, height: 160, borderRadius: '50%', background: 'radial-gradient(circle, rgba(62,232,220,0.18), transparent 70%)' },
  frozenBadge: {
    position: 'absolute', top: 18, right: 20, fontSize: 10, fontWeight: 700, color: '#8ff5ec',
    background: 'rgba(62,232,220,0.14)', padding: '3px 9px', borderRadius: 20, letterSpacing: 0.4, textTransform: 'uppercase',
  },
  cardTileTop: { display: 'flex', justifyContent: 'space-between', marginBottom: 28, position: 'relative' },
  cardTileLabel: { fontSize: 14.5, fontWeight: 700, color: '#fff' },
  cardTileType: { fontSize: 10.5, color: colors.cyan, textTransform: 'uppercase', fontWeight: 700 },
  cardTileNumber: { fontSize: 16, color: '#d5d8e0', letterSpacing: 2, position: 'relative', fontFamily: fonts.display, marginBottom: 16 },
  cardTileActions: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' },
  freezeBtn: { background: 'rgba(255,255,255,0.08)', border: 'none', color: colors.text, fontSize: 10.5, fontWeight: 700, padding: '6px 12px', borderRadius: 8, cursor: 'pointer' },
  deleteCardBtn: { background: 'none', border: 'none', color: colors.faint, fontSize: 10.5, cursor: 'pointer', textDecoration: 'underline' },

  activityList: { maxWidth: 820, display: 'flex', flexDirection: 'column', gap: 8 },
  activitySkeleton: { height: 56, borderRadius: 14 },
  activityRow: {
    display: 'flex', alignItems: 'center', gap: 14, padding: '13px 16px',
    background: 'rgba(255,255,255,0.03)', border: `1px solid ${colors.border}`, borderRadius: 14,
  },
  activityIcon: { width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', color: colors.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 },
  activityMerchant: { fontSize: 13.5, fontWeight: 600, color: colors.text },
  activityMeta: { fontSize: 11, color: colors.subtext, marginTop: 2 },
  activityAmount: { fontSize: 13.5, fontWeight: 700 },
  verifiedBadge: { fontSize: 10.5, fontWeight: 700, color: colors.cyan, background: 'rgba(62,232,220,0.12)', padding: '4px 9px', borderRadius: 20 },

  empty: { color: colors.subtext, fontSize: 13.5, gridColumn: '1 / -1' },
}
