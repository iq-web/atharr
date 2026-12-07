/* أثر — data layer. Order of priority: this browser's saved edits (admin) > data/site.json > defaults.
   Swap the three functions marked [ADAPTER] for a server later (Supabase etc.) without touching the UI. */
(function () {
  "use strict";
  var KEY = "athar.data.v1", BK = "athar.bookings.v1", PWK = "athar.pw.v1", SES = "athar.admin.v1";
  var D = window.ATHAR_DEFAULTS;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  function merge(base, over) {
    if (!over || typeof over !== "object") return base;
    ["salon", "vip", "course"].forEach(function (k) { if (over[k]) base[k] = Object.assign(base[k], over[k]); });
    ["barbers", "services"].forEach(function (k) { if (Array.isArray(over[k])) base[k] = over[k]; });
    return base;
  }

  /* ---- Supabase (REST, no library) ---- */
  var CFG = window.ATHAR_SUPABASE || {}, SB = CFG.url && CFG.key ? CFG : null;
  var RC = "athar.remote.v1", SBS = "athar.sb.session";
  function session() { try { return JSON.parse(ls(SBS) || "null"); } catch (e) { return null; } }
  function setSession(j) { ls(SBS, j ? JSON.stringify({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 - 60000 }) : null); }
  function req(path, opt) {
    opt = opt || {};
    var h = { apikey: SB.key, "Content-Type": "application/json" }, ses = opt.auth ? session() : null;
    if (ses) h.Authorization = "Bearer " + ses.at;
    if (opt.prefer) h.Prefer = opt.prefer;
    return fetch(SB.url + path, { method: opt.method || "GET", headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, cache: "no-store" })
      .then(function (r) {
        if (!r.ok) return r.text().then(function (t) { var e = new Error(t || r.status); e.status = r.status; throw e; });
        return r.status === 204 ? null : r.text().then(function (t) { return t ? JSON.parse(t) : null; });
      });
  }
  function fresh() {
    var ses = session();
    if (!ses) return Promise.reject(new Error("no session"));
    if (Date.now() < ses.exp) return Promise.resolve(ses);
    return req("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: ses.rt } })
      .then(function (j) { setSession(j); return session(); }, function (e) { setSession(null); throw e; });
  }
  function authed(path, opt) { opt = opt || {}; opt.auth = true; return fresh().then(function () { return req(path, opt); }); }
  var ROW = ["id", "type", "name", "phone", "services", "barber", "date", "time", "total", "status", "note", "lang"];
  function toRow(b) { var o = {}; ROW.forEach(function (k) { if (b[k] !== undefined && b[k] !== "") o[k] = b[k]; }); o.status = "new"; if (o.type !== "course") o.type = "booking"; return o; }
  function fromRow(r) { r.at = Date.parse(r.created_at) || Date.now(); return r; }

  var remote = null, cloudBookings = null;
  try { remote = SB ? JSON.parse(ls(RC) || "null") : null; } catch (e) {}
  function emit(n) { window.dispatchEvent(new CustomEvent(n)); }
  var S = window.ATHAR = {
    cloud: !!SB,
    /* [ADAPTER] read: server content (or this browser's edits when there is no server) over the defaults */
    get: function () {
      var d = clone(D);
      if (remote) merge(d, remote);
      if (!SB) { var raw = ls(KEY); if (raw) { try { merge(d, JSON.parse(raw)); } catch (e) {} } }
      return d;
    },
    /* [ADAPTER] write: returns a promise; rejects when the server refused */
    save: function (data) {
      if (!SB) { ls(KEY, JSON.stringify(data)); emit("athar:data"); return Promise.resolve(); }
      var body = { salon: data.salon, barbers: data.barbers, services: data.services, course: data.course };
      remote = clone(body); ls(RC, JSON.stringify(remote)); emit("athar:data");
      return authed("/rest/v1/site_content?id=eq.1", { method: "PATCH", body: { data: body }, prefer: "return=minimal" });
    },
    reset: function () {
      if (!SB) { ls(KEY, null); emit("athar:data"); return Promise.resolve(); }
      remote = null; ls(RC, null); emit("athar:data");
      return authed("/rest/v1/site_content?id=eq.1", { method: "PATCH", body: { data: {} }, prefer: "return=minimal" });
    },
    hasLocal: function () { return !!ls(KEY); },
    loadRemote: function () {
      if (!SB) return Promise.resolve();
      return req("/rest/v1/site_content?id=eq.1&select=data").then(function (j) {
        remote = j && j[0] && j[0].data && Object.keys(j[0].data).length ? j[0].data : null;
        ls(RC, remote ? JSON.stringify(remote) : null);
      }).catch(function () {});
    },
    /* bookings: sent to the server; this device also keeps its own copy */
    bookings: function () {
      if (SB && cloudBookings) return cloudBookings;
      try { return JSON.parse(ls(BK) || "[]"); } catch (e) { return []; }
    },
    addBooking: function (b) {
      var a; try { a = JSON.parse(ls(BK) || "[]"); } catch (e) { a = []; }
      a.unshift(b); ls(BK, JSON.stringify(a.slice(0, 300))); emit("athar:bookings");
      if (!SB) return Promise.resolve();
      if (!b.lang && window.ATHAR_I18N) b.lang = window.ATHAR_I18N.lang;
      return req("/rest/v1/bookings", { method: "POST", body: toRow(b), prefer: "return=minimal" }).catch(function () {});
    },
    syncBookings: function () {
      if (!SB) return Promise.resolve();
      return authed("/rest/v1/bookings?select=*&order=created_at.desc&limit=500").then(function (j) { cloudBookings = (j || []).map(fromRow); emit("athar:bookings"); });
    },
    updateBooking: function (id, patch) {
      if (!SB) { S.setBookings(S.bookings().map(function (b) { return b.id === id ? Object.assign(b, patch) : b; })); return Promise.resolve(); }
      (cloudBookings || []).forEach(function (b) { if (b.id === id) Object.assign(b, patch); });
      return authed("/rest/v1/bookings?id=eq." + encodeURIComponent(id), { method: "PATCH", body: patch, prefer: "return=minimal" });
    },
    deleteBooking: function (id) {
      if (!SB) { S.setBookings(S.bookings().filter(function (b) { return b.id !== id; })); return Promise.resolve(); }
      cloudBookings = (cloudBookings || []).filter(function (b) { return b.id !== id; });
      return authed("/rest/v1/bookings?id=eq." + encodeURIComponent(id), { method: "DELETE", prefer: "return=minimal" });
    },
    clearBookings: function () {
      if (!SB) { S.setBookings([]); return Promise.resolve(); }
      cloudBookings = [];
      return authed("/rest/v1/bookings?id=not.is.null", { method: "DELETE", prefer: "return=minimal" });
    },
    setBookings: function (a) { ls(BK, JSON.stringify(a)); emit("athar:bookings"); },

    /* ---- helpers ---- */
    phoneIntl: function (p) {
      p = String(p || "").replace(/[^\d]/g, "");
      if (p.indexOf("964") === 0) return p;
      if (p.charAt(0) === "0") p = p.slice(1);
      return "964" + p;
    },
    phonePretty: function (p) {
      p = String(p || "").replace(/[^\d]/g, "");
      return p.length === 11 ? p.slice(0, 4) + " " + p.slice(4, 7) + " " + p.slice(7) : p;
    },
    wa: function (phone, text) { return "https://wa.me/" + S.phoneIntl(phone) + (text ? "?text=" + encodeURIComponent(text) : ""); },
    money: function (n) {
      n = Number(n) || 0; if (!n) return "";
      var L = window.ATHAR_T && window.ATHAR_T.money;
      if (L) return L(n);
      var k = n / 1000; return n % 1000 === 0 ? k + (k >= 3 && k <= 10 ? " آلاف" : " ألف") + " د.ع" : n.toLocaleString("en-US") + " د.ع";
    },
    /* haircut price for a barber: his own price, or the default for that barber, or 15,000 */
    barberPrice: function (b, key) {
      key = key === true || !key ? "price" : key;
      if (!b) return 0;
      if (Number(b[key])) return Number(b[key]);
      if (b[key] !== undefined) return 0;
      var d = (D.barbers || []).filter(function (x) { return x.id === b.id; })[0];
      return d && Number(d[key]) ? Number(d[key]) : key === "price" ? 15000 : 0;
    },
    uid: function (p) { return (p || "id") + "-" + Math.random().toString(36).slice(2, 7); },

    /* ---- admin auth: Supabase accounts listed in public.admins; without a server, the old local password ---- */
    normPw: function (s) { return String(s || "").replace(/[أإآٱ]/g, "ا").replace(/[ً-ْ]/g, "").trim(); },
    sha256: sha256,
    pwHash: function () { return ls(PWK) || window.ATHAR_PW_HASH; },
    setPw: function (pw) {
      if (SB) return authed("/auth/v1/user", { method: "PUT", body: { password: pw } });
      return sha256("athar|" + S.normPw(pw)).then(function (h) { ls(PWK, h); });
    },
    login: function (pw, email) {
      if (SB) {
        return req("/auth/v1/token?grant_type=password", { method: "POST", body: { email: String(email || "").trim(), password: pw } })
          .then(function (j) { setSession(j); return authed("/rest/v1/admins?select=user_id"); })
          .then(function (rows) { if (rows && rows.length) return true; S.logout(); return "notadmin"; })
          .catch(function () { setSession(null); return false; });
      }
      return sha256("athar|" + S.normPw(pw)).then(function (h) {
        if (h !== S.pwHash()) return false;
        try { sessionStorage.setItem(SES, String(Date.now())); } catch (e) {}
        return true;
      });
    },
    /* make sure the saved session still works, then pull fresh content and bookings */
    ready: function () {
      if (!SB) return Promise.resolve();
      return fresh().then(function () { return Promise.all([S.loadRemote(), S.syncBookings()]); });
    },
    isAdmin: function () {
      if (SB) return !!session();
      try { var t = +sessionStorage.getItem(SES); return !!t && Date.now() - t < 8 * 3600e3; } catch (e) { return false; }
    },
    logout: function () {
      if (SB) { var ses = session(); if (ses) req("/auth/v1/logout", { method: "POST", auth: true }).catch(function () {}); setSession(null); cloudBookings = null; return; }
      try { sessionStorage.removeItem(SES); } catch (e) {}
    }
  };

  /* compact SHA-256 (works on file:// and plain http, where crypto.subtle is unavailable) */
  function sha256(str) {
    var m = new TextEncoder().encode(str), l = m.length, w = new Array(64), i, j;
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var n = ((l + 8) >> 6) + 1, buf = new Uint8Array(n * 64);
    buf.set(m); buf[l] = 0x80;
    var dv = new DataView(buf.buffer); dv.setUint32(n * 64 - 4, l * 8); dv.setUint32(n * 64 - 8, Math.floor(l * 8 / 4294967296));
    function R(x, k) { return (x >>> k) | (x << (32 - k)); }
    for (var b = 0; b < n; b++) {
      for (i = 0; i < 16; i++) w[i] = dv.getUint32(b * 64 + i * 4);
      for (i = 16; i < 64; i++) {
        var s0 = R(w[i - 15], 7) ^ R(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = R(w[i - 2], 17) ^ R(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (j = 0; j < 64; j++) {
        var S1 = R(e, 6) ^ R(e, 11) ^ R(e, 25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[j] + w[j]) | 0;
        var S0 = R(a, 2) ^ R(a, 13) ^ R(a, 22), mj = (a & bb) ^ (a & c) ^ (bb & c), t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return Promise.resolve(H.map(function (x) { return ("00000000" + (x >>> 0).toString(16)).slice(-8); }).join(""));
  }
})();
