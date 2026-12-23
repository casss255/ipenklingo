/* Handwriting practice for Mandarin and Japanese: write the characters with a finger, stroke by stroke.
   - Characters with stroke data use Hanzi Writer (vendor/hanzi-writer.min.js): the order and direction of every stroke is checked and a hint appears after mistakes.
   - Kana, and any character without stroke data, use a tracing pad: follow the faint character, then the drawing is compared with it.
   Stroke data is fetched when a character is first practised and then kept by the service worker, so it also works offline afterwards. */
const canWrite = () => typeof HanziWriter !== 'undefined';
const KANA = /[぀-ゟ゠-ヿ]/;
const strokeUrl = ch => isJa()
  ? `https://cdn.jsdelivr.net/gh/chanind/hanzi-writer-data-jp@master/data/${encodeURIComponent(ch)}.json`
  : `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/${encodeURIComponent(ch)}.json`;
const loadStrokes = (ch, ok, err) => fetch(strokeUrl(ch)).then(r => (r.ok ? r.json() : Promise.reject(new Error('no data')))).then(ok, err);

/* ---------- Tracing pad (kana and characters without stroke data) ---------- */
const PAD = 280;
function drawGlyph(ctx, ch, size, color, lineWidth) {
  ctx.font = `${Math.round(size * 0.82)}px "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Noto Sans CJK JP", "PingFang SC", "Microsoft YaHei", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  if (lineWidth) { ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.lineJoin = 'round'; ctx.strokeText(ch, size / 2, size / 2 + size * 0.04); }
  ctx.fillText(ch, size / 2, size / 2 + size * 0.04);
}
const maskOf = (draw, n) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); draw(g, n); return g.getImageData(0, 0, n, n).data; };
/* How much of the character was covered by the drawing, and how much ink fell far outside it (0 to 1) */
function compareTrace(ch, userCanvas) {
  const n = 96;
  const glyph = maskOf((g, s) => drawGlyph(g, ch, s, '#000', 0), n);
  const near = maskOf((g, s) => drawGlyph(g, ch, s, '#000', 9), n);
  const ink = maskOf((g, s) => { g.drawImage(userCanvas, 0, 0, PAD, PAD, 0, 0, s, s); }, n);
  let glyphPx = 0, covered = 0, inkPx = 0, outside = 0;
  for (let i = 3; i < glyph.length; i += 4) {
    const onGlyph = glyph[i] > 60, hasInk = ink[i] > 60;
    if (onGlyph) { glyphPx++; if (hasInk) covered++; }
    if (hasInk) { inkPx++; if (near[i] <= 60) outside++; }
  }
  return { coverage: glyphPx ? covered / glyphPx : 0, overshoot: inkPx ? outside / inkPx : 1 };
}
function tracePad(host, ch, { onDone, hint }) {
  host.innerHTML = `<div class="trace"><canvas class="trace-bg" width="${PAD}" height="${PAD}"></canvas><canvas class="trace-ink" width="${PAD}" height="${PAD}"></canvas></div>
    <p class="writer-hint">${esc(hint || T('write.trace'))}</p>
    <div class="writer-btns"><button type="button" class="btn plain small" data-w-clear>${T('write.clear')}</button><button type="button" class="btn small" data-w-check>${T('write.check')}</button></div>`;
  const bg = host.querySelector('.trace-bg'), ink = host.querySelector('.trace-ink'), g = ink.getContext('2d');
  drawGlyph(bg.getContext('2d'), ch, PAD, 'rgba(120,130,150,.28)', 0);
  g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#2a4bd7';
  let drawing = false, last = null, strokes = 0;
  const at = e => { const r = ink.getBoundingClientRect(); return [(e.clientX - r.left) * PAD / r.width, (e.clientY - r.top) * PAD / r.height]; };
  ink.addEventListener('pointerdown', e => { drawing = true; last = at(e); strokes++; try { ink.setPointerCapture(e.pointerId); } catch (err) {} g.beginPath(); g.moveTo(...last); g.lineTo(last[0] + .1, last[1]); g.stroke(); e.preventDefault(); });
  ink.addEventListener('pointermove', e => { if (!drawing) return; const p = at(e); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p; e.preventDefault(); });
  const end = () => { drawing = false; };
  ink.addEventListener('pointerup', end); ink.addEventListener('pointercancel', end);
  host.querySelector('[data-w-clear]').addEventListener('click', () => { g.clearRect(0, 0, PAD, PAD); strokes = 0; });
  host.querySelector('[data-w-check]').addEventListener('click', () => {
    if (!strokes) return;
    const r = compareTrace(ch, ink), good = r.coverage >= 0.5 && r.overshoot <= 0.5;
    if (good) { host.querySelector('.writer-hint').textContent = T('write.good'); onDone(0); return; }
    g.clearRect(0, 0, PAD, PAD); strokes = 0; host.querySelector('.writer-hint').textContent = T('write.again');
  });
  return { animate() {}, restart() { g.clearRect(0, 0, PAD, PAD); strokes = 0; }, destroy() {} };
}

/* ---------- Stroke-by-stroke pad (Hanzi Writer) ---------- */
function strokePad(host, ch, { onDone, onNoData }) {
  host.innerHTML = '<div class="stroke-pad"></div><p class="writer-hint"></p><div class="writer-btns"><button type="button" class="btn plain small" data-w-animate></button><button type="button" class="btn plain small" data-w-restart></button></div>';
  const box = host.querySelector('.stroke-pad'), hint = host.querySelector('.writer-hint');
  host.querySelector('[data-w-animate]').textContent = T('write.animate'); host.querySelector('[data-w-restart]').textContent = T('write.restart');
  hint.textContent = T('write.draw');
  let failed = false;
  const writer = HanziWriter.create(box, ch, {
    width: PAD, height: PAD, padding: 14, showCharacter: false, showOutline: true, outlineColor: '#d6dae3', strokeColor: '#1b2230', drawingColor: '#2a4bd7',
    drawingWidth: 14, strokeAnimationSpeed: 1.3, delayBetweenStrokes: 180, showHintAfterMisses: 2, highlightOnComplete: true, leniency: 1.3, charDataLoader: loadStrokes,
    onLoadCharDataError: () => { failed = true; onNoData(); },
  });
  const quiz = () => { if (failed) return; writer.cancelQuiz(); writer.quiz({ onComplete: d => { hint.textContent = T('write.good'); onDone(d.totalMistakes); } }); };
  quiz();
  host.querySelector('[data-w-animate]').addEventListener('click', () => { if (failed) return; writer.cancelQuiz(); writer.animateCharacter({ onComplete: quiz }); });
  host.querySelector('[data-w-restart]').addEventListener('click', quiz);
  return { animate() { writer.animateCharacter({ onComplete: quiz }); }, restart: quiz, destroy() { try { writer.cancelQuiz(); } catch (e) {} } };
}

/* ---------- Writing a whole word: one character after the other ---------- */
/* host: an empty element. onFinish(totalMistakes) fires after the last character. Returns { destroy }. */
function writerPanel(host, text, { onFinish, onProgress }) {
  const chars = cjkOf(text); let i = 0, mistakes = 0, pad = null, dead = false;
  const next = m => {
    if (dead) return;
    mistakes += m;
    if (i + 1 >= chars.length) { onFinish(mistakes); return; }
    i++; show();
  };
  function show() {
    const ch = chars[i];
    host.innerHTML = `<div class="writer-top"><span class="writer-char">${esc(ch)}</span><span class="writer-count">${T('write.progress', { a: i + 1, b: chars.length })}</span></div><div class="writer-pad"></div>`;
    if (onProgress) onProgress(i, chars.length);
    const slot = host.querySelector('.writer-pad'), done = m => setTimeout(() => next(m), 450);
    if (pad) pad.destroy();
    pad = (!KANA.test(ch) && canWrite())
      ? strokePad(slot, ch, { onDone: done, onNoData: () => { pad = tracePad(slot, ch, { onDone: done, hint: T('write.noData') }); } })
      : tracePad(slot, ch, { onDone: done });
  }
  if (chars.length) show(); else onFinish(0);
  return { destroy() { dead = true; if (pad) pad.destroy(); } };
}
