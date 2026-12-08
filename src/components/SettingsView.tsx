import { useState } from 'react';
import {
  Globe2,
  Volume2,
  Music,
  Bell,
  Shield,
  FileText,
  Trash2,
  Crown,
  Headphones,
  WifiOff,
  RotateCcw,
  Sparkles,
  Moon,
  Sun,
  Download,
} from 'lucide-react';
import { LocaleStrings } from '../i18n/locales';
import { APP_LANGUAGES } from '../data/languages';
import { LanguageCode, ThemeMode, UserState } from '../types';
import { FlagIcon } from './FlagIcon';
import { soundEngine } from '../utils/sound';

interface SettingsViewProps {
  t: LocaleStrings;
  userState: UserState;
  onChangeLanguage: (lang: LanguageCode) => void;
  onUpdateSettings: (patch: Partial<UserState>) => void;
  onResetProgress: () => void;
  onOpenSubscription: () => void;
}

export function SettingsView({
  t,
  userState,
  onChangeLanguage,
  onUpdateSettings,
  onResetProgress,
  onOpenSubscription,
}: SettingsViewProps) {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [ambientOn, setAmbientOn] = useState(() => soundEngine.isAmbientRunning());
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);
  const isLight = userState.theme === 'light';

  return (
    <div className="space-y-5 pb-6 max-w-4xl mx-auto">
      {/* Local Device Storage + Premium & Restore Purchases */}
      <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl glass-card-soft flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-[#FF7A18]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold font-display truncate">
                {userState.plan === 'free' ? t.planFree : `${t.premiumTag} (${userState.plan})`}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 truncate">{t.offlineReadyTag}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                onOpenSubscription();
              }}
              className="neon-btn min-h-[42px] px-4 rounded-[20px] lg-btn-gold text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-4 h-4" />
              <span>{t.unlockPremium}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.tap();
                setRestoreMsg(
                  userState.plan !== 'free'
                    ? `${t.restorePurchases}: ${t.premiumTag} (${userState.plan}) ✓`
                    : `${t.restorePurchases}: ${t.planFree}`
                );
              }}
              className="min-h-[42px] px-4 rounded-[20px] glass-card-soft text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#00D9F5]" />
              <span>{t.restorePurchases}</span>
            </button>
          </div>
        </div>

        {restoreMsg && (
          <p
            className="text-xs font-bold"
            style={{ color: isLight ? '#0077B6' : '#00D9F5' }}
          >
            {restoreMsg}
          </p>
        )}

        <div
          className="flex items-center gap-2 text-xs font-semibold pt-2 border-t border-white/15"
          style={{ color: isLight ? '#00875A' : '#00F5A0' }}
        >
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{t.localOnlySyncNote}</span>
        </div>
      </section>

      {/* Two-Theme Toggle (Dark Neon / Light Multicolor) */}
      <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          {isLight ? (
            <Sun className="w-5 h-5 text-[#FF7A18]" />
          ) : (
            <Moon className="w-5 h-5 text-[#00F5A0]" />
          )}
          <h2 className="text-lg font-extrabold font-display">{t.themeLabel}</h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {(
            [
              {
                id: 'dark' as ThemeMode,
                label: t.themeDarkLabel,
                Icon: Moon,
                preview: 'linear-gradient(135deg, #0B0B14 0%, #00F5A0 50%, #7C5CFF 100%)',
              },
              {
                id: 'light' as ThemeMode,
                label: t.themeLightLabel,
                Icon: Sun,
                preview: 'linear-gradient(135deg, #00D9F5 0%, #FF2D95 55%, #FFB020 100%)',
              },
            ]
          ).map(({ id, label, Icon, preview }) => {
            const active = userState.theme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  soundEngine.select();
                  onUpdateSettings({ theme: id });
                }}
                className={`neon-btn min-h-[56px] px-4 py-3 rounded-[24px] flex items-center justify-between gap-2.5 border cursor-pointer transition-all ${
                  active
                    ? 'lg-btn-primary border-transparent font-extrabold'
                    : 'glass-card-soft font-bold hover:brightness-110'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-xs sm:text-sm truncate">{label}</span>
                </div>
                <span
                  className="w-5 h-5 rounded-full border border-white/60 shrink-0 shadow"
                  style={{ background: preview }}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Native Language Switcher (Full Names + Crisp SVG Flags) */}
      <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-[#00D9F5]" />
            <h2 className="text-lg font-extrabold font-display">{t.languageSetting}</h2>
          </div>
          <FlagIcon code={userState.nativeLanguage} className="w-7 h-5" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {APP_LANGUAGES.map((lang) => {
            const active = userState.nativeLanguage === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  soundEngine.select();
                  onChangeLanguage(lang.code);
                }}
                className={`neon-btn min-h-[48px] px-3 py-2 rounded-[22px] text-xs sm:text-sm font-bold flex items-center gap-2 border transition-all cursor-pointer ${
                  active
                    ? 'lg-btn-center lg-keep-white border-transparent'
                    : 'glass-card-soft hover:brightness-110'
                }`}
              >
                <FlagIcon code={lang.code} className="w-7 h-5" />
                <span className="truncate">{lang.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Independent Voice, SFX, Music & Startup Sound Controls */}
      <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-bold">
            <span>{t.dailyGoalSetting}</span>
            <span className="font-mono-num lg-text-accent font-extrabold">{userState.dailyGoal}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[5, 10, 20, 30].map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => {
                  soundEngine.select();
                  onUpdateSettings({ dailyGoal: goal });
                }}
                className={`neon-btn min-h-[44px] rounded-[20px] font-mono-num font-extrabold text-sm border cursor-pointer ${
                  userState.dailyGoal === goal
                    ? 'lg-btn-primary border-transparent'
                    : 'glass-card-soft'
                }`}
              >
                {goal}
              </button>
            ))}
          </div>
        </div>

        {/* Voice Volume */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#00F5A0]" />
              {t.voiceVolume}
            </span>
            <span className="font-mono-num text-xs text-slate-400">
              {Math.round(userState.voiceVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={userState.voiceVolume}
            onChange={(e) => {
              const v = Number(e.target.value);
              soundEngine.setVolumes(v, userState.sfxVolume, userState.ambientVolume);
              onUpdateSettings({ voiceVolume: v });
            }}
            className="w-full accent-[#00F5A0]"
          />
        </div>

        {/* SFX Volume */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#00D9F5]" />
              {t.sfxVolume}
            </span>
            <span className="font-mono-num text-xs text-slate-400">
              {Math.round(userState.sfxVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={userState.sfxVolume}
            onChange={(e) => {
              const v = Number(e.target.value);
              soundEngine.setVolumes(userState.voiceVolume, v, userState.ambientVolume);
              onUpdateSettings({ sfxVolume: v });
            }}
            className="w-full accent-[#00D9F5]"
          />
        </div>

        {/* Background Music Volume & Toggle */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span className="flex items-center gap-2">
              <Music className="w-4 h-4 text-[#7C5CFF]" />
              {t.ambientVolume}
            </span>
            <button
              type="button"
              onClick={() => {
                const next = !ambientOn;
                soundEngine.toggleAmbient(next);
                setAmbientOn(next);
              }}
              className={`min-h-[34px] px-3.5 rounded-2xl text-xs font-extrabold border cursor-pointer ${
                ambientOn ? 'lg-btn-secondary border-transparent' : 'glass-card-soft'
              }`}
            >
              {ambientOn ? t.onLabel : t.offLabel}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={userState.ambientVolume}
            onChange={(e) => {
              const v = Number(e.target.value);
              soundEngine.setVolumes(userState.voiceVolume, userState.sfxVolume, v);
              onUpdateSettings({ ambientVolume: v });
            }}
            className="w-full accent-[#7C5CFF]"
          />
        </div>

        {/* Speech Speed */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span>{t.speechSpeed}</span>
            <span className="font-mono-num text-xs lg-text-trans font-extrabold">
              {userState.speechRate.toFixed(2)}x
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[0.75, 1.0, 1.15].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => {
                  soundEngine.select();
                  onUpdateSettings({ speechRate: rate });
                }}
                className={`neon-btn min-h-[42px] rounded-[20px] font-mono-num text-xs font-extrabold border cursor-pointer ${
                  Math.abs(userState.speechRate - rate) < 0.05
                    ? 'lg-btn-primary border-transparent'
                    : 'glass-card-soft'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/15">
          <span className="text-sm font-semibold flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#FF7A18]" />
            {t.reminders}
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.tap();
              onUpdateSettings({ reminderEnabled: !userState.reminderEnabled });
            }}
            className={`min-h-[38px] px-4 rounded-2xl text-xs font-extrabold border cursor-pointer ${
              userState.reminderEnabled ? 'lg-btn-secondary border-transparent' : 'glass-card-soft'
            }`}
          >
            {userState.reminderEnabled ? t.onLabel : t.offLabel}
          </button>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/15">
          <span className="text-sm font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#00D9F5]" />
            {t.reduceMotion}
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.tap();
              onUpdateSettings({ reduceMotion: !userState.reduceMotion });
            }}
            className={`min-h-[38px] px-4 rounded-2xl text-xs font-extrabold border cursor-pointer ${
              userState.reduceMotion ? 'lg-btn-secondary border-transparent' : 'glass-card-soft'
            }`}
          >
            {userState.reduceMotion ? t.onLabel : t.offLabel}
          </button>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/15">
          <span className="text-sm font-semibold flex items-center gap-2">
            <Music className="w-4 h-4 text-[#FF2D95]" />
            {t.startupSounds}
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.tap();
              onUpdateSettings({ startupSoundEnabled: !userState.startupSoundEnabled });
            }}
            className={`min-h-[38px] px-4 rounded-2xl text-xs font-extrabold border cursor-pointer ${
              userState.startupSoundEnabled
                ? 'lg-btn-secondary border-transparent'
                : 'glass-card-soft'
            }`}
          >
            {userState.startupSoundEnabled ? t.onLabel : t.offLabel}
          </button>
        </div>
      </section>

      <section className="glass-panel rounded-[28px] p-5 sm:p-6 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setLegalModal('privacy')}
          className="min-h-[44px] px-4 rounded-[20px] glass-card-soft text-xs font-semibold flex items-center gap-2 cursor-pointer"
        >
          <Shield className="w-4 h-4 text-[#00D9F5]" />
          <span>{t.privacyPolicy}</span>
        </button>
        <button
          type="button"
          onClick={() => setLegalModal('terms')}
          className="min-h-[44px] px-4 rounded-[20px] glass-card-soft text-xs font-semibold flex items-center gap-2 cursor-pointer"
        >
          <FileText className="w-4 h-4 text-[#7C5CFF]" />
          <span>{t.termsConditions}</span>
        </button>
        {typeof window !== 'undefined' && !window.AndroidTTS && (
          <a
            href="/MOSTAQBALAK_CODEMAGIC_APK.zip"
            download="MOSTAQBALAK_CODEMAGIC_APK.zip"
            onClick={() => soundEngine.tap()}
            className="min-h-[44px] px-4 rounded-[20px] lg-btn-primary text-xs font-extrabold flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>
              {userState.nativeLanguage === 'ar'
                ? 'تصدير مشروع Codemagic (APK)'
                : 'Export Codemagic APK ZIP'}
            </span>
          </a>
        )}
        <button
          type="button"
          onClick={() => {
            soundEngine.tap();
            onResetProgress();
          }}
          className="min-h-[44px] px-4 rounded-[20px] bg-[#FF2D95]/15 hover:bg-[#FF2D95]/25 border border-[#FF2D95]/40 text-xs font-bold text-[#FF2D95] flex items-center gap-2 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>{t.resetProgress}</span>
        </button>
      </section>

      {legalModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel rounded-[30px] p-6 max-w-lg w-full space-y-4">
            <h3 className="text-lg font-extrabold font-display">
              {legalModal === 'privacy' ? t.privacyPolicy : t.termsConditions}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {legalModal === 'privacy' ? t.privacySummary : t.termsSummary}
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="w-full min-h-[46px] rounded-[22px] lg-btn-primary font-extrabold text-sm cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
