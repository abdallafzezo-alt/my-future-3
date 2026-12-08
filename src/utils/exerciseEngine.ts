import { LanguageCode, QuizMode, SentenceEntry } from '../types';

export interface MultipleChoiceQuiz {
  mode: 'multiple_choice' | 'listen_choose';
  options: Array<{ id: number; text: string; isCorrect: boolean }>;
}

export interface TrueFalseQuiz {
  mode: 'true_false';
  shownTranslation: string;
  isStatementTrue: boolean;
  actualTranslation: string;
}

export interface ArrangeWordsQuiz {
  mode: 'arrange_words';
  targetWords: string[];
  shuffledTokens: Array<{ key: string; word: string }>;
}

export interface CompleteMissingQuiz {
  mode: 'complete_missing';
  blankedSentence: string;
  missingWord: string;
  options: Array<{ key: string; word: string; isCorrect: boolean }>;
}

export const QUIZ_MODES: QuizMode[] = [
  'multiple_choice',
  'true_false',
  'arrange_words',
  'listen_choose',
  'complete_missing',
];

/**
 * Automatically selects an engaging quiz format without manual user selection.
 * - Matches learner level (gentle progression for level 1 beginners, full balanced mix for level 2+)
 * - Rotates cleanly through all 5 formats so the same format never repeats back-to-back
 */
