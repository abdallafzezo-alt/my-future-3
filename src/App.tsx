import { useEffect, useMemo, useState } from 'react';
import {
  Home,
  BookOpen,
  GraduationCap,
  Settings,
  Flame,
  Zap,
  Crown,
  Trophy,
  Heart,
  Infinity as InfinityIcon,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ActiveTab,
  LanguageCode,
  PlanTier,
  PracticeModeType,
  SentenceEntry,
  UserState,
  VolumeMeta,
} from './types';
import { getLocale, isRtlLanguage } from './i18n/locales';
import { loadOfflineCurriculum, saveOfflineCurriculum } from './utils/offlineStorage';
import { soundEngine } from './utils/sound';
import { LiquidGlassStyles } from './components/LiquidGlassStyles';
import { SplashView } from './components/SplashView';
import { OnboardingView } from './components/OnboardingView';
import { HomeDashboard } from './components/HomeDashboard';
import { CurriculumBrowser } from './components/CurriculumBrowser';
import { LessonStage } from './components/LessonStage';
import { PracticeModesView, BADGE_DEFS } from './components/PracticeModesView';
import { SubscriptionModal } from './components/SubscriptionModal';
import { SettingsView } from './components/SettingsView';
import { FlagIcon } from './components/FlagIcon';

const STORAGE_KEY = 'mostaqbalak_local_state_v2';
const MILESTONES = [10, 50, 100, 500, 1000, 5000];
const MAX_HEARTS = 3;
const HEARTS_COOLDOWN_MS = 12 * 60 * 60 * 1000;

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatCooldown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

const DEFAULT_USER_STATE: UserState = {
  nativeLanguage: 'ar',
  theme: 'dark',
  onboardingCompleted: false,
  dailyGoal: 10,
  xp: 0,
  streak: 1,
  lastActiveDate: todayStr(),
  todayCompleted: 0,
  currentSentenceId: 1,
  completedIds: [],
  masteredVocab: [],
  badges: [],
  plan: 'free',
  productId: 'free',
  hearts: MAX_HEARTS,
  heartsResetAt: null,
  voiceVolume: 1.0,
  sfxVolume: 0.75,
  ambientVolume: 0.25,
  startupSoundEnabled: true,
  speechRate: 1.0,
  reminderEnabled: true,
  reduceMotion: false,
};

function loadInitialUserState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_USER_STATE;
    const parsed = JSON.parse(raw) as Partial<UserState>;
    const today = todayStr();
    const sameDay = parsed.lastActiveDate === today;
    const completedIds = Array.isArray(parsed.completedIds) ? parsed.completedIds : [];
    const savedId = Math.min(5000, Math.max(1, parsed.currentSentenceId ?? 1));

    let hearts =
      typeof parsed.hearts === 'number'
        ? Math.min(MAX_HEARTS, Math.max(0, Math.floor(parsed.hearts)))
        : MAX_HEARTS;
    let heartsResetAt =
      typeof parsed.heartsResetAt === 'number' ? parsed.heartsResetAt : null;

    if (hearts === 0 && (!heartsResetAt || Date.now() >= heartsResetAt)) {
      hearts = MAX_HEARTS;
      heartsResetAt = null;
    } else if (hearts > 0) {
      heartsResetAt = null;
    }

    return {
      ...DEFAULT_USER_STATE,
      ...parsed,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      currentSentenceId: savedId,
      todayCompleted: sameDay ? parsed.todayCompleted ?? 0 : 0,
      lastActiveDate: parsed.lastActiveDate || today,
      completedIds,
      masteredVocab: Array.isArray(parsed.masteredVocab) ? parsed.masteredVocab : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      hearts,
      heartsResetAt,
      startupSoundEnabled: Boolean(parsed.startupSoundEnabled ?? true),
      reduceMotion: Boolean(parsed.reduceMotion),
    };
  } catch {
    return DEFAULT_USER_STATE;
  }
}

