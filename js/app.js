/* أثر — public site: intro, scroll, 3D logo, services/team rendering, WhatsApp booking. */
(function () {
  "use strict";
  var G = window.gsap, ST = window.ScrollTrigger, A = window.ATHAR, LOGO = window.ATHAR_LOGO;
  G.registerPlugin(ST);
  var doc = document, body = doc.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var DATA = null, lenis = null, listST = [];

  var I = window.ATHAR_I18N, t = I.t;
  /* Arabic versions: used only inside the WhatsApp message to the barber */
  var DAYS_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  function ic(n, c) { return '<svg class="ic' + (c ? " " + c : "") + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function latin(s) { return String(s || "").replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 1776; }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmtTime(x) { return I.time(x); }
  function fmtTimeAr(x) { var p = x.split(":"), h = +p[0]; return (h % 12 || 12) + ":" + p[1] + " " + (h >= 12 ? "م" : "ص"); }
  function dayLabel(d) { return I.days()[d.getDay()]; }
  function dayFull(d) { return DAYS_AR[d.getDay()] + " " + d.getDate() + "/" + (d.getMonth() + 1); }
  function moneyAr(n) { n = Number(n) || 0; var k = n / 1000; return n % 1000 === 0 ? k + (k >= 3 && k <= 10 ? " آلاف" : " ألف") + " د.ع" : n.toLocaleString("en-US") + " د.ع"; }
  function toast(msg) { var t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 3800); }
  function barberById(id) { return DATA.barbers.filter(function (b) { return b.id === id; })[0]; }
  function activeBarbers() { return DATA.barbers.filter(function (b) { return b.active !== false; }); }
  function activeServices() { return DATA.services.filter(function (s) { return s.active !== false; }); }

  /* ============================================================ LOGO 3D (stacked layers) */
  var logoState = { rx: 3, ry: -8, tx: 3, ty: -8, t: 0 };
  function build3D() {
    var host = $("#logo3d"); if (!host || host.children.length) return;
    var N = 14, step = 1.7, h = "";
    function col(t) { /* 0 = just behind the face, 1 = back */
      var a = [166, 124, 82], b = [70, 48, 34], r = [], i;
      for (i = 0; i < 3; i++) r.push(Math.round(a[i] + (b[i] - a[i]) * t));
      return "rgb(" + r.join(",") + ")";
    }
    var i, z;
    for (i = N; i >= 1; i--) {  /* body extrusion, back to front */
      z = i * step;
      h += '<svg class="ext" viewBox="0 0 720 580" style="color:' + col(i / N) + ';transform:translateZ(calc(var(--spread,1) * -' + z.toFixed(1) + 'px))"><use href="#lg-body"/></svg>';
    }
    h += '<svg viewBox="0 0 720 580" style="transform:translateZ(0)"><use href="#lg-body" fill="url(#lg-grad)"/></svg>';
    for (i = 3; i >= 1; i--) {  /* diamonds: shallow lift */
      h += '<svg class="ext" viewBox="0 0 720 580" style="color:' + col(.5) + ';transform:translateZ(calc(var(--spread,1) * ' + (22 - i * 1.7).toFixed(1) + 'px))"><use href="#lg-dia"/></svg>';
    }
    h += '<svg viewBox="0 0 720 580" style="transform:translateZ(calc(var(--spread,1) * 22px))"><use href="#lg-dia" fill="url(#lg-grad)"/></svg>';
    host.innerHTML = h;
    host.style.setProperty("--spread", reduce ? 1 : 0);
  }
  function tick3D(time) {
    var host = $("#logo3d"); if (!host) return;
    logoState.t = time;
    logoState.rx += (logoState.tx - logoState.rx) * .06;
    logoState.ry += (logoState.ty - logoState.ry) * .06;
    var sway = reduce ? 0 : Math.sin(time * .9) * 1.8;
    host.style.setProperty("--rx", (logoState.rx + Math.cos(time * .7) * 1.4).toFixed(2) + "deg");
    host.style.setProperty("--ry", (logoState.ry + sway).toFixed(2) + "deg");
  }

  /* ============================================================ RENDER (data driven) */
  function renderAll() {
    DATA = A.get();
    renderServices(); renderTeam(); renderCourse(); renderFooter(); renderMarquee(); renderFacts();
  }
  function bName(b) { return I.barber(b); }
  function sName(v) { return I.svc(v, "name"); }
  /* prices that follow the barber: key "price" = haircut, "combo" = hair + beard (0 = confirmed on WhatsApp) */
  function pkey(v) { return v.perBarber === "combo" ? "combo" : "price"; }
  function priced(key) { return activeBarbers().filter(function (b) { return A.barberPrice(b, key) > 0; }); }
  function svcPrice(v, barber) { return v.perBarber ? (barber ? A.barberPrice(barber, pkey(v)) : 0) : +v.price || 0; }
  function svcPriceText(v) {
    if (v.perBarber) {
      var k = pkey(v), p = priced(k);
      if (!p.length) return "";
      if (p.length === 1 && activeBarbers().length > 1) return t("svc.with", { p: A.money(A.barberPrice(p[0], k)), n: bName(p[0]) });
      return t("svc.from", { p: A.money(Math.min.apply(null, p.map(function (b) { return A.barberPrice(b, k); }))) });
    }
    return +v.price ? A.money(v.price) : "";
  }
  function renderServices() {
    var list = $("#svcList"), v = activeServices();
    list.innerHTML = v.map(function (s, i) {
      var pt = svcPriceText(s), desc = I.svc(s, "desc");
      return '<li class="svc__row" tabindex="0" role="button" data-svc="' + esc(s.id) + '" aria-label="' + esc(t("svc.book", { n: sName(s) })) + '">' +
        '<span class="svc__num">' + pad(i + 1) + '</span>' +
        '<div class="svc__main"><h3 class="svc__name">' + ic(s.icon || "scissors") + '<span>' + esc(sName(s)) + "</span></h3>" +
        (desc ? '<p class="svc__desc">' + esc(desc) + "</p>" : "") + "</div>" +
        '<div class="svc__meta">' + (pt ? '<span class="pill pill--p">' + esc(pt) + "</span>" : "") + "</div>" +
        '<span class="svc__go">' + ic("arrow") + "</span></li>";
    }).join("");
  }
  function renderTeam() {
    var g = $("#teamGrid"), v = activeBarbers().slice().sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    var seenFeat = false;
    g.innerHTML = v.map(function (b, i) {
      var feat = b.featured && !seenFeat; if (feat) seenFeat = true;
      var name = bName(b), role = I.title(b.title || (feat ? "الحلاق الرئيسي" : "حلاق"));
      var cut = A.barberPrice(b), combo = A.barberPrice(b, "combo");
      function row(label, n) { return '<div class="bcard__row"><dt>' + esc(label) + '</dt><i aria-hidden="true"></i><dd>' + esc(A.money(n)) + "</dd></div>"; }
      return '<article class="bcard' + (feat ? " bcard--feat" : "") + '" data-tilt data-barber="' + esc(b.id) + '">' +
        '<i class="bcard__glow" aria-hidden="true"></i>' +
        '<div class="bcard__top"><span class="bcard__role">' + (feat ? ic("crown") : "") + esc(role) + '</span><span class="bcard__no">' + pad(i + 1) + "</span></div>" +
        '<div class="bcard__who"><h3 class="bcard__name">' + esc(name) + "</h3>" +
        '<p class="bcard__phone" dir="ltr">' + esc(A.phonePretty(b.phone)) + "</p></div>" +
        '<dl class="bcard__prices">' + (cut ? row(t("barber.cut"), cut) : "") + (combo ? row(t("barber.combo"), combo) : "") + "</dl>" +
        '<div class="bcard__act"><button class="btn btn--light" type="button" data-book-barber="' + esc(b.id) + '" aria-label="' + esc(t("barber.book", { n: name })) + '"><span>' + esc(t("bookNow")) + "</span>" + ic("arrow") + "</button>" +
        '<a class="bcard__wa" href="' + A.wa(b.phone) + '" target="_blank" rel="noopener" aria-label="' + esc(t("barber.wa", { n: name })) + '">' + ic("wa") + "</a></div></article>";
    }).join("");
  }
  function renderCourse() {
    var c = DATA.course, sec = $("#course"), B_ = function (f) { return I.block("course", f, c[f]); };
    sec.style.display = c.active === false ? "none" : "";
    $("#courseTitle").textContent = B_("title"); $("#courseText").textContent = B_("text");
    $("#coursePrice").textContent = c.price; $("#courseUnit").textContent = B_("unit");
    var m = Number(c.months) || 2;
    $("#courseFacts").innerHTML =
      "<li>" + ic("cal") + "<span>" + esc(m === 2 ? t("course.len2") : t("course.len", { n: m })) + "</span></li>" +
      "<li>" + ic("clock") + "<span>" + esc(B_("hours")) + "</span></li>" +
      "<li>" + ic("sun") + "<span>" + esc(B_("time")) + "</span></li>" +
      "<li>" + ic("cert") + "<span>" + esc(B_("cert")) + "</span></li>" +
      (c.bonus ? '<li class="wide">' + ic("gift") + "<span>" + esc(B_("bonus")) + "</span></li>" : "");
    var ord = t("course.ord"), tl = "";
    for (var i = 1; i <= m; i++) tl += '<div class="tl__seg" data-seg><span class="tl__n">' + i + "</span><h4>" + esc(t("course.month", { n: I.lang === "en" ? i : (ord[i - 1] || i) })) + "</h4><p>" + esc(B_("hours")) + " · " + esc(B_("time")) + '</p><div class="tl__bar"><i></i></div></div>';
    if (c.bonus) tl += '<div class="tl__seg tl__seg--bonus"><span class="tl__n">+1</span><h4>' + esc(t("course.bonus")) + "</h4><p>" + esc(B_("bonus")) + "</p></div>";
    $("#timeline").innerHTML = tl;
  }
  function renderFooter() {
    var s = DATA.salon;
    $("#footBarbers").innerHTML = activeBarbers().map(function (b) {
      return '<li><a href="' + A.wa(b.phone) + '" target="_blank" rel="noopener"><b>' + esc(bName(b)) + '</b><span dir="ltr">' + esc(A.phonePretty(b.phone)) + "</span>" + ic("wa") + "</a></li>";
    }).join("");
    var info = [];
    if (s.address) info.push(esc(s.address));
    if (s.showHours) info.push(esc(t("foot.hours", { o: fmtTime(s.open).full, c: fmtTime(s.close).full })));
    $("#footInfo").innerHTML = info.length ? info.join("<br>") : esc(t("foot.default"));
    $("#footSoc").innerHTML = s.instagram ? '<a href="https://instagram.com/' + esc(s.instagram.replace(/^@/, "")) + '" target="_blank" rel="noopener">' + ic("ig") + "<span>" + esc(t("foot.ig")) + "</span></a>" : "";
    $("#credit").textContent = s.credit || "";
    $("#year").textContent = new Date().getFullYear();
  }
  function renderMarquee() {
    var words = activeServices().map(sName).concat(t("marquee"));
    var one = words.map(function (w) { return '<span class="marquee__item">' + esc(w) + '<i class="dia"></i></span>'; }).join("");
    var half = '<div class="marquee__half">' + one + one + "</div>";
    $("#marquee").innerHTML = half + half;
  }
  function renderFacts() {
    var f = $("#facts"), b = activeBarbers().length, s = activeServices().length, m = DATA.course.months;
    f.innerHTML = '<li><b data-count="' + b + '">' + b + "</b><span>" + esc(t("facts.barbers")) + "</span></li>" +
      '<li><b data-count="' + s + '">' + s + "</b><span>" + esc(t("facts.services")) + "</span></li>" +
      '<li><b data-count="' + m + '">' + m + "</b><span>" + esc(t("facts.course")) + "</span></li>";
  }

  /* ============================================================ TEXT SPLIT (words only, Arabic joins stay intact) */
  function splitRv(el) {
    if (!el || !el.textContent.trim()) return;
    var nodes = Array.prototype.slice.call(el.childNodes), out = "";
    nodes.forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function (w) { out += /^\s+$/.test(w) || !w ? w : '<span class="w-m"><span class="w-i">' + w + "</span></span>"; });
      } else out += '<span class="w-m"><span class="w-i">' + n.outerHTML + "</span></span>";
    });
    el.setAttribute("aria-label", el.textContent);
    el.innerHTML = out;
  }
  function splitWords(el) {
    var t = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = t.map(function (w) { return '<span class="w" aria-hidden="true">' + w + "</span>"; }).join(" ");
  }

  /* ============================================================ SCROLL + ANIMATIONS */
  function initScroll() {
    if (reduce || !window.Lenis) return;
    lenis = new window.Lenis({ lerp: .085, wheelMultiplier: .95, smoothWheel: true, syncTouch: false });
    lenis.on("scroll", ST.update);
    G.ticker.add(function (t) { lenis.raf(t * 1000); });
    G.ticker.lagSmoothing(0);
    lenis.stop();
  }
  function scrollTo(target, instant) {
    if (lenis) lenis.scrollTo(target, { duration: instant ? 0 : 1.5, easing: function (t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; } });
    else { var el = typeof target === "string" ? $(target) : target; if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
  }
  function killList() { listST.forEach(function (s) { s.kill && s.kill(); }); listST = []; }
  function animateLists() {
    killList();
    if (reduce) { $$(".rv .w-i").forEach(function (w) { G.set(w, { clearProps: "all" }); }); return; }
    function add(t) { if (t && t.scrollTrigger) listST.push(t.scrollTrigger); else if (t && t.kill) listST.push(t); return t; }

    $$(".rv").forEach(function (el) {
      if (!el.querySelector(".w-i")) splitRv(el);
      var words = $$(".w-i", el);
      if (words.length) add(G.fromTo(words, { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: .06, scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
    });
    var rows = $$(".svc__row");
    add(G.fromTo(rows, { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: "expo.out", stagger: .09, scrollTrigger: { trigger: "#svcList", start: "top 82%", once: true } }));
    function enter(els, from, to, st) {
      $$(els).forEach(function (e) { e.classList.add("no-tr"); });
      to.scrollTrigger = st; to.onComplete = function () { $$(els).forEach(function (e) { e.classList.remove("no-tr"); G.set(e, { clearProps: "transform,opacity,visibility" }); }); };
      return add(G.fromTo(els, from, to));
    }
    enter(".bcard", { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, ease: "expo.out", stagger: .12 }, { trigger: "#teamGrid", start: "top 82%", once: true });
    enter("#ticket", { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.3, ease: "expo.out" }, { trigger: "#ticket", start: "top 88%", once: true });
    $$("[data-seg]").forEach(function (seg, i) {
      add(G.fromTo($(".tl__bar i", seg), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: seg, start: "top 85%", end: "bottom 55%", scrub: .6 } }));
    });
    add(G.fromTo($$(".tl__seg"), { x: 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 1, ease: "expo.out", stagger: .14, scrollTrigger: { trigger: "#timeline", start: "top 85%", once: true } }));
    $$("#facts b").forEach(function (b) {
      var n = +b.getAttribute("data-count"), o = { v: 0 };
      add(G.to(o, { v: n, duration: 1.6, ease: "power3.out", onUpdate: function () { b.textContent = Math.round(o.v); }, scrollTrigger: { trigger: b, start: "top 92%", once: true } }));
    });
    ST.refresh();
  }
  function initScrollAnims() {
    /* about: words light up with scroll, photo parallax */
    var big = $("#aboutBig"); splitWords(big);
    G.to($$(".w", big), { opacity: 1, ease: "none", stagger: .12, scrollTrigger: { trigger: big, start: "top 82%", end: "bottom 52%", scrub: .4 } });
    /* hero parallax out */
    G.to(".hero__stage", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.to(".hero__copy", { yPercent: 14, autoAlpha: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "20% top", end: "bottom top", scrub: true } });
    /* team orbs, steps, footer mark */
    G.fromTo(".how__step", { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: "expo.out", stagger: .15, scrollTrigger: { trigger: ".how__steps", start: "top 82%", once: true } });
    G.fromTo(".foot__word", { yPercent: 25 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".foot", start: "top bottom", end: "bottom bottom", scrub: true } });

    /* marquee: loops, speeds up with scroll velocity */
    var track = $("#marquee");
    if (track && !reduce) {
      var tween = G.to(track, { xPercent: -50, repeat: -1, duration: 38, ease: "none" });
      ST.create({ start: 0, end: "max", onUpdate: function (st) { var v = Math.min(Math.abs(st.getVelocity()) / 350, 5); G.to(tween, { timeScale: 1 + v, duration: .3, overwrite: true }); G.to(tween, { timeScale: 1, duration: 1.2, delay: .3 }); } });
    }
    /* nav: hide on scroll down, show on up; active link + sliding indicator; fab */
    var nav = $("#nav"), links = $$(".nav__links a"), ind = $(".nav__ind");
    ST.create({ start: 0, end: "max", onUpdate: function (s) {
      var y = s.scroll();
      nav.classList.toggle("is-hide", s.direction === 1 && y > 500 && !body.classList.contains("menu-open"));
      var fab = $(".fab"), ft = $("#contact"); if (fab) fab.classList.toggle("show", y > innerHeight * .8 && (!ft || ft.getBoundingClientRect().top > innerHeight - 60));
    } });
    function setActive(a) {
      links.forEach(function (l) { l.classList.toggle("on", l === a); });
      if (a) { ind.style.opacity = 1; ind.style.width = a.offsetWidth + "px"; ind.style.transform = "translateX(" + a.offsetLeft + "px)"; } else ind.style.opacity = 0;
    }
    links.forEach(function (a) {
      var sec = $(a.getAttribute("href"));
      if (sec) ST.create({ trigger: sec, start: "top 55%", end: "bottom 55%", onToggle: function (s) { if (s.isActive) setActive(a); else if (!links.some(function (l) { return l.classList.contains("on") && l !== a; })) setActive(null); } });
      a.addEventListener("mouseenter", function () { ind.style.opacity = 1; ind.style.width = a.offsetWidth + "px"; ind.style.transform = "translateX(" + a.offsetLeft + "px)"; });
    });
    $(".nav__links").addEventListener("mouseleave", function () { setActive($(".nav__links a.on")); });
  }

  /* ============================================================ INTERACTION (cursor, tilt, magnet) */
  function initPointer() {
    var mx = 0, my = 0;
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2;
      logoState.tx = 3 + (-my) * 7; logoState.ty = -8 + mx * 16;   /* RTL page: stage on the left, feels natural */
      var t = e.target.closest ? e.target.closest("[data-tilt]") : null;
      if (t && !reduce) {
        var r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        t.classList.add("is-hot");
        t.style.setProperty("--ry", ((px - .5) * 9).toFixed(2) + "deg"); t.style.setProperty("--rx", ((.5 - py) * 8).toFixed(2) + "deg");
        t.style.setProperty("--mx", (px * 100).toFixed(1) + "%"); t.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      }
      var m = e.target.closest ? e.target.closest("[data-magnet]") : null;
      if (m && !reduce) { var q = m.getBoundingClientRect(); m.style.transform = "translate(" + ((e.clientX - q.left - q.width / 2) * .2).toFixed(1) + "px," + ((e.clientY - q.top - q.height / 2) * .3).toFixed(1) + "px)"; }
    }, { passive: true });
    doc.addEventListener("pointerout", function (e) {
      var t = e.target.closest && e.target.closest("[data-tilt]");
      if (t && !t.contains(e.relatedTarget)) { t.classList.remove("is-hot"); t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); }
      var m = e.target.closest && e.target.closest("[data-magnet]");
      if (m && !m.contains(e.relatedTarget)) m.style.transform = "";
    });
    window.addEventListener("pointerleave", function () { logoState.tx = 3; logoState.ty = -8; });
    /* click spark on buttons */
    if (!reduce) doc.addEventListener("pointerdown", function (e) {
      if (!e.target.closest || !e.target.closest(".btn,.lp__opts button,.lang button")) return;
      var s = doc.createElement("i"), h = "";
      s.className = "spark"; s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
      for (var k = 0; k < 8; k++) h += '<i style="--r:' + k * 45 + 'deg"></i>';
      s.innerHTML = h; body.appendChild(s); setTimeout(function () { s.remove(); }, 600);
    }, { passive: true });

  }

  /* ============================================================ MODALS */
  var openCount = 0, lastFocus = null;
  function showModal(el) { lastFocus = doc.activeElement; el.classList.add("open"); el.setAttribute("aria-hidden", "false"); openCount++; if (lenis) lenis.stop(); else body.style.overflow = "hidden"; setTimeout(function () { var f = $("button:not([data-close]),input,textarea", el.querySelector(".bk__panel,.qf__panel")); f && f.focus({ preventScroll: true }); }, 350); }
  function hideModal(el) { if (!el.classList.contains("open")) return; el.classList.remove("open"); el.setAttribute("aria-hidden", "true"); openCount = Math.max(0, openCount - 1); if (!openCount) { if (lenis) lenis.start(); else body.style.overflow = ""; } lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape") { hideModal($("#bk")); hideModal($("#qf")); } });
  $$("[data-close]").forEach(function (b) { b.addEventListener("click", function () { hideModal(b.closest(".bk")); }); });

  /* ============================================================ BOOKING WIZARD */
  var B = null;
  var bk = $("#bk"), bkBody = $("#bkBody"), bkNext = $("#bkNext"), bkBack = $("#bkBack");

  function slotsFor(dateStr) {
    var s = DATA.salon, out = [], p = s.open.split(":"), q = s.close.split(":");
    var start = +p[0] * 60 + +p[1], end = +q[0] * 60 + +q[1], step = Math.max(10, +s.step || 60);
    if (end <= start) end += 1440; /* closes after midnight, e.g. 14:00 to 01:00 */
    var now = new Date(), isToday = dateStr === ymd(now), nowMin = now.getHours() * 60 + now.getMinutes() + 20;
    for (var m = start; m + step <= end; m += step) {
      if (isToday && m < nowMin) continue;
      out.push(pad(Math.floor(m / 60) % 24) + ":" + pad(m % 60));
    }
    return out;
  }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function nextDays(n) {
    var a = [], d = new Date(); d.setHours(0, 0, 0, 0);
    for (var i = 0; i < n; i++) { var x = new Date(d.getTime() + i * 864e5); a.push({ d: x, s: ymd(x), closed: (DATA.salon.closedDays || []).indexOf(x.getDay()) > -1 }); }
    return a;
  }
  function selServices() { return B.services.map(function (id) { return DATA.services.filter(function (s) { return s.id === id; })[0]; }).filter(Boolean); }
  function chosenBarber() { return B.barber && B.barber !== "any" ? barberById(B.barber) : null; }
  function totals() {
    var sv = selServices(), price = 0, allPriced = sv.length > 0, br = chosenBarber();
    sv.forEach(function (s) { var p = svcPrice(s, br); if (p) price += p; else allPriced = false; });
    return { price: price, priced: allPriced && price > 0 };
  }
  function barberLabel() { return B.barber === "any" ? t("bk.any") : B.barber && barberById(B.barber) ? bName(barberById(B.barber)) : ""; }
  function barberLabelAr() { return B.barber === "any" ? "أي حلاق متاح" : (barberById(B.barber) || {}).name || ""; }
  function bkPhone() { var b = chosenBarber(); return b ? b.phone : DATA.salon.whatsapp; }

  function openBooking(o) {
    o = o || {}; DATA = A.get();
    B = { step: 0, services: o.service ? [o.service] : [], barber: o.barber || null, date: null, time: null, name: "", phone: "", done: false, code: "" };
    if (B.services.length) B.step = B.barber ? 2 : 1;
    renderStep(); showModal(bk);
  }

  function receipt() {
    var sv = selServices(), tt = totals(), r = $("#receipt");
    function row(k, v) { return '<div class="rc__r' + (v ? "" : " empty") + '"><span>' + esc(k) + "</span><b>" + (v || "—") + "</b></div>"; }
    r.innerHTML = '<div class="receipt__head">' + LOGO.mark("m") + "<span>" + esc(t("bk.ticket")) + '</span></div><div class="rc">' +
      row(t("bk.service"), sv.map(function (s) { return esc(sName(s)); }).join("، ")) +
      row(t("bk.barber"), esc(barberLabel())) +
      row(t("bk.day"), B.date ? esc(dayLabel(new Date(B.date + "T00:00:00"))) : "") +
      row(t("bk.time"), B.time ? esc(fmtTime(B.time).full) : "") + "</div>" +
      '<div class="rc__tot"><span>' + esc(t("bk.total")) + "</span><b>" + esc(tt.priced ? A.money(tt.price) : sv.length ? t("bk.tbd") : "—") + "</b></div>";
  }
  function canNext() { return [B.services.length > 0, !!B.barber, !!B.date, !!B.time, true][B.step]; }
  function renderStep() {
    var s = B.step, KICK = t("bk.kick");
    $("#bkTitle").textContent = B.done ? t("bk.done") : t("bk.titles")[s];
    var kk = $("#bkKicker"); if (kk) kk.textContent = B.done ? t("bk.ready") : t("bk.step", { n: s + 1, k: KICK[s] });
    $$("#bkProg i").forEach(function (i, k) { i.classList.toggle("on", B.done || k <= s); });
    $(".bk__nav").style.display = B.done ? "none" : "";
    bkBack.style.visibility = s === 0 ? "hidden" : "visible";
    bkNext.querySelector("span").textContent = s === 4 ? t("bk.send") : t("bk.next");
    bkNext.querySelector(".ic").innerHTML = '<use href="#i-' + (s === 4 ? "wa" : "arrow") + '"/>';
    var h = "";
    if (B.done) h = doneHtml();
    else if (s === 0) {
      h = '<div class="opts">' + activeServices().map(function (v) {
        var cb = chosenBarber(), meta = (cb && v.perBarber ? A.money(svcPrice(v, cb)) : svcPriceText(v)) || t("bk.tbd");
        return '<button type="button" class="opt" data-svc="' + esc(v.id) + '" aria-pressed="' + (B.services.indexOf(v.id) > -1) + '"><span class="opt__ic">' + ic(v.icon || "scissors") + '</span><span class="opt__t"><b>' + esc(sName(v)) + "</b><small>" + esc(meta) + '</small></span><span class="opt__tick">' + ic("check") + "</span></button>";
      }).join("") + "</div>";
    } else if (s === 1) {
      h = '<div class="opts opts--2"><button type="button" class="opt" data-barber="any" aria-pressed="' + (B.barber === "any") + '"><span class="opt__letter">' + (I.lang === "en" ? "?" : "؟") + '</span><span class="opt__t"><b>' + esc(t("bk.any")) + "</b><small>" + esc(t("bk.anySub")) + '</small></span><span class="opt__tick">' + ic("check") + "</span></button>" +
        activeBarbers().map(function (b) {
          var n = bName(b);
          return '<button type="button" class="opt" data-barber="' + esc(b.id) + '" aria-pressed="' + (B.barber === b.id) + '"><span class="opt__letter">' + esc(n.trim().charAt(0)) + '</span><span class="opt__t"><b>' + esc(n) + (b.featured ? '<span class="opt__star">' + esc(I.title(b.title || "الرئيسي")) + "</span>" : "") + "</b><small>" + esc(t("barber.cut") + " · " + A.money(A.barberPrice(b))) + '</small></span><span class="opt__tick">' + ic("check") + "</span></button>";
        }).join("") + "</div>";
    } else if (s === 2) {
      h = '<p class="sub">' + esc(t("bk.days")) + '</p><div class="days">' + nextDays(7).map(function (x) {
        var none = x.closed || (x.s === ymd(new Date()) && !slotsFor(x.s).length);
        return '<button type="button" class="day" data-date="' + x.s + '" aria-pressed="' + (B.date === x.s) + '"' + (none ? " disabled" : "") + "><b>" + esc(dayLabel(x.d)) + "</b></button>";
      }).join("") + "</div>";
    } else if (s === 3) {
      var sl = slotsFor(B.date);
      h = '<p class="sub">' + esc(dayLabel(new Date(B.date + "T00:00:00"))) + "</p>" + (sl.length ? '<div class="slots">' + sl.map(function (x) {
        var f = fmtTime(x); return '<button type="button" class="slot" data-time="' + x + '" aria-pressed="' + (B.time === x) + '"><span dir="ltr">' + f.t + "</span><small>" + esc(f.ap) + "</small></button>";
      }).join("") + "</div>" : '<div class="empty">' + esc(t("bk.noSlots")) + "</div>");
    } else {
      h = '<div class="field"><label for="bkName">' + esc(t("bk.name")) + '</label><input id="bkName" autocomplete="name" value="' + esc(B.name) + '" placeholder="' + esc(t("bk.namePh")) + '"><span class="hint" id="hName"></span></div>' +
        '<div class="field"><label for="bkPhone">' + esc(t("bk.phone")) + '</label><input id="bkPhone" dir="ltr" inputmode="tel" autocomplete="tel" value="' + esc(B.phone) + '" placeholder="07XX XXX XXXX"><span class="hint" id="hPhone"></span></div>' +
        '<div class="rev"><div class="rev__row"><span>' + esc(t("bk.service")) + "</span><b>" + selServices().map(function (v) { return esc(sName(v)); }).join("، ") + '</b></div><div class="rev__row"><span>' + esc(t("bk.barber")) + "</span><b>" + esc(barberLabel()) + '</b></div><div class="rev__row"><span>' + esc(t("bk.when")) + "</span><b>" + esc(dayLabel(new Date(B.date + "T00:00:00")) + " · " + fmtTime(B.time).full) + "</b></div></div>" +
        '<p class="warn">' + t("bk.warn") + "</p>";
    }
    bkBody.innerHTML = h; bkBody.scrollTop = 0;
    bkNext.disabled = !canNext();
    receipt();
  }
  function doneHtml() {
    return '<div class="done"><span class="done__tick"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>' +
      "<p>" + t("bk.code", { c: esc(B.code) }) + "</p>" +
      '<p class="warn">' + t("bk.doneWarn") + "</p>" +
      '<div class="done__act"><a class="btn btn--light" id="reopen" href="#" target="_blank" rel="noopener">' + ic("wa") + "<span>" + esc(t("bk.reopen")) + "</span></a>" +
      '<button class="btn btn--ghost" type="button" data-done-close><span>' + esc(t("bk.close")) + "</span></button></div></div>";
  }
  /* the message to the barber is always Arabic */
  function message() {
    var sv = selServices(), tt = totals(), L = [];
    L.push("حجز جديد من موقع أثر", "", "الاسم: " + B.name.trim(), "الهاتف: " + B.phone, "الخدمة: " + sv.map(function (v) { return v.name; }).join(" + "),
      "الحلاق: " + barberLabelAr(), "اليوم: " + dayFull(new Date(B.date + "T00:00:00")), "الوقت: " + fmtTimeAr(B.time));
    if (tt.priced) L.push("الإجمالي: " + moneyAr(tt.price));
    if (I.lang !== "ar") L.push("لغة الزبون: " + (I.lang === "en" ? "إنكليزي" : "كوردي"));
    L.push("رقم الحجز: " + B.code);
    return L.join("\n");
  }
  function validateDetails() {
    var ok = true, name = B.name.trim(), ph = latin(B.phone).replace(/[^\d]/g, "");
    if (ph.indexOf("964") === 0) ph = "0" + ph.slice(3);
    var n = $("#bkName"), p = $("#bkPhone");
    if (name.length < 2) { n.classList.add("err"); $("#hName").textContent = t("hint.name"); ok = false; } else { n.classList.remove("err"); $("#hName").textContent = ""; }
    if (!/^07\d{9}$/.test(ph)) { p.classList.add("err"); $("#hPhone").textContent = t("hint.phone"); ok = false; } else { p.classList.remove("err"); $("#hPhone").textContent = ""; B.phone = ph; }
    return ok;
  }
  /* open WhatsApp in a new tab; fall back to this tab only when the popup is really blocked */
  function openWa(url) {
    var w = window.open(url, "_blank");
    if (w) { try { w.opener = null; } catch (e) {} } else location.href = url;
  }
  function newCode(p) { return p + Date.now().toString(36).slice(-4).toUpperCase() + Math.floor(10 + Math.random() * 90); }
  function sendBooking() {
    if (!validateDetails()) return;
    B.code = newCode("A-");
    var url = A.wa(bkPhone(), message()), tt = totals();
    A.addBooking({ id: B.code, type: "booking", at: Date.now(), name: B.name.trim(), phone: B.phone, services: selServices().map(function (v) { return v.name; }), barber: barberLabelAr(), date: B.date, time: B.time, total: tt.priced ? tt.price : 0, status: "new" });
    B.done = true; B.url = url; renderStep();
    openWa(url);
    var re = $("#reopen"); if (re) re.href = url;
  }
  bkNext.addEventListener("click", function () {
    if (B.step === 4) return sendBooking();
    if (!canNext()) return;
    B.step++; renderStep();
  });
  bkBack.addEventListener("click", function () { if (B.step > 0) { B.step--; renderStep(); } });
  var advT;
  function pick(btnSel, attr, key) {
    $$(btnSel, bkBody).forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute(attr) === B[key]); });
  }
  bkBody.addEventListener("click", function (e) {
    var el = e.target.closest("button,a"); if (!el) return;
    if (el.hasAttribute("data-done-close")) return hideModal(bk);
    if (el.id === "reopen") { el.href = B.url; return; }
    if (el.hasAttribute("data-svc")) {
      var id = el.getAttribute("data-svc"), i = B.services.indexOf(id);
      if (i > -1) B.services.splice(i, 1); else B.services.push(id);
      el.setAttribute("aria-pressed", i === -1); bkNext.disabled = !canNext(); receipt();
    } else if (el.hasAttribute("data-barber")) {
      B.barber = el.getAttribute("data-barber"); pick(".opt[data-barber]", "data-barber", "barber"); bkNext.disabled = false; receipt(); autoNext();
    } else if (el.hasAttribute("data-date")) {
      B.date = el.getAttribute("data-date"); B.time = null; pick(".day", "data-date", "date"); bkNext.disabled = false; receipt(); autoNext();
    } else if (el.hasAttribute("data-time")) {
      B.time = el.getAttribute("data-time"); pick(".slot", "data-time", "time"); bkNext.disabled = false; receipt(); autoNext();
    }
  });
  function autoNext() { clearTimeout(advT); advT = setTimeout(function () { if (!B.done && B.step < 4 && canNext()) { B.step++; renderStep(); } }, 320); }
  bkBody.addEventListener("input", function (e) {
    if (e.target.id === "bkName") B.name = e.target.value;
    if (e.target.id === "bkPhone") B.phone = e.target.value;
  });
  bkBody.addEventListener("keydown", function (e) { if (e.key === "Enter" && B.step === 4 && e.target.tagName === "INPUT") { e.preventDefault(); sendBooking(); } });

  /* ============================================================ QUICK FORM (VIP + course) */
  var Q = null, qf = $("#qf"), qfForm = $("#qfForm");
  function field(id, label, extra) { return '<div class="field"><label for="' + id + '">' + esc(label) + "</label>" + extra + '<span class="hint" id="h-' + id + '"></span></div>'; }
  function openQF(kind) {
    DATA = A.get(); Q = kind;
    var vip = kind === "vip";
    $("#qfKicker").textContent = vip ? t("qf.vip") : t("qf.course");
    $("#qfTitle").textContent = vip ? I.block("vip", "title", DATA.vip.title) : I.block("course", "title", DATA.course.title);
    $("#qfFields").innerHTML = field("qName", t("bk.name"), '<input id="qName" autocomplete="name" placeholder="' + esc(t("bk.namePh")) + '">') +
      field("qPhone", t("bk.phone"), '<input id="qPhone" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="07XX XXX XXXX">') +
      (vip ? field("qDate", t("qf.date"), '<input id="qDate" type="date" min="' + ymd(new Date()) + '">') : "") +
      field("qNote", t("qf.note"), '<textarea id="qNote" placeholder="' + esc(vip ? t("qf.notePhVip") : t("qf.notePhCourse")) + '"></textarea>');
    showModal(qf);
  }
  qfForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#qName").value.trim(), ph = latin($("#qPhone").value).replace(/[^\d]/g, ""), ok = true;
    if (ph.indexOf("964") === 0) ph = "0" + ph.slice(3);
    $("#h-qName").textContent = name.length < 2 ? t("hint.name") : ""; if (name.length < 2) ok = false;
    $("#h-qPhone").textContent = !/^07\d{9}$/.test(ph) ? t("hint.phone") : ""; if (!/^07\d{9}$/.test(ph)) ok = false;
    $("#qName").classList.toggle("err", name.length < 2); $("#qPhone").classList.toggle("err", !/^07\d{9}$/.test(ph));
    if (!ok) return;
    var vip = Q === "vip", note = $("#qNote").value.trim(), dt = vip && $("#qDate").value ? dayFull(new Date($("#qDate").value + "T00:00:00")) : "";
    var target = vip ? (barberById(DATA.vip.barberId) || {}).phone || DATA.salon.whatsapp : DATA.salon.whatsapp;
    var L = [vip ? "طلب جلسة VIP من موقع أثر" : "تسجيل بدورة الحلاقة من موقع أثر", "", "الاسم: " + name, "الهاتف: " + ph];
    if (dt) L.push("الموعد المطلوب: " + dt); if (note) L.push("ملاحظات: " + note);
    if (I.lang !== "ar") L.push("لغة الزبون: " + (I.lang === "en" ? "إنكليزي" : "كوردي"));
    A.addBooking({ id: newCode(vip ? "V-" : "C-"), type: vip ? "vip" : "course", at: Date.now(), name: name, phone: ph, services: [vip ? "جلسة VIP" : "دورة الحلاقة"], barber: vip ? (barberById(DATA.vip.barberId) || {}).name || "" : "", date: vip && $("#qDate").value || "", time: "", total: 0, status: "new", note: note });
    openWa(A.wa(target, L.join("\n")));
    hideModal(qf); toast(t("qf.toast"));
  });

  /* ============================================================ GLOBAL CLICKS */
  doc.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open-booking]");
    if (t) { e.preventDefault(); closeMenu(); return openBooking(); }
    t = e.target.closest("[data-book-barber]"); if (t) return openBooking({ barber: t.getAttribute("data-book-barber") });
    t = e.target.closest(".svc__row"); if (t) return openBooking({ service: t.getAttribute("data-svc") });
    if (e.target.closest("#courseBtn")) return openQF("course");
    var a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute("href").length > 1) { var tg = $(a.getAttribute("href")); if (tg) { e.preventDefault(); closeMenu(); scrollTo(a.getAttribute("href") === "#top" ? 0 : tg); } }
  });
  doc.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("svc__row")) { e.preventDefault(); openBooking({ service: e.target.getAttribute("data-svc") }); } });
  var burger = $("#burger"), menu = $("#menu");
  function closeMenu() { burger.setAttribute("aria-expanded", "false"); menu.classList.remove("open"); body.classList.remove("menu-open"); if (lenis && !openCount) lenis.start(); }
  burger.addEventListener("click", function () {
    var o = burger.getAttribute("aria-expanded") !== "true"; burger.setAttribute("aria-expanded", o); menu.classList.toggle("open", o); body.classList.toggle("menu-open", o);
    if (lenis) o ? lenis.stop() : lenis.start();
  });

  /* ============================================================ INTRO (draw → fill → cut → part) */
  function buildIntro() {
    var order = ["ra", "bowl", "alef", "hamza", "d1", "d2", "d3"];
    $(".intro__logo").innerHTML = order.map(function (id) { return '<path class="lp lp-' + id + '" d="' + LOGO.get(id).d + '"/>'; }).join("");
  }
  function heroPrep() {
    G.set(".hero__title .line__in", { yPercent: 118 });
    G.set(".hero .eyebrow,.hero__lead,.hero__cta", { autoAlpha: 0, y: 26 });
    G.set(".hero__stage", { autoAlpha: 0, scale: .92 });
    G.set(".nav__brand,.nav__links,.nav__end,.nav__burger", { autoAlpha: 0, y: -20 });
    G.set(".marquee", { autoAlpha: 0 });
  }
  function heroIn() {
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.to(".hero__title .line__in", { yPercent: 0, duration: 1.3, stagger: .12 }, 0)
      .to(".hero .eyebrow", { autoAlpha: 1, y: 0, duration: 1 }, .1)
      .to(".hero__lead", { autoAlpha: 1, y: 0, duration: 1 }, .35)
      .to(".hero__cta", { autoAlpha: 1, y: 0, duration: 1 }, .5)
      .to(".hero__stage", { autoAlpha: 1, scale: 1, duration: 1.6 }, 0)
      .to("#logo3d", { "--spread": 1, duration: 2.2, ease: "power3.out" }, .15)
      .to(".nav__brand,.nav__links,.nav__end,.nav__burger", { autoAlpha: 1, y: 0, duration: 1, stagger: .06 }, .5)
      .to(".marquee", { autoAlpha: 1, duration: 1 }, .8);
    return tl;
  }
  function runIntro(done) {
    var intro = $("#intro"), seen = false, finished = false;
    try { seen = sessionStorage.getItem("athar.seen") === "1"; sessionStorage.setItem("athar.seen", "1"); } catch (e) {}
    function finish() {
      if (finished) return; finished = true;
      intro.remove(); body.classList.remove("is-loading"); done();
    }
    if (reduce) { intro.remove(); body.classList.remove("is-loading"); done(); return; }
    buildIntro();
    var main = $$(".lp-ra,.lp-bowl,.lp-alef,.lp-hamza"), dia = $$(".lp-d1,.lp-d2,.lp-d3");
    main.forEach(function (p) { var l = Math.ceil(p.getTotalLength()) + 2; p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
    G.set(main, { fillOpacity: 0 });
    G.set(dia, { scale: 0, rotation: -90, transformOrigin: "50% 50%", transformBox: "fill-box", fillOpacity: 1, strokeOpacity: 0 });
    G.set("#introTag", { autoAlpha: 0, y: 14 });
    G.set("#introBar", { scaleX: 0 });
    var tl = G.timeline({ defaults: { ease: "power3.inOut" }, onComplete: finish });
    tl.to("#introBar", { scaleX: 1, duration: 2.5, ease: "power1.inOut" }, 0)
      .to(main, { strokeDashoffset: 0, duration: 1.25, stagger: .1 }, .1)
      .to(main, { fillOpacity: 1, duration: .7, ease: "power2.out" }, 1.05)
      .to(main, { strokeOpacity: 0, duration: .5 }, 1.45)
      .to(dia, { scale: 1, rotation: 0, duration: .6, stagger: .08, ease: "back.out(2)" }, 1.15)
      .to("#introTag", { autoAlpha: 1, y: 0, duration: .7, ease: "power3.out" }, 1.55)
      .to(".intro__progress,.intro__skip", { autoAlpha: 0, duration: .3 }, 2.55)
      .to(".intro__inner", { scale: .94, autoAlpha: 0, duration: .55, ease: "power2.in" }, 2.6)
      .to(intro, { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: "expo.inOut" }, 2.85)
      .add(function () { heroIn(); }, 3.1);
    if (seen) tl.timeScale(2.2);
    function skip() { tl.timeScale(6); }
    $("#introSkip").addEventListener("click", skip);
    doc.addEventListener("keydown", function k(e) { if (e.key === "Escape") { skip(); doc.removeEventListener("keydown", k); } });
    setTimeout(finish, 9000); /* safety net: the site never stays hidden behind the intro */
  }

  /* ============================================================ FIRST VISIT: pick a language */
  function askLang() {
    var saved = null; try { saved = localStorage.getItem("athar.lang"); } catch (e) { saved = "?"; }
    if (saved || /[?&]lang=/.test(location.search)) return;
    var L = [["ar", "العربية", "اختر لغتك"], ["ckb", "کوردی", "زمانەکەت هەڵبژێرە"], ["en", "English", "Choose your language"]];
    var el = doc.createElement("div");
    el.className = "lp"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Language");
    el.innerHTML = '<div class="lp__card glass-d"><div class="lp__t">' + L.map(function (x) { return '<span lang="' + x[0] + '">' + x[2] + "</span>"; }).join('<i class="dia"></i>') + "</div>" +
      '<div class="lp__opts">' + L.map(function (x) { return '<button type="button" data-pick="' + x[0] + '" lang="' + x[0] + '"' + (x[0] === I.lang ? ' class="on"' : "") + "><b>" + x[1] + "</b></button>"; }).join("") + "</div>" +
      '<button class="lp__x" type="button" aria-label="close">&times;</button></div>';
    body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("in"); });
    function close() { el.classList.remove("in"); setTimeout(function () { el.remove(); }, 600); }
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pick]"), l = b && b.getAttribute("data-pick");
      if (!b && !e.target.closest(".lp__x")) return;
      try { localStorage.setItem("athar.lang", l || I.lang); } catch (err) {}
      if (l && l !== I.lang) return I.set(l);
      close();
    });
  }

  /* ============================================================ BOOT */
  function boot() {
    renderAll();
    build3D();
    var heroOn = true, heroEl = $("#hero");
    if (heroEl && window.IntersectionObserver) new IntersectionObserver(function (en) { heroOn = en[0].isIntersecting; }).observe(heroEl);
    G.ticker.add(function (t) { if (heroOn) tick3D(t); });
    $("#navMark").innerHTML = LOGO.mark("m");
    $("#footMark").innerHTML = LOGO.mark("m");
    initScroll();
    if (!reduce) heroPrep();
    runIntro(function () {
      if (lenis) lenis.start();
      ST.refresh();
      setTimeout(askLang, 700);
    });
    initScrollAnims();
    animateLists();
    initPointer();
    window.addEventListener("resize", function () { ST.refresh(); });
    window.addEventListener("athar:data", live);
    window.addEventListener("storage", function (e) { if (e.key === "athar.data.v1") live(); });
    window.addEventListener("load", function () { ST.refresh(); });
  }
  function live() { renderAll(); animateLists(); }

  var started = false;
  function go() { if (started) return; started = true; boot(); }
  Promise.race([A.loadRemote(), new Promise(function (r) { setTimeout(r, 700); })]).then(go, go);
})();
