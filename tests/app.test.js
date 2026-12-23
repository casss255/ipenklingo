// Run with: node --test tests/*.test.js
// Loads the real app scripts against a tiny fake browser, renders every screen for both courses,
// and plays every exercise of every lesson with the correct answer.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const FILES = ['util', 'i18n', 'icons', 'courses-en', 'courses-en2', 'courses-zh', 'courses-zh2', 'courses-ja', 'courses-ja-a', 'courses-ja-b', 'courses', 'judge', 'lesson', 'state', 'speech', 'writing', 'views', 'app'];
function loadApp(saved) {
  const view = { innerHTML: '', hidden: false, value: '', setAttribute() {} }, store = saved ? { 'ipenk.v1': JSON.stringify(saved) } : {};
  const doc = { querySelector: () => view, querySelectorAll: () => [], addEventListener() {}, body: { classList: { toggle() {} } }, documentElement: { setAttribute() {}, removeAttribute() {} } };
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } };
  const src = FILES.map(f => fs.readFileSync(path.join(__dirname, '..', `${f}.js`), 'utf8')).join('\n');
  return new Function('document', 'window', 'navigator', 'localStorage', 'location', 'confirm', `${src}
    return { S, nav, T, STR, appLang, allLessons, COURSES, buildLesson, startLesson, judgeAnswer, check, next, finish, render,
      T, STR, UT, viewWelcome, viewLearn, viewVocab, viewProfile, viewPreview, viewLesson, viewResult, vocabList, lessonIndex,
      dailyLesson, DAILY, finish, setL: v => { L = v; }, getL: () => L, cur, judgeSpeech, sentText, sentTiles, streakNow };`)(
    doc, { scrollTo() {} }, {}, ls, { protocol: 'file:' }, () => true);
}
const escapeHtml = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const newLesson = (app, lesson, practice = false) => {
  const queue = app.buildLesson(lesson, { speak: true });
  const L = { lesson, practice, queue, i: 0, total: queue.length, mistakes: 0, answered: 0, missed: [], state: 'answer', sel: null, picked: [], matched: [], result: null, start: Date.now() };
  app.setL(L); return L;
};
/* Set the state a person would have after giving the right answer to the current exercise */
function answerCorrectly(app, L) {
  const e = L.queue[L.i];
  L.sel = null; L.picked = []; L.result = null;
  if (e.type === 'mc') L.sel = e.word[1];
  else if (e.type === 'mcrev') L.sel = e.word[0];
  else if (e.type === 'cloze') L.sel = e.answer.t;
  else if (e.type === 'build' || e.type === 'listen') { const used = new Set(); app.sentTiles(e.s).forEach(t => { const b = e.bank.find(x => x.t === t.t && !used.has(x.i)); used.add(b.i); L.picked.push(b.i); }); }
  else if (e.type === 'speak' || e.type === 'speaktr') L.result = app.judgeSpeech(e.s, [app.sentText(e.s)]);
  return e;
}

for (const code of ['en', 'zh', 'ja']) {
  test(`${code}: every screen renders without errors`, () => {
    const app = loadApp({ course: code });
    assert.match(app.viewLearn(), /Mulai belajar/);
    assert.ok(app.viewProfile().includes('Profil'));
    assert.ok(app.viewVocab().includes('Belum ada kosakata'));
    const everything = {}; app.allLessons(code).forEach(l => { everything[l.id] = 1; });
    Object.assign(app.S.done, everything);
    assert.match(app.viewLearn(), /Kursus selesai/);
    assert.ok(app.vocabList().length > 1000);
    // lesson titles are HTML-escaped on screen ("&" becomes "&amp;", quotes become "&quot;")
    app.allLessons(code).forEach(l => { app.nav.pv = l.id; const html = app.viewPreview(); assert.ok(html.includes(escapeHtml(l.title)) && html.includes('Catatan'), l.id); });
  });

  test(`${code}: all exercises of all lessons are judged right with the right answer`, () => {
    const app = loadApp({ course: code });
    app.allLessons(code).forEach(lesson => {
      const L = newLesson(app, lesson);
      for (L.i = 0; L.i < L.queue.length; L.i++) {
        const e = answerCorrectly(app, L);
        L.state = 'answer';
        assert.ok(app.viewLesson().length > 100, `${lesson.id} ${e.type} view`);
        if (e.type === 'match') continue;
        assert.strictEqual(app.judgeAnswer(e).ok, true, `${lesson.id}: ${e.type} judged wrong`);
      }
    });
  });
}