export default function App() {
  const [sentences, setSentences] = useState<SentenceEntry[]>([]);
  const [volumes, setVolumes] = useState<VolumeMeta[]>([]);
  const [loadProgress, setLoadProgress] = useState(20);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const ready = dataLoaded && splashDone;

  const [userState, setUserState] = useState<UserState>(loadInitialUserState);

  const [activeTab, setActiveTab] = useState<ActiveTab>('lesson');
  const [selectedVolume, setSelectedVolume] = useState(1);
  const [practiceMode, setPracticeMode] = useState<PracticeModeType>('vocab');
  const [showSubscription, setShowSubscription] = useState(false);
  const [milestoneBanner, setMilestoneBanner] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const t = getLocale(userState.nativeLanguage);
  const rtl = isRtlLanguage(userState.nativeLanguage);
  const isLight = userState.theme === 'light';
  const level = Math.floor(userState.xp / 100) + 1;

  // Live 12-hour heart refill timer for Free users with 0 hearts
  useEffect(() => {
    if (userState.plan !== 'free' || userState.hearts > 0 || !userState.heartsResetAt) {
      return;
    }
    const resetAt = userState.heartsResetAt;
    if (Date.now() >= resetAt) {
      setUserState((prev) => ({ ...prev, hearts: MAX_HEARTS, heartsResetAt: null }));
      return;
    }
    setNowMs(Date.now());
    const id = setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (now >= resetAt) {
        setUserState((prev) => ({ ...prev, hearts: MAX_HEARTS, heartsResetAt: null }));
      }
    }, 1000);
    return () => clearInterval(id);
  }, [userState.plan, userState.hearts, userState.heartsResetAt]);

  const heartsRemainingMs =
    userState.plan === 'free' && userState.hearts === 0 && userState.heartsResetAt
      ? Math.max(0, userState.heartsResetAt - nowMs)
      : 0;
  const heartsCooldownText =
    userState.plan === 'free' && userState.hearts === 0 && heartsRemainingMs > 0
      ? formatCooldown(heartsRemainingMs)
      : null;

  useEffect(() => {
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.documentElement.lang = userState.nativeLanguage;
  }, [rtl, userState.nativeLanguage]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(userState.theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', userState.theme === 'light' ? '#F2F2F7' : '#0B0B14');
    }
  }, [userState.theme]);

  useEffect(() => {
    soundEngine.setVolumes(
      userState.voiceVolume,
      userState.sfxVolume,
      userState.ambientVolume
    );
  }, [userState.voiceVolume, userState.sfxVolume, userState.ambientVolume]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
    } catch {
      // ignore
    }
  }, [userState]);

  // Smooth 5.0s animated splash intro timing
  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  // Load 5,000 original sentences + 10-language local translations offline-first via IndexedDB
  useEffect(() => {
    let active = true;

    async function bootOfflineFirst() {
      try {
        setLoadProgress(30);
        const cached = await loadOfflineCurriculum();
        if (cached && active) {
          setVolumes(cached.volumes);
          setSentences(cached.sentences);
          setLoadProgress(100);
          setDataLoaded(true);
          return;
        }

        setLoadProgress(50);
        const [vRes, sRes, tRes] = await Promise.all([
          fetch('/data/volumes-localized.json'),
          fetch('/data/sentences.json'),
          fetch('/data/translations.json'),
        ]);
        const vJson = (await vRes.json()) as VolumeMeta[];
        const sJson = (await sRes.json()) as SentenceEntry[];
        const tJson = (await tRes.json()) as Record<
          string,
          Partial<Record<LanguageCode, string>>
        >;
        if (!active) return;

        setLoadProgress(78);
        const mergedSentences: SentenceEntry[] = sJson.map((entry) => ({
          ...entry,
          translations: tJson[String(entry.id)],
        }));

        setVolumes(vJson);
        setSentences(mergedSentences);
        setLoadProgress(92);
        await saveOfflineCurriculum(vJson, mergedSentences);
        setLoadProgress(100);
        if (active) setDataLoaded(true);
      } catch (err) {
        console.error('Curriculum load error:', err);
        if (active) setDataLoaded(true);
      }
    }
    bootOfflineFirst();
    return () => {
      active = false;
    };
  }, []);

  const currentSentence = useMemo(() => {
    return sentences.find((s) => s.id === userState.currentSentenceId) || sentences[0];
  }, [sentences, userState.currentSentenceId]);

  function evaluateBadges(nextState: UserState): string[] {
    const owned = new Set(nextState.badges);
    let earnedNew = false;
    for (const b of BADGE_DEFS) {
      if (owned.has(b.id)) continue;
      if (
        (b.minCompleted && nextState.completedIds.length >= b.minCompleted) ||
        (b.minStreak && nextState.streak >= b.minStreak) ||
        (b.minXp && nextState.xp >= b.minXp)
      ) {
        owned.add(b.id);
        earnedNew = true;
      }
    }
    if (earnedNew) soundEngine.badge();
    return Array.from(owned);
  }

  function showMilestoneToast(text: string) {
    setMilestoneBanner(text);
    setTimeout(() => {
      setMilestoneBanner((cur) => (cur === text ? null : cur));
    }, 3200);
  }

  function handleCompleteOnboarding(lang: LanguageCode) {
    soundEngine.transition();
    setUserState((prev) => ({
      ...prev,
      nativeLanguage: lang,
      onboardingCompleted: true,
    }));
  }

  function handleStartSentence(sentenceId: number) {
    const safeId = Math.min(5000, Math.max(1, sentenceId));
    soundEngine.transition();
    setUserState((prev) => ({
      ...prev,
      currentSentenceId: safeId,
    }));
    setActiveTab('lesson');
  }

  function handleCompleteSentence(sentenceId: number, vocabWords: string[]) {
    const today = todayStr();
    setUserState((prev) => {
      const alreadyDone = prev.completedIds.includes(sentenceId);
      const nextCompleted = alreadyDone
        ? prev.completedIds
        : [...prev.completedIds, sentenceId].sort((a, b) => a - b);

      const isNewDay = prev.lastActiveDate !== today;
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const nextStreak = isNewDay
        ? prev.lastActiveDate === yesterday
          ? prev.streak + 1
          : 1
        : prev.streak;

      const nextVocab = Array.from(new Set([...prev.masteredVocab, ...vocabWords])).slice(0, 250);
      const earnedXp = alreadyDone ? 5 : 25;
      const nextXp = prev.xp + earnedXp;
      const prevLevel = Math.floor(prev.xp / 100) + 1;
      const nextLevel = Math.floor(nextXp / 100) + 1;

      if (!alreadyDone && MILESTONES.includes(nextCompleted.length)) {
        setTimeout(() => soundEngine.milestone(), 220);
        showMilestoneToast(
          `${t.milestoneReached} · ${nextCompleted.length.toLocaleString()} ${t.sentencesUnit}`
        );
      } else if (nextLevel > prevLevel) {
        setTimeout(() => soundEngine.levelUp(), 220);
        showMilestoneToast(`${t.levelLabel} ${nextLevel}!`);
      }

      const nextTodayCount = isNewDay ? 1 : prev.todayCompleted + (alreadyDone ? 0 : 1);

      const draft: UserState = {
        ...prev,
        completedIds: nextCompleted,
        masteredVocab: nextVocab,
        xp: nextXp,
        streak: nextStreak,
        lastActiveDate: today,
        todayCompleted: nextTodayCount,
        currentSentenceId: sentenceId,
      };
      draft.badges = evaluateBadges(draft);
      return draft;
    });
  }

  function handleAutoAdvanceSentence(solvedId: number) {
    const nextId = Math.min(5000, solvedId + 1);
    soundEngine.transition();
    setUserState((prev) => ({
      ...prev,
      currentSentenceId: nextId,
    }));
  }

  function handleConsumeHeart() {
    setUserState((prev) => {
      if (prev.plan !== 'free' || prev.hearts <= 0) return prev;
      const nextHearts = Math.max(0, prev.hearts - 1);
      const nextResetAt = nextHearts === 0 ? Date.now() + HEARTS_COOLDOWN_MS : null;
      if (nextHearts === 0) {
        setNowMs(Date.now());
      }
      return {
        ...prev,
        hearts: nextHearts,
        heartsResetAt: nextResetAt,
      };
    });
  }

  function handleAddXp(amount: number) {
    setUserState((prev) => {
      const nextXp = prev.xp + amount;
      const prevLevel = Math.floor(prev.xp / 100) + 1;
      const nextLevel = Math.floor(nextXp / 100) + 1;
      if (nextLevel > prevLevel) {
        setTimeout(() => soundEngine.levelUp(), 160);
        showMilestoneToast(`${t.levelLabel} ${nextLevel}!`);
      }
      const draft = { ...prev, xp: nextXp };
      draft.badges = evaluateBadges(draft);
      return draft;
    });
  }

  function handleChangeLanguage(lang: LanguageCode) {
    soundEngine.select();
    setUserState((prev) => ({ ...prev, nativeLanguage: lang }));
  }

  function handleUpdateSettings(patch: Partial<UserState>) {
    setUserState((prev) => ({ ...prev, ...patch }));
  }

  function handleSelectPlan(plan: PlanTier, productId: UserState['productId']) {
    soundEngine.milestone();
    setUserState((prev) => ({
      ...prev,
      plan,
      productId,
      hearts: MAX_HEARTS,
      heartsResetAt: null,
    }));
  }

  function handleResetProgress() {
    const keptLang = userState.nativeLanguage;
    const keptTheme = userState.theme;
    const reset: UserState = {
      ...DEFAULT_USER_STATE,
      nativeLanguage: keptLang,
      theme: keptTheme,
      onboardingCompleted: true,
    };
    setUserState(reset);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reset));
  }

  if (!ready) {
    return (
      <>
        <LiquidGlassStyles />
        <SplashView
          t={t}
          progress={loadProgress}
          startupSoundEnabled={userState.startupSoundEnabled}
          reduceMotion={userState.reduceMotion}
        />
      </>
    );
  }

  if (!userState.onboardingCompleted) {
    return (
      <>
        <LiquidGlassStyles />
        <OnboardingView
          initialLanguage={userState.nativeLanguage}
          theme={userState.theme}
          onComplete={handleCompleteOnboarding}
        />
      </>
    );
  }

  // Exact 4 buttons from the right: الرئيسية، المنهج، الدرس، الإعدادات (بدون زر التدريب)
  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'curriculum', label: t.navCurriculum, icon: BookOpen },
    { id: 'lesson', label: t.navLesson, icon: GraduationCap },
    { id: 'settings', label: t.navSettings, icon: Settings },
  ];

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className={`${
        activeTab === 'lesson' ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'
      } lg-canvas flex flex-col relative ${userState.reduceMotion ? 'reduce-motion' : ''}`}
    >
      <LiquidGlassStyles />

      {/* Soft Gradient Light Spheres Behind Liquid Glass */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {isLight ? (
          <>
            <div
              className="lg-ambient-orb absolute -top-24 -left-20 w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full blur-3xl opacity-55"
              style={{ background: 'radial-gradient(circle, #00D9F5 0%, #7C5CFF 65%, transparent 100%)' }}
            />
            <div
              className="lg-ambient-orb absolute top-1/3 -right-24 w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full blur-3xl opacity-50"
              style={{ animationDelay: '3s', background: 'radial-gradient(circle, #FF2D95 0%, #FFB020 70%, transparent 100%)' }}
            />
            <div
              className="lg-ambient-orb absolute -bottom-24 left-1/4 w-80 h-80 sm:w-[460px] sm:h-[460px] rounded-full blur-3xl opacity-45"
              style={{ animationDelay: '6s', background: 'radial-gradient(circle, #00F5A0 0%, #FFE600 65%, #FF7A18 100%)' }}
            />
          </>
        ) : (
          <>
            <div
              className="lg-ambient-orb absolute -top-24 -left-20 w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full blur-3xl opacity-45"
              style={{ background: 'radial-gradient(circle, #00D9F5 0%, #7C5CFF 62%, transparent 100%)' }}
            />
            <div
              className="lg-ambient-orb absolute top-1/3 -right-24 w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full blur-3xl opacity-40"
              style={{ animationDelay: '3s', background: 'radial-gradient(circle, #FF2D95 0%, #7C5CFF 65%, transparent 100%)' }}
            />
            <div
              className="lg-ambient-orb absolute -bottom-24 left-1/4 w-80 h-80 sm:w-[460px] sm:h-[460px] rounded-full blur-3xl opacity-38"
              style={{ animationDelay: '6s', background: 'radial-gradient(circle, #B6FF00 0%, #00F5A0 50%, #00B8FF 100%)' }}
            />
          </>
        )}
      </div>

      {/* Liquid Glass Top Header */}
      <header className="sticky top-0 z-30 shrink-0 px-2.5 sm:px-6 pt-2">
        <div className="max-w-7xl mx-auto lg-header rounded-[26px] px-3 sm:px-5 h-13 sm:h-14 flex items-center justify-between gap-3">
          <div
            onClick={() => {
              soundEngine.tap();
              setActiveTab('home');
            }}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <img
              src="/assets/aistudio/1795446158149_a25c74ac.jpg"
              alt="Mostaqbalak"
              className="w-9 h-9 rounded-2xl object-cover border border-white/40 shadow"
            />
            <div>
              <div className="font-extrabold font-display text-sm sm:text-base leading-none">
                Mostaqbalak
              </div>
              <div className="flex items-center gap-1.5 text-[11px] lg-text-trans font-extrabold mt-0.5 truncate max-w-[160px] sm:max-w-none">
                <FlagIcon code={userState.nativeLanguage} className="w-4 h-3" />
                <span className="truncate">
                  {t.brandName} · {t.levelLabel} {level}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* 3 Hearts (Free) or Infinite Hearts (Paid) Pill */}
            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                setShowSubscription(true);
              }}
              aria-label={userState.plan === 'free' ? t.heartsLabel : t.infiniteHeartsLabel}
              className="neon-btn min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-2xl glass-card-soft flex items-center gap-1 cursor-pointer"
            >
              {userState.plan === 'free' ? (
                <>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((idx) => {
                      const alive = idx <= userState.hearts;
                      return (
                        <Heart
                          key={idx}
                          className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-all ${
                            alive
                              ? 'text-[#FF2D95] fill-[#FF2D95] drop-shadow-[0_0_6px_rgba(255,45,149,0.65)]'
                              : isLight
                              ? 'text-slate-400/55'
                              : 'text-white/25'
                          }`}
                        />
                      );
                    })}
                  </div>
                  {heartsCooldownText && (
                    <span className="font-mono-num text-[10px] sm:text-xs font-extrabold text-[#FF2D95] ms-1">
                      {heartsCooldownText}
                    </span>
                  )}
                </>
              ) : (
                <span className="flex items-center gap-1 text-xs font-extrabold">
                  <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FF2D95] fill-[#FF2D95]" />
                  <InfinityIcon
                    className="w-4 h-4"
                    style={{ color: isLight ? '#00875A' : '#00F5A0' }}
                  />
                </span>
              )}
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-2xl glass-card-soft text-xs font-mono-num font-extrabold">
              <span
                className="flex items-center gap-1"
                style={{ color: isLight ? '#C95B00' : '#FFE600' }}
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                {userState.xp}
              </span>
              <span
                className="flex items-center gap-1"
                style={{ color: isLight ? '#00875A' : '#00F5A0' }}
              >
                <Flame className="w-3.5 h-3.5 fill-current" />
                {userState.streak}
              </span>
            </div>

            {userState.plan === 'free' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.tap();
                  setShowSubscription(true);
                }}
                aria-label={t.premiumTag}
                className="neon-btn min-h-[36px] px-2.5 sm:px-3 rounded-2xl lg-btn-gold text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t.premiumTag}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Milestone / Lock Toast Banner */}
      <AnimatePresence>
        {milestoneBanner && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.95 }}
            className="fixed top-18 inset-x-0 z-50 flex justify-center px-4 pointer-events-none"
          >
            <div className="px-5 py-2.5 rounded-3xl lg-btn-center lg-keep-white font-extrabold text-xs sm:text-sm shadow-2xl flex items-center gap-2 border border-white/40">
              <Trophy className="w-4 h-4 shrink-0" />
              <span>{milestoneBanner}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Stage */}
      <main
        className={`relative z-10 flex-1 w-full max-w-7xl mx-auto px-2.5 sm:px-6 ${
          activeTab === 'lesson'
            ? 'min-h-0 py-2 pb-[88px] flex flex-col justify-center overflow-hidden'
            : 'pt-4 pb-28'
        }`}
      >
        {activeTab === 'home' && (
          <HomeDashboard
            t={t}
            rtl={rtl}
            userState={userState}
            volumes={volumes}
            currentSentence={currentSentence}
            onStartLesson={handleStartSentence}
            onOpenVolume={(volId) => {
              setSelectedVolume(volId);
              setActiveTab('curriculum');
            }}
            onOpenPractice={(mode) => {
              setPracticeMode(mode);
              setActiveTab('practice');
            }}
            onOpenSubscription={() => setShowSubscription(true)}
          />
        )}

        {activeTab === 'curriculum' && (
          <CurriculumBrowser
            t={t}
            rtl={rtl}
            sentences={sentences}
            volumes={volumes}
            userState={userState}
            selectedVolume={selectedVolume}
            onSelectVolume={setSelectedVolume}
            onSelectSentence={handleStartSentence}
          />
        )}

        {activeTab === 'lesson' && currentSentence && (
          <LessonStage
            t={t}
            rtl={rtl}
            sentence={currentSentence}
            allSentences={sentences}
            volumeMeta={volumes.find((v) => v.id === currentSentence.vol)}
            userState={userState}
            heartsCooldownText={heartsCooldownText}
            onCompleteSentence={handleCompleteSentence}
            onAutoAdvanceSentence={handleAutoAdvanceSentence}
            onConsumeHeart={handleConsumeHeart}
            onOpenSubscription={() => setShowSubscription(true)}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeModesView
            t={t}
            mode={practiceMode}
            onChangeMode={setPracticeMode}
            sentences={sentences}
            userState={userState}
            onAddXp={handleAddXp}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            t={t}
            userState={userState}
            onChangeLanguage={handleChangeLanguage}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
            onOpenSubscription={() => setShowSubscription(true)}
          />
        )}
      </main>

      {/* Fixed Apple Liquid Glass 4-Tab Bottom Navigation (Order from Right: الرئيسية، المنهج، الدرس، الإعدادات) */}
      <nav className="fixed bottom-2.5 left-2.5 right-2.5 z-40 pointer-events-none">
        <div
          dir="rtl"
          className="max-w-3xl mx-auto lg-bottom-bar rounded-[28px] border grid grid-cols-4 h-[66px] items-center px-2 sm:px-3 gap-1.5 pointer-events-auto"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.tap();
                  if (item.id !== activeTab) soundEngine.transition();
                  setActiveTab(item.id);
                }}
                className={`min-h-[50px] flex flex-col items-center justify-center gap-0.5 rounded-[22px] cursor-pointer transition-all active:scale-95 ${
                  active
                    ? 'lg-btn-center lg-keep-white shadow-md border border-white/40'
                    : isLight
                    ? 'text-[#1D1D1F] hover:bg-black/5'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span
                  dir={rtl ? 'rtl' : 'ltr'}
                  className="text-[11px] font-extrabold truncate max-w-[82px]"
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {showSubscription && (
        <SubscriptionModal
          t={t}
          userState={userState}
          onSelectPlan={handleSelectPlan}
          onClose={() => setShowSubscription(false)}
        />
      )}
    </div>
  );
}
