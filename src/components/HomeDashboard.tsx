import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Play,
  Flame,
  Zap,
  Crown,
  CheckCircle2,
  BookOpen,
  Headphones,
  Puzzle,
  Trophy,
  ChevronRight,
  WifiOff,
  Sparkles,
  Award,
} from 'lucide-react';
import { LocaleStrings } from '../i18n/locales';
import { PracticeModeType, SentenceEntry, UserState, VolumeMeta } from '../types';
import { HolographicOrb } from './HolographicOrb';
import { getOfflineTranslation } from '../utils/exerciseEngine';
import { getLocalAssistantMessage } from '../utils/localAssistant';
import { soundEngine } from '../utils/sound';

interface HomeDashboardProps {
  t: LocaleStrings;
  rtl: boolean;
  userState: UserState;
  volumes: VolumeMeta[];
  currentSentence?: SentenceEntry;
  onStartLesson: (sentenceId: number) => void;
  onOpenVolume: (volId: number) => void;
  onOpenPractice: (mode: PracticeModeType) => void;
  onOpenSubscription: () => void;
}

function useAnimatedValue(target: number, reduceMotion: boolean): number {
  const [display, setDisplay] = useState(target);
  useEffect(() => {
    if (reduceMotion) {
      setDisplay(target);
      return;
    }
    const start = display;
    const diff = target - start;
    if (diff === 0) return;
    const duration = 450;
    const startTime = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, reduceMotion]);
  return display;
}

