/* D3 · Müşteri Olleyy app/web: mevcut keşif → tesis detay → müsaitlik → rezervasyon adımları korunur,
   sadakat programı ve avantajlar bu adımlara eklenir. Ödeme yalnız "Olleyy ile online öde" maketidir:
   kart bilgisi istenmez, tesiste ödeme seçeneği yoktur, otomatik ödeme yapılmaz. Oranlar ve fiyatlar örnektir. */
(function () {
  "use strict";
  var OP = window.OP, Y = OP.loy, esc = OP.esc;
  function L() { return OP.S.loy; }
  function me() { return Y.cust(OP.S.ui.customerId) || L().customers[0]; }
  function draft() { return OP.S.ui.draft || (OP.S.ui.draft = {}); }
  function wd(iso) { return (new Date(iso + "T12:00").getDay() + 6) % 7; }
  function dshort(iso) { return OP.DAYS_SHORT[wd(iso)] + " " + OP.dateTR(iso, { day: "numeric", month: "short" }); }
  function dlong(iso) { return OP.DAYS[wd(iso)] + ", " + OP.dateTR(iso, { day: "numeric", month: "long" }); }
  function fieldName(id) { var x = Y.fieldOf(id); return x ? x.x.name : id; }
  function myBookings() { return L().bookings.filter(function (b) { return b.customer === me().id; }); }
  function activeCoupons() { return Y.myCoupons(me().id).filter(function (c) { return c.status === "aktif" && c.expires >= OP.S.today; }); }
  var SLOTS = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00", "23:00"];

  function cshell(tab, title, sub, body, back) {
    var nav = [["", "⌕", "Keşfet"], ["rezervasyonlar", "▦", "Rezervasyonlarım"], ["avantajlar", "★", "Avantajlarım"], ["gruplar", "☷", "Gruplar"], ["favoriler", "♡", "Favoriler"]];
    var n = activeCoupons().length, sn = OP.mHooks ? OP.mHooks.navBadge() : 0;
    function link(x, cls) { var on = tab === x[0]; return '<a href="#/m' + (x[0] ? "/" + x[0] : "") + '" class="' + (on ? "active" : "") + '"' + (on ? ' aria-current="page"' : "") + ">" + (cls ? '<span class="ico" aria-hidden="true">' + x[1] + "</span>" : "") + (cls && x[0] === "rezervasyonlar" ? "Rezervasyon" : x[2]) + (x[0] === "avantajlar" && n ? '<span class="dotn y">' + n + "</span>" : "") + (x[0] === "gruplar" && sn ? '<span class="dotn">' + sn + "</span>" : "") + "</a>"; }
    return '<div class="cshell"><header class="ctop' + (back ? " has-back" : "") + '"><div class="in">' + (back ? '<a class="mback" href="' + back + '" aria-label="Geri">‹</a>' : "") + '<a class="logo" href="#/m" aria-label="Olleyy ana sayfa"><span class="word">olleyy</span></a><div class="mttl">' + esc(title) + (sub ? '<span class="sub">' + esc(sub) + "</span>" : "") + '</div><nav class="cnav" aria-label="Ana menü">' + nav.map(function (x) { return link(x); }).join("") + '</nav><span class="spacer dsk"></span><a class="cprof' + (tab === "profil" ? " active" : "") + '" href="#/m/profil" aria-label="Profilim: ' + esc(me().name) + '"><span class="avatar sm' + OP.avatarClass(me().id) + '" aria-hidden="true">' + esc(me().name.split(" ").map(function (x) { return x[0]; }).join("")) + '</span><span class="strong dsk">' + esc(me().name) + "</span></a></div></header>" +
      '<main class="cbody" id="content">' + body + '</main><nav class="mnav" aria-label="Alt menü">' + nav.map(function (x) { return link(x, true); }).join("") + "</nav></div>";
  }
  function progCard(f, opts) {
    var p = Y.visibleProgram(f.id); if (!p) return "";
    var n = Y.progOf(me().id, p.id), th = p.threshold;
    var state = p.status === "aktif" ? (n === th - 1 ? "Bir sonraki tamamlanan rezervasyonda kupon kazanırsınız" : (th - n) + " rezervasyon daha, kupon sizin") : (p.status === "butce" ? "Tesisin ödül bütçesi doldu; şu an yeni damga verilmiyor. Kazandığınız kuponlar geçerli." : "Program tesis tarafından duraklatıldı; ilerlemeniz korunur.");
    return '<section class="loy-card"><span class="lbl">Sadakat programı · ' + esc(f.name) + '</span><span class="big">' + esc(p.name) + "</span>" + (p.type === "damga" ? Y.stampsHtml(n, th) : "") + '<span class="small">' + esc(state) + "</span>" + (opts && opts.link ? '<a class="small strong" href="#/m/tesis/' + f.id + '#kosullar">Koşullar</a>' : "") + "</section>";
  }
  function terms(p) {
    return '<ul class="small" style="margin:0;padding-left:18px;color:var(--ink-700);display:flex;flex-direction:column;gap:4px"><li>' + (p.type === "damga" ? p.threshold + " tamamlanan rezervasyonda " : "Uygun rezervasyonda ") + esc(Y.rewardText(p)) + ".</li><li>Geçerli: " + esc(p.scope.fields.map(fieldName).join(", ")) + " · " + esc(Y.whenLabel(p.scope)) + ". Rezervasyonun başlangıcı ve bitişi bu saatlerde olmalı.</li><li>Program dönemi: " + OP.dateTR(p.start) + " – " + OP.dateTR(p.end) + ".</li><li>Yalnız Olleyy ile online ödenen ve tesisin tamamlandı olarak işaretlediği rezervasyon sayılır.</li><li>İptal, gelmedi ve iade edilen rezervasyon sayılmaz; iade edilen rezervasyonun damgası geri alınır.</li><li>Kupon " + p.validityDays + " gün geçerlidir, yalnız bu tesiste kullanılır; rezervasyon tarihinin ayında en fazla " + p.maxPerMonth + " ödül kullanılır.</li><li>Kural değişirse kazandığınız kupon, verildiği andaki şartlarla geçerli kalır.</li><li>İndirimi tesis karşılar. Program " + OP.dateTR(p.end) + " tarihine kadar sürer.</li></ul>";
  }

  /* Keşfet (mevcut ekran + sadakat rozeti) */
  function viewHome(q) {
    var sport = q.spor || "tumu", fs = L().facilities.filter(function (f) { return sport === "tumu" || f.sports.indexOf(sport) >= 0; });
    var cs = activeCoupons();
    var chips = [["tumu", "Tümü"], ["Futbol", "Halı saha"], ["Padel", "Padel"]].map(function (c) { return '<button class="chip" aria-pressed="' + (c[0] === sport) + '" data-act="nav" data-href="#/m?spor=' + c[0] + '">' + c[1] + "</button>"; }).join("");
    var body = '<div class="row wrap" style="align-items:flex-end"><div style="flex:1"><h1>Merhaba ' + esc(me().name.split(" ")[0]) + '</h1><div class="muted">İstanbul · bu hafta</div></div><label class="search" style="display:flex;max-width:320px;flex:1"><span aria-hidden="true">⌕</span><span class="sr-only">Tesis ara</span><input type="search" placeholder="Tesis veya semt ara" aria-label="Tesis ara"></label></div>' +
      (cs.length ? '<a class="alert alert-success" href="#/m/avantajlar" style="text-decoration:none"><span class="ai">★</span><div><b>' + cs.length + " kullanılabilir kuponunuz var.</b> " + esc(Y.couponFace(cs[0])) + " indirim · " + esc(Y.fac(cs[0].facility).name) + " · son gün " + OP.dateTR(cs[0].expires, { day: "numeric", month: "long" }) + "</div></a>" : "") +
      '<div class="chips" role="group" aria-label="Spor">' + chips + '</div><div class="grid g-3">' + fs.map(function (f) {
        var p = Y.visibleProgram(f.id), padel = f.sports.length === 1 && f.sports[0] === "Padel";
        var min = Math.min.apply(null, f.fields.map(function (x) { return x.price; }));
        return '<a class="card card-pad fac-card" href="#/m/tesis/' + f.id + '"><div class="fac-img' + (padel ? " padel" : "") + '"><span>' + esc(f.sports.join(" · ")) + '</span></div><div class="row"><div class="strong" style="flex:1">' + esc(f.name) + "</div>" + (me().favorites && me().favorites.indexOf(f.id) >= 0 ? '<span aria-label="Favori">♥</span>' : "") + '</div><div class="small muted">' + esc(f.area) + " · " + OP.money(min) + "’den başlayan saatlik ücret</div>" + (p && p.status === "aktif" ? '<span class="badge b-brand" style="align-self:flex-start">★ Sadakat programı</span><span class="small">' + esc(p.name) + "</span>" : "") + "</a>";
      }).join("") + "</div>";
    return cshell("", "Keşfet", "", body);
  }

  /* Tesis detay (LOY-04) */
  function viewFacility(fid) {
    var f = Y.fac(fid); if (!f) return viewHome({});
    var ps = L().programs.filter(function (p) { return p.facility === fid && p.status !== "bitti" && p.status !== "taslak"; });
    var fav = (me().favorites || []).indexOf(fid) >= 0, padel = f.sports.length === 1 && f.sports[0] === "Padel";
    var left = '<div class="fac-img' + (padel ? " padel" : "") + '" style="height:180px"><span>Örnek görsel</span></div><div class="row"><h1 style="flex:1">' + esc(f.name) + '</h1><button class="btn btn-secondary btn-sm" data-act="m-fav" data-id="' + fid + '" aria-pressed="' + fav + '">' + (fav ? "♥ Favoride" : "♡ Favorile") + '</button></div><div class="muted">' + esc(f.area) + " · Açık " + esc(f.open) + "</div><p style=\"margin:0\">" + esc(f.desc) + '</p><h2 class="sec">Sahalar</h2><section class="card"><div class="list">' + f.fields.map(function (x) { return '<div class="li"><div class="grow"><div class="strong">' + esc(x.name) + '</div><div class="small muted">' + esc(x.sport) + ' · 60 dk</div></div><span class="strong">' + OP.money(x.price) + "</span></div>"; }).join("") + '</div></section><p class="small muted" style="margin:0">Saatlik ücretler örnek değerdir.</p>';
    var right = '<div class="stack sticky-side">' + (ps.length ? ps.map(function (p) { return p.id === (Y.visibleProgram(fid) || {}).id ? progCard(f) : '<section class="card card-pad stack"><div class="row"><span class="strong" style="flex:1">' + esc(p.name) + "</span>" + (p.status === "butce" ? '<span class="badge b-danger">Bütçe doldu</span>' : '<span class="badge b-warning">Duraklatıldı</span>') + '</div><div class="small muted">' + esc(Y.rewardText(p)) + " · " + esc(p.scope.fields.map(fieldName).join(", ")) + " · " + esc(Y.whenLabel(p.scope)) + '</div><div class="small">' + (p.status === "butce" ? "Tesisin bu program için ayırdığı bütçe doldu. Yeni kupon verilmiyor." : "Program şu an duraklatıldı.") + "</div></section>"; }).join("") + '<section class="card card-pad stack" id="kosullar"><div class="row"><span class="strong" style="flex:1">Sadakat koşulları</span>' + Y.sample() + "</div>" + terms(Y.visibleProgram(fid) || ps[0]) + "</section>" : '<section class="card card-pad"><div class="strong">Bu tesiste sadakat programı yok</div><div class="small muted">Rezervasyonunuz normal şekilde yapılır.</div></section>') +
      '<button class="btn btn-primary" data-act="m-start" data-id="' + fid + '">Müsaitliğe bak</button></div>';
    return cshell("", f.name, f.area, '<div class="cgrid"><div class="stack">' + left + "</div>" + right + "</div>", "#/m");
  }

  /* Müsaitlik: tarih → saha → saat */
  function viewSlots() {
    var d = draft(), f = Y.fac(d.facility); if (!f) return viewHome({});
    if (!d.date) d.date = OP.S.today;
    if (!d.field) d.field = f.fields[0].id;
    var days = []; for (var i = 0; i < 7; i++) days.push(Y.addDays(OP.S.today, i));
    var x = Y.fieldOf(d.field).x, p = Y.activePrograms(f.id).filter(function (q) { return q.scope.fields.indexOf(d.field) >= 0; })[0] || Y.activeProgram(f.id), inScope = p && p.scope.fields.indexOf(d.field) >= 0, slotWhy = p && d.slot ? Y.earnCheck({ facility: f.id, field: d.field, date: d.date, start: d.slot }, p, true) : null;
    var rb = d.rebook ? Y.booking(d.rebook) : null;
    var body = (rb ? '<div class="alert alert-info"><span class="ai">↻</span><div><b>Tekrar rezervasyon:</b> önceki ' + esc(dlong(rb.date)) + " " + rb.start + ", " + esc(fieldName(rb.field)) + ". Aynı gün ve saati önerdik; müsaitliği ve güncel fiyatı kontrol edip yeniden seçin. Otomatik ödeme yapılmaz.</div></div>" : "") +
      '<h2 class="sec">Tarih</h2><div class="day-chips" role="group" aria-label="Tarih">' + days.map(function (dd) { return '<button aria-pressed="' + (dd === d.date) + '" data-act="m-day" data-v="' + dd + '">' + (dd === OP.S.today ? "Bugün" : OP.DAYS_SHORT[wd(dd)]) + '<span class="d">' + OP.dateTR(dd, { day: "numeric", month: "short" }) + "</span></button>"; }).join("") + "</div>" +
      '<h2 class="sec">Saha</h2><div class="chips" role="group" aria-label="Saha">' + f.fields.map(function (y) { return '<button class="chip" aria-pressed="' + (y.id === d.field) + '" data-act="m-field" data-v="' + y.id + '">' + esc(y.name) + " · " + OP.money(y.price) + "</button>"; }).join("") + "</div>" +
      (p ? '<div class="small ' + (inScope && !slotWhy ? "" : "muted") + '">' + (!inScope ? "Bu saha sadakat programına dahil değil; damga kazandırmaz." : slotWhy ? "Seçilen saat damga kazandırmaz: " + esc(slotWhy) + "." : "★ Bu saha “" + esc(p.name) + "” programına dahil · " + esc(Y.whenLabel(p.scope))) + "</div>" : "") +
      '<h2 class="sec">Saat (60 dk)</h2><div class="slot-grid" role="group" aria-label="Saat">' + SLOTS.map(function (t) { var taken = L().slotsTaken[Y.slotKey(f.id, d.field, d.date, t)]; return '<button class="slot" aria-pressed="' + (d.slot === t) + '" data-act="m-slot" data-v="' + t + '"' + (taken ? " disabled" : "") + ">" + t + "<small>" + (taken ? "Dolu" : OP.money(x.price)) + "</small></button>"; }).join("") + "</div>" +
      '<div class="sticky-foot" style="bottom:' + "76px" + '"><div class="grow">' + (d.slot ? esc(dshort(d.date)) + " " + d.slot + " · " + esc(x.name) + "<br>" + OP.money(x.price) : "Bir saat seçin") + '</div><button class="btn btn-primary" data-act="m-summary"' + (d.slot ? "" : " disabled") + ">Devam</button></div>";
    return cshell("", "Saat seç", f.name, '<div style="max-width:760px;display:flex;flex-direction:column;gap:14px">' + body + "</div>", "#/m/tesis/" + f.id);
  }

  /* Rezervasyon özeti: uygun avantaj seçimi (LOY-05) */
  function viewSummary() {
    var d = draft(), f = Y.fac(d.facility); if (!f || !d.slot) return viewHome({});
    Y.myCoupons(me().id).forEach(function (c) { if (c.status === "ayrildi" && !c.booking) c.status = "aktif"; });
    var x = Y.fieldOf(d.field).x, cs = Y.myCoupons(me().id).filter(function (c) { return c.status !== "kullanildi" && c.status !== "geri"; });
    var checks = cs.map(function (c) { return { c: c, r: Y.couponCheck(c, d) }; });
    var ok = checks.filter(function (k) { return k.r.ok; }), bad = checks.filter(function (k) { return !k.r.ok; });
    if (d.coupon && !ok.some(function (k) { return k.c.id === d.coupon; })) d.coupon = null;
    if (d.coupon === undefined && ok.length) d.coupon = ok[0].c.id;
    var sel = ok.filter(function (k) { return k.c.id === d.coupon; })[0], disc = sel ? sel.r.disc : 0;
    var bk = { facility: f.id, field: d.field, date: d.date, start: d.slot };
    var progs = Y.activePrograms(f.id), earnLines = progs.map(function (p) { var w = Y.earnCheck(bk, p, true), n = Y.progOf(me().id, p.id); return w ? (p.scope.fields.indexOf(d.field) >= 0 ? "“" + p.name + "”: damga yok, " + w.charAt(0).toLocaleLowerCase("tr-TR") + w.slice(1) + "." : "") : "“" + p.name + "”: tamamlanınca 1 damga, " + n + "/" + p.threshold + " → " + (n + 1) + "/" + p.threshold + (n + 1 >= p.threshold ? " ve yeni kupon" : "") + "."; }).filter(Boolean);
    var p = Y.activeProgram(f.id), inScope = p && p.scope.fields.indexOf(d.field) >= 0, n = p ? Y.progOf(me().id, p.id) : 0;
    var earn = earnLines.length ? earnLines.join(" ") : (progs.length ? "Bu saha programa dahil değil; damga kazandırmaz." : Y.visibleProgram(f.id) ? "Program şu an yeni damga vermiyor." : "Bu tesiste sadakat programı yok.");
    var adv = '<section class="card card-pad stack"><div class="row"><span class="strong" style="flex:1">Avantajlarım</span>' + (ok.length ? '<span class="badge b-success">' + ok.length + " uygun</span>" : "") + '</div><div class="adv-list" role="radiogroup" aria-label="Avantaj seçimi">' +
      ok.map(function (k) { return '<label class="radio-card"><input type="radio" name="adv" value="' + k.c.id + '" data-act="m-adv"' + (d.coupon === k.c.id ? " checked" : "") + '><span class="rc-body"><span class="strong">' + esc(Y.couponFace(k.c)) + " indirim · −" + OP.money(k.r.disc) + '</span><span class="small muted">' + esc(Y.prog(k.c.program).name) + " · son gün " + OP.dateTR(k.c.expires, { day: "numeric", month: "long" }) + " · sürüm " + k.c.terms.version + " şartları</span>" + (k.r.note ? '<span class="small" style="color:var(--info-600);font-weight:700">' + esc(k.r.note) + "</span>" : "") + "</span></label>"; }).join("") +
      '<label class="radio-card"><input type="radio" name="adv" value="" data-act="m-adv"' + (!d.coupon ? " checked" : "") + '><span class="rc-body"><span class="strong">Avantaj kullanmadan devam et</span>' + (ok.length ? '<span class="small muted">Kupon sonraki rezervasyon için saklanır</span>' : "") + "</span></label>" +
      (bad.length ? '<div class="small strong muted" style="margin-top:4px">Bu rezervasyonda kullanılamayan</div>' + bad.map(function (k) { return '<div class="radio-card disabled" aria-disabled="true"><input type="radio" disabled aria-label="Kullanılamaz"><span class="rc-body"><span class="strong">' + esc(Y.couponFace(k.c)) + " indirim · " + esc(Y.fac(k.c.facility).name) + '</span><span class="why">' + esc(k.r.why) + "</span></span></div>"; }).join("") : "") +
      '</div><div class="small muted">' + esc(earn) + "</div></section>";
    var sum = '<section class="pay-sheet sticky-side"><div class="small muted strong">Rezervasyon özeti</div><dl class="kv"><dt>Tesis</dt><dd>' + esc(f.name) + "</dd><dt>Saha</dt><dd>" + esc(x.name) + "</dd><dt>Tarih</dt><dd>" + esc(dlong(d.date)) + "</dd><dt>Saat</dt><dd>" + d.slot + "–" + String(Number(d.slot.slice(0, 2)) + 1).padStart(2, "0") + ':00</dd></dl><div class="price-lines"><div class="pl"><span>Saha ücreti</span><span>' + OP.money(x.price) + "</span></div>" + (disc ? '<div class="pl disc"><span>Sadakat indirimi</span><span>−' + OP.money(disc) + "</span></div>" : "") + '<div class="pl total"><span>Toplam</span><span>' + OP.money(x.price - disc) + '</span></div></div><button class="btn btn-primary" data-act="m-checkout">Olleyy ile online öde</button><div class="small muted">Ödeme yalnız Olleyy üzerinden online alınır; tesiste ödeme seçeneği yoktur.</div></section>';
    return cshell("", "Rezervasyon özeti", f.name, '<div class="cgrid"><div class="stack">' + adv + "</div>" + sum + "</div>", "#/m/saat");
  }

  /* Ödeme maketi */
  function viewPay() {
    var d = draft(); if (!d.slot) return viewHome({});
    var f = Y.fac(d.facility), x = Y.fieldOf(d.field).x, c = d.coupon ? Y.coupon(d.coupon) : null, disc = d.disc || 0;
    var body = '<section class="pay-sheet"><div class="small muted strong">Olleyy ödeme</div><dl class="kv"><dt>Rezervasyon</dt><dd>' + esc(f.name) + " · " + esc(x.name) + "</dd><dt>Zaman</dt><dd>" + esc(dshort(d.date)) + " " + d.slot + "</dd>" + (c ? "<dt>Avantaj</dt><dd>" + esc(Y.couponFace(c)) + ' kupon · <span class="badge b-info">Bu ödeme için ayrıldı</span></dd>' : "") + '</dl><div class="row"><span class="muted" style="flex:1">Ödenecek tutar</span><span class="total">' + OP.money(x.price - disc) + "</span></div></section>" +
      '<div class="alert alert-demo"><span class="ai">🔒</span><div><b>Maket ödeme adımı.</b> Üründe kart bilgileri Olleyy’nin ödeme sağlayıcısının güvenli sayfasında girilir. Bu prototip kart bilgisi istemez ve gerçek ödeme almaz. Sonucu aşağıdan seçin.</div></div>' +
      '<button class="btn btn-primary" data-act="m-pay" data-r="basarili">Ödemeyi tamamla (başarılı sonuç)</button><button class="btn btn-secondary" data-act="m-pay" data-r="basarisiz">Başarısız sonucu göster</button><button class="btn btn-ghost" data-act="m-pay" data-r="iptal">Vazgeç</button>';
    return cshell("", "Olleyy ile öde", f.name, '<div style="max-width:560px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:12px">' + body + "</div>", "#/m/ozet");
  }
  function viewResult(q) {
    var a = (L().attempts || []).filter(function (x) { return x.ref === q.ref; })[0]; if (!a) return viewBookings({});
    var b = a.booking ? Y.booking(a.booking) : null, body;
    if (a.status === "basarili") body = '<div class="result ok"><div class="ri" aria-hidden="true">✓</div><h1>Rezervasyonunuz onaylandı</h1><div>' + esc(Y.fac(b.facility).name) + " · " + esc(fieldName(b.field)) + "<br>" + esc(dlong(b.date)) + " " + b.start + '</div><div style="font-size:24px;font-weight:800">' + OP.money(b.price - b.discount) + "</div>" + (b.discount ? '<span class="badge b-success">Sadakat kuponu kullanıldı · −' + OP.money(b.discount) + "</span>" : "") + '<div class="small muted">Ödeme referansı ' + esc(a.ref) + ". Maç bitince tesis rezervasyonu tamamlandı olarak işaretler; uygunsa damganız o zaman eklenir.</div>" + (OP.mHooks ? OP.mHooks.resultSection(b) : "") + "<a class=\"btn btn-primary\" href=\"#/m/rezervasyonlar\">Rezervasyonlarım</a></div>";
    else if (a.status === "basarisiz") body = '<div class="result bad"><div class="ri" aria-hidden="true">!</div><h1>Ödeme alınamadı</h1><div>Banka onayı alınamadı (demo). Rezervasyon oluşmadı, saat sizin için tutulmadı.</div>' + (a.coupon ? '<span class="badge b-info">Ayrılan kuponunuz geri yüklendi</span>' : "") + '<button class="btn btn-primary" data-act="m-retry">Tekrar dene</button><a class="btn btn-ghost" href="#/m">Keşfete dön</a></div>';
    else body = '<div class="result neutral"><div class="ri" aria-hidden="true">×</div><h1>Ödemeden vazgeçtiniz</h1><div>Rezervasyon oluşmadı.' + (a.coupon ? " Kuponunuz kullanılmadı." : "") + '</div><a class="btn btn-primary" href="#/m/ozet">Özete dön</a></div>';
    return cshell("rezervasyonlar", "Sonuç", "", '<div class="card" style="max-width:560px;width:100%;margin:0 auto">' + body + "</div>");
  }

  /* Rezervasyonlarım ve tekrar rezervasyon (LOY-06, LOY-08) */
  function effectLine(b) {
    var es = L().events.filter(function (e) { return e.booking === b.id; }), last = es[es.length - 1];
    if (b.status === "onaylandi") { return Y.activePrograms(b.facility).some(function (p) { return !Y.earnCheck(b, p, true); }) ? "★ Tamamlanınca 1 damga" : ""; }
    if (!last) return "";
    return { damga: "★ Damga kazandınız (" + last.note + ")", odul: "★ Kupon kazandınız", kullanim: "Kupon kullanıldı", geri: "Damga geri alındı (iade)", yok: last.note, serbest: last.note }[last.type] || last.note;
  }
  function bookingCard(b) {
    var up = b.status === "onaylandi";
    return '<section class="card card-pad stack" style="gap:8px"><div class="row"><a class="strong" style="flex:1;color:inherit;text-decoration:none" href="#/m/rezervasyon/' + b.id + '">' + esc(Y.fac(b.facility).name) + "</a>" + Y.bkBadge(b) + '</div><div class="small muted">' + esc(dshort(b.date)) + " " + b.start + " · " + esc(fieldName(b.field)) + " · " + OP.money(b.price - b.discount) + "</div>" + (effectLine(b) ? '<div class="small">' + esc(effectLine(b)) + "</div>" : "") + (OP.mHooks ? OP.mHooks.cardLine(b) : "") +
      '<div class="row wrap">' + (up ? '<button class="btn btn-secondary btn-sm" data-act="m-cancel" data-id="' + b.id + '">İptal et</button>' + (b.date <= OP.S.today ? '<button class="btn btn-ghost btn-sm" data-act="m-demo-play" data-id="' + b.id + '" title="Yalnız demo: üründe tesis işaretler">Demo: maç oynandı</button>' : "") : '<button class="btn btn-secondary btn-sm" data-act="m-rebook" data-id="' + b.id + '">↻ Tekrar rezervasyon</button>') + "</div></section>";
  }
  function viewBookings(q) {
    var tab = q.tab || "yaklasan", bs = myBookings();
    var up = bs.filter(function (b) { return b.status === "onaylandi"; }).sort(function (a, b) { return (a.date + a.start) < (b.date + b.start) ? -1 : 1; });
    var past = bs.filter(function (b) { return b.status !== "onaylandi"; }).sort(function (a, b) { return (a.date + a.start) < (b.date + b.start) ? 1 : -1; });
    var list = tab === "gecmis" ? past : up;
    var tabs = '<div class="tabs" role="tablist" aria-label="Rezervasyonlar"><button role="tab" aria-selected="' + (tab !== "gecmis") + '" data-act="nav" data-href="#/m/rezervasyonlar?tab=yaklasan">Yaklaşan<span class="n">' + up.length + '</span></button><button role="tab" aria-selected="' + (tab === "gecmis") + '" data-act="nav" data-href="#/m/rezervasyonlar?tab=gecmis">Geçmiş<span class="n">' + past.length + "</span></button></div>";
    return cshell("rezervasyonlar", "Rezervasyonlarım", "", '<h1 class="dsk">Rezervasyonlarım</h1>' + tabs + (list.length ? '<div class="grid g-2">' + list.map(bookingCard).join("") + "</div>" : '<div class="card">' + OP.emptyBox("▦", tab === "gecmis" ? "Geçmiş rezervasyon yok" : "Yaklaşan rezervasyon yok", "", '<a class="btn btn-primary" href="#/m">Tesis keşfet</a>') + "</div>"));
  }
  function viewBooking(id) {
    var b = Y.booking(id); if (!b || b.customer !== me().id) return viewBookings({});
    var es = L().events.filter(function (e) { return e.booking === b.id; });
    return cshell("rezervasyonlar", "Rezervasyon", Y.fac(b.facility).name, '<div class="cgrid"><div class="stack">' + bookingCard(b) + '<section class="card card-pad stack"><span class="strong">Durum geçmişi</span><ul class="timeline"><li><div>Olleyy ile online ödendi · ' + OP.money(b.price - b.discount) + "</div></li>" + (b.discount ? '<li class="gift"><div>Sadakat kuponu kullanıldı · −' + OP.money(b.discount) + "</div></li>" : "") + es.filter(function (e) { return e.type !== "kullanim"; }).map(function (e) { return '<li class="' + Y.EVT[e.type][2] + '"><div>' + esc(e.note) + '</div><div class="small muted">' + esc(e.at) + "</div></li>"; }).join("") + (b.status === "iptal" ? '<li class="neg"><div>İptal edildi, ödeme iade edildi</div></li>' : "") + "</ul></section></div><div class=\"stack\">" + (OP.mHooks ? OP.mHooks.bookingSection(b) : "") + (progCard(Y.fac(b.facility)) || "") + "</div></div>", "#/m/rezervasyonlar");
  }

  /* Avantajlarım (LOY-03, LOY-04) */
  function viewAdvantages(q) {
    var cs = Y.myCoupons(me().id), act = cs.filter(function (c) { return c.status === "aktif" && c.expires >= OP.S.today; }), old = cs.filter(function (c) { return act.indexOf(c) < 0; });
    var facs = L().facilities.filter(function (f) { return Y.visibleProgram(f.id) && (myBookings().some(function (b) { return b.facility === f.id; }) || (me().favorites || []).indexOf(f.id) >= 0); });
    var es = L().events.filter(function (e) { return e.customer === me().id; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    var fresh = q.yeni ? Y.coupon(q.yeni) : null;
    var stl = { kullanildi: "Kullanıldı", suresi: "Süresi doldu", geri: "Geri alındı (iade)", ayrildi: "Ayrıldı" };
    function coup(c, off) { var p = Y.prog(c.program), t = c.terms, lim = Y.usedThisMonth(me().id) >= t.maxPerMonth; return '<div class="coupon' + (off ? " off" : "") + '"><div class="cv">' + esc(Y.couponFace(c)) + "<small>indirim</small></div><div class=\"cb\"><span class=\"strong\">" + esc(Y.fac(c.facility).name) + '</span><span class="small muted">' + esc(t.fields.map(fieldName).join(", ")) + " · " + esc(Y.whenLabel(t)) + (c.cap ? " · en fazla " + OP.money(c.cap) : "") + " · sürüm " + t.version + " şartları" + (c.fromBooking ? " · " + c.fromBooking.toUpperCase() + " ile kazanıldı" : "") + '</span><span class="small">' + (off ? esc(stl[c.status] || "Kullanılamaz") + " · " + OP.dateTR(c.expires, { day: "numeric", month: "long" }) : "Son kullanım " + OP.dateTR(c.expires, { day: "numeric", month: "long", year: "numeric" })) + "</span>" + (!off && lim ? '<span class="small" style="color:var(--warning-700);font-weight:700">' + esc(Y.monthName(Y.month())) + " için " + t.maxPerMonth + " ödül kullandınız; sonraki ayın tarihlerinde kullanılabilir</span>" : "") + (!off ? '<a class="btn btn-primary btn-sm" style="align-self:flex-start" href="#" data-act="m-start" data-id="' + c.facility + '">Rezervasyonda kullan</a>' : "") + "</div></div>"; }
    var body = (fresh ? '<div class="alert alert-success"><span class="ai">★</span><div><b>Tebrikler, kupon kazandınız!</b> ' + esc(Y.fac(fresh.facility).name) + " · sonraki rezervasyonunuzda " + esc(Y.couponFace(fresh)) + " indirim (en fazla " + OP.money(fresh.cap) + ").</div></div>" : "") +
      '<h1 class="dsk">Avantajlarım</h1><div class="cgrid"><div class="stack"><h2 class="sec">Kullanılabilir kuponlar</h2>' + (act.length ? act.map(function (c) { return coup(c, false); }).join("") : '<div class="card">' + OP.emptyBox("★", "Kullanılabilir kupon yok", "Tamamlanan uygun rezervasyonlarla damga toplayın.") + "</div>") +
      '<h2 class="sec">Kazanım ve kullanım geçmişi</h2><section class="card"><div class="list">' + (es.length ? es.map(function (e) { return '<div class="li"><div class="grow"><div>' + esc(e.note) + '</div><div class="small muted">' + esc(e.at) + " · " + esc(Y.fac(Y.prog(e.program).facility).name) + "</div></div>" + Y.evBadge(e) + "</div>"; }).join("") : OP.emptyBox("★", "Henüz hareket yok", "")) + "</div></section>" +
      (old.length ? '<h2 class="sec">Geçmiş kuponlar</h2>' + old.map(function (c) { return coup(c, true); }).join("") : "") + '</div><div class="stack sticky-side"><h2 class="sec">Programlarım</h2>' + (facs.length ? facs.map(function (f) { return progCard(f, { link: true }); }).join("") : '<div class="card card-pad small muted">Rezervasyon yaptığınız tesislerde sadakat programı yok.</div>') + '<p class="small muted" style="margin:0">Damga yalnız Olleyy ile online ödenen ve tamamlanan rezervasyonlarda eklenir. Oranlar örnektir.</p></div></div>';
    return cshell("avantajlar", "Avantajlarım", "", body);
  }

  /* Favoriler ve geçmişten yeniden rezervasyon (LOY-08) */
  function viewFavorites() {
    var favs = (me().favorites || []).map(Y.fac).filter(Boolean);
    var seen = {}, recent = myBookings().filter(function (b) { return b.status === "tamamlandi"; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }).filter(function (b) { var k = b.facility + b.field + b.start; if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 3);
    return cshell("favoriler", "Favoriler", "", '<h1 class="dsk">Favoriler</h1><div class="cgrid"><div class="stack"><h2 class="sec">Favori tesisler</h2>' + (favs.length ? favs.map(function (f) { var p = Y.visibleProgram(f.id); return '<section class="card card-pad row"><div class="grow" style="flex:1"><a class="strong" href="#/m/tesis/' + f.id + '">' + esc(f.name) + '</a><div class="small muted">' + esc(f.area) + "</div>" + (p ? '<div class="small">★ ' + esc(p.name) + (p.type === "damga" ? " · " + Y.progOf(me().id, p.id) + "/" + p.threshold : "") + "</div>" : "") + '</div><button class="btn btn-primary btn-sm" data-act="m-start" data-id="' + f.id + '">Rezervasyon yap</button></section>'; }).join("") : '<div class="card">' + OP.emptyBox("♡", "Favori tesis yok", "Tesis detayında ♡ ile ekleyin.") + "</div>") +
      '</div><div class="stack"><h2 class="sec">Son oynadıklarım</h2>' + (recent.length ? recent.map(function (b) { return '<section class="card card-pad stack" style="gap:6px"><div class="strong">' + esc(Y.fac(b.facility).name) + '</div><div class="small muted">' + esc(OP.DAYS[wd(b.date)]) + " " + b.start + " · " + esc(fieldName(b.field)) + '</div><button class="btn btn-secondary btn-sm" style="align-self:flex-start" data-act="m-rebook" data-id="' + b.id + '">↻ Aynı saha ve saati öner</button></section>'; }).join("") : '<div class="card card-pad small muted">Tamamlanan rezervasyon yok.</div>') + "</div></div>");
  }

  OP.cshell = cshell;
  OP.routes.m = function (p, q) {
    var s = p[1], html;
    if (!s) html = viewHome(q);
    else if (s === "tesis") html = viewFacility(p[2]);
    else if (s === "saat") html = viewSlots();
    else if (s === "ozet") html = viewSummary();
    else if (s === "odeme") html = viewPay();
    else if (s === "sonuc") html = viewResult(q);
    else if (s === "rezervasyonlar") html = viewBookings(q);
    else if (s === "rezervasyon") html = viewBooking(p[2]);
    else if (s === "avantajlar") html = viewAdvantages(q);
    else if (s === "favoriler") html = viewFavorites();
    else if (OP.mRoutes && OP.mRoutes[s]) html = OP.mRoutes[s](p[2], q);
    else html = viewHome(q);
    return { html: html, title: "Olleyy" };
  };

  var A = OP.actions;
  function nextSameWeekday(iso) { for (var i = 0; i < 7; i++) { var d = Y.addDays(OP.S.today, i); if (wd(d) === wd(iso)) return d; } return OP.S.today; }
  A["m-start"] = function (el) { OP.S.ui.draft = { facility: el.dataset.id }; OP.save(); OP.go("#/m/saat"); };
  A["m-fav"] = function (el) { var m = me(), f = m.favorites = m.favorites || [], i = f.indexOf(el.dataset.id); if (i >= 0) f.splice(i, 1); else f.push(el.dataset.id); OP.save(); OP.render(); OP.toast(i >= 0 ? "Favorilerden çıkarıldı" : "Favorilere eklendi"); };
  A["m-day"] = function (el) { var d = draft(); d.date = el.dataset.v; if (d.slot && L().slotsTaken[Y.slotKey(d.facility, d.field, d.date, d.slot)]) d.slot = null; OP.save(); OP.render(); };
  A["m-field"] = function (el) { var d = draft(); d.field = el.dataset.v; if (d.slot && L().slotsTaken[Y.slotKey(d.facility, d.field, d.date, d.slot)]) d.slot = null; OP.save(); OP.render(); };
  A["m-slot"] = function (el) { draft().slot = el.dataset.v; OP.save(); OP.render(); };
  A["m-summary"] = function () { var d = draft(); if (!d.slot) return; delete d.coupon; OP.save(); OP.go("#/m/ozet"); };
  A["m-adv"] = function (el) { draft().coupon = el.value || null; OP.save(); OP.render(); };
  A["m-checkout"] = function () {
    var d = draft();
    if (L().slotsTaken[Y.slotKey(d.facility, d.field, d.date, d.slot)]) { OP.toast("Bu saat az önce doldu, başka saat seçin", "err"); OP.go("#/m/saat"); return; }
    d.disc = 0;
    if (d.coupon) { var c = Y.coupon(d.coupon), r = Y.couponCheck(c, d); if (!r.ok) { OP.toast(r.why, "err"); d.coupon = null; OP.render(); return; } c.status = "ayrildi"; d.disc = r.disc; }
    OP.save(); OP.go("#/m/odeme");
  };
  A["m-pay"] = function (el) {
    var d = draft(), r = el.dataset.r, x = Y.fieldOf(d.field).x, c = d.coupon ? Y.coupon(d.coupon) : null;
    var ref = "OLY-" + (++OP.S.ui.seq), at = { ref: ref, status: r, coupon: d.coupon || null, at: OP.nowStamp() };
    L().attempts = L().attempts || [];
    if (r === "basarili") {
      var b = { id: "r" + (++L().seq), facility: d.facility, field: d.field, customer: me().id, date: d.date, start: d.slot, end: String(Number(d.slot.slice(0, 2)) + 1).padStart(2, "0") + ":00", price: x.price, discount: d.disc || 0, coupon: d.coupon || null, pay: "odendi", status: "onaylandi" };
      if (d.group) b.groupHint = d.group;
      L().bookings.push(b); L().slotsTaken[Y.slotKey(b.facility, b.field, b.date, b.start)] = true; at.booking = b.id;
      if (c) { c.status = "kullanildi"; c.booking = b.id; var p = Y.prog(c.program); p.spent = (p.spent || 0) + b.discount; if (p.status === "aktif" && p.spent >= p.budget) { p.status = "butce"; Y.ev(me().id, p.id, b.id, "yok", "Program bütçesi doldu; yeni damga ve ödül durduruldu"); } Y.ev(me().id, c.program, b.id, "kullanim", "Kupon kullanıldı, −" + OP.money(b.discount)); }
      OP.S.ui.draft = null;
    } else {
      if (c && c.status === "ayrildi") { c.status = "aktif"; if (r === "basarisiz") Y.ev(me().id, c.program, null, "serbest", "Ödeme başarısız; ayrılan kupon geri yüklendi"); }
      if (r === "basarisiz") Y.ev(me().id, (c && c.program) || "lp1", null, "basarisiz", "Ödeme alınamadı, rezervasyon oluşmadı");
    }
    L().attempts.push(at); OP.save(); OP.go("#/m/sonuc?ref=" + ref);
  };
  A["m-retry"] = function () { OP.go("#/m/ozet"); };
  A["m-cancel"] = function (el) {
    var b = Y.booking(el.dataset.id);
    OP.openModal("Rezervasyonu iptal et", '<p style="margin:0"><b>' + esc(Y.fac(b.facility).name) + "</b> · " + esc(dshort(b.date)) + " " + b.start + "</p><p class=\"small\" style=\"margin:0\">Ödemeniz tesisin iptal koşullarına göre Olleyy üzerinden iade edilir (demo). İptal edilen rezervasyon damga kazandırmaz." + (b.coupon ? " Kullandığınız kupon geri yüklenir." : "") + "</p>", '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="m-cancel-ok" data-id="' + b.id + '">İptal et</button>');
  };
  A["m-cancel-ok"] = function (el) { Y.cancel(el.dataset.id); OP.closeModal(true); OP.render(); OP.toast("Rezervasyon iptal edildi"); };
  A["m-demo-play"] = function (el) {
    var r = Y.complete(el.dataset.id);
    if (r.coupon) { OP.go("#/m/avantajlar?yeni=" + r.coupon.id); OP.toast("5/5 tamamlandı, kupon kazandınız", "ok"); }
    else { OP.render(); OP.toast(r.stamped ? "Damga eklendi: " + r.n + "/" + r.p.threshold : "Tamamlandı (damga yok)", "ok"); }
  };
  A["m-rebook"] = function (el) {
    var b = Y.booking(el.dataset.id), d = { facility: b.facility, field: b.field, date: nextSameWeekday(b.date), rebook: b.id };
    if (!L().slotsTaken[Y.slotKey(d.facility, d.field, d.date, b.start)]) d.slot = b.start;
    OP.S.ui.draft = d; OP.save(); OP.go("#/m/saat"); OP.toast(d.slot ? "Aynı gün ve saat önerildi; fiyatı kontrol edin" : "Önceki saat dolu, başka saat seçin");
  };
})();
