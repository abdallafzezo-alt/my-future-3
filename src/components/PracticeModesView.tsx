import { useMemo, useState } from 'react';
import { BookOpen, Headphones, Puzzle, Trophy, Volume2, Award, CheckCircle2, Flame, Zap } from 'lucide-react';
import { LocaleStrings } from '../i18n/locales';
import { BadgeDef, PracticeModeType, SentenceEntry, UserState } from '../types';
import { buildCompleteMissingQuiz, buildListenChooseQuiz, getOfflineTranslation } from '../utils/exerciseEngine';
import { getFeedback, LangCode as FeedbackLangCode } from '../data/feedbackMessages';
import { soundEngine, speakTextWithSync } from '../utils/sound';

function toFeedbackLang(lang: string): FeedbackLangCode {
  const valid: FeedbackLangCode[] = ['ar', 'en', 'fr', 'es', 'pt', 'de', 'zh', 'ru', 'hi', 'ja'];
  return valid.includes(lang as FeedbackLangCode) ? (lang as FeedbackLangCode) : 'en';
}

interface PracticeModesViewProps {
  t: LocaleStrings;
  mode: PracticeModeType;
  onChangeMode: (m: PracticeModeType) => void;
  sentences: SentenceEntry[];
  userState: UserState;
  onAddXp: (amount: number) => void;
}

export const BADGE_DEFS: BadgeDef[] = [
  { id: 'first_step', icon: '🌱', minCompleted: 1 },
  { id: 'ten_mastered', icon: '⚡', minCompleted: 10 },
  { id: 'fifty_club', icon: '🌟', minCompleted: 50 },
  { id: 'streak_3', icon: '🔥', minStreak: 3 },
  { id: 'hundred_club', icon: '💎', minCompleted: 100 },
  { id: 'xp_500', icon: '⭐', minXp: 500 },
  { id: 'vol_1_hero', icon: '👑', minCompleted: 500 },
  { id: 'thousand_hero', icon: '🏆', minCompleted: 1000 },
  { id: 'all_5000', icon: '🚀', minCompleted: 5000 },
];

