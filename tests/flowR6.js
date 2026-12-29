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
// CTO D4 revizyon denetimi R5 (PR #11): R5-A etkinlik oluşturma son onayı, R5-B eski grup seçimi ve üyelik işlemleri, R5-C davet düğmesi görünürlüğü. Negatif senaryolar.
const So = () => S().soc, Y = () => w.OP.loy, Lq = () => S().loy, A = () => w.OP.actions;
const ev = id => So().events.find(e => e.id === id), grp = id => So().groups.find(g => g.id === id);
const memOf = (g, id) => grp(g).members.find(m => m.id === id);
const btn = (act, ds) => { const b = d.createElement('button'); b.dataset.act = act; Object.assign(b.dataset, ds); return b; };
const run = async (act, ds) => { A()[act](btn(act, ds)); await sleep(30); };
const mkBooking = (o) => { const L = Lq(); const b = Object.assign({ id: 'rq' + (++L.seq), facility: 'f1', field: 'h1', customer: 'm1', date: '2026-12-30', start: '21:00', price: 2400, discount: 0, coupon: null, pay: 'odendi', status: 'onaylandi' }, o); b.end = Y().endOf(b.start); L.bookings.push(b); return b; };
const mkEvent = (b, invites) => { const e = { id: 'evq' + (++So().seq), booking: b.id, owner: b.customer, group: null, title: 'Test ' + b.start, note: '', created: '2026-12-28 09:00', link: { token: 'evt-Q' + So().seq, active: true }, snap: { date: b.date, start: b.start, field: b.field }, invites: invites.map(([id, st]) => ({ id, status: st, via: 'kisi' })), log: [] }; So().events.push(e); return e; };
const clock = t => { So().demoNow = t; };
const ct = () => (d.getElementById('content') || d.body).textContent.replace(/\s+/g, ' ');
const rerender = async () => { w.OP.render(); await sleep(30); };
(async () => {
  await sleep(50);
  const safe = async (act, ds) => { try { await run(act, ds); return null; } catch (e) { return e; } };
  const modal = () => !!d.getElementById('overlay');
  const close = () => { try { w.OP.closeModal(true); } catch (e) { } };
  const nEv = () => So().events.length;
  clock('2026-12-28 16:00');
  await role('musteri:m1');

  // ===== R5-A — etkinlik oluşturma son onayı
  const own = mkBooking({ customer: 'm1', date: '2026-12-31', start: '19:00' });
  const other = mkBooking({ customer: 'm2', date: '2026-12-31', start: '20:00' });
  await run('s-ev-new', { id: own.id }); assert(modal(), 'R5-A hazırlık: kendi rezervasyonunda davet penceresi açılır');
  let n0 = nEv(); await safe('s-ev-create', { id: other.id });
  assert(nEv() === n0 && !So().events.some(e => e.booking === other.id), 'R5-A başka müşterinin rezervasyonuna son onayla etkinlik açılmaz'); close();
  const unpaid = mkBooking({ customer: 'm1', date: '2026-12-31', start: '21:00', pay: 'bekliyor' });
  await run('s-ev-new', { id: own.id }); n0 = nEv(); await safe('s-ev-create', { id: unpaid.id });
  assert(nEv() === n0, 'R5-A ödenmemiş rezervasyona etkinlik açılmaz'); close();
  const gone = await safe('s-ev-create', { id: 'yok-rezervasyon' });
  assert(!gone && nEv() === n0, 'R5-A bulunamayan rezervasyon hata vermeden reddedilir');
  await run('s-ev-new', { id: own.id }); await safe('s-ev-create', { id: own.id });
  assert(So().events.filter(e => e.booking === own.id).length === 1, 'R5-A geçerli durum: kendi, ödenmiş, başlamamış rezervasyona bir etkinlik açılır');
  await run('s-ev-new', { id: own.id }); n0 = nEv(); await safe('s-ev-create', { id: own.id }); close();
  assert(nEv() === n0, 'R5-A aynı rezervasyona ikinci etkinlik açılmaz');

  // ===== R5-B — eski grup seçimi
  const b2 = mkBooking({ customer: 'm1', date: '2027-01-02', start: '19:00' });
  await run('s-ev-new', { id: b2.id, group: 'g2' });
  assert(!!d.querySelector('#s-pick-g input[value="g2"]:checked'), 'R5-B hazırlık: Padel ikilisi seçili');
  memOf('g2', 'm1').status = 'cikarildi';
  n0 = nEv(); let err = await safe('s-ev-create', { id: b2.id });
  assert(!err && nEv() === n0, 'R5-B pencere açıkken gruptan çıkarılan, eski grup seçimiyle etkinlik ve grup daveti oluşturamaz');
  assert(/artık|güncel/i.test(d.body.textContent), 'R5-B geçersiz grup seçiminde açıklayıcı mesaj');
  close(); memOf('g2', 'm1').status = 'aktif';
  await run('s-ev-new', { id: b2.id, group: 'g2' });
  const g2copy = JSON.parse(JSON.stringify(grp('g2'))); So().groups = So().groups.filter(g => g.id !== 'g2');
  n0 = nEv(); err = await safe('s-ev-create', { id: b2.id });
  assert(!err, 'R5-B silinen grup seçimi hata (null) vermez'); assert(nEv() === n0, 'R5-B silinen grup seçimiyle etkinlik açılmaz');
  close(); So().groups.push(g2copy);
  // davet ekleme son onayı
  const b3 = mkBooking({ customer: 'm1', date: '2027-01-03', start: '19:00' }); const e3 = mkEvent(b3, [['u7', 'bekliyor']]);
  await run('s-ev-invite', { id: e3.id }); const cb = d.querySelector('#s-pick-g input[value="g2"]'); if (cb) cb.checked = true;
  memOf('g2', 'm1').status = 'ayrildi'; const ni = e3.invites.length;
  err = await safe('s-ev-invite-ok', { id: e3.id });
  assert(!err && e3.invites.length === ni, 'R5-B davet eklerken ayrıldığı grubun üyelerine davet gitmez'); close(); memOf('g2', 'm1').status = 'aktif';
  // üyelik/rol işlemleri
  await run('s-grp-decline', { id: 'g2' }); assert(memOf('g2', 'm1').status === 'aktif', 'R5-B reddet yalnız davetliye: aktif üye eski ekrandan reddedemez');
  await role('musteri:m3'); await run('s-grp-leave-ok', { id: 'g2' }); assert(memOf('g2', 'm3').status === 'davetli', 'R5-B ayrıl yalnız aktif üyeye: davetli ayrılamaz');
  await run('s-grp-leave', { id: 'g2' }); assert(!modal(), 'R5-B davetliye ayrıl penceresi açılmaz'); close();
  await role('musteri:m1');
  await run('s-grp-delete', { id: 'g2' }); assert(!modal(), 'R5-B sahip olmayana grubu sil penceresi açılmaz'); close();
  await run('s-grp-owner', { id: 'g2', p: 'm3' }); assert(!modal(), 'R5-B sahip olmayana sahiplik devri penceresi açılmaz'); close();
  memOf('g1', 'u8').status = 'ayrildi'; await run('s-grp-remove', { id: 'g1', p: 'u8' });
  assert(memOf('g1', 'u8').status === 'ayrildi', 'R5-B çıkarma yalnız aktif üye veya bekleyen davete: ayrılmış kişi değişmez');
  await run('s-grp-owner', { id: 'g1', p: 'u8' }); assert(!modal(), 'R5-B ayrılmış kişiye sahiplik devri penceresi açılmaz'); close();
  err = await safe('s-grp-leave', { id: 'yok-grup' }); assert(!err && !modal(), 'R5-B silinmiş grupta ayrıl hata vermez'); close();
  err = await safe('s-grp-delete', { id: 'yok-grup' }); assert(!err && !modal(), 'R5-B silinmiş grupta sil hata vermez'); close();
  err = await safe('s-grp-owner', { id: 'yok-grup', p: 'm2' }); assert(!err && !modal(), 'R5-B silinmiş grupta devir hata vermez'); close();

  // ===== R5-C — davet düğmesi görünürlüğü
  const sb = mkBooking({ customer: 'm1', date: '2026-12-28', start: '18:00' });
  clock('2026-12-28 17:00'); await nav('#/m/rezervasyon/' + sb.id); await rerender();
  assert(!!d.querySelector('[data-act="s-ev-new"][data-id="' + sb.id + '"]'), 'R5-C başlamadan önce Davet oluştur görünür');
  clock('2026-12-28 18:00'); await rerender();
  assert(!d.querySelector('[data-act="s-ev-new"][data-id="' + sb.id + '"]'), 'R5-C maç saati gelince Davet oluştur gizlenir');
  assert(/davet kapandı|başladı/i.test(ct()), 'R5-C başlamış rezervasyonda davetin neden kapalı olduğu yazar');
  const rs = w.OP.mHooks.resultSection(sb);
  assert(!/s-ev-new/.test(rs), 'R5-C sonuç ekranı: başlamış rezervasyonda davet düğmesi yok');
  assert(!/s-ev-new/.test(w.OP.mHooks.resultSection(other)), 'R5-C sonuç ekranı: başkasının rezervasyonunda davet düğmesi yok');
  const pend = mkBooking({ customer: 'm1', date: '2027-01-04', start: '19:00', pay: 'bekliyor', status: 'beklemede' });
  assert(!/s-ev-new/.test(w.OP.mHooks.resultSection(pend)), 'R5-C sonuç ekranı: ödenmemiş rezervasyonda davet düğmesi yok');
  assert(/etkinlik\//.test(w.OP.mHooks.resultSection(own)) && !/data-act="s-ev-new"/.test(w.OP.mHooks.resultSection(own)), 'R5-C sonuç ekranı: etkinliği olan rezervasyonda listeye gider');
  clock('2026-12-28 16:00');

  console.log('\nchecks:', okc, 'errors:', errors.length); errors.forEach(e => console.log('  ' + e)); console.log(errors.length ? 'FAILED' : 'ALL GOOD');
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e.stack, errors); process.exit(2); });
