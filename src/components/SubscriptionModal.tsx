import { useState } from 'react';
import { motion } from 'motion/react';
import { Crown, Check, X, RotateCcw, ShieldCheck, Heart, Infinity as InfinityIcon } from 'lucide-react';
import { LocaleStrings } from '../i18n/locales';
import { PlanTier, UserState } from '../types';
import { HolographicOrb } from './HolographicOrb';
import { soundEngine } from '../utils/sound';

interface SubscriptionModalProps {
  t: LocaleStrings;
  userState: UserState;
  onSelectPlan: (plan: PlanTier, productId: UserState['productId']) => void;
  onClose: () => void;
}

export function SubscriptionModal({
  t,
  userState,
  onSelectPlan,
  onClose,
}: SubscriptionModalProps) {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const isLight = userState.theme === 'light';

  const plans: Array<{
    tier: PlanTier;
    productId: UserState['productId'];
    label: string;
    highlight?: boolean;
  }> = [
    { tier: 'monthly', productId: 'mostaqbal_monthly', label: t.planMonthly },
    { tier: 'yearly', productId: 'mostaqbal_yearly', label: t.planYearly, highlight: true },
    { tier: 'lifetime', productId: 'mostaqbal_lifetime', label: t.planLifetime },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl glass-panel rounded-[32px] p-6 sm:p-8 space-y-6 relative my-auto"
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.tap();
            onClose();
          }}
          aria-label={t.close}
          className="absolute top-5 end-5 w-10 h-10 rounded-2xl glass-card-soft flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center space-y-3 pt-1">
          <div className="flex items-center gap-4">
            <img
              src="/assets/aistudio/1795446158149_a25c74ac.jpg"
              alt="Mostaqbalak Logo"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-white/50"
            />
            <HolographicOrb state="SUCCESS" size="sm" theme={userState.theme} />
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold lg-text-trans uppercase tracking-wider">
            <Crown className="w-4 h-4 text-[#FF7A18]" />
            <span>{t.subTitle}</span>
          </div>
          <h2 className="text-2xl font-extrabold font-display">{t.subSubtitle}</h2>
          <p className="text-xs text-slate-400 max-w-md">{t.lockedNotice}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="glass-card-soft rounded-[24px] p-4 space-y-2">
            <div className="font-bold text-slate-400">{t.planFree}</div>
            <div className="flex items-center gap-2 font-semibold">
              <Check className="w-4 h-4 text-[#00F5A0]" />
              <span>1–5000 ({t.volumeLabel} 1–10)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300 font-semibold">
              <Heart className="w-4 h-4 text-[#FF2D95] fill-[#FF2D95]" />
              <span>{t.heartsFreeRule}</span>
            </div>
          </div>

          <div className="glass-card-soft rounded-[24px] p-4 space-y-2 ring-1 ring-[#FF7A18]/50">
            <div className="font-extrabold lg-text-trans">{t.subTitle}</div>
            <div className="flex items-center gap-2 font-semibold">
              <InfinityIcon className="w-4 h-4 text-[#00F5A0]" />
              <span>{t.infiniteHeartsLabel}</span>
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <Check className="w-4 h-4 text-[#00F5A0]" />
              <span>1–5000 ({t.volumeLabel} 1–10) · {t.offlineReadyTag}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {plans.map((p) => {
            const active = userState.plan === p.tier;
            return (
              <button
                key={p.tier}
                type="button"
                onClick={() => {
                  soundEngine.celebrate();
                  onSelectPlan(p.tier, p.productId);
                  setStatusMsg(`${p.label} ✓`);
                }}
                className={`neon-btn w-full min-h-[58px] px-5 py-3 rounded-[24px] flex items-center justify-between gap-3 border transition-all cursor-pointer ${
                  active
                    ? 'lg-btn-secondary border-transparent'
                    : p.highlight
                    ? 'lg-btn-center lg-keep-white border-transparent'
                    : 'glass-card-soft hover:brightness-110'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Crown className="w-5 h-5" />
                  <span className="font-extrabold text-sm sm:text-base">{p.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {p.highlight && (
                    <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-xl bg-white/25">
                      {t.bestValue}
                    </span>
                  )}
                  <span className="font-mono-num text-[11px] opacity-75">{p.productId}</span>
                </div>
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <div
            className="text-center text-sm font-extrabold"
            style={{ color: isLight ? '#00875A' : '#00F5A0' }}
          >
            {statusMsg}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.tap();
              setStatusMsg(
                userState.plan !== 'free' ? `${t.restorePurchases}: ${userState.plan}` : t.planFree
              );
            }}
            className="min-h-[44px] px-4 rounded-2xl glass-card-soft text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#00D9F5]" />
            <span>{t.restorePurchases}</span>
          </button>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 text-center sm:text-end">
            <ShieldCheck className="w-4 h-4 text-[#00F5A0] shrink-0" />
            <span>{t.subDisclaimer}</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
