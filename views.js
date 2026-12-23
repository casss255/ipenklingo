/* Screens. Every function returns an HTML string. Reads S, C(), nav and L from the other scripts; texts come from T() in i18n.js. */
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
const unitOf = id => C().units.find(u => u.lessons.some(l => l.id === id));
const pinyinOf = s => s.tk.map(t => t[1]).filter(Boolean).join(' ');
const wordsKnown = c => allLessons(c).filter(l => S.done[l.id]).reduce((n, l) => n + l.words.length, 0);

/* ---------- Shared pieces ---------- */
function appbar() {
  return `<header class="appbar"><div class="brand">${LOGO}Casss Lingo</div>
    <div class="appbar-end">${langToggle()}<button class="chip" data-act="tab" data-tab="profile" aria-label="${esc(T('aria.course'))}">${I.globe}${esc(C().code)}</button></div></header>`;
}
/* The app-language switch (interface only): ID | EN */
function langToggle() {
  return `<div class="lang-toggle" role="group" aria-label="${esc(T('aria.lang'))}">${[['id', 'ID'], ['en', 'EN']].map(([k, n]) => `<button type="button" data-act="lang" data-v="${k}" aria-pressed="${appLang() === k}">${n}</button>`).join('')}</div>`;
}
function speakBtn(text, label) { return `<button class="icon-btn" data-act="say" data-t="${esc(text)}" aria-label="${esc(T('aria.listen', { x: label || text }))}">${I.spk}</button>`; }
function wordRow(w) {
  const py = isCjk() && w[2] ? `<span class="py">${esc(w[2])}</span>` : '';
  const pen = isCjk() && canWrite() && writableWord(w) ? `<button class="icon-btn" data-act="write" data-w="${esc(w[0])}" aria-label="${esc(T('aria.write', { x: w[0] }))}">${I.pen}</button>` : '';
  return `<div class="vrow"><div><span class="w">${esc(w[0])}</span>${py}<div class="mn">${esc(w[1])}</div></div><div class="vact">${pen}${speakBtn(w[0])}</div></div>`;
}
function sentRow(s) {
  const py = s.tk ? `<div class="mn">${esc(pinyinOf(s))}</div>` : '';
  return `<div class="vrow"><div><span class="w">${esc(sentText(s))}</span>${py}<div class="mn">${esc(s.id)}</div></div>${speakBtn(sentText(s))}</div>`;
}

/* ---------- Welcome ---------- */
function viewWelcome() {
  return `<div class="welcome"><div class="welcome-top"><div class="brand">${LOGO}Casss Lingo</div>${langToggle()}</div>
    <div><h1>${T('welcome.title')}</h1>
      <p style="margin-top:10px">${T('welcome.text')}</p></div>
    <div class="choice">${Object.keys(COURSES).map(k => {
      const n = courseCounts(k);
      return `<button data-act="pick-course" data-c="${k}"><span class="code">${esc(COURSES[k].code)}</span><span><b>${esc(cname(k))}</b><small>${T('counts', n)}</small></span></button>`;
    }).join('')}</div></div>`;
}

