export type LanguageCode = 'en' | 'ar' | 'es' | 'fr' | 'de' | 'pt' | 'ru' | 'zh' | 'ja' | 'hi' | 'bn' | 'ur';

export type ThemeMode = 'dark' | 'light';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  flag: string;
  rtl: boolean;
}

export interface SentenceEntry {
  id: number;
  vol: number;
  en: string;
  ar: string;
  translations?: Partial<Record<LanguageCode, string>>;
}

export interface VolumeMeta {
  id: number;
  titleEn: string;
  titleAr: string;
  titles?: Partial<Record<LanguageCode | 'en', string>>;
}

export type OrbState =
  | 'IDLE'
  | 'LISTENING'
  | 'THINKING'
  | 'SPEAKING'
  | 'SUCCESS'
  | 'ERROR'
  | 'CELEBRATION';

export type QuizMode =
  | 'multiple_choice'
  | 'true_false'
  | 'arrange_words'
  | 'listen_choose'
  | 'complete_missing';

export type PlanTier = 'free' | 'monthly' | 'yearly' | 'lifetime';

export type ActiveTab = 'lesson' | 'home' | 'curriculum' | 'practice' | 'settings';

export type PracticeModeType = 'vocab' | 'listening' | 'fill_blank' | 'achievements';

export interface BadgeDef {
  id: string;
  icon: string;
  minCompleted?: number;
  minStreak?: number;
  minXp?: number;
}

export interface UserState {
  nativeLanguage: LanguageCode;
  theme: ThemeMode;
  onboardingCompleted: boolean;
  dailyGoal: number;
  xp: number;
  streak: number;
  lastActiveDate: string;
  todayCompleted: number;
  currentSentenceId: number;
  completedIds: number[];
  masteredVocab: string[];
  badges: string[];
  plan: PlanTier;
  productId: 'free' | 'mostaqbal_monthly' | 'mostaqbal_yearly' | 'mostaqbal_lifetime';
  hearts: number;
  heartsResetAt: number | null;
  voiceVolume: number;
  sfxVolume: number;
  ambientVolume: number;
  startupSoundEnabled: boolean;
  speechRate: number;
  reminderEnabled: boolean;
  reduceMotion: boolean;
}
