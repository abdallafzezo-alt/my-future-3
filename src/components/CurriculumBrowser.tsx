import { useEffect, useMemo, useState } from 'react';
import { Volume2, CheckCircle2, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { LocaleStrings } from '../i18n/locales';
import { SentenceEntry, UserState, VolumeMeta } from '../types';
import { getOfflineTranslation } from '../utils/exerciseEngine';
import { soundEngine, speakTextWithSync } from '../utils/sound';

interface CurriculumBrowserProps {
  t: LocaleStrings;
  rtl: boolean;
  sentences: SentenceEntry[];
  volumes: VolumeMeta[];
  userState: UserState;
  selectedVolume: number;
  onSelectVolume: (volId: number) => void;
  onSelectSentence: (sentenceId: number) => void;
}

const PAGE_SIZE = 25;

export function CurriculumBrowser({
  t,
  rtl,
  sentences,
  volumes,
  userState,
  selectedVolume,
  onSelectVolume,
  onSelectSentence,
}: CurriculumBrowserProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'completed' | 'pending'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  const completedSet = useMemo(() => new Set(userState.completedIds), [userState.completedIds]);
  const isLight = userState.theme === 'light';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sentences.filter((s) => {
      if (!q && s.vol !== selectedVolume) return false;
      if (filterMode === 'completed' && !completedSet.has(s.id)) return false;
      if (filterMode === 'pending' && completedSet.has(s.id)) return false;
      if (q) {
        const nativeText =
          userState.nativeLanguage === 'ar'
            ? s.ar
            : s.translations?.[userState.nativeLanguage] || '';
        return (
          String(s.id).includes(q) ||
          s.en.toLowerCase().includes(q) ||
          nativeText.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [sentences, selectedVolume, filterMode, search, completedSet, userState.nativeLanguage]);

  useEffect(() => {
    setPage(0);
  }, [selectedVolume, filterMode, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleItems = useMemo(
    () => filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE),
    [filtered, safePage]
  );

  const currentVolMeta = volumes.find((v) => v.id === selectedVolume);
  const localizedVolumeTitle =
    currentVolMeta?.titles?.[userState.nativeLanguage] || currentVolMeta?.titleEn || '';

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {volumes.map((v) => {
          const active = v.id === selectedVolume && !search.trim();
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => {
                soundEngine.tap();
                setSearch('');
                onSelectVolume(v.id);
              }}
              className={`neon-btn min-h-[44px] px-4 py-2 rounded-[22px] shrink-0 text-xs font-extrabold flex items-center gap-2 cursor-pointer border ${
                active
                  ? 'lg-btn-primary border-transparent'
                  : 'glass-card-soft hover:brightness-110'
              }`}
            >
              <span>
                {t.volumeLabel} {v.id}
              </span>
            </button>
          );
        })}
      </div>

      <div className="glass-panel rounded-[28px] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono-num lg-text-accent font-extrabold">
              {t.volumeLabel} {selectedVolume} · {(selectedVolume - 1) * 500 + 1}–{selectedVolume * 500}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold font-display">
              {localizedVolumeTitle}
            </h2>
            <p className="text-xs text-slate-400">{currentVolMeta?.titleEn || ''}</p>
          </div>
          <span className="text-xs font-extrabold lg-text-trans">{t.freePlanTag}</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchSentences}
              className="w-full min-h-[44px] ps-10 pe-4 rounded-[22px] glass-card-soft text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00D9F5]"
            />
          </div>

          <div className="flex items-center gap-1.5 glass-card-soft p-1 rounded-[22px]">
            {(
              [
                ['all', t.filterAll],
                ['completed', t.filterCompleted],
                ['pending', t.filterPending],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  soundEngine.tap();
                  setFilterMode(key);
                }}
                className={`min-h-[38px] px-3.5 rounded-[18px] text-xs font-extrabold transition-all cursor-pointer ${
                  filterMode === key
                    ? 'lg-btn-primary'
                    : 'hover:opacity-80'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {visibleItems.map((item) => {
          const isDone = completedSet.has(item.id);
          const offlineTrans = getOfflineTranslation(item, userState.nativeLanguage);

          return (
            <div
              key={item.id}
              onClick={() => {
                soundEngine.tap();
                onSelectSentence(item.id);
              }}
              className={`glass-panel rounded-[26px] p-4 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                isDone
                  ? 'ring-1 ring-[#00F5A0]/55 hover:brightness-105'
                  : 'ring-1 ring-[#00D9F5]/45 hover:brightness-105'
              }`}
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-xs font-extrabold lg-text-accent">
                    {item.id} {t.of5000}
                  </span>
                  {isDone && (
                    <CheckCircle2
                      className="w-4 h-4"
                      style={{ color: isLight ? '#00875A' : '#00F5A0' }}
                    />
                  )}
                </div>
                <p dir="ltr" className="font-extrabold text-sm sm:text-base">
                  {item.en}
                </p>
                <p className="text-xs font-bold lg-text-trans line-clamp-2">
                  {offlineTrans.primary}
                </p>
              </div>

              <button
                type="button"
                aria-label={t.playAudio}
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.tap();
                  speakTextWithSync(item.en, 'en', {
                    rate: userState.speechRate,
                    volume: userState.voiceVolume,
                  });
                }}
                className="w-11 h-11 rounded-2xl lg-btn-primary flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => {
              soundEngine.tap();
              setPage((p) => Math.max(0, p - 1));
            }}
            className="min-h-[44px] min-w-[44px] px-3 rounded-2xl glass-panel flex items-center justify-center disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className={`w-5 h-5 ${rtl ? 'rotate-180' : ''}`} />
          </button>
          <span className="font-mono-num text-xs font-bold px-3">
            {safePage + 1} / {totalPages} ({filtered.length})
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages - 1}
            onClick={() => {
              soundEngine.tap();
              setPage((p) => Math.min(totalPages - 1, p + 1));
            }}
            className="min-h-[44px] min-w-[44px] px-3 rounded-2xl glass-panel flex items-center justify-center disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className={`w-5 h-5 ${rtl ? 'rotate-180' : ''}`} />
          </button>
        </div>
      )}
    </div>
  );
}
