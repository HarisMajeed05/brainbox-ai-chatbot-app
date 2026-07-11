import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { FILTERS, CATEGORIES } from '../data/categories'
import { recordUsage } from '../data/usageTracker'
import { useAuth } from '../context/AuthContext'
import { colors, fonts } from '../styles'

const CATEGORY_ACCENTS = {
  social_media: 'linear-gradient(135deg, #3ee8dc, #4f9eff)',
  health: 'linear-gradient(135deg, #ff8a8a, #ff6bc0)',
  sports: 'linear-gradient(135deg, #ffcf6b, #ff9a4f)',
  music: 'linear-gradient(135deg, #8b7bf7, #c084fc)',
}

export default function Discover() {
  const [activeFilter, setActiveFilter] = useState('All')
  const navigate = useNavigate()
  const { user } = useAuth()

  const visibleCategories = CATEGORIES.filter(
    (c) => activeFilter === 'All' || c.filter === activeFilter
  )

  const openChat = (card, categoryKey) => {
    recordUsage(user?.id, categoryKey, card.title)
    navigate('/chat/new', { state: { prompt: card.prompt, category: categoryKey, title: card.subtitle } })
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />

      <div style={styles.main}>
        <div style={styles.header}>
          <div style={styles.headerEyebrow}>Explore</div>
          <div style={styles.headerTitle}>Discover</div>
          <div style={styles.headerSubtitle}>Every prompt BrainBox can help you with, browse by category</div>
        </div>

        <div style={styles.filterRow}>
          {FILTERS.map((f) => (
            <button
              key={f}
              className="tap"
              style={{
                ...styles.filterPill,
                background: activeFilter === f ? 'linear-gradient(135deg, #3ee8dc, #8b7bf7)' : 'rgba(255,255,255,0.04)',
                color: activeFilter === f ? '#08090d' : colors.subtext,
                border: activeFilter === f ? 'none' : `1px solid ${colors.border}`,
              }}
              onClick={() => setActiveFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div style={styles.scrollArea}>
          {visibleCategories.map((cat) => (
            <div key={cat.key} style={{ marginBottom: 40 }}>
              <div style={styles.sectionHeader}>
                <div style={{ ...styles.sectionDot, background: CATEGORY_ACCENTS[cat.key] }} />
                <div style={styles.sectionTitle}>{cat.title}</div>
              </div>
              <div className="stagger" style={styles.cardGrid}>
                {cat.cards.map((card) => (
                  <div key={card.title} className="tap glow-card" style={styles.promptCard} onClick={() => openChat(card, cat.key)}>
                    <div style={{ ...styles.cardIcon, background: CATEGORY_ACCENTS[cat.key] }}>
                      {card.title[0]}
                    </div>
                    <div style={styles.cardTitle}>{card.title}</div>
                    <div style={styles.cardSubtitle}>{card.subtitle}</div>
                    <div style={styles.cardBtnRow}>
                      <div style={styles.generateBtn}>&#8594;</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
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
  headerSubtitle: { fontSize: 13.5, color: colors.subtext, marginTop: 8 },
  filterRow: { display: 'flex', gap: 8, padding: '14px 44px' },
  filterPill: {
    padding: '9px 20px',
    borderRadius: 20,
    fontSize: 12.5,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  scrollArea: { flex: 1, overflowY: 'auto', padding: '14px 44px 50px' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 },
  sectionDot: { width: 8, height: 8, borderRadius: '50%' },
  sectionTitle: { fontSize: 18, fontWeight: 700, color: colors.text, fontFamily: fonts.display },
  cardGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 },
  promptCard: {
    background: 'rgba(255,255,255,0.035)',
    border: `1px solid ${colors.border}`,
    borderRadius: 18,
    padding: '20px 20px 18px',
    cursor: 'pointer',
  },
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
    marginBottom: 14,
    fontFamily: fonts.display,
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
}
