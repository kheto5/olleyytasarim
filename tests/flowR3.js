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
// CTO #10 · D3 kural revizyonu: tarih, gün/saat, kural sürümü, aylık sınır, tutarlılık.
const Y = () => w.OP.loy, Lq = () => S().loy;
const mkBooking = (o) => { const L = Lq(); const b = Object.assign({ id: 'rt' + (++L.seq), facility: 'f1', field: 'h1', customer: 'm4', date: '2026-12-28', start: '20:00', price: 2400, discount: 0, coupon: null, pay: 'odendi', status: 'onaylandi' }, o); b.end = Y().endOf(b.start); L.bookings.push(b); return b; };
const evOf = (bid, pid, type) => Lq().events.filter(e => e.booking === bid && e.program === pid && (!type || e.type === type));
(async () => {
  await sleep(50);
  await role('tesis');
  // --- Tarih sınırları
  const lp1 = Y().prog('lp1');
  const p0 = Y().progOf('m4', 'lp1');
  const saveStart = lp1.start; lp1.start = '2027-01-01';
  let b = mkBooking({}); Y().complete(b.id);
  assert(evOf(b.id, 'lp1', 'damga').length === 0 && evOf(b.id, 'lp1', 'yok')[0].note.includes('başlıyor') && Y().progOf('m4', 'lp1') === p0, 'program not started yet -> no stamp, reason shown');
  lp1.start = '2026-12-28'; b = mkBooking({ start: '21:00' }); Y().complete(b.id); assert(evOf(b.id, 'lp1', 'damga').length === 1, 'booking on start date earns (inclusive)');
  lp1.start = saveStart; const saveEnd = lp1.end; lp1.end = '2026-12-27'; b = mkBooking({ start: '22:00' }); Y().complete(b.id);
  assert(evOf(b.id, 'lp1', 'damga').length === 0 && evOf(b.id, 'lp1', 'yok')[0].note.includes('sona erdi'), 'booking after end -> no stamp');
  lp1.end = '2026-12-28'; b = mkBooking({ start: '23:00' }); Y().complete(b.id); assert(evOf(b.id, 'lp1', 'damga').length === 1, 'booking on end date earns (inclusive)'); lp1.end = saveEnd;
  // --- Gün/saat (lp2: hafta içi 10:00–16:00, padel). Bütçeyi açıp aktif yap.
  const lp2 = Y().prog('lp2'); lp2.status = 'aktif'; lp2.budget = 9000;
  b = mkBooking({ field: 'p1', start: '20:00', price: 1200 }); Y().complete(b.id);
  assert(evOf(b.id, 'lp2', 'damga').length === 0 && /Gün\/saat/.test(evOf(b.id, 'lp2', 'yok')[0].note), '20:00 padel outside 10–16 -> no stamp');
  b = mkBooking({ field: 'p1', start: '16:00', price: 1200 }); Y().complete(b.id); assert(evOf(b.id, 'lp2', 'damga').length === 0, '16:00–17:00 crosses 16:00 boundary -> no stamp');
  b = mkBooking({ field: 'p1', start: '11:00', date: '2027-01-02', price: 1200 }); b.status = 'onaylandi'; Y().complete(b.id); assert(evOf(b.id, 'lp2', 'damga').length === 0, 'Saturday -> no stamp (weekday only)');
  b = mkBooking({ field: 'p1', start: '15:00', date: '2026-12-29', price: 1200, customer: 'm1' }); Y().complete(b.id);
  const padelCoupon = Lq().coupons.find(c => c.fromBooking === b.id && c.program === 'lp2');
  assert(evOf(b.id, 'lp2', 'damga').length === 1 && padelCoupon && padelCoupon.terms.from === '10:00', '15:00 Tuesday earns, coupon carries weekday 10–16 terms');
  assert(evOf(b.id, 'lp1', 'damga').length === 0, 'padel booking gives no stamp in halı saha program (multi-program isolation)');
  assert(Y().timeFits({ days: [0,1,2,3,4,5,6], from: '22:00', to: '02:00' }, '2026-12-28', '23:00') && !Y().timeFits({ days: [0,1,2,3,4,5,6], from: '22:00', to: '02:00' }, '2026-12-28', '20:00'), 'overnight range 22:00–02:00 logic');
  // kupon kullanımı aynı gün/saat şartı
  assert(/yalnız Hafta içi 10:00–16:00/.test(Y().couponCheck(padelCoupon, { facility: 'f1', field: 'p1', date: '2026-12-30', slot: '20:00' }).why || ''), 'padel coupon rejected at 20:00 with reason');
  assert(Y().couponCheck(padelCoupon, { facility: 'f1', field: 'p1', date: '2026-12-30', slot: '12:00' }).ok, 'padel coupon ok at 12:00 weekday');
  // UI: summary shows the reason
  await role('musteri:m1'); await nav('#/m/tesis/f1'); await click('[data-act="m-start"]'); await click('[data-act="m-field"][data-v="p1"]'); await click('[data-act="m-day"][data-v="2026-12-30"]'); await click('[data-act="m-slot"][data-v="20:00"]');
  assert(text().includes('Seçilen saat damga kazandırmaz'), 'slot screen explains time condition');
  await click('[data-act="m-summary"]'); assert(text().includes('Kupon yalnız Hafta içi 10:00–16:00 geçerli') && text().includes('damga yok, gün/saat'), 'summary: coupon + earn reasons for time');
  // --- Kural sürümü: Kaan 5/5 -> kupon (h1,h2, v2) -> program h2'ye daraltılır (v3) -> eski kupon h1'de geçerli
  await role('tesis'); const kb = Lq().bookings.find(x => x.customer === 'm1' && x.date === '2026-12-28' && x.start === '20:00'); Y().complete(kb.id);
  const k1 = Lq().coupons.find(c => c.fromBooking === kb.id && c.program === 'lp1'); assert(k1 && k1.terms.version === 2 && k1.terms.fields.join() === 'h1,h2', 'coupon carries v2 terms');
  await nav('#/tesis/loyalty/lp1/duzenle'); d.querySelector('#w-fields input[value="h1"]').checked = false; await click('[data-act="t-wz-save"][data-mode="onizle"]'); await click('[data-act="t-wz-commit"]');
  assert(Y().prog('lp1').version === 3 && Y().prog('lp1').scope.fields.join() === 'h2', 'program narrowed to h2 as version 3');
  assert(text().includes('aktif kupon bu sürümün şartlarıyla geçerli'), 'version list shows coupons on old terms');
  const old = Y().couponCheck(k1, { facility: 'f1', field: 'h1', date: '2026-12-30', slot: '22:00' });
  assert(old.ok && /sürüm 2/.test(old.note), 'old coupon still valid on h1 under v2 terms, with note');
  b = mkBooking({ customer: 'm1', field: 'h1', start: '19:00', date: '2026-12-28' }); Y().complete(b.id); assert(evOf(b.id, 'lp1', 'damga').length === 0, 'new rule: h1 no longer earns');
  // new coupon under v3 → rejected on h1
  Y().setProg('m5', 'lp1', 4); b = mkBooking({ customer: 'm5', field: 'h2', start: '22:00', price: 2000 }); Y().complete(b.id);
  const k3 = Lq().coupons.find(c => c.fromBooking === b.id && c.program === 'lp1');
  assert(k3 && k3.terms.version === 3 && !Y().couponCheck(k3, { facility: 'f1', field: 'h1', date: '2026-12-30', slot: '22:00' }).ok, 'new coupon follows v3 (h2 only)');
  await role('musteri:m1'); await nav('#/m/avantajlar'); assert(text().includes('sürüm 2 şartları'), 'customer sees coupon terms version');
  // --- Aylık sınır rezervasyon ayına göre
  const can = 'm2', k93 = Y().coupon('k93');
  assert(/Aralık 2026 için 2 ödül/.test(Y().couponCheck(k93, { facility: 'f1', field: 'h1', date: '2026-12-29', slot: '22:00' }).why || ''), 'Can: December limit full');
  assert(Y().couponCheck(k93, { facility: 'f1', field: 'h1', date: '2027-01-02', slot: '22:00' }).ok, 'Can: January date allowed when January has 0 uses');
  const j1 = mkBooking({ customer: can, date: '2027-01-01', start: '20:00', coupon: 'kx1', discount: 480 }); const j2 = mkBooking({ customer: can, date: '2027-01-02', start: '19:00', coupon: 'kx2', discount: 480 });
  Lq().coupons.push({ id: 'kx1', customer: can, program: 'lp1', facility: 'f1', kind: 'yuzde', value: 20, cap: 600, issued: '2026-12-20', expires: '2027-01-20', status: 'kullanildi', booking: j1.id, terms: JSON.parse(JSON.stringify(k93.terms)) });
  Lq().coupons.push({ id: 'kx2', customer: can, program: 'lp1', facility: 'f1', kind: 'yuzde', value: 20, cap: 600, issued: '2026-12-20', expires: '2027-01-20', status: 'kullanildi', booking: j2.id, terms: JSON.parse(JSON.stringify(k93.terms)) });
  assert(/Ocak 2027 için 2 ödül/.test(Y().couponCheck(k93, { facility: 'f1', field: 'h1', date: '2027-01-02', slot: '22:00' }).why || ''), 'Can: 2 uses in Jan 2027 -> Jan 2 rejected (booking month)');
  Y().cancel(j2.id); assert(Y().couponCheck(k93, { facility: 'f1', field: 'h1', date: '2027-01-02', slot: '22:00' }).ok && Y().coupon('kx2').status === 'aktif', 'cancel in Jan gives the Jan use back');
  // --- Ödeme başarısız/vazgeç: rezervasyon, hak, bütçe değişmez; başarılı: bütçe artar
  await role('musteri:m2'); const nb0 = Lq().bookings.length, sp0 = Y().prog('lp1').spent;
  await nav('#/m/tesis/f1'); await click('[data-act="m-start"]'); await click('[data-act="m-field"][data-v="h2"]'); await click('[data-act="m-day"][data-v="2027-01-02"]'); await click('[data-act="m-slot"][data-v="22:00"]'); await click('[data-act="m-summary"]');
  const sel = d.querySelector('input[name="adv"]:checked'); assert(sel && sel.value, 'a coupon is preselected for January');
  const cid = sel.value;
  await click('[data-act="m-checkout"]'); await click('[data-act="m-pay"][data-r="basarisiz"]');
  assert(Lq().bookings.length === nb0 && Y().prog('lp1').spent === sp0 && Y().coupon(cid).status === 'aktif', 'failed payment: no booking, coupon back, budget unchanged');
  await nav('#/m/ozet'); await click('[data-act="m-checkout"]'); await click('[data-act="m-pay"][data-r="iptal"]');
  assert(Lq().bookings.length === nb0 && Y().prog('lp1').spent === sp0 && Y().coupon(cid).status === 'aktif', 'cancelled payment: nothing changes');
  await nav('#/m/ozet'); await click('[data-act="m-checkout"]'); await click('[data-act="m-pay"][data-r="basarili"]');
  const paid = Lq().bookings[Lq().bookings.length - 1];
  assert(Lq().bookings.length === nb0 + 1 && Y().prog(Y().coupon(cid).program).spent === sp0 + paid.discount && Y().usedInMonth(can, '2027-01') === 2, 'success: booking, budget +discount, January count 2');
  // iade -> bütçe geri, ay hakkı geri
  Y().complete(paid.id); Y().refund(paid.id);
  assert(Y().prog(Y().coupon(cid).program).spent === sp0 && Y().usedInMonth(can, '2027-01') === 1 && Y().coupon(cid).status === 'aktif', 'refund restores budget, month use and coupon');
  // bütçe dolu: verilmiş kupon silinmez
  lp1.status = 'butce'; const kk = Y().couponCheck(k93, { facility: 'f1', field: 'h1', date: '2027-01-10', slot: '22:00' });
  assert(kk.ok && /bütçesi doldu/.test(kk.note), 'budget-full program keeps issued coupon usable, with note (open decision)');
  lp1.status = 'aktif';
  // ad
  await role('musteri:m1'); await nav('#/m'); assert(text().includes('5 tamamlanan rezervasyonda sonraki rezervasyona %20 indirim') && !text().includes('maç bizden'), 'program name states the condition');
  console.log('\nchecks:', okc, 'errors:', errors.length); errors.forEach(e => console.log('  ' + e)); console.log(errors.length ? 'FAILED' : 'ALL GOOD');
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e.stack, errors); process.exit(2); });
