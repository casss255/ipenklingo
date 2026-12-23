/* Navigation, the running lesson, and all clicks. */
let nav = { tab: 'learn', pv: null, q: '' };
let L = null; // the lesson in progress

const TABS = [['learn', I.path], ['vocab', I.vocab], ['profile', I.user]];
function render() {
  refillHearts();
  document.body.classList.toggle('in-lesson', !!L);
  document.body.classList.toggle('in-overview', !L && !!nav.pv);
  const v = $('#view');
  if (!S.course) v.innerHTML = viewWelcome();
  else if (L) v.innerHTML = L.finished ? viewResult() : viewLesson();
  else if (nav.pv) v.innerHTML = viewPreview();
  else v.innerHTML = nav.tab === 'profile' ? viewProfile() : nav.tab === 'vocab' ? viewVocab() : viewLearn();
  $('#tabs').hidden = !S.course || !!L || !!nav.pv;
  $('#tabs').innerHTML = `<div class="in">${TABS.map(([k, ic]) => `<button data-act="tab" data-tab="${k}" aria-current="${nav.tab === k ? 'page' : 'false'}">${ic}${T('tab.' + k)}</button>`).join('')}</div>`;
  applyLang();
  mountWriter();
}
const goTo = (fn) => { fn(); render(); window.scrollTo(0, 0); };

