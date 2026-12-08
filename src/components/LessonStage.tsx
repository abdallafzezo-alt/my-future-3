import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  Turtle,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  VolumeX,
  RefreshCw,
  X,
  ArrowLeft,
  Heart,
  Clock,
  Crown,
  Infinity as InfinityIcon,
} from 'lucide-react';
import { LocaleStrings } from '../i18n/locales';
import { OrbState, QuizMode, SentenceEntry, UserState, VolumeMeta } from '../types';
import { HolographicOrb } from './HolographicOrb';
import { SentenceIllustration } from './SentenceIllustration';
import {
  buildArrangeWordsQuiz,
  buildCompleteMissingQuiz,
  buildListenChooseQuiz,
  buildMultipleChoiceQuiz,
  buildTrueFalseQuiz,
  getOfflineTranslation,
  pickAutoQuizMode,
} from '../utils/exerciseEngine';
import { getFeedback, LangCode as FeedbackLangCode } from '../data/feedbackMessages';
import { getLocalAssistantMessage } from '../utils/localAssistant';

function toFeedbackLang(lang: string): FeedbackLangCode {
  const valid: FeedbackLangCode[] = ['ar', 'en', 'fr', 'es', 'pt', 'de', 'zh', 'ru', 'hi', 'ja'];
  return valid.includes(lang as FeedbackLangCode) ? (lang as FeedbackLangCode) : 'en';
}
import {
  isLanguageVoiceAvailable,
  soundEngine,
  speakTextWithSync,
  stopAllSpeech,
} from '../utils/sound';

interface LessonStageProps {
  t: LocaleStrings;
  rtl: boolean;
  sentence: SentenceEntry;
  allSentences: SentenceEntry[];
  volumeMeta?: VolumeMeta;
  userState: UserState;
  heartsCooldownText: string | null;
  onCompleteSentence: (sentenceId: number, vocabWords: string[]) => void;
  onAutoAdvanceSentence: (solvedId: number) => void;
  onConsumeHeart: () => void;
  onOpenSubscription: () => void;
}

const CONFETTI_BURST = [
  { x: -125, y: -90, color: '#FFE600', symbol: '★', delay: 0 },
  { x: 130, y: -85, color: '#00F5A0', symbol: '★', delay: 0.04 },
  { x: -145, y: 15, color: '#00D9F5', symbol: '✦', delay: 0.08 },
  { x: 150, y: 20, color: '#FF2D95', symbol: '✦', delay: 0.06 },
  { x: -80, y: -120, color: '#7C5CFF', symbol: '★', delay: 0.1 },
  { x: 85, y: -115, color: '#00F5A0', symbol: '✦', delay: 0.05 },
  { x: -50, y: 82, color: '#00D9F5', symbol: '★', delay: 0.09 },
  { x: 60, y: 88, color: '#FFE600', symbol: '✦', delay: 0.07 },
];

