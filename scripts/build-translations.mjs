import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CORE_1_2 } from './data/core_1_2.mjs';
import { CORE_3_4 } from './data/core_3_4.mjs';
import { CORE_5_6 } from './data/core_5_6.mjs';
import { CORE_7_8 } from './data/core_7_8.mjs';
import { CORE_9_10 } from './data/core_9_10.mjs';
import { FRAMES, SUFFIXES, VOLUME_TITLES_LOC, VPS } from './data/templates.mjs';
import { CORE_DE, FRAMES_DE, SUFFIXES_DE, VOLUME_TITLES_DE, VPS_DE } from './data/de_all.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const sentencesPath = path.join(root, 'public', 'data', 'sentences.json');
const volumesPath = path.join(root, 'public', 'data', 'volumes.json');
const sentences = JSON.parse(fs.readFileSync(sentencesPath, 'utf8'));
const volumes = JSON.parse(fs.readFileSync(volumesPath, 'utf8'));

const TARGET_LANGS = ['es', 'zh', 'hi', 'bn', 'pt', 'ru', 'ja', 'fr', 'ur', 'de'];
const EXPORT_10_LANGS = ['en', 'ar', 'es', 'fr', 'de', 'pt', 'ru', 'zh', 'ja', 'hi'];

// Combine all 500 core translations
const CORE_ALL = {
  ...CORE_1_2,
  ...CORE_3_4,
  ...CORE_5_6,
  ...CORE_7_8,
  ...CORE_9_10,
};
delete CORE_ALL[4052];

// Build lookup by normalized English base -> core translations (including German)
const coreByEn = new Map();
for (const item of sentences) {
  const pos = ((item.id - 1) % 500) + 1;
  if (pos <= 50) {
    const tr = CORE_ALL[item.id];
    const deTr = CORE_DE[item.id];
    if (!tr || !deTr) {
      throw new Error(`Missing core translation for id ${item.id}: ${item.en}`);
    }
    const merged = { ...tr, de: deTr };
    coreByEn.set(item.en, merged);
    coreByEn.set(item.en.replace(/\.$/, ''), merged);
    if (item.en.endsWith('...')) {
      coreByEn.set(item.en.slice(0, -3), merged);
    }
  }
}

const FRAME_PATTERNS = [
  /^Could you remind me to (.+)\?$/,
  /^I usually (.+) after work\.$/,
  /^I’m planning to (.+) this weekend\.$/,
  /^I might (.+) later today\.$/,
  /^I’d rather (.+) tomorrow\.$/,
  /^Do you have time to (.+) with me\?$/,
  /^I forgot to (.+) before I left\.$/,
  /^It’s important to (.+) regularly\.$/,
  /^I’ll try to (.+) as soon as I can\.$/,
  /^Would it be possible to (.+) today\?$/,
];

const SUFFIX_KEYS = Object.keys(SUFFIXES);

function combineWithSuffix(baseText, suffixText, lang) {
  const b = baseText.trim();
  const s = suffixText.trim();
  const endsWithQ = /[?？؟]$/u.test(b);
  const endsWithBang = /[!！]$/u.test(b);
  const cleanBase = b.replace(/[.。।؟?!！\uFF1F\u06D4…]+$/gu, '').trim();

  if (lang === 'zh') {
    const punct = endsWithQ ? '？' : endsWithBang ? '！' : '。';
    return `${s}，${cleanBase}${punct}`;
  }
  if (lang === 'ja') {
    const punct = endsWithQ ? '？' : endsWithBang ? '！' : '。';
    return `${s}、${cleanBase}${punct}`;
  }
  if (lang === 'hi' || lang === 'bn') {
    const punct = endsWithQ ? '?' : endsWithBang ? '!' : '।';
    return `${cleanBase}, ${s}${punct}`;
  }
  if (lang === 'ur') {
    const punct = endsWithQ ? '؟' : endsWithBang ? '!' : '۔';
    return `${cleanBase}، ${s}${punct}`;
  }
  if (lang === 'fr') {
    const punct = endsWithQ ? ' ?' : endsWithBang ? ' !' : '.';
    return `${cleanBase}, ${s}${punct}`;
  }
  const punct = endsWithQ ? '?' : endsWithBang ? '!' : '.';
  return `${cleanBase}, ${s}${punct}`;
}

// Generate all 5,000 records across all languages
const translationsOut = {};
const perLangMaps = Object.fromEntries(EXPORT_10_LANGS.map((l) => [l, []]));
const missingReport = [];

