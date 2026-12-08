import { motion, AnimatePresence } from 'motion/react';
import { OrbState, ThemeMode } from '../types';

interface HolographicOrbProps {
  state: OrbState;
  audioLevel?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  message?: string;
  theme?: ThemeMode;
  reduceMotion?: boolean;
  onTap?: () => void;
}

const PARTICLE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export function HolographicOrb({
  state,
  audioLevel = 0,
  size = 'md',
  message,
  theme = 'dark',
  reduceMotion = false,
  onTap,
}: HolographicOrbProps) {
  const isLight = theme === 'light';
  const dims =
    size === 'xs'
      ? 'w-11 h-11'
      : size === 'sm'
      ? 'w-16 h-16'
      : size === 'lg'
      ? 'w-32 h-32 sm:w-36 sm:h-36'
      : 'w-24 h-24 sm:w-28 sm:h-28';

  const reactiveScale =
    state === 'LISTENING' || state === 'SPEAKING'
      ? 1 + Math.min(0.22, audioLevel * 0.24)
      : state === 'CELEBRATION'
      ? 1.08
      : 1;

  const coreColors =
    state === 'CELEBRATION'
      ? 'from-[#FFE600] via-[#00F5A0] to-[#00D9F5]'
      : state === 'SUCCESS'
      ? 'from-[#00F5A0] via-[#00D9F5] to-[#7C5CFF]'
      : state === 'ERROR'
      ? 'from-[#FF2D95] via-[#FF7A18] to-[#7C5CFF]'
      : isLight
      ? 'from-[#7C5CFF] via-[#FF2D95] to-[#FFB020]'
      : 'from-[#00D9F5] via-[#7C5CFF] to-[#FF2D95]';

  const glowColor =
    state === 'CELEBRATION'
      ? 'rgba(0, 245, 160, 0.72)'
      : state === 'SUCCESS'
      ? 'rgba(0, 217, 245, 0.6)'
      : state === 'ERROR'
      ? 'rgba(255, 45, 149, 0.58)'
      : isLight
      ? 'rgba(124, 92, 255, 0.45)'
      : 'rgba(0, 217, 245, 0.56)';

  const showFace = size !== 'xs';
  const isSuccessLike = state === 'SUCCESS' || state === 'CELEBRATION';

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <div
        onClick={onTap}
        className={`relative flex items-center justify-center ${dims} ${
          onTap ? 'cursor-pointer' : ''
        }`}
      >
        {/* Outer Ambient Glow */}
        <motion.div
          animate={
            reduceMotion
              ? { scale: 1, opacity: 0.75 }
              : {
                  scale:
                    state === 'LISTENING' || state === 'SPEAKING'
                      ? reactiveScale * 1.15
                      : state === 'CELEBRATION'
                      ? [1, 1.48, 1.2]
                      : state === 'SUCCESS'
                      ? [1, 1.32, 1.1]
                      : [1, 1.1, 1],
                  opacity: state === 'IDLE' ? [0.55, 0.85, 0.55] : 0.95,
                }
          }
          transition={{
            duration: state === 'IDLE' ? 3.2 : state === 'CELEBRATION' ? 0.8 : 0.25,
            repeat: state === 'IDLE' || state === 'CELEBRATION' ? Infinity : 0,
          }}
          className="absolute inset-0 rounded-full blur-xl pointer-events-none"
          style={{ background: `radial-gradient(circle, ${glowColor} 0%, transparent 72%)` }}
        />

        {/* Expanding Shockwave Ring for CELEBRATION */}
        {size !== 'xs' && state === 'CELEBRATION' && !reduceMotion && (
          <motion.div
            animate={{ scale: [1, 1.75], opacity: [0.85, 0] }}
            transition={{ duration: 1.15, repeat: Infinity, ease: 'easeOut' }}
            className="absolute inset-0 rounded-full border-2 border-[#00F5A0] pointer-events-none"
          />
        )}

        {/* Concentric Energy Rings */}
        {size !== 'xs' && (
          <>
            <motion.div
              animate={
                reduceMotion
                  ? { scale: 1 }
                  : {
                      scale:
                        state === 'SPEAKING'
                          ? 1.04 + audioLevel * 0.28
                          : state === 'CELEBRATION'
                          ? [1.05, 1.32, 1.05]
                          : state === 'ERROR'
                          ? [1, 1.12, 1]
                          : [1, 1.08, 1],
                      rotate: state === 'THINKING' || state === 'CELEBRATION' ? 360 : 0,
                    }
              }
              transition={
                reduceMotion
                  ? { duration: 0.1 }
                  : state === 'THINKING' || state === 'CELEBRATION'
                  ? { duration: state === 'CELEBRATION' ? 2.2 : 4, repeat: Infinity, ease: 'linear' }
                  : state === 'SPEAKING'
                  ? { duration: 0.12 }
                  : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
              }
              className={`absolute -inset-2 rounded-full border pointer-events-none ${
                state === 'CELEBRATION'
                  ? 'border-[#00F5A0] border-2'
                  : state === 'SUCCESS'
                  ? 'border-[#00D9F5]/80'
                  : state === 'ERROR'
                  ? 'border-[#FF2D95]/75'
                  : isLight
                  ? 'border-[#7C5CFF]/55'
                  : 'border-[#00D9F5]/60'
              }`}
            />

            <motion.div
              animate={
                reduceMotion
                  ? { scale: 1 }
                  : {
                      scale:
                        state === 'CELEBRATION'
                          ? [1.1, 1.45, 1.15]
                          : state === 'SUCCESS'
                          ? [1.05, 1.35, 1.1]
                          : [1.06, 1.15, 1.06],
                      rotate: state === 'THINKING' || state === 'CELEBRATION' ? -360 : 0,
                    }
              }
              transition={
                reduceMotion
                  ? { duration: 0.1 }
                  : state === 'THINKING' || state === 'CELEBRATION'
                  ? { duration: state === 'CELEBRATION' ? 3 : 5.5, repeat: Infinity, ease: 'linear' }
                  : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
              }
              className={`absolute -inset-4 rounded-full border border-dashed pointer-events-none ${
                state === 'CELEBRATION'
                  ? 'border-[#FFE600]/80'
                  : isLight
                  ? 'border-[#FF2D95]/45'
                  : 'border-[#00F5A0]/45'
              }`}
            />
          </>
        )}

        {/* Rotating Orbiting Particles */}
        {size !== 'xs' &&
          !reduceMotion &&
          (state === 'THINKING' || state === 'SUCCESS' || state === 'CELEBRATION' || state === 'IDLE') && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration:
                  state === 'CELEBRATION'
                    ? 2.2
                    : state === 'THINKING'
                    ? 2.4
                    : state === 'SUCCESS'
                    ? 3.2
                    : 12,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="absolute -inset-3 pointer-events-none"
            >
              {PARTICLE_ANGLES.map((deg, idx) => (
                <span
                  key={deg}
                  className="absolute top-1/2 left-1/2"
                  style={{
                    transform: `rotate(${deg}deg) translateY(-${
                      size === 'lg' ? 68 : size === 'md' ? 52 : 34
                    }px)`,
                  }}
                >
                  {state === 'CELEBRATION' ? (
                    <span className="block text-[11px] leading-none text-[#FFE600] drop-shadow-[0_0_6px_#FFE600]">
                      ★
                    </span>
                  ) : (
                    <span
                      className={`block rounded-full ${
                        idx % 2 === 0
                          ? 'w-1.5 h-1.5 bg-[#00D9F5] shadow-[0_0_6px_#00D9F5]'
                          : 'w-1.5 h-1.5 bg-[#FF2D95] shadow-[0_0_6px_#FF2D95]'
                      }`}
                    />
                  )}
                </span>
              ))}
            </motion.div>
          )}

        {/* Liquid Glass Sphere Core */}
        <motion.div
          animate={
            reduceMotion
              ? { scale: 1, y: 0 }
              : {
                  scale: reactiveScale,
                  y: state === 'IDLE' ? [0, -4, 0] : state === 'CELEBRATION' ? [0, -6, 0] : 0,
                }
          }
          transition={
            reduceMotion
              ? { duration: 0.1 }
              : state === 'IDLE'
              ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
              : state === 'CELEBRATION'
              ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.12 }
          }
          className={`relative w-full h-full rounded-full p-[2.5px] bg-gradient-to-tr ${coreColors} shadow-[0_0_32px_rgba(124,92,255,0.45)]`}
        >
          <div
            className={`w-full h-full rounded-full backdrop-blur-xl relative overflow-hidden flex items-center justify-center border ${
              isLight
                ? 'bg-[#1D1A3B]/88 border-white/75'
                : 'bg-[#0B0B14]/78 border-white/30'
            }`}
          >
            {/* Inner holographic plasma swirl */}
            <motion.div
              animate={reduceMotion ? {} : { rotate: [0, 360] }}
              transition={{ duration: state === 'CELEBRATION' ? 3.5 : 9, repeat: Infinity, ease: 'linear' }}
              className={`absolute inset-1 rounded-full opacity-75 bg-gradient-to-tr ${coreColors} blur-md`}
            />

            {/* Top glass specular highlight */}
            <div className="absolute top-1.5 left-1/4 right-1/4 h-1/4 rounded-full bg-white/35 blur-[2px] pointer-events-none" />

            {/* Expressive Robot Face */}
            {showFace ? (
              <div className="relative z-10 flex flex-col items-center justify-center gap-1.5">
                <div className="flex items-center gap-3">
                  {[0, 1].map((eye) => (
                    <motion.div
                      key={eye}
                      animate={
                        isSuccessLike
                          ? { scaleY: 0.55, scaleX: 1.2 }
                          : state === 'ERROR'
                          ? { rotate: eye === 0 ? 14 : -14, scaleY: 0.75 }
                          : state === 'IDLE' && !reduceMotion
                          ? { scaleY: [1, 1, 0.15, 1, 1] }
                          : { scaleY: 1 }
                      }
                      transition={
                        state === 'IDLE' && !reduceMotion
                          ? { duration: 4.5, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] }
                          : { duration: 0.2 }
                      }
                      className={`${size === 'sm' ? 'w-2 h-2.5' : 'w-3 h-4'} rounded-full ${
                        isSuccessLike
                          ? 'bg-[#FFE600] shadow-[0_0_12px_#FFE600]'
                          : state === 'ERROR'
                          ? 'bg-[#FF7A18] shadow-[0_0_8px_#FF7A18]'
                          : 'bg-white shadow-[0_0_10px_#00D9F5]'
                      }`}
                    />
                  ))}
                </div>

                {state === 'SPEAKING' || state === 'LISTENING' ? (
                  <motion.div
                    animate={{
                      scaleY: 0.6 + audioLevel * 1.4,
                      scaleX: 0.9 + audioLevel * 0.35,
                    }}
                    transition={{ duration: 0.08 }}
                    className={`${
                      size === 'sm' ? 'w-4 h-1.5' : 'w-6 h-2'
                    } rounded-full bg-[#00F5A0] shadow-[0_0_8px_#00F5A0]`}
                  />
                ) : isSuccessLike ? (
                  <div className="w-6 h-3 border-b-[3px] border-[#FFE600] rounded-b-full" />
                ) : state === 'ERROR' ? (
                  <div className="w-5 h-2 border-t-[2.5px] border-[#FF7A18] rounded-t-full mt-1" />
                ) : (
                  <div className="w-5 h-1.5 rounded-full bg-white/85" />
                )}
              </div>
            ) : (
              <div className="relative z-10 flex items-center gap-1">
                <span className="w-1.5 h-2 rounded-full bg-white shadow-[0_0_6px_#00D9F5]" />
                <span className="w-1.5 h-2 rounded-full bg-white shadow-[0_0_6px_#00D9F5]" />
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Speech Message Bubble */}
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="glass-card-soft rounded-3xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed max-w-md text-center"
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
