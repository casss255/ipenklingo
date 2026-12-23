/* Builds the list of exercises for one lesson. Pure: no DOM, no global state except helpers from util.js. */
const SLOTS = ['mc', 'mc', 'match', 'cloze', 'build', 'mcrev', 'listen', 'cloze', 'build', 'speak', 'mc', 'listen', 'speaktr', 'mcrev', 'speak'];
/* Mandarin and Japanese lessons also ask the learner to write two words with a finger */
const SLOTS_WRITE = ['mc', 'mc', 'match', 'write', 'cloze', 'build', 'mcrev', 'listen', 'cloze', 'build', 'write', 'speak', 'mc', 'listen', 'speaktr', 'mcrev', 'speak'];
const SPEAK_TYPES = ['speak', 'speaktr'];

/* Characters a learner can write by hand (kana, kanji, hanzi); the long-vowel mark ー is not one of them */
const WRITABLE = /[぀-ゟ゠-ヿ一-鿿々]/;
const cjkOf = text => [...String(text)].filter(c => WRITABLE.test(c) && c !== 'ー');
/* A word the learner can be asked to write: one to four characters (a four-character idiom fits) */
const writableWord = w => cjkOf(w[0]).length >= 1 && cjkOf(w[0]).length <= 4;
const WORDLIKE = /[\p{L}\p{N}]/u; // a token that is a word, not punctuation
function sentTiles(s) {
  if (s.tk) return s.tk.filter(t => WORDLIKE.test(t[0])).map(t => ({ t: t[0], p: t[1] }));
  return s.t.replace(/[.,!?]/g, '').split(/\s+/).map(t => ({ t }));
}
/* Tiles from the same lesson that can serve as wrong answers */
function tilePool(s, lesson) {
  const own = new Set(sentTiles(s).map(t => t.t.toLowerCase()));
  const all = s.tk
    ? lesson.sentences.flatMap(sentTiles).concat(lesson.words.map(w => ({ t: w[0], p: w[2] })))
    : lesson.words.filter(w => !w[0].includes(' ')).map(w => ({ t: w[0] })).concat(lesson.sentences.flatMap(sentTiles));
  const seen = new Set();
  return shuffle(all).filter(t => { const k = t.t.toLowerCase(); if (own.has(k) || seen.has(k)) return false; seen.add(k); return true; });
}
function bankFor(s, lesson) {
  const tiles = sentTiles(s);
  return shuffle(tiles.concat(tilePool(s, lesson).slice(0, 3))).map((t, i) => Object.assign({ i }, t));
}
/* Fill in the blank: hide one meaningful word, offer it among three other words from the lesson */
function clozeFor(s, lesson) {
  const tiles = sentTiles(s);
  const meaningful = tiles.map((t, i) => i).filter(i => s.tk || tiles[i].t.length >= 3);
  const idx = pick(meaningful.length ? meaningful : tiles.map((t, i) => i), 1)[0];
  const answer = tiles[idx];
  const wrong = tilePool(s, lesson).filter(t => s.tk || t.t.length >= 3).slice(0, 3);
  return { s, tiles, idx, answer, opts: shuffle([answer].concat(wrong)) };
}

/* Word-only practice (spaced repetition reviews and core sets): multiple choice each way and matching, no sentences.
   "both" asks every word in both directions; otherwise each word is asked once, in a random direction. pool supplies the wrong answers. */
function buildReview(words, pool, { both = false } = {}) {
  const ex = [];
  const meaningsFor = w => [...new Set(pool.filter(x => x[1] !== w[1]).map(x => x[1]))];
  const targetsFor = w => pool.filter(x => x[0] !== w[0]);
  words.forEach(w => {
    const mc = { type: 'mc', word: w, opts: shuffle([w[1]].concat(pick(meaningsFor(w), 3))) };
    const rev = { type: 'mcrev', word: w, opts: shuffle([w].concat(pick(targetsFor(w), 3))) };
    if (both) ex.push(mc, rev); else ex.push(Math.random() < 0.5 ? mc : rev);
  });
  for (let i = 0; i + 5 <= words.length; i += 5) ex.push({ type: 'match', pairs: words.slice(i, i + 5) });
  return shuffle(ex);
}

function buildLesson(lesson, { speak = true, write = false } = {}) {
  const W = shuffle(lesson.words), SS = shuffle(lesson.sentences);
  let wi = 0, si = 0;
  const word = () => W[wi++ % W.length];
  const sent = () => SS[si++ % SS.length];
  const writable = shuffle(lesson.words.filter(writableWord));
  let wr = 0;
  const ex = (write && writable.length ? SLOTS_WRITE : SLOTS).map(type => {
    if (type === 'write') return { type, word: writable[wr++ % writable.length] };
    if (type === 'mc') { const w = word(); return { type, word: w, opts: shuffle([w[1]].concat(pick([...new Set(lesson.words.filter(x => x[1] !== w[1]).map(x => x[1]))], 3))) }; }
    if (type === 'mcrev') { const w = word(); return { type, word: w, opts: shuffle([w].concat(pick(lesson.words.filter(x => x !== w), 3))) }; }
    if (type === 'match') return { type, pairs: pick(lesson.words, Math.min(5, lesson.words.length)) };
    if (type === 'cloze') return Object.assign({ type }, clozeFor(sent(), lesson));
    const s = sent();
    return type === 'build' || type === 'listen' ? { type, s, bank: bankFor(s, lesson) } : { type, s };
  });
  return ex.filter(e => (speak || !SPEAK_TYPES.includes(e.type)) && (write || e.type !== 'write'));
}
