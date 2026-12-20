/**
 * Salaty Offline Knowledge Base (Fallback when AI quota ends or offline)
 * Egyptian Arabic intents, fuzzy matching, text normalization & safe responses.
 */

export const SALATY_KB_VERSION = "1.0.0";

/**
 * Normalize Egyptian Arabic text for consistent matching.
 */
export function normalizeArabic(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // Remove tashkeel
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "") // Remove tatweel
    .replace(/(.)\1{2,}/g, "$1$1") // Collapse excessive repeats (اللااا -> اللا)
    .replace(/[^\u0600-\u06FF0-9a-zA-Z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text) {
  const n = normalizeArabic(text);
  return n ? n.split(" ").filter(Boolean) : [];
}

function similarityScore(query, pattern) {
  const qNorm = normalizeArabic(query);
  const pNorm = normalizeArabic(pattern);
  if (!qNorm || !pNorm) return 0;
  if (qNorm === pNorm) return 1;
  if (qNorm.includes(pNorm) || pNorm.includes(qNorm)) {
    return 0.86;
  }

  const qTokens = new Set(tokenize(qNorm));
  const pTokens = new Set(tokenize(pNorm));
  if (!qTokens.size || !pTokens.size) return 0;

  let overlap = 0;
  for (const t of qTokens) {
    if (pTokens.has(t)) overlap++;
  }
  const union = new Set([...qTokens, ...pTokens]).size;
  return overlap / union;
}

export const SALATY_INTENTS = [
  // 1. التحيات والدردشة
  {
    id: "greeting",
    category: "chat",
    requiresDisclaimer: false,
    patterns: ["السلام عليكم", "اهلا", "ازيك", "عامل ايه", "صباح الخير", "مساء الخير", "هاي", "هلو"],
    keywords: ["سلام", "اهلا", "ازيك", "عامل", "صباح", "مساء", "اخبارك"],
    replies: [
      "وعليكم السلام ورحمة الله وبركاته! منور يا بطل، تحب أساعدك في إيه النهارده؟",
      "أهلاً بيك في صلتي! قول لي محتاج إيه في الصلاة أو التطبيق.",
      "الحمد لله تمام، إنت أخبارك إيه؟ جاهز نبدأ."
    ]
  },
  {
    id: "thanks",
    category: "chat",
    requiresDisclaimer: false,
    patterns: ["شكرا", "متشكر", "تسلم", "ربنا يباركلك", "جزاك الله خيرا", "الف شكر"],
    keywords: ["شكرا", "تسلم", "جزاك", "بارك", "ممنون"],
    replies: [
      "العفو يا غالي، ربنا يتقبل منك ومننا.",
      "على إيه بس! لو احتجت أي حاجة تانية أنا موجود.",
      "وجزاك مثله، بالتوفيق دايماً."
    ]
  },
  {
    id: "bye",
    category: "chat",
    requiresDisclaimer: false,
    patterns: ["سلام", "مع السلامة", "باي", "هقوم انام", "تصبح على خير", "اشوفك بعدين"],
    keywords: ["سلام", "باي", "انام", "تصبح", "اشوفك"],
    replies: [
      "في أمان الله، متنساش أذكار النوم.",
      "مع السلامة، ربنا يحفظك وييسرلك أمورك."
    ]
  },
  {
    id: "who_are_you",
    category: "app",
    requiresDisclaimer: false,
    patterns: ["انت مين", "ايه ده", "مين اللي بيكلمني", "ده بوت", "ذكاء اصطناعي"],
    keywords: ["مين", "بوت", "مساعد", "صلتي", "ذكاء"],
    replies: [
      "أنا مساعد «صلتي»؛ بساعدك تفهم أقسام التطبيق، تراجع أسئلة عامة، ولو الرصيد المجاني خلص بشتغل من الذاكرة المحلية."
    ]
  },

  // 2. أمان وإساءة (ردود ثابتة ومحترمة بدون سب متبادل)
  {
    id: "abuse_insult",
    category: "safety",
    requiresDisclaimer: false,
    patterns: ["يا غبي", "يا حمار", "انت زبالة", "تفو", "اخرس", "شتيمة", "قليل الادب"],
    keywords: ["غبي", "حمار", "زبالة", "اخرس", "تافه", "اهبل", "عبيط"],
    replies: [
      "خلينا في الاحترام؛ أنا هنا أساعدك في التطبيق والأسئلة المفيدة.",
      "مش هرد بإساءة، لو في مشكلة في التطبيق قول لي عليها وهنحلها."
    ]
  },

  // 3. أسئلة التطبيق وأقسامه
  {
    id: "app_overview",
    category: "app",
    requiresDisclaimer: false,
    patterns: ["ايه هو تطبيق صلتي", "التطبيق بيعمل ايه", "فكرة التطبيق", "مميزات صلتي"],
    keywords: ["صلتي", "فكرة", "مميزات", "تطبيق", "بيعمل"],
    replies: [
      "«صلتي» تطبيق بيساعدك تلتزم بالصلاة والأذكار والمتابعة اليومية، وفيه تقارير ومهام تشجيعية."
    ]
  },
  {
    id: "app_tasks",
    category: "app",
    requiresDisclaimer: false,
    patterns: ["فين المهام", "ازاي اعمل مهمة", "مهام اليوم", "التزامي النهارده"],
    keywords: ["مهام", "التزام", "تقرير", "انجاز", "نقاط"],
    replies: [
      "ادخل على قسم المهام أو التقرير اليومي في التطبيق؛ هتلاقي الصلوات والأذكار اللي خلصتها واللي باقي."
    ]
  },
  {
    id: "app_leaderboard",
    category: "app",
    requiresDisclaimer: false,
    patterns: ["احسن الناس", "مين الاول", "المتصدرين", "لوحة الشرف", "الترتيب"],
    keywords: ["احسن", "الاول", "ترتيب", "متصدرين", "شرف"],
    replies: [
      "الترتيب بيعتمد على التزام المستخدمين المعلن في التطبيق؛ افتح صفحة المتفاعلين عشان تشوف أحدث تحديث."
    ]
  },
  {
    id: "app_notifications",
    category: "app",
    requiresDisclaimer: false,
    patterns: ["الاشعارات مش شغالة", "الاذان مش بييجي", "التنبيهات واقفة", "مشكلة الصوت"],
    keywords: ["اشعارات", "اذان", "تنبيه", "صوت", "مقفول"],
    replies: [
      "اتأكد إنك مدّي التطبيق صلاحية الإشعارات، وقافل وضع توفير البطارية العنيف على التطبيق من إعدادات الموبايل."
    ]
  },
  {
    id: "app_quota_reached",
    category: "app",
    requiresDisclaimer: false,
    patterns: ["الرصيد خلص", "الحد اليومي", "مش راضي يرد", "اوفلاين", "مفيش نت"],
    keywords: ["رصيد", "حد", "اوفلاين", "نت", "خلص"],
    replies: [
      "الحد المجاني اليومي خلص أو الاتصال ضعيف، فمكملين من الملف المحلي؛ والحد بيتجدد تلقائياً كل 24 ساعة."
    ]
  },

  // 4. أسئلة دينية وفقهية شائعة (مع تنبيه)
  {
    id: "prayer_times_general",
    category: "fiqh",
    requiresDisclaimer: true,
    patterns: ["مواعيد الصلاة", "امتى المغرب", "فاضل كام على العشا", "الفجر اذن", "الظهر الساعة كام"],
    keywords: ["مواعيد", "مغرب", "فجر", "ظهر", "عصر", "عشا", "اذن"],
    replies: [
      "مواعيد الصلاة بتختلف حسب محافظتك وتوقيت اليوم؛ راجع شاشة المواقيت الرئيسية في التطبيق عشان تبقى دقيقة."
    ]
  },
  {
    id: "missed_prayer",
    category: "fiqh",
    requiresDisclaimer: true,
    patterns: ["فاتتني صلاة", "اقضي الصلاة ازاي", "نمت عن الفجر", "صليت متاخر"],
    keywords: ["فاتتني", "قضاء", "نمت", "متاخر", "سهو"],
    replies: [
      "لو فاتتك صلاة بنوم أو نسيان، صليها أول ما تفتكرها؛ ولو في حالة خاصة أو تعدد فوائت اسأل شيخ أو جهة موثوقة."
    ]
  },
  {
    id: "wudu_basics",
    category: "fiqh",
    requiresDisclaimer: true,
    patterns: ["شروط الوضوء", "ايه اللي بينقض الوضوء", "الوضوء باطل", "مسح الخف"],
    keywords: ["وضوء", "ينقض", "شروط", "خف", "جورب"],
    replies: [
      "من أشهر نواقض الوضوء: الخارج من السبيلين، النوم المستغرق، وزوال العقل؛ وللحالات الدقيقة ارجع لأهل العلم."
    ]
  },
  {
    id: "wudu_doubt",
    category: "fiqh",
    requiresDisclaimer: true,
    patterns: ["شاكك في الوضوء", "مش متاكد اتوضيت", "وسواس الوضوء"],
    keywords: ["شاكك", "وسواس", "متاكد", "وضوء"],
    replies: [
      "الأصل بقاء الطهارة ما لم يتيقن الناقض؛ متخليش الوسواس يعطلك، ولو زاد ارجع لمختص."
    ]
  },
  {
    id: "prayer_doubt",
    category: "fiqh",
    requiresDisclaimer: true,
    patterns: ["نسيت كام ركعة", "شاكك في الصلاة", "سجود السهو", "غلطت في الفاتحة"],
    keywords: ["ركعة", "سهو", "شاكك", "صلاة", "فاتحة"],
    replies: [
      "لو شكيت في عدد الركعات ومقدرتش ترجّح، ابني على الأقل (اليقين) واسجد للسهو قبل السلام أو بعده حسب المذهب."
    ]
  },
  {
    id: "friday_prayer",
    category: "fiqh",
    requiresDisclaimer: true,
    patterns: ["سنن الجمعة", "الكهف", "الصلاة على النبي يوم الجمعة", "غسل الجمعة"],
    keywords: ["جمعة", "الكهف", "غسل", "ساعة", "استجابة"],
    replies: [
      "من أبرز سنن الجمعة: الغسل، التبكير، قراءة سورة الكهف، والإكثار من الصلاة على النبي ﷺ."
    ]
  },
  {
    id: "adhkar_morning_evening",
    category: "fiqh",
    requiresDisclaimer: false,
    patterns: ["اذكار الصباح", "اذكار المساء", "امتى اقول الاذكار", "وقت الاذكار"],
    keywords: ["اذكار", "صباح", "مساء", "حصن"],
    replies: [
      "أذكار الصباح تبدأ من بعد الفجر لحد الشروق (ويمتد فضلها)، وأذكار المساء من بعد العصر لحد الغروب وما بعدها."
    ]
  },
  {
    id: "khushu_tips",
    category: "fiqh",
    requiresDisclaimer: false,
    patterns: ["ازاي اخشع في الصلاة", "سرحان في الصلاة", "مش بركز", "الخشوع"],
    keywords: ["خشوع", "سرحان", "تركيز", "بفكر"],
    replies: [
      "جرّب تفهم معنى الآيات اللي بتقرأها، وتصلي كأنها آخر صلاة، وتبعد الموبايل عن مكان سجودك."
    ]
  },
  {
    id: "sunnah_rawatib",
    category: "fiqh",
    requiresDisclaimer: true,
    patterns: ["السنن الرواتب", "كام ركعة سنة", "قيام الليل", "الوتر"],
    keywords: ["رواتب", "سنة", "وتر", "قيام", "نافلة"],
    replies: [
      "السنن الرواتب المؤكدة 12 ركعة في اليوم (4 قبل الظهر و2 بعده، 2 بعد المغرب، 2 بعد العشاء، 2 قبل الفجر)."
    ]
  },
  {
    id: "travel_prayer",
    category: "fiqh",
    requiresDisclaimer: true,
    patterns: ["قصر الصلاة", "جمع الصلاة في السفر", "انا مسافر", "صلاة المسافر"],
    keywords: ["سفر", "قصر", "جمع", "مسافر"],
    replies: [
      "في السفر يُشرع قصر الرباعية إلى ركعتين، ويجوز الجمع بين الظهر والعصر أو المغرب والعشاء عند الحاجة؛ راجع ضوابط بلدك."
    ]
  },
  {
    id: "fasting_voluntary",
    category: "fiqh",
    requiresDisclaimer: true,
    patterns: ["صيام الاثنين والخميس", "الايام البيض", "صيام التطوع", "نية الصيام"],
    keywords: ["صيام", "اثنين", "خميس", "بيض", "تطوع"],
    replies: [
      "من أشهر صيام التطوع: الاثنين والخميس والأيام البيض (13، 14، 15 من الشهر الهجري)."
    ]
  },
  {
    id: "quran_tilawa",
    category: "fiqh",
    requiresDisclaimer: false,
    patterns: ["ورد القران", "اختم القران ازاي", "كم صفحة يوميا", "ورد يومي"],
    keywords: ["قران", "ورد", "ختمة", "صفحة", "جزء"],
    replies: [
      "لو عايز تختم في شهر، حوالي 20 صفحة (جزء) يومياً؛ ولو البداية تقيلة ابدأ بـ 4 أو 5 صفحات وثبّتهم."
    ]
  },
  {
    id: "istikhara",
    category: "fiqh",
    requiresDisclaimer: true,
    patterns: ["صلاة الاستخارة", "ازاي استخير", "دعاء الاستخارة"],
    keywords: ["استخارة", "استخير", "قرار"],
    replies: [
      "الاستخارة ركعتان من غير الفريضة ثم دعاء الاستخارة، وبعدها توكل على الله وامضِ في الأمر ما دام متيسراً."
    ]
  },
  {
    id: "dua_general",
    category: "fiqh",
    requiresDisclaimer: false,
    patterns: ["دعاء للامتحانات", "دعاء للمذاكرة", "دعاء الهم", "دعاء الرزق"],
    keywords: ["دعاء", "مذاكرة", "امتحان", "هم", "رزق"],
    replies: [
      "من الأدعية المأثورة: «اللهم لا سهل إلا ما جعلته سهلاً وأنت تجعل الحزن إذا شئت سهلاً»، و«رب اشرح لي صدري»."
    ]
  },
  {
    id: "repentance",
    category: "fiqh",
    requiresDisclaimer: false,
    patterns: ["التوبة", "ذنبي كبير", "ربنا يغفرلي", "استغفار"],
    keywords: ["توبة", "ذنب", "استغفار", "مغفرة"],
    replies: [
      "باب التوبة مفتوح دايماً؛ الندم والاستغفار والعزم على عدم العودة بداية صادقة، ودايماً افتكر سعة رحمة ربنا."
    ]
  },
  {
    id: "parent_rights",
    category: "fiqh",
    requiresDisclaimer: false,
    patterns: ["بر الوالدين", "زعلت امي", "حق الوالدين"],
    keywords: ["بر", "والدين", "امي", "ابويا"],
    replies: [
      "بر الوالدين من أعظم القربات؛ الكلمة الطيبة، المساعدة، والدعاء ليهم بيفرقوا جداً."
    ]
  },
  {
    id: "encouragement",
    category: "chat",
    requiresDisclaimer: false,
    patterns: ["انا كسول", "مش قادر التزم", "مضغوط", "محبط", "زهقان"],
    keywords: ["كسول", "مش قادر", "مضغوط", "محبط", "زهقان"],
    replies: [
      "عادي جداً تمر بفترات فتور؛ خدها خطوة صغيرة النهارده ومش لازم مثالية من أول يوم."
    ]
  },
  {
    id: "privacy_data",
    category: "app",
    requiresDisclaimer: false,
    patterns: ["بياناتي فين", "الخصوصية", "حد يشوف صلاتي", "امسح حسابي"],
    keywords: ["خصوصية", "بيانات", "حسابي", "امان"],
    replies: [
      "راجع صفحة الخصوصية والإعدادات في «صلتي» لمعرفة ما يُحفظ محلياً وما يُشارك."
    ]
  }
];

export const FIQH_DISCLAIMER =
  "تنبيه: دي معلومة عامة؛ للفتاوى الدقيقة أو الحالات الخاصة يُرجع لأهل العلم والجهات الموثوقة.";

/**
 * Find best offline match for a user query.
 * Returns { intentId, category, reply, confidence, disclaimer } or null.
 */
export function findOfflineAnswer(query, threshold = 0.45) {
  const cleanQuery = normalizeArabic(query);
  if (!cleanQuery) return null;

  let best = null;

  for (const intent of SALATY_INTENTS) {
    let score = 0;

    for (const p of intent.patterns) {
      score = Math.max(score, similarityScore(cleanQuery, p));
    }

    const qTokens = new Set(tokenize(cleanQuery));
    if (intent.keywords?.length) {
      let kwHits = 0;
      for (const kw of intent.keywords) {
        if (qTokens.has(normalizeArabic(kw))) kwHits++;
      }
      const kwScore = Math.min(0.82, 0.35 + kwHits * 0.22);
      if (kwHits > 0) score = Math.max(score, kwScore);
    }

    if (!best || score > best.confidence) {
      best = { intent, confidence: score };
    }
  }

  if (!best || best.confidence < threshold) {
    return null;
  }

  const replies = best.intent.replies;
  const reply = replies[Math.floor(Math.random() * replies.length)];

  return {
    intentId: best.intent.id,
    category: best.intent.category,
    reply,
    confidence: Number(best.confidence.toFixed(2)),
    disclaimer: best.intent.requiresDisclaimer ? FIQH_DISCLAIMER : null
  };
}
