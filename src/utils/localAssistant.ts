import { LanguageCode } from '../types';
import { getFeedback, LangCode as FeedbackLangCode } from '../data/feedbackMessages';

const SUPPORTED_FEEDBACK_LANGS = new Set<FeedbackLangCode>([
  'ar',
  'en',
  'fr',
  'es',
  'pt',
  'de',
  'zh',
  'ru',
  'hi',
  'ja',
]);

function toFeedbackLang(lang: LanguageCode): FeedbackLangCode {
  return SUPPORTED_FEEDBACK_LANGS.has(lang as FeedbackLangCode)
    ? (lang as FeedbackLangCode)
    : 'en';
}

export type AssistantEvent =
  | 'welcome'
  | 'correct'
  | 'incorrect'
  | 'milestone'
  | 'daily_reminder'
  | 'sentence_completed'
  | 'motivate';

const MESSAGES: Record<LanguageCode, Record<AssistantEvent, string[]>> = {
  en: {
    welcome: [
      'Welcome to Mostaqbalak! Let us continue your 5,000-sentence English journey.',
      'Hello! Your local virtual assistant is ready for daily English practice.',
      'Great start! Listen closely, repeat aloud, and test yourself.',
    ],
    correct: [
      'Excellent! You are making great progress!',
      'Well done! Let us keep moving forward!',
      'Amazing answer! You are closer to your goal!',
      'Keep going! The next sentence is waiting for you!',
    ],
    incorrect: [
      'Do not give up—you can do this!',
      'Good try! Check the explanation and try again.',
      'Almost there! Listen slowly and try once more.',
    ],
    milestone: [
      'Incredible milestone reached! Your consistency is paying off!',
      'Outstanding achievement today! Keep shining.',
    ],
    daily_reminder: [
      'Daily tip: ten minutes of practice keeps your streak alive!',
      'Master a few sentences today to lock in your fluency.',
    ],
    sentence_completed: [
      'Sentence mastered! Ready for the next step.',
      'Great work! Another sentence added to your progress.',
    ],
    motivate: [
      'Every sentence you master today brings confident English closer!',
      'You are building a skill for life. Keep going!',
      'Stay focused! The next sentence awaits.',
    ],
  },
  de: {
    welcome: [
      'Willkommen bei Mostaqbalak! Setzen wir deine Reise durch 5.000 Sätze fort.',
      'Hallo! Dein lokaler Assistent ist bereit für das heutige Englischtraining.',
      'Toller Start! Hör genau zu, sprich laut nach und teste dich selbst.',
    ],
    correct: [
      'Ausgezeichnet! Du machst großartige Fortschritte!',
      'Sehr gut gemacht! Weiter geht’s!',
      'Fantastische Antwort! Du kommst deinem Ziel immer näher!',
      'Mach weiter so! Der nächste Satz wartet auf dich!',
    ],
    incorrect: [
      'Gib nicht auf, du schaffst das!',
      'Guter Versuch! Schau dir die Erklärung an und probiere es noch einmal.',
      'Fast richtig! Hör dir die langsame Aussprache an und versuche es erneut.',
    ],
    milestone: [
      'Großartiger Meilenstein erreicht! Dein Fleiß zahlt sich aus!',
      'Starke Leistung heute! Bleib weiter dran.',
    ],
    daily_reminder: [
      'Tägliche Erinnerung: Schon ein paar Minuten halten deine Serie am Leben!',
      'Übe heute ein paar Sätze, um dein Wissen zu festigen.',
    ],
    sentence_completed: [
      'Satz gemeistert! Bereit für den nächsten Schritt.',
      'Tolle Arbeit! Ein weiterer Satz in deinem Fortschritt.',
    ],
    motivate: [
      'Jeder Satz, den du heute lernst, bringt dich sicherem Englisch näher!',
      'Du baust eine Fähigkeit fürs Leben auf. Bleib dran!',
      'Weiter so! Der nächste Satz wartet schon.',
    ],
  },
  ar: {
    welcome: [
      'أهلاً بك في مستقبلك! لنواصل رحلة الـ 5000 جملة إنجليزية.',
      'مرحباً بك! أنا مساعدك الذكي المحلي، جاهز لمساعدتك في التدريب اليومي.',
      'بداية موفقة! اختر جملتك واستمع للنطق ثم اختبر نفسك.',
    ],
    correct: [
      'ممتاز! أنت تتقدم بشكل رائع!',
      'أحسنت! لنكمل رحلتنا!',
      'إجابة مذهلة! أنت أقرب إلى هدفك!',
      'استمر! الجملة التالية تنتظرك!',
    ],
    incorrect: [
      'لا تستسلم، أنت تستطيع!',
      'محاولة جيدة! راجع الترجمة وحاول مرة أخرى.',
      'قريب جداً! استمع للنطق ببطء وأعد المحاولة.',
    ],
    milestone: [
      'إنجاز رائع! لقد حققت علامة فارقة جديدة في مستقبلك!',
      'أنت تصنع فرقاً حقيقياً اليوم! واصل التألق.',
    ],
    daily_reminder: [
      'تذكير لطيف: 10 دقائق يومياً تصنع فرقاً كبيراً في لغتك الإنجليزية!',
      'حافظ على سلسلتك اليومية! بضع جمل الآن تثبّت حفظك.',
    ],
    sentence_completed: [
      'تم إتقان هذه الجملة بنجاح! لننتقل للخطوة التالية.',
      'عمل رائع! جملة جديدة أُضيفت إلى رصيدك.',
    ],
    motivate: [
      'كل جملة تتقنها اليوم تقرّبك من التحدث بثقة!',
      'أنت تبني مهارة تدوم معك مدى الحياة. استمر!',
      'استمر! الجملة التالية تنتظرك!',
    ],
  },
  es: {
    welcome: [
      '¡Bienvenido a Mostaqbalak! Continuemos tu viaje de 5,000 frases.',
      '¡Hola! Tu asistente local está listo para ayudarte a practicar inglés.',
    ],
    correct: [
      '¡Excelente! ¡Progresas de maravilla!',
      '¡Muy bien! ¡Sigamos adelante!',
      '¡Respuesta increíble! ¡Estás más cerca de tu meta!',
      '¡Sigue así! ¡La siguiente frase te espera!',
    ],
    incorrect: [
      '¡No te rindas, tú puedes!',
      '¡Buen intento! Revisa la traducción e inténtalo otra vez.',
      '¡Casi lo logras! Escucha con calma y vuelve a probar.',
    ],
    milestone: [
      '¡Gran logro desbloqueado! Tu esfuerzo está dando frutos.',
      '¡Fantástico hito! Sigue brillando cada día.',
    ],
    daily_reminder: [
      'Recordatorio: ¡unos minutos hoy mantienen viva tu racha!',
      'Un par de frases diarias fortalecen tu fluidez.',
    ],
    sentence_completed: [
      '¡Frase completada! Pasemos a la siguiente.',
      '¡Genial! Has sumado otra frase dominada.',
    ],
    motivate: [
      'Cada frase dominada te acerca a hablar inglés con seguridad.',
      '¡Sigue adelante! La próxima frase te espera.',
    ],
  },
  zh: {
    welcome: [
      '欢迎来到 Mostaqbalak！让我们继续5000句英语学习之旅。',
      '你好！本地学习助手已就绪，随时陪你练习英语。',
    ],
    correct: [
      '太棒了！你的进步非常明显！',
      '干得好！让我们继续前进！',
      '回答精彩！你离目标又近了一步！',
      '继续加油！下一句在等着你！',
    ],
    incorrect: [
      '别放弃，你一定可以！',
      '不错的尝试！看看翻译提示再试一次。',
      '就差一点点了！再听一遍慢速朗读试试。',
    ],
    milestone: [
      '解锁新里程碑！你的坚持正在收获成果！',
      '了不起的成就！继续保持这份热情！',
    ],
    daily_reminder: [
      '每日提醒：每天练习几句英语，流利表达水到渠成！',
      '别忘了保持今天的连续学习记录哦！',
    ],
    sentence_completed: [
      '本句已掌握！让我们进入下一句。',
      '完成得真好！又掌握了一句地道英语。',
    ],
    motivate: [
      '今天掌握的每一句，都在为你建立自信！',
      '坚持下去！下一句就在眼前！',
    ],
  },
  hi: {
    welcome: [
      'Mostaqbalak में आपका स्वागत है! आइए 5,000 वाक्यों की यात्रा जारी रखें।',
      'नमस्ते! आपका स्थानीय सहायक आज के अभ्यास के लिए तैयार है।',
    ],
    correct: [
      'बहुत बढ़िया! आप शानदार प्रगति कर रहे हैं!',
      'शाबाश! आइए अपनी यात्रा जारी रखें!',
      'अद्भुत उत्तर! आप अपने लक्ष्य के और करीब हैं!',
      'बढ़ते रहें! अगला वाक्य आपका इंतज़ार कर रहा है!',
    ],
    incorrect: [
      'हार मत मानिए, आप कर सकते हैं!',
      'अच्छा प्रयास! अनुवाद देखकर फिर से कोशिश करें।',
      'लगभग सही था! ध्यान से सुनें और पुनः प्रयास करें।',
    ],
    milestone: [
      'नया मील का पत्थर हासिल! आपकी मेहनत रंग ला रही है!',
      'शानदार उपलब्धि! ऐसे ही आगे बढ़ते रहें।',
    ],
    daily_reminder: [
      'दैनिक अनुस्मारक: रोज़ कुछ मिनट अभ्यास आपकी स्ट्रीक को मजबूत रखता है!',
      'आज का लक्ष्य पूरा करने के लिए बस कुछ और वाक्य सीखें।',
    ],
    sentence_completed: [
      'यह वाक्य सफलतापूर्वक पूरा हुआ! अगले पर चलते हैं।',
      'बहुत अच्छा! आपके खाते में एक और वाक्य जुड़ गया।',
    ],
    motivate: [
      'हर नया वाक्य आपको आत्मविश्वास से अंग्रेजी बोलने के करीब लाता है!',
      'लगे रहें! अगला वाक्य आपका इंतज़ार कर रहा है!',
    ],
  },
  bn: {
    welcome: [
      'Mostaqbalak-এ স্বাগতম! চলুন ৫,০০০ বাক্যের যাত্রা চালিয়ে যাই।',
      'স্বাগতম! আপনার লোকাল সহায়ক আজকের অনুশীলনের জন্য প্রস্তুত।',
    ],
    correct: [
      'দারুণ! আপনি চমৎকার অগ্রগতি করছেন!',
      'শাবাশ! চলুন আমাদের যাত্রা চালিয়ে যাই!',
      'অসাধারণ উত্তর! আপনি লক্ষ্যের আরও কাছে পৌঁছে গেছেন!',
      'চালিয়ে যান! পরবর্তী বাক্য আপনার জন্য অপেক্ষা করছে!',
    ],
    incorrect: [
      'হাল ছাড়বেন না, আপনি পারবেন!',
      'ভালো চেষ্টা! অনুবাদ দেখে আবার চেষ্টা করুন।',
      'প্রায় হয়ে গিয়েছিল! ধীরে উচ্চারণ শুনে আবার চেষ্টা করুন।',
    ],
    milestone: [
      'নতুন মাইলফলক অর্জিত! আপনার চেষ্টা সফল হচ্ছে!',
      'অসাধারণ অর্জন! এভাবেই এগিয়ে যান।',
    ],
    daily_reminder: [
      'দৈনিক স্মরণ: প্রতিদিন কয়েক মিনিট অনুশীলন আপনাকে এগিয়ে রাখবে!',
      'আপনার ধারাবাহিকতা বজায় রাখতে আজকের লক্ষ্য পূরণ করুন।',
    ],
    sentence_completed: [
      'বাক্যটি সম্পূর্ণ হয়েছে! চলুন পরবর্তী ধাপে যাই।',
      'চমৎকার কাজ! আরও একটি বাক্য আয়ত্ত হলো।',
    ],
    motivate: [
      'প্রতিটি বাক্য আপনাকে আত্মবিশ্বাসের সাথে ইংরেজি বলতে সাহায্য করবে!',
      'চালিয়ে যান! পরের বাক্যটি অপেক্ষা করছে!',
    ],
  },
  pt: {
    welcome: [
      'Bem-vindo ao Mostaqbalak! Vamos continuar sua jornada das 5.000 frases.',
      'Olá! Seu assistente local está pronto para o treino de hoje.',
    ],
    correct: [
      'Excelente! Você está progredindo muito bem!',
      'Muito bem! Vamos continuar nossa jornada!',
      'Resposta incrível! Você está mais perto do seu objetivo!',
      'Continue assim! A próxima frase espera por você!',
    ],
    incorrect: [
      'Não desista, você consegue!',
      'Boa tentativa! Confira a tradução e tente novamente.',
      'Quase lá! Ouça com atenção e tente outra vez.',
    ],
    milestone: [
      'Novo marco alcançado! Seu esforço faz toda a diferença!',
      'Conquista fantástica! Continue brilhando.',
    ],
    daily_reminder: [
      'Lembrete diário: alguns minutos hoje mantêm sua sequência ativa!',
      'Pratique algumas frases agora para consolidar seu aprendizado.',
    ],
    sentence_completed: [
      'Frase concluída com sucesso! Vamos para a próxima.',
      'Ótimo trabalho! Mais uma frase dominada.',
    ],
    motivate: [
      'Cada frase dominada aproxima você da fluência em inglês!',
      'Continue! A próxima frase está esperando.',
    ],
  },
  ru: {
    welcome: [
      'Добро пожаловать в Mostaqbalak! Продолжим путь через 5 000 фраз.',
      'Привет! Локальный помощник готов к вашей ежедневной практике.',
    ],
    correct: [
      'Отлично! Вы делаете потрясающие успехи!',
      'Молодец! Продолжаем наше путешествие!',
      'Великолепный ответ! Вы стали ближе к цели!',
      'Так держать! Следующая фраза уже ждёт вас!',
    ],
    incorrect: [
      'Не сдавайтесь, у вас всё получится!',
      'Хорошая попытка! Посмотрите перевод и попробуйте снова.',
      'Почти верно! Прослушайте медленно и выберите снова.',
    ],
    milestone: [
      'Новый рубеж достигнут! Ваши усилия приносят плоды!',
      'Блестящее достижение! Продолжайте в том же духе.',
    ],
    daily_reminder: [
      'Напоминание: несколько минут в день сохраняют вашу серию!',
      'Выучите пару фраз сегодня, чтобы закрепить прогресс.',
    ],
    sentence_completed: [
      'Фраза успешно освоена! Переходим к следующей.',
      'Отличная работа! Ещё одна фраза в вашей копилке.',
    ],
    motivate: [
      'Каждая освоенная фраза приближает вас к уверенному английскому!',
      'Вперёд! Следующая фраза ждёт вас!',
    ],
  },
  ja: {
    welcome: [
      'Mostaqbalakへようこそ！5,000フレーズの旅を続けましょう。',
      'こんにちは！ローカル学習アシスタントがサポートします。',
    ],
    correct: [
      '素晴らしい！とても順調に上達しています！',
      'よくできました！この調子で続けましょう！',
      '完璧な回答です！目標に一歩近づきました！',
      'その調子！次のフレーズが待っています！',
    ],
    incorrect: [
      'あきらめないで、あなたならできます！',
      '惜しい！意味を確認してもう一度挑戦しましょう。',
      'あと少し！ゆっくり再生を聞いて選び直しましょう。',
    ],
    milestone: [
      '新しいマイルストーン達成！努力が実っていますね！',
      '素晴らしい実績です！毎日コツコツ続けましょう。',
    ],
    daily_reminder: [
      '毎日のリマインダー：1日少しの練習が連続記録を守ります！',
      '今日も数フレーズ練習して記憶を定着させましょう。',
    ],
    sentence_completed: [
      'フレーズをマスターしました！次へ進みましょう。',
      'ナイス！新しいフレーズが記録されました。',
    ],
    motivate: [
      '今日覚えたフレーズが、自信ある英語力につながります！',
      '続けましょう！次のフレーズが待っています！',
    ],
  },
  fr: {
    welcome: [
      'Bienvenue sur Mostaqbalak ! Poursuivons votre parcours de 5 000 phrases.',
      'Bonjour ! Votre assistant local est prêt pour votre entraînement.',
    ],
    correct: [
      'Excellent ! Vous progressez merveilleusement bien !',
      'Bravo ! Continuons notre parcours !',
      'Réponse incroyable ! Vous approchez de votre objectif !',
      'Continuez ! La phrase suivante vous attend !',
    ],
    incorrect: [
      'N’abandonnez pas, vous pouvez y arriver !',
      'Bel essai ! Vérifiez la traduction et réessayez.',
      'Presque ! Écoutez lentement et tentez à nouveau.',
    ],
    milestone: [
      'Nouveau palier franchi ! Vos efforts portent leurs fruits !',
      'Superbe réussite ! Gardez ce rythme.',
    ],
    daily_reminder: [
      'Rappel du jour : quelques minutes suffisent pour entretenir votre série !',
      'Pratiquez quelques phrases maintenant pour ancrer vos acquis.',
    ],
    sentence_completed: [
      'Phrase maîtrisée ! Passons à la suivante.',
      'Beau travail ! Une nouvelle phrase ajoutée à votre progression.',
    ],
    motivate: [
      'Chaque phrase apprise vous rapproche d’un anglais fluide et assuré !',
      'Continuez ! La prochaine phrase vous attend !',
    ],
  },
  ur: {
    welcome: [
      'مستقبلك میں خوش آمدید! آئیں 5,000 انگریزی جملوں کا سفر جاری رکھیں۔',
      'السلام علیکم! آپ کا مقامی اسسٹنٹ آج کی مشق کے لیے تیار ہے۔',
    ],
    correct: [
      'شاندار! آپ بہت عمدہ پیشرفت کر رہے ہیں!',
      'شاباش! آئیں اپنا سفر جاری رکھیں!',
      'لاجواب جواب! آپ اپنے ہدف کے مزید قریب ہیں!',
      'جاری رکھیں! اگلا جملہ آپ کا منتظر ہے!',
    ],
    incorrect: [
      'ہمت نہ ہاریں، آپ کر سکتے ہیں!',
      'اچھی کوشش! ترجمہ دیکھ کر دوبارہ کوشش کریں۔',
      'بہت قریب تھے! آہستہ آواز سن کر دوبارہ منتخب کریں۔',
    ],
    milestone: [
      'شاندار سنگِ میل عبور! آپ کی محنت رنگ لا رہی ہے!',
      'زبردست کامیابی! اسی طرح آگے بڑھتے رہیں۔',
    ],
    daily_reminder: [
      'روزانہ یاد دہانی: روز چند منٹ کی مشق آپ کی سلسلہ وار کامیابی برقرار رکھتی ہے!',
      'آج کا ہدف مکمل کرنے کے لیے چند اور جملے سیکھیں۔',
    ],
    sentence_completed: [
      'یہ جملہ کامیابی سے مکمل ہو گیا! آئیں اگلے جملے پر چلیں۔',
      'بہترین کام! ایک اور جملہ آپ کی پیشرفت میں شامل ہو گیا۔',
    ],
    motivate: [
      'آج سیکھا گیا ہر جملہ آپ کو پراعتماد انگریزی کے قریب لاتا ہے!',
      'جاری رکھیں! اگلا جملہ آپ کا منتظر ہے!',
    ],
  },
};

const lastPicked = new Map<string, number>();

export function getLocalAssistantMessage(
  lang: LanguageCode,
  event: AssistantEvent
): string {
  if (event === 'correct') {
    return getFeedback(toFeedbackLang(lang), true);
  }
  if (event === 'incorrect') {
    return getFeedback(toFeedbackLang(lang), false);
  }
  const pool = MESSAGES[lang]?.[event] || MESSAGES.ar[event];
  if (pool.length === 1) return pool[0];
  const key = `${lang}:${event}`;
  const prevIdx = lastPicked.get(key) ?? -1;
  let idx = Math.floor(Math.random() * pool.length);
  if (idx === prevIdx) {
    idx = (idx + 1) % pool.length;
  }
  lastPicked.set(key, idx);
  return pool[idx];
}

export function getAllAssistantPhrases(lang: LanguageCode): string[] {
  const dict = MESSAGES[lang] || MESSAGES.ar;
  return [
    ...dict.welcome,
    ...dict.correct,
    ...dict.motivate,
    ...dict.daily_reminder,
  ];
}
