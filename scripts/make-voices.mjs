// يسجّل القصص الحقيقية بالصوت، ويحفظها في public/voice/<لغة>/<قصة>-<رقم>.mp3 (0 للمقدمة، ثم رقم الفصل).
// شغّله من جديد إذا تغيّر نص قصة: node scripts/make-voices.mjs <مجلد الأدوات> <مجلد النموذج> [ar|en] [معرّف القصة]
// الأدوات (npm): sherpa-onnx-node و @breezystack/lamejs
// النموذج: Supertonic 3 من github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models
import fs from "node:fs";
import { createRequire, stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [tools, model, onlyLang, onlyId] = process.argv.slice(2);
const need = createRequire(path.resolve(tools, "x.js"));
const sherpa = need("sherpa-onnx-node");
const { Mp3Encoder } = await import(pathToFileURL(path.resolve(tools, "node_modules/@breezystack/lamejs/dist/lamejs.js")));
const SPEAKER = 6;

// ---------- الأرقام العربية كلمات ----------
const MONTHS = "يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر";
const DAY = {
  3: "الثالث", 5: "الخامس", 10: "العاشر", 11: "الحادي عشر", 13: "الثالث عشر", 14: "الرابع عشر", 15: "الخامس عشر",
  17: "السابع عشر", 18: "الثامن عشر", 20: "العشرين",
};
const YEAR = {
  1970: "ألف وتسعمئة وسبعين", 1977: "ألف وتسعمئة وسبعة وسبعين", 1979: "ألف وتسعمئة وتسعة وسبعين", 1990: "ألف وتسعمئة وتسعين",
  1997: "ألف وتسعمئة وسبعة وتسعين", 2004: "ألفين وأربعة", 2005: "ألفين وخمسة", 2012: "ألفين واثني عشر", 2013: "ألفين وثلاثة عشر",
  2017: "ألفين وسبعة عشر", 2018: "ألفين وثمانية عشر", 2019: "ألفين وتسعة عشر", 2023: "ألفين وثلاثة وعشرين",
  2024: "ألفين وأربعة وعشرين", 2026: "ألفين وستة وعشرين",
};
const PHRASES = [
  ["أبولو 13", "أبولو ثلاثة عشر"], ["ساتورن 5", "ساتورن خمسة"], ["فوياجر 1", "فوياجر واحد"], ["فوياجر 2", "فوياجر اثنان"],
  ["M87", "إم سبعة وثمانين"], ["320 ألف", "ثلاثمئة وعشرين ألف"], ["45 ساعة", "خمسًا وأربعين ساعة"], ["تصمد 90", "تصمد تسعين"],
  ["3 درجات", "ثلاث درجات"], ["لتعيش 90", "لتعيش تسعين"], ["متواضعة: 90", "متواضعة: تسعون"], ["15 عامًا", "خمسة عشر عامًا"],
  ["45.16 كيلومترًا", "خمسة وأربعين كيلومترًا ومئة وستين مترًا"], ["6 مليارات", "ستة مليارات"], ["24 مليار", "أربعة وعشرين مليار"],
  ["13 عامًا", "ثلاثة عشر عامًا"], ["72 دقيقة", "اثنتين وسبعين دقيقة"], ["22 دورة", "اثنتان وعشرون دورة"], ["55 مليون", "خمسة وخمسين مليون"],
  ["6.5 مليار مرة", "ستة مليارات ونصف المليار مرة"], ["350 تيرابايت", "ثلاثمئة وخمسين تيرابايت"], ["200 باحث", "مئتي باحث"],
];
function sayArabic(text) {
  for (const [from, to] of PHRASES) text = text.replaceAll(from, to);
  return text
    .replace(new RegExp(`(\\d{1,2}) (${MONTHS})`, "g"), (all, d, m) => (DAY[d] ? `${DAY[d]} من ${m}` : all))
    .replace(/(عام )?(\d{4})/g, (all, _, y) => (YEAR[y] ? `عام ${YEAR[y]}` : all))
    .replace(/[«»]/g, "");
}

// ---------- الأرقام الإنجليزية كلمات ----------
const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const words = (n) =>
  n < 20 ? ONES[n]
  : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "")
  : n < 1000 ? `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${words(n % 100)}` : ""}`
  : `${words(Math.floor(n / 1000))} thousand${n % 1000 ? ` ${words(n % 1000)}` : ""}`;
const ORDINAL = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth", twenty: "twentieth" };
const ordinal = (n) => words(n).replace(/[a-z]+$/, (w) => ORDINAL[w] ?? `${w}th`);
const year = (y) => (y >= 2000 && y < 2010 ? words(y).replace("thousand ", "thousand and ") : `${words(Math.floor(y / 100))} ${words(y % 100)}`);
function sayEnglish(text) {
  return text
    .replace("M87", "M eighty-seven")
    .replaceAll("M87", "M eighty-seven")
    .replace(/(\d+)°F \(about (\d+)°C\)/g, "$1 degrees Fahrenheit, about $2 degrees Celsius")
    .replace(/ \(([\d.,]+) km\)/g, ", or $1 kilometers,")
    .replace(/ \((\d+) billion km\)/g, ", or $1 billion kilometers,")
    .replace(/(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2})\b/g, (_, m, d) => `${m} ${ordinal(+d)}`)
    .replace(/\d{1,3}(,\d{3})+/g, (n) => words(+n.replaceAll(",", "")))
    .replace(/\b(19|20)\d{2}\b/g, (y) => year(+y))
    .replace(/(\d+)\.(\d+)/g, (_, a, b) => `${words(+a)} point ${[...b].map((d) => ONES[d]).join(" ")}`)
    .replace(/\d+/g, (n) => words(+n))
    .replace(/,,|,\./g, (s) => s[1])
    .replace(/["“”]/g, "");
}

// ---------- التسجيل ----------
const file = (name) => path.join(model, name);
const tts = new sherpa.OfflineTts({
  model: {
    supertonic: {
      durationPredictor: file("duration_predictor.int8.onnx"), textEncoder: file("text_encoder.int8.onnx"),
      vectorEstimator: file("vector_estimator.int8.onnx"), vocoder: file("vocoder.int8.onnx"),
      ttsJson: file("tts.json"), unicodeIndexer: file("unicode_indexer.bin"), voiceStyle: file("voice.bin"),
    },
    numThreads: 6, provider: "cpu",
  },
  maxNumSentences: 1,
});

/** يحذف الصمت من الطرفين ويترك أثرًا قصيرًا منه. */
function trim(samples, rate) {
  let a = 0, b = samples.length - 1;
  while (a < b && Math.abs(samples[a]) < 0.008) a++;
  while (b > a && Math.abs(samples[b]) < 0.008) b--;
  const pad = Math.round(rate * 0.05);
  return samples.subarray(Math.max(0, a - pad), Math.min(samples.length, b + pad));
}

function record(text, lang, out) {
  const pieces = [];
  let rate = 0;
  for (const paragraph of text.split(/\n+/)) {
    const lines = paragraph.match(/[^.!?؟]+[.!?؟]*/g).map((s) => s.trim()).filter((s) => /\p{L}/u.test(s));
    lines.forEach((line, i) => {
      const audio = tts.generate({ text: line, generationConfig: new sherpa.GenerationConfig({ sid: SPEAKER, speed: 1, numSteps: 12, extra: { lang } }), enableExternalBuffer: false });
      rate = audio.sampleRate;
      const clean = trim(audio.samples, rate);
      const pace = line.length / (clean.length / rate);
      if (pace < 7 || pace > 24) console.warn(`  تحقق (${pace.toFixed(1)} حرف/ث): ${line}`);
      pieces.push(clean, new Float32Array(Math.round(rate * (i === lines.length - 1 ? 0.65 : 0.32))));
    });
  }
  const all = new Float32Array(pieces.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of pieces) { all.set(p, at); at += p.length; }
  let peak = 0;
  for (const v of all) peak = Math.max(peak, Math.abs(v));
  const pcm = Int16Array.from(all, (v) => (v / peak) * 0.9 * 32767);
  const mp3 = new Mp3Encoder(1, rate, 64);
  const chunks = [];
  for (let i = 0; i < pcm.length; i += 1152) chunks.push(Buffer.from(mp3.encodeBuffer(pcm.subarray(i, i + 1152))));
  chunks.push(Buffer.from(mp3.flush()));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.concat(chunks));
  return all.length / rate;
}

const source = stripTypeScriptTypes(fs.readFileSync("lib/true-stories.ts", "utf8"));
const { trueStories } = await import(`data:text/javascript,${encodeURIComponent(source)}`);
for (const lang of ["ar", "en"]) {
  if (onlyLang && onlyLang !== lang) continue;
  for (const s of trueStories) {
    if (onlyId && onlyId !== s.id) continue;
    const parts = [`${s.title[lang]}.\n${s.place[lang]}.\n${s.hook[lang]}`, ...s.chapters.map((c) => `${c.title[lang]}.\n${c.text[lang]}`)];
    parts.forEach((raw, i) => {
      const text = lang === "ar" ? sayArabic(raw) : sayEnglish(raw);
      if (/\d/.test(text)) throw new Error(`رقم لم يتحول إلى كلمات: ${text.match(/.{0,20}\d.{0,20}/)[0]}`);
      if (process.env.DRY) return console.log(`[${lang} ${s.id} ${i}] ${text}\n`);
      console.log(lang, s.id, i, `${record(text, lang, `public/voice/${lang}/${s.id}-${i}.mp3`).toFixed(0)}s`);
    });
  }
}
