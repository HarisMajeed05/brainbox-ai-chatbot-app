import { useState, useRef, useEffect, useCallback } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import client from '../api/client'
import Sidebar from '../components/Sidebar'
import { colors } from '../styles'

const API_BASE = 'http://localhost:8000/api'

export default function Chat() {
  const { chatId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState(location.state?.title || 'Ai Assistant')
  const scrollRef = useRef(null)
  const isMountedRef = useRef(true)
  const autoSentRef = useRef(false)

  useEffect(() => {
    isMountedRef.current = true
    return () => { isMountedRef.current = false }
  }, [])

  const loadHistory = useCallback(async (id) => {
    if (!id) return
    try {
      const res = await client.get(`/chat/${id}/history`)
      if (!isMountedRef.current) return
      setMessages(res.data.messages.map((m) => ({ role: m.role, content: m.content })))
      setTitle(res.data.title || 'Ai Assistant')
    } catch (err) {
      console.error(err)
    }
  }, [])

  useEffect(() => {
    if (chatId && chatId !== 'new') {
      loadHistory(chatId)
    } else if (location.state?.prompt && !autoSentRef.current) {
      autoSentRef.current = true
      sendMessage(location.state.prompt, location.state.category)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId])

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text, category) => {
    const content = (text ?? message).trim()
    if (!content) return

    const realChatId = chatId && chatId !== 'new' ? chatId : null

    setMessages((prev) => [...prev, { role: 'user', content }])
    setMessage('')
    setLoading(true)
    setMessages((prev) => [...prev, { role: 'assistant', content: '', streaming: true }])

    const token = localStorage.getItem('token')
    let resolvedChatId = realChatId

    try {
      const res = await fetch(`${API_BASE}/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          message: content,
          chat_id: realChatId,
          category: category || null,
          title: !realChatId ? (location.state?.title || null) : null,
        }),
      })
      if (!res.ok || !res.body) throw new Error(`Server responded with status ${res.status}`)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (!isMountedRef.current) break
        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop()

        for (const part of parts) {
          const line = part.replace(/^data: /, '').trim()
          if (!line) continue
          const event = JSON.parse(line)

          if (event.type === 'chat_id') {
            resolvedChatId = event.chat_id
          } else if (event.type === 'token') {
            setMessages((prev) => {
              const next = [...prev]
              const last = next[next.length - 1]
              next[next.length - 1] = { ...last, content: last.content + event.text }
              return next
            })
          } else if (event.type === 'done') {
            setMessages((prev) => {
              const next = [...prev]
              const last = next[next.length - 1]
              next[next.length - 1] = { ...last, streaming: false }
              return next
            })
            if (!realChatId && resolvedChatId) {
              navigate(`/chat/${resolvedChatId}`, { replace: true })
            }
          } else if (event.type === 'error') {
            throw new Error(event.detail)
          }
        }
      }
    } catch (err) {
      console.error(err)
      if (isMountedRef.current) {
        if (err.message?.includes('401')) {
          setMessages((prev) => {
            const next = [...prev]
            next[next.length - 1] = {
              role: 'assistant',
              content: 'Your session has expired, please log out and log back in.',
              error: true,
            }
            return next
          })
        } else {
          setMessages((prev) => {
            const next = [...prev]
            next[next.length - 1] = { role: 'assistant', content: 'Something went wrong. Please try again.', error: true }
            return next
          })
        }
      }
    } finally {
      if (isMountedRef.current) setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: colors.bg }}>
      <Sidebar />

      <div style={styles.main}>
        <div style={styles.header}>
          <button className="tap" style={styles.backBtn} onClick={() => navigate('/assistant')}>&#8592;</button>
          <div style={styles.headerTitle}>{title}</div>
        </div>

        <div style={styles.chatArea}>
          <div style={styles.messageList}>
            {messages.map((m, i) => (
              <div key={i} className="msg-in" style={{ ...styles.row, justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div
                  style={{
                    ...styles.bubble,
                    ...(m.role === 'user' ? styles.bubbleUser : styles.bubbleAssistant),
                    ...(m.error ? { background: 'rgba(255,107,107,0.1)', color: '#ff8f8f', border: '1px solid rgba(255,107,107,0.25)' } : {}),
                  }}
                >
                  {m.content}
                  {m.streaming && <span className="typing-dot" style={{ marginLeft: 4 }} />}
                </div>
              </div>
            ))}
            <div ref={scrollRef} />
          </div>
        </div>

        <div style={styles.footer}>
          <div style={styles.inputBar}>
            <input
              className="input-glow"
              style={styles.input}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !loading && sendMessage()}
              placeholder="Send a message"
              disabled={loading}
            />
            <button
              className="tap btn-gradient"
              style={{ ...styles.sendBtn, opacity: loading || !message.trim() ? 0.5 : 1 }}
              onClick={() => sendMessage()}
              disabled={loading || !message.trim()}
            >
              &#8593;
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  main: { flex: 1, display: 'flex', flexDirection: 'column', height: '100vh' },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '22px 40px',
    borderBottom: `1px solid ${colors.border}`,
    background: 'rgba(255,255,255,0.02)',
    backdropFilter: 'blur(20px)',
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    border: `1px solid ${colors.border}`,
    background: 'rgba(255,255,255,0.04)',
    color: colors.text,
    cursor: 'pointer',
    fontSize: 15,
  },
  headerTitle: { fontSize: 17, fontWeight: 700, color: colors.text, lineHeight: 1.4, overflowWrap: 'break-word' },
  chatArea: { flex: 1, overflowY: 'auto', padding: '32px 40px' },
  messageList: { display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 760, margin: '0 auto' },
  row: { display: 'flex' },
  bubble: { maxWidth: '72%', padding: '14px 19px', borderRadius: 18, fontSize: 14.5, lineHeight: 1.6, whiteSpace: 'pre-wrap' },
  bubbleUser: {
    background: 'linear-gradient(135deg, #3ee8dc, #8b7bf7)',
    color: '#08090d',
    fontWeight: 500,
    borderBottomRightRadius: 4,
    boxShadow: '0 8px 24px rgba(62,232,220,0.16)',
  },
  bubbleAssistant: {
    background: 'rgba(255,255,255,0.04)',
    color: colors.text,
    border: `1px solid ${colors.border}`,
    borderBottomLeftRadius: 4,
    backdropFilter: 'blur(12px)',
  },
  footer: { padding: '18px 40px 26px', borderTop: `1px solid ${colors.border}`, background: 'rgba(255,255,255,0.02)' },
  inputBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    background: 'rgba(255,255,255,0.04)',
    border: `1px solid ${colors.border}`,
    borderRadius: 26,
    padding: '6px 6px 6px 20px',
    maxWidth: 760,
    margin: '0 auto',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  },
  input: { flex: 1, border: 'none', outline: 'none', background: 'transparent', color: colors.text, fontSize: 14.5, padding: '11px 0' },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: '50%',
    border: 'none',
    color: '#08090d',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    flexShrink: 0,
  },
}
