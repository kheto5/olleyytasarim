/* D3 · Rezervasyon tesisi yönetim paneli: mevcut rezervasyon ve müşteri alanlarına eklenen Loyalty modülü.
   Loyalty menüsü yalnız rezervasyon tesisinde görünür; spor okulu (kulüp) paneline eklenmez.
   Tüm oranlar, eşikler, bütçeler ve fiyatlar ÖRNEK değerdir (OP.LOY_EXAMPLE). */
(function () {
  "use strict";
  var OP = window.OP, Y = OP.loy, esc = OP.esc;
  function L() { return OP.S.loy; }
  function F() { return L().facilities[0]; }
  var STATUS = { aktif: ["Aktif", "b-success"], taslak: ["Taslak", "b-neutral"], duraklatildi: ["Duraklatıldı", "b-warning"], butce: ["Bütçe doldu", "b-danger"], bitti: ["Sona erdi", "b-neutral"] };
  function pBadge(p) { var s = STATUS[p.status]; return '<span class="badge ' + s[1] + '">' + s[0] + "</span>"; }
  function custName(id) { var c = Y.cust(id); return c ? c.name : "—"; }
  function fieldName(id) { var x = Y.fieldOf(id); return x ? x.x.name : id; }
  function dt(iso) { return OP.dateTR(iso, { day: "numeric", month: "short" }); }
  function inMonth(iso, m) { return (iso || "").slice(0, 7) === m; }

  var NAV = [
    { label: "Genel" },
    { id: "", text: "Özet", ico: "◎" },
    { label: "Rezervasyon" },
    { id: "takvim", text: "Takvim", ico: "◷", exist: true },
    { id: "rezervasyonlar", text: "Rezervasyonlar", ico: "▦" },
    { id: "musteriler", text: "Müşteriler", ico: "☺" },
    { id: "kampanyalar", text: "Kampanyalar", ico: "%", exist: true },
    { label: "Sadakat" },
    { id: "loyalty", text: "Loyalty", ico: "★", isNew: true },
    { id: "rapor", text: "Loyalty Raporu", ico: "▤", isNew: true },
    { label: "Tesis" },
    { id: "sahalar", text: "Sahalar ve Fiyatlar", ico: "⚑", exist: true },
    { id: "ayarlar", text: "Tesis Ayarları", ico: "⚙", exist: true }
  ];
  function shell(sec, crumbs, inner) {
    var nav = NAV.map(function (n) {
      if (n.label) return '<div class="group-label">' + n.label + "</div>";
      var on = sec === n.id;
      return '<a href="#/tesis' + (n.id ? "/" + n.id : "") + '" class="' + (on ? "active" : "") + '"' + (on ? ' aria-current="page"' : "") + '><span class="ico" aria-hidden="true">' + n.ico + "</span>" + n.text + (n.isNew ? '<span class="new">Yeni</span>' : "") + (n.exist ? '<span class="exist" title="Mevcut Olleyy ekranı, bu prototipte değişmedi">mevcut</span>' : "") + "</a>";
    }).join("");
    var bn = [["", "◎", "Özet"], ["rezervasyonlar", "▦", "Rezervasyon"], ["loyalty", "★", "Loyalty"], ["rapor", "▤", "Rapor"]].map(function (b) { return '<a href="#/tesis' + (b[0] ? "/" + b[0] : "") + '" class="' + (sec === b[0] ? "active" : "") + '"><span class="ico" aria-hidden="true">' + b[1] + "</span>" + b[2] + "</a>"; }).join("") + '<a href="#" data-act="open-nav"><span class="ico" aria-hidden="true">☰</span>Diğer</a>';
    return '<div class="shell"><aside class="sidebar" aria-label="Tesis menüsü"><a class="logo" href="#/tesis" aria-label="Olleyy Business ana sayfa"><span class="word">olleyy</span><span class="sub">Business</span></a>' +
      '<div class="club-switch"><div class="name">' + esc(F().name) + '</div><div class="meta">Rezervasyon tesisi · ' + esc(F().area) + "</div></div>" +
      '<nav class="nav">' + nav + "</nav></aside>" +
      '<div class="main"><header class="topbar"><button class="menu-btn" data-act="open-nav" aria-label="Menüyü aç">☰</button><div class="crumbs">' + crumbs + '</div><div class="spacer"></div><div class="avatar" title="Demo tesis yöneticisi: ' + esc(L().adminName) + '">TE</div></header>' +
      '<main class="content" id="content" tabindex="-1">' + inner + "</main></div></div><nav class=\"bottom-nav\" aria-label=\"Hızlı menü\">" + bn + "</nav>";
  }
  function cr(list) { return OP.crumb([["Tesis", "#/tesis"]].concat(list)); }

  /* ---------- Hesaplar (kurgusal metrik seti, ledger'dan türetilir) ---------- */
  function metrics(m) {
    m = m || OP.S.today.slice(0, 7);
    var E = L().events.filter(function (e) { return e.program === "lp1" && inMonth(e.at, m); });
    var stamps = E.filter(function (e) { return e.type === "damga"; }).length - E.filter(function (e) { return e.type === "geri"; }).length;
    var earned = E.filter(function (e) { return e.type === "odul"; }).length;
    var used = E.filter(function (e) { return e.type === "kullanim"; }).length;
    var bk = L().bookings.filter(function (b) { return b.facility === "f1" && inMonth(b.date, m); });
    var byC = {}; L().bookings.filter(function (b) { return b.facility === "f1" && b.status !== "iptal"; }).forEach(function (b) { byC[b.customer] = (byC[b.customer] || 0) + 1; });
    var cs = Object.keys(byC), rep = cs.filter(function (k) { return byC[k] >= 2; }).length;
    var disc = bk.reduce(function (t, b) { return t + (b.status === "tamamlandi" ? b.discount : 0); }, 0);
    return { stamps: stamps, earned: earned, used: used, bookings: bk.length, completed: bk.filter(function (b) { return b.status === "tamamlandi"; }).length, noShow: bk.filter(function (b) { return b.status === "gelmedi"; }).length, cancelled: bk.filter(function (b) { return b.status === "iptal" || b.status === "iade"; }).length, repeat: cs.length ? Math.round(rep / cs.length * 100) : 0, members: cs.length, disc: disc };
  }
  function budgetHtml(p, detail) { var pct = Math.min(100, Math.round((p.spent || 0) / p.budget * 100)), li = Y.liability(p.id); return '<div class="cap' + (pct >= 100 ? " full" : pct >= 80 ? " warn" : "") + '"><div class="bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Bütçe kullanımı"><i style="width:' + pct + '%"></i></div><span class="txt">' + OP.money(p.spent || 0) + " / " + OP.money(p.budget) + " kullanıldı · %" + pct + "</span>" + (detail || li ? '<span class="txt">Kullanılmamış kuponların en fazla tutarı: ' + OP.money(li) + ((p.spent || 0) + li > p.budget ? " · bütçeyi aşabilir (açık karar)" : "") + "</span>" : "") + "</div>"; }

  /* ---------- Özet ---------- */
  function viewHome() {
    var m = metrics(), today = L().bookings.filter(function (b) { return b.facility === "f1" && b.date === OP.S.today; }).sort(function (a, b) { return a.start < b.start ? -1 : 1; });
    var p = OP.byId(L().programs, "lp1");
    return '<div class="page-head"><div><h1>Merhaba, ' + esc(L().adminName.split(" ")[0]) + "</h1><p>" + OP.dateTR(OP.S.today, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " · " + esc(F().name) + '</p></div><div class="actions"><a class="btn btn-secondary" href="#/tesis/rezervasyonlar">Rezervasyonlar</a><a class="btn btn-primary" href="#/tesis/loyalty">Loyalty</a></div></div>' +
      '<div class="alert alert-demo" style="margin-bottom:16px"><span class="ai">★</span><div><b>Önerilen demo akışı (kritik B):</b> Müşteri Kaan Yılmaz 4/5 damgada. Bu akşamki 20:00 rezervasyonunu <a href="#/tesis/rezervasyonlar?tab=bugun">tamamlandı olarak işaretleyin</a> → 5/5, kupon verilir → demo çubuğundan “Müşteri: Kaan Yılmaz” seçip yeni rezervasyonda kuponu kullanın.</div></div>' +
      '<div class="grid g-4" style="margin-bottom:16px"><a class="card kpi" href="#/tesis/rezervasyonlar?tab=bugun"><span class="label">Bugünkü rezervasyon</span><span class="value">' + today.length + '</span><span class="hint">' + (today[0] ? "İlki " + today[0].start : "Yok") + '</span></a><a class="card kpi" href="#/tesis/loyalty"><span class="label">Tamamlanan uygun (Aralık)</span><span class="value">' + m.stamps + '</span><span class="hint">Damga verilen rezervasyon</span></a><a class="card kpi" href="#/tesis/loyalty"><span class="label">Kazanılan / kullanılan ödül</span><span class="value">' + m.earned + " / " + m.used + '</span><span class="hint">Aralık</span></a><a class="card kpi" href="#/tesis/rapor"><span class="label">Tekrar rezervasyon</span><span class="value">%' + m.repeat + '</span><span class="hint">2+ rezervasyonlu müşteri</span></a></div>' +
      '<div class="grid g-main"><section class="card"><div class="card-head"><h2>Bugünün rezervasyonları</h2><a class="right btn btn-ghost btn-sm" href="#/tesis/rezervasyonlar?tab=bugun">Tümü</a></div><div class="list">' + (today.length ? today.map(function (b) { return '<a class="li" href="#/tesis/rezervasyon/' + b.id + '"><div class="time-pill">' + b.start + '</div><div class="grow"><div class="strong">' + esc(custName(b.customer)) + '</div><div class="small muted">' + esc(fieldName(b.field)) + " · " + OP.money(b.price - b.discount) + "</div></div>" + Y.bkBadge(b) + "</a>"; }).join("") : OP.emptyBox("◷", "Bugün rezervasyon yok", "")) + "</div></section>" +
      '<section class="card card-pad stack"><div class="row"><h2 style="margin:0;flex:1">Aktif sadakat programı</h2>' + pBadge(p) + '</div><div class="strong">' + esc(p.name) + '</div><div class="small muted">' + p.threshold + " tamamlanan uygun rezervasyonda " + esc(Y.rewardText(p)) + " · " + esc(p.scope.fields.map(fieldName).join(", ")) + "</div>" + budgetHtml(p) + '<a class="btn btn-secondary" href="#/tesis/loyalty/' + p.id + '">Programı aç</a></section></div>';
  }

  /* ---------- Rezervasyonlar (LOY-01, LOY-06) ---------- */
  function viewBookings(q) {
    var tab = q.tab || "bugun", all = L().bookings.filter(function (b) { return b.facility === "f1"; });
    var sets = { bugun: all.filter(function (b) { return b.date === OP.S.today; }), yaklasan: all.filter(function (b) { return b.date > OP.S.today && b.status === "onaylandi"; }), gecmis: all.filter(function (b) { return b.date < OP.S.today; }), tumu: all };
    var list = (sets[tab] || sets.bugun).slice().sort(function (a, b) { return (a.date + a.start) < (b.date + b.start) ? (tab === "gecmis" || tab === "tumu" ? 1 : -1) : (tab === "gecmis" || tab === "tumu" ? -1 : 1); });
    var tabs = [["bugun", "Bugün"], ["yaklasan", "Yaklaşan"], ["gecmis", "Geçmiş"], ["tumu", "Tümü"]].map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === tab) + '" data-act="nav" data-href="#/tesis/rezervasyonlar?tab=' + t[0] + '">' + t[1] + '<span class="n">' + sets[t[0]].length + "</span></button>"; }).join("");
    function acts(b) {
      if (b.status === "onaylandi" && b.date <= OP.S.today) return '<button class="btn btn-primary btn-sm" data-act="t-complete" data-id="' + b.id + '">Tamamlandı</button> <button class="btn btn-secondary btn-sm" data-act="t-noshow" data-id="' + b.id + '">Gelmedi</button>';
      if (b.status === "onaylandi") return '<span class="small muted">Oynanınca işaretlenir</span>';
      if (b.status === "tamamlandi") return '<button class="btn btn-ghost btn-sm" data-act="t-refund" data-id="' + b.id + '">İade et</button>';
      return "";
    }
    return '<div class="page-head"><div><h1>Rezervasyonlar</h1><p>Mevcut rezervasyon listesi. Yeni olan yalnız “Loyalty etkisi” sütunu ve tamamlandı/gelmedi/iade işaretlerinin sadakat sonucudur.</p></div></div>' +
      '<section class="card"><div style="padding:0 20px"><div class="tabs" role="tablist" aria-label="Rezervasyon filtresi" style="margin-bottom:0;border-bottom:0">' + tabs + "</div></div>" +
      (list.length ? '<div class="table-wrap"><table class="t t-responsive"><thead><tr><th>Tarih / saat</th><th>Müşteri</th><th>Saha</th><th>Tutar</th><th>Durum</th><th>Loyalty etkisi</th><th><span class="sr-only">İşlem</span></th></tr></thead><tbody>' + list.map(function (b) {
        return '<tr><td><a href="#/tesis/rezervasyon/' + b.id + '" class="strong">' + dt(b.date) + " " + b.start + '</a><div class="small muted">' + b.id.toUpperCase() + '</div></td><td data-label="Müşteri"><a href="#/tesis/musteriler/' + b.customer + '">' + esc(custName(b.customer)) + '</a></td><td data-label="Saha">' + esc(fieldName(b.field)) + '</td><td data-label="Tutar">' + OP.money(b.price - b.discount) + (b.discount ? '<div class="small" style="color:var(--success-600)">Ödül −' + OP.money(b.discount) + "</div>" : "") + '<div class="small muted">' + (b.pay === "odendi" ? "Olleyy online ödendi" : "Ödeme iade edildi") + "</div></td><td>" + Y.bkBadge(b) + '</td><td data-label="Loyalty">' + Y.loyEffect(b) + "</td><td>" + acts(b) + "</td></tr>";
      }).join("") + "</tbody></table></div>" : OP.emptyBox("▦", "Bu filtrede rezervasyon yok", "")) + "</section>";
  }
  function viewBooking(id) {
    var b = Y.booking(id); if (!b) return viewBookings({});
    var es = L().events.filter(function (e) { return e.booking === b.id; });
    var c = b.coupon ? Y.coupon(b.coupon) : null;
    var tl = [["Rezervasyon oluşturuldu ve Olleyy ile online ödendi", "", b.date + " öncesi"]];
    if (b.discount) tl.push(["Kupon uygulandı: −" + OP.money(b.discount), "gift", ""]);
    es.forEach(function (e) { tl.push([Y.EVT[e.type][0] + ": " + e.note, Y.EVT[e.type][2], e.at]); });
    if (b.status === "iptal") tl.push(["Müşteri iptal etti, ödeme iade edildi", "neg", ""]);
    return shell("rezervasyonlar", cr([["Rezervasyonlar", "#/tesis/rezervasyonlar"], [b.id.toUpperCase()]]),
      '<div class="page-head"><div><h1>Rezervasyon ' + b.id.toUpperCase() + "</h1><p>" + esc(custName(b.customer)) + " · " + dt(b.date) + " " + b.start + "–" + b.end + " · " + esc(fieldName(b.field)) + '</p></div><div class="actions">' + Y.bkBadge(b) + "</div></div>" +
      '<div class="grid g-2"><section class="card card-pad stack"><h2 style="margin:0">İşlem detayı</h2><dl class="kv"><dt>Saha ücreti</dt><dd>' + OP.money(b.price) + "</dd><dt>Ödül indirimi</dt><dd>" + (b.discount ? "−" + OP.money(b.discount) + (c ? " (kupon, " + esc(Y.prog(c.program).name) + ")" : "") : "—") + "</dd><dt>Ödenen</dt><dd>" + OP.money(b.price - b.discount) + "</dd><dt>Ödeme</dt><dd>" + (b.pay === "odendi" ? "Olleyy ile online ödendi" : "İade edildi") + "</dd><dt>Sadakat kuralı</dt><dd>" + (L().programs.filter(function (p) { return p.facility === b.facility && p.status !== "taslak" && p.status !== "bitti"; }).map(function (p) { var w = b.status === "iade" ? (L().events.some(function (e) { return e.booking === b.id && e.program === p.id && e.type === "geri"; }) ? "İade edildi, kazanım geri alındı (ayrıntı geçmişte)" : "İade edildi, bu programdan damga yoktu") : Y.earnCheck(b, p, b.status === "onaylandi"); return esc(p.name) + ": " + esc(w || (b.status === "onaylandi" ? "uygun, tamamlanınca damga" : "uygun")); }).join("<br>") || "Program yok") + (c ? "</dd><dt>Kullanılan kupon</dt><dd>" + esc(Y.couponFace(c)) + " · " + esc(Y.prog(c.program).name) + " · sürüm " + c.terms.version + " şartları" + (c.fromBooking ? " · " + c.fromBooking.toUpperCase() + " ile kazanıldı" : "") : "") + "</dd></dl>" +
      '<div class="row wrap">' + (b.status === "onaylandi" && b.date <= OP.S.today ? '<button class="btn btn-primary" data-act="t-complete" data-id="' + b.id + '">Tamamlandı</button><button class="btn btn-secondary" data-act="t-noshow" data-id="' + b.id + '">Gelmedi</button>' : "") + (b.status === "tamamlandi" ? '<button class="btn btn-danger" data-act="t-refund" data-id="' + b.id + '">İade et</button>' : "") + "</div></section>" +
      '<section class="card card-pad stack"><h2 style="margin:0">Durum ve sadakat geçmişi</h2><ul class="timeline">' + tl.map(function (t) { return '<li class="' + t[1] + '"><div>' + esc(t[0]) + "</div>" + (t[2] ? '<div class="small muted">' + esc(t[2]) + "</div>" : "") + "</li>"; }).join("") + '</ul><p class="small muted" style="margin:0">Bu geçmiş yalnız görsel akıştır; üründe olay kaydını ve denetim izini yazılım ekibi tasarlar. Bakiye elle değiştirilemez.</p></section></div>');
  }

  /* ---------- Müşteriler ---------- */
  function viewCustomers() {
    var cs = L().customers;
    return '<div class="page-head"><div><h1>Müşteriler</h1><p>Yalnız bu tesiste rezervasyon yapmış müşteriler. Telefon maskeli; sadakat için ek kişisel veri istenmez.</p></div></div><section class="card"><div class="table-wrap"><table class="t t-responsive"><thead><tr><th>Müşteri</th><th>Rezervasyon</th><th>Damga ilerlemesi (ana program)</th><th>Kupon</th><th>Son rezervasyon</th></tr></thead><tbody>' + cs.map(function (c) {
      var bs = L().bookings.filter(function (b) { return b.customer === c.id && b.facility === "f1"; }), last = bs.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0];
      var act = L().coupons.filter(function (k) { return k.customer === c.id && k.status === "aktif"; }).length, p = OP.byId(L().programs, "lp1");
      return '<tr class="clickable" data-act="nav" data-href="#/tesis/musteriler/' + c.id + '" tabindex="0"><td><div class="person"><div class="avatar sm' + OP.avatarClass(c.id) + '">' + esc(c.name.split(" ").map(function (x) { return x[0]; }).join("")) + '</div><div><div class="nm">' + esc(c.name) + '</div><div class="sub">' + esc(c.phone) + '</div></div></div></td><td data-label="Rezervasyon">' + bs.length + '</td><td data-label="İlerleme">' + Y.stampsHtml(Y.progOf(c.id, "lp1"), p.threshold, true) + '</td><td data-label="Kupon">' + (act ? '<span class="badge b-warning">' + act + " aktif</span>" : '<span class="small muted">—</span>') + '</td><td data-label="Son">' + (last ? dt(last.date) : "—") + "</td></tr>";
    }).join("") + "</tbody></table></div></section>";
  }
  function viewCustomer(id) {
    var c = Y.cust(id); if (!c) return shell("musteriler", cr([["Müşteriler"]]), viewCustomers());
    var p = OP.byId(L().programs, "lp1"), es = L().events.filter(function (e) { return e.customer === id; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    var ks = Y.myCoupons(id).filter(function (k) { return k.facility === "f1"; });
    var bs = L().bookings.filter(function (b) { return b.customer === id && b.facility === "f1"; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    return shell("musteriler", cr([["Müşteriler", "#/tesis/musteriler"], [c.name]]),
      '<div class="page-head"><div><h1>' + esc(c.name) + "</h1><p>" + esc(c.phone) + " · Olleyy müşterisi · ilk rezervasyon " + OP.dateTR(c.since) + '</p></div></div><div class="grid g-2"><div class="stack"><section class="card card-pad stack"><h2 style="margin:0">' + esc(p.name) + "</h2>" + Y.stampsHtml(Y.progOf(id, "lp1"), p.threshold) + '<div class="small muted">Bu ay kullanılan ödül: ' + Y.usedThisMonth(id) + " / " + p.maxPerMonth + '</div></section><section class="card"><div class="card-head"><h2>Kuponlar</h2></div><div class="list">' + (ks.length ? ks.map(function (k) { var st = { aktif: ["Aktif", "b-success"], kullanildi: ["Kullanıldı", "b-neutral"], suresi: ["Süresi doldu", "b-neutral"], geri: ["Geri alındı", "b-danger"], ayrildi: ["Ayrıldı", "b-info"] }[k.status]; return '<div class="li"><div class="grow"><div class="strong">' + esc(Y.couponFace(k)) + " indirim · " + esc(Y.prog(k.program).name) + '</div><div class="small muted">Verildi ' + dt(k.issued) + " · son kullanım " + dt(k.expires) + "</div></div>" + '<span class="badge ' + st[1] + '">' + st[0] + "</span></div>"; }).join("") : OP.emptyBox("%", "Kupon yok", "")) + '</div></section></div><section class="card"><div class="card-head"><h2>Sadakat geçmişi</h2></div><div class="list">' + es.map(function (e) { return '<div class="li"><div class="grow"><div>' + esc(e.note) + '</div><div class="small muted">' + esc(e.at) + (e.booking ? ' · <a href="#/tesis/rezervasyon/' + e.booking + '">' + e.booking.toUpperCase() + "</a>" : "") + "</div></div>" + Y.evBadge(e) + "</div>"; }).join("") + "</div></section></div>" +
      '<h2 style="font-size:16px;margin:16px 0 8px">Rezervasyonlar</h2><section class="card"><div class="list">' + bs.map(function (b) { return '<a class="li" href="#/tesis/rezervasyon/' + b.id + '"><div class="time-pill">' + dt(b.date) + '</div><div class="grow"><div class="strong">' + esc(fieldName(b.field)) + " · " + b.start + '</div><div class="small muted">' + OP.money(b.price - b.discount) + "</div></div>" + Y.bkBadge(b) + "</a>"; }).join("") + "</div></section>");
  }

  /* ---------- Loyalty özeti ve programlar (LOY-02) ---------- */
  function viewLoyalty() {
    var m = metrics(), ps = L().programs.filter(function (p) { return p.facility === "f1"; });
    var budgetFull = ps.filter(function (p) { return p.status === "butce"; });
    return '<div class="page-head"><div><h1>Loyalty</h1><p>Tekrar rezervasyonu ödüllendiren tesis programları. Ödül, yalnız tamamlanan ve Olleyy ile online ödemesi doğrulanmış uygun rezervasyonlarda kazanılır.</p></div><div class="actions"><a class="btn btn-secondary" href="#/tesis/rapor">Rapor</a><a class="btn btn-primary" href="#/tesis/loyalty/yeni">+ Program oluştur</a></div></div>' +
      '<div class="alert alert-warning" style="margin-bottom:16px"><span class="ai">!</span><div>Eşik, indirim oranı, üst sınır, bütçe ve süreler <b>örnek değerdir</b>; onaylı ticari karar değildir. Fiyat çalışması geldiğinde güncellenecek.</div></div>' +
      (budgetFull.length ? '<div class="alert alert-danger" style="margin-bottom:16px"><span class="ai">₺</span><div><b>' + esc(budgetFull[0].name) + "</b> bütçesi doldu ve yeni ödül verilmiyor. Müşteriler programı “bütçe doldu” olarak görür; verilmiş kuponlar geçerliliğini korur. " + '<a href="#/tesis/loyalty/' + budgetFull[0].id + '">Bütçeyi artır veya sonlandır</a></div></div>' : "") +
      '<div class="grid g-4" style="margin-bottom:16px"><div class="card kpi"><span class="label">Aktif program</span><span class="value">' + ps.filter(function (p) { return p.status === "aktif"; }).length + '</span><span class="hint">' + ps.length + ' program</span></div><div class="card kpi"><span class="label">Tamamlanan uygun rezervasyon</span><span class="value">' + m.stamps + '</span><span class="hint">Aralık · damga verildi</span></div><div class="card kpi"><span class="label">Kazanılan / kullanılan</span><span class="value">' + m.earned + " / " + m.used + '</span><span class="hint">Aralık · kupon</span></div><div class="card kpi"><span class="label">Tekrar rezervasyon</span><span class="value">%' + m.repeat + '</span><span class="hint">' + m.members + " müşteriden</span></div></div>" +
      '<section class="card"><div class="card-head"><h2>Programlar</h2></div><div class="table-wrap"><table class="t t-responsive"><thead><tr><th>Program</th><th>Kural</th><th>Kapsam</th><th>Bütçe</th><th>Dönem</th><th>Durum</th></tr></thead><tbody>' + ps.map(function (p) {
        return '<tr class="clickable" data-act="nav" data-href="#/tesis/loyalty/' + p.id + '" tabindex="0"><td><div class="strong">' + esc(p.name) + '</div><div class="small muted">' + (p.type === "damga" ? "Ziyaret/damga kartı" : "Kupon") + " · sürüm " + p.version + '</div></td><td data-label="Kural">' + (p.type === "damga" ? p.threshold + " rezervasyonda " : "Uygun rezervasyonda ") + esc(Y.rewardText(p)) + '</td><td data-label="Kapsam">' + esc(p.scope.fields.map(fieldName).join(", ")) + '<div class="small muted">' + esc(Y.whenLabel(p.scope)) + '</div></td><td data-label="Bütçe">' + budgetHtml(p) + '</td><td data-label="Dönem">' + dt(p.start) + " – " + dt(p.end) + "</td><td>" + pBadge(p) + "</td></tr>";
      }).join("") + "</tbody></table></div></section>";
  }
  function viewProgram(id) {
    var p = Y.prog(id); if (!p) return shell("loyalty", cr([["Loyalty"]]), viewLoyalty());
    var es = L().events.filter(function (e) { return e.program === id; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; }).slice(0, 8);
    var acts = { aktif: '<a class="btn btn-secondary" href="#/tesis/loyalty/' + id + '/duzenle">Düzenle</a><button class="btn btn-secondary" data-act="t-pause" data-id="' + id + '">Duraklat</button><button class="btn btn-danger" data-act="t-end" data-id="' + id + '">Sonlandır</button>', duraklatildi: '<a class="btn btn-secondary" href="#/tesis/loyalty/' + id + '/duzenle">Düzenle</a><button class="btn btn-primary" data-act="t-resume" data-id="' + id + '">Yeniden başlat</button><button class="btn btn-danger" data-act="t-end" data-id="' + id + '">Sonlandır</button>', butce: '<button class="btn btn-primary" data-act="t-budget" data-id="' + id + '">Bütçeyi artır</button><button class="btn btn-danger" data-act="t-end" data-id="' + id + '">Sonlandır</button>', taslak: '<a class="btn btn-secondary" href="#/tesis/loyalty/' + id + '/duzenle">Düzenle</a><button class="btn btn-primary" data-act="t-activate" data-id="' + id + '">Etkinleştir</button>', bitti: '<a class="btn btn-secondary" href="#/tesis/loyalty/yeni?kopya=' + id + '">Kopyasını oluştur</a>' }[p.status];
    return shell("loyalty", cr([["Loyalty", "#/tesis/loyalty"], [p.name]]),
      '<div class="page-head"><div><h1>' + esc(p.name) + " " + pBadge(p) + "</h1><p>" + (p.type === "damga" ? "Ziyaret/damga kartı" : "Kupon") + " · " + dt(p.start) + " – " + OP.dateTR(p.end) + " · sponsor: " + esc(p.sponsor) + '</p></div><div class="actions">' + acts + "</div></div>" +
      '<div class="grid g-main"><div class="stack"><section class="card card-pad stack"><div class="row"><h2 style="margin:0;flex:1">Kural özeti</h2>' + Y.sample() + '</div><dl class="kv"><dt>Kazanım</dt><dd>' + (p.type === "damga" ? p.threshold + " tamamlanan uygun rezervasyon" : "1 tamamlanan uygun rezervasyon") + "</dd><dt>Ödül</dt><dd>" + esc(Y.rewardText(p)) + ", sonraki rezervasyonda kullanılır</dd><dt>Geçerli sahalar</dt><dd>" + esc(p.scope.fields.map(fieldName).join(", ")) + "</dd><dt>Geçerli gün ve saatler</dt><dd>" + esc(Y.whenLabel(p.scope)) + " (rezervasyonun başlangıcı ve bitişi bu aralıkta olmalı)</dd><dt>Program dönemi</dt><dd>" + OP.dateTR(p.start) + " – " + OP.dateTR(p.end) + " (rezervasyon tarihi bu aralıkta olmalı)</dd><dt>Kupon süresi</dt><dd>" + p.validityDays + " gün</dd><dt>Kullanıcı sınırı</dt><dd>Rezervasyon tarihinin ayında en fazla " + p.maxPerMonth + " ödül kullanımı</dd><dt>Bütçe</dt><dd>" + budgetHtml(p, true) + "</dd><dt>Uygun sayılmaz</dt><dd>İptal, gelmedi (no-show), iade edilen ve online ödemesi doğrulanmayan rezervasyonlar. Aynı rezervasyon bir kez sayılır.</dd></dl></section>" +
      '<section class="card"><div class="card-head"><h2>Son hareketler</h2><a class="right btn btn-ghost btn-sm" href="#/tesis/rapor?program=' + id + '">Tümü</a></div><div class="list">' + (es.length ? es.map(function (e) { return '<div class="li"><div class="grow"><div><a href="#/tesis/musteriler/' + e.customer + '">' + esc(custName(e.customer)) + "</a> · " + esc(e.note) + '</div><div class="small muted">' + esc(e.at) + "</div></div>" + Y.evBadge(e) + "</div>"; }).join("") : OP.emptyBox("★", "Henüz hareket yok", "")) + "</div></section></div>" +
      '<div class="stack"><section class="card card-pad stack"><h2 style="margin:0">Kural sürümleri</h2><ul class="timeline">' + p.versions.slice().reverse().map(function (v) { var t = v.terms, nc = L().coupons.filter(function (c) { return c.program === p.id && c.terms && c.terms.version === v.v && c.status === "aktif"; }).length; return "<li><div class=\"strong\">Sürüm " + v.v + " · " + dt(v.at) + (v.v === p.version ? " (geçerli)" : "") + "</div><div class=\"small\">" + esc(v.note) + "</div>" + (t ? "<div class=\"small muted\">" + (p.type === "damga" ? t.threshold + " rezervasyon · " : "") + esc(Y.rewardText(t)) + " · " + esc(t.fields.map(fieldName).join(", ")) + " · " + esc(Y.whenLabel(t)) + " · ayda " + t.maxPerMonth + "</div>" : "") + (nc ? '<div class="small">' + nc + " aktif kupon bu sürümün şartlarıyla geçerli</div>" : "") + "</li>"; }).join("") + '</ul><div class="alert alert-info"><span class="ai">i</span><div>Kural değişince <b>verilmiş kuponlar</b> verildiği sürümün koşullarıyla (saha, gün/saat, ödül, aylık sınır, süre) geçerli kalır; yeni sürüm yalnız yeni kazanımları etkiler. <b>Başlamış ilerleme</b> korunur ve yeni eşiğe göre sayılır. Müşteriye değişiklik notu gösterilir.</div></div></section></div></div>');
  }

  /* ---------- Program oluştur / düzenle ---------- */
  function wizard(id, q) {
    var base = id ? Y.prog(id) : (q.kopya ? Y.prog(q.kopya) : null), X = OP.LOY_EXAMPLE;
    var p = base ? JSON.parse(JSON.stringify(base)) : { name: "", type: "damga", threshold: X.stampThreshold, reward: { kind: "yuzde", value: X.rewardPercent, cap: X.rewardCap }, scope: { fields: ["h1", "h2"], days: Y.ALL.slice(), from: "00:00", to: "24:00" }, validityDays: X.couponValidityDays, maxPerMonth: X.maxRewardsPerMonth, budget: X.programBudget, sponsor: F().name + " (tesis)", start: "2027-01-01", end: "2027-06-30" };
    if (q.kopya) { p.name = p.name + " (kopya)"; }
    var editing = !!id, f = F();
    var hours = []; for (var hh = 0; hh <= 24; hh++) hours.push([String(hh).padStart(2, "0") + ":00", String(hh).padStart(2, "0") + ":00"]);
    var form = '<section class="card card-pad stack" id="wz">' +
      '<div class="wz-sec"><h3><span class="n">1</span>Temel bilgi</h3><div class="form-grid">' + OP.field("w-name", "Program adı", '<input class="input" id="w-name" value="' + esc(p.name) + '" placeholder="Örn. 5 tamamlanan rezervasyonda sonraki rezervasyona %20 indirim">', { req: true, err: "Program adı gerekli", help: "Adda ödülün açık şartını yazın; “bedava maç” izlenimi vermeyin." }) + OP.field("w-type", "Ödül tipi", '<select class="input" id="w-type">' + OP.options([["damga", "Ziyaret/damga kartı (eşikte kupon)"], ["kupon", "Tek kupon (uygun rezervasyonda)"]], p.type) + "</select>") + "</div></div>" +
      '<div class="wz-sec"><h3><span class="n">2</span>Kazanım koşulu ' + Y.sample() + '</h3><div class="form-grid">' + OP.field("w-th", "Kazanım eşiği (tamamlanan uygun rezervasyon)", '<input class="input" id="w-th" type="number" min="1" max="20" value="' + p.threshold + '">', { err: "1–20 arası girin" }) + '<div class="field"><span class="lbl">Uygun rezervasyon</span><div class="small muted" style="padding-top:6px">Tamamlandı + Olleyy online ödeme doğrulandı. İptal, gelmedi ve iade sayılmaz (değiştirilemez kural).</div></div></div></div>' +
      '<div class="wz-sec"><h3><span class="n">3</span>Ödül ' + Y.sample() + '</h3><div class="form-grid">' + OP.field("w-kind", "İndirim türü", '<select class="input" id="w-kind">' + OP.options([["yuzde", "Yüzde indirim"], ["tutar", "Sabit tutar indirim"]], p.reward.kind) + "</select>") + OP.field("w-val", "İndirim değeri (% veya ₺)", '<input class="input" id="w-val" type="number" min="1" value="' + p.reward.value + '">', { err: "Geçerli bir değer girin" }) + OP.field("w-cap", "Üst sınır (₺, yüzde indirimde)", '<input class="input" id="w-cap" type="number" min="0" value="' + (p.reward.cap || 0) + '">') + OP.field("w-valid", "Kupon geçerlilik süresi (gün)", '<input class="input" id="w-valid" type="number" min="1" value="' + p.validityDays + '">') + "</div></div>" +
      '<div class="wz-sec"><h3><span class="n">4</span>Kapsam</h3><div class="field"><span class="lbl">Geçerli sahalar <span class="req">*</span></span><div class="check-row" id="w-fields">' + f.fields.map(function (x) { return '<label><input type="checkbox" value="' + x.id + '"' + (p.scope.fields.indexOf(x.id) >= 0 ? " checked" : "") + "> " + esc(x.name) + ' <span class="small muted">' + esc(x.sport) + "</span></label>"; }).join("") + '</div><div class="err" id="w-fields-err" hidden>En az bir saha seçin</div></div>' + '<div class="field"><span class="lbl">Geçerli günler <span class="req">*</span></span><div class="check-row" id="w-days">' + OP.DAYS.map(function (dn, i) { return '<label><input type="checkbox" value="' + i + '"' + (p.scope.days.indexOf(i) >= 0 ? " checked" : "") + "> " + dn + "</label>"; }).join("") + '</div><div class="err" id="w-days-err" hidden>En az bir gün seçin</div></div><div class="form-grid">' + OP.field("w-from", "Başlangıç saati", '<select class="input" id="w-from">' + OP.options(hours.slice(0, 24), p.scope.from) + "</select>") + OP.field("w-to", "Bitiş saati", '<select class="input" id="w-to">' + OP.options(hours.slice(1), p.scope.to) + "</select>", { help: "Rezervasyonun başlangıcı ve bitişi bu aralıkta olmalı. Başlangıç bitişten büyükse aralık gece yarısını aşar." }) + "</div>" + "</div>" +
      '<div class="wz-sec"><h3><span class="n">5</span>Sınır, bütçe, sponsor ve tarih ' + Y.sample() + '</h3><div class="form-grid">' + OP.field("w-max", "Kullanıcı başına aylık ödül kullanımı", '<input class="input" id="w-max" type="number" min="1" value="' + p.maxPerMonth + '">') + OP.field("w-budget", "Dönem bütçesi (₺)", '<input class="input" id="w-budget" type="number" min="0" step="500" value="' + p.budget + '">', { help: "Bütçe dolunca yeni ödül verilmez; verilmiş kuponlar geçerli kalır." }) + OP.field("w-sponsor", "Sponsor", '<select class="input" id="w-sponsor">' + OP.options([[f.name + " (tesis)", f.name + " (tesis)"]], p.sponsor) + "</select>", { help: "Bu dilimde indirimi tesis karşılar. Olleyy sponsorluğu ayrı ticari karar." }) + OP.field("w-start", "Başlangıç", '<input class="input" id="w-start" type="date" value="' + p.start + '">') + OP.field("w-end", "Bitiş", '<input class="input" id="w-end" type="date" value="' + p.end + '">', { err: "Bitiş başlangıçtan sonra olmalı" }) + "</div></div>" +
      (editing ? '<div class="alert alert-info"><span class="ai">i</span><div>Kaydettiğinizde <b>sürüm ' + (p.version + 1) + "</b> oluşur. Verilmiş kuponlar eski koşullarla geçerli kalır, başlamış ilerleme korunur.</div></div>" : "") +
      '<div class="row wrap" style="justify-content:flex-end"><a class="btn btn-ghost" href="#/tesis/loyalty' + (id ? "/" + id : "") + '">Vazgeç</a><button class="btn btn-secondary" data-act="t-wz-save" data-id="' + (id || "") + '" data-mode="taslak">Taslak kaydet</button><button class="btn btn-primary" data-act="t-wz-save" data-id="' + (id || "") + '" data-mode="onizle">' + (editing ? "Önizle ve kaydet" : "Önizle ve etkinleştir") + "</button></div></section>";
    var prev = '<section class="card card-pad stack sticky-side"><div class="strong">Müşteri önizlemesi</div><div class="small muted">Tesis detayında ve rezervasyon özetinde böyle görünür.</div><div id="w-preview">' + previewCard(p) + "</div></section>";
    return shell("loyalty", cr([["Loyalty", "#/tesis/loyalty"], [editing ? "Programı düzenle" : "Yeni program"]]), '<div class="page-head"><div><h1>' + (editing ? "Programı düzenle" : "Yeni sadakat programı") + '</h1><p>Kurallar örnektir ve ürün sahibi onayı bekler.</p></div></div><div class="grid g-main">' + form + "<div>" + prev + "</div></div>");
  }
  function previewCard(p) {
    var th = p.type === "damga" ? p.threshold : 1;
    return '<div class="loy-card"><span class="lbl">' + esc(F().name) + '</span><span class="big">' + esc(p.name || "Program adı") + '</span>' + Y.stampsHtml(Math.max(0, th - 1), th) + '<span class="small">' + th + " tamamlanan rezervasyonda " + esc(Y.rewardText(p)) + "</span></div>" +
      '<ul class="small" style="margin:10px 0 0;padding-left:18px;color:var(--ink-700)"><li>Geçerli: ' + esc(p.scope.fields.map(fieldName).join(", ") || "—") + ", " + esc(Y.whenLabel(p.scope)) + "</li><li>Kupon " + p.validityDays + " gün geçerli; ayda en fazla " + p.maxPerMonth + " kullanım</li><li>İptal, gelmedi ve iade edilen rezervasyon sayılmaz</li></ul>";
  }
  function readWizard() {
    var name = OP.fieldVal("w-name"), th = Number(OP.fieldVal("w-th")), val = Number(OP.fieldVal("w-val")), st = OP.fieldVal("w-start"), en = OP.fieldVal("w-end");
    var fields = Array.prototype.slice.call(document.querySelectorAll("#w-fields input:checked")).map(function (i) { return i.value; });
    var ok = true;
    OP.invalid("w-name", !name); if (!name) ok = false;
    OP.invalid("w-th", !(th >= 1 && th <= 20)); if (!(th >= 1 && th <= 20)) ok = false;
    OP.invalid("w-val", !(val > 0)); if (!(val > 0)) ok = false;
    OP.invalid("w-end", !(en > st)); if (!(en > st)) ok = false;
    var fe = document.getElementById("w-fields-err"); if (fe) fe.hidden = !!fields.length; if (!fields.length) ok = false;
    var days = Array.prototype.slice.call(document.querySelectorAll("#w-days input:checked")).map(function (i) { return Number(i.value); });
    var de = document.getElementById("w-days-err"); if (de) de.hidden = !!days.length; if (!days.length) ok = false;
    var fr = OP.fieldVal("w-from"), to = OP.fieldVal("w-to"); OP.invalid("w-to", fr === to); if (fr === to) ok = false;
    if (!ok) return null;
    return { name: name, type: OP.fieldVal("w-type"), threshold: OP.fieldVal("w-type") === "kupon" ? 1 : th, reward: { kind: OP.fieldVal("w-kind"), value: val, cap: Number(OP.fieldVal("w-cap")) || 0 }, scope: { fields: fields, days: days, from: fr, to: to }, validityDays: Number(OP.fieldVal("w-valid")) || 30, maxPerMonth: Number(OP.fieldVal("w-max")) || 1, budget: Number(OP.fieldVal("w-budget")) || 0, sponsor: OP.fieldVal("w-sponsor"), start: st, end: en };
  }

  /* ---------- Rapor ve ledger (LOY-03, LOY-07) ---------- */
  function viewReport(q) {
    var type = q.tur || "tumu", pid = q.program || "";
    var months = ["2026-10", "2026-11", "2026-12"], names = { "2026-10": "Ekim", "2026-11": "Kasım", "2026-12": "Aralık" };
    var es = L().events.filter(function (e) { return (!pid || e.program === pid) && (type === "tumu" || e.type === type); }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    var p = OP.byId(L().programs, "lp1");
    var rows = months.map(function (m) { var x = metrics(m); return "<tr><td>" + names[m] + '</td><td class="num">' + x.bookings + '</td><td class="num">' + x.completed + '</td><td class="num">' + x.stamps + '</td><td class="num">' + x.earned + '</td><td class="num">' + x.used + '</td><td class="num">' + x.noShow + " / " + x.cancelled + '</td><td class="num">' + OP.money(x.disc) + "</td></tr>"; }).join("");
    var tchips = [["tumu", "Tümü"], ["damga", "Damga"], ["odul", "Ödül"], ["kullanim", "Kullanım"], ["geri", "Geri alma"], ["yok", "Ödülsüz"], ["sure", "Süresi dolan"]].map(function (t) { return '<button class="chip" aria-pressed="' + (t[0] === type) + '" data-act="nav" data-href="#/tesis/rapor?tur=' + t[0] + (pid ? "&program=" + pid : "") + '">' + t[1] + "</button>"; }).join("");
    return '<div class="page-head"><div><h1>Loyalty raporu</h1><p>Yalnız bu tesise ait, kurgusal metrik seti. Ekim–Kasım sayıları örnek rezervasyon geçmişinden türetildi.</p></div><div class="actions"><button class="btn btn-secondary" data-act="t-export">CSV dışa aktar (demo)</button></div></div>' +
      '<div class="grid g-main" style="margin-bottom:16px"><section class="card"><div class="card-head"><h2>Aylık özet · ' + esc(p.name) + '</h2></div><div class="table-wrap"><table class="t"><thead><tr><th>Ay</th><th class="num">Rezervasyon</th><th class="num">Tamamlanan</th><th class="num">Damga</th><th class="num">Ödül</th><th class="num">Kullanım</th><th class="num">Gelmedi / iptal-iade</th><th class="num">İndirim</th></tr></thead><tbody>' + rows + "</tbody></table></div></section>" +
      '<section class="card card-pad stack"><h2 style="margin:0">Bütçe</h2>' + L().programs.map(function (x) { return '<div><div class="row"><span class="strong" style="flex:1">' + esc(x.name) + "</span>" + pBadge(x) + "</div>" + budgetHtml(x) + "</div>"; }).join("") + '<p class="small muted" style="margin:0">İndirim tutarını tesis karşılar (sponsor: tesis). Olleyy komisyonu veya yeni ücret kalemi bu tasarımda yoktur.</p></section></div>' +
      '<section class="card"><div class="card-head"><h2>Hareket geçmişi (ledger görünümü)</h2><span class="right small muted">' + es.length + ' kayıt</span></div><div style="padding:0 20px 12px"><div class="chips" role="group" aria-label="Hareket türü">' + tchips + '</div></div><div class="table-wrap"><table class="t t-responsive"><thead><tr><th>Zaman</th><th>Müşteri</th><th>Tür</th><th>Açıklama</th><th>Rezervasyon</th></tr></thead><tbody>' + es.map(function (e) { return '<tr><td>' + esc(e.at) + '</td><td data-label="Müşteri"><a href="#/tesis/musteriler/' + e.customer + '">' + esc(custName(e.customer)) + "</a></td><td>" + Y.evBadge(e) + '</td><td data-label="Açıklama">' + esc(e.note) + '</td><td data-label="Rezervasyon">' + (e.booking ? '<a href="#/tesis/rezervasyon/' + e.booking + '">' + e.booking.toUpperCase() + "</a>" : "—") + "</td></tr>"; }).join("") + '</tbody></table></div><p class="small muted" style="padding:0 20px 16px;margin:0">Kayıtlar salt okunur. Elle bakiye düzeltme yok; düzeltme yalnız rezervasyon durumunun (iade vb.) değişmesiyle olur.</p></section>';
  }
  function viewExisting(sec) {
    var t = { takvim: ["Rezervasyon Takvimi", "Saha bazlı günlük/haftalık takvim, mevcut Olleyy ekranıdır. Loyalty, takvimdeki rezervasyon kartına yalnız küçük bir ★ “sadakat programına dahil” rozeti ekler."], kampanyalar: ["Kampanyalar", "Mevcut kampanya/indirim ekranıdır. Sadakat programları ayrı “Loyalty” menüsünde yönetilir; kampanyalar ve sadakat ödülü aynı rezervasyonda birleşmez (açık karar, HANDOFF §22)."], sahalar: ["Sahalar ve Fiyatlar", "Mevcut saha ve fiyat ekranı. Prototipteki saatlik ücretler örnek değerdir."], ayarlar: ["Tesis Ayarları", "Mevcut tesis ayarları ekranı."] }[sec];
    return shell(sec, cr([[t[0]]]), '<div class="page-head"><div><h1>' + t[0] + '</h1></div></div><section class="card">' + OP.emptyBox("▣", "Mevcut Olleyy ekranı", t[1], '<a class="btn btn-primary" href="#/tesis/loyalty">Loyalty’ye git</a>') + "</section>");
  }

  OP.routes.tesis = function (p, q) {
    var s = p[1], html;
    if (!s) html = shell("", cr([["Özet"]]), viewHome());
    else if (s === "rezervasyonlar") html = shell("rezervasyonlar", cr([["Rezervasyonlar"]]), viewBookings(q));
    else if (s === "rezervasyon") html = viewBooking(p[2]);
    else if (s === "musteriler" && p[2]) html = viewCustomer(p[2]);
    else if (s === "musteriler") html = shell("musteriler", cr([["Müşteriler"]]), viewCustomers());
    else if (s === "loyalty" && p[2] === "yeni") html = wizard(null, q);
    else if (s === "loyalty" && p[2] && p[3] === "duzenle") html = wizard(p[2], q);
    else if (s === "loyalty" && p[2]) html = viewProgram(p[2]);
    else if (s === "loyalty") html = shell("loyalty", cr([["Loyalty"]]), viewLoyalty());
    else if (s === "rapor") html = shell("rapor", cr([["Loyalty raporu"]]), viewReport(q));
    else if (["takvim", "kampanyalar", "sahalar", "ayarlar"].indexOf(s) >= 0) html = viewExisting(s);
    else html = shell("", cr([["Özet"]]), viewHome());
    return { html: html, title: "Tesis paneli", after: function () { var w = document.getElementById("wz"); if (w) w.addEventListener("input", livePreview); if (w) w.addEventListener("change", livePreview); } };
  };
  function livePreview() { var el = document.getElementById("w-preview"); if (!el) return; var fields = Array.prototype.slice.call(document.querySelectorAll("#w-fields input:checked")).map(function (i) { return i.value; }); el.innerHTML = previewCard({ name: OP.fieldVal("w-name"), type: OP.fieldVal("w-type"), threshold: Number(OP.fieldVal("w-th")) || 1, reward: { kind: OP.fieldVal("w-kind"), value: Number(OP.fieldVal("w-val")) || 0, cap: Number(OP.fieldVal("w-cap")) || 0 }, scope: { fields: fields, days: days, from: fr, to: to }, validityDays: Number(OP.fieldVal("w-valid")) || 0, maxPerMonth: Number(OP.fieldVal("w-max")) || 0 }); }

  var A = OP.actions;
  A["t-complete"] = function (el) {
    var b = Y.booking(el.dataset.id); if (!b) return;
    OP.openModal("Rezervasyon tamamlandı mı?", '<p style="margin:0"><b>' + esc(custName(b.customer)) + "</b> · " + dt(b.date) + " " + b.start + " · " + esc(fieldName(b.field)) + '</p><p class="small muted" style="margin:0">Tamamlandı olarak işaretlenince müşteri uygun programdan damga kazanır. Online ödeme doğrulandı: ' + (b.pay === "odendi" ? "evet" : "hayır") + ".</p>", '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="t-complete-ok" data-id="' + b.id + '">Tamamlandı olarak işaretle</button>');
  };
  A["t-complete-ok"] = function (el) {
    var r = Y.complete(el.dataset.id), b = Y.booking(el.dataset.id); OP.closeModal(true);
    OP.render();
    if (r.coupon) OP.toast(custName(b.customer) + " için kupon verildi (" + Y.prog(r.coupon.program).name + ")", "ok");
    else if (r.stamped) OP.toast("Tamamlandı · damga " + r.n + "/" + r.p.threshold, "ok");
    else OP.toast("Tamamlandı · damga verilmedi (" + (r.why || "zaten sayıldı") + ")");
  };
  A["t-noshow"] = function (el) {
    var b = Y.booking(el.dataset.id);
    OP.openModal("Gelmedi olarak işaretle", '<p style="margin:0"><b>' + esc(custName(b.customer)) + "</b> · " + dt(b.date) + " " + b.start + '</p><p class="small muted" style="margin:0">Gelinmeyen rezervasyon damga kazandırmaz. Bu rezervasyonda kupon kullanıldıysa müşteriye geri yüklenir. İade kuralı tesisin mevcut iptal politikasına bağlıdır.</p>', '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="t-noshow-ok" data-id="' + b.id + '">Gelmedi</button>');
  };
  A["t-noshow-ok"] = function (el) { Y.noShow(el.dataset.id); OP.closeModal(true); OP.render(); OP.toast("Gelmedi olarak işaretlendi · damga verilmedi"); };
  A["t-refund"] = function (el) {
    var b = Y.booking(el.dataset.id), issued = L().coupons.filter(function (c) { return c.fromBooking === b.id; })[0];
    var note = Y.L().events.some(function (e) { return e.booking === b.id && e.type === "damga"; }) ? (issued ? (issued.status === "aktif" ? "Bu rezervasyonla kazanılan kupon geri alınır ve ilerleme " + (Y.prog(issued.program).threshold - 1) + "/" + Y.prog(issued.program).threshold + " olur." : "Bu rezervasyonla kazanılan kupon kullanılmış; geri alınmaz (açık karar).") : "Bu rezervasyonun damgası geri alınır.") : "Bu rezervasyon damga kazandırmamıştı.";
    OP.openModal("İade et", '<p style="margin:0"><b>' + esc(custName(b.customer)) + "</b> · " + OP.money(b.price - b.discount) + " müşterinin ödeme yöntemine iade edilir (demo, gerçek iade yok).</p><p class=\"small\" style=\"margin:0\">" + esc(note) + "</p>" + (b.discount ? '<p class="small" style="margin:0">Kullanılan kupon süresi dolmadıysa müşteriye geri yüklenir.</p>' : ""), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="t-refund-ok" data-id="' + b.id + '">İade et</button>');
  };
  A["t-refund-ok"] = function (el) { var r = Y.refund(el.dataset.id); OP.closeModal(true); OP.render(); OP.toast(r.msg || "İade edildi"); };
  function setStatus(id, st, msg) { var p = Y.prog(id); p.status = st; OP.save(); OP.render(); OP.toast(msg, "ok"); }
  A["t-pause"] = function (el) { OP.openModal("Programı duraklat", '<p style="margin:0">Duraklatınca yeni damga ve ödül verilmez, müşteriler programı “duraklatıldı” olarak görür. Verilmiş kuponlar süreleri boyunca kullanılabilir. Başlamış ilerleme korunur.</p>', '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="t-pause-ok" data-id="' + el.dataset.id + '">Duraklat</button>'); };
  A["t-pause-ok"] = function (el) { OP.closeModal(true); setStatus(el.dataset.id, "duraklatildi", "Program duraklatıldı"); };
  A["t-resume"] = function (el) { setStatus(el.dataset.id, "aktif", "Program yeniden başladı"); };
  A["t-activate"] = function (el) { setStatus(el.dataset.id, "aktif", "Program etkinleştirildi"); };
  A["t-end"] = function (el) { OP.openModal("Programı sonlandır", '<p style="margin:0">Sonlandırınca program yeniden başlatılamaz. Yeni damga verilmez; başlamış ilerlemeler kapanır ve müşteriye bilgi notu gösterilir. Verilmiş kuponlar son kullanım tarihine kadar geçerli kalır.</p>', '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="t-end-ok" data-id="' + el.dataset.id + '">Sonlandır</button>'); };
  A["t-end-ok"] = function (el) { OP.closeModal(true); var p = Y.prog(el.dataset.id); p.end = OP.S.today; setStatus(el.dataset.id, "bitti", "Program sonlandırıldı"); };
  A["t-budget"] = function (el) { var p = Y.prog(el.dataset.id); OP.openModal("Bütçeyi artır", OP.field("b-new", "Yeni dönem bütçesi (₺)", '<input class="input" id="b-new" type="number" min="' + (p.budget + 500) + '" step="500" value="' + (p.budget + 2000) + '">', { err: "Mevcut bütçeden büyük olmalı" }) + '<p class="small muted" style="margin:0">Örnek değer. Bütçe artınca program yeniden aktif olur.</p>', '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="t-budget-ok" data-id="' + p.id + '">Kaydet</button>'); };
  A["t-budget-ok"] = function (el) { var p = Y.prog(el.dataset.id), v = Number(OP.fieldVal("b-new")); OP.invalid("b-new", !(v > p.budget)); if (!(v > p.budget)) return; p.budget = v; p.status = "aktif"; OP.closeModal(true); OP.save(); OP.render(); OP.toast("Bütçe " + OP.money(v) + " oldu, program aktif", "ok"); };
  A["t-wz-save"] = function (el) {
    var v = readWizard(); if (!v) { OP.toast("Eksik alanları düzeltin", "err"); return; }
    var id = el.dataset.id, mode = el.dataset.mode;
    if (mode === "onizle") {
      OP.openModal(id ? "Değişikliği kaydet" : "Programı etkinleştir", previewCard(v) + '<p class="small muted" style="margin:10px 0 0">' + (id ? "Yeni kural sürümü oluşur. Verilmiş kuponlar eski koşullarla geçerli kalır." : "Etkinleşince müşteriler tesis detayında programı görür ve uygun rezervasyonlarda damga kazanır.") + "</p>", '<button class="btn btn-secondary" data-act="close-modal">Düzenlemeye dön</button><button class="btn btn-primary" data-act="t-wz-commit" data-id="' + (id || "") + '">' + (id ? "Kaydet" : "Etkinleştir") + "</button>");
      OP.S.ui.wzDraft = v; return;
    }
    OP.S.ui.wzDraft = v; A["t-wz-commit"](el, null, "taslak");
  };
  A["t-wz-commit"] = function (el, e, forced) {
    var v = OP.S.ui.wzDraft, id = el.dataset.id; if (!v) return;
    var p;
    if (id) { p = Y.prog(id); Object.keys(v).forEach(function (k) { p[k] = v[k]; }); p.version++; p.versions.push({ v: p.version, at: OP.S.today, note: "Kural güncellendi: " + p.threshold + " rezervasyonda " + Y.rewardText(p) + ", " + p.scope.fields.map(fieldName).join(", ") + ", " + Y.whenLabel(p.scope), terms: Y.termsOf(p) }); }
    else { p = v; p.id = "lp" + (++L().seq); p.facility = "f1"; p.spent = 0; p.version = 1; p.versions = [{ v: 1, at: OP.S.today, note: "İlk sürüm", terms: Y.termsOf(p) }]; p.status = forced === "taslak" ? "taslak" : "aktif"; L().programs.push(p); }
    if (id && forced === "taslak") { /* düzenlemede taslak = mevcut durum korunur */ }
    OP.S.ui.wzDraft = null; OP.closeModal(true); OP.save(); OP.go("#/tesis/loyalty/" + p.id); OP.toast(forced === "taslak" ? "Taslak kaydedildi" : (id ? "Sürüm " + p.version + " kaydedildi" : "Program etkinleştirildi"), "ok");
  };
  A["t-export"] = function () { OP.toast("CSV dışa aktarma yalnız tasarım; dosya oluşturulmaz"); };
})();
