// Bağımsız Sahne — arayüz
{
const $ = id => document.getElementById(id);
const LS = 'bagimsizSahne.v1', LSRUN = 'bagimsizSahne.run';
const NAMES = ['Islak Amfi', 'Bodrum Katı', 'Son Vapur', 'Rutubet', 'Kırık Tel', 'Yarım Bilet', 'Gece Kuşağı', 'Kaset Kurdu'];
let st = null, busy = false, back = 'start';

function load(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
let meta = load(LS, { best: null, endings: {}, hatira: [], runs: 0 });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- çizimler ----------
const ART = {
  anahtar: '<circle class="fillr" cx="30" cy="50" r="14"/><circle class="ink" cx="30" cy="50" r="5"/><path class="ink" d="M44 50H86M72 50v12M82 50v9"/>',
  sise: '<path class="ink" d="M43 12h14v20q11 8 11 20v36q0 6-6 6H38q-6 0-6-6V52q0-12 11-20z"/><rect class="fillr" x="32" y="56" width="36" height="18"/>',
  davul: '<ellipse class="fillr" cx="50" cy="42" rx="30" ry="10"/><path class="ink" d="M20 42v30q30 16 60 0V42M20 50l12 20 12-22 12 22 12-22 12 20M28 10l18 26M72 10L54 36"/>',
  gitar: '<path class="fillr" d="M50 40c-10 0-15 6-13 14 2 6-7 8-7 18 0 10 9 18 20 18s20-8 20-18c0-10-9-12-7-18 2-8-3-14-13-14z"/><path class="ink" d="M46 8h8v40h-8z"/><circle class="ink" cx="50" cy="66" r="6"/><path class="ink" d="M42 80h16"/>',
  telefon: '<path class="ink" d="M24 80l6-28h40l6 28z"/><circle class="fillr" cx="50" cy="66" r="10"/><path class="ink" d="M18 40q32-24 64 0l-8 8-10-6V38H36v4l-10 6z"/>',
  plak: '<circle class="solid" cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="28" fill="none" stroke="#efe8da" stroke-width="1.2" opacity=".5"/><circle cx="50" cy="50" r="21" fill="none" stroke="#efe8da" stroke-width="1.2" opacity=".5"/><circle cx="50" cy="50" r="13" fill="#d7261e"/><circle cx="50" cy="50" r="3" fill="#efe8da"/>',
  bilet: '<path class="ink" d="M14 30h72v12a8 8 0 0 0 0 16v12H14V58a8 8 0 0 0 0-16z"/><path class="ink" d="M62 32v36" stroke-dasharray="4 6"/><rect class="fillr" x="24" y="42" width="28" height="16"/>',
  cay: '<path class="ink" d="M36 28q-4 20 6 30q-10 12-4 28h24q6-16-4-28q10-10 6-30z"/><path class="fillr" d="M40 62q-6 10-2 24h24q4-14-2-24z"/><path class="ink" d="M24 90h52M44 20q-4-6 0-12M56 20q-4-6 0-12"/>',
  supurge: '<path class="ink" d="M28 8l28 52"/><path class="fillr" d="M48 56l20 4 10 30H38z"/><path class="ink" d="M48 90l2-14M58 90v-14M68 90l-2-14"/>',
  radyo: '<rect class="ink" x="14" y="38" width="72" height="44" rx="6"/><circle class="ink" cx="36" cy="60" r="12"/><path class="ink" d="M30 54l12 12M42 54L30 66M70 38l12-26"/><rect class="fillr" x="56" y="52" width="22" height="9"/><path class="ink" d="M56 70h22"/>',
  kalem: '<rect class="ink" x="20" y="14" width="48" height="70"/><path class="ink" d="M28 28h32M28 38h32M28 48h20M28 58h28"/><path class="fillr" d="M60 86l6-22 20-30 8 6-20 30z"/>',
  zarf: '<rect class="ink" x="14" y="28" width="72" height="48"/><path class="ink" d="M14 28l36 28 36-28"/><rect class="fillr" x="66" y="34" width="12" height="12"/>',
  bina: '<path class="fillr" d="M14 40L50 18l36 22z"/><path class="ink" d="M14 40h72M22 40v36M38 40v36M62 40v36M78 40v36M12 80h76M50 18V6h12v6H50"/>',
  ekran: '<rect class="ink" x="30" y="10" width="40" height="80" rx="8"/><path class="fillr" d="M44 38l18 12-18 12z"/><path class="ink" d="M40 76h20"/>',
  megafon: '<path class="fillr" d="M22 42l40-18v52L22 58z"/><path class="ink" d="M22 42v16M30 58l6 20h10l-4-16M72 38q8 12 0 24M80 30q14 20 0 40"/>',
  mikrofon: '<rect class="fillr" x="38" y="10" width="24" height="42" rx="12"/><path class="ink" d="M40 24h20M40 34h20M28 44q0 22 22 22t22-22M50 66v18M34 88h32"/>',
  minibus: '<rect class="ink" x="10" y="32" width="80" height="38" rx="8"/><path class="fillr" d="M10 56h80v8H10z"/><path class="ink" d="M20 40h16v10H20zM42 40h16v10H42zM64 40h18v10H64z"/><circle class="solid" cx="28" cy="74" r="7"/><circle class="solid" cx="72" cy="74" r="7"/>',
  kaset: '<rect class="ink" x="12" y="26" width="76" height="50" rx="5"/><rect class="fillr" x="20" y="32" width="60" height="16"/><circle class="ink" cx="36" cy="60" r="7"/><circle class="ink" cx="64" cy="60" r="7"/><path class="ink" d="M43 60h14M28 76l6-8h32l6 8"/>',
  mum: '<rect class="ink" x="40" y="44" width="20" height="42" rx="2"/><path class="fillr" d="M50 12q12 14 8 22a8 8 0 0 1-16 0q-4-8 8-22z"/><path class="ink" d="M50 36v8M30 88h40"/>'
};
const GICON = {
  k: '<path fill-rule="evenodd" d="M3 10h34v20H3zM20 14a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/><path d="M5 32h30v3H5z"/>',
  g: '<circle cx="10" cy="13" r="5"/><circle cx="30" cy="13" r="5"/><circle cx="20" cy="11" r="6"/><path d="M2 34q0-12 8-14t10 0 10 0 8 14z"/>',
  s: '<rect x="14" y="2" width="12" height="20" rx="6"/><path d="M8 17q0 11 12 11t12-11h-3q0 8-9 8t-9-8zM18.5 28h3v6h-3zM12 35h16v3H12z"/>',
  d: '<path d="M7 3h3v35H7zM10 5q8-3 14 0t13 0v17q-7 3-13 0t-14 0z"/>'
};

function gaugesHtml() {
  return STATS.map(s => `<div class="g" id="g_${s.k}"><div class="dot"><i id="dot_${s.k}"></i></div>
    <svg viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="cp_${s.k}"><rect id="cr_${s.k}" x="0" y="20" width="40" height="20"/></clipPath></defs>
    <g class="base">${GICON[s.k]}</g><g class="fill" clip-path="url(#cp_${s.k})">${GICON[s.k]}</g></svg>
    <small>${s.n}</small></div>`).join('');
}

// ---------- ekranlar ----------
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  $(id).scrollTop = 0;
}

function renderStart() {
  $('bandName').placeholder = NAMES[Math.floor(Math.random() * NAMES.length)];
  const run = load(LSRUN, null);
  $('btnResume').hidden = !(run && !run.over && run.card);
  const b = meta.best;
  const got = Object.keys(meta.endings).length;
  $('bestLine').textContent = b ? `En uzun soluk: ${b.name}, ${Math.floor(b.t / 2)} yıl. ${got} / 9 son, ${meta.hatira.length} / ${HATIRA.length} hatıra.` : '';
}

function startRun(name) {
  st = newRun(name || $('bandName').placeholder);
  meta.runs++; save(LS, meta);
  $('gauges').innerHTML = gaugesHtml();
  show('game');
  next(true);
}

function resume() {
  st = load(LSRUN, null);
  $('gauges').innerHTML = gaugesHtml();
  show('game');
  drawGauges(null);
  drawCard();
}

function next(first) {
  st.card = pickCard(st, Math.random);
  save(LSRUN, st);
  drawGauges(null);
  drawCard(first);
}

function whenText(t) { return seasonOf(t) + ' ' + Math.floor(yearOf(t)); }

function drawGauges(prev) {
  for (const s of STATS) {
    const v = st.v[s.k];
    const r = $('cr_' + s.k);
    r.setAttribute('y', 40 - v * 0.4); r.setAttribute('height', v * 0.4);
    const g = $('g_' + s.k);
    g.classList.toggle('lo', v < 20); g.classList.toggle('hi', v > 80);
    g.setAttribute('aria-label', `${s.n}: ${v} / 100`);
    if (prev && prev[s.k] !== v) {
      const cls = v > prev[s.k] ? 'up' : 'down';
      g.classList.remove('up', 'down'); void g.offsetWidth; g.classList.add(cls);
      setTimeout(() => g.classList.remove(cls), 600);
    }
  }
  $('when').textContent = whenText(st.t);
  $('bn').textContent = st.name;
  $('prog').style.width = (st.t / TURNS * 100) + '%';
}

function preview(side) {
  const fx = side ? sideOf(st.card, side).fx : {};
  const sc = st.card.kind === 'h' ? 1 : scaleOf(st.t);
  for (const s of STATS) {
    const d = Math.abs(Math.round((fx[s.k] || 0) * sc));
    $('dot_' + s.k).className = !side || !d ? '' : d >= 10 ? 'b' : 's';
  }
}

function drawCard(first) {
  const v = cardView(st.card);
  $('cardText').innerHTML = (v.title ? `<span><b>${esc(v.title)}</b>${esc(v.text)}</span>` : `<span>${esc(v.text)}</span>`);
  $('art').innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[v.who.i] || ART.kaset}</svg>`;
  $('who').innerHTML = `<div class="anton">${esc(v.who.n)}</div><small>${esc(v.who.r)}</small>`;
  $('chL').textContent = '← ' + v.l.label;
  $('chR').textContent = v.r.label + ' →';
  const c = $('card');
  c.className = 'card' + (v.hatira ? ' h' : '');
  c.style.transform = ''; c.style.opacity = '';
  void c.offsetWidth; c.classList.add('enter');
  $('lab').style.opacity = 0;
  $('hint').style.display = st.t < 2 ? '' : 'none';
  preview(null);
  busy = false;
}

// ---------- kaydırma ----------
let sx = 0, dx = 0, drag = false, pid = null, sideShown = null;
const card = $('card');
function setLabel(side) {
  if (side === sideShown) return;
  sideShown = side;
  const lab = $('lab');
  if (!side) { lab.style.opacity = 0; preview(null); return; }
  lab.textContent = sideOf(st.card, side).label;
  lab.className = 'lab ' + side;
  lab.style.opacity = 1;
  preview(side);
}
card.addEventListener('pointerdown', e => {
  if (busy) return;
  drag = true; pid = e.pointerId; sx = e.clientX; dx = 0;
  try { card.setPointerCapture(pid); } catch (err) {}
  card.classList.remove('back', 'enter');
});
card.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== pid) return;
  dx = e.clientX - sx;
  card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`;
  setLabel(Math.abs(dx) > 18 ? (dx < 0 ? 'l' : 'r') : null);
});
function endDrag(e) {
  if (!drag || e.pointerId !== pid) return;
  drag = false;
  const w = card.offsetWidth;
  if (Math.abs(dx) > Math.min(90, w * 0.3)) commit(dx < 0 ? 'l' : 'r');
  else {
    card.classList.add('back'); card.style.transform = '';
    setLabel(null);
  }
}
card.addEventListener('pointerup', endDrag);
card.addEventListener('pointercancel', endDrag);

