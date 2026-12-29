/* D2 · Veli mobil arayüzü (tasarım maketi).
   Veli yalnız kendi çocuklarını görür; çocuk değişince tüm ekranlar yalnız o çocuğun verisini gösterir.
   Ödeme yalnız "Olleyy ile online öde" maketidir: kart bilgisi istenmez, tesiste ödeme seçeneği yoktur. */
(function () {
  "use strict";
  var OP = window.OP;
  var esc = OP.esc;
  var ST = { katildi: ["Katıldı", "b-success"], gelmedi: ["Gelmedi", "b-danger"], mazeretli: ["Mazeretli", "b-warning"] };

  function myName() { return OP.S.ui.parent; }
  function kids() { return OP.S.athletes.filter(function (a) { return a.parent === myName(); }).sort(function (a, b) { return a.birth < b.birth ? -1 : 1; }); }
  function child() { var k = kids(); var c = OP.athlete(OP.S.ui.childId); if (!c || c.parent !== myName()) { c = k[0] || null; OP.S.ui.childId = c ? c.id : null; } return c; }
  function isoOf(day) { var d = OP.dayDate(day); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function childLessons(c) { return c && c.group && c.status === "aktif" ? OP.S.lessons.filter(function (l) { return l.group === c.group; }).sort(function (a, b) { return a.day - b.day || OP.toMin(a.start) - OP.toMin(b.start); }) : []; }
  function childSessions(c) { return OP.S.sessions.filter(function (s) { return s.records[c.id]; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }); }
  function myAnns(c) { return OP.S.announcements.filter(function (a) { return a.audience === "veli" && (a.groups === "all" || (c && c.group && a.groups.indexOf(c.group) >= 0)); }); }
  function allMyAnns() { var seen = {}, out = []; kids().forEach(function (c) { myAnns(c).forEach(function (a) { if (!seen[a.id]) { seen[a.id] = 1; out.push(a); } }); }); return out.sort(function (a, b) { return a.at < b.at ? 1 : -1; }); }
  function myThreads() { return OP.S.threads.filter(function (t) { return t.parent === myName(); }); }
  function unreadCount() { return allMyAnns().filter(function (a) { return a.readBy.indexOf(myName()) < 0; }).length + myThreads().filter(function (t) { return t.unreadParent; }).length; }
  function lessonTag(l) { if (l.state === "iptal") return '<span class="badge b-neutral">İptal</span>'; if (l.state === "telafi") return '<span class="badge b-info">Telafi</span>'; if (l.note && l.note.indexOf("Saat değişti") === 0) return '<span class="badge b-warning">Yeni saat</span>'; return ""; }

  function mshell(tab, title, sub, body, back, opts) {
    var c = child(), ks = kids();
    var nav = [["", "⌂", "Ana sayfa"], ["program", "◷", "Program"], ["yoklama", "✓", "Yoklama"], ["odemeler", "₺", "Ödemeler"], ["mesajlar", "✉", "Mesajlar"]];
    var un = unreadCount();
    var sw = ks.length > 1 && !(opts && opts.noSwitch) ? '<div class="child-switch" role="group" aria-label="Çocuk seçimi">' + ks.map(function (k) { return '<button aria-pressed="' + (c && c.id === k.id) + '" data-act="p-child" data-id="' + k.id + '"><span class="avatar sm' + OP.avatarClass(k.id) + '">' + esc(OP.initials(k.first, k.last)) + "</span>" + esc(k.first) + "</button>"; }).join("") + "</div>" : "";
    return '<p class="m-desk-note">Veli arayüzü mobil öncelikli tasarlandı; masaüstünde telefon genişliğinde gösterilir.</p><div class="mshell"><header class="mtop">' + (back ? '<a class="back" href="' + back + '" aria-label="Geri">‹</a>' : '<span class="logo"><span class="word">olleyy</span></span>') + '<div class="grow"><div class="ttl">' + esc(title) + '</div><div class="sub">' + esc(sub) + '</div></div><a class="back" href="#/veli/ayarlar" aria-label="Bildirim tercihleri" title="Bildirim tercihleri">⚙</a></header>' + sw +
      '<main class="mbody" id="content">' + body + '</main><nav class="mnav" aria-label="Veli menüsü">' + nav.map(function (n) { return '<a href="#/veli' + (n[0] ? "/" + n[0] : "") + '" class="' + (tab === n[0] ? "active" : "") + '"' + (tab === n[0] ? ' aria-current="page"' : "") + '><span class="ico" aria-hidden="true">' + n[1] + "</span>" + n[2] + (n[0] === "mesajlar" && un ? '<span class="dotn">' + un + "</span>" : "") + "</a>"; }).join("") + "</nav></div>";
  }
  function payable(c) { var i = OP.duesInfo(c.id); return i && i.rest > 0 ? i : null; }

  /* Davet kabulü (veli–çocuk eşleştirme, OLB-VL-01) */
  function viewInvite() {
    var ks = kids();
    return '<div class="mshell"><header class="mtop"><span class="logo"><span class="word">olleyy</span></span><div class="grow"><div class="ttl">Kulüp daveti</div><div class="sub">' + esc(OP.S.club.name) + '</div></div></header><main class="mbody"><section class="card card-pad stack"><div class="strong" style="font-size:18px">Merhaba ' + esc(myName().split(" ")[0]) + ',</div><p style="margin:0">' + esc(OP.S.club.name) + " sizi aşağıdaki sporcuların velisi olarak ekledi. Daveti kabul edince ders programı, yoklama ve ödemeleri görebilirsiniz.</p>" + ks.map(function (k) { return '<div class="person"><div class="avatar' + OP.avatarClass(k.id) + '">' + esc(OP.initials(k.first, k.last)) + '</div><div><div class="nm">' + esc(OP.fullName(k)) + '</div><div class="sub">' + esc(k.group ? OP.group(k.group).name : "Grup ataması bekliyor") + "</div></div></div>"; }).join("") +
      OP.field("inv-code", "Telefonunuza gelen doğrulama kodu", '<input class="input" id="inv-code" inputmode="numeric" maxlength="6" placeholder="6 haneli kod">', { req: true, err: "6 haneli kodu girin", help: "Demo: herhangi 6 rakam kabul edilir. Gerçek SMS gönderilmez." }) +
      '<button class="btn btn-primary" data-act="p-invite-accept">Daveti kabul et</button><button class="btn btn-ghost" data-act="p-invite-wrong">Bu çocuk benim değil</button></section></main></div>';
  }

  /* Ana sayfa */
  function viewHome() {
    var c = child();
    if (!c) return mshell("", "Ana sayfa", "", '<div class="card">' + OP.emptyBox("☺", "Bağlı sporcu yok", "Kulübünüz sizi bir sporcuya bağladığında burada görünür.") + "</div>");
    var g = c.group ? OP.group(c.group) : null, ls = childLessons(c);
    var next = ls.filter(function (l) { return l.state !== "iptal" && (l.day > 0 || OP.toMin(l.start) >= 15 * 60); })[0];
    var ss = childSessions(c), k = ss.filter(function (s) { return s.records[c.id] === "katildi"; }).length;
    var rate = ss.length ? Math.round(k / ss.length * 100) : null;
    var pay = payable(c);
    var anns = myAnns(c).filter(function (a) { return a.readBy.indexOf(myName()) < 0; });
    var other = kids().filter(function (x) { return x.id !== c.id && payable(x); });
    var body = (c.status === "pasif" ? '<div class="alert alert-info"><span class="ai">i</span><div>' + esc(c.first) + " kulüpte pasif durumda. Geçmiş kayıtları görebilirsiniz.</div></div>" : "") +
      '<div class="hero"><span class="lbl">' + esc(c.first) + " · " + esc(g ? g.name : "Grup ataması bekliyor") + "</span>" + (next ? '<span class="big">Sıradaki ders: ' + OP.DAYS[next.day] + " " + next.start + '</span><span class="small">' + esc(OP.venue(next.venue).name) + " · Antrenör " + esc(OP.coach(next.coach).name) + "</span>" : '<span class="big">' + (g ? "Bu hafta başka ders yok" : "Kulüp grubu belirleyince dersler burada görünür") + "</span>") + "</div>" +
      (pay ? '<section class="card card-pad stack" style="gap:8px;border-color:#f0b8bd"><div class="row"><span class="strong" style="flex:1">' + esc(OP.S.finance.period) + ' ödemesi</span><span class="badge ' + (pay.state === "kismi" ? "b-warning" : "b-danger") + '">' + (pay.state === "kismi" ? "Kısmi ödendi" : "Ödenmedi") + '</span></div><div style="font-size:24px;font-weight:800">' + OP.money(pay.rest) + '</div><a class="btn btn-primary" href="#/veli/odeme">Olleyy ile öde</a></section>' : (OP.duesInfo(c.id) ? '<section class="card card-pad row"><span class="badge b-success">Ödendi</span><span style="flex:1">' + esc(OP.S.finance.period) + " ödemesi tamam</span></section>" : "")) +
      (other.length ? '<button class="alert alert-warning" style="border:0;text-align:left;cursor:pointer" data-act="p-child" data-id="' + other[0].id + '"><span class="ai">!</span><span>' + esc(other[0].first) + " için de açık ödeme var. Görmek için dokunun.</span></button>" : "") +
      '<div class="stat-row"><div class="stat"><div class="v">' + (rate == null ? "—" : "%" + rate) + '</div><div class="l">Katılım (Aralık)</div></div><div class="stat"><div class="v">' + ss.length + '</div><div class="l">Ders kaydı</div></div><div class="stat"><div class="v">' + ss.filter(function (s) { return s.records[c.id] === "gelmedi"; }).length + '</div><div class="l">Gelmedi</div></div></div>' +
      (anns.length ? '<h2 class="sec">Yeni duyurular</h2>' + anns.map(function (a) { return '<a class="card card-pad" href="#/veli/duyuru/' + a.id + '" style="text-decoration:none;color:inherit;display:block"><div class="row"><span class="badge b-brand">Yeni</span><span class="strong" style="flex:1">' + esc(a.title) + '</span><span>›</span></div><div class="small muted" style="margin-top:4px">' + esc(a.at) + "</div></a>"; }).join("") : "") +
      (next ? '<button class="btn btn-secondary" data-act="p-absent" data-id="' + next.id + '">' + esc(c.first) + " sıradaki derse gelemeyecek</button>" : "");
    return mshell("", "Merhaba " + myName().split(" ")[0], OP.S.club.name, body);
  }

  /* Program (OLB-VL-03) */
  function viewProgram() {
    var c = child(); if (!c) return viewHome();
    var ls = childLessons(c);
    var notices = OP.S.absenceNotices || [];
    var body = ls.length ? OP.DAYS.map(function (d, i) {
      var dl = ls.filter(function (l) { return l.day === i; });
      return dl.length ? '<h2 class="sec">' + d + " · " + OP.dayDate(i).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + "</h2>" + dl.map(function (l) {
        var n = notices.filter(function (x) { return x.athlete === c.id && x.lesson === l.id && x.date === isoOf(l.day); })[0];
        return '<section class="card card-pad stack" style="gap:6px"><div class="row"><div class="time-pill">' + l.start + '</div><div style="flex:1"><div class="strong' + (l.state === "iptal" ? '" style="text-decoration:line-through' : "") + '">' + esc(OP.group(l.group).name) + '</div><div class="small muted">' + l.start + "–" + l.end + " · " + esc(OP.venue(l.venue).name) + "</div></div>" + lessonTag(l) + "</div>" + (l.note ? '<div class="small">' + esc(l.note) + "</div>" : "") + (n ? '<div class="small" style="color:var(--info-600);font-weight:700">Gelemeyeceğini bildirdiniz: ' + esc(n.reason) + "</div>" : (l.state !== "iptal" ? '<button class="btn btn-ghost btn-sm" style="align-self:flex-start" data-act="p-absent" data-id="' + l.id + '">Gelemeyecek</button>' : "")) + "</section>";
      }).join("") : "";
    }).join("") : '<div class="card">' + OP.emptyBox("◷", c.group ? "Bu hafta ders yok" : "Henüz bir gruba atanmadı", c.group ? "" : "Kulüp grubu belirleyince ders programı burada görünür.") + "</div>";
    return mshell("program", "Ders programı", OP.fullName(c) + " · 28 Ara – 3 Oca", body);
  }

  /* Yoklama geçmişi (OLB-VL-04) */
  function viewAttendance() {
    var c = child(); if (!c) return viewHome();
    var ss = childSessions(c);
    var cnt = { katildi: 0, gelmedi: 0, mazeretli: 0 }; ss.forEach(function (s) { cnt[s.records[c.id]]++; });
    var body = '<div class="stat-row"><div class="stat"><div class="v" style="color:var(--success-600)">' + cnt.katildi + '</div><div class="l">Katıldı</div></div><div class="stat"><div class="v" style="color:var(--danger-600)">' + cnt.gelmedi + '</div><div class="l">Gelmedi</div></div><div class="stat"><div class="v" style="color:var(--warning-700)">' + cnt.mazeretli + '</div><div class="l">Mazeretli</div></div></div>' +
      (ss.length ? '<section class="card"><div class="list">' + ss.map(function (s) { var st = ST[s.records[c.id]]; return '<div class="li"><div class="time-pill" style="min-width:74px">' + OP.dateTR(s.date, { day: "numeric", month: "short" }) + '</div><div class="grow"><div class="strong">' + esc(OP.group(s.group).name) + '</div><div class="small muted">' + s.start + " · " + esc(OP.coach(s.coach).name) + (s.notes[c.id] ? " · " + esc(s.notes[c.id]) : "") + '</div></div><span class="badge ' + st[1] + '">' + st[0] + "</span></div>"; }).join("") + "</div></section>" : '<div class="card">' + OP.emptyBox("✓", "Henüz yoklama kaydı yok", "Antrenör ilk yoklamayı kaydettiğinde burada görünür.") + "</div>") +
      '<p class="small muted">Yanlış bir kayıt görürseniz kulübe mesaj gönderebilirsiniz; düzeltmeyi antrenör yapar.</p>';
    return mshell("yoklama", "Yoklama geçmişi", OP.fullName(c), body);
  }

  /* Ödemeler (OLB-VL-05, CLUB-PAY-01) */
  function viewPayments() {
    var c = child(); if (!c) return viewHome();
    var i = OP.duesInfo(c.id);
    var hist = OP.S.payments.filter(function (p) { return p.athlete === c.id; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    var PS = { basarili: ["Başarılı", "b-success"], basarisiz: ["Başarısız", "b-danger"], iptal: ["Vazgeçildi", "b-neutral"] };
    var body = (i ? '<section class="pay-sheet"><div class="row"><span class="strong" style="flex:1">' + esc(OP.S.finance.period) + "</span>" + OP.duesBadge(c.id) + '</div><div class="list" style="margin:0 -18px">' + (i.d.items || [{ label: "Aidat", amount: i.d.amount }]).map(function (it) { return '<div class="li"><div class="grow">' + esc(it.label) + '</div><span class="strong">' + OP.money(it.amount) + "</span></div>"; }).join("") + '<div class="li"><div class="grow muted">Ödenen</div><span>' + OP.money(i.d.paid) + '</span></div></div><div class="row"><span class="muted" style="flex:1">Kalan</span><span class="total">' + OP.money(Math.max(0, i.rest)) + "</span></div>" + (i.rest > 0 ? '<a class="btn btn-primary" href="#/veli/odeme">Olleyy ile online öde</a><p class="small muted" style="margin:0">Ödeme yalnız Olleyy üzerinden online yapılır.</p>' : '<div class="alert alert-success"><span class="ai">✓</span><div>Bu dönemin ödemesi tamamlandı.</div></div>') + "</section>"
      : '<div class="card">' + OP.emptyBox("₺", "Bu dönem için ödeme yok", c.group ? "İlk aidat bir sonraki dönem başında oluşur." : "Aidat, çocuğunuz bir gruba atanınca oluşur.") + "</div>") +
      (hist.length ? '<h2 class="sec">Ödeme geçmişi</h2><section class="card"><div class="list">' + hist.map(function (p) { return '<div class="li"><div class="grow"><div class="strong">' + OP.money(p.amount) + '</div><div class="small muted">' + esc(p.at) + (p.ref ? " · " + esc(p.ref) : "") + (p.reason ? " · " + esc(p.reason) : "") + '</div></div><span class="badge ' + PS[p.status][1] + '">' + PS[p.status][0] + "</span></div>"; }).join("") + "</div></section>" : "");
    return mshell("odemeler", "Ödemeler", OP.fullName(c), body);
  }
  function viewPay() {
    var c = child(); if (!c) return viewHome();
    var i = payable(c);
    if (!i) return mshell("odemeler", "Ödeme", OP.fullName(c), '<div class="card">' + OP.emptyBox("✓", "Ödenecek tutar yok", "", '<a class="btn btn-secondary" href="#/veli/odemeler">Ödemelere dön</a>') + "</div>", "#/veli/odemeler", { noSwitch: true });
    var body = '<section class="pay-sheet"><div class="small muted strong">Ödeme özeti</div><dl class="kv"><dt>Kulüp</dt><dd>' + esc(OP.S.club.name) + "</dd><dt>Sporcu</dt><dd>" + esc(OP.fullName(c)) + "</dd><dt>Dönem</dt><dd>" + esc(OP.S.finance.period) + '</dd></dl><div class="row"><span class="muted" style="flex:1">Ödenecek tutar</span><span class="total">' + OP.money(i.rest) + '</span></div></section>' +
      '<div class="alert alert-demo"><span class="ai">🔒</span><div><b>Maket ödeme adımı.</b> Üründe kart bilgileri Olleyy\'nin ödeme sağlayıcısının güvenli sayfasında girilir. Bu prototip kart bilgisi istemez ve gerçek ödeme almaz. Sonucu aşağıdan seçin.</div></div>' +
      '<button class="btn btn-primary" data-act="p-pay" data-r="basarili">Ödemeyi tamamla (başarılı sonuç)</button><button class="btn btn-secondary" data-act="p-pay" data-r="basarisiz">Başarısız sonucu göster</button><button class="btn btn-ghost" data-act="p-pay" data-r="iptal">Vazgeç</button>';
    return mshell("odemeler", "Olleyy ile öde", OP.fullName(c), body, "#/veli/odemeler", { noSwitch: true });
  }
  function viewPayResult(q) {
    var c = child(), p = OP.S.payments.filter(function (x) { return x.ref === q.ref; })[0];
    if (!p) return viewPayments();
    var body;
    if (p.status === "basarili") body = '<div class="result ok"><div class="ri">✓</div><h2 style="margin:0">Ödeme alındı</h2><p class="muted" style="margin:0">' + OP.money(p.amount) + " · " + esc(OP.fullName(c)) + " · " + esc(OP.S.finance.period) + '</p><p class="small muted" style="margin:0">İşlem no ' + esc(p.ref) + ' · Bilgi fişi e-postanıza gönderilir (demo)</p></div><a class="btn btn-primary" href="#/veli/odemeler">Ödemelere dön</a>';
    else if (p.status === "basarisiz") body = '<div class="result bad"><div class="ri">!</div><h2 style="margin:0">Ödeme tamamlanamadı</h2><p class="muted" style="margin:0">' + esc(p.reason) + '. Hesabınızdan para çekilmedi, borcunuz değişmedi.</p></div><a class="btn btn-primary" href="#/veli/odeme">Tekrar dene</a><a class="btn btn-secondary" href="#/veli/mesajlar">Kulübe yaz</a>';
    else body = '<div class="result neutral"><div class="ri">←</div><h2 style="margin:0">Ödemeden vazgeçildi</h2><p class="muted" style="margin:0">Herhangi bir işlem yapılmadı. Dilediğiniz zaman tekrar ödeyebilirsiniz.</p></div><a class="btn btn-secondary" href="#/veli/odemeler">Ödemelere dön</a>';
    return mshell("odemeler", "Ödeme sonucu", OP.fullName(c), body, null, { noSwitch: true });
  }

  /* Mesajlar ve duyurular (OLB-VL-06) */
  function viewMessages(tid) {
    if (tid === "yeni") {
      var ks = kids();
      return mshell("mesajlar", "Yeni mesaj", OP.S.club.name, '<section class="card card-pad stack">' + OP.field("pm-child", "Hangi çocuğunuzla ilgili?", '<select class="input" id="pm-child">' + OP.options(ks.map(function (k) { return [k.id, OP.fullName(k)]; }), (child() || {}).id) + "</select>") + OP.field("pm-subj", "Konu", '<input class="input" id="pm-subj" placeholder="Örn. ders saati">', { req: true }) + OP.field("pm-text", "Mesajınız", '<textarea class="input" id="pm-text"></textarea>', { req: true }) + '<button class="btn btn-primary" data-act="p-thread-new">Gönder</button></section>', "#/veli/mesajlar", { noSwitch: true });
    }
    if (tid) {
      var t = OP.byId(OP.S.threads, tid);
      if (!t || t.parent !== myName()) return viewMessages();
      if (t.unreadParent) { t.unreadParent = false; OP.save(); }
      return mshell("mesajlar", t.subject, OP.fullName(OP.athlete(t.athlete)) + " · " + OP.S.club.name, '<div class="bubbles">' + t.messages.map(function (m) { return '<div class="bubble ' + (m.from === "veli" ? "me" : "them") + '">' + esc(m.text) + '<div class="t">' + (m.from === "veli" ? "Siz" : "Kulüp") + " · " + esc(m.at) + "</div></div>"; }).join("") + '</div><div class="composer"><label class="sr-only" for="pm-reply">Yanıt</label><textarea class="input" id="pm-reply" placeholder="Mesaj yazın"></textarea><button class="btn btn-brand" data-act="p-reply" data-id="' + t.id + '">Gönder</button></div>', "#/veli/mesajlar", { noSwitch: true });
    }
    var anns = allMyAnns(), th = myThreads();
    return mshell("mesajlar", "Mesajlar", "Kulüp ile iletişim", '<a class="btn btn-primary" href="#/veli/mesajlar/yeni">+ Kulübe mesaj yaz</a><h2 class="sec">Mesajlarım</h2>' + (th.length ? '<section class="card"><div class="list">' + th.map(function (t) { var last = t.messages[t.messages.length - 1]; return '<a class="li" href="#/veli/mesajlar/' + t.id + '"><div class="grow"><div class="strong">' + esc(t.subject) + '</div><div class="small muted">' + esc(OP.athlete(t.athlete).first) + " · " + esc(last.text.slice(0, 60)) + "</div></div>" + (t.unreadParent ? '<span class="badge b-brand">Yeni yanıt</span>' : '<span class="small muted">' + esc(last.at.slice(5, 10).split("-").reverse().join(".")) + "</span>") + "</a>"; }).join("") + "</div></section>" : '<div class="card">' + OP.emptyBox("✉", "Henüz mesaj yok", "") + "</div>") +
      '<h2 class="sec">Duyurular</h2>' + (anns.length ? '<section class="card"><div class="list">' + anns.map(function (a) { var un = a.readBy.indexOf(myName()) < 0; return '<a class="li" href="#/veli/duyuru/' + a.id + '"><div class="grow"><div class="strong">' + esc(a.title) + '</div><div class="small muted">' + esc(a.at) + "</div></div>" + (un ? '<span class="badge b-brand">Yeni</span>' : "") + "</a>"; }).join("") + "</div></section>" : '<div class="card">' + OP.emptyBox("✉", "Duyuru yok", "") + "</div>"), null, { noSwitch: true });
  }
  function viewAnnouncement(id) {
    var a = OP.byId(OP.S.announcements, id);
    if (!a) return viewMessages();
    if (a.readBy.indexOf(myName()) < 0) { a.readBy.push(myName()); OP.save(); }
    return mshell("mesajlar", "Duyuru", OP.S.club.name, '<section class="card card-pad stack"><div class="strong" style="font-size:18px">' + esc(a.title) + '</div><div class="small muted">' + esc(a.at) + " · " + esc(a.by) + "</div><div>" + esc(a.body) + "</div></section>", "#/veli/mesajlar", { noSwitch: true });
  }

  /* Bildirim tercihleri (OLB-IL-02, -04, -06) */
  function viewSettings() {
    var pr = OP.S.parentPrefs[myName()] || (OP.S.parentPrefs[myName()] = { absence: true, cancel: true, renewal: true, birthday: false, ch: { push: true, email: true, sms: false } });
    function sw(id, label, help, on, dis) { return '<label class="switch" style="justify-content:space-between;width:100%"><span><span class="strong">' + label + '</span><br><span class="small muted">' + help + '</span></span><input type="checkbox" data-pref="' + id + '"' + (on ? " checked" : "") + (dis ? " disabled" : "") + '><span class="tr" aria-hidden="true"></span></label>'; }
    var N = OP.S.notify;
    return mshell("", "Bildirim tercihleri", myName(), '<section class="card card-pad stack">' + sw("absence", "Devamsızlık", "Çocuğum derse gelmediğinde haber ver" + (N.absence.on ? "" : " (kulüp kapattı)"), pr.absence, !N.absence.on) + sw("cancel", "Ders iptali ve saat değişikliği", "Program değişince haber ver", pr.cancel, !N.cancel.on) + sw("renewal", "Dönem yenileme hatırlatması", "Dönem bitmeden " + N.renewal.days + " gün önce", pr.renewal, !N.renewal.on) + sw("birthday", "Doğum günü kutlaması", "Kulübün çocuğuma doğum günü mesajı göndermesine izin veriyorum (isteğe bağlı)", pr.birthday, !N.birthday.on) + '</section><h2 class="sec">Kanallar</h2><section class="card card-pad stack">' + sw("ch.push", "Uygulama bildirimi", "", pr.ch.push) + sw("ch.email", "E-posta", "", pr.ch.email) + sw("ch.sms", "SMS", "", pr.ch.sms) + '</section><p class="small muted">Tercihler bu demoda yalnız kaydedilir; gerçek bildirim gönderilmez.</p>', "#/veli", { noSwitch: true });
  }

  OP.routes.veli = function (p, q) {
    if (!myName()) { OP.S.ui.parent = OP.S.demoParents[0]; }
    if (kids().length && kids().every(function (k) { return k.parentStatus !== "doğrulandı"; })) return { html: viewInvite(), title: "Kulüp daveti" };
    var sub = p[1], html;
    if (!sub) html = viewHome();
    else if (sub === "program") html = viewProgram();
    else if (sub === "yoklama") html = viewAttendance();
    else if (sub === "odemeler") html = viewPayments();
    else if (sub === "odeme") html = viewPay();
    else if (sub === "odeme-sonuc") html = viewPayResult(q);
    else if (sub === "mesajlar") html = viewMessages(p[2]);
    else if (sub === "duyuru") html = viewAnnouncement(p[2]);
    else if (sub === "ayarlar") html = viewSettings();
    else html = viewHome();
    return { html: html, title: "Veli" };
  };

  var A = OP.actions;
  A["p-child"] = function (el) { var k = OP.athlete(el.dataset.id); if (!k || k.parent !== myName()) return; OP.S.ui.childId = k.id; OP.save(); OP.render(); OP.toast(k.first + " seçildi"); };
  A["p-invite-accept"] = function () { var v = OP.fieldVal("inv-code"); var ok = /^\d{6}$/.test(v); OP.invalid("inv-code", !ok); if (!ok) return; kids().forEach(function (k) { k.parentStatus = "doğrulandı"; k.history.push([OP.S.today, "Veli daveti kabul etti, hesap doğrulandı"]); }); OP.log(myName() + " veli davetini kabul etti"); OP.save(); OP.render(); OP.toast("Hesabınız doğrulandı"); };
  A["p-invite-wrong"] = function () { OP.openModal("Kulübe bildir", "<p style=\"margin:0\">Kulübe, bu davetin yanlış kişiye gittiği bildirilir ve davet kapatılır. Hiçbir sporcu bilgisi size gösterilmez.</p>", '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-danger-solid btn" data-act="p-invite-wrong-ok">Bildir</button>'); };
  A["p-invite-wrong-ok"] = function () { OP.closeModal(true); OP.log("Veli davetinin yanlış kişiye gittiği bildirildi: " + myName()); OP.save(); OP.toast("Kulübe bildirildi (demo)"); };
  A["p-absent"] = function (el) {
    var l = OP.byId(OP.S.lessons, el.dataset.id), c = child();
    OP.openModal("Derse gelemeyecek", "<p style=\"margin:0\"><b>" + esc(c.first) + "</b> · " + OP.DAYS[l.day] + " " + l.start + " · " + esc(OP.group(l.group).name) + "</p>" + OP.field("ab-reason", "Neden", '<select class="input" id="ab-reason">' + OP.options([["Hastalık", "Hastalık"], ["Okul etkinliği", "Okul etkinliği"], ["Aile programı", "Aile programı"], ["Diğer", "Diğer"]], "Hastalık") + "</select>") + '<p class="small muted" style="margin:0">Antrenör yoklamada bu bildirimi görür ve “mazeretli” olarak işaretler.</p>', '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="p-absent-ok" data-id="' + l.id + '">Bildir</button>');
  };
  A["p-absent-ok"] = function (el) { var l = OP.byId(OP.S.lessons, el.dataset.id), c = child(); OP.S.absenceNotices = OP.S.absenceNotices || []; OP.S.absenceNotices.push({ athlete: c.id, lesson: l.id, date: isoOf(l.day), reason: OP.fieldVal("ab-reason"), at: OP.nowStamp() }); OP.log(myName() + ": " + c.first + " " + OP.DAYS[l.day] + " dersine gelemeyecek"); OP.save(); OP.closeModal(true); OP.render(); OP.toast("Antrenöre bildirildi"); };
  A["p-pay"] = function (el) {
    var c = child(), i = payable(c); if (!i) return;
    var r = el.dataset.r, ref = "OLY-" + (++OP.S.ui.seq);
    var rec = { athlete: c.id, amount: i.rest, status: r, at: OP.nowStamp(), ref: ref };
    if (r === "basarili") { i.d.paid = i.d.amount; i.d.channel = "Olleyy online"; i.d.date = OP.S.today; c.history.push([OP.S.today, "Veli Olleyy ile online ödedi: " + OP.money(rec.amount)]); OP.log("Online ödeme: " + OP.fullName(c) + " " + OP.money(rec.amount)); }
    if (r === "basarisiz") rec.reason = "Banka onayı alınamadı (demo)";
    OP.S.payments.push(rec); OP.save(); OP.go("#/veli/odeme-sonuc?ref=" + ref);
  };
  A["p-thread-new"] = function () {
    var s = OP.fieldVal("pm-subj"), t = OP.fieldVal("pm-text"); OP.invalid("pm-subj", !s); OP.invalid("pm-text", !t); if (!s || !t) return;
    var id = "t" + (++OP.S.ui.seq);
    OP.S.threads.unshift({ id: id, parent: myName(), athlete: OP.fieldVal("pm-child"), subject: s, unreadAdmin: true, unreadParent: false, messages: [{ from: "veli", text: t, at: OP.nowStamp() }] });
    OP.log("Veli mesajı: " + myName() + " · " + s); OP.save(); OP.go("#/veli/mesajlar/" + id); OP.toast("Mesajınız kulübe iletildi");
  };
  A["p-reply"] = function (el) { var t = OP.byId(OP.S.threads, el.dataset.id), v = OP.fieldVal("pm-reply"); if (!v) { OP.toast("Mesaj boş", "err"); return; } t.messages.push({ from: "veli", text: v, at: OP.nowStamp() }); t.unreadAdmin = true; OP.save(); OP.render(); };
  document.addEventListener("change", function (e) {
    var k = e.target.dataset && e.target.dataset.pref; if (!k) return;
    var pr = OP.S.parentPrefs[myName()]; var parts = k.split(".");
    if (parts.length === 2) pr[parts[0]][parts[1]] = e.target.checked; else pr[k] = e.target.checked;
    OP.save(); OP.toast("Tercih kaydedildi");
  });
})();