test('a wrong multiple-choice answer costs a heart and lands the word in the review list', () => {
  const app = loadApp({ course: 'en' });
  const L = newLesson(app, app.allLessons('en')[0]);
  const i = L.queue.findIndex(e => e.type === 'mc');
  L.i = i;
  const e = L.queue[i];
  L.sel = e.opts.find(o => o !== e.word[1]);
  const before = app.S.hearts, size = L.queue.length;
  app.check();
  assert.strictEqual(L.state, 'wrong');
  assert.strictEqual(app.S.hearts, before - 1);
  assert.strictEqual(L.queue.length, size + 1, 'the exercise comes back at the end');
  assert.deepStrictEqual(L.missed.map(w => w[0]), [e.word[0]]);
  assert.match(app.viewLesson(), /Jawaban yang benar/);
});

test('finishing a lesson saves progress, XP, streak and the best accuracy', () => {
  const app = loadApp({ course: 'en' });
  const lesson = app.allLessons('en')[0], L = newLesson(app, lesson);
  L.mistakes = 3;
  app.finish();
  assert.strictEqual(app.S.done[lesson.id], 1);
  assert.strictEqual(app.S.xp, 15);
  assert.strictEqual(app.S.streak, 1);
  assert.strictEqual(app.S.best[lesson.id], Math.round((L.total - 3) / L.total * 100));
  const best = app.S.best[lesson.id];
  const again = newLesson(app, lesson, true); again.mistakes = 9; app.finish();
  assert.strictEqual(app.S.best[lesson.id], best, 'a worse retry must not lower the best score');
  assert.match(app.viewResult(), /Pelajaran selesai/);
});

test('progress saved by the older six-lesson version unlocks lesson seven next', () => {
  const app = loadApp({ course: 'en', done: { en1: 1, en2: 1, en3: 2, en4: 1, en5: 1, en6: 1 }, xp: 120, streak: 4 });
  assert.strictEqual(app.allLessons('en')[app.lessonIndex('en')].id, 'en7');
  assert.strictEqual(app.S.xp, 120);
  assert.ok(app.S.best && typeof app.S.best === 'object', 'old saves get an empty best-score table');
  assert.match(app.viewLearn(), /Lanjutkan belajar/);
});

test('vocabulary search matches both the word and its meaning', () => {
  const app = loadApp({ course: 'zh', done: { zh1: 1 } });
  app.nav.q = 'maaf';
  assert.ok(app.vocabList().includes('对不起') && !app.vocabList().includes('再见'));
  app.nav.q = 'zàijiàn';
  assert.ok(app.vocabList().includes('再见'));
  app.nav.q = 'tidak-ada-kata-ini';
  assert.ok(app.vocabList().includes('Tidak ada kata yang cocok'));
});

test('the interface contains no emoji', () => {
  const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  ['views.js', 'app.js', 'icons.js', 'index.html', 'style.css'].forEach(f => {
    const text = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    assert.ok(!emoji.test(text), `${f} contains an emoji`);
  });
});

test('the offline file list in sw.js covers every file the page loads', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const html = read('index.html'), sw = read('sw.js');
  const loaded = [...html.matchAll(/(?:src|href)="\.\/([^"]+\.(?:js|css|webmanifest|png))"/g)].map(m => m[1]);
  assert.ok(loaded.length >= 14, 'found the page files');
  loaded.forEach(f => assert.ok(sw.includes(`'./${f}'`), `${f} is missing from SHELL in sw.js`));
  FILES.forEach(f => assert.ok(html.includes(`./${f}.js`), `${f}.js is not loaded by index.html`));
});