function commit(side) {
  if (busy || !st || st.over) return;
  busy = true;
  setLabel(side);
  const c = $('card');
  c.classList.remove('back', 'enter'); c.classList.add('fly');
  const dir = side === 'l' ? -1 : 1;
  c.style.transform = `translateX(${dir * 150}%) rotate(${dir * 28}deg)`;
  c.style.opacity = 0;
  const prev = Object.assign({}, st.v);
  const wasH = st.card.kind === 'h' ? st.card.id : null;
  choose(st, side);
  if (wasH && meta.hatira.indexOf(wasH) < 0) { meta.hatira.push(wasH); save(LS, meta); }
  setTimeout(() => {
    c.classList.remove('fly'); sideShown = null;
    drawGauges(prev);
    if (st.over) finish(); else next();
  }, 330);
}
$('chL').onclick = () => commit('l');
$('chR').onclick = () => commit('r');
['chL', 'chR'].forEach(id => {
  const side = id === 'chL' ? 'l' : 'r';
  $(id).addEventListener('pointerenter', () => { if (!busy && !drag) preview(side); });
  $(id).addEventListener('pointerleave', () => { if (!busy && !drag) preview(null); });
  $(id).addEventListener('focus', () => { if (!busy) preview(side); });
  $(id).addEventListener('blur', () => { if (!busy) preview(null); });
});
addEventListener('keydown', e => {
  if (!$('game').classList.contains('on')) return;
  if (e.key === 'ArrowLeft') commit('l');
  if (e.key === 'ArrowRight') commit('r');
});

