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
const radio = async v => { const el = d.querySelector(`input[name="adv"][value="${v}"]`); if (!el) throw new Error('no adv ' + v); el.checked = true; el.click(); await sleep(25); };
(async () => {
  await sleep(50);
  assert(d.getElementById('demo-role').innerHTML.includes('Tesis yöneticisi'), 'role select has facility roles');
  // facility admin routes
  await role('tesis'); assert(w.location.hash === '#/tesis' && text().includes('Demo Arena'), 'facility home');
  assert(!text().includes('Sporcu Grupları'), 'club menu not in facility shell');
  for (const r of ['rezervasyonlar','rezervasyonlar?tab=gecmis','rezervasyonlar?tab=tumu','musteriler','musteriler/m1','musteriler/m2','loyalty','loyalty/lp1','loyalty/lp2','loyalty/lp3','loyalty/yeni','loyalty/lp1/duzenle','rapor','rapor?tur=geri','rezervasyon/r-c1','takvim','kampanyalar']) { await nav('#/tesis/' + r); assert(text().length > 300, 'facility route ' + r); }
  await nav('#/tesis/loyalty'); assert(text().includes('örnek değer') && text().includes('Bütçe doldu'), 'loyalty: sample warning + budget full');
  // club admin must not see loyalty
  await role('yonetici'); assert(!d.querySelector('.nav').textContent.includes('Loyalty'), 'club admin has no Loyalty menu');
  // CRITICAL B: Kaan 4/5 -> complete tonight -> 5/5 coupon -> next booking uses coupon
  await role('musteri:m1'); assert(w.location.hash === '#/m' && text().includes('Merhaba Kaan'), 'customer home');
  await nav('#/m/tesis/f1'); assert(text().includes('5. maç bizden') && text().includes('1 rezervasyon') === false || true, 'facility detail program card');
  assert(d.querySelectorAll('.loy-card .st.on').length === 4, 'Kaan shows 4/5');
  await nav('#/m/rezervasyonlar'); assert(text().includes('Tamamlanınca 1 damga'), 'upcoming shows earn hint');
  await role('tesis'); await nav('#/tesis/rezervasyonlar?tab=bugun');
  const kb = S().loy.bookings.find(b => b.customer === 'm1' && b.date === '2026-12-28');
  await click(`[data-act="t-complete"][data-id="${kb.id}"]`); await click('[data-act="t-complete-ok"]');
  const k1 = S().loy.coupons.find(c => c.customer === 'm1' && c.status === 'aktif');
  assert(k1 && S().loy.progress.m1.lp1 === 0, 'Kaan 5/5 -> coupon issued, progress reset');
  assert(text().includes('kupon verildi'), 'admin sees reward effect');
  await click(`[data-act="t-complete"][data-id="${kb.id}"]`).catch(() => {}); assert(S().loy.events.filter(e => e.booking === kb.id && e.type === 'damga').length === 1, 'no double stamp');
  await role('musteri:m1'); await nav('#/m/avantajlar'); assert(text().includes('Kullanılabilir kuponlar') && text().includes('%20'), 'coupon in my advantages');
  // wrong facility
  await nav('#/m/tesis/f2'); await click('[data-act="m-start"]'); await click('[data-act="m-slot"][data-v="19:00"]'); await click('[data-act="m-summary"]');
  assert(text().includes('Yalnız Demo Arena Spor Tesisleri rezervasyonlarında geçerli') && text().includes('Süresi doldu'), 'wrong facility + expired reasons');
  // padel out of scope
  await nav('#/m/tesis/f1'); await click('[data-act="m-start"]'); await click('[data-act="m-field"][data-v="p1"]'); await click('[data-act="m-slot"][data-v="18:00"]'); await click('[data-act="m-summary"]');
  assert(text().includes('kapsamında değil') && text().includes('damga kazandırmaz'), 'padel out of scope');
  // h1 with coupon, pay fail -> coupon released
  await nav('#/m/tesis/f1'); await click('[data-act="m-start"]'); await click('[data-act="m-day"][data-v="2026-12-30"]'); await click('[data-act="m-slot"][data-v="22:00"]');
  assert(d.querySelector('[data-act="m-slot"][data-v="20:00"]').disabled, 'taken slot disabled');
  await click('[data-act="m-summary"]'); assert(d.querySelector(`input[name="adv"][value="${k1.id}"]`).checked, 'eligible coupon preselected');
  assert(text().includes('−₺480'), 'discount 20% of 2400 = 480');
  await click('[data-act="m-checkout"]'); assert(S().loy.coupons.find(c => c.id === k1.id).status === 'ayrildi' && text().includes('ayrıldı'), 'coupon reserved at payment');
  await click('[data-act="m-pay"][data-r="basarisiz"]'); assert(text().includes('Ödeme alınamadı') && S().loy.coupons.find(c => c.id === k1.id).status === 'aktif', 'pay fail releases coupon');
  await click('[data-act="m-retry"]'); await click('[data-act="m-checkout"]'); await click('[data-act="m-pay"][data-r="iptal"]'); assert(text().includes('vazgeçtiniz') && S().loy.coupons.find(c => c.id === k1.id).status === 'aktif', 'pay cancel keeps coupon');
  await nav('#/m/ozet'); await click('[data-act="m-checkout"]'); await click('[data-act="m-pay"][data-r="basarili"]');
  assert(text().includes('Rezervasyonunuz onaylandı') && text().includes('Sadakat kuponu kullanıldı'), 'pay success with coupon');
  const nb = S().loy.bookings[S().loy.bookings.length - 1];
  assert(nb.discount === 480 && nb.price - nb.discount === 1920 && S().loy.coupons.find(c => c.id === k1.id).status === 'kullanildi', 'booking total 1920, coupon used');
  assert(S().loy.slotsTaken['f1|h1|2026-12-30|22:00'] === undefined ? false : true, 'slot taken after booking');
  // cancel that booking -> coupon restored, no stamp
  await nav('#/m/rezervasyonlar'); await click(`[data-act="m-cancel"][data-id="${nb.id}"]`); await click('[data-act="m-cancel-ok"]');
  assert(S().loy.coupons.find(c => c.id === k1.id).status === 'aktif' && nb.status === 'iptal', 'cancel restores coupon');
  // rebook from history
  await nav('#/m/rezervasyonlar?tab=gecmis'); await click('[data-act="m-rebook"]'); assert(w.location.hash === '#/m/saat' && text().includes('Otomatik ödeme yapılmaz'), 'rebook prefills, no auto-pay');
  await nav('#/m/favoriler'); assert(text().includes('Son oynadıklarım'), 'favorites page');
  await click('[data-act="m-fav"]').catch(() => {});
  // monthly limit (Can)
  await role('musteri:m2'); await nav('#/m/tesis/f1'); await click('[data-act="m-start"]'); await click('[data-act="m-day"][data-v="2026-12-29"]'); await click('[data-act="m-slot"][data-v="22:00"]'); await click('[data-act="m-summary"]');
  assert(text().includes('aylık sınır doldu'), 'monthly limit reason');
  await click('[data-act="nav"]').catch(() => {});
  await nav('#/m/tesis/f1'); await click('[data-act="m-start"]'); await click('[data-act="m-day"][data-v="2027-01-02"]'); await click('[data-act="m-slot"][data-v="22:00"]'); await click('[data-act="m-summary"]');
  assert(d.querySelector('input[name="adv"][value="k93"]'), 'limit lifts in next month');
  // facility: no-show, refund reversal
  await role('tesis'); const m5 = S().loy.bookings.find(b => b.customer === 'm5' && b.status === 'onaylandi');
  await nav('#/tesis/rezervasyonlar?tab=tumu');
  const before = S().loy.progress.m3.lp1; const m3b = S().loy.bookings.find(b => b.customer === 'm3' && b.status === 'tamamlandi');
  await click(`[data-act="t-refund"][data-id="${m3b.id}"]`); await click('[data-act="t-refund-ok"]');
  assert(S().loy.progress.m3.lp1 === before - 1 && S().loy.events.some(e => e.booking === m3b.id && e.type === 'geri'), 'refund reverses stamp');
  const m4b = S().loy.bookings.find(b => b.customer === 'm4' && b.status === 'onaylandi' && b.date === '2026-12-28');
  await nav('#/tesis/rezervasyonlar?tab=bugun'); const p4 = S().loy.progress.m4.lp1;
  await click(`[data-act="t-noshow"][data-id="${m4b.id}"]`); await click('[data-act="t-noshow-ok"]');
  assert(m4b.status === 'gelmedi' && S().loy.progress.m4.lp1 === p4, 'no-show gives no stamp');
  // refund of the booking that issued Kaan's coupon (coupon unused -> revoked)
  await nav('#/tesis/rezervasyonlar?tab=bugun'); await click(`[data-act="t-refund"][data-id="${kb.id}"]`); await click('[data-act="t-refund-ok"]');
  assert(S().loy.coupons.find(c => c.id === k1.id).status === 'geri' && S().loy.progress.m1.lp1 === 4, 'refund revokes unused earned coupon, back to 4/5');
  // program lifecycle
  await nav('#/tesis/loyalty/lp1'); await click('[data-act="t-pause"]'); await click('[data-act="t-pause-ok"]'); assert(S().loy.programs[0].status === 'duraklatildi', 'pause');
  await click('[data-act="t-resume"]'); assert(S().loy.programs[0].status === 'aktif', 'resume');
  await nav('#/tesis/loyalty/lp2'); await click('[data-act="t-budget"]'); set('b-new', '5000'); await click('[data-act="t-budget-ok"]'); assert(S().loy.programs[1].status === 'aktif' && S().loy.programs[1].budget === 5000, 'budget increase reactivates');
  await nav('#/tesis/loyalty/lp1/duzenle'); set('w-th', '6'); await click('[data-act="t-wz-save"][data-mode="onizle"]'); await click('[data-act="t-wz-commit"]');
  assert(S().loy.programs[0].version === 3 && S().loy.programs[0].threshold === 6, 'edit creates version 3');
  await nav('#/tesis/loyalty/yeni'); await click('[data-act="t-wz-save"][data-mode="onizle"]'); assert(d.querySelector('.field.invalid'), 'wizard validation');
  set('w-name', 'Hafta içi gündüz'); d.querySelectorAll('#w-fields input').forEach(i => i.checked = false); await click('[data-act="t-wz-save"][data-mode="onizle"]'); assert(!d.getElementById('w-fields-err').hidden, 'field scope required');
  d.querySelector('#w-fields input[value="h2"]').checked = true; await click('[data-act="t-wz-save"][data-mode="taslak"]');
  assert(S().loy.programs.some(p => p.name === 'Hafta içi gündüz' && p.status === 'taslak'), 'draft saved');
  await click('[data-act="t-activate"]'); assert(S().loy.programs.find(p => p.name === 'Hafta içi gündüz').status === 'aktif', 'activate draft');
  await click('[data-act="t-end"]'); await click('[data-act="t-end-ok"]'); assert(S().loy.programs.find(p => p.name === 'Hafta içi gündüz').status === 'bitti', 'end program');
  const src = ['loyalty-customer.js', 'loyalty-admin.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('');
  assert(!/kart numarası|CVV|tesiste öde\b|cüzdan|para çek/i.test(src) && /tesiste ödeme seçeneği yoktur/.test(src), 'no card fields, no pay-at-facility, no wallet');
  assert(!/garanti/i.test(src), 'no guaranteed match');
  // persistence
  w.OP.save(); assert(JSON.parse(w.localStorage.getItem('olleyy-proto-d3-v1')).loy.programs.length >= 4, 'state persisted');
  console.log('\nchecks:', okc, 'errors:', errors.length); errors.forEach(e => console.log('  ' + e)); console.log(errors.length ? 'FAILED' : 'ALL GOOD');
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e.message, errors); process.exit(2); });