export function HomeDashboard({
  t,
  rtl,
  userState,
  volumes,
  currentSentence,
  onStartLesson,
  onOpenVolume,
  onOpenPractice,
  onOpenSubscription,
}: HomeDashboardProps) {
  const completedSet = new Set(userState.completedIds);
  const completedCount = userState.completedIds.length;
  const overallPct = Math.round((completedCount / 5000) * 1000) / 10;
  const dailyPct = Math.min(
    100,
    Math.round((userState.todayCompleted / Math.max(1, userState.dailyGoal)) * 100)
  );
  const isPremium = userState.plan !== 'free';
  const isLight = userState.theme === 'light';
  const greeting = getLocalAssistantMessage(userState.nativeLanguage, 'welcome');
  const level = Math.floor(userState.xp / 100) + 1;
  const levelPct = userState.xp % 100;
  const animatedXp = useAnimatedValue(userState.xp, userState.reduceMotion);

  return (
    <div className="space-y-5 pb-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <motion.div
          initial={userState.reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-8 glass-panel rounded-[30px] p-5 sm:p-7 relative overflow-hidden flex flex-col sm:flex-row items-center gap-6"
        >
          <div className="shrink-0 relative z-10 py-2 px-3">
            <HolographicOrb
              state="IDLE"
              size="lg"
              theme={userState.theme}
              reduceMotion={userState.reduceMotion}
              onTap={() => {
                soundEngine.orbActivate();
                onStartLesson(userState.currentSentenceId);
              }}
            />
          </div>

          <div className="flex-1 space-y-4 relative z-10 text-center sm:text-start w-full">
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/1795446158149_a25c74ac.jpg"
                  alt="Mostaqbalak"
                  className="w-9 h-9 rounded-2xl object-cover border border-white/40"
                />
                <span className="text-sm font-extrabold lg-text-trans">{t.taglineEn}</span>
              </div>
              {!isPremium ? (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.tap();
                    onOpenSubscription();
                  }}
                  className="neon-btn min-h-[36px] px-3.5 py-1.5 rounded-2xl lg-btn-gold text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>{t.premiumTag}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold lg-btn-gold px-3 py-1 rounded-2xl">
                  <Crown className="w-3.5 h-3.5" />
                  {t.premiumTag}
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed">{greeting}</p>

            {currentSentence && (
              <div className="glass-card-soft rounded-[24px] p-4 text-start space-y-1">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono-num lg-text-accent font-extrabold">
                    {t.sentenceLabel} {currentSentence.id} {t.of5000}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 font-semibold"
                    style={{ color: isLight ? '#00875A' : '#00F5A0' }}
                  >
                    <WifiOff className="w-3 h-3" />
                    {t.offlineReadyTag}
                  </span>
                </div>
                <p dir="ltr" className="text-base sm:text-lg font-extrabold">
                  {currentSentence.en}
                </p>
                <p className="text-xs font-bold lg-text-trans mt-1">
                  {getOfflineTranslation(currentSentence, userState.nativeLanguage).primary}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                onStartLesson(userState.currentSentenceId);
              }}
              className="neon-btn w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-[24px] lg-btn-primary font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>
                {t.continueLearning} ({userState.currentSentenceId})
              </span>
            </button>
          </div>
        </motion.div>

        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          {/* XP, Level & Streak Panel */}
          <div className="glass-panel rounded-[28px] p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs text-slate-400 font-semibold">{t.xpLabel}</div>
                <div
                  className="text-2xl sm:text-3xl font-extrabold font-mono-num flex items-center gap-1.5"
                  style={{ color: isLight ? '#C95B00' : '#FFE600' }}
                >
                  <Zap className="w-6 h-6 fill-current" />
                  <span>{animatedXp.toLocaleString()}</span>
                </div>
              </div>
              <div className="h-10 w-px bg-white/15" />
              <div className="space-y-1 text-end">
                <div className="text-xs text-slate-400 font-semibold">{t.streakLabel}</div>
                <div
                  className="text-2xl sm:text-3xl font-extrabold font-mono-num flex items-center justify-end gap-1.5"
                  style={{ color: isLight ? '#00875A' : '#00F5A0' }}
                >
                  <Flame className="w-6 h-6 fill-current" />
                  <span>{userState.streak}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-white/15 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="flex items-center gap-1.5 lg-text-accent">
                  <Award className="w-4 h-4 text-[#FF7A18]" />
                  {t.levelLabel} {level}
                </span>
                <span className="font-mono-num text-slate-400">{levelPct}/100 XP</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/15 overflow-hidden border border-white/20">
                <div
                  className="h-full rounded-full lg-progress-fill transition-all duration-500"
                  style={{ width: `${Math.max(4, levelPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Daily Challenge & Overall Progress */}
          <div className="glass-panel rounded-[28px] p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold lg-text-trans">
                <Sparkles className="w-4 h-4 text-[#FF2D95]" />
                <span>{t.dailyChallengeTitle}</span>
              </div>
              <span className="font-mono-num text-xs font-extrabold lg-text-accent">
                {userState.todayCompleted} / {userState.dailyGoal}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">{t.dailyChallengeDesc}</p>
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden border border-white/20">
              <div
                className="h-full rounded-full lg-progress-fill transition-all duration-500"
                style={{ width: `${Math.max(3, dailyPct)}%` }}
              />
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-400">{t.overallProgress}</span>
                <span className="font-mono-num lg-text-trans font-extrabold">
                  {completedCount} / 5,000 ({overallPct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden border border-white/20">
                <div
                  className="h-full rounded-full lg-progress-fill transition-all duration-500"
                  style={{ width: `${Math.max(2, overallPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-extrabold font-display">
          {t.quickModes}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              key: 'vocab' as PracticeModeType,
              label: t.vocabReview,
              icon: BookOpen,
              btnClass: 'lg-btn-primary',
            },
            {
              key: 'listening' as PracticeModeType,
              label: t.listeningPractice,
              icon: Headphones,
              btnClass: 'lg-btn-secondary',
            },
            {
              key: 'fill_blank' as PracticeModeType,
              label: t.fillBlankPractice,
              icon: Puzzle,
              btnClass: 'lg-btn-center lg-keep-white',
            },
            {
              key: 'achievements' as PracticeModeType,
              label: t.achievements,
              icon: Trophy,
              btnClass: 'lg-btn-gold',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  soundEngine.tap();
                  onOpenPractice(item.key);
                }}
                className="neon-btn glass-panel rounded-[26px] p-4 flex items-center gap-3.5 text-start cursor-pointer min-h-[78px]"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${item.btnClass} flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <span className="font-extrabold text-sm leading-snug">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-extrabold font-display">
            {t.curriculumMap}
          </h2>
          {!isPremium && (
            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                onOpenSubscription();
              }}
              className="text-xs font-extrabold lg-text-trans hover:underline cursor-pointer"
            >
              {t.unlockPremium} →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {volumes.map((vol) => {
            const startId = (vol.id - 1) * 500 + 1;
            const endId = vol.id * 500;
            let doneInVol = 0;
            for (let id = startId; id <= endId; id++) {
              if (completedSet.has(id)) doneInVol++;
            }
            const pct = Math.round((doneInVol / 500) * 100);
            const localizedVolTitle =
              vol.titles?.[userState.nativeLanguage] || vol.titleEn;

            return (
              <button
                key={vol.id}
                type="button"
                onClick={() => {
                  soundEngine.tap();
                  onOpenVolume(vol.id);
                }}
                className="neon-btn glass-panel rounded-[26px] p-4 text-start flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono-num font-extrabold lg-text-accent">
                      {t.volumeLabel} {vol.id} · {startId}–{endId}
                    </div>
                    <h3 className="text-sm font-extrabold mt-1 line-clamp-2">
                      {localizedVolTitle}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                      {vol.titleEn}
                    </p>
                  </div>
                  {pct === 100 ? (
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: isLight ? '#00875A' : '#00F5A0' }}
                    />
                  ) : (
                    <ChevronRight
                      className={`w-4 h-4 text-slate-400 shrink-0 mt-0.5 ${
                        rtl ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono-num">
                    <span className="font-extrabold lg-text-trans">
                      {pct}%
                    </span>
                    <span className="text-slate-400">{doneInVol}/500</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/15 overflow-hidden border border-white/20">
                    <div
                      className="h-full rounded-full lg-progress-fill transition-all"
                      style={{ width: `${Math.max(3, pct)}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