for (const item of sentences) {
  const pos = ((item.id - 1) % 500) + 1;
  const entry = { en: item.en, ar: item.ar };

  if (pos <= 50) {
    const tr = CORE_ALL[item.id];
    for (const lang of TARGET_LANGS) {
      entry[lang] = lang === 'de' ? CORE_DE[item.id] : tr[lang];
    }
  } else if (pos <= 250) {
    let matched = false;
    for (let fIdx = 0; fIdx < FRAME_PATTERNS.length; fIdx++) {
      const m = item.en.match(FRAME_PATTERNS[fIdx]);
      if (m) {
        const vp = m[1];
        const vpLoc = VPS[vp];
        const vpDe = VPS_DE[vp];
        if (!vpLoc || !vpDe) throw new Error(`Missing VP translation for "${vp}" (id ${item.id})`);
        for (const lang of TARGET_LANGS) {
          if (lang === 'de') {
            entry.de = FRAMES_DE[fIdx]
              .replace('{bare}', vpDe.bare)
              .replace('{zu}', vpDe.zu)
              .replace('{afterWork}', vpDe.afterWork);
          } else {
            entry[lang] = FRAMES[lang][fIdx].replace('{vp}', vpLoc[lang]);
          }
        }
        matched = true;
        break;
      }
    }
    if (!matched) {
      missingReport.push({ id: item.id, en: item.en, reason: 'unmatched_frame' });
    }
  } else {
    let matched = false;
    for (const sufKey of SUFFIX_KEYS) {
      if (item.en.endsWith(sufKey)) {
        const baseEn = item.en.slice(0, -sufKey.length);
        const baseTr = coreByEn.get(baseEn);
        if (!baseTr) {
          missingReport.push({ id: item.id, en: item.en, reason: `missing_base:${baseEn}` });
          break;
        }
        const sufTr = SUFFIXES[sufKey];
        const sufDe = SUFFIXES_DE[sufKey];
        for (const lang of TARGET_LANGS) {
          if (lang === 'de') {
            entry.de = combineWithSuffix(baseTr.de, sufDe, 'de');
          } else {
            entry[lang] = combineWithSuffix(baseTr[lang], sufTr[lang], lang);
          }
        }
        matched = true;
        break;
      }
    }
    if (!matched) {
      missingReport.push({ id: item.id, en: item.en, reason: 'unmatched_suffix' });
    }
  }

  // Save compact translations.json (excluding ar/en redundancy for web payload or include de)
  const webRow = {};
  for (const lang of TARGET_LANGS) {
    webRow[lang] = entry[lang];
  }
  translationsOut[String(item.id)] = webRow;

  for (const lang of EXPORT_10_LANGS) {
    perLangMaps[lang].push({
      id: item.id,
      vol: item.vol,
      text: entry[lang],
    });
  }
}

// Strict Verification Audit
if (sentences.length !== 5000) {
  throw new Error(`Expected 5000 sentences, found ${sentences.length}`);
}
if (missingReport.length > 0) {
  console.error('Missing translations:', missingReport.slice(0, 10));
  throw new Error(`Found ${missingReport.length} missing translations`);
}

// Verify unique IDs 1..5000 in strict ascending order
const seenIds = new Set();
for (let i = 0; i < sentences.length; i++) {
  if (sentences[i].id !== i + 1 || seenIds.has(sentences[i].id)) {
    throw new Error(`Invalid or duplicate ID at index ${i}: ${sentences[i].id}`);
  }
  seenIds.add(sentences[i].id);
}

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;
let auditErrors = 0;
for (const item of sentences) {
  const row = translationsOut[String(item.id)];
  if (!row || !item.ar?.trim() || !item.en?.trim()) {
    auditErrors++;
    continue;
  }
  for (const lang of TARGET_LANGS) {
    const val = row[lang];
    if (!val || typeof val !== 'string' || !val.trim()) {
      console.error(`Empty translation for id=${item.id} lang=${lang}`);
      auditErrors++;
    }
    if (lang !== 'ur' && ARABIC_SCRIPT_RE.test(val)) {
      console.error(`Arabic script leak in id=${item.id} lang=${lang}: ${val}`);
      auditErrors++;
    }
  }
}

if (auditErrors > 0) {
  throw new Error(`Audit failed with ${auditErrors} errors`);
}

// Build localized volumes (including German & English)
const localizedVolumes = volumes.map((v) => ({
  ...v,
  titles: {
    en: v.titleEn,
    ar: v.titleAr,
    de: VOLUME_TITLES_DE[v.id],
    ...VOLUME_TITLES_LOC[v.id],
  },
}));

// Write web public data assets
const outTranslationsPath = path.join(root, 'public', 'data', 'translations.json');
const outVolumesLocPath = path.join(root, 'public', 'data', 'volumes-localized.json');
fs.writeFileSync(outTranslationsPath, JSON.stringify(translationsOut));
fs.writeFileSync(outVolumesLocPath, JSON.stringify(localizedVolumes, null, 2));

// Export full offline database into android/app/src/main/assets/data/
const androidDataDir = path.join(root, 'android', 'app', 'src', 'main', 'assets', 'data');
fs.mkdirSync(androidDataDir, { recursive: true });
fs.copyFileSync(sentencesPath, path.join(androidDataDir, 'sentences.json'));
fs.copyFileSync(outVolumesLocPath, path.join(androidDataDir, 'volumes-localized.json'));
for (const lang of EXPORT_10_LANGS) {
  fs.writeFileSync(
    path.join(androidDataDir, `translations_${lang}.json`),
    JSON.stringify(perLangMaps[lang])
  );
}

// Also mirror root android/app/src/main/assets for backward compatibility
const androidAssetsDir = path.join(root, 'android', 'app', 'src', 'main', 'assets');
fs.copyFileSync(sentencesPath, path.join(androidAssetsDir, 'sentences.json'));
fs.copyFileSync(outTranslationsPath, path.join(androidAssetsDir, 'translations.json'));
fs.copyFileSync(outVolumesLocPath, path.join(androidAssetsDir, 'volumes-localized.json'));

const sizeKB = Math.round(fs.statSync(outTranslationsPath).size / 1024);
console.log(
  `Verified 5,000 sentences x 10 languages (en,ar,es,fr,de,pt,ru,zh,ja,hi) + bn/ur. Zero missing entries, zero duplicates, zero Arabic leaks. Exported all per-language JSONs to android/app/src/main/assets/data/. Bundle size: ${sizeKB} KB`
);