// ---------- son ----------
function finish() {
  const e = ENDINGS[st.over];
  meta.endings[st.over] = (meta.endings[st.over] || 0) + 1;
  if (!meta.best || st.t > meta.best.t) meta.best = { t: st.t, name: st.name };
  save(LS, meta);
  save(LSRUN, st);
  const yrs = Math.floor(st.t / 2);
  $('endKicker').textContent = `${st.name} · Kış 1991 – ${whenText(Math.max(0, st.t - 1))} · ${yrs} yıl`;
  $('endTitle').textContent = e.t;
  $('endText').textContent = e.x;
  const seen = st.seenH.length;
  $('endMemo').textContent = st.over === 'win'
    ? 'Peyk de otuz yılı aşkın bir süre bağımsız kaldı. Hatıra defterin tamamlandı; hepsini okuyabilirsin.'
    : `Bu yolculukta ${seen} hatıra kartıyla karşılaştın. Peyk otuz yılı aşkın bir süre ayakta kaldı; her yeni denemede defterine yeni sayfalar eklenir.`;
  $('reflect').value = st.reflect || '';
  $('shareOut').hidden = true;
  show('end');
}

function wrapLines(ctx, text, maxW) {
  const words = text.split(/\s+/); const lines = []; let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

async function makeShare() {
  st.reflect = $('reflect').value.trim(); save(LSRUN, st);
  try { await document.fonts.ready; await document.fonts.load('80px Anton'); await document.fonts.load('40px "Zilla Slab"'); } catch (e) {}
  const W = 1080, H = 1350, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const A = 'Anton, Impact, sans-serif', Z = '"Zilla Slab", Georgia, serif';
  x.fillStyle = '#0d0b0a'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#d7261e'; x.fillRect(0, 0, W, 150);
  x.fillStyle = '#efe8da'; x.font = `84px ${A}`; x.textBaseline = 'middle';
  x.fillText('BAĞIMSIZ SAHNE', 70, 78);
  // plak
  x.save(); x.translate(W - 150, 330);
  x.fillStyle = '#efe8da'; x.beginPath(); x.arc(0, 0, 110, 0, 7); x.fill();
  x.strokeStyle = '#161210'; x.lineWidth = 3; [80, 62].forEach(r => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); });
  x.fillStyle = '#d7261e'; x.beginPath(); x.arc(0, 0, 38, 0, 7); x.fill();
  x.fillStyle = '#161210'; x.beginPath(); x.arc(0, 0, 8, 0, 7); x.fill(); x.restore();
  x.textBaseline = 'alphabetic';
  let y = 300;
  x.fillStyle = '#f1ebdf'; x.font = `118px ${A}`;
  for (const l of wrapLines(x, st.name.toUpperCase(), 720).slice(0, 2)) { x.fillText(l, 70, y); y += 124; }
  x.fillStyle = '#ff4a3d'; x.font = `600 44px ${Z}`;
  x.fillText(`Kış 1991 – ${whenText(Math.max(0, st.t - 1))} · ${Math.floor(st.t / 2)} yıl`, 70, y); y += 110;
  const e = ENDINGS[st.over];
  x.fillStyle = '#f1ebdf'; x.font = `86px ${A}`; x.fillText(e.t, 70, y); y += 62;
  x.fillStyle = '#9c9187'; x.font = `36px ${Z}`;
  for (const l of wrapLines(x, e.x, 940).slice(0, 3)) { x.fillText(l, 70, y); y += 48; }
  y += 40;
  // göstergeler
  STATS.forEach((s, i) => {
    const bx = 70 + i * 240, v = st.v[s.k];
    x.fillStyle = '#9c9187'; x.font = `600 32px ${Z}`; x.fillText(s.n, bx, y);
    x.fillStyle = '#4a413b'; x.fillRect(bx, y + 18, 200, 16);
    x.fillStyle = v < 20 || v > 80 ? '#ff4a3d' : '#f1ebdf'; x.fillRect(bx, y + 18, 2 * v, 16);
  });
  y += 110;
  if (st.reflect) {
    x.fillStyle = '#ff4a3d'; x.font = `italic 46px ${Z}`;
    for (const l of wrapLines(x, '“' + st.reflect + '”', 940).slice(0, 3)) { x.fillText(l, 70, y); y += 60; }
  }
  x.fillStyle = '#4a413b'; x.fillRect(70, H - 150, W - 140, 3);
  x.fillStyle = '#f1ebdf'; x.font = `38px ${Z}`; x.fillText('Peyk\'e ve İrfan Alış\'ın anısına', 70, H - 90);
  x.fillStyle = '#9c9187'; x.font = `30px ${Z}`; x.fillText('Norajans26A · Nora Kitap Evi', 70, H - 45);
  $('shareImg').src = cv.toDataURL('image/png');
  $('shareOut').hidden = false;
  $('shareImg').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function shareText() {
  const e = ENDINGS[st.over];
  return `Bağımsız Sahne: "${st.name}" ${Math.floor(st.t / 2)} yıl dayandı. Son: ${e.t}.` + (st.reflect ? ` "${st.reflect}"` : '') + ' Peyk\'e ve İrfan Alış\'ın anısına. Norajans26A';
}