/* ---------- Learn tab ---------- */
function statsStrip() {
  const st = streakNow();
  return `<div class="card stats">
    <div class="stat ${st ? 'on' : ''}"><b>${I.flame}${st}</b><small>${T('stat.streak')}</small></div>
    <div class="stat"><b>${I.bolt}${S.xp}</b><small>${T('stat.xp')}</small></div>
    <div class="stat"><b>${I.heart}${S.hearts}/${MAX_HEARTS}</b><small>${T('stat.hearts')}</small></div></div>`;
}
function heroCard() {
  const ls = allLessons(S.course), idx = lessonIndex(S.course), done = ls.filter(l => S.done[l.id]).length, p = pct(done, ls.length);
  const prog = `<div class="progress-row"><div class="bar"><i style="width:${p}%"></i></div><span>${T('hero.progress', { done, total: ls.length, p })}</span></div>`;
  if (idx === -1) return `<section class="card hero"><span class="eyebrow">${T('hero.doneEyebrow')}</span><h2>${T('hero.doneTitle')}</h2><p class="meta">${T('hero.doneText')}</p>${prog}</section>`;
  const l = ls[idx], u = unitOf(l.id);
  return `<section class="card hero"><span class="eyebrow">${T(done ? 'hero.continue' : 'hero.start')}</span>
    <h2>${esc(l.title)}</h2><p class="meta">${esc(T('hero.meta', { unit: u.title, desc: unitDesc(u), w: l.words.length, s: l.sentences.length }))}</p>
    ${prog}<button class="btn" data-act="open" data-id="${l.id}">${T(done ? 'btn.continue' : 'btn.start')}</button></section>`;
}
function goalCard() {
  const tx = todayXp();
  return `<div class="card goal">${I.target}<div class="bar"><i style="width:${Math.min(100, pct(tx, GOAL))}%"></i></div><b>${T('goal', { a: Math.min(tx, GOAL), b: GOAL })}</b></div>`;
}
function lessonRow(l, i, first) {
  const done = !!S.done[l.id], current = i === first, locked = !done && !current;
  const state = done ? 'done' : current ? 'current' : 'locked';
  const end = done ? (S.best[l.id] ? `${S.best[l.id]}%` : T('row.done')) : current ? T('btn.start') : '';
  return `<button class="row ${state}" data-act="${locked ? 'locked' : 'open'}" data-id="${l.id}">
    <span class="num">${done ? I.check : locked ? I.lock : i + 1}</span>
    <span><span class="t">${esc(l.title)}</span><span class="m">${T('row.meta', { w: l.words.length, s: l.sentences.length })}</span></span>
    <span class="end">${end}${locked ? '' : I.chev}</span></button>`;
}
function unitsList() {
  const first = lessonIndex(S.course);
  let idx = 0;
  return `<div class="units">${C().units.map(u => {
    const rows = u.lessons.map(l => lessonRow(l, idx++, first)).join('');
    const doneN = u.lessons.filter(l => S.done[l.id]).length;
    return `<section><div class="unit-head"><h2><small>${esc(u.title)} · ${esc(unitLevel(u))}</small>${esc(unitDesc(u))}</h2><span class="count">${doneN}/${u.lessons.length}</span></div><div class="card lessons">${rows}</div></section>`;
  }).join('')}</div>`;
}
function dailyCard() {
  if (!allLessons(S.course).some(l => S.done[l.id])) return '';
  return `<section class="card daily"><div><b>${T('daily.title')}</b><p class="meta">${T('daily.text')}</p></div><button class="btn small" data-act="daily">${T('btn.start')}</button></section>`;
}
function reviewCard() {
  const n = srsDueWords(S.course).length;
  if (!n) return '';
  return `<section class="card daily"><div><b>${T('review.title')}</b><p class="meta">${T('review.text', { n })}</p></div><button class="btn small" data-act="review">${T('btn.start')}</button></section>`;
}
/* Core vocabulary: sets of 10 words in levels of 10 sets; the first level with an unfinished set is open */
function coreSection() {
  const total = coreSetCount(S.course); if (!total) return '';
  const done = n => !!S.done[coreId(S.course, n)], doneCount = Array.from({ length: total }, (_, i) => i + 1).filter(done).length;
  const levels = Math.ceil(total / CORE_LEVEL), firstOpen = Array.from({ length: levels }, (_, lv) => lv).find(lv => Array.from({ length: CORE_LEVEL }, (_, i) => lv * CORE_LEVEL + i + 1).some(n => n <= total && !done(n)));
  return `<section class="core"><div class="unit-head"><h2><small>${T('core.progress', { a: doneCount, b: total })}</small>${T('core.title')}</h2></div><p class="muted small core-sub">${T('core.sub')}</p>
    ${Array.from({ length: levels }, (_, lv) => {
      const nums = Array.from({ length: CORE_LEVEL }, (_, i) => lv * CORE_LEVEL + i + 1).filter(n => n <= total), got = nums.filter(done).length;
      return `<details class="core-level"${lv === firstOpen ? ' open' : ''}><summary><span>${T('core.level', { n: lv + 1 })}</span><span class="count">${got}/${nums.length}</span></summary><div class="card lessons">${nums.map(n => {
        const d = done(n), a = (n - 1) * CORE_SET + 1;
        return `<button class="row ${d ? 'done' : 'current'}" data-act="deck" data-id="${coreId(S.course, n)}"><span class="num">${d ? I.check : n}</span><span><span class="t">${T('core.set', { n })}</span><span class="m">${T('core.range', { a, b: a + CORE_SET - 1 })}</span></span><span class="end">${d && S.best[coreId(S.course, n)] ? S.best[coreId(S.course, n)] + '%' : ''}${I.chev}</span></button>`;
      }).join('')}</div></details>`;
    }).join('')}</section>`;
}
const viewLearn = () => appbar() + statsStrip() + heroCard() + goalCard() + reviewCard() + dailyCard() + unitsList() + coreSection();

