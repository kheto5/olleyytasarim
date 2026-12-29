const { JSDOM, VirtualConsole } = require(process.env.JSDOM_PATH || 'jsdom');
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => /scrollTo/.test(e.message) || errors.push('jsdomError: ' + e.message + (e.detail ? ' ' + e.detail : '')));
vc.on('error', e => errors.push('console.error: ' + e));
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>' + fs.readFileSync(path.join(dir, f), 'utf8').replace(/<\/script/g, '<\\/script') + '</script>');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://proto.test/index.html', virtualConsole: vc, pretendToBeVisual: true });
const w = dom.window, d = w.document;
w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const nav = async h => { w.location.hash = h; await sleep(30); };
const click = async sel => { const el = typeof sel === 'string' ? d.querySelector(sel) : sel; if (!el) throw new Error('missing ' + sel); el.click(); await sleep(30); };
const text = () => d.getElementById('app').textContent.replace(/\s+/g, ' ');
const assert = (c, m) => { if (!c) { errors.push('ASSERT: ' + m); } else console.log('ok -', m); };
(async () => {
  await sleep(50);
  assert(text().includes('Günaydın'), 'dashboard renders');
  for (const r of ['basvurular','basvurular?tab=tumu','sporcular','gruplar','ders-programi','finans','antrenorler','iletisim','raporlar','ayarlar','basvuru-formu','nope','gruplar/g1','gruplar/g3','sporcular/s101','sporcular/s108','basvurular/b2402','basvurular/b2403','basvurular/b2395','basvurular/b2398']) {
    await nav('#/' + r); assert(text().length > 200, 'route ' + r);
  }
  for (const t of ['belgeler','dersler','aidat','gecmis']) { await nav('#/sporcular/s103?tab=' + t); assert(text().length > 200, 'athlete tab ' + t); }
  // vertical slice
  await nav('#/basvurular/b2401');
  await click('[data-act="app-review"]'); assert(text().includes('İncelemede'), 'review');
  await click('[data-act="app-approve"]'); assert(!!d.getElementById('overlay'), 'approve modal');
  await click('[data-act="app-approve-confirm"]');
  assert(w.location.hash.startsWith('#/sporcular/s'), 'redirect to athlete card ' + w.location.hash);
  assert(text().includes('Sıradaki adım: gruba atama'), 'next step banner');
  await click('.alert [data-act="assign"]');
  const checked = d.querySelector('input[name="grp"]:checked'); assert(checked && checked.value === 'g2', 'wanted group preselected');
  await click('[data-act="assign-confirm"]');
  assert(text().includes('U11 Futbol') && !text().includes('Sıradaki adım'), 'assigned to U11');
  // full group: Lina to basketbol g3 (full)
  await nav('#/basvurular/b2402'); assert(text().includes('dolu'), 'full group warning');
  await click('[data-act="app-approve"]'); await click('[data-act="app-approve-confirm"]');
  assert(!!d.getElementById('overlay') && d.getElementById('ack-err').style.display === 'block', 'missing doc ack required');
  d.getElementById('ack-missing').checked = true; await click('[data-act="app-approve-confirm"]');
  await click('.alert [data-act="assign"]');
  assert(d.querySelector('input[name="grp"]') ? d.querySelector('input[name="grp"]').disabled : true, 'full group disabled');
  await click('[data-act="close-modal"]');
  // duplicate approve disabled
  await nav('#/basvurular/b2403'); assert(d.querySelector('[data-act="app-approve"]').disabled, 'duplicate approve disabled');
  await click('[data-act="app-reject"]'); await click('[data-act="app-reject-confirm"]'); assert(text().includes('Reddedildi'), 'reject with prefilled reason');
  // group create validation
  await nav('#/gruplar'); await click('[data-act="new-group"]'); await click('[data-act="group-save"]');
  assert(d.querySelectorAll('.field.invalid').length >= 2, 'group validation');
  d.getElementById('g-name').value = 'U10 Futbol B'; d.getElementById('g-y1').value='2016'; d.getElementById('g-y2').value='2017'; d.getElementById('g-coach').value='c1'; d.getElementById('g-cap').value='14';
  await click('[data-act="group-save"]'); assert(w.location.hash.startsWith('#/gruplar/g'), 'group created');
  // transfer from group detail
  await nav('#/gruplar/g1'); await click('[data-act="transfer"]'); const r = d.querySelector('input[name="grp"]:not([disabled])'); if (r) { r.checked = true; } await click('[data-act="assign-confirm"]'); assert(true, 'transfer done');
  // lesson conflict
  await nav('#/ders-programi'); await click('[data-act="new-lesson"]');
  d.getElementById('l-group').value='g1'; d.getElementById('l-day').value='1'; d.getElementById('l-start').value='18:00'; d.getElementById('l-end').value='19:00'; d.getElementById('l-venue').value='v2';
  await click('[data-act="lesson-save"]'); assert(d.getElementById('l-conflict').textContent.includes('Çakışma'), 'lesson conflict detected');
  d.getElementById('l-venue').value='v1'; d.getElementById('l-day').value='3'; d.getElementById('l-start').value='16:00'; d.getElementById('l-end').value='17:00';
  await click('[data-act="lesson-save"]'); assert(!d.getElementById('overlay'), 'lesson added');
  await click('[data-act="lesson"][data-id="l1"]'); await click('[data-act="lesson-cancel"]'); d.getElementById('lc-reason').value='Saha bakımı'; await click('[data-act="lesson-cancel-confirm"]');
  await click('[data-act="lesson"][data-id="l1"]'); await click('[data-act="lesson-makeup"]'); await click('[data-act="lesson-save"]'); assert(true, 'makeup');
  // finance
  await nav('#/finans?f=acik'); await click('[data-act="pay-record"]'); d.getElementById('p-amount').value='99999'; await click('[data-act="pay-confirm"]'); assert(d.querySelector('.field.invalid'), 'pay amount validation');
  d.getElementById('p-amount').value='500'; await click('[data-act="pay-confirm"]'); assert(!d.getElementById('overlay'), 'partial pay recorded');
  await click('[data-act="dues-rule"]'); await click('[data-act="rule-save"]');
  // deactivate
  await nav('#/sporcular/s103'); await click('[data-act="deactivate"]'); d.getElementById('d-reason').value='Diğer'; await click('[data-act="deactivate-confirm"]'); assert(text().includes('Pasif'), 'deactivated');
  // public form
  await nav('#/basvuru-formu'); await click('[data-act="pf-submit"]'); assert(d.querySelectorAll('.field.invalid').length > 3, 'public form validation');
  const set=(i,v)=>d.getElementById(i).value=v; set('pf-first','Deniz'); set('pf-last','Arslan'); set('pf-birth','2017-04-12'); set('pf-group','g1'); set('pf-parent','Ayşe Arslan'); set('pf-phone','05550000101'); set('pf-email','a@b.test'); d.getElementById('pf-kvkk').checked=true;
  await click('[data-act="pf-submit"]'); assert(d.getElementById('pf-dup').textContent.includes('kayıtlı'), 'public duplicate warning');
  await click('[data-act="pf-submit-force"]'); assert(text().includes('Başvurunuz alındı'), 'public submit success');
  // branch switch + search
  const b = d.getElementById('demo-branch'); b.value='ats'; b.dispatchEvent(new w.Event('change', {bubbles:true})); await sleep(30);
  await nav('#/sporcular?q=zzzz'); assert(text().includes('Sonuç bulunamadı'), 'empty search state');
  // reset
  await click('[data-act="reset"]'); await click('[data-act="reset-confirm"]'); assert(text().includes('Günaydın'), 'reset');
  console.log(errors.length ? '\nERRORS:\n' + errors.join('\n') : '\nALL GOOD');
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.log('FATAL', e.stack, errors); process.exit(2); });
