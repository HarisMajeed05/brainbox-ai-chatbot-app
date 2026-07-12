import { colors, fonts } from '../styles'

export default function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel }) {
  if (!open) return null

  return (
    <div style={styles.overlay} onClick={onCancel}>
      <div style={styles.modal} className="fade-in" onClick={(e) => e.stopPropagation()}>
        <div style={styles.title}>{title}</div>
        <div style={styles.message}>{message}</div>
        <div style={styles.actions}>
          <button className="tap" style={styles.cancelBtn} onClick={onCancel}>Cancel</button>
          <button
            className="tap"
            style={{ ...styles.confirmBtn, background: danger ? '#ff6b6b' : 'linear-gradient(135deg, #3ee8dc, #8b7bf7)', color: danger ? '#fff' : '#08090d' }}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.55)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    width: 380,
    background: '#12131b',
    border: `1px solid ${colors.border}`,
    borderRadius: 20,
    padding: '28px 26px',
    boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
  },
  title: { fontSize: 17, fontWeight: 700, color: colors.text, marginBottom: 10, fontFamily: fonts.display },
  message: { fontSize: 13.5, color: colors.subtext, lineHeight: 1.6, marginBottom: 24 },
  actions: { display: 'flex', gap: 10 },
  cancelBtn: {
    flex: 1,
    padding: '11px 0',
    borderRadius: 11,
    border: `1px solid ${colors.border}`,
    background: 'transparent',
    color: colors.text,
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  confirmBtn: {
    flex: 1,
    padding: '11px 0',
    borderRadius: 11,
    border: 'none',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
  },
}
