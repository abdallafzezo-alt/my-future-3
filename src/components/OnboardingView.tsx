import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Check, ArrowRight, Globe2 } from 'lucide-react';
import { getLocale, isRtlLanguage } from '../i18n/locales';
import { APP_LANGUAGES } from '../data/languages';
import { LanguageCode, ThemeMode } from '../types';
import { HolographicOrb } from './HolographicOrb';
import { FlagIcon } from './FlagIcon';
import { soundEngine } from '../utils/sound';

interface OnboardingViewProps {
  initialLanguage: LanguageCode;
  theme?: ThemeMode;
  onComplete: (lang: LanguageCode) => void;
}

export function OnboardingView({
  initialLanguage,
  theme = 'dark',
  onComplete,
}: OnboardingViewProps) {
  const [selected, setSelected] = useState<LanguageCode>(initialLanguage);
  const [query, setQuery] = useState('');

  const t = getLocale(selected);
  const rtl = isRtlLanguage(selected);
  const isLight = theme === 'light';

  const filtered = APP_LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(query.toLowerCase()) ||
      l.code.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="min-h-screen lg-canvas flex items-center justify-center p-4 sm:p-8 relative overflow-hidden"
    >
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className="lg-ambient-orb absolute -top-24 -left-20 w-80 h-80 rounded-full blur-3xl opacity-45"
          style={{
            background: isLight
              ? 'radial-gradient(circle, #00D9F5 0%, #7C5CFF 65%, transparent 100%)'
              : 'radial-gradient(circle, #00F5A0 0%, #00D9F5 65%, transparent 100%)',
          }}
        />
        <div
          className="lg-ambient-orb absolute -bottom-24 -right-20 w-80 h-80 rounded-full blur-3xl opacity-40"
          style={{
            background: 'radial-gradient(circle, #FF2D95 0%, #7C5CFF 65%, transparent 100%)',
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-5xl glass-panel rounded-[32px] p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-5 flex flex-col items-center text-center space-y-5">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/1795446158149_a25c74ac.jpg"
              alt="Mostaqbalak Logo"
              className="w-16 h-16 rounded-2xl object-cover border border-white/40 shadow-lg"
            />
            <div className="text-start">
              <div className="text-xl font-extrabold font-display tracking-tight">
                Mostaqbalak
              </div>
              <div className="text-xs font-extrabold lg-text-trans">{t.taglineSub}</div>
            </div>
          </div>

          <HolographicOrb state="IDLE" size="lg" theme={theme} message={t.welcomeSubtitle} />

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display lg-text-accent">
              Welcome to Mostaqbalak
            </h1>
            <p className="text-sm font-bold lg-text-trans">
              Your Future Starts Here!
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold font-display flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-[#00D9F5]" />
              <span>What is your native language?</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{t.askNativeLang}</p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchLanguage}
              className="w-full min-h-[46px] ps-10 pe-4 rounded-[22px] glass-card-soft text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00D9F5]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pe-1">
            {filtered.map((lang) => {
              const active = selected === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    soundEngine.select();
                    setSelected(lang.code);
                  }}
                  className={`neon-btn min-h-[56px] px-4 py-2.5 rounded-[22px] flex items-center justify-between gap-3 text-start transition-all cursor-pointer border ${
                    active ? 'lg-btn-primary border-transparent' : 'glass-card-soft hover:brightness-110'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FlagIcon code={lang.code} className="w-8 h-6" />
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm truncate">
                        {lang.name}
                      </div>
                      {lang.code === 'ar' && (
                        <div className="text-[11px] opacity-75 truncate">
                          العربية · من اليمين لليسار
                        </div>
                      )}
                    </div>
                  </div>
                  {active && (
                    <span className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.sentenceDone();
              onComplete(selected);
            }}
            className="neon-btn w-full min-h-[54px] rounded-[24px] lg-btn-center lg-keep-white font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t.startLearning}</span>
            <ArrowRight className={`w-5 h-5 ${rtl ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
