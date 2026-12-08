import { useId, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SentenceEntry, ThemeMode } from '../types';

type SceneKind =
  | 'handshake_meet'
  | 'greeting_wave'
  | 'identity_card'
  | 'phone_call'
  | 'charge_battery'
  | 'message_send'
  | 'schedule_plan'
  | 'travel_route'
  | 'map_pin'
  | 'food_drink'
  | 'home_clean'
  | 'study_learn'
  | 'document_task'
  | 'family_friends'
  | 'coffee_break'
  | 'help_support'
  | 'shopping_money'
  | 'feelings_heart'
  | 'opinion_choice';

interface SentenceIllustrationProps {
  sentence: SentenceEntry;
  theme: ThemeMode;
  isSpeaking?: boolean;
  reduceMotion?: boolean;
}

const VOLUME_DEFAULT_SCENE: Record<number, SceneKind> = {
  1: 'greeting_wave',
  2: 'home_clean',
  3: 'family_friends',
  4: 'food_drink',
  5: 'document_task',
  6: 'travel_route',
  7: 'feelings_heart',
  8: 'phone_call',
  9: 'help_support',
  10: 'opinion_choice',
};

function detectScene(sentence: SentenceEntry): SceneKind {
  const t = sentence.en.toLowerCase();

  if (/\b(charge|battery|charger|power)\b/.test(t)) return 'charge_battery';
  if (/\b(meet|meeting|introduce|colleague|manager|handshake)\b/.test(t)) return 'handshake_meet';
  if (/\b(break|rest|relax)\b/.test(t)) return 'coffee_break';
  if (/\b(clean|kitchen|shower|wake up|house|at home)\b/.test(t)) return 'home_clean';
  if (/\b(food|dinner|lunch|breakfast|menu|water|drink|onion|coffee|tea|restaurant|eat)\b/.test(t))
    return 'food_drink';
  if (/\b(family|parents|brother|sister|uncle|aunt|friend)\b/.test(t)) return 'family_friends';
  if (/\b(ticket|bus|train|airport|trip|journey|holiday|flight|travel|outside)\b/.test(t))
    return 'travel_route';
  if (/\b(address|where is|nearest|direction|street|map|live around)\b/.test(t)) return 'map_pin';
  if (/\b(message|email|mail|reply|keep in touch|send)\b/.test(t)) return 'message_send';
  if (/\b(call|phone|hear me|voice|signal|ring)\b/.test(t)) return 'phone_call';
  if (/\b(lesson|phrase|learn|study|student|school|english|understand|review)\b/.test(t))
    return 'study_learn';
  if (/\b(document|file|details|task|finish|work|office|save)\b/.test(t)) return 'document_task';
  if (/\b(schedule|reservation|weekend|calendar|organize|plan|planning|appointment)\b/.test(t))
    return 'schedule_plan';
  if (/\b(buy|pay|price|cost|money|shop|store|bill)\b/.test(t)) return 'shopping_money';
  if (/\b(help|mistake|problem|working properly|support|slowly|sorry)\b/.test(t))
    return 'help_support';
  if (/\b(happy|glad|nervous|disappointing|love|care of yourself|feel)\b/.test(t))
    return 'feelings_heart';
  if (/\b(think|options|mind|agree|opinion|point|idea|look at)\b/.test(t))
    return 'opinion_choice';
  if (/\b(name|from|familiar|call me|call you|who)\b/.test(t)) return 'identity_card';
  if (/\b(hello|hi|how are you|doing well|thank|lovely|see you|wonderful|good to see|been)\b/.test(t))
    return 'greeting_wave';

  return VOLUME_DEFAULT_SCENE[sentence.vol] || 'greeting_wave';
}

