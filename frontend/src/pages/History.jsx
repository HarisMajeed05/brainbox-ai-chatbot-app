import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'
import Sidebar from '../components/Sidebar'
import ConfirmModal from '../components/ConfirmModal'
import { useToast } from '../context/ToastContext'
import { colors, fonts } from '../styles'

export default function History() {
  const [chats, setChats] = useState([])
  const [confirmState, setConfirmState] = useState({ open: false, chatId: null })
  const navigate = useNavigate()
  const { showToast } = useToast()

  useEffect(() => {
    client.get('/chat').then((res) => setChats(res.data)).catch(() => showToast('Could not load history', 'error'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const requestDelete = (e, chatId) => {
    e.stopPropagation()
    setConfirmState({ open: true, chatId })
  }

  const confirmDelete = async () => {
    const chatId = confirmState.chatId
    setConfirmState({ open: false, chatId: null })
    try {
      await client.delete(`/chat/${chatId}`)
      setChats((prev) => prev.filter((c) => c.id !== chatId))
      showToast('Chat deleted')
    } catch {
      showToast('Could not delete this chat', 'error')
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />

      <div style={styles.main}>
        <div style={styles.header}>
          <div style={styles.headerEyebrow}>Timeline</div>
          <div style={styles.headerTitle}>History</div>
          <div style={styles.headerSubtitle}>Every conversation you have had with BrainBox</div>
        </div>

        <div className="stagger" style={styles.list}>
          {chats.map((c) => (
            <div key={c.id} className="tap glow-card" style={styles.item} onClick={() => navigate(`/chat/${c.id}`)}>
              <div style={styles.itemDot} />
              <div style={{ flex: 1 }}>
                <div style={styles.itemTitle}>{c.title || 'Untitled chat'}</div>
                <div style={styles.itemMeta}>{new Date(c.created_at).toLocaleDateString()}</div>
              </div>
              <button style={styles.deleteBtn} onClick={(e) => requestDelete(e, c.id)}>Delete</button>
            </div>
          ))}
          {chats.length === 0 && <div style={styles.empty}>No conversations yet. Start one from the Assistant page.</div>}
        </div>
      </div>

      <ConfirmModal
        open={confirmState.open}
        title="Delete this chat?"
        message="This conversation will be permanently deleted. This cannot be undone."
        confirmLabel="Delete Chat"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setConfirmState({ open: false, chatId: null })}
      />
    </div>
  )
}

const styles = {
  main: { flex: 1, overflowY: 'auto' },
  header: { padding: '40px 44px 20px' },
  headerEyebrow: { fontSize: 11.5, fontWeight: 700, color: colors.cyan, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8 },
  headerTitle: { fontSize: 34, fontWeight: 700, color: colors.text, fontFamily: fonts.display, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 13.5, color: colors.subtext, marginTop: 8 },
  list: { padding: '10px 44px 44px', maxWidth: 700 },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '17px 20px',
    background: 'rgba(255,255,255,0.035)',
    border: `1px solid ${colors.border}`,
    borderRadius: 16,
    marginBottom: 10,
    cursor: 'pointer',
  },
  itemDot: { width: 8, height: 8, borderRadius: '50%', background: 'linear-gradient(135deg, #3ee8dc, #8b7bf7)', flexShrink: 0 },
  itemTitle: { fontSize: 14, fontWeight: 600, color: colors.text },
  itemMeta: { fontSize: 11.5, color: colors.subtext, marginTop: 3 },
  deleteBtn: { background: 'none', border: 'none', color: colors.faint, fontSize: 12.5, cursor: 'pointer' },
  empty: { textAlign: 'center', color: colors.subtext, fontSize: 13.5, padding: '60px 20px' },
}
