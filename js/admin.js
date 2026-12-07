/* أثر — admin panel. Edits are saved in this browser (see README for publishing to all visitors). */
(function () {
  "use strict";
  var A = window.ATHAR, LOGO = window.ATHAR_LOGO;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ic(n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function latin(s) { return String(s || "").replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  var DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
  var ICONS = ["scissors", "razor", "comb", "kid", "drop"];
  var STATUS = { new: "جديد", confirmed: "مؤكد", done: "تم", cancelled: "ملغي" };
  var TITLES = { home: "نظرة عامة", bookings: "الحجوزات", services: "الخدمات", barbers: "الحلاقون", extras: "الدورة", settings: "الإعدادات" };
  var S = null, tab = "home", filter = "all";

  function toast(m) { var t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 2800); }
  function saved() { var s = $("#saved"); s.textContent = "تم الحفظ"; s.classList.add("flash"); clearTimeout(saved._t); saved._t = setTimeout(function () { s.textContent = "محفوظ"; s.classList.remove("flash"); }, 1600); }
  function save() { var r = A.save(S); saved(); badge(); if (r && r.catch) r.catch(function (e) { toast(e && e.status === 401 ? "انتهت الجلسة، سجّل دخول من جديد" : "ما انحفظ على السيرفر، تأكد من الإنترنت وحاول مرة ثانية"); }); return r; }
  function fmtDate(ts) { var d = new Date(ts); return d.getDate() + " " + MONTHS[d.getMonth()] + " · " + pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function apptLabel(b) {
    if (!b.date) return "—";
    var d = new Date(b.date + "T00:00:00"), t = "";
    if (b.time) { var p = b.time.split(":"), h = +p[0]; t = " · " + (h % 12 || 12) + ":" + p[1] + (h >= 12 ? " م" : " ص"); }
    return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()] + t;
  }

  /* ---------------- modal ---------------- */
  var modal = $("#amodal");
  function openModal(html) { $("#amodalBody").innerHTML = html; modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); setTimeout(function () { var f = $("input[type=text],input[type=tel],input[type=number],textarea", modal); f && f.focus(); }, 300); }
  function closeModal() { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); }
  $$("[data-x]", modal).forEach(function (x) { x.addEventListener("click", closeModal); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  function ask(msg, ok) {
    return new Promise(function (res) {
      openModal("<h3>تأكيد</h3><p>" + esc(msg) + '</p><div class="actions"><button class="btn btn--danger" data-y type="button"><span>' + esc(ok || "نعم، تأكيد") + '</span></button><button class="btn btn--out" data-n type="button"><span>إلغاء</span></button></div>');
      $("[data-y]", modal).onclick = function () { closeModal(); res(true); };
      $("[data-n]", modal).onclick = function () { closeModal(); res(false); };
    });
  }

  /* ---------------- login ---------------- */
  $("#loginMark").innerHTML = LOGO.mark("m"); $("#sideMark").innerHTML = LOGO.mark("m");
  var fails = 0, lock = 0;
  if (!A.cloud && $("#email")) $("#email").closest(".field").hidden = true;
  $("#loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var hint = $("#pwHint"), now = Date.now();
    if (now < lock) { hint.textContent = "انتظر " + Math.ceil((lock - now) / 1000) + " ثوانٍ ثم حاول."; return; }
    A.login($("#pw").value, ($("#email") || {}).value).then(function (ok) {
      if (ok === true) { hint.textContent = ""; enter(); return; }
      fails++; hint.textContent = ok === "notadmin" ? "هذا الحساب مو مسجّل كمدير." : A.cloud ? "الإيميل أو كلمة المرور غير صحيحة." : "كلمة المرور غير صحيحة."; $("#pw").value = "";
      var box = $("#loginForm"); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      if (fails >= 3) lock = Date.now() + Math.min(60000, fails * 4000);
    });
  });
  function enter() {
    $("#login").hidden = true; $("#app").hidden = false; S = A.get(); go(tab); badge();
    A.ready().then(function () { S = A.get(); go(tab); badge(); }, function () {
      A.logout(); $("#app").hidden = true; $("#login").hidden = false; $("#pwHint").textContent = "انتهت الجلسة، سجّل دخول من جديد.";
    });
  }
  /* new bookings show up without reloading */
  setInterval(function () { if (!$("#app").hidden && A.cloud && !document.hidden) A.syncBookings().then(function () { if (tab === "bookings" || tab === "home") go(tab); }).catch(function () {}); }, 30000);
  $("#logout").addEventListener("click", function () { A.logout(); location.reload(); });
  if (A.isAdmin()) enter(); else setTimeout(function () { ($("#email") || $("#pw")).focus(); }, 100);

  /* ---------------- navigation ---------------- */
  $("#sideNav").addEventListener("click", function (e) { var b = e.target.closest("[data-tab]"); if (b) go(b.getAttribute("data-tab")); });
  function badge() {
    var n = A.bookings().filter(function (b) { return b.status === "new"; }).length, el = $("#bkBadge");
    el.hidden = !n; el.textContent = n;
  }
  function go(t) {
    tab = t;
    $$("#sideNav button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-tab") === t); });
    $("#tabTitle").textContent = TITLES[t];
    var v = $("#view"); v.innerHTML = ({ home: viewHome, bookings: viewBookings, services: viewServices, barbers: viewBarbers, extras: viewExtras, settings: viewSettings })[t]();
    window.scrollTo(0, 0);
    if (t === "extras" || t === "settings") wireForms();
  }

  /* ---------------- HOME ---------------- */
  function viewHome() {
    var bs = A.bookings(), today = new Date().toDateString();
    var nNew = bs.filter(function (b) { return b.status === "new"; }).length;
    var nToday = bs.filter(function (b) { return new Date(b.at).toDateString() === today; }).length;
    return '<div class="stats">' +
      '<div class="stat stat--dark"><b>' + nNew + "</b><span>حجوزات جديدة</span></div>" +
      '<div class="stat"><b>' + nToday + "</b><span>حجوزات اليوم</span></div>" +
      '<div class="stat"><b>' + S.services.filter(function (s) { return s.active !== false; }).length + "</b><span>خدمات ظاهرة بالموقع</span></div>" +
      '<div class="stat"><b>' + S.barbers.filter(function (b) { return b.active !== false; }).length + "</b><span>حلاقين ظاهرين بالموقع</span></div></div>" +
      '<div class="card"><h2>اختصارات</h2><div class="actions">' +
      '<button class="btn btn--dk" data-goto="services" type="button">' + ic("scissors") + "<span>إدارة الخدمات</span></button>" +
      '<button class="btn btn--dk" data-goto="barbers" type="button">' + ic("user") + "<span>إدارة الحلاقين</span></button>" +
      '<button class="btn btn--out" data-goto="bookings" type="button">' + ic("cal") + "<span>الحجوزات</span></button></div></div>";
  }

  /* ---------------- SERVICES ---------------- */
  function viewServices() {
    var rows = S.services.map(function (s, i) {
      return '<div class="item' + (s.active === false ? " off" : "") + '"><span class="item__ic">' + ic(s.icon || "scissors") + '</span><div class="item__t"><b>' + esc(s.name) + (s.active === false ? '<span class="tag" style="background:#7B5E4A">مخفية</span>' : "") + "</b><small>" +
        (s.perBarber ? "السعر حسب الحلاق" : Number(s.price) ? A.money(s.price) : "السعر عند الحجز") + (s.desc ? " · " + esc(s.desc) : "") + '</small></div><div class="item__act">' +
        '<button class="icon-btn" data-act="up" data-k="services" data-i="' + i + '"' + (i === 0 ? " disabled" : "") + ' aria-label="للأعلى">' + ic("up") + "</button>" +
        '<button class="icon-btn" data-act="down" data-k="services" data-i="' + i + '"' + (i === S.services.length - 1 ? " disabled" : "") + ' aria-label="للأسفل">' + ic("down") + "</button>" +
        '<button class="icon-btn" data-act="svc-edit" data-i="' + i + '" aria-label="تعديل">' + ic("edit") + "</button>" +
        '<button class="icon-btn danger" data-act="svc-del" data-i="' + i + '" aria-label="حذف">' + ic("trash") + "</button></div></div>";
    }).join("");
    return '<div class="bar"><p class="lead" style="margin:0">الخدمات تظهر بنفس هذا الترتيب بالموقع وبصفحة الحجز.</p><button class="btn btn--dk" data-act="svc-add" type="button">' + ic("plus") + "<span>إضافة خدمة</span></button></div>" +
      (rows ? '<div class="list">' + rows + "</div>" : '<div class="empty">ما عندك خدمات. اضغط إضافة خدمة.</div>');
  }
  function svcForm(s, i) {
    s = s || { name: "", desc: "", price: "", duration: 30, icon: "scissors", active: true };
    return "<h3>" + (i == null ? "إضافة خدمة" : "تعديل الخدمة") + '</h3><form class="form" id="svcForm" data-i="' + (i == null ? "" : i) + '">' +
      '<div class="fl"><label for="fName">اسم الخدمة</label><input id="fName" type="text" value="' + esc(s.name) + '" placeholder="مثال: قص شعر"><span class="err" id="eName"></span></div>' +
      '<div class="fl"><label for="fDesc">وصف قصير (اختياري)</label><input id="fDesc" type="text" value="' + esc(s.desc) + '"></div>' +
      '<div class="fl"><label for="fPrice">السعر بالدينار (اتركه فارغًا إذا يُحدد عند الحجز)</label><input id="fPrice" type="number" min="0" step="500" value="' + (Number(s.price) || "") + '"></div>' +
      '<label class="sw"><input type="checkbox" id="fPerBarber"' + (s.perBarber ? " checked" : "") + "><i></i><span>السعر حسب الحلاق (يُؤخذ من سعر كل حلاق)</span></label>" +
      '<div class="fl"><span class="l">الأيقونة</span><div class="icons">' + ICONS.map(function (n) { return '<label><input type="radio" name="icon" value="' + n + '"' + (s.icon === n ? " checked" : "") + "><span>" + ic(n) + "</span></label>"; }).join("") + "</div></div>" +
      '<label class="sw"><input type="checkbox" id="fActive"' + (s.active !== false ? " checked" : "") + "><i></i><span>ظاهرة بالموقع</span></label>" +
      '<div class="actions"><button class="btn btn--dk" type="submit"><span>حفظ</span></button><button class="btn btn--out" type="button" data-x2><span>إلغاء</span></button></div></form>';
  }

  /* ---------------- BARBERS ---------------- */
  function viewBarbers() {
    var rows = S.barbers.map(function (b, i) {
      return '<div class="item' + (b.active === false ? " off" : "") + '"><span class="item__av">' + (b.photo ? '<img src="' + esc(b.photo) + '" alt="">' : esc(b.name.trim().charAt(0))) + '</span><div class="item__t"><b>' + esc(b.name) + (b.featured ? '<span class="tag">الرئيسي</span>' : "") + (b.active === false ? '<span class="tag" style="background:#7B5E4A">مخفي</span>' : "") + "</b><small>" + esc(b.title || "") + " · " + A.money(A.barberPrice(b)) + (A.barberPrice(b, "combo") ? " · شعر ولحية " + A.money(A.barberPrice(b, "combo")) : "") + ' · <span dir="ltr">' + esc(A.phonePretty(b.phone)) + "</span></small></div>" +
        '<div class="item__act"><button class="icon-btn" data-act="up" data-k="barbers" data-i="' + i + '"' + (i === 0 ? " disabled" : "") + ' aria-label="للأعلى">' + ic("up") + "</button>" +
        '<button class="icon-btn" data-act="down" data-k="barbers" data-i="' + i + '"' + (i === S.barbers.length - 1 ? " disabled" : "") + ' aria-label="للأسفل">' + ic("down") + "</button>" +
        '<button class="icon-btn" data-act="bar-edit" data-i="' + i + '" aria-label="تعديل">' + ic("edit") + "</button>" +
        '<button class="icon-btn danger" data-act="bar-del" data-i="' + i + '" aria-label="حذف">' + ic("trash") + "</button></div></div>";
    }).join("");
    return '<div class="bar"><p class="lead" style="margin:0">رقم كل حلاق هو اللي يوصله حجزه على واتساب.</p><button class="btn btn--dk" data-act="bar-add" type="button">' + ic("plus") + "<span>إضافة حلاق</span></button></div>" +
      (rows ? '<div class="list">' + rows + "</div>" : '<div class="empty">ما عندك حلاقين. اضغط إضافة حلاق.</div>');
  }
  var pendingPhoto = "";
  function barForm(b, i) {
    b = b || { name: "", phone: "", title: "حلاق", featured: false, active: true, photo: "" }; pendingPhoto = b.photo || "";
    return "<h3>" + (i == null ? "إضافة حلاق" : "تعديل الحلاق") + '</h3><form class="form" id="barForm" data-i="' + (i == null ? "" : i) + '">' +
      '<div class="row"><div class="fl"><label for="fName">الاسم</label><input id="fName" type="text" value="' + esc(b.name) + '"><span class="err" id="eName"></span></div>' +
      '<div class="fl"><label for="fTitle">اللقب</label><input id="fTitle" type="text" value="' + esc(b.title || "") + '" placeholder="حلاق"></div></div>' +
      '<div class="row"><div class="fl"><label for="fPhone">رقم الواتساب</label><input id="fPhone" type="tel" dir="ltr" value="' + esc(b.phone) + '" placeholder="07XXXXXXXXX"><span class="err" id="ePhone"></span></div>' +
      '<div class="fl"><label for="fBPrice">سعر الحلاقة (شعر فقط) بالدينار</label><input id="fBPrice" type="number" min="0" step="1000" value="' + (A.barberPrice(b.id ? b : null) || 15000) + '"></div></div>' +
      '<div class="fl"><label for="fBCombo">سعر شعر + لحية بالدينار (اتركه فارغًا إذا يُحدد بالواتساب)</label><input id="fBCombo" type="number" min="0" step="1000" value="' + (A.barberPrice(b.id ? b : null, "combo") || "") + '"></div>' +
      '<label class="sw"><input type="checkbox" id="fFeat"' + (b.featured ? " checked" : "") + "><i></i><span>الحلاق الرئيسي (بطاقة كبيرة مميزة، واحد فقط)</span></label>" +
      '<label class="sw"><input type="checkbox" id="fActive"' + (b.active !== false ? " checked" : "") + "><i></i><span>ظاهر بالموقع</span></label>" +
      '<div class="actions"><button class="btn btn--dk" type="submit"><span>حفظ</span></button><button class="btn btn--out" type="button" data-x2><span>إلغاء</span></button></div></form>';
  }
  function readImg(file, size) {
    return new Promise(function (res) {
      var r = new FileReader();
      r.onload = function () {
        var im = new Image();
        im.onload = function () {
          var c = document.createElement("canvas"), m = Math.min(im.width, im.height), sx = (im.width - m) / 2, sy = (im.height - m) / 2;
          c.width = c.height = size; c.getContext("2d").drawImage(im, sx, sy, m, m, 0, 0, size, size); res(c.toDataURL("image/jpeg", .82));
        };
        im.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  $("#fileIn").addEventListener("change", function (e) {
    var f = e.target.files[0]; if (!f) return;
    readImg(f, 520).then(function (d) { pendingPhoto = d; var p = $("#phPrev"); if (p) p.innerHTML = '<img src="' + d + '" alt="">'; });
    e.target.value = "";
  });

  /* ---------------- BOOKINGS ---------------- */
  function viewBookings() {
    var all = A.bookings(), list = all.filter(function (b) { return filter === "all" || b.status === filter; });
    var chips = [["all", "الكل"], ["new", "جديد"], ["confirmed", "مؤكد"], ["done", "تم"], ["cancelled", "ملغي"]].map(function (c) { return '<button class="' + (filter === c[0] ? "on" : "") + '" data-filter="' + c[0] + '" type="button">' + c[1] + "</button>"; }).join("");
    var rows = list.map(function (b) {
      var type = b.type === "vip" ? "VIP" : b.type === "course" ? "دورة" : "حجز";
      return "<tr><td><b>" + esc(b.id) + '</b><br><span class="muted">' + fmtDate(b.at) + "</span></td><td>" + esc(b.name) + '<br><a class="ltr" href="' + A.wa(b.phone) + '" target="_blank" rel="noopener">' + esc(A.phonePretty(b.phone)) + "</a></td>" +
        "<td>" + esc((b.services || []).join("، ")) + '<br><span class="pill">' + type + "</span></td><td>" + esc(b.barber || "—") + "</td><td>" + esc(apptLabel(b)) + "</td>" +
        '<td><select data-status="' + esc(b.id) + '">' + Object.keys(STATUS).map(function (k) { return '<option value="' + k + '"' + (b.status === k ? " selected" : "") + ">" + STATUS[k] + "</option>"; }).join("") + "</select></td>" +
        '<td><button class="icon-btn danger" data-act="bk-del" data-id="' + esc(b.id) + '" aria-label="حذف">' + ic("trash") + "</button></td></tr>";
    }).join("");
    return '<div class="note">' + ic("check") + "<div>" + (A.cloud ? "هنا تتجمع <b>كل الحجوزات</b> اللي تنرسل من الموقع، وتتحدث كل 30 ثانية." : "هنا تظهر الحجوزات التي تمت <b>من هذا الجهاز والمتصفح فقط</b>.") + " الحجز الحقيقي يوصل إلى واتساب الحلاق، وهو المرجع." + (A.cloud ? "" : " للحصول على سجل مركزي لكل الأجهزة نحتاج ربط الموقع بقاعدة بيانات (Supabase).") + "</div></div>" +
      '<div class="bar"><div class="chips">' + chips + '</div><button class="btn btn--out btn--sm" data-act="bk-clear" type="button"><span>مسح السجل</span></button></div>' +
      (rows ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>رقم الحجز</th><th>الزبون</th><th>الخدمة</th><th>الحلاق</th><th>الموعد</th><th>الحالة</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" : '<div class="empty">لا توجد حجوزات بعد.</div>');
  }

  /* ---------------- VIP + COURSE, SETTINGS (live forms) ---------------- */
  function viewExtras() {
    var c = S.course;
    return '<form class="card form" id="courseForm"><h2>دورة الحلاقة</h2><p class="lead">تفاصيل الدورة اللي تظهر بالموقع. التسجيل يوصل واتساب الرقم الرئيسي.</p>' +
      '<label class="sw"><input type="checkbox" name="active"' + (c.active !== false ? " checked" : "") + "><i></i><span>إظهار القسم</span></label>" +
      '<div class="row"><div class="fl"><label>العنوان</label><input type="text" name="title" value="' + esc(c.title) + '"></div><div class="fl"><label>نص قصير</label><input type="text" name="text" value="' + esc(c.text) + '"></div></div>' +
      '<div class="row3"><div class="fl"><label>السعر</label><input type="text" name="price" value="' + esc(c.price) + '"></div><div class="fl"><label>الوحدة</label><input type="text" name="unit" value="' + esc(c.unit) + '" placeholder="ألف د.ع"></div><div class="fl"><label>المدة بالأشهر</label><input type="number" min="1" max="12" name="months" value="' + esc(c.months) + '"></div></div>' +
      '<div class="row"><div class="fl"><label>وقت الدراسة اليومي</label><input type="text" name="hours" value="' + esc(c.hours) + '"></div><div class="fl"><label>الفترة</label><input type="text" name="time" value="' + esc(c.time) + '"></div></div>' +
      '<div class="fl"><label>الشهادة</label><input type="text" name="cert" value="' + esc(c.cert) + '"></div>' +
      '<div class="fl"><label>العرض الإضافي (اتركه فارغًا لإخفائه)</label><input type="text" name="bonus" value="' + esc(c.bonus) + '"></div>' +
      '<div class="actions"><button class="btn btn--dk" type="submit"><span>حفظ الدورة</span></button></div></form>';
  }
  function viewSettings() {
    var s = S.salon;
    return '<form class="card form" id="salonForm"><h2>بيانات الصالون</h2><p class="lead">الرقم الرئيسي يستقبل طلبات الدورة وحجز "أي حلاق".</p>' +
      '<div class="row"><div class="fl"><label>الرقم الرئيسي (واتساب)</label><input type="tel" dir="ltr" name="whatsapp" value="' + esc(s.whatsapp) + '"></div><div class="fl"><label>إنستغرام (اسم الحساب)</label><input type="text" dir="ltr" name="instagram" value="' + esc(s.instagram) + '" placeholder="athar.barber"></div></div>' +
      '<div class="fl"><label>العنوان (اختياري، يظهر أسفل الموقع)</label><input type="text" name="address" value="' + esc(s.address) + '"></div>' +
      '<div class="fl"><label>اسم المصمم / الاعتماد أسفل الموقع (اختياري)</label><input type="text" name="credit" value="' + esc(s.credit) + '" placeholder="Designed &amp; Developed by ..."></div>' +
      '<h2 style="margin-top:10px">مواعيد الحجز</h2><p class="lead">تُنشأ منها الأوقات التي يختارها الزبون.</p>' +
      '<div class="row3"><div class="fl"><label>بداية الدوام</label><input type="time" name="open" value="' + esc(s.open) + '"></div><div class="fl"><label>نهاية الدوام</label><input type="time" name="close" value="' + esc(s.close) + '"></div><div class="fl"><label>الفاصل بالدقائق</label><input type="number" name="step" min="10" step="5" value="' + esc(s.step) + '"></div></div>' +
      '<div class="fl"><span class="l">أيام العطلة</span><div class="days7">' + DAYS.map(function (d, i) { return '<label><input type="checkbox" name="closed" value="' + i + '"' + ((s.closedDays || []).indexOf(i) > -1 ? " checked" : "") + "><span>" + d + "</span></label>"; }).join("") + "</div></div>" +
      '<label class="sw"><input type="checkbox" name="showHours"' + (s.showHours ? " checked" : "") + "><i></i><span>إظهار ساعات الدوام أسفل الموقع</span></label>" +
      '<div class="actions"><button class="btn btn--dk" type="submit"><span>حفظ الإعدادات</span></button></div></form>' +
      '<form class="card form" id="pwForm"><h2>تغيير كلمة المرور</h2><p class="lead">' + (A.cloud ? "كلمة مرور حسابك بالسيرفر." : "تُحفظ في هذا المتصفح فقط.") + '</p>' +
      '<div class="row"><div class="fl"><label>كلمة المرور الجديدة</label><input type="password" name="p1" autocomplete="new-password"></div><div class="fl"><label>تأكيدها</label><input type="password" name="p2" autocomplete="new-password"></div></div><span class="err" id="ePw"></span>' +
      '<div class="actions"><button class="btn btn--dk" type="submit"><span>تغيير</span></button></div></form>';
  }
  function wireForms() {
    var vf = $("#vipForm"), cf = $("#courseForm"), sf = $("#salonForm"), pf = $("#pwForm");
    if (vf) vf.addEventListener("submit", function (e) {
      e.preventDefault(); var f = vf.elements;
      S.vip = { active: f.active.checked, title: f.title.value.trim(), text: f.text.value.trim(), features: f.features.value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean), barberId: f.barberId.value };
      save(); toast("تم حفظ VIP");
    });
    if (cf) cf.addEventListener("submit", function (e) {
      e.preventDefault(); var f = cf.elements;
      S.course = { active: f.active.checked, title: f.title.value.trim(), text: f.text.value.trim(), price: f.price.value.trim(), unit: f.unit.value.trim(), months: Math.max(1, +f.months.value || 2), hours: f.hours.value.trim(), time: f.time.value.trim(), cert: f.cert.value.trim(), bonus: f.bonus.value.trim() };
      save(); toast("تم حفظ الدورة");
    });
    if (sf) sf.addEventListener("submit", function (e) {
      e.preventDefault(); var f = sf.elements, ph = latin(f.whatsapp.value).replace(/[^\d]/g, "");
      if (!/^07\d{9}$/.test(ph)) return toast("الرقم الرئيسي لازم يكون عراقي من 11 خانة");
      S.salon = Object.assign(S.salon, { whatsapp: ph, instagram: f.instagram.value.trim(), address: f.address.value.trim(), credit: f.credit.value.trim(), open: f.open.value || "10:00", close: f.close.value || "22:00", step: Math.max(10, +f.step.value || 30), showHours: f.showHours.checked,
        closedDays: $$("input[name=closed]:checked", sf).map(function (x) { return +x.value; }) });
      save(); toast("تم حفظ الإعدادات");
    });
    if (pf) pf.addEventListener("submit", function (e) {
      e.preventDefault(); var a = pf.elements.p1.value, b = pf.elements.p2.value, er = $("#ePw");
      if (a.length < 6) { er.textContent = "6 خانات على الأقل"; return; }
      if (a !== b) { er.textContent = "غير متطابقتين"; return; }
      A.setPw(a).then(function () { er.textContent = ""; pf.reset(); toast("تم تغيير كلمة المرور"); }, function () { er.textContent = "ما تغيّرت، حاول مرة ثانية"; });
    });
  }

  /* ---------------- actions (delegation) ---------------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act],[data-goto],[data-filter],[data-x2]"); if (!t) return;
    if (t.hasAttribute("data-x2")) return closeModal();
    if (t.hasAttribute("data-goto")) return go(t.getAttribute("data-goto"));
    if (t.hasAttribute("data-filter")) { filter = t.getAttribute("data-filter"); return go("bookings"); }
    var act = t.getAttribute("data-act"), i = +t.getAttribute("data-i");
    switch (act) {
      case "up": case "down": {
        var k = t.getAttribute("data-k"), arr = S[k], j = act === "up" ? i - 1 : i + 1;
        if (j < 0 || j >= arr.length) return; var x = arr[i]; arr[i] = arr[j]; arr[j] = x; save(); return go(tab);
      }
      case "svc-add": return openModal(svcForm());
      case "svc-edit": return openModal(svcForm(S.services[i], i));
      case "svc-del": return ask("حذف الخدمة «" + S.services[i].name + "»؟").then(function (y) { if (y) { S.services.splice(i, 1); save(); go(tab); } });
      case "bar-add": return openModal(barForm());
      case "bar-edit": return openModal(barForm(S.barbers[i], i));
      case "bar-del": return ask("حذف الحلاق «" + S.barbers[i].name + "»؟ لن يظهر بالموقع ولا بصفحة الحجز.").then(function (y) { if (y) { var rm = S.barbers.splice(i, 1)[0]; if (S.vip.barberId === rm.id && S.barbers[0]) S.vip.barberId = S.barbers[0].id; save(); go(tab); } });
      case "pick-photo": return $("#fileIn").click();
      case "clear-photo": pendingPhoto = ""; { var p = $("#phPrev"); if (p) p.textContent = ($("#fName").value || "؟").trim().charAt(0); } return;
      case "bk-del": { var id = t.getAttribute("data-id"); return ask("حذف هذا الحجز من السجل؟").then(function (y) { if (y) { A.deleteBooking(id).catch(function () { toast("ما انحذف، حاول مرة ثانية"); }); badge(); go(tab); } }); }
      case "bk-clear": return ask(A.cloud ? "مسح كل الحجوزات من السيرفر؟ ما تكدر ترجعها." : "مسح كل سجل الحجوزات على هذا الجهاز؟", "مسح الكل").then(function (y) { if (y) { A.clearBookings().catch(function () { toast("ما انمسحت، حاول مرة ثانية"); }); badge(); go(tab); } });
      case "export": {
        var blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" }), a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "site.json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        return toast("نزل الملف site.json");
      }
      case "import": return $("#jsonIn").click();
      case "reset": return ask("الرجوع إلى الإعدادات الأصلية يمسح كل تعديلاتك على هذا المتصفح.", "إعادة الضبط").then(function (y) { if (y) { A.reset(); S = A.get(); save(); go(tab); toast("رجعت الإعدادات الأصلية"); } });
    }
  });
  $("#jsonIn").addEventListener("change", function (e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var o = JSON.parse(r.result);
        if (!o || !Array.isArray(o.barbers) || !Array.isArray(o.services)) throw 0;
        S = Object.assign(A.get(), o); save(); go(tab); toast("تم الاستيراد");
      } catch (x) { toast("الملف غير صالح"); }
    };
    r.readAsText(f); e.target.value = "";
  });
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f.id === "svcForm") {
      e.preventDefault(); var name = $("#fName").value.trim(); if (!name) { $("#eName").textContent = "اكتب اسم الخدمة"; return; }
      var i = f.getAttribute("data-i"), price = Math.max(0, +$("#fPrice").value || 0), icon = ($("input[name=icon]:checked", f) || {}).value || "scissors";
      var o = { id: i === "" ? A.uid("svc") : S.services[+i].id, name: name, desc: $("#fDesc").value.trim(), price: price, perBarber: $("#fPerBarber").checked ? (i !== "" && S.services[+i].perBarber) || "price" : false, duration: (i === "" ? 30 : S.services[+i].duration || 30), icon: icon, active: $("#fActive").checked };
      if (i === "") S.services.push(o); else S.services[+i] = o;
      save(); closeModal(); go(tab); toast("تم الحفظ");
    }
    if (f.id === "barForm") {
      e.preventDefault(); var n = $("#fName").value.trim(), ph = latin($("#fPhone").value).replace(/[^\d]/g, ""), ok = true;
      if (ph.indexOf("964") === 0) ph = "0" + ph.slice(3);
      $("#eName").textContent = n ? "" : "اكتب الاسم"; if (!n) ok = false;
      $("#ePhone").textContent = /^07\d{9}$/.test(ph) ? "" : "رقم عراقي من 11 خانة، مثل 07801234567"; if (!/^07\d{9}$/.test(ph)) ok = false;
      if (!ok) return;
      var j = f.getAttribute("data-i"), feat = $("#fFeat").checked;
      var b = { id: j === "" ? A.uid("b") : S.barbers[+j].id, name: n, phone: ph, title: $("#fTitle").value.trim() || "حلاق", featured: feat, active: $("#fActive").checked, price: Math.max(0, +$("#fBPrice").value || 0), combo: Math.max(0, +$("#fBCombo").value || 0), photo: "" };
      if (feat) S.barbers.forEach(function (x) { x.featured = false; });
      if (j === "") S.barbers.push(b); else S.barbers[+j] = b;
      save(); closeModal(); go(tab); toast("تم الحفظ");
    }
  });
  window.addEventListener("athar:bookings", badge);
  document.addEventListener("change", function (e) {
    var sel = e.target.closest && e.target.closest("select[data-status]");
    if (sel) A.updateBooking(sel.getAttribute("data-status"), { status: sel.value }).then(function () { badge(); toast("تم تحديث الحالة"); }, function () { toast("ما تحدثت الحالة، حاول مرة ثانية"); });
  });
  window.addEventListener("storage", function () { if (!$("#app").hidden) { badge(); if (tab === "bookings") go("bookings"); } });
})();