/* ---------- Lesson flow ---------- */
const cur = () => L.queue[L.i];
/* The daily practice: a lesson made on the spot from words and sentences of finished lessons, different every time. It never saves a lesson as done. */
const DAILY = 'daily', REVIEW = 'review';
function dailyLesson() {
  const done = allLessons(S.course).filter(l => S.done[l.id]);
  if (!done.length) return null;
  const words = [], meanings = new Set();
  for (const w of shuffle(done.flatMap(l => l.words))) { if (!meanings.has(w[1]) && !words.some(x => x[0] === w[0])) { meanings.add(w[1]); words.push(w); } if (words.length === 12) break; }
  const seen = new Set(), sentences = [];
  for (const s of shuffle(done.flatMap(l => l.sentences))) { const k = sentText(s); if (!seen.has(k)) { seen.add(k); sentences.push(s); } if (sentences.length === 10) break; }
  return { id: DAILY, title: T('daily.title'), note: '', words, sentences };
}
function reviewLesson() {
  const words = srsDueWords(S.course).slice(0, 15);
  return words.length ? { id: REVIEW, title: T('review.title'), note: '', words, sentences: [] } : null;
}
/* kind: 'daily', 'review' (spaced repetition), 'deck' (a core set) or null for a normal lesson */
const kindOf = id => id === DAILY ? 'daily' : id === REVIEW ? 'review' : id.startsWith('core-') ? 'deck' : null;
function startLesson(id) {
  refillHearts();
  const kind = kindOf(id);
  const lesson = kind === 'daily' ? dailyLesson() : kind === 'review' ? reviewLesson() : kind === 'deck' ? coreDeck(id) : allLessons(S.course).find(l => l.id === id);
  if (!lesson) return;
  const practice = !!kind || !!S.done[id];
  if (S.hearts <= 0 && !practice) { modalNoHearts(); return; }
  const speak = canListen && S.speakOffUntil <= Date.now();
  const queue = kind === 'review' || kind === 'deck' ? buildReview(lesson.words, wordPool(S.course), { both: kind === 'deck' }) : buildLesson(lesson, { speak, write: isCjk() && canWrite() && S.writeOffUntil <= Date.now() });
  L = { lesson, kind, practice, queue, i: 0, total: queue.length, mistakes: 0, answered: 0, missed: [], state: 'answer', sel: null, picked: [], matched: [], result: null, start: Date.now() };
  unlockAudio();
  render(); autoSpeak();
}
function autoSpeak() {
  const e = L && !L.finished && cur(); if (!e) return;
  setTimeout(() => {
    if (e.type === 'mc') say(e.word[0]);
    else if (e.type === 'listen') say(sentText(e.s));
  }, 350);
}
const pinyinLine = s => (s.tk ? `<br><span style="opacity:.8">${esc(pinyinOf(s))}</span>` : '');
function judgeAnswer(e) {
  if (e.type === 'mc') { say(e.word[0]); const ok = L.sel === e.word[1]; return { ok, fb: { html: `${esc(e.word[0])} = ${esc(e.word[1])}` } }; }
  if (e.type === 'mcrev') { say(e.word[0]); return { ok: L.sel === e.word[0], fb: { html: `${esc(e.word[0])}${isCjk() ? ` (${esc(e.word[2])})` : ''}` } }; }
  if (e.type === 'cloze') { say(sentText(e.s)); return { ok: L.sel === e.answer.t, fb: { html: `${esc(sentText(e.s))}${pinyinLine(e.s)}<br><span style="opacity:.8">${esc(e.s.id)}</span>` } }; }
  if (e.type === 'build' || e.type === 'listen') {
    const a = tokensOf(L.picked.map(i => e.bank[i].t).join(isCjk() ? '' : ' ')).join(' ');
    say(sentText(e.s));
    return { ok: sentAccepted(e.s).some(x => tokensOf(x).join(' ') === a), fb: { html: `${esc(sentText(e.s))}${pinyinLine(e.s)}${e.type === 'listen' ? `<br><span style="opacity:.8">${esc(e.s.id)}</span>` : ''}` } };
  }
  if (e.type === 'write') { const ok = L.writeMistakes <= Math.max(4, cjkOf(e.word[0]).length * 4); return { ok, fb: ok ? { title: T('write.good'), html: esc(e.word[0]) } : { title: T('write.rough'), html: `${esc(e.word[0])}<br><span style="opacity:.8">${T('write.roughText')}</span>` } }; }
  const r = L.result, ok = r.score >= (isJa() ? 0.7 : isZh() ? 0.75 : 0.8), score = Math.round(r.score * 100);
  const missed = displayUnits(e.s, r.ans, r.ok).filter(u => !u.good).map(u => u.text.replace(/[.,!?。，？！]/g, ''));
  const fb = ok
    ? { title: T(score >= 95 ? 'sp.perfect' : 'sp.good'), html: `${T('sp.match', { s: score })}${missed.length ? `${T('sp.watch')}<b>${esc(missed.join(', '))}</b>` : ''}` }
    : { title: T(e.type === 'speaktr' ? 'sp.notExact' : 'sp.unclear'), html: `${T('sp.match', { s: score })}. ${missed.length ? `${T('sp.fix')}<b>${esc(missed.join(', '))}</b>. ` : ''}${T('sp.correct')}${esc(r.ans)}` };
  return { ok, fb };
}
/* Spaced repetition: a word is graded once per session, by the first answer it gets (a repeat after a mistake, or the same word asked the other way round, does not count again) */
function gradeOnce(word, ok) {
  L.graded = L.graded || new Set();
  if (L.graded.has(word[0])) return;
  L.graded.add(word[0]); srsGrade(S.course, word, ok);
}
function gradeFirstTry(e, ok) { if (e.word) gradeOnce(e.word, ok); }
function noteMissedWord(e) {
  const w = e.word || (e.answer && L.lesson.words.find(x => x[0] === e.answer.t));
  if (w && !L.missed.some(m => m[0] === w[0])) L.missed.push(w);
}
function check() {
  const e = cur(), { ok, fb } = judgeAnswer(e), isSpeak = e.type === 'speak' || e.type === 'speaktr' || e.type === 'write';
  L.feedback = fb;
  L.state = ok ? 'right' : 'wrong';
  if (!ok && !isSpeak) {
    L.mistakes++;
    noteMissedWord(e);
    if (!L.practice) { if (S.hearts >= MAX_HEARTS) S.heartAt = Date.now(); S.hearts = Math.max(0, S.hearts - 1); save(); }
    L.queue.push(Object.assign({}, e, { left: null, right: null, retry: true }));
  }
  if (L.kind === 'review' || L.kind === 'deck') gradeFirstTry(e, ok);
  sound(ok);
  render();
}
function next() {
  L.answered++;
  if (!L.practice && S.hearts <= 0) { L = null; render(); modalNoHearts(); return; }
  L.i++; L.state = 'answer'; L.sel = null; L.picked = []; L.matched = []; L.result = null; L.micState = null; L.feedback = null; L.writeDone = false; L.writeMistakes = 0;
  if (L.i >= L.queue.length) finish();
  render(); window.scrollTo(0, 0); autoSpeak();
}
function finish() {
  L.acc = Math.max(0, Math.round((L.total - L.mistakes) / L.total * 100));
  L.xp = 15 + (L.mistakes === 0 ? 5 : 0);
  L.finished = true;
  S.xp += L.xp;
  const t = dayStr();
  if (S.today.date !== t) S.today = { date: t, xp: 0 };
  S.today.xp += L.xp;
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (S.last !== t) { S.streak = S.last === dayStr(y) ? S.streak + 1 : 1; S.last = t; }
  const id = L.lesson.id;
  if (!L.kind || L.kind === 'deck') {
    if (!L.kind && L.practice && S.hearts < MAX_HEARTS) { S.hearts++; L.gotHeart = true; }
    S.done[id] = (S.done[id] || 0) + 1;
    S.best = Object.assign({}, S.best, { [id]: Math.max(S.best[id] || 0, L.acc) });
  }
  if (!L.kind) srsAdd(S.course, L.lesson.words);
  save(); sound('win');
}

