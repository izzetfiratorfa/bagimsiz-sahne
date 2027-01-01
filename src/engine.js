// Bağımsız Sahne — oyun mantığı (arayüzden bağımsız, testte de kullanılır)
const TURNS = 70; // Kış 1991'den Yaz 2025'e, yarım yıl bir kart
// Zamanın kendi etkisi: insanlar gündüz çalışır (kasa biraz dolar), dinleyici unutur, duruş aşınır.
const DRIFT = { k: 1, g: 0, s: -1, d: -1 };
// Yıllar geçtikçe kararlar ağırlaşır: 1991'de 1 kat, 2025'te yaklaşık 2,1 kat.
function scaleOf(t) { return 1 + t / 60; }

function yearOf(t) { return 1991 + t / 2; }
function seasonOf(t) { return t % 2 ? 'Yaz' : 'Kış'; }

function eraOk(e, y) {
  if (e === 'a') return true;
  if (Array.isArray(e)) return y >= e[0] && y < e[1] + 1;
  const start = { '90': 1991, '00': 2000, '10': 2010, '20': 2020 }[e];
  return y >= start && y < start + 10;
}

function newRun(name) {
  return { name: name, t: 0, v: { k: 50, g: 50, s: 50, d: 50 }, used: [], flags: [], seenH: [], queue: [], card: null, over: null };
}

function byId(id) { return CARDS.find(c => c.id === id); }

function pickCard(st, rnd) {
  const y = yearOf(st.t);
  const h = HATIRA.find(h => h.at <= y && st.seenH.indexOf(h.id) < 0);
  const sw = rnd() < 0.5;
  if (h) return { kind: 'h', id: h.id, sw: false };
  const qi = st.queue.findIndex(q => q.due <= st.t);
  if (qi >= 0) { const q = st.queue.splice(qi, 1)[0]; return { kind: 'c', id: q.id, sw: sw }; }
  let pool = CARDS.filter(c => !c.only && st.used.indexOf(c.id) < 0 && eraOk(c.e, y) &&
    (!c.req || st.flags.indexOf(c.req) >= 0));
  if (!pool.length) {
    const recent = st.used.slice(-20);
    pool = CARDS.filter(c => !c.only && !c.once && c.e === 'a' && recent.indexOf(c.id) < 0);
  }
  const wt = c => Array.isArray(c.e) && c.e[1] - c.e[0] < 2 ? 12 : c.e === 'a' ? 1 : 3;
  let sum = 0; pool.forEach(c => sum += wt(c));
  let r = rnd() * sum;
  for (const c of pool) { r -= wt(c); if (r <= 0) return { kind: 'c', id: c.id, sw: sw }; }
  return { kind: 'c', id: pool[pool.length - 1].id, sw: sw };
}

// Seçilen tarafın etkisi: { fx: {k,g,s,d}, opt: {set,next,after} }
function sideOf(card, side) {
  if (card.kind === 'h') {
    const h = HATIRA.find(x => x.id === card.id);
    const veda = h.w === 'veda';
    return { label: side === 'l' ? (h.l || 'Sessizce geç') : (h.r || 'Deftere yaz'),
      fx: side === 'l' ? { d: veda ? 4 : 3 } : { g: veda ? 4 : 3 }, opt: {} };
  }
  const c = byId(card.id);
  const s = c[card.sw ? (side === 'l' ? 'r' : 'l') : side];
  return { label: s[0], fx: s[1], opt: s[2] || {} };
}

function choose(st, side) {
  const card = st.card;
  const sd = sideOf(card, side);
  const sc = card.kind === 'h' ? 1 : scaleOf(st.t);
  for (const k of ['k', 'g', 's', 'd']) {
    const d = Math.round((sd.fx[k] || 0) * sc) + (card.kind === 'h' ? 0 : DRIFT[k]);
    st.v[k] = Math.max(0, Math.min(100, st.v[k] + d));
  }
  if (card.kind === 'h') st.seenH.push(card.id); else st.used.push(card.id);
  if (sd.opt.set) st.flags.push(sd.opt.set);
  if (sd.opt.next) st.queue.push({ id: sd.opt.next, due: st.t + 1 + (sd.opt.after || 3) });
  st.t++;
  for (const k of ['k', 'g', 's', 'd']) {
    if (st.v[k] <= 0) { st.over = k + '0'; break; }
    if (st.v[k] >= 100) { st.over = k + '100'; break; }
  }
  if (!st.over && st.t >= TURNS) st.over = 'win';
  return sd;
}

function cardView(card) {
  if (card.kind === 'h') {
    const h = HATIRA.find(x => x.id === card.id);
    return { who: WHO[h.w], title: h.title, text: h.x, hatira: true, l: sideOf(card, 'l'), r: sideOf(card, 'r') };
  }
  const c = byId(card.id);
  return { who: WHO[c.w], text: c.x, hatira: false, l: sideOf(card, 'l'), r: sideOf(card, 'r') };
}

if (typeof module !== 'undefined') module.exports = { TURNS, DRIFT, scaleOf, yearOf, seasonOf, eraOk, newRun, pickCard, sideOf, choose, cardView };