/* ---------- Lesson overview ---------- */
function viewPreview() {
  const l = allLessons(S.course).find(x => x.id === nav.pv), u = unitOf(l.id), practice = !!S.done[l.id];
  return `<div class="subbar"><button class="icon-btn" data-act="back-preview" aria-label="${esc(T('aria.back'))}">${I.back}</button><span>${esc(u.title)} · ${esc(unitDesc(u))}</span></div>
    <h1 class="ov-title">${esc(l.title)}</h1>
    <p class="muted">${T('row.meta', { w: l.words.length, s: l.sentences.length })}${practice ? T('pv.finished') : ''}</p>
    <div class="note-card"><span class="eyebrow">${T('pv.note')}</span><p>${esc(l.note)}</p></div>
    <h2 class="section-title">${T('pv.vocab')}</h2><div class="card vocab">${l.words.map(wordRow).join('')}</div>
    <h2 class="section-title">${T('pv.sentences')}</h2><div class="card vocab">${l.sentences.map(sentRow).join('')}</div>
    <div class="sticky-cta"><button class="btn" data-act="begin" data-id="${l.id}">${T(practice ? 'pv.again' : 'pv.begin')}</button></div>`;
}

/* ---------- Vocabulary tab ---------- */
function vocabList() {
  const q = (nav.q || '').trim().toLowerCase();
  const learned = allLessons(S.course).filter(l => S.done[l.id]);
  if (!learned.length) return `<div class="card empty">${T('vocab.empty')}</div>`;
  const groups = learned.map(l => ({ l, words: l.words.filter(w => !q || w.some(x => String(x).toLowerCase().includes(q))) })).filter(g => g.words.length);
  if (!groups.length) return `<div class="card empty">${T('vocab.none')}</div>`;
  return groups.map(g => `<div class="group-title">${esc(g.l.title)}</div><div class="card vocab">${g.words.map(wordRow).join('')}</div>`).join('');
}
function viewVocab() {
  return `${appbar()}<h1 class="page-title">${T('vocab.title')}</h1>
    <p class="page-sub">${T('vocab.sub', { n: wordsKnown(S.course) })}</p>
    <input class="search" type="search" data-q value="${esc(nav.q || '')}" placeholder="${esc(T('vocab.search'))}" aria-label="${esc(T('aria.search'))}" autocomplete="off">
    <div id="vocab-list">${vocabList()}</div>`;
}

/* ---------- Profile ---------- */
function viewProfile() {
  const ls = allLessons(S.course), done = ls.filter(l => S.done[l.id]).length, tx = todayXp();
  const seg = (act, cur, items) => `<div class="seg">${items.map(([k, n]) => `<button data-act="${act}" data-v="${k}" aria-pressed="${cur === k}">${n}</button>`).join('')}</div>`;
  return `${appbar()}<h1 class="page-title">${T('prof.title')}</h1>
    <div class="grid2" style="margin-top:14px">
      <div class="card metric"><small>${T('stat.streak')}</small><b>${streakNow()}</b></div>
      <div class="card metric"><small>${T('stat.xp')}</small><b>${S.xp}</b></div>
      <div class="card metric"><small>${esc(T('prof.lessons', { short: cshort(S.course) }))}</small><b>${done}/${ls.length}</b></div>
      <div class="card metric"><small>${T('prof.words')}</small><b>${wordsKnown(S.course)}</b></div></div>
    <div class="card goal" style="margin-top:10px">${I.target}<div class="bar"><i style="width:${Math.min(100, pct(tx, GOAL))}%"></i></div><b>${T('goal', { a: Math.min(tx, GOAL), b: GOAL })}</b></div>
    <p class="page-sub" style="margin:8px 2px 0">${T('prof.hearts', { a: S.hearts, b: MAX_HEARTS })}${S.hearts < MAX_HEARTS ? T('prof.refill') : ''}</p>

    <h2 class="section-title">${T('prof.course')}</h2>
    <div class="choice">${Object.keys(COURSES).map(k => `<button data-act="pick-course" data-c="${k}" aria-pressed="${S.course === k}"><span class="code">${esc(COURSES[k].code)}</span><span><b>${esc(cname(k))}</b><small>${T('prof.courseDone', { a: allLessons(k).filter(l => S.done[l.id]).length, b: allLessons(k).length })}</small></span></button>`).join('')}</div>

    <h2 class="section-title">${T('prof.appLang')}</h2>${seg('lang', appLang(), [['id', 'Bahasa Indonesia'], ['en', 'English']])}
    <h2 class="section-title">${T('prof.look')}</h2>${seg('theme', S.theme, [['auto', T('theme.auto')], ['light', T('theme.light')], ['dark', T('theme.dark')]])}
    <h2 class="section-title">${T('prof.rate')}</h2>${seg('rate', S.rate, [[0.8, T('rate.slow')], [1, T('rate.normal')], [1.15, T('rate.fast')]])}
    <h2 class="section-title">${T('prof.mic')}</h2>
    <p class="muted" style="font-size:14px">${T(canListen ? 'mic.on' : 'mic.off')}</p>
    ${S.speakOffUntil > Date.now() ? `<button class="btn plain small" style="margin-top:12px" data-act="speak-on">${T('mic.enable')}</button>` : ''}
    <button class="danger-link" data-act="reset">${esc(T('prof.reset', { short: cshort(S.course) }))}</button>`;
}