export function pickAutoQuizMode(
  sentenceId: number,
  xp: number,
  completedCount: number,
  previousMode?: QuizMode
): QuizMode {
  const level = Math.floor(xp / 100) + 1;
  // Balanced cycle blocks of 5 with deterministic block permutation to prevent monotony
  const cycleBlock = Math.floor((sentenceId - 1) / 5);
  const posInBlock = (sentenceId - 1) % 5;

  const beginnerSchedule: QuizMode[] = [
    'multiple_choice',
    'true_false',
    'listen_choose',
    'complete_missing',
    'arrange_words',
  ];
  const standardSchedules: QuizMode[][] = [
    ['multiple_choice', 'true_false', 'arrange_words', 'listen_choose', 'complete_missing'],
    ['listen_choose', 'complete_missing', 'true_false', 'multiple_choice', 'arrange_words'],
    ['true_false', 'arrange_words', 'multiple_choice', 'complete_missing', 'listen_choose'],
    ['complete_missing', 'listen_choose', 'arrange_words', 'true_false', 'multiple_choice'],
  ];

  let picked: QuizMode;
  if (level <= 1 && completedCount < 8) {
    picked = beginnerSchedule[posInBlock];
  } else {
    const schedule = standardSchedules[cycleBlock % standardSchedules.length];
    picked = schedule[posInBlock];
  }

  if (previousMode && picked === previousMode) {
    const nextIdx = (QUIZ_MODES.indexOf(picked) + 1) % QUIZ_MODES.length;
    picked = QUIZ_MODES[nextIdx];
  }
  return picked;
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed * 9301 + 49297;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Offline rule-based multilingual phrase glosses + fallback to Arabic reference (zero external AI calls)
const OFFLINE_PHRASE_GLOSSARY: Array<{
  pattern: RegExp;
  translations: Partial<Record<LanguageCode, string>>;
}> = [
  {
    pattern: /^hello, how are you today\?$/i,
    translations: {
      es: 'Hola, ¿cómo estás hoy?',
      zh: '你好，你今天好吗？',
      hi: 'नमस्ते, आज आप कैसे हैं?',
      bn: 'হ্যালো, আজ আপনি কেমন আছেন?',
      pt: 'Olá, como você está hoje?',
      ru: 'Привет, как ты сегодня?',
      ja: 'こんにちは、今日はお元気ですか？',
      fr: 'Bonjour, comment allez-vous aujourd’hui ?',
      ur: 'ہیلو، آج آپ کیسے ہیں؟',
    },
  },
  {
    pattern: /^i'm doing well, thank you\.$/i,
    translations: {
      es: 'Estoy bien, gracias.',
      zh: '我很好，谢谢你。',
      hi: 'मैं ठीक हूँ, धन्यवाद।',
      bn: 'আমি ভালো আছি, ধন্যবাদ।',
      pt: 'Estou bem, obrigado.',
      ru: 'У меня всё хорошо, спасибо.',
      ja: '元気です、ありがとうございます。',
      fr: 'Je vais bien, merci.',
      ur: 'میں ٹھیک ہوں، شکریہ۔',
    },
  },
  {
    pattern: /^it's nice to meet you\.$/i,
    translations: {
      es: 'Mucho gusto en conocerte.',
      zh: '很高兴认识你。',
      hi: 'आपसे मिलकर अच्छा लगा।',
      bn: 'আপনার সাথে দেখা করে ভালো লাগলো।',
      pt: 'Prazer em conhecê-lo.',
      ru: 'Приятно познакомиться.',
      ja: 'はじめまして。',
      fr: 'Ravi de vous rencontrer.',
      ur: 'آپ سے مل کر خوشی ہوئی۔',
    },
  },
  {
    pattern: /^what's your name\?$/i,
    translations: {
      es: '¿Cómo te llamas?',
      zh: '你叫什么名字？',
      hi: 'आपका नाम क्या है?',
      bn: 'আপনার নাম কী?',
      pt: 'Qual é o seu nome?',
      ru: 'Как тебя зовут?',
      ja: 'お名前は何ですか？',
      fr: 'Comment vous appelez-vous ?',
      ur: 'آپ کا نام کیا ہے؟',
    },
  },
  {
    pattern: /^where are you from\?$/i,
    translations: {
      es: '¿De dónde eres?',
      zh: '你来自哪里？',
      hi: 'आप कहाँ से हैं?',
      bn: 'আপনি কোথা থেকে এসেছেন?',
      pt: 'De onde você é?',
      ru: 'Откуда вы?',
      ja: 'どちらのご出身ですか？',
      fr: 'D’où venez-vous ?',
      ur: 'آپ کہاں سے ہیں؟',
    },
  },
];

// Word-level offline helper hints across languages for non-Arabic learners
const CORE_WORD_HINTS: Record<string, Partial<Record<LanguageCode, string>>> = {
  hello: { de: 'hallo', es: 'hola', zh: '你好', hi: 'नमस्ते', bn: 'হ্যালো', pt: 'olá', ru: 'привет', ja: 'こんにちは', fr: 'bonjour', ur: 'ہیلو' },
  today: { de: 'heute', es: 'hoy', zh: '今天', hi: 'आज', bn: 'আজ', pt: 'hoje', ru: 'сегодня', ja: '今日', fr: 'aujourd’hui', ur: 'آج' },
  tomorrow: { de: 'morgen', es: 'mañana', zh: '明天', hi: 'कल', bn: 'আগামীকাল', pt: 'amanhã', ru: 'завтра', ja: '明日', fr: 'demain', ur: 'کل' },
  morning: { de: 'Morgen', es: 'mañana', zh: '早上', hi: 'सुबह', bn: 'সকাল', pt: 'manhã', ru: 'утро', ja: '朝', fr: 'matin', ur: 'صبح' },
  evening: { de: 'Abend', es: 'noche', zh: '晚上', hi: 'शाम', bn: 'সন্ধ্যা', pt: 'noite', ru: 'вечер', ja: '夕方', fr: 'soir', ur: 'شام' },
  thank: { de: 'danke', es: 'gracias', zh: '谢谢', hi: 'धन्यवाद', bn: 'ধন্যবাদ', pt: 'obrigado', ru: 'спасибо', ja: 'ありがとう', fr: 'merci', ur: 'شکریہ' },
  please: { de: 'bitte', es: 'por favor', zh: '请', hi: 'कृपया', bn: 'দয়া করে', pt: 'por favor', ru: 'пожалуйста', ja: 'お願いします', fr: 's’il vous plaît', ur: 'براہ مہربانی' },
  friend: { de: 'Freund', es: 'amigo', zh: '朋友', hi: 'दोस्त', bn: 'বন্ধু', pt: 'amigo', ru: 'друг', ja: '友達', fr: 'ami', ur: 'دوست' },
  family: { de: 'Familie', es: 'familia', zh: '家庭', hi: 'परिवार', bn: 'পরিবার', pt: 'família', ru: 'семья', ja: '家族', fr: 'famille', ur: 'خاندان' },
  home: { de: 'Zuhause', es: 'casa', zh: '家', hi: 'घर', bn: 'বাড়ি', pt: 'casa', ru: 'дом', ja: '家', fr: 'maison', ur: 'گھر' },
  work: { de: 'Arbeit', es: 'trabajo', zh: '工作', hi: 'काम', bn: 'কাজ', pt: 'trabalho', ru: 'работа', ja: '仕事', fr: 'travail', ur: 'کام' },
  time: { de: 'Zeit', es: 'tiempo', zh: '时间', hi: 'समय', bn: 'সময়', pt: 'tempo', ru: 'время', ja: '時間', fr: 'temps', ur: 'وقت' },
  coffee: { de: 'Kaffee', es: 'café', zh: '咖啡', hi: 'कॉफ़ी', bn: 'কফি', pt: 'café', ru: 'кофе', ja: 'コーヒー', fr: 'café', ur: 'کافی' },
  bus: { de: 'Bus', es: 'autobús', zh: '公交车', hi: 'बस', bn: 'বাস', pt: 'ônibus', ru: 'автобус', ja: 'バス', fr: 'bus', ur: 'بس' },
  dinner: { de: 'Abendessen', es: 'cena', zh: '晚餐', hi: 'रात का खाना', bn: 'রাতের খাবার', pt: 'jantar', ru: 'ужин', ja: '夕食', fr: 'dîner', ur: 'رات کا کھانا' },
  lunch: { de: 'Mittagessen', es: 'almuerzo', zh: '午餐', hi: 'दोपहर का खाना', bn: 'দুপুরের খাবার', pt: 'almoço', ru: 'обед', ja: '昼食', fr: 'déjeuner', ur: 'دوپہر کا کھانا' },
};

export function getOfflineTranslation(
  sentence: SentenceEntry,
  lang: LanguageCode
): { primary: string; wordHints: string[] } {
  if (lang === 'en') {
    return { primary: sentence.en, wordHints: [] };
  }
  if (lang === 'ar') {
    return { primary: sentence.ar, wordHints: [] };
  }

  const tokens = sentence.en
    .toLowerCase()
    .replace(/[^\w\s']/g, '')
    .split(/\s+/)
    .filter(Boolean);

  const hints: string[] = [];
  for (const tok of tokens) {
    const mapped = CORE_WORD_HINTS[tok]?.[lang];
    if (mapped) hints.push(`${tok} = ${mapped}`);
  }

  const datasetTranslated = sentence.translations?.[lang];
  if (datasetTranslated && datasetTranslated.trim()) {
    return { primary: datasetTranslated, wordHints: hints };
  }

  const exact = OFFLINE_PHRASE_GLOSSARY.find((entry) => entry.pattern.test(sentence.en));
  if (exact && exact.translations[lang]) {
    return { primary: exact.translations[lang]!, wordHints: hints };
  }

  return {
    primary: sentence.en,
    wordHints: hints,
  };
}

export function getDistractors(
  target: SentenceEntry,
  allSentences: SentenceEntry[],
  count = 3
): SentenceEntry[] {
  const pool = allSentences.filter(
    (s) => s.id !== target.id && s.vol === target.vol && s.en !== target.en
  );
  const offset = (target.id * 17) % Math.max(1, pool.length - count - 1);
  const picks: SentenceEntry[] = [];
  for (let i = 0; i < pool.length && picks.length < count; i++) {
    const candidate = pool[(offset + i * 7) % pool.length];
    if (!picks.some((p) => p.id === candidate.id || p.ar === candidate.ar)) {
      picks.push(candidate);
    }
  }
  return picks;
}

export function buildTrueFalseQuiz(
  target: SentenceEntry,
  allSentences: SentenceEntry[],
  lang: LanguageCode
): TrueFalseQuiz {
  const actual = getOfflineTranslation(target, lang).primary;
  const isTrue = target.id % 2 === 1;
  if (isTrue) {
    return {
      mode: 'true_false',
      shownTranslation: actual,
      isStatementTrue: true,
      actualTranslation: actual,
    };
  }
  const dist = getDistractors(target, allSentences, 1)[0];
  const fake = dist ? getOfflineTranslation(dist, lang).primary : actual;
  return {
    mode: 'true_false',
    shownTranslation: fake,
    isStatementTrue: fake === actual,
    actualTranslation: actual,
  };
}

export function buildMultipleChoiceQuiz(
  target: SentenceEntry,
  allSentences: SentenceEntry[],
  lang: LanguageCode
): MultipleChoiceQuiz {
  const distractors = getDistractors(target, allSentences, 3);
  const options = [
    { id: target.id, text: getOfflineTranslation(target, lang).primary, isCorrect: true },
    ...distractors.map((d) => ({
      id: d.id,
      text: getOfflineTranslation(d, lang).primary,
      isCorrect: false,
    })),
  ];
  return {
    mode: 'multiple_choice',
    options: seededShuffle(options, target.id + 13),
  };
}

export function buildListenChooseQuiz(
  target: SentenceEntry,
  allSentences: SentenceEntry[]
): MultipleChoiceQuiz {
  const distractors = getDistractors(target, allSentences, 3);
  const options = [
    { id: target.id, text: target.en, isCorrect: true },
    ...distractors.map((d) => ({
      id: d.id,
      text: d.en,
      isCorrect: false,
    })),
  ];
  return {
    mode: 'listen_choose',
    options: seededShuffle(options, target.id + 29),
  };
}

export function buildArrangeWordsQuiz(target: SentenceEntry): ArrangeWordsQuiz {
  const targetWords = target.en.split(/\s+/).filter(Boolean);
  const tokens = targetWords.map((word, idx) => ({
    key: `${target.id}-arr-${idx}`,
    word,
  }));
  let shuffled = seededShuffle(tokens, target.id + 41);
  if (shuffled.length > 1 && shuffled.map((t) => t.word).join(' ') === targetWords.join(' ')) {
    shuffled = [...shuffled.slice(1), shuffled[0]];
  }
  return {
    mode: 'arrange_words',
    targetWords,
    shuffledTokens: shuffled,
  };
}

/**
 * Quiz Mode 5: Complete the Missing Word.
 * Blanks out a key word from the sentence and provides 4 verified English word choices.
 */
export function buildCompleteMissingQuiz(
  target: SentenceEntry,
  allSentences: SentenceEntry[]
): CompleteMissingQuiz {
  const rawTokens = target.en.split(/\s+/).filter(Boolean);
  const candidates = rawTokens
    .map((tok, idx) => {
      const clean = tok.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '');
      return { idx, raw: tok, clean };
    })
    .filter((c) => c.clean.length >= 2);

  const chosen =
    candidates.length > 0
      ? candidates[(target.id * 3) % candidates.length]
      : { idx: 0, raw: rawTokens[0] || 'hello', clean: rawTokens[0] || 'hello' };

  const blankedTokens = rawTokens.map((tok, idx) => {
    if (idx !== chosen.idx) return tok;
    return tok.replace(chosen.clean, '_____');
  });

  const usedWords = new Set<string>([chosen.clean.toLowerCase()]);
  const distractorWords: string[] = [];
  const otherPool = getDistractors(target, allSentences, 6);

  for (const dist of otherPool) {
    for (const w of dist.en.split(/\s+/)) {
      const cleanW = w.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '');
      if (cleanW.length >= 2 && !usedWords.has(cleanW.toLowerCase())) {
        usedWords.add(cleanW.toLowerCase());
        distractorWords.push(cleanW);
        if (distractorWords.length === 3) break;
      }
    }
    if (distractorWords.length === 3) break;
  }

  const fallbackWords = ['today', 'please', 'together', 'always', 'better', 'happy'];
  for (const fw of fallbackWords) {
    if (distractorWords.length >= 3) break;
    if (!usedWords.has(fw)) {
      usedWords.add(fw);
      distractorWords.push(fw);
    }
  }

  const options = [
    { key: `${target.id}-mw-0`, word: chosen.clean, isCorrect: true },
    ...distractorWords.map((w, i) => ({
      key: `${target.id}-mw-${i + 1}`,
      word: w,
      isCorrect: false,
    })),
  ];

  return {
    mode: 'complete_missing',
    blankedSentence: blankedTokens.join(' '),
    missingWord: chosen.clean,
    options: seededShuffle(options, target.id + 67),
  };
}
