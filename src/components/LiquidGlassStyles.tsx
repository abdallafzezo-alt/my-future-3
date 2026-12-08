export function LiquidGlassStyles() {
  return (
    <style id="mostaqbalak-liquid-glass">{`
      :root,
      html.dark {
        --lg-bg: #0B0B14;
        --lg-text: #FFFFFF;
        --lg-text-muted: rgba(255, 255, 255, 0.72);
        --lg-glass: rgba(255, 255, 255, 0.09);
        --lg-glass-soft: rgba(255, 255, 255, 0.06);
        --lg-glass-fallback: rgba(18, 18, 34, 0.93);
        --lg-border: rgba(255, 255, 255, 0.19);
        --lg-highlight: rgba(255, 255, 255, 0.28);
        --lg-shadow: 0 20px 48px -12px rgba(0, 0, 0, 0.72), 0 0 28px -12px rgba(0, 217, 245, 0.22);

        --lg-grad-primary: linear-gradient(135deg, #00F5A0 0%, #00D9F5 100%);
        --lg-grad-secondary: linear-gradient(135deg, #B6FF00 0%, #00F5A0 50%, #00B8FF 100%);
        --lg-grad-center: linear-gradient(135deg, #00D9F5 0%, #7C5CFF 52%, #FF2D95 100%);
        --lg-grad-gold: linear-gradient(135deg, #FFE600 0%, #00F5A0 100%);
        --lg-grad-progress: linear-gradient(90deg, #B6FF00 0%, #00F5A0 48%, #00D9F5 100%);
        --lg-grad-trans: linear-gradient(135deg, #FFE600 0%, #00F5A0 100%);
        --lg-btn-ink: #071018;
      }

      html.light {
        --lg-bg: #F2F2F7;
        --lg-text: #1D1D1F;
        --lg-text-muted: rgba(29, 29, 31, 0.72);
        --lg-glass: rgba(255, 255, 255, 0.62);
        --lg-glass-soft: rgba(255, 255, 255, 0.50);
        --lg-glass-fallback: rgba(255, 255, 255, 0.94);
        --lg-border: rgba(255, 255, 255, 0.78);
        --lg-highlight: rgba(255, 255, 255, 0.96);
        --lg-shadow: 0 18px 40px -12px rgba(29, 29, 31, 0.14), 0 4px 16px -4px rgba(124, 92, 255, 0.14);

        --lg-grad-primary: linear-gradient(135deg, #00D9F5 0%, #7C5CFF 100%);
        --lg-grad-secondary: linear-gradient(135deg, #00F5A0 0%, #FFE600 50%, #FF7A18 100%);
        --lg-grad-center: linear-gradient(135deg, #7C5CFF 0%, #FF2D95 52%, #FFB020 100%);
        --lg-grad-gold: linear-gradient(135deg, #FF2D95 0%, #FFB020 100%);
        --lg-grad-progress: linear-gradient(90deg, #00D9F5 0%, #7C5CFF 52%, #FF2D95 100%);
        --lg-grad-trans: linear-gradient(135deg, #5530D4 0%, #C4146B 52%, #C95B00 100%);
        --lg-btn-ink: #FFFFFF;
      }

      html,
      body {
        background-color: var(--lg-bg);
        color: var(--lg-text);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Tahoma, Arial, sans-serif;
        overflow-x: hidden;
        transition: background-color 0.3s ease, color 0.3s ease;
      }

      .font-display {
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Tahoma, Arial, sans-serif;
        letter-spacing: -0.015em;
      }

      .font-mono-num {
        font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }

      .lg-canvas {
        background-color: var(--lg-bg);
        color: var(--lg-text);
        position: relative;
      }

      .glass-panel,
      .lg-glass {
        background: var(--lg-glass);
        backdrop-filter: blur(24px) saturate(180%);
        -webkit-backdrop-filter: blur(24px) saturate(180%);
        border: 1px solid var(--lg-border);
        box-shadow:
          inset 0 1px 0 0 var(--lg-highlight),
          var(--lg-shadow);
      }

      .glass-card-soft,
      .lg-glass-soft {
        background: var(--lg-glass-soft);
        backdrop-filter: blur(24px) saturate(180%);
        -webkit-backdrop-filter: blur(24px) saturate(180%);
        border: 1px solid var(--lg-border);
        box-shadow:
          inset 0 1px 0 0 var(--lg-highlight),
          0 8px 24px -10px rgba(0, 0, 0, 0.16);
      }

      .lg-header,
      .lg-bottom-bar {
        background: var(--lg-glass);
        backdrop-filter: blur(24px) saturate(180%);
        -webkit-backdrop-filter: blur(24px) saturate(180%);
        border-color: var(--lg-border);
        box-shadow:
          inset 0 1px 0 0 var(--lg-highlight),
          var(--lg-shadow);
      }

      @supports not ((backdrop-filter: blur(24px)) or (-webkit-backdrop-filter: blur(24px))) {
        .glass-panel,
        .lg-glass,
        .glass-card-soft,
        .lg-glass-soft,
        .lg-header,
        .lg-bottom-bar {
          background: var(--lg-glass-fallback);
        }
      }

      .lg-btn-primary {
        background-image: var(--lg-grad-primary);
        color: var(--lg-btn-ink);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 12px 28px -8px rgba(0, 217, 245, 0.45);
      }

      .lg-btn-secondary {
        background-image: var(--lg-grad-secondary);
        color: #0B1218;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 12px 26px -8px rgba(0, 245, 160, 0.36);
      }

      .lg-btn-center {
        background-image: var(--lg-grad-center);
        color: #FFFFFF;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 10px 28px -4px rgba(124, 92, 255, 0.62), 0 0 22px rgba(255, 45, 149, 0.35);
      }

      .lg-btn-gold {
        background-image: var(--lg-grad-gold);
        color: var(--lg-btn-ink);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 12px 28px -8px rgba(255, 176, 32, 0.44);
      }

      .lg-progress-fill {
        background-image: var(--lg-grad-progress);
      }

      .lg-text-trans {
        background-image: var(--lg-grad-trans);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      .lg-text-accent {
        background-image: var(--lg-grad-primary);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      html.light .lg-text-accent {
        background-image: linear-gradient(135deg, #0077B6 0%, #5A36E0 100%);
      }

      html.light .text-white {
        color: #1D1D1F;
      }

      html.light .text-slate-200,
      html.light .text-slate-300 {
        color: #3A3A44;
      }

      html.light .text-slate-400 {
        color: #636370;
      }

      html.light .lg-keep-white {
        color: #FFFFFF !important;
      }

      html.light .lg-keep-dark {
        color: #1D1D1F !important;
      }

      .neon-btn {
        transition: transform 0.16s ease, box-shadow 0.2s ease, filter 0.2s ease;
      }
      .neon-btn:hover {
        filter: brightness(1.06);
      }
      .neon-btn:active {
        transform: scale(0.96);
      }

      @keyframes lg-float-orb {
        0%, 100% {
          transform: translate3d(0px, 0px, 0px) scale(1);
        }
        50% {
          transform: translate3d(12px, -18px, 0px) scale(1.06);
        }
      }

      @keyframes float-particle {
        0%, 100% {
          transform: translateY(0px) translateX(0px);
          opacity: 0.28;
        }
        50% {
          transform: translateY(-14px) translateX(6px);
          opacity: 0.78;
        }
      }

      .lg-ambient-orb {
        animation: lg-float-orb 11s ease-in-out infinite;
      }

      .cosmic-particle {
        animation: float-particle 5.5s ease-in-out infinite;
      }

      .reduce-motion *,
      .reduce-motion *::before,
      .reduce-motion *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }

      ::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }
      ::-webkit-scrollbar-track {
        background: transparent;
      }
      ::-webkit-scrollbar-thumb {
        background: rgba(124, 92, 255, 0.38);
        border-radius: 999px;
      }
    `}</style>
  );
}
