/* Core vocabulary: long frequency lists (courses-core-*.js) cut into sets of 10 words. Words that a lesson already teaches are left out. */
const CORE_DATA = { en: EN_CORE, zh: ZH_CORE, ja: JA_CORE };
const CORE_SET = 10, CORE_LEVEL = 10; // words per set, sets per level
const coreCache = {};
function coreWords(c) {
  if (!coreCache[c]) { const known = new Set(allLessons(c).flatMap(l => l.words.map(w => w[0]))); coreCache[c] = CORE_DATA[c].filter(w => !known.has(w[0])); }
  return coreCache[c];
}
const coreSetCount = c => Math.floor(coreWords(c).length / CORE_SET);
const coreId = (c, n) => `core-${c}-${n}`;
function coreDeck(id) {
  const m = /^core-([a-z]+)-(\d+)$/.exec(id); if (!m || !COURSES[m[1]]) return null;
  const n = +m[2], words = coreWords(m[1]).slice((n - 1) * CORE_SET, n * CORE_SET);
  return words.length === CORE_SET ? { id, title: T('core.set', { n }), note: '', words, sentences: [] } : null;
}
/* Words used as wrong answers in review: the whole course vocabulary */
const wordPool = c => [...wordIndex(c).values()];