/* ---------- Lesson ---------- */
function wordPrompt(w) {
  const long = w[0].length > 14 ? ' long' : '';
  return `<div class="card prompt"><div>${isCjk() && w[2] ? `<div class="py">${esc(w[2])}</div>` : ''}<div class="big${long}">${esc(w[0])}</div></div>
    <button class="spk" data-act="say" data-t="${esc(w[0])}" aria-label="${esc(T('aria.listenPlain'))}">${I.spk}</button></div>`;
}
function sentenceView(s) {
  if (!s.tk) return `<span>${esc(s.t)}</span>`;
  return `<span class="say-target">${s.tk.map(([h, p]) => `<span class="w"><small>${esc(p) || '&nbsp;'}</small>${esc(h)}</span>`).join('')}</span>`;
}
function coloredSentence(s, r) {
  return `<span class="say-target">${displayUnits(s, r.ans, r.ok).map(u => `<span class="w ${u.good ? 'good' : 'miss'}">${u.py !== undefined ? `<small>${esc(u.py) || '&nbsp;'}</small>` : isCjk() ? '<small>&nbsp;</small>' : ''}${esc(u.text)}</span>`).join('')}</span>`;
}
const tileHtml = (t, cls, act, i) => `<button class="tile ${cls}" data-act="${act}" data-i="${i}">${t.p !== undefined && isCjk() ? `<small>${esc(t.p)}</small>` : ''}${esc(t.t)}</button>`;
const optionHtml = (label, value, k, withPinyin) => `<button class="opt" data-act="sel" data-v="${esc(value)}" aria-pressed="${L.sel === value}"><span class="k">${k + 1}</span><span>${withPinyin ? `<small>${esc(withPinyin)}</small>` : ''}${esc(label)}</span></button>`;

/* The sentence with one word hidden; once answered, the blank shows the right word */
function clozeLine(e) {
  const filled = L.state !== 'answer';
  const blank = filled ? `<span class="w"><small>&nbsp;</small><span class="blank filled">${esc(e.answer.t)}</span></span>` : '<span class="w"><small>&nbsp;</small><span class="blank"></span></span>';
  if (!e.s.tk) { // words keep their commas and full stops; the blank keeps the punctuation that followed the hidden word
    return e.s.t.split(/\s+/).map((w, i) => {
      if (i !== e.idx) return `<span class="w"><small>&nbsp;</small>${esc(w)}</span>`;
      const tail = (w.match(/[.,!?]+$/) || [''])[0];
      return blank + (tail ? `<span class="w tail"><small>&nbsp;</small>${tail}</span>` : '');
    }).join('');
  }
  let hanzi = -1;
  return e.s.tk.map(([h, p]) => {
    if (!WORDLIKE.test(h)) return `<span class="w"><small>&nbsp;</small>${esc(h)}</span>`;
    hanzi++;
    return hanzi === e.idx ? blank : `<span class="w"><small>${esc(p)}</small>${esc(h)}</span>`;
  }).join('');
}

