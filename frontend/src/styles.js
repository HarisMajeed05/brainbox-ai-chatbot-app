export const fonts = {
  display: "'Space Grotesk', 'Inter', sans-serif",
  body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
}

export const colors = {
  bg: '#08090d',
  bgElevated: '#0e0f16',
  panel: 'rgba(255, 255, 255, 0.045)',
  panelSolid: '#12131b',
  border: 'rgba(255, 255, 255, 0.09)',
  borderStrong: 'rgba(255, 255, 255, 0.16)',
  text: '#f4f5f8',
  subtext: '#9096a4',
  faint: '#5a6070',
  cyan: '#3ee8dc',
  cyanSoft: '#8ff5ec',
  violet: '#8b7bf7',
  amber: '#f7c873',
  danger: '#ff6b6b',
  success: '#4ade80',
  gradientBrand: 'linear-gradient(135deg, #3ee8dc 0%, #8b7bf7 100%)',
  gradientBrandSoft: 'linear-gradient(135deg, rgba(62,232,220,0.16) 0%, rgba(139,123,247,0.16) 100%)',
  navyPanel: '#12131b',
  navyBorder: 'rgba(255, 255, 255, 0.09)',
}

export const glass = {
  background: colors.panel,
  border: `1px solid ${colors.border}`,
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
}

export const globalCss = `
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: ${fonts.body};
    background: ${colors.bg};
    color: ${colors.text};
    min-height: 100vh;
    background-image:
      radial-gradient(circle at 12% 8%, rgba(62,232,220,0.14) 0%, transparent 38%),
      radial-gradient(circle at 88% 18%, rgba(139,123,247,0.14) 0%, transparent 40%),
      radial-gradient(circle at 50% 92%, rgba(62,232,220,0.08) 0%, transparent 45%);
    background-attachment: fixed;
  }
  ::placeholder { color: ${colors.faint}; }
  a { color: inherit; text-decoration: none; }
  ::-webkit-scrollbar { width: 8px; height: 8px; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.14); border-radius: 8px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.22); }
  ::-webkit-scrollbar-track { background: transparent; }
  ::selection { background: rgba(62,232,220,0.3); }

  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes floatSlow {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-6px); }
  }
  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .msg-in { animation: fadeInUp 0.32s cubic-bezier(0.16, 1, 0.3, 1); }
  .fade-in { animation: fadeIn 0.4s ease; }
  .float { animation: floatSlow 4s ease-in-out infinite; }

  .stagger > * { animation: fadeInUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
  .stagger > *:nth-child(1) { animation-delay: 0.02s; }
  .stagger > *:nth-child(2) { animation-delay: 0.06s; }
  .stagger > *:nth-child(3) { animation-delay: 0.1s; }
  .stagger > *:nth-child(4) { animation-delay: 0.14s; }
  .stagger > *:nth-child(5) { animation-delay: 0.18s; }
  .stagger > *:nth-child(6) { animation-delay: 0.22s; }
  .stagger > *:nth-child(7) { animation-delay: 0.26s; }
  .stagger > *:nth-child(8) { animation-delay: 0.3s; }
  .stagger > *:nth-child(n+9) { animation-delay: 0.34s; }

  .typing-dot {
    display: inline-block;
    width: 5px;
    height: 5px;
    margin: 0 2px;
    border-radius: 50%;
    background: #3ee8dc;
    animation: bounce 1.2s infinite ease-in-out;
  }
  .typing-dot:nth-child(2) { animation-delay: 0.15s; }
  .typing-dot:nth-child(3) { animation-delay: 0.3s; }
  @keyframes bounce {
    0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
    30% { transform: translateY(-4px); opacity: 1; }
  }

  .tap { transition: transform 0.15s cubic-bezier(0.16, 1, 0.3, 1); }
  .tap:active { transform: scale(0.96); }

  .glow-card {
    position: relative;
    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s ease, box-shadow 0.25s ease;
  }
  .glow-card::before {
    content: '';
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    padding: 1px;
    background: linear-gradient(135deg, #3ee8dc, #8b7bf7);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    opacity: 0;
    transition: opacity 0.25s ease;
    pointer-events: none;
  }
  .glow-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 16px 40px rgba(0,0,0,0.45), 0 0 0 1px rgba(62,232,220,0.15);
  }
  .glow-card:hover::before { opacity: 1; }

  .nav-link { transition: background 0.18s ease, color 0.18s ease; }
  .nav-link:hover { background: rgba(255,255,255,0.06) !important; color: #f4f5f8 !important; }

  .btn-gradient {
    background: linear-gradient(135deg, #3ee8dc 0%, #8b7bf7 100%);
    transition: filter 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
    box-shadow: 0 8px 24px rgba(62,232,220,0.18);
  }
  .btn-gradient:hover { filter: brightness(1.08); box-shadow: 0 10px 30px rgba(62,232,220,0.28); }
  .btn-gradient:active { transform: scale(0.98); }

  .input-glow:focus { border-color: rgba(62,232,220,0.5) !important; box-shadow: 0 0 0 3px rgba(62,232,220,0.12); }

  .skeleton {
    background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.09) 37%, rgba(255,255,255,0.04) 63%);
    background-size: 400% 100%;
    animation: shimmer 1.6s ease infinite;
  }
`