function getScenePalette(scene: SceneKind, isLight: boolean): { a: string; b: string; glow: string } {
  switch (scene) {
    case 'handshake_meet':
    case 'greeting_wave':
    case 'family_friends':
      return isLight
        ? { a: '#0099D6', b: '#6B4CE6', glow: 'rgba(0, 153, 214, 0.28)' }
        : { a: '#00F5A0', b: '#00D9F5', glow: 'rgba(0, 245, 160, 0.32)' };
    case 'food_drink':
    case 'coffee_break':
    case 'shopping_money':
      return isLight
        ? { a: '#E85D04', b: '#D91A7A', glow: 'rgba(232, 93, 4, 0.25)' }
        : { a: '#FFE600', b: '#FF7A18', glow: 'rgba(255, 176, 32, 0.3)' };
    case 'feelings_heart':
    case 'help_support':
      return isLight
        ? { a: '#D91A7A', b: '#6B4CE6', glow: 'rgba(217, 26, 122, 0.25)' }
        : { a: '#FF2D95', b: '#7C5CFF', glow: 'rgba(255, 45, 149, 0.32)' };
    case 'travel_route':
    case 'map_pin':
    case 'charge_battery':
      return isLight
        ? { a: '#00875A', b: '#0077B6', glow: 'rgba(0, 135, 90, 0.25)' }
        : { a: '#B6FF00', b: '#00D9F5', glow: 'rgba(0, 217, 245, 0.32)' };
    default:
      return isLight
        ? { a: '#0077B6', b: '#7C5CFF', glow: 'rgba(124, 92, 255, 0.26)' }
        : { a: '#00D9F5', b: '#7C5CFF', glow: 'rgba(124, 92, 255, 0.32)' };
  }
}