export function LessonStage({
  t,
  rtl,
  sentence,
  allSentences,
  volumeMeta,
  userState,
  heartsCooldownText,
  onCompleteSentence,
  onAutoAdvanceSentence,
  onConsumeHeart,
  onOpenSubscription,
}: LessonStageProps) {
  const [orbState, setOrbState] = useState<OrbState>('IDLE');
  const [audioLevel, setAudioLevel] = useState(0);
  const [assistantMessage, setAssistantMessage] = useState<string>(() =>
    getLocalAssistantMessage(userState.nativeLanguage, 'welcome')
  );
  const [voiceWarning, setVoiceWarning] = useState(false);

  const [quizOpen, setQuizOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const prevModeRef = useRef<QuizMode | undefined>(undefined);
  const [quizMode, setQuizMode] = useState<QuizMode>(() =>
    pickAutoQuizMode(sentence.id, userState.xp, userState.completedIds.length)
  );

  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [selectedBool, setSelectedBool] = useState<boolean | null>(null);
  const [arrangedKeys, setArrangedKeys] = useState<string[]>([]);
  const [quizResult, setQuizResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [autoAdvanceCountdown, setAutoAdvanceCountdown] = useState(false);

  const [isSpeakingSentence, setIsSpeakingSentence] = useState(false);

  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isCompleted = userState.completedIds.includes(sentence.id);
  const isLight = userState.theme === 'light';
  const outOfHearts = userState.plan === 'free' && userState.hearts <= 0;
  const completedCount = userState.completedIds.length;
  const overallPct = Math.round((completedCount / 5000) * 1000) / 10;

  const localizedCategory =
    volumeMeta?.titles?.[userState.nativeLanguage] ||
    volumeMeta?.titleEn ||
    `${t.volumeLabel} ${sentence.vol}`;

  const { primary: nativeTranslation, wordHints } = useMemo(
    () => getOfflineTranslation(sentence, userState.nativeLanguage),
    [sentence, userState.nativeLanguage]
  );

  // Automatically pick next quiz mode on sentence change — never repeat back-to-back
  useEffect(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    const nextAutoMode = pickAutoQuizMode(
      sentence.id,
      userState.xp,
      userState.completedIds.length,
      prevModeRef.current
    );
    prevModeRef.current = nextAutoMode;
    setQuizMode(nextAutoMode);
    setSelectedChoice(null);
    setSelectedBool(null);
    setArrangedKeys([]);
    setQuizResult('idle');
    setAutoAdvanceCountdown(false);
    setOrbState('IDLE');
    setAudioLevel(0);
    setIsSpeakingSentence(false);
    stopAllSpeech();
    setAssistantMessage(getLocalAssistantMessage(userState.nativeLanguage, 'motivate'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentence.id, userState.nativeLanguage]);

  useEffect(() => {
    return () => {
      stopAllSpeech();
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    };
  }, []);

  const tfQuiz = useMemo(
    () => buildTrueFalseQuiz(sentence, allSentences, userState.nativeLanguage),
    [sentence, allSentences, userState.nativeLanguage]
  );
  const mcQuiz = useMemo(
    () => buildMultipleChoiceQuiz(sentence, allSentences, userState.nativeLanguage),
    [sentence, allSentences, userState.nativeLanguage]
  );
  const arrangeQuiz = useMemo(() => buildArrangeWordsQuiz(sentence), [sentence]);
  const listenQuiz = useMemo(
    () => buildListenChooseQuiz(sentence, allSentences),
    [sentence, allSentences]
  );
  const missingQuiz = useMemo(
    () => buildCompleteMissingQuiz(sentence, allSentences),
    [sentence, allSentences]
  );

  function speakNativePhrase(text: string, finalState: OrbState = 'IDLE') {
    setIsSpeakingSentence(false);
    const avail = isLanguageVoiceAvailable(userState.nativeLanguage);
    setVoiceWarning(!avail);
    speakTextWithSync(text, userState.nativeLanguage, {
      rate: 1.0,
      volume: userState.voiceVolume,
      onPulse: (lvl) => setAudioLevel(lvl),
      onStart: () => setOrbState('SPEAKING'),
      onEnd: () => {
        setAudioLevel(0);
        setOrbState(finalState);
      },
    });
  }

  function handlePlayEnglish(slow = false) {
    soundEngine.tap();
    const res = speakTextWithSync(sentence.en, 'en', {
      rate: slow ? Math.max(0.65, userState.speechRate * 0.7) : userState.speechRate,
      volume: userState.voiceVolume,
      onPulse: (lvl) => setAudioLevel(lvl),
      onStart: () => {
        setOrbState('SPEAKING');
        setIsSpeakingSentence(true);
      },
      onEnd: () => {
        setAudioLevel(0);
        setOrbState('IDLE');
        setIsSpeakingSentence(false);
      },
    });
    if (res.started) {
      setIsSpeakingSentence(true);
    }
  }

  function triggerCorrectProgression() {
    if (quizResult === 'correct') return;
    setQuizResult('correct');
    setOrbState('CELEBRATION');
    setAutoAdvanceCountdown(true);
    soundEngine.celebrate();
    setTimeout(() => soundEngine.xp(), 180);
    setTimeout(() => soundEngine.sentenceDone(), 320);

    const keyWords = sentence.en
      .replace(/[^\w\s']/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 3);
    onCompleteSentence(sentence.id, keyWords);

    const praise = getFeedback(toFeedbackLang(userState.nativeLanguage), true);
    setAssistantMessage(praise);
    speakNativePhrase(praise, 'CELEBRATION');

    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    autoAdvanceTimerRef.current = setTimeout(() => {
      setQuizOpen(false);
      setAutoAdvanceCountdown(false);
      if (sentence.id < 5000) {
        onAutoAdvanceSentence(sentence.id);
      }
    }, 2000);
  }

  function triggerWrongFeedback() {
    setQuizResult('wrong');
    setOrbState('ERROR');
    soundEngine.wrong();
    onConsumeHeart();
    const enc = getFeedback(toFeedbackLang(userState.nativeLanguage), false);
    setAssistantMessage(enc);
    speakNativePhrase(enc, 'ERROR');
  }

  function handleSelectTrueFalse(val: boolean) {
    if (quizResult === 'correct' || outOfHearts) return;
    soundEngine.select();
    setSelectedBool(val);
    if (val === tfQuiz.isStatementTrue) triggerCorrectProgression();
    else triggerWrongFeedback();
  }

  function handleSelectOptionIndex(idx: number) {
    if (quizResult === 'correct' || outOfHearts) return;
    soundEngine.select();
    setSelectedChoice(idx);
    if (quizMode === 'multiple_choice') {
      if (mcQuiz.options[idx]?.isCorrect) triggerCorrectProgression();
      else triggerWrongFeedback();
    } else if (quizMode === 'listen_choose') {
      if (listenQuiz.options[idx]?.isCorrect) triggerCorrectProgression();
      else triggerWrongFeedback();
    } else if (quizMode === 'complete_missing') {
      if (missingQuiz.options[idx]?.isCorrect) triggerCorrectProgression();
      else triggerWrongFeedback();
    }
  }

  function checkArrangeWords() {
    if (quizResult === 'correct' || outOfHearts || arrangedKeys.length === 0) return;
    const built = arrangedKeys
      .map((k) => arrangeQuiz.shuffledTokens.find((tk) => tk.key === k)?.word || '')
      .join(' ');
    if (built === arrangeQuiz.targetWords.join(' ')) triggerCorrectProgression();
    else triggerWrongFeedback();
  }

  const quizModeLabels: Record<QuizMode, string> = {
    true_false: t.quizTrueFalse,
    multiple_choice: t.quizMultipleChoice,
    arrange_words: t.quizArrangeWords,
    listen_choose: t.quizListenChoose,
    complete_missing: t.quizCompleteMissing,
  };

  const englishWords = sentence.en.split(/\s+/).filter(Boolean);

  return (
    <div className="relative w-full h-full flex flex-col justify-center">
      {/* Full-Width Zero-Scroll Liquid Glass Lesson & Automatic Quiz Container */}
      <motion.div
        key={sentence.id}
        initial={userState.reduceMotion ? false : { opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.24 }}
        className={`glass-panel w-full h-full rounded-[28px] sm:rounded-[32px] p-3.5 sm:p-5 lg:p-6 flex flex-col justify-between gap-2 relative overflow-hidden transition-all duration-300 ${
          quizResult === 'correct'
            ? 'ring-2 ring-[#00F5A0] shadow-[0_0_52px_rgba(0,245,160,0.45)]'
            : quizResult === 'wrong'
            ? 'ring-2 ring-[#FF2D95] shadow-[0_0_42px_rgba(255,45,149,0.38)]'
            : ''
        }`}
      >
        {/* Celebratory Green Confetti Overlay */}
        {quizResult === 'correct' && (
          <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden bg-[#00F5A0]/14 flex items-center justify-center">
            {!userState.reduceMotion &&
              CONFETTI_BURST.map((b, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.45 }}
                  animate={{ opacity: 0, x: b.x, y: b.y, scale: 1.55, rotate: 210 }}
                  transition={{ duration: 1.15, delay: b.delay, ease: 'easeOut' }}
                  className="absolute text-xl sm:text-2xl font-bold"
                  style={{ color: b.color }}
                >
                  {b.symbol}
                </motion.div>
              ))}
            {!userState.reduceMotion && (
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.75 }}
                animate={{ opacity: [0, 1, 1, 0], y: -56, scale: 1.12 }}
                transition={{ duration: 1.4 }}
                className="px-5 py-2 rounded-full lg-btn-gold font-mono-num font-extrabold text-sm shadow-xl"
              >
                +25 XP
              </motion.div>
            )}
          </div>
        )}

        {/* Header Strip: Natural Numbering + Category + Multi-Gradient Progress Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/15 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/assets/aistudio/1795446158149_a25c74ac.jpg"
              alt="Mostaqbalak Logo"
              className="w-9 h-9 rounded-2xl object-cover border border-white/40 shadow shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono-num text-xs sm:text-sm font-extrabold lg-text-accent">
                  {sentence.id} {t.of5000}
                </span>
                {isCompleted && (
                  <CheckCircle2
                    className="w-4 h-4 shrink-0"
                    style={{ color: isLight ? '#00875A' : '#00F5A0' }}
                  />
                )}
              </div>
              <div className="text-[11px] sm:text-xs font-bold truncate max-w-[175px] sm:max-w-[300px]">
                {localizedCategory}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="w-28 sm:w-40 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono-num">
                <span className="text-slate-400 truncate">
                  {t.overallProgress}
                </span>
                <span className="lg-text-trans font-extrabold">{overallPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden border border-white/20">
                <div
                  className="h-full rounded-full lg-progress-fill transition-all duration-500"
                  style={{ width: `${Math.max(3, overallPct)}%` }}
                />
              </div>
            </div>

            {/* Return button only shown when inside Quiz (Lesson entry is strictly via wide "اختبرني" button below) */}
            {quizOpen && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.tap();
                  setQuizOpen(false);
                }}
                className="neon-btn min-h-[36px] px-3 sm:px-4 rounded-2xl glass-card-soft font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className={`w-3.5 h-3.5 ${rtl ? 'rotate-180' : ''}`} />
                <span>{t.backToLesson}</span>
              </button>
            )}
          </div>
        </div>

        {/* CENTER STAGE: Zero-Scroll Swap Between Lesson and Automatic Quiz */}
        <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center overflow-hidden py-1">
          <AnimatePresence mode="wait">
            {!quizOpen ? (
              <motion.div
                key="lesson-body"
                initial={userState.reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={userState.reduceMotion ? {} : { opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-3xl mx-auto flex flex-col items-center justify-center gap-2.5 sm:gap-3.5 text-center"
              >
                {/* Contextual Offline Sentence SVG Illustration */}
                <SentenceIllustration
                  sentence={sentence}
                  theme={userState.theme}
                  isSpeaking={isSpeakingSentence}
                  reduceMotion={userState.reduceMotion}
                />

                {/* Clickable English Sentence */}
                <div dir="ltr" className="flex flex-wrap justify-center gap-1 px-1">
                  {englishWords.map((w, idx) => (
                    <button
                      key={`${w}-${idx}`}
                      type="button"
                      onClick={() => {
                        soundEngine.tap();
                        setIsSpeakingSentence(false);
                        speakTextWithSync(w.replace(/[^\w']/g, ''), 'en', {
                          rate: userState.speechRate,
                          volume: userState.voiceVolume,
                          onPulse: (lvl) => setAudioLevel(lvl),
                          onStart: () => setOrbState('SPEAKING'),
                          onEnd: () => {
                            setAudioLevel(0);
                            setOrbState('IDLE');
                          },
                        });
                      }}
                      className="text-xl sm:text-3xl lg:text-4xl font-extrabold font-display hover:opacity-80 active:scale-95 transition-all cursor-pointer rounded-2xl px-1.5 py-0.5"
                    >
                      {w}
                    </button>
                  ))}
                </div>

                {/* Translated Arabic / Native Text with Distinct Gradient */}
                <div className="w-full glass-card-soft rounded-[24px] px-4 py-2.5 sm:py-3.5 space-y-0.5">
                  <p className="text-base sm:text-xl font-extrabold lg-text-trans leading-snug">
                    {nativeTranslation}
                  </p>
                  {wordHints.length > 0 && (
                    <p className="text-[11px] text-slate-400 font-mono-num line-clamp-1">
                      {wordHints.join(' · ')}
                    </p>
                  )}
                </div>

                {/* EXACT Controls Below Sentence & Avatar:
                    Row 1: 2 equal buttons — "استمع" (Listen) on the RIGHT, "بطيء" (Slow) on the LEFT
                    Row 2: 1 wide button — "اختبرني" (ONLY way to enter the quiz) */}
                <div className="w-full space-y-2.5 pt-0.5">
                  <div dir="rtl" className="grid grid-cols-2 gap-2.5 sm:gap-3 w-full">
                    {/* Right button: Listen */}
                    <button
                      type="button"
                      onClick={() => handlePlayEnglish(false)}
                      className="neon-btn min-h-[46px] sm:min-h-[50px] px-4 rounded-[22px] lg-btn-primary font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" />
                      <span dir={rtl ? 'rtl' : 'ltr'}>{t.playAudio}</span>
                    </button>

                    {/* Left button: Slow */}
                    <button
                      type="button"
                      onClick={() => handlePlayEnglish(true)}
                      className="neon-btn min-h-[46px] sm:min-h-[50px] px-4 rounded-[22px] lg-btn-secondary font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Turtle className="w-5 h-5" />
                      <span dir={rtl ? 'rtl' : 'ltr'}>{t.slowAudio}</span>
                    </button>
                  </div>

                  {/* Single Wide Quiz Button ("اختبرني") */}
                  <button
                    type="button"
                    onClick={() => {
                      stopAllSpeech();
                      setIsSpeakingSentence(false);
                      setOrbState('IDLE');
                      soundEngine.openQuiz();
                      setQuizOpen(true);
                    }}
                    className={`neon-btn w-full min-h-[50px] sm:min-h-[54px] px-5 rounded-[24px] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 cursor-pointer ${
                      outOfHearts ? 'lg-btn-gold' : 'lg-btn-center lg-keep-white'
                    }`}
                  >
                    {outOfHearts ? (
                      <>
                        <Clock className="w-5 h-5 shrink-0" />
                        <span>
                          {t.fabQuiz} · {heartsCooldownText || '12:00:00'}
                        </span>
                      </>
                    ) : (
                      <>
                        <ClipboardCheck className="w-5 h-5" />
                        <span>{t.fabQuiz}</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ) : outOfHearts ? (
              /* HEARTS DEPLETED SCREEN: 12-HOUR COOLDOWN OR INFINITE HEARTS SUBSCRIPTION */
              <motion.div
                key="quiz-hearts-empty"
                initial={userState.reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={userState.reduceMotion ? {} : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-xl mx-auto glass-card-soft rounded-[28px] p-5 sm:p-7 flex flex-col items-center justify-center text-center gap-4"
              >
                <div className="flex items-center gap-2.5">
                  {[1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="w-11 h-11 rounded-2xl glass-card-soft flex items-center justify-center border border-[#FF2D95]/30"
                    >
                      <Heart className="w-6 h-6 text-[#FF2D95]/40" />
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg sm:text-xl font-extrabold font-display text-[#FF2D95]">
                    {t.heartsEmptyTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
                    {t.heartsWaitNotice}
                  </p>
                </div>

                <div className="w-full glass-card-soft rounded-[22px] px-4 py-3 flex items-center justify-between gap-3">
                  <span className="text-xs font-bold flex items-center gap-2 text-slate-300">
                    <Clock className="w-4 h-4 text-[#00D9F5] shrink-0" />
                    <span>{t.heartsRefillIn}</span>
                  </span>
                  <span className="font-mono-num text-base sm:text-lg font-extrabold lg-text-accent">
                    {heartsCooldownText || '12:00:00'}
                  </span>
                </div>

                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.tap();
                      onOpenSubscription();
                    }}
                    className="neon-btn min-h-[48px] px-4 rounded-[22px] lg-btn-gold font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Crown className="w-4 h-4 shrink-0" />
                    <span>{t.unlockPremium}</span>
                    <InfinityIcon className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.tap();
                      setQuizOpen(false);
                    }}
                    className="neon-btn min-h-[48px] px-4 rounded-[22px] glass-card-soft font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className={`w-4 h-4 ${rtl ? 'rotate-180' : ''}`} />
                    <span>{t.backToLesson}</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              /* AUTOMATIC INTELLIGENT QUIZ PANEL (No Next Sentence button; advances automatically ONLY on correct answer) */
              <motion.div
                key={`quiz-${sentence.id}-${quizMode}`}
                initial={userState.reduceMotion ? false : { opacity: 0, scale: 0.97 }}
                animate={
                  quizResult === 'wrong' && !userState.reduceMotion
                    ? { opacity: 1, scale: 1, x: [0, -7, 7, -5, 5, 0] }
                    : { opacity: 1, scale: 1, x: 0 }
                }
                exit={userState.reduceMotion ? {} : { opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-3xl mx-auto flex flex-col justify-center gap-2.5 overflow-hidden"
              >
                {/* Automatic Quiz Mode Indicator + Audio */}
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="flex items-center gap-1.5 lg-text-trans">
                    <Sparkles className="w-3.5 h-3.5 text-[#FF2D95]" />
                    <span>{quizModeLabels[quizMode]}</span>
                  </span>
                  <div dir="rtl" className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePlayEnglish(false)}
                      className="min-h-[32px] px-3 rounded-2xl lg-btn-primary text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span dir={rtl ? 'rtl' : 'ltr'}>{t.playAudio}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePlayEnglish(true)}
                      className="min-h-[32px] px-3 rounded-2xl lg-btn-secondary text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                    >
                      <Turtle className="w-3.5 h-3.5" />
                      <span dir={rtl ? 'rtl' : 'ltr'}>{t.slowAudio}</span>
                    </button>
                  </div>
                </div>

                {/* Format 1: True or False */}
                {quizMode === 'true_false' && (
                  <div className="space-y-2.5">
                    <div className="glass-card-soft rounded-[24px] p-3.5 space-y-1">
                      <p dir="ltr" className="font-bold text-sm sm:text-lg">
                        {sentence.en}
                      </p>
                      <p className="text-xs sm:text-sm font-bold lg-text-trans">
                        = {tfQuiz.shownTranslation}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { val: true, label: t.trueLabel },
                        { val: false, label: t.falseLabel },
                      ].map((b) => {
                        const isPicked = selectedBool === b.val;
                        const tone =
                          isPicked && quizResult === 'correct'
                            ? 'bg-[#00F5A0]/30 border-[#00F5A0]'
                            : isPicked && quizResult === 'wrong'
                            ? 'bg-[#FF2D95]/30 border-[#FF2D95]'
                            : 'glass-card-soft hover:brightness-110';
                        return (
                          <button
                            key={String(b.val)}
                            type="button"
                            onClick={() => handleSelectTrueFalse(b.val)}
                            className={`neon-btn min-h-[48px] sm:min-h-[54px] rounded-[22px] font-extrabold text-sm border cursor-pointer ${tone}`}
                          >
                            {b.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Format 2 & 4: Multiple Choice / Listen and Choose */}
                {(quizMode === 'multiple_choice' || quizMode === 'listen_choose') && (
                  <div className="space-y-2.5">
                    {quizMode === 'multiple_choice' ? (
                      <div
                        dir="ltr"
                        className="glass-card-soft rounded-[24px] px-4 py-3 font-bold text-sm sm:text-lg"
                      >
                        {sentence.en}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePlayEnglish(false)}
                        className="neon-btn w-full min-h-[46px] sm:min-h-[50px] rounded-[22px] lg-btn-primary font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>{t.playAudio}</span>
                      </button>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      {(quizMode === 'multiple_choice' ? mcQuiz : listenQuiz).options.map(
                        (opt, idx) => {
                          const isPicked = selectedChoice === idx;
                          const tone =
                            isPicked && quizResult === 'correct'
                              ? 'bg-[#00F5A0]/30 border-[#00F5A0]'
                              : isPicked && quizResult === 'wrong'
                              ? 'bg-[#FF2D95]/30 border-[#FF2D95]'
                              : 'glass-card-soft hover:brightness-110';
                          return (
                            <button
                              key={`${opt.id}-${idx}`}
                              type="button"
                              dir={quizMode === 'listen_choose' ? 'ltr' : undefined}
                              onClick={() => handleSelectOptionIndex(idx)}
                              className={`neon-btn min-h-[48px] sm:min-h-[54px] px-3.5 py-2 rounded-[22px] text-start font-semibold text-xs sm:text-sm leading-tight border cursor-pointer ${tone}`}
                            >
                              <span className="line-clamp-2">{opt.text}</span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                )}

                {/* Format 3: Arrange Words */}
                {quizMode === 'arrange_words' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] text-slate-400">{t.tapWordsOrder}</p>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.tap();
                          setArrangedKeys([]);
                          setQuizResult('idle');
                        }}
                        className="text-[11px] text-slate-400 hover:opacity-80 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{t.clearWords}</span>
                      </button>
                    </div>
                    <div
                      dir="ltr"
                      className="min-h-[44px] p-2.5 rounded-[22px] glass-card-soft border border-dashed border-[#00D9F5]/55 flex flex-wrap gap-1.5 items-center"
                    >
                      {arrangedKeys.map((k) => {
                        const tok = arrangeQuiz.shuffledTokens.find((tk) => tk.key === k);
                        if (!tok) return null;
                        return (
                          <button
                            key={k}
                            type="button"
                            onClick={() => {
                              soundEngine.tap();
                              setArrangedKeys((p) => p.filter((x) => x !== k));
                              setQuizResult('idle');
                            }}
                            className="min-h-[32px] px-3 py-0.5 rounded-2xl lg-btn-center lg-keep-white font-bold text-xs cursor-pointer"
                          >
                            {tok.word}
                          </button>
                        );
                      })}
                    </div>
                    <div dir="ltr" className="flex flex-wrap gap-1.5">
                      {arrangeQuiz.shuffledTokens.map((tk) => {
                        const used = arrangedKeys.includes(tk.key);
                        return (
                          <button
                            key={tk.key}
                            type="button"
                            disabled={used}
                            onClick={() => {
                              soundEngine.select();
                              setArrangedKeys((p) => [...p, tk.key]);
                              setQuizResult('idle');
                            }}
                            className={`min-h-[36px] px-3 py-1 rounded-2xl font-bold text-xs sm:text-sm border cursor-pointer ${
                              used
                                ? 'opacity-25 glass-card-soft cursor-default'
                                : 'glass-card-soft hover:border-[#00D9F5]'
                            }`}
                          >
                            {tk.word}
                          </button>
                        );
                      })}
                    </div>
                    {quizResult !== 'correct' && (
                      <button
                        type="button"
                        onClick={checkArrangeWords}
                        className="neon-btn w-full min-h-[46px] rounded-[22px] lg-btn-primary font-extrabold text-xs sm:text-sm cursor-pointer"
                      >
                        {quizResult === 'wrong' ? t.tryAgain : t.checkAnswer}
                      </button>
                    )}
                  </div>
                )}

                {/* Format 5: Complete the Missing Word */}
                {quizMode === 'complete_missing' && (
                  <div className="space-y-2">
                    <div className="glass-card-soft rounded-[24px] px-4 py-3 space-y-1">
                      <p dir="ltr" className="font-bold text-sm sm:text-lg">
                        {missingQuiz.blankedSentence}
                      </p>
                      <p className="text-xs font-bold lg-text-trans line-clamp-1">
                        {nativeTranslation}
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-400">{t.fillBlankHint}</p>
                    <div dir="ltr" className="grid grid-cols-2 gap-2">
                      {missingQuiz.options.map((opt, idx) => {
                        const isPicked = selectedChoice === idx;
                        const tone =
                          isPicked && quizResult === 'correct'
                            ? 'bg-[#00F5A0]/30 border-[#00F5A0]'
                            : isPicked && quizResult === 'wrong'
                            ? 'bg-[#FF2D95]/30 border-[#FF2D95]'
                            : 'glass-card-soft hover:brightness-110';
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => handleSelectOptionIndex(idx)}
                            className={`neon-btn min-h-[46px] sm:min-h-[50px] px-3 py-2 rounded-[22px] font-bold text-xs sm:text-sm border cursor-pointer ${tone}`}
                          >
                            {opt.word}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Result Feedback Banner */}
                {quizResult === 'correct' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-[22px] px-4 py-2.5 bg-[#00F5A0]/25 border border-[#00F5A0] flex items-center gap-2"
                    style={{ color: isLight ? '#006B47' : '#00F5A0' }}
                  >
                    <CheckCircle2 className="w-5 h-5 shrink-0 animate-bounce" />
                    <div className="text-xs font-extrabold leading-tight">
                      <span>{assistantMessage} (+25 XP)</span>
                      {autoAdvanceCountdown && (
                        <span className="ms-2 opacity-85">{t.autoAdvancing}</span>
                      )}
                    </div>
                  </motion.div>
                )}

                {quizResult === 'wrong' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="rounded-[22px] px-4 py-2.5 bg-[#FF2D95]/20 border border-[#FF2D95]/80 flex items-start gap-2"
                  >
                    <XCircle className="w-4 h-4 text-[#FF2D95] shrink-0 mt-0.5" />
                    <div className="text-xs leading-snug">
                      <span className="font-bold me-1.5">{assistantMessage}</span>
                      <span>
                        {t.correctExplainPrefix}{' '}
                        <span dir="ltr" className="font-extrabold lg-text-trans">
                          {quizMode === 'complete_missing' ? missingQuiz.missingWord : sentence.en}
                        </span>
                      </span>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Assistant Ribbon + Small Holographic Orb Trigger */}
        <div className="relative z-10 flex items-center gap-2 shrink-0">
          <div className="flex-1 min-w-0 glass-card-soft rounded-[22px] px-3.5 py-2">
            <p className="text-[11px] sm:text-xs line-clamp-1">{assistantMessage}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.orbActivate();
              const msg = getLocalAssistantMessage(userState.nativeLanguage, 'motivate');
              setAssistantMessage(msg);
              setAssistantOpen(true);
              speakNativePhrase(msg, 'IDLE');
            }}
            title={t.fabAssistant}
            aria-label={t.fabAssistant}
            className="shrink-0 rounded-full hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <HolographicOrb
              state={orbState}
              audioLevel={audioLevel}
              size="xs"
              theme={userState.theme}
              reduceMotion={userState.reduceMotion}
            />
          </button>
        </div>
      </motion.div>

      {/* LOCAL VIRTUAL ASSISTANT MODAL */}
      <AnimatePresence>
        {assistantOpen && (
          <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={userState.reduceMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={userState.reduceMotion ? {} : { opacity: 0, scale: 0.95 }}
              className="w-full max-w-md glass-panel rounded-[32px] p-6 space-y-5 relative"
            >
              <button
                type="button"
                onClick={() => {
                  stopAllSpeech();
                  soundEngine.orbDeactivate();
                  setOrbState('IDLE');
                  setAssistantOpen(false);
                }}
                aria-label={t.close}
                className="absolute top-4 end-4 w-10 h-10 rounded-2xl glass-card-soft flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center space-y-1 pt-1">
                <h3 className="text-lg font-extrabold font-display flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#FF2D95]" />
                  <span>{t.assistantTitle}</span>
                </h3>
                <p className="text-xs text-slate-400">{t.assistantSubtitle}</p>
              </div>

              <div className="py-2">
                <HolographicOrb
                  state={orbState}
                  audioLevel={audioLevel}
                  size="md"
                  message={assistantMessage}
                  theme={userState.theme}
                  reduceMotion={userState.reduceMotion}
                />
              </div>

              {voiceWarning && (
                <p className="text-[11px] text-center text-[#FF7A18] font-semibold">
                  {t.voiceUnavailableNotice}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => speakNativePhrase(assistantMessage, 'IDLE')}
                  className="neon-btn min-h-[46px] px-3 rounded-[22px] lg-btn-primary text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{t.replayMessage}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAllSpeech();
                    soundEngine.orbDeactivate();
                    setAudioLevel(0);
                    setOrbState('IDLE');
                  }}
                  className="neon-btn min-h-[46px] px-3 rounded-[22px] glass-card-soft text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <VolumeX className="w-4 h-4 text-[#FF2D95]" />
                  <span>{t.stopSpeech}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.orbActivate();
                  const nextMsg = getLocalAssistantMessage(userState.nativeLanguage, 'motivate');
                  setAssistantMessage(nextMsg);
                  speakNativePhrase(nextMsg, 'IDLE');
                }}
                className="neon-btn w-full min-h-[48px] rounded-[22px] lg-btn-center lg-keep-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t.motivateMe}</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
