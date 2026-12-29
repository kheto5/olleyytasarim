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
// CTO #10 (2. kontrol) · P0: kupon kazandıran rezervasyonun iadesi, sürüm ve sonraki birikim.
const Y = () => w.OP.loy, Lq = () => S().loy;
let slot = 0;
const mk = (cust, o) => { const L = Lq(); const b = Object.assign({ id: 'rr' + (++L.seq), facility: 'f1', field: 'h1', customer: cust, date: '2026-12-2' + (slot % 8 + 1), start: String(10 + (slot++ % 12)).padStart(2, '0') + ':00', price: 2400, discount: 0, coupon: null, pay: 'odendi', status: 'onaylandi' }, o); b.end = Y().endOf(b.start); L.bookings.push(b); return b; };
const done = (cust) => { const b = mk(cust); Y().complete(b.id); return b; };
const live = (cust) => Lq().coupons.filter(c => c.customer === cust && c.program === 'lp1' && c.status === 'aktif');
const geri = (bid) => Lq().events.filter(e => e.booking === bid && e.program === 'lp1' && e.type === 'geri');
(async () => {
  await sleep(50);
  await role('tesis');
  const lp1 = Y().prog('lp1');
  // --- Senaryo 2 (CTO): kupondan sonra yeni damga kazanılmış, kuponu kazandıran rezervasyon iade ediliyor
  const c0 = live('m5').length; assert(Y().progOf('m5', 'lp1') === 3, 'm5 starts at 3/5');
  done('m5'); const win = done('m5'); const k = Lq().coupons.find(c => c.fromBooking === win.id);
  assert(k && k.status === 'aktif' && k.terms.version === 2 && Y().progOf('m5', 'lp1') === 0, '5/5 -> coupon (version 2), progress 0');
  const after = done('m5'); assert(Y().progOf('m5', 'lp1') === 1, 'one more completed booking -> 1/5');
  Y().refund(win.id);
  const re = live('m5').filter(c => c.reissuedFrom === k.id);
  assert(k.status === 'geri' && re.length === 1 && re[0].fromBooking === after.id && Y().progOf('m5', 'lp1') === 0 && live('m5').length === c0 + 1, 'refund: 4 + 1 = 5 valid stamps -> coupon re-earned on the later booking, progress 0, no extra coupon');
  assert(geri(win.id).length === 1 && geri(win.id)[0].version === 2 && /o döngüden 4 \+ kupondan sonra 1 = 5/.test(geri(win.id)[0].note), 'refund event records source version 2 and the stamp count');
  assert(Y().refund(win.id).ok === false && geri(win.id).length === 1 && live('m5').length === c0 + 1, 'second refund of the same booking does nothing');
  Y().refund(after.id);
  assert(re[0].status === 'geri' && Y().progOf('m5', 'lp1') === 4 && live('m5').length === c0, 'refunding the later booking revokes the re-earned coupon -> 4/5, no reward left');
  // --- Program aktif değilken eşik dolarsa: ödül verilmez, damga kaybolmaz; aktif olunca fazlası taşınır
  assert(Y().progOf('m3', 'lp1') === 2, 'm3 starts at 2/5');
  done('m3'); done('m3'); const w3 = done('m3'); const k3 = Lq().coupons.find(c => c.fromBooking === w3.id); done('m3');
  lp1.status = 'duraklatildi'; Y().refund(w3.id);
  assert(k3.status === 'geri' && Y().progOf('m3', 'lp1') === 5 && live('m3').length === 0 && /program aktif değil/.test(geri(w3.id)[0].note), 'paused program: 4 + 1 = 5 kept, no reward issued (open decision noted)');
  lp1.status = 'aktif'; done('m3');
  assert(live('m3').length === 1 && Y().progOf('m3', 'lp1') === 1, 'program active again: next completion gives the reward and carries the extra stamp (6 -> coupon + 1/5)');
  // --- Kullanılmış ve süresi dolmuş kupon: geri alınmaz, ilerleme değişmez
  const p4 = Y().progOf('m4', 'lp1'); let last; for (let i = p4; i < lp1.threshold; i++) last = done('m4');
  const k4 = Lq().coupons.find(c => c.fromBooking === last.id); k4.status = 'kullanildi'; const pr4 = Y().progOf('m4', 'lp1');
  Y().refund(last.id); assert(k4.status === 'kullanildi' && Y().progOf('m4', 'lp1') === pr4 && /zaten kullanılmış/.test(geri(last.id)[0].note), 'used coupon: not revoked, progress unchanged (open decision)');
  for (let i = 0; i < lp1.threshold; i++) last = done('m4');
  const k4b = Lq().coupons.find(c => c.fromBooking === last.id); k4b.status = 'suresi'; const pr4b = Y().progOf('m4', 'lp1');
  Y().refund(last.id); assert(k4b.status === 'suresi' && Y().progOf('m4', 'lp1') === pr4b && /süresi dolmuştu/.test(geri(last.id)[0].note), 'expired coupon: nothing to revoke, progress unchanged');
  // --- Normal iade: bir damga geri, hareket damganın sürümüyle
  const nb = done('m6'); const pn = Y().progOf('m6', 'lp1'); Y().refund(nb.id);
  assert(Y().progOf('m6', 'lp1') === pn - 1 && geri(nb.id)[0].version === 2, 'normal refund: one stamp back, event carries stamp version');
  // --- Senaryo 1 (CTO): sürüm 2 (eşik 5) kuponu, sonra sürüm 3 (eşik 10), kuponu kazandıran rezervasyon iade ediliyor
  assert(Y().progOf('m1', 'lp1') === 4, 'Kaan starts at 4/5');
  const kb = done('m1'); const kk = Lq().coupons.find(c => c.fromBooking === kb.id);
  assert(kk && kk.terms.version === 2 && kk.terms.threshold === 5, 'Kaan 5/5 -> coupon on version 2 terms (threshold 5)');
  lp1.threshold = 10; lp1.version = 3; lp1.versions.push({ v: 3, at: '2026-12-29', note: 'Eşik 10 (test)', terms: Y().termsOf(lp1) });
  const kc = live('m1').length; Y().refund(kb.id);
  assert(kk.status === 'geri' && Y().progOf('m1', 'lp1') === 4 && live('m1').length === kc - 1, 'refund after threshold raised to 10: 4/10 (not 9/10), coupon revoked, none re-issued');
  assert(geri(kb.id)[0].version === 2 && /4\/10/.test(geri(kb.id)[0].note), 'refund event shows source version 2 and 4/10');
  await nav('#/tesis/rezervasyon/' + kb.id); assert(text().includes('sürüm 2 şartlarıyla kazanılan kupon geri alındı'), 'facility booking detail shows the refund reason');
  console.log('\nchecks:', okc, 'errors:', errors.length); errors.forEach(e => console.log('  ' + e)); console.log(errors.length ? 'FAILED' : 'ALL GOOD');
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e.stack, errors); process.exit(2); });
