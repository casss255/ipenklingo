/* Spaced repetition (Leitner boxes). Every word the learner has met gets a box and a due date: a right answer moves it one box up
   (the next review comes later), a wrong answer sends it back to box 1 (tomorrow). Uses S, save() and dayStr() from the other scripts. */
const SRS_DAYS = [0, 1, 2, 4, 8, 16, 32, 64]; // box -> days until the next review
const dayAfter = n => dayStr(new Date(Date.now() + n * 86400000));
function srsOf(c) { S.srs = S.srs || {}; return (S.srs[c] = S.srs[c] || {}); }
/* Words from a finished lesson or deck: due today for the first time */
function srsAdd(c, words) {
  const st = srsOf(c), today = dayStr(); let added = 0;
  words.forEach(w => { if (!st[w[0]]) { st[w[0]] = { b: 0, d: today }; added++; } });
  if (added) save();
}
function srsGrade(c, word, ok) {
  const st = srsOf(c), e = st[word[0]] || (st[word[0]] = { b: 0, d: dayStr() });
  e.b = ok ? Math.min(e.b + 1, SRS_DAYS.length - 1) : 1;
  e.d = dayAfter(SRS_DAYS[e.b]);
  save();
}
/* Every word of a course by its spelling: lessons first, then the core lists */
const wordIndexCache = {};
function wordIndex(c) {
  if (!wordIndexCache[c]) {
    const m = new Map();
    CORE_DATA[c].forEach(w => m.set(w[0], w));
    allLessons(c).forEach(l => l.words.forEach(w => m.set(w[0], w)));
    wordIndexCache[c] = m;
  }
  return wordIndexCache[c];
}
/* Words whose review date has come, oldest first */
function srsDueWords(c) {
  const st = srsOf(c), today = dayStr(), idx = wordIndex(c);
  return Object.keys(st).filter(k => st[k].d <= today && idx.has(k)).sort((a, b) => st[a].d.localeCompare(st[b].d) || st[a].b - st[b].b).map(k => idx.get(k));
}
