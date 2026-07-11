import { colors, fonts } from './styles'

export const authStyle = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  wrap: {
    width: 420,
    background: 'rgba(255,255,255,0.045)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    borderRadius: 24,
    border: `1px solid ${colors.border}`,
    boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
    padding: '46px 40px',
    position: 'relative',
    zIndex: 2,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    background: 'linear-gradient(135deg, #3ee8dc, #8b7bf7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 24,
    fontWeight: 800,
    color: '#08090d',
    fontFamily: fonts.display,
    margin: '0 auto 22px',
    boxShadow: '0 10px 30px rgba(62,232,220,0.28)',
  },
  title: { textAlign: 'center', fontSize: 26, fontWeight: 700, color: colors.text, marginBottom: 6, fontFamily: fonts.display },
  subtitle: { textAlign: 'center', fontSize: 13.5, color: colors.subtext, marginBottom: 32 },
  label: { fontSize: 11, fontWeight: 700, color: colors.subtext, marginBottom: 7, display: 'block', letterSpacing: 0.4, textTransform: 'uppercase' },
  input: {
    width: '100%',
    padding: '13px 16px',
    borderRadius: 12,
    border: `1px solid ${colors.border}`,
    fontSize: 14,
    marginBottom: 18,
    outline: 'none',
    background: 'rgba(255,255,255,0.04)',
    color: colors.text,
    fontFamily: fonts.body,
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  },
  button: {
    width: '100%',
    padding: '15px 0',
    borderRadius: 12,
    border: 'none',
    color: '#08090d',
    fontSize: 14.5,
    fontWeight: 700,
    cursor: 'pointer',
    marginTop: 8,
  },
  error: {
    background: 'rgba(255,107,107,0.1)',
    color: '#ff8f8f',
    border: '1px solid rgba(255,107,107,0.25)',
    fontSize: 12.5,
    padding: '10px 14px',
    borderRadius: 10,
    marginBottom: 18,
  },
  switchText: { textAlign: 'center', fontSize: 13, color: colors.subtext, marginTop: 26 },
  switchLink: { color: colors.cyanSoft, fontWeight: 700 },
}

export const heroBlobs = (
  <>
    <div style={{ position: 'absolute', top: '-10%', left: '5%', width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(62,232,220,0.25), transparent 70%)', filter: 'blur(40px)', zIndex: 0 }} className="float" />
    <div style={{ position: 'absolute', bottom: '-15%', right: '8%', width: 480, height: 480, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,123,247,0.25), transparent 70%)', filter: 'blur(50px)', zIndex: 0 }} className="float" />
  </>
)