// ---------- defter, sonlar ----------
function renderDefter() {
  $('entries').innerHTML = HATIRA.map(h => {
    const got = meta.hatira.indexOf(h.id) >= 0;
    const yr = Math.floor(h.at);
    return got
      ? `<div class="entry"><h3>${esc(h.title)}</h3><p>${esc(h.x)}</p><p class="small">${esc(h.note)} Kaynak: ${esc(h.src)}.</p></div>`
      : `<div class="entry lock"><h3>Kilitli sayfa</h3><p class="small">Grubun ${yr} yılına kadar dayanırsa açılır.</p></div>`;
  }).join('');
  show('defter');
}
function renderSonlar() {
  const keys = Object.keys(ENDINGS);
  $('sonlarCount').textContent = `${keys.filter(k => meta.endings[k]).length} / ${keys.length} son bulundu.`;
  $('ends').innerHTML = keys.map(k => meta.endings[k]
    ? `<div class="end got"><div class="anton">${esc(ENDINGS[k].t)}</div><p>${meta.endings[k]} kez</p></div>`
    : `<div class="end"><div class="anton" style="color:var(--mute)">?</div><p>Henüz yok</p></div>`).join('');
  show('sonlar');
}

// ---------- düğmeler ----------
$('btnStart').onclick = () => startRun($('bandName').value.trim());
$('bandName').addEventListener('keydown', e => { if (e.key === 'Enter') startRun($('bandName').value.trim()); });
$('btnResume').onclick = resume;
$('btnDefter').onclick = () => { back = 'start'; renderDefter(); };
$('btnSonlar').onclick = () => { back = 'start'; renderSonlar(); };
$('btnEndDefter').onclick = () => { back = 'end'; renderDefter(); };
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { if (back === 'start') renderStart(); show(back); });
$('btnQuit').onclick = () => { save(LSRUN, st); renderStart(); show('start'); };
$('btnAgain').onclick = () => { try { localStorage.removeItem(LSRUN); } catch (e) {} renderStart(); show('start'); };
$('btnShare').onclick = makeShare;
$('btnCopy').onclick = async () => {
  try { await navigator.clipboard.writeText(shareText()); $('btnCopy').textContent = 'Kopyalandı'; }
  catch (e) { $('btnCopy').textContent = 'Kopyalanamadı'; }
  setTimeout(() => $('btnCopy').textContent = 'Metni kopyala', 1800);
};
$('reflect').addEventListener('input', () => { if (st) { st.reflect = $('reflect').value; save(LSRUN, st); } });

// Sayfa yenilenirse oyun kaldığı yerden sürer
window.claude?.hot?.snapshot?.(() => ({ st: st, scr: document.querySelector('.screen.on')?.id }));
function boot(d) {
  renderStart();
  if (d && d.st && d.scr === 'game' && !d.st.over) { save(LSRUN, d.st); resume(); }
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
window.__bs = { get st() { return st; }, commit, startRun };
}
