import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { LocaleStrings } from '../i18n/locales';
import { soundEngine } from '../utils/sound';

interface SplashViewProps {
  t: LocaleStrings;
  progress: number;
  startupSoundEnabled: boolean;
  reduceMotion?: boolean;
}

const GOLDEN_PARTICLES = [
  { x: -130, y: -115, size: 6, delay: 0.25, color: '#FFC247' },
  { x: 138, y: -96, size: 5, delay: 0.35, color: '#32B8FF' },
  { x: -152, y: 24, size: 7, delay: 0.45, color: '#FFC247' },
  { x: 148, y: 36, size: 6, delay: 0.3, color: '#7255E8' },
  { x: -88, y: 122, size: 5, delay: 0.55, color: '#FFC247' },
  { x: 96, y: 118, size: 7, delay: 0.4, color: '#35D6A0' },
  { x: -42, y: -148, size: 5, delay: 0.5, color: '#FFC247' },
  { x: 48, y: -140, size: 6, delay: 0.6, color: '#32B8FF' },
];

export function SplashView({
  t,
  progress,
  startupSoundEnabled,
  reduceMotion = false,
}: SplashViewProps) {
  const [pulsePhase, setPulsePhase] = useState(0);

  useEffect(() => {
    soundEngine.startupIntro(startupSoundEnabled);
  }, [startupSoundEnabled]);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => {
      setPulsePhase((p) => (p + 1) % 3);
    }, 950);
    return () => clearInterval(timer);
  }, [reduceMotion]);

  const pulseGlow =
    pulsePhase === 0
      ? 'rgba(50, 184, 255, 0.52)'
      : pulsePhase === 1
      ? 'rgba(114, 85, 232, 0.58)'
      : 'rgba(255, 194, 71, 0.55)';

  return (
    <div
      onClick={() => soundEngine.startupIntro(startupSoundEnabled)}
      className="h-[100dvh] w-full bg-[#101027] flex flex-col items-center justify-center p-5 relative overflow-hidden select-none"
    >
      {/* Layer 1: Separate Vertical London-Inspired Cosmic Background Asset */}
      <motion.img
        src="/assets/splash/splash_london_bg.jpg"
        alt="London Cosmic Skyline"
        initial={reduceMotion ? false : { opacity: 0, scale: 1.08 }}
        animate={{ opacity: 0.92, scale: 1 }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Contrast Scrim & Dynamic Blue/Purple/Gold Energy Wash */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#101027]/72 via-[#101027]/45 to-[#101027]/92 pointer-events-none" />

      {/* Center Stage: Logo + Golden Arrow Glow + Floating Particles + Animated Brand Text */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-md w-full space-y-5">
        <div className="relative flex items-center justify-center">
          {/* Alternating Blue / Purple / Gold Aura Pulse */}
          <motion.div
            animate={
              reduceMotion
                ? { opacity: 0.65, scale: 1 }
                : { opacity: [0.45, 0.9, 0.45], scale: [0.95, 1.16, 0.95] }
            }
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-56 h-56 sm:w-64 sm:h-64 rounded-full blur-2xl absolute pointer-events-none transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${pulseGlow} 0%, transparent 72%)`,
            }}
          />

          {/* Orbiting Energy Ring */}
          {!reduceMotion && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: [0.35, 0.75, 0.35], scale: [1, 1.08, 1], rotate: 360 }}
              transition={{
                opacity: { duration: 2.4, repeat: Infinity },
                scale: { duration: 2.4, repeat: Infinity },
                rotate: { duration: 10, repeat: Infinity, ease: 'linear' },
              }}
              className="absolute w-52 h-52 sm:w-60 sm:h-60 rounded-full border border-[#FFC247]/45 pointer-events-none"
            />
          )}

          {/* Golden Particle Stars Surrounding Logo */}
          {!reduceMotion &&
            GOLDEN_PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{
                  opacity: [0, 1, 0.35, 1],
                  scale: [0.5, 1.25, 0.85, 1.1],
                  x: p.x,
                  y: [p.y, p.y - 12, p.y],
                }}
                transition={{
                  duration: 2.3,
                  delay: p.delay,
                  repeat: Infinity,
                  repeatType: 'reverse',
                }}
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                  boxShadow: `0 0 12px ${p.color}`,
                }}
              />
            ))}

          {/* Layer 2: Separate Transparent Logo PNG with 3D Zoom Entrance */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.72, rotateX: 18 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            transition={{ duration: 1.0, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center"
          >
            <img
              src="/assets/splash/splash_mostaqbalak_logo.png"
              alt="Mostaqbalak Logo"
              className="w-full h-full object-contain drop-shadow-[0_14px_30px_rgba(16,16,39,0.9)]"
            />
            {/* Luminous Shimmer Sweep Over the Golden Arrow */}
            {!reduceMotion && (
              <motion.div
                initial={{ opacity: 0, x: -30, y: 20 }}
                animate={{ opacity: [0, 0.9, 0], x: [0, 42, 65], y: [0, -34, -52] }}
                transition={{ duration: 1.5, delay: 1.1, repeat: Infinity, repeatDelay: 0.8 }}
                className="absolute right-3 top-10 w-10 h-10 rounded-full bg-[#FFC247]/65 blur-md pointer-events-none"
              />
            )}
          </motion.div>
        </div>

        {/* Animated Typography: App Name + Hero Tagline + Localized Subtitle */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.9 }}
          className="space-y-1.5"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight bg-gradient-to-r from-white via-[#32B8FF] to-[#FFC247] bg-clip-text text-transparent">
            Mostaqbalak · مستقبلك
          </h1>
          <p className="text-base sm:text-lg font-extrabold text-[#FFC247] drop-shadow">
            Your Future Starts Here!
          </p>
          <p className="text-xs sm:text-sm font-semibold text-slate-200">
            {t.taglineSub} · Your Future in 5000 English Sentences
          </p>
        </motion.div>

        {/* Sleek Smooth Progress Indicator */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.1 }}
          className="w-full max-w-xs space-y-1.5 pt-1"
        >
          <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden p-0.5 backdrop-blur-sm border border-white/15">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#7255E8] via-[#32B8FF] to-[#FFC247]"
              initial={{ width: '10%' }}
              animate={{ width: `${Math.min(100, progress)}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <p className="text-[11px] font-mono-num text-slate-300">
            5000 Everyday English Sentences · {Math.min(100, progress)}%
          </p>
        </motion.div>
      </div>
    </div>
  );
}