function exerciseBody(e) {
  const C1 = C();
  if (e.type === 'write') return writeBody(e);
  if (e.type === 'mc') return `<span class="eyebrow">${T('ex.meaning')}</span><h2>${T('ex.meaningQ')}</h2>${wordPrompt(e.word)}
    <div class="options">${e.opts.map((o, k) => optionHtml(o, o, k)).join('')}</div>`;
  if (e.type === 'mcrev') return `<span class="eyebrow">${T('ex.translate')}</span><h2>${T('ex.say', { w: esc(e.word[1]) })}</h2>
    <div class="options">${e.opts.map((o, k) => optionHtml(o[0], o[0], k, isCjk() ? o[2] : '')).join('')}</div>`;
  if (e.type === 'match') {
    if (!e.left) { e.left = shuffle(e.pairs); e.right = shuffle(e.pairs); }
    const m = L.matched, s = L.sel || {};
    const side = (list, sd, label) => list.map(w => `<button class="pair ${m.includes(w[0]) ? 'matched' : ''} ${s.wrong === sd + w[0] ? 'wrong' : ''}" data-act="pair" data-side="${sd}" data-k="${esc(w[0])}" aria-pressed="${s[sd] === w[0]}">${label(w)}</button>`).join('');
    return `<span class="eyebrow">${T('ex.pair')}</span><h2>${T('ex.pairQ')}</h2><div class="pairs">
      <div class="col">${side(e.left, 'L', w => (isCjk() ? `<small>${esc(w[2])}</small>` : '') + esc(w[0]))}</div>
      <div class="col">${side(e.right, 'R', w => esc(w[1]))}</div></div>`;
  }
  if (e.type === 'cloze') return `<span class="eyebrow">${T('ex.cloze')}</span><h2>${T('ex.clozeQ')}</h2>
    <div class="card prompt text"><div class="cloze">${clozeLine(e)}</div></div><p class="hint">${esc(e.s.id)}</p>
    <div class="options">${e.opts.map((o, k) => optionHtml(o.t, o.t, k, isCjk() ? o.p : '')).join('')}</div>`;
  if (e.type === 'build' || e.type === 'listen') {
    const head = e.type === 'build'
      ? `<span class="eyebrow">${T('ex.build')}</span><h2>${T('ex.translateTo', { lang: esc(cspeak(S.course)) })}</h2><div class="card prompt text">${esc(e.s.id)}</div>`
      : `<span class="eyebrow">${T('ex.listen')}</span><h2>${T('ex.listenQ')}</h2><div class="listen-row"><button class="spk big" data-act="say" data-t="${esc(sentText(e.s))}" aria-label="${esc(T('aria.play'))}">${I.spk}</button><button class="slow" data-act="say-slow" data-t="${esc(sentText(e.s))}" aria-label="${esc(T('aria.playSlow'))}">${T('ex.slow')}</button></div>`;
    return `${head}<div class="answer-line">${L.picked.map(i => tileHtml(e.bank[i], '', 'unpick', i)).join('')}</div>
      <div class="bank">${e.bank.map(t => tileHtml(t, L.picked.includes(t.i) ? 'used' : '', 'pick', t.i)).join('')}</div>`;
  }
  return speakBody(e, C1);
}
/* The writing exercise: while answering, an empty box that writing.js fills in; afterwards the word, read-only */
function writeBody(e) {
  const w = e.word, head = `<span class="eyebrow">${T('ex.write')}</span><h2>${T('ex.writeQ')}</h2>
    <div class="card prompt text"><div>${isCjk() && w[2] ? `<div class="py">${esc(w[2])}</div>` : ''}<div>${esc(w[1])}</div></div><button class="spk" data-act="say" data-t="${esc(w[0])}" aria-label="${esc(T('aria.listenPlain'))}">${I.spk}</button></div>`;
  if (L.state !== 'answer') return `${head}<div class="card prompt"><div class="big">${esc(w[0])}</div></div>`;
  return `${head}<div class="writer" id="writer" data-text="${esc(w[0])}"></div><button class="skip-link" data-act="skip-write">${T('write.skip')}</button>`;
}
function speakBody(e, C1) {
  const r = L.result;
  const target = e.type === 'speak'
    ? `<span class="eyebrow">${T('ex.speak')}</span><h2>${T('ex.speakQ')}</h2><div class="card prompt text"><div>${r ? coloredSentence(e.s, r) : sentenceView(e.s)}</div><button class="spk" data-act="say" data-t="${esc(sentText(e.s))}" aria-label="${esc(T('aria.example'))}">${I.spk}</button></div>`
    : `<span class="eyebrow">${T('ex.speak')}</span><h2>${T('ex.speakIn', { lang: esc(cspeak(S.course)) })}</h2><div class="card prompt text">${esc(e.s.id)}</div>`;
  const status = L.micState ? T('mic.' + L.micState) : '';
  return `${target}<div class="mic-area">
    <button class="mic ${L.micState === 'listening' ? 'listening' : ''}" data-act="mic">${I.mic}${T(L.micState === 'listening' ? 'mic.btnListening' : r ? 'mic.btnAgain' : 'mic.btnPress')}</button>
    ${status ? `<p class="note">${status}</p>` : ''}
    ${r ? `<div class="heard">${T('mic.heard')} <b>${esc(r.heard)}</b></div>` : ''}
    <button class="skip-link" data-act="skip-speak">${T('mic.skip')}</button></div>`;
}
function viewLesson() {
  const e = cur(), p = pct(L.answered, L.answered + L.queue.length - L.i);
  return `<div class="lesson-top"><button class="icon-btn" data-act="quit" aria-label="${esc(T('aria.exit'))}">${I.x}</button>
      <div class="bar"><i style="width:${p}%"></i></div><span class="lives">${I.heart}${L.practice ? '∞' : S.hearts}</span></div>
    <div class="ex">${exerciseBody(e)}</div>${checkbar(e)}`;
}
function canCheck(e) {
  if (e.type === 'mc' || e.type === 'mcrev' || e.type === 'cloze') return !!L.sel;
  if (e.type === 'build' || e.type === 'listen') return L.picked.length > 0;
  if (e.type === 'speak' || e.type === 'speaktr') return !!L.result;
  if (e.type === 'write') return !!L.writeDone;
  return false;
}
function checkbar(e) {
  if (L.state === 'answer') {
    if (e.type === 'match') return '';
    return `<div class="checkbar"><button class="btn" data-act="check" ${canCheck(e) ? '' : 'disabled'}>${T('fb.check')}</button></div>`;
  }
  const ok = L.state === 'right', fb = L.feedback || {}, isSpeak = e.type === 'speak' || e.type === 'speaktr';
  return `<div class="checkbar ${ok ? 'ok' : 'bad'}" role="status">
    <div class="fb"><span class="badge">${ok ? I.check : I.x}</span>
      <div><h3>${ok ? (fb.title || T('praise.' + Math.floor(Math.random() * 4))) : (fb.title || T('fb.right'))}</h3>${fb.html ? `<p>${fb.html}</p>` : ''}</div></div>
    ${!ok && isSpeak ? `<div class="row2"><button class="btn plain" data-act="retry-speak">${T('fb.retry')}</button><button class="btn bad" data-act="next">${T('fb.next')}</button></div>`
      : `<button class="btn ${ok ? 'ok' : 'bad'}" data-act="next">${T('fb.next')}</button>`}
  </div>`;
}
function viewResult() {
  const secs = Math.round((Date.now() - L.start) / 1000);
  return `<div class="result"><div class="big-check">${I.check}</div>
    <h1>${T(L.mistakes === 0 ? 'res.perfect' : 'res.done')}</h1>
    <p class="note">${esc(L.lesson.title)}${L.gotHeart ? T('res.heart') : ''}</p>
    <div class="card tiles">
      <div><b>+${L.xp}</b><small>XP</small></div><div><b>${L.acc}%</b><small>${T('res.acc')}</small></div>
      <div><b>${Math.floor(secs / 60)}:${pad(secs % 60)}</b><small>${T('res.time')}</small></div><div><b>${streakNow()}</b><small>${T('stat.streak')}</small></div></div>
    ${L.missed.length ? `<div class="review"><h2 class="section-title">${T('res.review')}</h2><div class="card vocab">${L.missed.map(wordRow).join('')}</div></div>` : ''}</div>
    <div class="checkbar"><button class="btn" data-act="done">${T('fb.next')}</button></div>`;
}
