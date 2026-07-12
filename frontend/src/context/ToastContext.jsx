import { createContext, useContext, useState, useCallback } from 'react'
import { colors } from '../styles'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3800)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={styles.stack}>
        {toasts.map((t) => (
          <div key={t.id} className="msg-in" style={{ ...styles.toast, ...(t.type === 'error' ? styles.toastError : styles.toastSuccess) }}>
            <div style={styles.dot} />
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

const styles = {
  stack: {
    position: 'fixed',
    bottom: 24,
    right: 24,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    zIndex: 999,
  },
  toast: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '13px 18px',
    borderRadius: 12,
    fontSize: 13,
    fontWeight: 600,
    background: 'rgba(20,21,29,0.92)',
    backdropFilter: 'blur(16px)',
    border: `1px solid ${colors.border}`,
    boxShadow: '0 12px 30px rgba(0,0,0,0.4)',
    minWidth: 240,
  },
  toastSuccess: { color: '#7ce8a4' },
  toastError: { color: '#ff8f8f' },
  dot: { width: 7, height: 7, borderRadius: '50%', background: 'currentColor', flexShrink: 0 },
}
