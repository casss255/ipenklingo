// Checks a core-vocabulary file while you write it:  node scripts/check-core.js <en|zh|ja> <CONST_NAME> <file.js> [minWords]
// Example: node scripts/check-core.js en EN_CORE courses-core-en.js 1600
// The list is cut into sets of 10 words in order and quizzed as multiple choice, so every Indonesian meaning must be different from all the others.
const fs = require('node:fs'), path = require('node:path');
const [code, constName, file, min = '1500'] = process.argv.slice(2);
if (!code || !constName || !file) { console.log('usage: node scripts/check-core.js <en|zh|ja> <CONST_NAME> <file.js> [minWords]'); process.exit(2); }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const lessonFiles = { en: ['courses-en.js', 'courses-en2.js'], zh: ['courses-zh.js', 'courses-zh2.js'], ja: ['courses-ja.js', 'courses-ja-a.js', 'courses-ja-b.js'] }[code];
const units = { en: 'EN_UNITS.concat(EN_UNITS_2)', zh: 'ZH_UNITS.concat(ZH_UNITS_2)', ja: 'JA_UNITS_A.concat(JA_UNITS_B)' }[code];
const api = new Function(`${['util.js', ...lessonFiles, file].map(read).join('\n')}\nreturn { CORE: ${constName}, UNITS: ${units} };`)();
const { CORE, UNITS } = api, problems = [], bad = m => problems.push(m);
const inLessons = new Set(UNITS.flatMap(u => u.lessons.flatMap(l => l.words.map(w => w[0]))));
const READING = /^[\p{L}' -]+$/u;
if (CORE.length < +min) bad(`only ${CORE.length} words, need at least ${min}`);
const seen = new Map(), meaningSeen = new Map();
CORE.forEach((w, i) => {
  const at = m => bad(`#${i + 1} ${JSON.stringify(w)}: ${m}`);
  if (!Array.isArray(w) || w.length !== (code === 'en' ? 2 : 3)) return at(`needs ${code === 'en' ? '[word, arti]' : '[word, arti, reading]'}`);
  if (!w[0] || !w[1] || w[0] !== w[0].trim() || w[1] !== w[1].trim()) at('empty or untrimmed');
  if (code === 'en' && !/^[A-Za-z][A-Za-z' -]*$/.test(w[0])) at('English words use letters, apostrophes, hyphens and spaces only');
  if (code !== 'en' && !(w[2] && READING.test(w[2]) && w[2] === w[2].trim())) at(`reading "${w[2]}"`);
  if (seen.has(w[0])) at(`repeated word (also #${seen.get(w[0]) + 1})`); else seen.set(w[0], i);
  if (meaningSeen.has(w[1])) at(`the meaning "${w[1]}" is already used by #${meaningSeen.get(w[1]) + 1}: make the Indonesian glosses differ`); else meaningSeen.set(w[1], i);
});
const fresh = CORE.filter(w => !inLessons.has(w[0]));
console.log(`${CORE.length} core words, ${CORE.length - fresh.length} of them also appear in lessons (they are skipped in the app), ${Math.floor(fresh.length / 10)} full sets of 10 after skipping`);
for (let i = 0; i + 10 <= fresh.length; i += 10) {
  const set = fresh.slice(i, i + 10), meanings = set.map(w => w[1]);
  if (new Set(meanings).size !== 10) bad(`set ${i / 10 + 1} (${set.map(w => w[0]).join(' ')}): two words share a meaning, reorder or reword them`);
}
if (problems.length) { console.log(problems.slice(0, 50).join('\n')); console.log(`${problems.length} problem(s)`); process.exit(1); }
console.log('OK');
