import { LanguageCode } from '../types';

interface FlagIconProps {
  code: LanguageCode;
  className?: string;
}

export function FlagIcon({ code, className = 'w-7 h-5' }: FlagIconProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[5px] overflow-hidden shadow-sm border border-white/30 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 24" className="w-full h-full block">
        {code === 'ar' && (
          <>
            <rect width="36" height="24" fill="#006C35" />
            <path
              d="M9 10.5c2-1.2 4.5-1.2 7 0s4.5 1 7-0.5M11 13.5h14"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M10 17h15l2-1.2" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          </>
        )}

        {code === 'en' && (
          <>
            <rect width="36" height="24" fill="#012169" />
            <path d="M0 0L36 24M36 0L0 24" stroke="#FFFFFF" strokeWidth="4.8" />
            <path d="M0 0L36 24M36 0L0 24" stroke="#C8102E" strokeWidth="2.4" />
            <path d="M18 0V24M0 12H36" stroke="#FFFFFF" strokeWidth="7" />
            <path d="M18 0V24M0 12H36" stroke="#C8102E" strokeWidth="4" />
          </>
        )}

        {code === 'fr' && (
          <>
            <rect x="0" width="12" height="24" fill="#002395" />
            <rect x="12" width="12" height="24" fill="#FFFFFF" />
            <rect x="24" width="12" height="24" fill="#ED2939" />
          </>
        )}

        {code === 'es' && (
          <>
            <rect y="0" width="36" height="6" fill="#AA151B" />
            <rect y="6" width="36" height="12" fill="#F1BF00" />
            <rect y="18" width="36" height="6" fill="#AA151B" />
            <rect x="7.5" y="8.5" width="4.5" height="6.5" rx="1.5" fill="#AA151B" />
            <circle cx="9.75" cy="7.8" r="1.4" fill="#D4AF37" />
          </>
        )}

        {code === 'pt' && (
          <>
            <rect width="36" height="24" fill="#009B3A" />
            <polygon points="18,3 32,12 18,21 4,12" fill="#FEDF00" />
            <circle cx="18" cy="12" r="5" fill="#002776" />
            <path d="M13.3 11.4c3-1.1 6.4-.8 9.4.8" stroke="#FFFFFF" strokeWidth="1.1" fill="none" />
          </>
        )}

        {code === 'de' && (
          <>
            <rect y="0" width="36" height="8" fill="#111111" />
            <rect y="8" width="36" height="8" fill="#DD0000" />
            <rect y="16" width="36" height="8" fill="#FFCE00" />
          </>
        )}

        {code === 'zh' && (
          <>
            <rect width="36" height="24" fill="#DE2910" />
            <polygon
              points="7,4.2 7.9,6.8 10.6,6.8 8.4,8.4 9.2,11 7,9.4 4.8,11 5.6,8.4 3.4,6.8 6.1,6.8"
              fill="#FFDE00"
            />
            <circle cx="13" cy="4.3" r="1" fill="#FFDE00" />
            <circle cx="15" cy="6.6" r="1" fill="#FFDE00" />
            <circle cx="15" cy="9.6" r="1" fill="#FFDE00" />
            <circle cx="13" cy="11.8" r="1" fill="#FFDE00" />
          </>
        )}

        {code === 'ru' && (
          <>
            <rect y="0" width="36" height="8" fill="#FFFFFF" />
            <rect y="8" width="36" height="8" fill="#0039A6" />
            <rect y="16" width="36" height="8" fill="#D52B1E" />
          </>
        )}

        {code === 'hi' && (
          <>
            <rect y="0" width="36" height="8" fill="#FF9933" />
            <rect y="8" width="36" height="8" fill="#FFFFFF" />
            <rect y="16" width="36" height="8" fill="#138808" />
            <circle cx="18" cy="12" r="2.8" stroke="#000080" strokeWidth="1" fill="none" />
            <circle cx="18" cy="12" r="0.8" fill="#000080" />
          </>
        )}

        {code === 'ja' && (
          <>
            <rect width="36" height="24" fill="#FFFFFF" />
            <circle cx="18" cy="12" r="6" fill="#BC002D" />
          </>
        )}

        {code === 'bn' && (
          <>
            <rect width="36" height="24" fill="#006A4E" />
            <circle cx="16" cy="12" r="6" fill="#F42A41" />
          </>
        )}

        {code === 'ur' && (
          <>
            <rect x="0" width="9" height="24" fill="#FFFFFF" />
            <rect x="9" width="27" height="24" fill="#01411C" />
            <circle cx="22.5" cy="12" r="5" fill="#FFFFFF" />
            <circle cx="24" cy="11" r="4.3" fill="#01411C" />
          </>
        )}
      </svg>
    </span>
  );
}
