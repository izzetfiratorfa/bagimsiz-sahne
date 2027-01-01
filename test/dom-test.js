const { JSDOM } = require('/tmp/jsd/node_modules/jsdom');
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const errs = [];
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/',
  beforeParse(w) {
    w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (t, k) => k === 'measureText' ? (s => ({ width: s.length * 20 })) : (typeof t[k] !== 'undefined' ? t[k] : () => {}), set: (t, k, v) => (t[k] = v, true) });
    w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,AAAA';
    w.Element.prototype.scrollIntoView = () => {};
    w.addEventListener('error', e => errs.push(e.message));
  } });
const w = dom.window, d = w.document, $ = id => d.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await wait(100);
  console.log('başlangıç ekranı:', d.querySelector('.screen.on').id);
  $('bandName').value = 'Kırık Tel'; $('btnStart').click(); await wait(50);
  console.log('oyun ekranı:', d.querySelector('.screen.on').id, '| ilk kart:', $('cardText').textContent.slice(0, 60));
  console.log('düğmeler:', $('chL').textContent, '|', $('chR').textContent);
  // pointer ile kaydırma
  const card = $('card');
  const PE = w.PointerEvent || w.MouseEvent;
  const ev = (type, x) => card.dispatchEvent(new PE(type, { bubbles: true, clientX: x, clientY: 100, pointerId: 1 }));
  ev('pointerdown', 200); ev('pointermove', 150); console.log('etiket:', $('lab').textContent, 'önizleme noktaları:', ['k','g','s','d'].map(k => $('dot_' + k).className || '-').join(','));
  ev('pointermove', 60); ev('pointerup', 60); await wait(400);
  console.log('kaydırmadan sonra tur:', w.__bs.st.t, '| ', $('when').textContent);
  // bitene kadar dengeli oyna
  let n = 0;
  while (d.querySelector('.screen.on').id === 'game' && n < 200) {
    const s = w.__bs.st; let best = 'l', bs = 1e9;
    for (const side of ['l', 'r']) { const fx = w.eval('sideOf')(s.card, side).fx; let m = 0; for (const k of ['k','g','s','d']) m = Math.max(m, Math.abs(s.v[k] + Math.round((fx[k]||0) * w.eval('scaleOf')(s.t)) + w.eval('DRIFT')[k] - 50)); if (m < bs) { bs = m; best = side; } }
    $(best === 'l' ? 'chL' : 'chR').click(); await wait(360); n++;
  }
  const st = w.__bs.st;
  console.log('son:', st.over, 'tur:', st.t, 'ekran:', d.querySelector('.screen.on').id, '|', $('endKicker').textContent, '|', $('endTitle').textContent);
  $('reflect').value = 'Dükkânı her sabah yine açmak.'; $('reflect').dispatchEvent(new w.Event('input'));
  $('btnShare').click(); await wait(100);
  console.log('paylaşım görseli görünür:', !$('shareOut').hidden);
  $('btnEndDefter').click(); await wait(20);
  console.log('defter açık kayıt:', d.querySelectorAll('.entry:not(.lock)').length, '/', d.querySelectorAll('.entry').length);
  d.querySelector('#defter [data-back]').click(); await wait(20);
  $('btnAgain').click(); await wait(20);
  console.log('başlangıç satırı:', $('bestLine').textContent);
  // ikinci oyun: hep sol, erken ölüm
  $('btnStart').click(); await wait(20);
  n = 0; while (d.querySelector('.screen.on').id === 'game' && n < 200) { $('chL').click(); await wait(360); n++; }
  console.log('hep sol:', w.__bs.st.over, 'tur', w.__bs.st.t, '|', $('endMemo').textContent.slice(0, 70));
  // yarıda bırak ve devam et
  $('btnAgain').click(); $('btnStart').click(); await wait(20); $('chR').click(); await wait(360); $('chR').click(); await wait(360);
  const t0 = w.__bs.st.t; $('btnQuit').click(); await wait(20);
  console.log('devam düğmesi görünür:', !$('btnResume').hidden); $('btnResume').click(); await wait(20);
  console.log('devam: tur', w.__bs.st.t, '=', t0, 'ekran', d.querySelector('.screen.on').id);
  d.getElementById('btnSonlar'); $('btnQuit').click(); $('btnSonlar').click(); await wait(20);
  console.log('sonlar:', $('sonlarCount').textContent);
  console.log('hatalar:', errs.length ? errs : 'yok');
  w.close();
})().catch(e => { console.error('TEST HATASI', e); process.exit(1); });