export function PracticeModesView({
  t,
  mode,
  onChangeMode,
  sentences,
  userState,
  onAddXp,
}: PracticeModesViewProps) {
  const isLight = userState.theme === 'light';
  const pool = sentences;

  const [sampleIdx, setSampleIdx] = useState(0);
  const currentSample = pool[(userState.currentSentenceId - 1 + sampleIdx) % Math.max(1, pool.length)];

  const [listenFeedback, setListenFeedback] = useState<'idle' | 'ok' | 'err'>('idle');
  const [listenFeedbackText, setListenFeedbackText] = useState('');
  const [fillFeedback, setFillFeedback] = useState<'idle' | 'ok' | 'err'>('idle');
  const [fillFeedbackText, setFillFeedbackText] = useState('');

  const listenEx = useMemo(
    () => (currentSample ? buildListenChooseQuiz(currentSample, pool) : null),
    [currentSample, pool]
  );
  const fillEx = useMemo(
    () => (currentSample ? buildCompleteMissingQuiz(currentSample, pool) : null),
    [currentSample, pool]
  );

  const badgeNames: Record<string, string> = {
    first_step: t.badgeFirstStep,
    ten_mastered: t.badgeTenMastered,
    fifty_club: t.badgeFifty,
    streak_3: t.badgeStreak3,
    hundred_club: t.badgeHundred,
    xp_500: t.badgeXp500,
    vol_1_hero: t.badgeVol1,
    thousand_hero: t.badgeThousand,
    all_5000: t.badgeAll5000,
  };

  function nextPracticeItem() {
    soundEngine.tap();
    setListenFeedback('idle');
    setListenFeedbackText('');
    setFillFeedback('idle');
    setFillFeedbackText('');
    setSampleIdx((i) => (i + 7) % Math.max(1, pool.length));
  }

  return (
    <div className="space-y-6 pb-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {(
          [
            ['vocab', t.vocabReview, BookOpen, 'lg-btn-primary'],
            ['listening', t.listeningPractice, Headphones, 'lg-btn-secondary'],
            ['fill_blank', t.fillBlankPractice, Puzzle, 'lg-btn-center lg-keep-white'],
            ['achievements', t.achievements, Trophy, 'lg-btn-gold'],
          ] as const
        ).map(([key, label, Icon, activeCls]) => {
          const active = mode === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                soundEngine.tap();
                onChangeMode(key);
              }}
              className={`neon-btn min-h-[48px] px-4 py-2.5 rounded-[24px] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                active ? `${activeCls} border-transparent` : 'glass-panel hover:brightness-110'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {mode === 'vocab' && currentSample && (
        <div className="glass-panel rounded-[30px] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold font-display">{t.vocabReview}</h2>
            <span className="font-mono-num text-xs font-extrabold lg-text-accent">
              {currentSample.id} {t.of5000}
            </span>
          </div>

          <div className="glass-card-soft rounded-[24px] p-5 space-y-2.5">
            <p dir="ltr" className="text-xl sm:text-2xl font-extrabold">
              {currentSample.en}
            </p>
            <p className="text-sm sm:text-base font-extrabold lg-text-trans">
              {getOfflineTranslation(currentSample, userState.nativeLanguage).primary}
            </p>
          </div>

          <div dir="ltr" className="flex flex-wrap gap-2.5">
            {currentSample.en
              .replace(/[^\w\s']/g, '')
              .split(/\s+/)
              .filter(Boolean)
              .map((word, idx) => (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  onClick={() => {
                    soundEngine.tap();
                    speakTextWithSync(word, 'en', {
                      rate: userState.speechRate,
                      volume: userState.voiceVolume,
                    });
                  }}
                  className="neon-btn min-h-[44px] px-4 py-2 rounded-[20px] glass-card-soft font-bold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#00D9F5]" />
                  <span>{word}</span>
                </button>
              ))}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() =>
                speakTextWithSync(currentSample.en, 'en', {
                  rate: userState.speechRate,
                  volume: userState.voiceVolume,
                })
              }
              className="neon-btn min-h-[48px] px-5 rounded-[22px] lg-btn-primary text-sm font-extrabold flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>{t.playAudio}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onAddXp(5);
                soundEngine.xp();
                nextPracticeItem();
              }}
              className="neon-btn flex-1 min-h-[48px] px-5 rounded-[22px] lg-btn-secondary font-extrabold text-sm cursor-pointer"
            >
              {t.nextSentence} (+5 XP)
            </button>
          </div>
        </div>
      )}

      {mode === 'listening' && currentSample && listenEx && (
        <div className="glass-panel rounded-[30px] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold font-display">{t.listeningPractice}</h2>
            <span className="font-mono-num text-xs font-extrabold lg-text-accent">
              {currentSample.id} {t.of5000}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              speakTextWithSync(currentSample.en, 'en', {
                rate: userState.speechRate,
                volume: userState.voiceVolume,
              })
            }
            className="neon-btn w-full min-h-[58px] rounded-[24px] lg-btn-primary font-extrabold text-base flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
            <span>{t.playAudio}</span>
          </button>

          <div dir="ltr" className="grid grid-cols-1 gap-2.5">
            {listenEx.options.map((opt, idx) => (
              <button
                key={`${opt.id}-${idx}`}
                type="button"
                onClick={() => {
                  const fbLang = toFeedbackLang(userState.nativeLanguage);
                  if (opt.isCorrect) {
                    setListenFeedback('ok');
                    setListenFeedbackText(getFeedback(fbLang, true));
                    soundEngine.celebrate();
                    onAddXp(10);
                    setTimeout(() => nextPracticeItem(), 1200);
                  } else {
                    setListenFeedback('err');
                    setListenFeedbackText(getFeedback(fbLang, false));
                    soundEngine.wrong();
                  }
                }}
                className="neon-btn min-h-[54px] px-4 py-3 rounded-[22px] glass-card-soft hover:brightness-110 text-start font-bold text-sm sm:text-base cursor-pointer"
              >
                {opt.text}
              </button>
            ))}
          </div>

          {listenFeedback !== 'idle' && (
            <div className="glass-card-soft rounded-[22px] p-4">
              <span
                className="text-sm font-extrabold"
                style={{
                  color:
                    listenFeedback === 'ok'
                      ? isLight
                        ? '#00875A'
                        : '#00F5A0'
                      : '#FF2D95',
                }}
              >
                {listenFeedbackText}
              </span>
            </div>
          )}
        </div>
      )}

      {mode === 'fill_blank' && currentSample && fillEx && (
        <div className="glass-panel rounded-[30px] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold font-display">{t.fillBlankPractice}</h2>
            <span className="font-mono-num text-xs font-extrabold lg-text-accent">
              {currentSample.id} {t.of5000}
            </span>
          </div>

          <div className="glass-card-soft rounded-[24px] p-5 space-y-2">
            <p dir="ltr" className="text-xl font-extrabold">
              {fillEx.blankedSentence}
            </p>
            <p className="text-sm font-bold lg-text-trans">
              {getOfflineTranslation(currentSample, userState.nativeLanguage).primary}
            </p>
          </div>

          <div dir="ltr" className="grid grid-cols-2 gap-3">
            {fillEx.options.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  const fbLang = toFeedbackLang(userState.nativeLanguage);
                  if (opt.isCorrect) {
                    setFillFeedback('ok');
                    setFillFeedbackText(getFeedback(fbLang, true));
                    soundEngine.celebrate();
                    onAddXp(15);
                    setTimeout(() => nextPracticeItem(), 1200);
                  } else {
                    setFillFeedback('err');
                    setFillFeedbackText(getFeedback(fbLang, false));
                    soundEngine.wrong();
                  }
                }}
                className="neon-btn min-h-[54px] px-4 py-3 rounded-[22px] glass-card-soft hover:brightness-110 font-extrabold text-sm sm:text-base cursor-pointer"
              >
                {opt.word}
              </button>
            ))}
          </div>

          {fillFeedback !== 'idle' && (
            <div className="glass-card-soft rounded-[22px] p-4">
              <div className="text-sm font-extrabold">
                <span
                  style={{
                    color:
                      fillFeedback === 'ok'
                        ? isLight
                          ? '#00875A'
                          : '#00F5A0'
                        : '#FF2D95',
                  }}
                >
                  {fillFeedbackText}
                </span>
                {fillFeedback === 'err' && (
                  <p className="text-xs text-slate-400 mt-1">
                    {t.correctExplainPrefix}{' '}
                    <span className="font-extrabold lg-text-trans">{fillEx.missingWord}</span>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'achievements' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-panel rounded-[26px] p-5 flex items-center gap-4">
              <Zap className="w-8 h-8 text-[#FF7A18] fill-current" />
              <div>
                <div className="text-xs text-slate-400">{t.xpLabel}</div>
                <div className="text-2xl font-extrabold font-mono-num">{userState.xp}</div>
              </div>
            </div>
            <div className="glass-panel rounded-[26px] p-5 flex items-center gap-4">
              <Flame
                className="w-8 h-8 fill-current"
                style={{ color: isLight ? '#00875A' : '#00F5A0' }}
              />
              <div>
                <div className="text-xs text-slate-400">{t.streakLabel}</div>
                <div className="text-2xl font-extrabold font-mono-num lg-text-accent">
                  {userState.streak} {t.days}
                </div>
              </div>
            </div>
            <div className="glass-panel rounded-[26px] p-5 flex items-center gap-4">
              <Award className="w-8 h-8 text-[#7C5CFF]" />
              <div>
                <div className="text-xs text-slate-400">{t.completed}</div>
                <div className="text-2xl font-extrabold font-mono-num">
                  {userState.completedIds.length} / 5,000
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {BADGE_DEFS.map((b) => {
              const unlocked =
                userState.badges.includes(b.id) ||
                (b.minCompleted && userState.completedIds.length >= b.minCompleted) ||
                (b.minStreak && userState.streak >= b.minStreak) ||
                (b.minXp && userState.xp >= b.minXp);

              return (
                <div
                  key={b.id}
                  className={`glass-panel rounded-[26px] p-4 flex items-center gap-4 ${
                    unlocked ? 'ring-1 ring-[#00F5A0]/60' : 'opacity-55'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl glass-card-soft flex items-center justify-center text-2xl shrink-0">
                    {b.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-extrabold text-sm truncate">
                      {badgeNames[b.id] || b.id}
                    </div>
                    <div className="text-xs text-slate-400 font-mono-num">
                      {b.minCompleted ? `${b.minCompleted.toLocaleString()} ${t.sentencesUnit}` : ''}
                      {b.minStreak ? `${b.minStreak} ${t.days}` : ''}
                      {b.minXp ? `${b.minXp} XP` : ''}
                    </div>
                  </div>
                  {unlocked && (
                    <CheckCircle2
                      className="w-5 h-5 shrink-0"
                      style={{ color: isLight ? '#00875A' : '#00F5A0' }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