/* ---------- Modal & toast ---------- */
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="box">${html}</div>`; m.hidden = false; }
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
function modalNoHearts() {
  refillHearts();
  const mins = Math.ceil((HEART_MS - (Date.now() - S.heartAt)) / 60000);
  modal(`<h3>${T('hearts.out')}</h3><p>${T('hearts.text', { m: mins })}</p><button class="btn" data-act="close-modal">${T('ok')}</button>`);
}
let toastT = 0;
function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2400); }

/* ---------- Clicks ---------- */
function pickPair(b) {
  const e = cur(), side = b.dataset.side, k = b.dataset.k;
  L.sel = Object.assign({}, L.sel, { wrong: null, [side]: k });
  if (side === 'L') say(k);
  if (L.sel.L && L.sel.R) {
    if (L.sel.L === L.sel.R) { L.matched.push(k); L.sel = null; sound(true); }
    else { (L.pairMiss = L.pairMiss || new Set()).add(L.sel.L).add(L.sel.R); L.sel = { wrong: side + k }; sound(false); }
  }
  render();
  if (L.matched.length === e.pairs.length) {
    if (L.kind === 'review' || L.kind === 'deck') e.pairs.forEach(w => gradeOnce(w, !(L.pairMiss && L.pairMiss.has(w[0]))));
    L.state = 'right'; L.feedback = { title: T('all.match') }; render();
  }
}
function startMic() {
  if (L.micState === 'listening') { stopListen(); return; }
  const e = cur();
  listen(alts => { L.result = judgeSpeech(e.s, alts); L.micState = null; render(); },
    st => { L.micState = st === 'idle' ? (L.micState === 'listening' ? 'silent' : null) : st; if (L && !L.finished) render(); });
}
function skipSpeaking() {
  S.speakOffUntil = Date.now() + 15 * 60 * 1000; save(); stopListen();
  L.queue = L.queue.filter((e, i) => i <= L.i || (e.type !== 'speak' && e.type !== 'speaktr'));
  L.state = 'right'; L.feedback = { title: T('sp.skipped'), html: T('sp.skippedText') };
  render();
}
/* ---------- Writing practice ---------- */
let activePanel = null;
function stopWriter() { if (activePanel) { activePanel.destroy(); activePanel = null; } }
function mountWriter() { // called after every render: fills the empty writing box of the current exercise
  const host = document.querySelector('#writer');
  if (!host || !L || L.finished || L.state !== 'answer') { if (!document.querySelector('#writer-modal')) stopWriter(); return; }
  stopWriter();
  activePanel = writerPanel(host, host.dataset.text, {
    onFinish: m => { L.writeDone = true; L.writeMistakes = m; const b = document.querySelector('[data-act="check"]'); if (b) b.disabled = false; },
  });
}
function openWriter(word) {
  stopWriter();
  modal(`<h3>${esc(word)}</h3><div class="writer" id="writer-modal"></div><button class="btn" data-act="close-writer">${T('write.close')}</button>`);
  const box = $('#writer-modal');
  activePanel = writerPanel(box, word, { onFinish: () => { box.innerHTML = `<div class="writer-top"><span class="writer-char">${esc(word)}</span></div><p class="writer-hint">${T('write.good')}</p>`; } });
}
function closeWriter() { stopWriter(); closeModal(); }
function skipWriting() {
  S.writeOffUntil = Date.now() + 15 * 60 * 1000; save(); stopWriter();
  L.queue = L.queue.filter((e, i) => i <= L.i || e.type !== 'write');
  L.state = 'right'; L.feedback = { title: T('write.skipped'), html: T('write.skippedText') };
  render();
}
const ACTIONS = {
  'tab': b => goTo(() => { nav.tab = b.dataset.tab; nav.pv = null; }),
  'pick-course': b => goTo(() => { S.course = b.dataset.c; save(); nav.tab = 'learn'; nav.pv = null; }),
  'lang': b => { S.lang = b.dataset.v === 'en' ? 'en' : 'id'; save(); render(); },
  'theme': b => { S.theme = b.dataset.v; save(); applyTheme(); render(); },
  'rate': b => { S.rate = +b.dataset.v; save(); render(); say(isJa() ? 'こんにちは' : isZh() ? '你好' : 'Hello'); },
  'speak-on': () => { S.speakOffUntil = 0; save(); render(); toast(T('sp.on')); },
  'reset': () => {
    if (!confirm(T('confirm.reset', { short: cshort(S.course) }))) return;
    allLessons(S.course).forEach(l => { delete S.done[l.id]; delete S.best[l.id]; }); save(); render();
  },
  'locked': () => toast(T('toast.locked')),
  'open': b => goTo(() => { nav.pv = b.dataset.id; }),
  'back-preview': () => goTo(() => { nav.pv = null; }),
  'daily': () => startLesson(DAILY),
  'review': () => startLesson(REVIEW),
  'deck': b => startLesson(b.dataset.id),
  'write': b => openWriter(b.dataset.w),
  'skip-write': skipWriting,
  'close-writer': closeWriter,
  'begin': b => { nav.pv = null; startLesson(b.dataset.id); },
  'quit': () => {
    if (L.answered > 0 && !confirm(T('confirm.quit'))) return;
    stopListen(); L = null; render();
  },
  'say': b => say(b.dataset.t),
  'say-slow': b => say(b.dataset.t, true),
  'sel': b => { if (L.state !== 'answer') return; L.sel = b.dataset.v; render(); if (cur().type === 'mcrev') say(L.sel); },
  'pick': b => { if (L.state !== 'answer') return; L.picked.push(+b.dataset.i); if (isCjk()) say(cur().bank[+b.dataset.i].t); render(); },
  'unpick': b => { if (L.state !== 'answer') return; L.picked = L.picked.filter(i => i !== +b.dataset.i); render(); },
  'pair': pickPair,
  'mic': startMic,
  'skip-speak': skipSpeaking,
  'retry-speak': () => { L.state = 'answer'; L.result = null; L.micState = null; L.feedback = null; render(); },
  'check': check,
  'next': next,
  'done': () => goTo(() => { L = null; }),
  'close-modal': closeModal,
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  unlockAudio();
  const run = ACTIONS[b.dataset.act];
  if (run) run(b);
});
document.addEventListener('input', ev => {
  if (!ev.target.matches('[data-q]')) return;
  nav.q = ev.target.value;
  $('#vocab-list').innerHTML = vocabList();
});
/* Keys 1-4 pick an answer, Enter checks or continues */
document.addEventListener('keydown', ev => {
  if (!L || L.finished) return;
  if (/^[1-4]$/.test(ev.key) && L.state === 'answer') { const o = document.querySelectorAll('.opt')[+ev.key - 1]; if (o) o.click(); }
  if (ev.key === 'Enter') { const btn = document.querySelector('[data-act="check"]:not([disabled]), .checkbar [data-act="next"]'); if (btn) btn.click(); }
});

render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