/* ---------- App language (interface only) ---------- */
test('the app is called Casss Lingo everywhere and the old name is gone', () => {
  for (const f of ['index.html', 'manifest.webmanifest', 'views.js', 'README.md', 'style.css']) {
    const text = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    assert.ok(!/ipenk lingo/i.test(text), `${f} still says Ipenk Lingo`);
  }
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), /<title>Casss Lingo<\/title>/);
  assert.match(loadApp({ course: 'en' }).viewLearn(), /Casss Lingo/);
});
test('Indonesian and English have exactly the same texts, and every T("key") in the code exists', () => {
  const app = loadApp(), id = Object.keys(app.STR.id).sort(), en = Object.keys(app.STR.en).sort();
  assert.deepStrictEqual(en, id, 'both languages need the same keys');
  const used = new Set();
  for (const f of ['views.js', 'app.js']) for (const m of fs.readFileSync(path.join(__dirname, '..', f), 'utf8').matchAll(/\bT\(\s*'([\w.]+)'/g)) used.add(m[1]);
  for (const k of ['mic.listening', 'mic.denied', 'mic.silent', 'mic.error', 'praise.0', 'praise.1', 'praise.2', 'praise.3']) used.add(k); // keys built at run time
  for (const k of [...used].filter(k => k.endsWith('.'))) used.delete(k);
  for (const k of used) assert.ok(id.includes(k), `missing text: ${k}`);
  for (const k of id) { const a = (app.STR.id[k].match(/\{\w+\}/g) || []).sort().join(), b = (app.STR.en[k].match(/\{\w+\}/g) || []).sort().join(); assert.strictEqual(a, b, `placeholders differ in ${k}`); }
});
test('English mode: every screen is in English, the lesson plays through, and nothing shows a raw key', () => {
  for (const code of ['en', 'zh']) {
    const app = loadApp({ course: code, lang: 'en' });
    const screens = [app.viewLearn(), app.viewVocab(), app.viewProfile(), app.viewWelcome()];
    for (const html of screens) assert.ok(!/\b(?:tab|aria|prof|ex|fb|res|sp|mic|hero|vocab|row|pv|stat|theme|rate|course)\.[a-zA-Z]+/.test(html.replace(/https?:\/\/\S+/g, '')), 'a raw key is visible');
    assert.match(app.viewLearn(), /Start learning/); assert.match(app.viewLearn(), /Beginner/); assert.match(app.viewProfile(), /Appearance/); assert.match(app.viewVocab(), /No vocabulary yet/);
    assert.ok(!/Mulai belajar|Hari beruntun|Kosakata\b/.test(app.viewLearn() + app.viewProfile()), 'no Indonesian interface text left');
    const lesson = app.allLessons(code)[0], queue = app.buildLesson(lesson, { speak: true });
    app.setL({ lesson, practice: false, queue, i: 0, total: queue.length, mistakes: 0, answered: 0, missed: [], state: 'answer', sel: null, picked: [], matched: [], result: null, start: Date.now() });
    const seen = new Set();
    for (let i = 0; i < queue.length; i++) { app.getL().i = i; app.getL().state = 'answer'; const html = app.viewLesson(); seen.add(queue[i].type); assert.ok(html.length > 100); assert.ok(!/Periksa|Terjemahkan|Pasangkan|Berbicara/.test(html), `${queue[i].type} has Indonesian text`); }
    assert.ok(seen.size >= 6);
  }
});
test('switching the language is remembered and changes the texts', () => {
  const app = loadApp({ course: 'en' });
  assert.strictEqual(app.appLang(), 'id'); assert.match(app.viewLearn(), /Mulai belajar/);
  app.S.lang = 'en'; assert.match(app.viewLearn(), /Start learning/); assert.strictEqual(app.T('fb.next'), 'Continue');
  assert.strictEqual(loadApp({ course: 'en', lang: 'en' }).appLang(), 'en', 'a saved choice is read back');
  assert.match(loadApp({ course: 'en' }).viewLearn(), /data-act="lang"/, 'the toggle is on the Learn screen');
});

/* ---------- Daily practice: never runs out, never marks a lesson done ---------- */
test('daily practice appears after the first finished lesson and is a fresh mix each time', () => {
  for (const code of ['en', 'zh', 'ja']) {
    const app = loadApp({ course: code });
    assert.ok(!app.viewLearn().includes('data-act="daily"'), 'hidden before any lesson is done');
    const ls = app.allLessons(code); app.S.done[ls[0].id] = 1; app.S.done[ls[1].id] = 1;
    assert.ok(app.viewLearn().includes('data-act="daily"'), `${code}: shown once a lesson is done`);
    const a = app.dailyLesson(), b = app.dailyLesson();
    assert.strictEqual(a.id, 'daily'); assert.ok(a.words.length >= 8 && a.sentences.length >= 8);
    assert.strictEqual(new Set(a.words.map(w => w[1])).size, a.words.length, 'no two words share a meaning');
    const pool = new Set(ls.slice(0, 2).flatMap(l => l.words.map(w => w[0])));
    a.words.forEach(w => assert.ok(pool.has(w[0]), 'only words from finished lessons'));
    assert.notDeepStrictEqual(a.words.map(w => w[0]), b.words.map(w => w[0]), 'a different mix each time');
    const queue = app.buildLesson(a, { speak: true }); assert.ok(queue.length >= 14);
  }
});
test('finishing a daily practice gives XP but does not mark any lesson as done', () => {
  const app = loadApp({ course: 'en' }); app.S.done[app.allLessons('en')[0].id] = 1;
  const before = JSON.stringify(app.S.done), lesson = app.dailyLesson(), queue = app.buildLesson(lesson, { speak: false });
  app.setL({ lesson, practice: true, queue, i: queue.length - 1, total: queue.length, mistakes: 0, answered: queue.length - 1, missed: [], state: 'answer', sel: null, picked: [], matched: [], result: null, start: Date.now() });
  app.finish();
  assert.strictEqual(JSON.stringify(app.S.done), before); assert.ok(app.S.xp >= 15);
  assert.match(app.viewResult(), /Latihan harian/);
});
