/* D2 · Antrenör mobil arayüzü (tasarım maketi).
   Antrenör yalnız kendisine atanmış grupları ve şubeleri görür; veli finansı, maaş ve iletişim bilgisi gösterilmez. */
(function () {
  "use strict";
  var OP = window.OP;
  var esc = OP.esc;
  var STATUS = { katildi: ["Katıldı", "b-success"], gelmedi: ["Gelmedi", "b-danger"], mazeretli: ["Mazeretli", "b-warning"] };

  function me() { return OP.coach(OP.S.ui.coachId) || OP.S.coaches[0]; }
  function myGroups() { var c = me(); return OP.S.groups.filter(function (g) { return g.coach === c.id; }); }
  function myGroupIds() { return myGroups().map(function (g) { return g.id; }); }
  function myLessons() { var ids = myGroupIds(); return OP.S.lessons.filter(function (l) { return ids.indexOf(l.group) >= 0; }).sort(function (a, b) { return a.day - b.day || OP.toMin(a.start) - OP.toMin(b.start); }); }
  function isoOf(day) { var d = OP.dayDate(day); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function sessionFor(l) { var iso = isoOf(l.day); return OP.S.sessions.filter(function (s) { return s.lessonId === l.id && s.date === iso; })[0] || null; }
  function statusBadge(st) { var x = STATUS[st]; return x ? '<span class="badge ' + x[1] + '">' + x[0] + "</span>" : '<span class="badge b-neutral">İşaretlenmedi</span>'; }
  function noticesFor(l) { var iso = isoOf(l.day); return (OP.S.absenceNotices || []).filter(function (n) { return n.lesson === l.id && n.date === iso; }); }

  function mshell(tab, title, sub, body, back) {
    var nav = [["", "☀", "Bugün"], ["program", "◷", "Program"], ["gruplar", "▦", "Gruplar"], ["duyurular", "✉", "Duyurular"], ["profil", "☺", "Profil"]];
    var unread = OP.S.announcements.filter(function (a) { return a.audience === "personel" && a.readBy.indexOf(me().id) < 0; }).length;
    return '<p class="m-desk-note">Antrenör arayüzü mobil öncelikli tasarlandı; masaüstünde telefon genişliğinde gösterilir.</p><div class="mshell"><header class="mtop">' + (back ? '<a class="back" href="' + back + '" aria-label="Geri">‹</a>' : '<span class="avatar' + OP.avatarClass(me().id) + '" aria-hidden="true">' + esc(OP.initials.apply(null, me().name.split(" "))) + "</span>") + '<div class="grow"><div class="ttl">' + esc(title) + '</div><div class="sub">' + esc(sub) + "</div></div></header>" +
      '<main class="mbody" id="content">' + body + '</main><nav class="mnav" aria-label="Antrenör menüsü">' + nav.map(function (n) { return '<a href="#/antrenor' + (n[0] ? "/" + n[0] : "") + '" class="' + (tab === n[0] ? "active" : "") + '"' + (tab === n[0] ? ' aria-current="page"' : "") + '><span class="ico" aria-hidden="true">' + n[1] + "</span>" + n[2] + (n[0] === "duyurular" && unread ? '<span class="dotn">' + unread + "</span>" : "") + "</a>"; }).join("") + "</nav></div>";
  }

  function lessonCard(l, opts) {
    var g = OP.group(l.group), ses = sessionFor(l), today = l.day === 0;
    var st = l.state === "iptal" ? '<span class="badge b-neutral">İptal</span>' : (l.state === "telafi" ? '<span class="badge b-info">Telafi</span>' : "");
    var att = ses ? '<span class="badge b-success">Yoklama alındı · ' + count(ses).katildi + "/" + Object.keys(ses.records).length + "</span>" : (today && l.state !== "iptal" ? '<span class="badge b-warning">Yoklama bekliyor</span>' : "");
    var nn = noticesFor(l).length;
    var act = "";
    if (l.state !== "iptal" && today) act = '<a class="btn ' + (ses ? "btn-secondary" : "btn-primary") + '" href="#/antrenor/yoklama/' + l.id + '">' + (ses ? "Yoklamayı gör" : "Yoklama al") + "</a>";
    return '<section class="card card-pad stack" style="gap:10px"><div class="row"><div class="time-pill">' + l.start + '</div><div style="flex:1;min-width:0"><div class="strong">' + esc(g.name) + '</div><div class="small muted">' + (opts && opts.day ? OP.DAYS[l.day] + " · " : "") + l.start + "–" + l.end + " · " + esc(OP.venue(l.venue).name) + " · " + OP.members(g.id).length + " sporcu</div></div></div>" +
      ((st || att || nn) ? '<div class="row wrap">' + st + att + (nn ? '<span class="badge b-info">' + nn + " veli mazeret bildirdi</span>" : "") + (l.note ? '<span class="small muted">' + esc(l.note) + "</span>" : "") + "</div>" : "") +
      '<div class="row wrap">' + act + '<button class="btn btn-secondary btn-sm" data-act="c-lesson" data-id="' + l.id + '">Ders işlemleri</button></div></section>';
  }
  function count(ses) { var c = { katildi: 0, gelmedi: 0, mazeretli: 0, bos: 0 }; Object.keys(ses.records).forEach(function (k) { c[ses.records[k] || "bos"]++; }); return c; }

  /* Bugün */
  function viewToday() {
    var c = me(), ls = myLessons().filter(function (l) { return l.day === 0; });
    var next = myLessons().filter(function (l) { return l.day > 0 && l.state !== "iptal"; })[0];
    var tasks = OP.S.tasks.filter(function (t) { return t.staff === c.id && t.status !== "tamam"; });
    var ann = OP.S.announcements.filter(function (a) { return a.audience === "personel" && a.readBy.indexOf(c.id) < 0; });
    var body = '<div class="hero"><span class="lbl">' + OP.dateTR(OP.S.today, { weekday: "long", day: "numeric", month: "long" }) + '</span><span class="big">Merhaba ' + esc(c.name.split(" ")[0]) + ", bugün " + ls.filter(function (l) { return l.state !== "iptal"; }).length + " dersin var</span><span class=\"small\">" + myGroups().length + " grup · " + myGroups().map(function (g) { return OP.members(g.id).length; }).reduce(function (a, b) { return a + b; }, 0) + " sporcu</span></div>" +
      '<h2 class="sec">Bugünkü dersler</h2>' + (ls.length ? ls.map(function (l) { return lessonCard(l); }).join("") : '<div class="card">' + OP.emptyBox("☀", "Bugün dersin yok", next ? "Sıradaki ders: " + OP.DAYS[next.day] + " " + next.start : "Bu hafta başka ders yok.") + "</div>") +
      (next ? '<h2 class="sec">Sıradaki</h2>' + lessonCard(next, { day: true }) : "") +
      (ann.length ? '<a class="card card-pad row" href="#/antrenor/duyurular" style="text-decoration:none;color:inherit"><span class="badge b-brand">' + ann.length + ' yeni</span><span class="strong" style="flex:1">' + esc(ann[0].title) + "</span><span>›</span></a>" : "") +
      (tasks.length ? '<h2 class="sec">Görevlerim</h2><section class="card"><div class="list">' + tasks.map(taskRow).join("") + "</div></section>" : "");
    return mshell("", "Bugün", c.name + " · Antrenör", body);
  }
  function taskRow(t) { var lab = { acik: ["Açık", "b-neutral"], devam: ["Devam ediyor", "b-info"], tamam: ["Tamamlandı", "b-success"] }[t.status]; return '<div class="li"><div class="grow"><div class="strong">' + esc(t.title) + '</div><div class="small muted">Son tarih ' + OP.dateTR(t.due, { day: "numeric", month: "short" }) + '</div></div><button class="badge ' + lab[1] + '" style="border:0;cursor:pointer" data-act="c-task" data-id="' + t.id + '" aria-label="Durumu değiştir: ' + lab[0] + '">' + lab[0] + " ▾</button></div>"; }

  /* Yoklama */
  function viewAttendance(lid) {
    var l = OP.byId(OP.S.lessons, lid);
    if (!l || myGroupIds().indexOf(l.group) < 0) return mshell("", "Yoklama", "", '<div class="card">' + OP.emptyBox("⚠", "Bu derse erişiminiz yok", "Yalnız size atanmış grupların yoklamasını alabilirsiniz.", '<a class="btn btn-primary" href="#/antrenor">Bugüne dön</a>') + "</div>", "#/antrenor");
    var g = OP.group(l.group), ses = sessionFor(l), iso = isoOf(l.day);
    var sub = OP.DAYS[l.day] + " " + l.start + "–" + l.end + " · " + OP.venue(l.venue).name;
    if (l.state === "iptal") return mshell("", g.name, sub, '<div class="card">' + OP.emptyBox("✕", "Bu ders iptal edildi", l.note || "", "") + "</div>", "#/antrenor");
    if (l.day !== 0) return mshell("", g.name, sub, '<div class="card">' + OP.emptyBox("◷", "Yoklama ders günü açılır", "Bu ders " + OP.DAYS[l.day] + " günü. Demo yalnız bugünkü derslerin yoklamasını açar.", '<a class="btn btn-secondary" href="#/antrenor/program">Programa dön</a>') + "</div>", "#/antrenor/program");
    var ms = OP.members(g.id).sort(function (a, b) { return OP.fullName(a).localeCompare(OP.fullName(b), "tr"); });
    var notices = noticesFor(l);
    var draftKey = l.id + "@" + iso;
    if (ses && OP.S.ui.editSession !== draftKey) {
      var c = count(ses);
      var abs = ms.filter(function (a) { return ses.records[a.id] && ses.records[a.id] !== "katildi"; });
      var body = '<div class="alert alert-success"><span class="ai">✓</span><div><b>Yoklama kaydedildi.</b> ' + esc(ses.savedAt) + '</div></div><div class="stat-row"><div class="stat"><div class="v" style="color:var(--success-600)">' + c.katildi + '</div><div class="l">Katıldı</div></div><div class="stat"><div class="v" style="color:var(--danger-600)">' + c.gelmedi + '</div><div class="l">Gelmedi</div></div><div class="stat"><div class="v" style="color:var(--warning-700)">' + c.mazeretli + '</div><div class="l">Mazeretli</div></div></div>' +
        (abs.length ? '<h2 class="sec">Katılmayanlar</h2><section class="card"><div class="list">' + abs.map(function (a) { return '<div class="li"><div class="avatar sm' + OP.avatarClass(a.id) + '">' + esc(OP.initials(a.first, a.last)) + '</div><div class="grow"><div class="strong">' + esc(OP.fullName(a)) + "</div>" + (ses.notes[a.id] ? '<div class="small muted">' + esc(ses.notes[a.id]) + "</div>" : "") + "</div>" + statusBadge(ses.records[a.id]) + "</div>"; }).join("") + "</div></section>" : "") +
        (OP.S.notify.absence.on && c.gelmedi ? '<div class="alert alert-info"><span class="ai">i</span><div>"Gelmedi" işaretlenen ' + c.gelmedi + " sporcunun velisine devamsızlık bildirimi hazırlandı (kulüp ayarı açık; gerçek gönderim yok).</div></div>" : "") +
        (ses.edits.length ? '<h2 class="sec">Düzeltme geçmişi</h2><section class="card"><div class="list">' + ses.edits.map(function (e) { return '<div class="li"><div class="grow"><div class="strong">' + esc(OP.fullName(OP.athlete(e.athlete))) + ": " + STATUS[e.from][0] + " → " + STATUS[e.to][0] + '</div><div class="small muted">' + esc(e.at) + " · " + esc(e.reason) + "</div></div></div>"; }).join("") + "</div></section>" : "") +
        '<button class="btn btn-secondary" data-act="c-att-edit" data-id="' + l.id + '">Yoklamayı düzelt</button>';
      return mshell("", g.name, sub, body, "#/antrenor");
    }
    OP.S.drafts = OP.S.drafts || {};
    var dr = OP.S.drafts[draftKey];
    if (!dr && ses) { dr = OP.S.drafts[draftKey] = { records: JSON.parse(JSON.stringify(ses.records)), notes: JSON.parse(JSON.stringify(ses.notes)), editing: true }; }
    if (!dr) {
      var body0 = '<section class="card card-pad stack"><div class="strong" style="font-size:16px">' + ms.length + ' sporcu</div><p class="muted" style="margin:0">Herkesi “katıldı” olarak başlatıp yalnız gelmeyenleri değiştirmek en hızlı yoldur.</p>' + (notices.length ? '<div class="alert alert-info"><span class="ai">i</span><div>' + notices.length + " veli bu ders için mazeret bildirdi; bu sporcular “mazeretli” olarak gelir.</div></div>" : "") + '<button class="btn btn-primary" data-act="c-att-start" data-id="' + l.id + '" data-mode="all">Hepsini “katıldı” ile başlat</button><button class="btn btn-secondary" data-act="c-att-start" data-id="' + l.id + '" data-mode="empty">Boş başlat</button></section>';
      return mshell("", g.name, sub, body0, "#/antrenor");
    }
    var unmarked = ms.filter(function (a) { return !dr.records[a.id]; }).length;
    var rows = ms.map(function (a) {
      var st = dr.records[a.id];
      return '<div class="att-row' + (st ? "" : " unmarked") + '"><div class="top"><div class="avatar sm' + OP.avatarClass(a.id) + '">' + esc(OP.initials(a.first, a.last)) + '</div><div class="grow"><div class="strong">' + esc(OP.fullName(a)) + '</div><div class="small muted">' + OP.birthYear(a.birth) + "</div></div></div>" +
        '<div class="seg" role="group" aria-label="' + esc(OP.fullName(a)) + ' yoklama">' + ["katildi", "gelmedi", "mazeretli"].map(function (k) { return '<button class="s-' + k + '" aria-pressed="' + (st === k) + '" data-act="c-att-set" data-key="' + draftKey + '" data-a="' + a.id + '" data-v="' + k + '">' + STATUS[k][0] + "</button>"; }).join("") + "</div>" +
        (st === "mazeretli" ? '<label class="sr-only" for="note-' + a.id + '">Mazeret notu</label><input class="input" id="note-' + a.id + '" data-note-key="' + draftKey + '" data-a="' + a.id + '" placeholder="Mazeret notu (isteğe bağlı)" value="' + esc(dr.notes[a.id] || "") + '">' : "") + "</div>";
    }).join("");
    var body2 = (dr.editing ? '<div class="alert alert-warning"><span class="ai">✎</span><div>Kaydedilmiş yoklamayı düzeltiyorsunuz. Değişen her kayıt için gerekçe istenir ve geçmişte saklanır.</div></div>' : "") +
      '<div class="row"><button class="btn btn-ghost btn-sm" data-act="c-att-all" data-key="' + draftKey + '">Hepsini katıldı yap</button><span style="flex:1"></span><span class="small muted">' + ms.length + " sporcu</span></div>" + rows +
      '<div class="sticky-foot"><div class="grow">' + (unmarked ? '<span style="color:var(--warning-700)">' + unmarked + " sporcu işaretlenmedi</span>" : "Tüm sporcular işaretlendi") + '</div><button class="btn btn-primary" data-act="c-att-save" data-id="' + l.id + '"' + (unmarked ? " disabled" : "") + ">" + (dr.editing ? "Düzeltmeyi kaydet" : "Yoklamayı kaydet") + "</button></div>";
    return mshell("", g.name, sub, body2, "#/antrenor");
  }

  /* Program */
  function viewProgram() {
    var ls = myLessons();
    var byDay = OP.DAYS.map(function (d, i) { var dl = ls.filter(function (l) { return l.day === i; }); return dl.length ? '<h2 class="sec">' + d + " · " + OP.dayDate(i).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + "</h2>" + dl.map(function (l) { return lessonCard(l); }).join("") : ""; }).join("");
    return mshell("program", "Ders programı", "28 Aralık – 3 Ocak", '<button class="btn btn-primary" data-act="c-new-lesson">+ Ders ekle</button>' + (byDay || '<div class="card">' + OP.emptyBox("◷", "Bu hafta dersiniz yok", "") + "</div>"));
  }

  /* Gruplar */
  function rateOf(aid, gid) { var ss = OP.S.sessions.filter(function (s) { return s.group === gid && s.records[aid]; }); if (!ss.length) return null; var k = ss.filter(function (s) { return s.records[aid] === "katildi"; }).length; return Math.round(k / ss.length * 100); }
  function viewGroups(gid) {
    if (gid) {
      var g = OP.group(gid);
      if (!g || g.coach !== me().id) return mshell("gruplar", "Grup", "", '<div class="card">' + OP.emptyBox("⚠", "Bu gruba erişiminiz yok", "", '<a class="btn btn-primary" href="#/antrenor/gruplar">Gruplarım</a>') + "</div>", "#/antrenor/gruplar");
      var ms = OP.members(g.id).sort(function (a, b) { return OP.fullName(a).localeCompare(OP.fullName(b), "tr"); });
      return mshell("gruplar", g.name, g.ages + " · " + g.plan, '<section class="card card-pad">' + OP.capHtml(g) + '</section><section class="card"><div class="list">' + ms.map(function (a) { var r = rateOf(a.id, g.id); return '<div class="li"><div class="avatar sm' + OP.avatarClass(a.id) + '">' + esc(OP.initials(a.first, a.last)) + '</div><div class="grow"><div class="strong">' + esc(OP.fullName(a)) + '</div><div class="small muted">' + OP.birthYear(a.birth) + " doğumlu</div></div>" + (r == null ? '<span class="badge b-neutral">Yeni</span>' : '<span class="badge ' + (r >= 80 ? "b-success" : (r >= 60 ? "b-warning" : "b-danger")) + '">Katılım %' + r + "</span>") + "</div>"; }).join("") + '</div></section><p class="small muted">Veli iletişim bilgileri ve aidat durumu antrenör ekranında gösterilmez. Veliye ulaşmak için kulüp yönetimiyle iletişime geçin.</p>', "#/antrenor/gruplar");
    }
    var gs = myGroups();
    return mshell("gruplar", "Gruplarım", me().name, gs.length ? gs.map(function (g) { return '<a class="card group-card" href="#/antrenor/gruplar/' + g.id + '"><div class="gtitle">' + esc(g.name) + '</div><div class="small muted">' + esc(g.ages) + " · " + esc(g.plan) + " · " + esc(OP.branchName(g.branch)) + "</div>" + OP.capHtml(g) + "</a>"; }).join("") : '<div class="card">' + OP.emptyBox("▦", "Size atanmış grup yok", "Kulüp yöneticiniz grup atadığında burada görünür.") + "</div>");
  }

  /* Duyurular */
  function viewAnnouncements() {
    var c = me(), ids = myGroupIds();
    var staff = OP.S.announcements.filter(function (a) { return a.audience === "personel"; });
    var parents = OP.S.announcements.filter(function (a) { return a.audience === "veli" && (a.groups === "all" || a.groups.some(function (g) { return ids.indexOf(g) >= 0; })); });
    function item(a, mine) { var unread = mine && a.readBy.indexOf(c.id) < 0; return '<section class="card card-pad stack" style="gap:6px"><div class="row">' + (unread ? '<span class="badge b-brand">Yeni</span>' : "") + '<span class="strong" style="flex:1">' + esc(a.title) + '</span></div><div class="small muted">' + esc(a.at) + " · " + esc(a.by) + "</div><div>" + esc(a.body) + "</div>" + (unread ? '<button class="btn btn-secondary btn-sm" style="align-self:flex-start" data-act="c-ann-read" data-id="' + a.id + '">Okudum</button>' : "") + "</section>"; }
    return mshell("duyurular", "Duyurular", "Kulüpten gelenler", '<h2 class="sec">Personele</h2>' + (staff.length ? staff.map(function (a) { return item(a, true); }).join("") : '<div class="card">' + OP.emptyBox("✉", "Duyuru yok", "") + "</div>") + '<h2 class="sec">Gruplarınızın velilerine gönderilenler</h2>' + (parents.length ? parents.map(function (a) { return item(a, false); }).join("") : '<div class="card">' + OP.emptyBox("✉", "Duyuru yok", "") + "</div>"));
  }

  /* Profil: izin ve görevler */
  function viewProfile() {
    var c = me();
    var lv = OP.S.leaves.filter(function (x) { return x.staff === c.id; });
    var LV = { bekliyor: ["Onay bekliyor", "b-warning"], onaylandi: ["Onaylandı", "b-success"], reddedildi: ["Reddedildi", "b-danger"] };
    var tasks = OP.S.tasks.filter(function (t) { return t.staff === c.id; });
    return mshell("profil", c.name, "Antrenör · " + c.branches.map(OP.branchName).join(", "), '<section class="card card-pad"><dl class="kv"><dt>Branş</dt><dd>' + esc(c.sport) + "</dd><dt>Şube</dt><dd>" + c.branches.map(OP.branchName).join(", ") + "</dd><dt>Gruplar</dt><dd>" + myGroups().map(function (g) { return esc(g.name); }).join(", ") + "</dd></dl></section>" +
      '<h2 class="sec">İzinlerim</h2><button class="btn btn-secondary" data-act="c-leave">+ İzin talebi</button>' + (lv.length ? '<section class="card"><div class="list">' + lv.map(function (x) { return '<div class="li"><div class="grow"><div class="strong">' + OP.dateTR(x.from, { day: "numeric", month: "short" }) + (x.to !== x.from ? " – " + OP.dateTR(x.to, { day: "numeric", month: "short" }) : "") + '</div><div class="small muted">' + esc(x.reason) + '</div></div><span class="badge ' + LV[x.status][1] + '">' + LV[x.status][0] + "</span></div>"; }).join("") + "</div></section>" : "") +
      '<h2 class="sec">Görevlerim</h2>' + (tasks.length ? '<section class="card"><div class="list">' + tasks.map(taskRow).join("") + "</div></section>" : '<div class="card">' + OP.emptyBox("✓", "Görev yok", "") + "</div>") +
      '<p class="small muted">Maaş, avans ve prim bilgileri bu demoda yalnız yönetici ve muhasebe ekranında görünür.</p>');
  }

  OP.routes.antrenor = function (p) {
    var sub = p[1], html;
    if (!sub) html = viewToday();
    else if (sub === "yoklama") html = viewAttendance(p[2]);
    else if (sub === "program") html = viewProgram();
    else if (sub === "gruplar") html = viewGroups(p[2]);
    else if (sub === "duyurular") html = viewAnnouncements();
    else if (sub === "profil") html = viewProfile();
    else html = mshell("", "Bulunamadı", "", '<div class="card">' + OP.emptyBox("🧭", "Bu ekran yok", "", '<a class="btn btn-primary" href="#/antrenor">Bugün</a>') + "</div>", "#/antrenor");
    return { html: html, title: "Antrenör" };
  };

  /* Eylemler */
  var A = OP.actions;
  A["c-att-start"] = function (el) {
    var l = OP.byId(OP.S.lessons, el.dataset.id), iso = isoOf(l.day), key = l.id + "@" + iso, rec = {}, notes = {};
    OP.members(l.group).forEach(function (a) { if (el.dataset.mode === "all") rec[a.id] = "katildi"; });
    noticesFor(l).forEach(function (n) { rec[n.athlete] = "mazeretli"; notes[n.athlete] = "Veli bildirdi: " + n.reason; });
    OP.S.drafts = OP.S.drafts || {}; OP.S.drafts[key] = { records: rec, notes: notes };
    OP.save(); OP.render();
  };
  A["c-att-set"] = function (el) { var dr = OP.S.drafts[el.dataset.key]; dr.records[el.dataset.a] = el.dataset.v; OP.save(); var y = window.scrollY; OP.render(); window.scrollTo(0, y); };
  A["c-att-all"] = function (el) { var dr = OP.S.drafts[el.dataset.key]; Object.keys(dr.records).concat(OP.members(OP.byId(OP.S.lessons, el.dataset.key.split("@")[0]).group).map(function (a) { return a.id; })).forEach(function (id) { if (dr.records[id] !== "mazeretli") dr.records[id] = "katildi"; }); OP.save(); OP.render(); };
  A["c-att-edit"] = function (el) { var l = OP.byId(OP.S.lessons, el.dataset.id); OP.S.ui.editSession = l.id + "@" + isoOf(l.day); var ses = sessionFor(l); OP.S.drafts = OP.S.drafts || {}; OP.S.drafts[l.id + "@" + isoOf(l.day)] = { records: JSON.parse(JSON.stringify(ses.records)), notes: JSON.parse(JSON.stringify(ses.notes)), editing: true }; OP.save(); OP.render(); };
  A["c-att-save"] = function (el) {
    var l = OP.byId(OP.S.lessons, el.dataset.id), iso = isoOf(l.day), key = l.id + "@" + iso, dr = OP.S.drafts[key], ses = sessionFor(l);
    if (dr.editing && ses) {
      var changed = Object.keys(dr.records).filter(function (k) { return ses.records[k] !== dr.records[k]; });
      if (!changed.length) { delete OP.S.drafts[key]; OP.S.ui.editSession = null; OP.save(); OP.render(); OP.toast("Değişiklik yok"); return; }
      OP.openModal("Düzeltme gerekçesi", "<p style=\"margin:0\">" + changed.length + " kayıt değişiyor: " + changed.map(function (k) { return esc(OP.fullName(OP.athlete(k))) + " (" + STATUS[ses.records[k]][0] + " → " + STATUS[dr.records[k]][0] + ")"; }).join(", ") + "</p>" + OP.field("ed-reason", "Gerekçe", '<input class="input" id="ed-reason" placeholder="Örn. geç geldi, yanlış işaretlenmişti">', { req: true }), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="c-att-edit-confirm" data-id="' + l.id + '">Kaydet</button>');
      return;
    }
    Object.keys(dr.notes).forEach(function (k) { if (dr.records[k] !== "mazeretli") delete dr.notes[k]; });
    OP.S.sessions.push({ id: "ss" + (++OP.S.ui.seq), lessonId: l.id, group: l.group, date: iso, start: l.start, end: l.end, venue: l.venue, coach: me().id, records: dr.records, notes: dr.notes, savedBy: me().id, savedAt: OP.nowStamp(), edits: [] });
    delete OP.S.drafts[key];
    OP.log(me().name + " " + OP.group(l.group).name + " yoklamasını kaydetti");
    OP.save(); OP.render(); OP.toast("Yoklama kaydedildi");
  };
  A["c-att-edit-confirm"] = function (el) {
    var r = OP.fieldVal("ed-reason"); OP.invalid("ed-reason", !r); if (!r) return;
    var l = OP.byId(OP.S.lessons, el.dataset.id), iso = isoOf(l.day), key = l.id + "@" + iso, dr = OP.S.drafts[key], ses = sessionFor(l);
    Object.keys(dr.records).forEach(function (k) { if (ses.records[k] !== dr.records[k]) { ses.edits.push({ at: OP.nowStamp(), by: me().id, athlete: k, from: ses.records[k], to: dr.records[k], reason: r }); ses.records[k] = dr.records[k]; } });
    ses.notes = dr.notes; delete OP.S.drafts[key]; OP.S.ui.editSession = null;
    OP.log(me().name + " yoklamayı düzeltti: " + OP.group(l.group).name);
    OP.save(); OP.closeModal(true); OP.render(); OP.toast("Düzeltme kaydedildi");
  };
  A["c-lesson"] = function (el) {
    var l = OP.byId(OP.S.lessons, el.dataset.id), g = OP.group(l.group);
    OP.openModal(esc(g.name) + " · " + OP.DAYS[l.day] + " " + l.start, (l.state === "iptal" ? '<div class="alert alert-info"><span class="ai">i</span><div>Bu ders iptal edildi' + (l.note ? ": " + esc(l.note) : "") + ".</div></div>" : "") + '<p class="small muted" style="margin:0">Değişiklikler velilere bildirim önizlemesi olarak düşer ve yöneticinin ders programında görünür.</p>',
      l.state === "iptal" ? '<button class="btn btn-secondary" data-act="close-modal">Kapat</button><button class="btn btn-primary" data-act="lesson-makeup" data-id="' + l.id + '">Telafi planla</button>' : '<button class="btn btn-danger" data-act="lesson-cancel" data-id="' + l.id + '">İptal et</button><button class="btn btn-secondary" data-act="lesson-edit" data-id="' + l.id + '">Saati değiştir</button><button class="btn btn-secondary" data-act="close-modal">Kapat</button>');
  };
  A["c-new-lesson"] = function () {
    var c = me(), vs = OP.S.venues.filter(function (v) { return c.branches.indexOf(v.branch) >= 0; });
    OP.openModal("Ders ekle", '<div class="alert alert-info"><span class="ai">i</span><div>Yalnız size atanmış grupları ve şubelerinizdeki mekânları görebilirsiniz.</div></div>' + OP.lessonForm({ group: myGroupIds()[0] || "", day: 1, start: "16:00", end: "17:00", venue: "", coach: c.id }, "new", myGroups(), vs), '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="lesson-save" data-mode="new">Dersi ekle</button>');
  };
  A["c-task"] = function (el) { var t = OP.byId(OP.S.tasks, el.dataset.id); t.status = { acik: "devam", devam: "tamam", tamam: "acik" }[t.status]; OP.save(); OP.render(); OP.toast("Görev durumu güncellendi"); };
  A["c-ann-read"] = function (el) { var a = OP.byId(OP.S.announcements, el.dataset.id); if (a.readBy.indexOf(me().id) < 0) a.readBy.push(me().id); OP.save(); OP.render(); };
  A["c-leave"] = function () { OP.openModal("İzin talebi", '<div class="form-grid">' + OP.field("lv-from", "Başlangıç", '<input class="input" type="date" id="lv-from" min="' + OP.S.today + '">', { req: true }) + OP.field("lv-to", "Bitiş", '<input class="input" type="date" id="lv-to" min="' + OP.S.today + '">', { req: true, err: "Bitiş başlangıçtan önce olamaz" }) + OP.field("lv-reason", "Açıklama", '<input class="input" id="lv-reason" placeholder="Örn. kurs, sağlık">', { req: true, full: true }) + '</div><p class="small muted" style="margin:0">Talep kulüp yöneticisine gider. Onaylanırsa bu tarihlerdeki dersleriniz için yönetici yerine antrenör atar.</p>', '<button class="btn btn-secondary" data-act="close-modal">Vazgeç</button><button class="btn btn-primary" data-act="c-leave-save">Gönder</button>'); };
  A["c-leave-save"] = function () {
    var f = OP.fieldVal("lv-from"), t = OP.fieldVal("lv-to"), r = OP.fieldVal("lv-reason");
    OP.invalid("lv-from", !f); OP.invalid("lv-to", !t || t < f); OP.invalid("lv-reason", !r); if (!f || !t || t < f || !r) return;
    OP.S.leaves.unshift({ id: "lv" + (++OP.S.ui.seq), staff: me().id, from: f, to: t, reason: r, status: "bekliyor", at: OP.S.today });
    OP.log(me().name + " izin talebi gönderdi"); OP.save(); OP.closeModal(true); OP.render(); OP.toast("İzin talebi yöneticiye gönderildi");
  };
  document.addEventListener("input", function (e) { var k = e.target.dataset && e.target.dataset.noteKey; if (k && OP.S.drafts[k]) { OP.S.drafts[k].notes[e.target.dataset.a] = e.target.value; OP.save(); } });
})();
