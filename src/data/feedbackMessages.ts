export type LangCode = 'ar' | 'en' | 'fr' | 'es' | 'pt' | 'de' | 'zh' | 'ru' | 'hi' | 'ja';

export const feedbackMessages: Record<LangCode, { correct: string[]; incorrect: string[] }> = {
  "ar": {
    "correct": [
      "ممتاز!",
      "أحسنت!",
      "رائع جدًا!",
      "إجابة صحيحة، استمر!",
      "مذهل!",
      "عمل ممتاز!",
      "أنت تتقدم بسرعة!",
      "بالضبط!",
      "نطق رائع!",
      "واصل هذا المستوى!",
      "تألقت!",
      "ما شاء الله، أحسنت!",
      "هذا هو المطلوب!",
      "أداء مميز!",
      "فخور بك، تابع!"
    ],
    "incorrect": [
      "لا بأس، حاول مرة أخرى!",
      "استمر، أنت تتعلم!",
      "قريب جدًا، أعد المحاولة!",
      "الخطأ جزء من التعلم، استمر!",
      "لا تستسلم، أنت قادر!",
      "حاول مرة أخرى بهدوء!",
      "خطوة بعد خطوة، استمر!",
      "اقتربت من الإجابة!",
      "كل محاولة تقرّبك أكثر!",
      "لا تقلق، أعد المحاولة!",
      "أنت على الطريق الصحيح، استمر!",
      "ركّز وجرّب مرة أخرى!",
      "التكرار يصنع الإتقان، استمر!",
      "محاولة جيدة، جرّب ثانية!",
      "ثق بنفسك واستمر!"
    ]
  },
  "en": {
    "correct": [
      "Excellent!",
      "Well done!",
      "Great job!",
      "Correct, keep going!",
      "Amazing!",
      "Perfect!",
      "You're improving fast!",
      "Exactly right!",
      "Great pronunciation!",
      "Keep up this level!",
      "You nailed it!",
      "Fantastic work!",
      "That's the one!",
      "Outstanding!",
      "I'm proud of you, keep going!"
    ],
    "incorrect": [
      "No worries, try again!",
      "Keep going, you're learning!",
      "So close, try once more!",
      "Mistakes are part of learning!",
      "Don't give up, you can do it!",
      "Take a breath and try again!",
      "Step by step, keep going!",
      "You're getting closer!",
      "Every try brings you forward!",
      "It's okay, give it another go!",
      "You're on the right track!",
      "Focus and try again!",
      "Practice makes perfect, keep going!",
      "Good effort, try again!",
      "Believe in yourself and keep going!"
    ]
  },
  "fr": {
    "correct": [
      "Excellent !",
      "Bravo !",
      "Très bien !",
      "Correct, continue !",
      "Magnifique !",
      "Parfait !",
      "Tu progresses vite !",
      "Exactement !",
      "Super prononciation !",
      "Garde ce niveau !",
      "Tu as réussi !",
      "Travail fantastique !",
      "C'est ça !",
      "Remarquable !",
      "Je suis fier de toi, continue !"
    ],
    "incorrect": [
      "Pas de souci, réessaie !",
      "Continue, tu apprends !",
      "Presque, essaie encore !",
      "Les erreurs font partie de l'apprentissage !",
      "N'abandonne pas, tu en es capable !",
      "Respire et réessaie !",
      "Pas à pas, continue !",
      "Tu te rapproches !",
      "Chaque essai te fait avancer !",
      "Ce n'est pas grave, une autre fois !",
      "Tu es sur la bonne voie !",
      "Concentre-toi et réessaie !",
      "La pratique rend parfait, continue !",
      "Bel effort, réessaie !",
      "Crois en toi et continue !"
    ]
  },
  "es": {
    "correct": [
      "¡Excelente!",
      "¡Muy bien!",
      "¡Gran trabajo!",
      "¡Correcto, sigue así!",
      "¡Increíble!",
      "¡Perfecto!",
      "¡Estás mejorando rápido!",
      "¡Exacto!",
      "¡Qué buena pronunciación!",
      "¡Mantén ese nivel!",
      "¡Lo lograste!",
      "¡Trabajo fantástico!",
      "¡Esa es!",
      "¡Sobresaliente!",
      "¡Estoy orgulloso de ti, sigue!"
    ],
    "incorrect": [
      "¡No pasa nada, inténtalo de nuevo!",
      "¡Sigue, estás aprendiendo!",
      "¡Casi, inténtalo otra vez!",
      "¡Los errores son parte de aprender!",
      "¡No te rindas, tú puedes!",
      "¡Respira e inténtalo de nuevo!",
      "¡Paso a paso, sigue adelante!",
      "¡Te estás acercando!",
      "¡Cada intento te acerca más!",
      "¡Está bien, prueba otra vez!",
      "¡Vas por buen camino, sigue!",
      "¡Concéntrate e inténtalo otra vez!",
      "¡La práctica hace al maestro, sigue!",
      "¡Buen esfuerzo, inténtalo de nuevo!",
      "¡Confía en ti y sigue adelante!"
    ]
  },
  "pt": {
    "correct": [
      "Excelente!",
      "Muito bem!",
      "Ótimo trabalho!",
      "Correto, continue!",
      "Incrível!",
      "Perfeito!",
      "Você está melhorando rápido!",
      "Exatamente!",
      "Ótima pronúncia!",
      "Mantenha esse nível!",
      "Você mandou bem!",
      "Trabalho fantástico!",
      "É isso aí!",
      "Excepcional!",
      "Estou orgulhoso de você, continue!"
    ],
    "incorrect": [
      "Sem problemas, tente de novo!",
      "Continue, você está aprendendo!",
      "Quase lá, tente mais uma vez!",
      "Errar faz parte de aprender!",
      "Não desista, você consegue!",
      "Respire e tente de novo!",
      "Passo a passo, continue!",
      "Você está chegando perto!",
      "Cada tentativa te leva adiante!",
      "Tudo bem, tente outra vez!",
      "Você está no caminho certo!",
      "Foque e tente novamente!",
      "A prática leva à perfeição, continue!",
      "Bom esforço, tente de novo!",
      "Acredite em você e continue!"
    ]
  },
  "de": {
    "correct": [
      "Ausgezeichnet!",
      "Gut gemacht!",
      "Tolle Arbeit!",
      "Richtig, weiter so!",
      "Wahnsinn!",
      "Perfekt!",
      "Du wirst schnell besser!",
      "Genau richtig!",
      "Super Aussprache!",
      "Halte dieses Niveau!",
      "Du hast es geschafft!",
      "Fantastische Leistung!",
      "Das ist es!",
      "Hervorragend!",
      "Ich bin stolz auf dich, mach weiter!"
    ],
    "incorrect": [
      "Kein Problem, versuch es noch einmal!",
      "Mach weiter, du lernst!",
      "Fast, versuch es nochmal!",
      "Fehler gehören zum Lernen!",
      "Gib nicht auf, du schaffst das!",
      "Atme durch und versuch es erneut!",
      "Schritt für Schritt, weiter so!",
      "Du kommst näher!",
      "Jeder Versuch bringt dich voran!",
      "Alles gut, probier es noch einmal!",
      "Du bist auf dem richtigen Weg!",
      "Konzentriere dich und versuch es erneut!",
      "Übung macht den Meister, weiter so!",
      "Guter Versuch, noch einmal!",
      "Glaub an dich und mach weiter!"
    ]
  },
  "zh": {
    "correct": [
      "太棒了！",
      "做得好！",
      "非常好！",
      "回答正确，继续！",
      "太厉害了！",
      "完美！",
      "你进步很快！",
      "完全正确！",
      "发音真棒！",
      "保持这个水平！",
      "你做到了！",
      "表现出色！",
      "就是这样！",
      "真优秀！",
      "我为你骄傲，继续加油！"
    ],
    "incorrect": [
      "没关系，再试一次！",
      "继续加油，你在学习！",
      "差一点，再试一次！",
      "犯错是学习的一部分！",
      "别放弃，你可以的！",
      "深呼吸，再来一次！",
      "一步一步来，继续！",
      "你越来越接近了！",
      "每次尝试都会让你进步！",
      "没事，再试一遍！",
      "你走在正确的路上！",
      "集中注意力，再试一次！",
      "熟能生巧，继续努力！",
      "努力得不错，再试一次！",
      "相信自己，继续前进！"
    ]
  },
  "ru": {
    "correct": [
      "Отлично!",
      "Молодец!",
      "Отличная работа!",
      "Верно, продолжай!",
      "Потрясающе!",
      "Идеально!",
      "Ты быстро прогрессируешь!",
      "Именно так!",
      "Отличное произношение!",
      "Держи этот уровень!",
      "У тебя получилось!",
      "Фантастическая работа!",
      "Это то, что нужно!",
      "Превосходно!",
      "Я горжусь тобой, продолжай!"
    ],
    "incorrect": [
      "Ничего страшного, попробуй ещё раз!",
      "Продолжай, ты учишься!",
      "Почти, попробуй ещё раз!",
      "Ошибки — часть обучения!",
      "Не сдавайся, у тебя получится!",
      "Выдохни и попробуй снова!",
      "Шаг за шагом, продолжай!",
      "Ты всё ближе!",
      "Каждая попытка приближает тебя к цели!",
      "Всё хорошо, попробуй ещё!",
      "Ты на верном пути!",
      "Сосредоточься и попробуй снова!",
      "Практика ведёт к совершенству, продолжай!",
      "Хорошая попытка, ещё раз!",
      "Верь в себя и продолжай!"
    ]
  },
  "hi": {
    "correct": [
      "बहुत बढ़िया!",
      "शाबाश!",
      "शानदार काम!",
      "सही जवाब, आगे बढ़ो!",
      "कमाल है!",
      "एकदम सही!",
      "तुम तेज़ी से सीख रहे हो!",
      "बिल्कुल सही!",
      "उच्चारण बहुत अच्छा है!",
      "इसी स्तर को बनाए रखो!",
      "तुमने कर दिखाया!",
      "शानदार प्रदर्शन!",
      "यही तो चाहिए था!",
      "लाजवाब!",
      "मुझे तुम पर गर्व है, आगे बढ़ते रहो!"
    ],
    "incorrect": [
      "कोई बात नहीं, फिर से कोशिश करो!",
      "लगे रहो, तुम सीख रहे हो!",
      "बस थोड़ा सा, एक बार और कोशिश करो!",
      "गलतियाँ सीखने का हिस्सा हैं!",
      "हार मत मानो, तुम कर सकते हो!",
      "गहरी साँस लो और फिर कोशिश करो!",
      "एक-एक कदम करके आगे बढ़ो!",
      "तुम सही जवाब के करीब हो!",
      "हर कोशिश तुम्हें आगे ले जाती है!",
      "चिंता मत करो, एक बार फिर कोशिश करो!",
      "तुम सही राह पर हो!",
      "ध्यान लगाओ और फिर से कोशिश करो!",
      "अभ्यास से ही सफलता मिलती है, लगे रहो!",
      "अच्छी कोशिश, फिर से करो!",
      "खुद पर भरोसा रखो और आगे बढ़ो!"
    ]
  },
  "ja": {
    "correct": [
      "素晴らしい！",
      "よくできました！",
      "お見事！",
      "正解です、その調子！",
      "すごい！",
      "完璧です！",
      "上達が早いですね！",
      "その通りです！",
      "発音がとても良いです！",
      "このレベルを保ちましょう！",
      "やりましたね！",
      "見事な出来です！",
      "それです！",
      "最高です！",
      "誇りに思います、続けましょう！"
    ],
    "incorrect": [
      "大丈夫、もう一度やってみましょう！",
      "続けましょう、学んでいます！",
      "惜しい！もう一度！",
      "間違いは学びの一部です！",
      "あきらめないで、できます！",
      "深呼吸して、もう一度！",
      "一歩ずつ進みましょう！",
      "正解に近づいています！",
      "挑戦するたびに前進しています！",
      "気にしないで、もう一回！",
      "正しい道を進んでいます！",
      "集中してもう一度！",
      "継続は力なり、頑張りましょう！",
      "いい挑戦です、もう一度！",
      "自分を信じて続けましょう！"
    ]
  }
};

const lastIndex: Record<string, number> = {};

export function getFeedback(lang: LangCode, isCorrect: boolean): string {
  const group = feedbackMessages[lang] ?? feedbackMessages.en;
  const list = isCorrect ? group.correct : group.incorrect;
  const key = lang + ':' + (isCorrect ? 'c' : 'w');
  let i = 0;
  do {
    i = Math.floor(Math.random() * list.length);
  } while (list.length > 1 && i === lastIndex[key]);
  lastIndex[key] = i;
  return list[i];
}