function SceneArtwork({
  scene,
  gradId,
  ink,
  softFill,
}: {
  scene: SceneKind;
  gradId: string;
  ink: string;
  softFill: string;
}) {
  const stroke = `url(#${gradId})`;
  const common = {
    fill: 'none',
    strokeWidth: 3.2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (scene) {
    case 'handshake_meet':
      return (
        <g {...common}>
          <circle cx="48" cy="44" r="30" fill={softFill} stroke="none" />
          {/* Left arm & hand */}
          <path d="M16 40 L28 32 L42 36 L55 46" stroke={stroke} />
          {/* Right arm & hand */}
          <path d="M80 40 L68 32 L54 36 L44 43" stroke={ink} />
          {/* Clasped fingers */}
          <path d="M34 46 L46 56 C49 58 53 56 53 53 L43 44" stroke={stroke} />
          <path d="M40 53 L48 60 C51 62 55 60 55 57" stroke={stroke} />
          <path d="M48 60 L54 64 C57 65 60 63 59 60" stroke={stroke} />
          {/* Greeting spark above handshake */}
          <path d="M48 16 V22 M36 20 L40 24 M60 20 L56 24" stroke={stroke} />
        </g>
      );

    case 'greeting_wave':
      return (
        <g {...common}>
          <circle cx="48" cy="44" r="30" fill={softFill} stroke="none" />
          {/* Speech bubble */}
          <path
            d="M22 24 H66 C71 24 75 28 75 33 V51 C75 56 71 60 66 60 H42 L30 70 V60 H22 C17 60 13 56 13 51 V33 C13 28 17 24 22 24 Z"
            stroke={stroke}
          />
          {/* Friendly smile + eyes inside bubble */}
          <circle cx="35" cy="39" r="2.2" fill={ink} stroke="none" />
          <circle cx="53" cy="39" r="2.2" fill={ink} stroke="none" />
          <path d="M35 47 C39 52 49 52 53 47" stroke={ink} />
          {/* Wave arcs */}
          <path d="M79 26 C83 31 83 38 79 43" stroke={stroke} />
          <path d="M84 21 C90 29 90 40 84 48" stroke={stroke} opacity={0.65} />
        </g>
      );

    case 'identity_card':
      return (
        <g {...common}>
          <rect x="16" y="22" width="64" height="44" rx="10" fill={softFill} stroke={stroke} />
          <circle cx="34" cy="40" r="7" stroke={ink} />
          <path d="M24 56 C25 50 43 50 44 56" stroke={ink} />
          <path d="M52 36 H70 M52 45 H66 M52 54 H62" stroke={stroke} />
        </g>
      );

    case 'phone_call':
      return (
        <g {...common}>
          <rect x="26" y="16" width="32" height="56" rx="8" fill={softFill} stroke={stroke} />
          <path d="M38 22 H46" stroke={ink} />
          <circle cx="42" cy="64" r="2" fill={ink} stroke="none" />
          <path d="M64 34 C70 39 70 49 64 54" stroke={stroke} />
          <path d="M71 27 C80 35 80 53 71 61" stroke={ink} />
        </g>
      );

    case 'charge_battery':
      return (
        <g {...common}>
          <rect x="18" y="28" width="54" height="32" rx="8" fill={softFill} stroke={stroke} />
          <path d="M72 38 H78 V50 H72" stroke={stroke} />
          <path d="M47 33 L39 45 H47 L43 55 L53 43 H45 Z" fill={stroke} stroke={stroke} />
        </g>
      );

    case 'message_send':
      return (
        <g {...common}>
          <circle cx="48" cy="44" r="29" fill={softFill} stroke="none" />
          <path d="M18 44 L76 20 L60 68 L45 52 L18 44 Z" stroke={stroke} />
          <path d="M76 20 L45 52" stroke={ink} />
          <path d="M22 60 L33 56" stroke={stroke} opacity={0.7} />
        </g>
      );

    case 'schedule_plan':
      return (
        <g {...common}>
          <rect x="18" y="22" width="52" height="48" rx="9" fill={softFill} stroke={stroke} />
          <path d="M18 35 H70 M32 16 V26 M56 16 V26" stroke={stroke} />
          <circle cx="66" cy="58" r="14" fill="var(--lg-bg, #0B0B14)" stroke={ink} />
          <path d="M66 51 V58 L71 61" stroke={stroke} />
        </g>
      );

    case 'travel_route':
      return (
        <g {...common}>
          <circle cx="48" cy="44" r="30" fill={softFill} stroke="none" />
          <path d="M22 60 C34 60 34 30 48 30 C62 30 62 56 74 56" stroke={stroke} strokeDasharray="5 5" />
          <path d="M22 24 L40 28 L52 18 L50 32 L68 38 L52 40 L48 52 L42 38 Z" stroke={ink} />
        </g>
      );

    case 'map_pin':
      return (
        <g {...common}>
          <path d="M18 66 L36 58 L60 66 L78 58 V28 L60 36 L36 28 L18 36 Z" fill={softFill} stroke={ink} opacity={0.75} />
          <path
            d="M48 16 C39 16 32 23 32 32 C32 44 48 56 48 56 C48 56 64 44 64 32 C64 23 57 16 48 16 Z"
            fill={softFill}
            stroke={stroke}
          />
          <circle cx="48" cy="31" r="5.5" stroke={ink} />
        </g>
      );

    case 'food_drink':
      return (
        <g {...common}>
          <circle cx="48" cy="44" r="29" fill={softFill} stroke="none" />
          {/* Cloche / meal bowl */}
          <path d="M22 50 C22 35 34 26 48 26 C62 26 74 35 74 50 Z" stroke={stroke} />
          <path d="M16 56 H80" stroke={ink} />
          <circle cx="48" cy="22" r="3" stroke={stroke} />
          <path d="M36 16 C36 12 39 12 39 16 M57 16 C57 12 60 12 60 16" stroke={stroke} opacity={0.75} />
        </g>
      );

    case 'home_clean':
      return (
        <g {...common}>
          <path d="M18 44 L48 20 L78 44" stroke={stroke} />
          <path d="M26 40 V68 H70 V40" fill={softFill} stroke={stroke} />
          <path d="M42 68 V50 H54 V68" stroke={ink} />
          <path d="M74 18 V26 M70 22 H78" stroke={ink} />
        </g>
      );

    case 'study_learn':
      return (
        <g {...common}>
          {/* Open book */}
          <path d="M16 32 C28 28 40 30 48 36 C56 30 68 28 80 32 V64 C68 60 56 62 48 68 C40 62 28 60 16 64 Z" fill={softFill} stroke={stroke} />
          <path d="M48 36 V68" stroke={ink} />
          {/* Idea spark above book */}
          <path d="M48 13 V20 M37 17 L41 22 M59 17 L55 22" stroke={ink} />
        </g>
      );

    case 'document_task':
      return (
        <g {...common}>
          <path d="M26 18 H56 L68 30 V70 H26 Z" fill={softFill} stroke={stroke} />
          <path d="M56 18 V30 H68" stroke={stroke} />
          <path d="M37 49 L44 56 L59 41" stroke={ink} />
          <path d="M35 36 H49" stroke={stroke} />
        </g>
      );

    case 'family_friends':
      return (
        <g {...common}>
          <circle cx="48" cy="44" r="30" fill={softFill} stroke="none" />
          <circle cx="36" cy="34" r="7" stroke={stroke} />
          <path d="M22 60 C22 49 50 49 50 60" stroke={stroke} />
          <circle cx="61" cy="37" r="6" stroke={ink} />
          <path d="M50 60 C51 51 73 51 74 60" stroke={ink} />
          <path d="M48 20 C46 17 41 18 41 22 C41 26 48 30 48 30 C48 30 55 26 55 22 C55 18 50 17 48 20 Z" stroke={stroke} />
        </g>
      );

    case 'coffee_break':
      return (
        <g {...common}>
          <path d="M26 36 H64 V54 C64 63 56 68 45 68 C34 68 26 63 26 54 Z" fill={softFill} stroke={stroke} />
          <path d="M64 40 H71 C75 40 77 44 77 47 C77 51 74 54 70 54 H64" stroke={stroke} />
          <path d="M36 27 C34 23 38 19 36 15 M46 27 C44 23 48 19 46 15 M56 27 C54 23 58 19 56 15" stroke={ink} />
        </g>
      );

    case 'help_support':
      return (
        <g {...common}>
          <circle cx="48" cy="44" r="26" fill={softFill} stroke={stroke} />
          <circle cx="48" cy="44" r="11" stroke={ink} />
          <path d="M48 18 V33 M48 55 V70 M22 44 H37 M59 44 H74" stroke={stroke} />
        </g>
      );

    case 'shopping_money':
      return (
        <g {...common}>
          <path d="M26 32 H70 L74 68 H22 Z" fill={softFill} stroke={stroke} />
          <path d="M37 32 V26 C37 20 59 20 59 26 V32" stroke={ink} />
          <circle cx="48" cy="50" r="8" stroke={ink} />
        </g>
      );

    case 'feelings_heart':
      return (
        <g {...common}>
          <circle cx="48" cy="44" r="30" fill={softFill} stroke="none" />
          <path
            d="M48 64 C48 64 20 48 20 32 C20 23 27 18 35 18 C41 18 45 21 48 26 C51 21 55 18 61 18 C69 18 76 23 76 32 C76 48 48 64 48 64 Z"
            fill={softFill}
            stroke={stroke}
          />
          <path d="M32 41 H40 L44 34 L50 48 L55 39 H64" stroke={ink} />
        </g>
      );

    case 'opinion_choice':
      return (
        <g {...common}>
          <rect x="16" y="20" width="38" height="26" rx="8" fill={softFill} stroke={stroke} />
          <rect x="42" y="42" width="38" height="26" rx="8" fill={softFill} stroke={ink} />
          <path d="M27 33 H43 M53 55 H69" stroke={ink} />
        </g>
      );
  }
}

export function SentenceIllustration({
  sentence,
  theme,
  isSpeaking = false,
  reduceMotion = false,
}: SentenceIllustrationProps) {
  const reactId = useId().replace(/:/g, '');
  const isLight = theme === 'light';
  const scene = useMemo(() => detectScene(sentence), [sentence]);
  const palette = useMemo(() => getScenePalette(scene, isLight), [scene, isLight]);
  const gradId = `lg-illus-${reactId}-${scene}`;
  const ink = isLight ? '#1D1D1F' : '#F8FAFC';
  const softFill = isLight ? 'rgba(255, 255, 255, 0.52)' : 'rgba(255, 255, 255, 0.08)';

  return (
    <div
      className="relative w-32 h-24 sm:w-40 sm:h-28 lg:w-44 lg:h-30 rounded-[26px] glass-card-soft flex items-center justify-center overflow-hidden transition-all duration-300 shrink-0"
      style={{
        boxShadow: isSpeaking
          ? `inset 0 1px 0 rgba(255,255,255,0.4), 0 12px 32px -6px ${palette.glow}, 0 0 24px ${palette.glow}`
          : `inset 0 1px 0 rgba(255,255,255,0.32), 0 10px 26px -10px ${palette.glow}`,
        transform: isSpeaking && !reduceMotion ? 'scale(1.04)' : 'scale(1)',
      }}
      aria-hidden="true"
    >
      {/* Ambient soft radial highlight */}
      <div
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${palette.glow} 0%, transparent 72%)`,
        }}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={`${sentence.id}-${scene}`}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.88, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduceMotion ? {} : { opacity: 0, scale: 0.92, y: -6 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex items-center justify-center w-full h-full"
        >
          <svg
            viewBox="0 0 96 84"
            className="w-24 h-20 sm:w-28 sm:h-24 lg:w-32 lg:h-24"
            role="presentation"
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={palette.a} />
                <stop offset="100%" stopColor={palette.b} />
              </linearGradient>
            </defs>
            <SceneArtwork scene={scene} gradId={gradId} ink={ink} softFill={softFill} />
          </svg>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
