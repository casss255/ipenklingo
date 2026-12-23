// Checks a lesson-data file while you write it:  node scripts/check-course.js <en|zh|ja> <CONST_NAME> <file.js> [more files]
// Example: node scripts/check-course.js ja JA_UNITS_A courses-ja-a.js
// It loads the shared helpers, your file, and runs the same rules as tests/courses.test.js on just those units.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert');
const [code, constName, ...files] = process.argv.slice(2);
if (!code || !constName || !files.length) { console.log('usage: node scripts/check-course.js <en|zh|ja> <CONST_NAME> <file.js>'); process.exit(2); }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const base = { en: ['courses-en.js'], zh: ['courses-zh.js'], ja: ['courses-ja.js'] }[code];
const src = ['util.js', 'judge.js', 'lesson.js', ...base, ...files].map(read).join('\n');
const api = new Function(`
  let course = '${code}'; const isZh = () => course === 'zh', isJa = () => course === 'ja', isCjk = () => isZh() || isJa();
  ${src.replace(/^const (EN_UNITS|ZH_UNITS) =/gm, 'const $1__base =')}
  return { UNITS: ${constName}, buildLesson, sentTiles, judgeSpeech, sentText };
`)();
const { UNITS, buildLesson, sentTiles, judgeSpeech, sentText } = api;
const lessons = UNITS.flatMap(u => u.lessons), problems = [];
const bad = (m) => problems.push(m);
const READING = /^[\p{L}' -]+$/u, WORD = /[\p{L}\p{N}]/u, HAN_OR_KANA = /[぀-ヿ一-鿿]/;
const minSent = code === 'en' ? 8 : 7;
if (!UNITS.length) bad('no units');
UNITS.forEach(u => { if (!u.title || !u.desc || !u.level || !u.descEn || !u.levelEn) bad(`unit "${u.title}" needs title, desc, level, descEn and levelEn`); if (u.lessons.length < 3) bad(`${u.title}: fewer than 3 lessons`); });
const ids = lessons.map(l => l.id); if (new Set(ids).size !== ids.length) bad('duplicate lesson id');
const allTargets = new Map();
lessons.forEach(l => {
  const at = m => bad(`${l.id}: ${m}`);
  if (!l.title) at('no title'); if (!l.note || l.note.length < 40) at('needs a study note of 40+ characters');
  if (l.words.length < 8) at(`only ${l.words.length} words`); if (l.sentences.length < minSent) at(`only ${l.sentences.length} sentences`);
  if (new Set(l.words.map(w => w[0])).size !== l.words.length) at('repeated word');
  if (new Set(l.words.map(w => w[1])).size !== l.words.length) at('two words share a meaning');
  const st = l.sentences.map(sentText); if (new Set(st).size !== st.length) at('repeated sentence');
  l.words.forEach(w => { if (!w[0] || !w[1]) at('empty word'); if (code !== 'en' && !(w[2] && READING.test(w[2]) && w[2] === w[2].trim())) at(`word ${w[0]} reading "${w[2]}"`); });
  l.sentences.forEach(s => {
    if (!s.id || s.id.length < 4) at(`${sentText(s)}: no translation`);
    if (code === 'en') { if (!/^[A-Za-z' ’,.?!-]+$/.test(s.t)) at(`"${s.t}" has characters other than letters and basic punctuation`); }
    else { if (!s.tk || !s.tk.length) at('sentence must use tokens'); else s.tk.forEach(([t, r]) => { if (WORD.test(t)) { if (!(r && READING.test(r) && r === r.trim())) at(`"${t}" has reading "${r}"`); } else if (r !== '') at(`punctuation "${t}" must have an empty reading`); }); }
    const n = sentTiles(s).length; if (n < 3 || n > 11) at(`"${sentText(s)}" has ${n} tiles (need 3 to 11)`);
    if (judgeSpeech(s, [sentText(s)]).score !== 1) at(`"${sentText(s)}" is not matched by itself`);
    (s.alt || []).forEach(a => { if (judgeSpeech(s, [a]).score !== 1) at(`alt "${a}" is not matched`); });
  });
  for (let run = 0; run < 3; run++) { try { const ex = buildLesson(l); if (ex.length < 14) at(`only ${ex.length} exercises`); ex.forEach(e => { if (e.type === 'cloze' && (e.opts.length !== 4 || new Set(e.opts.map(o => o.t.toLowerCase())).size !== 4)) at(`cloze options for "${sentText(e.s)}"`); if (e.type === 'mc' && new Set(e.opts).size !== 4) at('mc options'); }); } catch (err) { at('buildLesson failed: ' + err.message); } }
});
console.log(`${lessons.length} lessons, ${lessons.reduce((n, l) => n + l.words.length, 0)} words, ${lessons.reduce((n, l) => n + l.sentences.length, 0)} sentences`);
if (problems.length) { console.log(problems.slice(0, 60).join('\n')); console.log(`${problems.length} problem(s)`); process.exit(1); }
console.log('OK');
