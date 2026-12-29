const { JSDOM, VirtualConsole } = require(process.env.JSDOM_PATH || 'jsdom');
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => /scrollTo/.test(e.message) || errors.push('jsdomError: ' + e.message + (e.detail ? ' ' + (e.detail.stack || e.detail) : '')));
vc.on('error', e => errors.push('console.error: ' + e));
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>' + fs.readFileSync(path.join(dir, f), 'utf8') + '</script>');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://proto.test/index.html', virtualConsole: vc, pretendToBeVisual: true, beforeParse(w) { w.scrollTo = () => {}; } });
const w = dom.window, d = w.document; w.HTMLElement.prototype.scrollIntoView = () => {};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const nav = async h => { w.location.hash = h; await sleep(25); };
const click = async sel => { const el = typeof sel === 'string' ? d.querySelector(sel) : sel; if (!el) throw new Error('missing ' + sel + ' @ ' + w.location.hash); el.click(); await sleep(25); };
const set = (id, v) => { const el = d.getElementById(id); if (!el) throw new Error('no field ' + id); if (el.type === 'checkbox') el.checked = v; else el.value = v; };
const text = () => d.getElementById('app').textContent.replace(/\s+/g, ' ');
let okc = 0; const assert = (c, m) => { if (!c) errors.push('ASSERT: ' + m + ' @ ' + w.location.hash); else { okc++; console.log('ok -', m); } };
const role = async v => { const s = d.getElementById('demo-role'); s.value = v; s.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(30); };
const S = () => w.OP.S;
const st = () => { const k = Object.keys(w.localStorage).find(k => k.startsWith('olleyy-proto')); return JSON.parse(w.localStorage.getItem(k)); };
const fakeClick = async (act, id, extra) => { const b = d.createElement('button'); b.dataset.act = act; b.dataset.id = id; Object.assign(b.dataset, extra || {}); d.body.appendChild(b); b.click(); await sleep(30); b.remove(); };
(async () => {
  await sleep(50);
  await nav('#/basvurular'); w.OP && w.OP.save ? w.OP.save() : 0;
  assert(text().includes('Olası tekrar başvuru') && text().includes('Kayıtlı sporcu eşleşmesi'), 'list badges come from matching, not flags');
  // two pending applications, first has no flag
  await nav('#/basvurular/b2391'); assert(text().includes('Aynı sporcu için bekleyen başka başvuru var') && text().includes('B2392'), 'b2391 shows pending duplicate B2392');
  assert(!d.querySelector('[data-act="app-approve"]').disabled, 'first of two can be approved');
  await click('[data-act="app-approve"]'); assert(d.getElementById('overlay').textContent.includes('B2392'), 'approve modal warns about B2392');
  await click('[data-act="app-approve-confirm"]');
  const n1 = st().athletes.filter(a => a.birth === '2016-03-08').length; assert(n1 === 1, 'one card for Mert Yılmaz');
  await nav('#/basvurular/b2392'); assert(text().includes('Bu sporcu için kart zaten var') && d.querySelector('[data-act="app-approve"]').disabled, 'second (uppercase) blocked after first approved');
  assert(text().includes('Kesin eşleşme'), 'uppercase MERT YILMAZ is exact after Turkish normalisation');
  await fakeClick('app-approve-confirm', 'b2392'); assert(st().athletes.filter(a => a.birth === '2016-03-08').length === 1, 'forced confirm re-evaluates and creates no second card');
  await click('[data-act="app-link"]'); await click('[data-act="app-link-confirm"]');
  const s2 = st(); assert(s2.applications.find(a => a.id === 'b2392').linked && s2.athletes.filter(a => a.birth === '2016-03-08').length === 1, 'b2392 linked to existing card');
  // registered pasif athlete + lower-case Turkish
  await nav('#/basvurular/b2393'); assert(text().includes('pasif') && text().includes('Kesin eşleşme') && d.querySelector('[data-act="app-approve"]').disabled, 'ali koç matches pasif Ali Koç, approve blocked');
  await click('[data-act="app-link"]'); d.getElementById('lnk-react').checked = true; await click('[data-act="app-link-confirm"]');
  const s3 = st(); assert(s3.athletes.find(a => a.id === 's108').status === 'aktif' && s3.athletes.filter(a => a.birth === '2016-12-02').length === 1, 'linked + reactivated, still one card');
  // ascii variation -> ambiguous, manual
  await nav('#/basvurular/b2394'); assert(text().includes('Olası eşleşme: yalnız Türkçe harf farkı') && d.querySelector('[data-act="app-approve"][data-override]'), 'Kerem Ozturk ambiguous vs Kerem Öztürk, manual choice');
  await click('[data-act="app-approve"][data-override]'); await click('[data-act="app-approve-confirm"]'); assert(d.querySelector('.field.invalid') && st().athletes.filter(a => a.birth === '2015-07-21').length === 1, 'override needs a reason');
  set('ov-note', 'Veliyle görüşüldü, farklı çocuk'); await click('[data-act="app-approve-confirm"]');
  assert(st().athletes.filter(a => a.birth === '2015-07-21').length === 2, 'override with reason creates card');
  // existing Ece Arslan active
  await nav('#/basvurular/b2403'); assert(d.querySelector('[data-act="app-approve"]').disabled && text().includes('aktif'), 'Ece Arslan blocked by active card');
  // capacity / age / package distinct
  await nav('#/basvurular/b2402'); assert(text().includes('Grup dolu: U12 Basketbol') && text().includes('bekleme listesi yoktur'), 'full group state explicit');
  await nav('#/basvurular'); await click('[data-act="limit-demo"]'); await nav('#/basvurular/b2401'); assert(text().includes('Paket aktif sporcu sınırı dolu') && text().includes('AÇIK KARAR'), 'package limit state, open decision');
  await nav('#/basvurular'); await click('[data-act="limit-demo"]');
  // assignment to full group blocked
  const s4 = st(); const lina = s4.athletes.find(a => a.group === null && a.status === 'aktif');
  // public form duplicate with case/letter variation
  await nav('#/basvuru-formu'); set('pf-first', 'ELİF'); set('pf-last', 'yilmaz'); set('pf-birth', '2016-05-17'); set('pf-group', 'g2'); set('pf-parent', 'Seda Yılmaz'); set('pf-phone', '05550000505'); set('pf-email', 's@ornek.test'); d.getElementById('pf-kvkk').checked = true;
  await click('[data-act="pf-submit"]'); assert(d.getElementById('pf-dup').textContent.includes('kayıtlı bir sporcu'), 'public form warns on Turkish/case variation');
  console.log('\nchecks:', okc, 'errors:', errors.length); errors.forEach(e => console.log('  ' + e)); console.log(errors.length ? 'FAILED' : 'ALL GOOD');
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e.message, errors); process.exit(2); });
