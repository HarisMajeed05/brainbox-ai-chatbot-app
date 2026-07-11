import { useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { CATEGORIES } from '../data/categories'
import { getTopUsedCards, recordUsage } from '../data/usageTracker'
import { useAuth } from '../context/AuthContext'
import { colors, fonts } from '../styles'

const CATEGORY_ACCENTS = {
  social_media: 'linear-gradient(135deg, #3ee8dc, #4f9eff)',
  health: 'linear-gradient(135deg, #ff8a8a, #ff6bc0)',
  sports: 'linear-gradient(135deg, #ffcf6b, #ff9a4f)',
  music: 'linear-gradient(135deg, #8b7bf7, #c084fc)',
}

export default function Assistant() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const topUsed = useMemo(() => getTopUsedCards(user?.id, CATEGORIES, 6), [user?.id])

  const openChat = (card, categoryKey) => {
    recordUsage(user?.id, categoryKey, card.title)
    navigate('/chat/new', { state: { prompt: card.prompt, category: categoryKey, title: card.subtitle } })
  }

  const isNewUser = topUsed.length === 0

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />

      <div style={styles.main}>
        <div style={styles.header}>
          <div style={styles.headerEyebrow}>Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}</div>
          <div style={styles.headerTitle}>Your Assistant</div>
          <div style={styles.headerSubtitle}>
            {isNewUser
              ? 'Head to Discover to find prompts, the ones you use most will start showing up here'
              : 'The prompts you actually use, ranked by how often you use them'}
          </div>
        </div>

        <div style={styles.scrollArea}>
          {isNewUser ? (
            <div style={styles.emptyState} className="fade-in">
              <div style={styles.emptyIconRing}>
                <div style={styles.emptyIcon}>?</div>
              </div>
              <div style={styles.emptyTitle}>Nothing here yet</div>
              <div style={styles.emptyText}>
                This page fills in with your own frequently used prompts as you use them.
                For now, browse the full catalog and try a few out.
              </div>
              <Link to="/discover" className="btn-gradient tap" style={styles.emptyBtn}>Go to Discover</Link>
            </div>
          ) : (
            <>
              <div style={styles.sectionTitle}>Frequently Used</div>
              <div className="stagger" style={styles.cardGrid}>
                {topUsed.map(({ category, card, count }) => (
                  <div
                    key={`${category.key}-${card.title}`}
                    className="tap glow-card"
                    style={styles.promptCard}
                    onClick={() => openChat(card, category.key)}
                  >
                    <div style={styles.cardTopRow}>
                      <div style={{ ...styles.cardIcon, background: CATEGORY_ACCENTS[category.key] }}>{card.title[0]}</div>
                      <div style={styles.usageBadge}>Used {count}x</div>
                    </div>
                    <div style={styles.cardTitle}>{card.title}</div>
                    <div style={styles.cardSubtitle}>{card.subtitle}</div>
                    <div style={styles.cardBtnRow}>
                      <div style={styles.generateBtn}>&#8594;</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={styles.discoverPrompt}>
                Looking for something else? <Link to="/discover" style={styles.discoverLink}>Browse everything in Discover</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  main: { flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' },
  header: { padding: '40px 44px 14px' },
  headerEyebrow: { fontSize: 11.5, fontWeight: 700, color: colors.cyan, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8 },
  headerTitle: { fontSize: 34, fontWeight: 700, color: colors.text, fontFamily: fonts.display, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 13.5, color: colors.subtext, marginTop: 8, maxWidth: 560 },
  scrollArea: { flex: 1, overflowY: 'auto', padding: '24px 44px 50px' },
  sectionTitle: { fontSize: 18, fontWeight: 700, color: colors.text, fontFamily: fonts.display, marginBottom: 16 },
  cardGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 },
  promptCard: {
    background: 'rgba(255,255,255,0.035)',
    border: `1px solid ${colors.border}`,
    borderRadius: 18,
    padding: '20px 20px 18px',
    cursor: 'pointer',
  },
  cardTopRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  cardIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    color: '#08090d',
    fontWeight: 800,
    fontSize: 15,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: fonts.display,
  },
  usageBadge: {
    fontSize: 10,
    fontWeight: 700,
    color: colors.cyan,
    background: 'rgba(62,232,220,0.12)',
    padding: '4px 10px',
    borderRadius: 20,
  },
  cardTitle: { fontSize: 15.5, fontWeight: 700, color: colors.text, marginBottom: 4 },
  cardSubtitle: { fontSize: 12, color: colors.subtext, lineHeight: 1.5, minHeight: 34 },
  cardBtnRow: { display: 'flex', justifyContent: 'flex-end', marginTop: 14 },
  generateBtn: {
    width: 30,
    height: 30,
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.08)',
    color: colors.text,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
  },
  discoverPrompt: { marginTop: 32, fontSize: 13, color: colors.subtext },
  discoverLink: { color: colors.cyanSoft, fontWeight: 700 },
  emptyState: {
    maxWidth: 440,
    marginTop: 30,
    padding: '38px 32px',
    background: 'rgba(255,255,255,0.035)',
    border: `1px solid ${colors.border}`,
    borderRadius: 22,
    textAlign: 'center',
  },
  emptyIconRing: {
    width: 56,
    height: 56,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #3ee8dc, #8b7bf7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 18px',
    boxShadow: '0 10px 28px rgba(62,232,220,0.25)',
  },
  emptyIcon: { fontSize: 20, fontWeight: 800, color: '#08090d', fontFamily: fonts.display },
  emptyTitle: { fontSize: 17, fontWeight: 700, color: colors.text, marginBottom: 9, fontFamily: fonts.display },
  emptyText: { fontSize: 13, color: colors.subtext, lineHeight: 1.65, marginBottom: 24 },
  emptyBtn: {
    display: 'inline-block',
    padding: '12px 26px',
    borderRadius: 12,
    color: '#08090d',
    fontSize: 13,
    fontWeight: 700,
  },
}
