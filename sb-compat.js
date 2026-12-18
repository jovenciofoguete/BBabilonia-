/* sb-compat.js — BBabilônia (11/12/2026): o site a funcionar em TODOS os telemóveis, também os antigos.
   Fica no lugar da linha da biblioteca do Supabase (cdn.jsdelivr). Telemóvel com navegador recente: carrega a biblioteca
   oficial como antes (nada muda). Navegador antigo, ou se a biblioteca não carregar: usa esta versão própria, escrita para
   navegadores antigos, que fala diretamente com o Supabase (entrar, dados, funções, fotos) e guarda a sessão no mesmo formato.
   Também acrescenta pequenas funções que faltam aos navegadores antigos. */
(function () {
  var W = window, D = document;
  var CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";

  /* ---------- pequenas funções que faltam aos navegadores antigos ---------- */
  try { if (typeof W.globalThis === "undefined") W.globalThis = W; } catch (e) {}
  if (W.NodeList && !NodeList.prototype.forEach) NodeList.prototype.forEach = Array.prototype.forEach;
  if (W.Element && !Element.prototype.matches) Element.prototype.matches = Element.prototype.msMatchesSelector || Element.prototype.webkitMatchesSelector;
  if (W.Element && !Element.prototype.closest) Element.prototype.closest = function (s) { var e = this; while (e && e.nodeType === 1) { if (e.matches(s)) return e; e = e.parentElement; } return null; };
  if (W.Element && !Element.prototype.remove) Element.prototype.remove = function () { if (this.parentNode) this.parentNode.removeChild(this); };
  if (!Object.assign) Object.assign = function (t) { for (var i = 1; i < arguments.length; i++) { var s = arguments[i]; if (s) for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) t[k] = s[k]; } return t; };
  if (!Object.entries) Object.entries = function (o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }); };
  if (!Object.values) Object.values = function (o) { return Object.keys(o).map(function (k) { return o[k]; }); };
  if (!Object.fromEntries) Object.fromEntries = function (l) { var o = {}; Array.prototype.forEach.call(l, function (p) { o[p[0]] = p[1]; }); return o; };
  if (!Array.from) Array.from = function (x, f) { var a = Array.prototype.slice.call(x); return f ? a.map(f) : a; };
  if (!Array.prototype.includes) Array.prototype.includes = function (v) { return this.indexOf(v) > -1; };
  if (!Array.prototype.find) Array.prototype.find = function (f) { for (var i = 0; i < this.length; i++) if (f(this[i], i, this)) return this[i]; };
  if (!Array.prototype.findIndex) Array.prototype.findIndex = function (f) { for (var i = 0; i < this.length; i++) if (f(this[i], i, this)) return i; return -1; };
  if (!Array.prototype.flat) Array.prototype.flat = function () { return [].concat.apply([], this); };
  if (!Array.prototype.flatMap) Array.prototype.flatMap = function (f) { return [].concat.apply([], this.map(f)); };
  if (!String.prototype.includes) String.prototype.includes = function (s) { return this.indexOf(s) > -1; };
  if (!String.prototype.startsWith) String.prototype.startsWith = function (s) { return this.slice(0, s.length) === s; };
  if (!String.prototype.endsWith) String.prototype.endsWith = function (s) { return this.slice(-s.length) === s; };
  if (!String.prototype.padStart) String.prototype.padStart = function (n, c) { var s = String(this); c = c || " "; while (s.length < n) s = c + s; return s.slice(-Math.max(n, String(this).length)); };
  if (!String.prototype.trimStart) String.prototype.trimStart = function () { return this.replace(/^\s+/, ""); };
  if (!String.prototype.trimEnd) String.prototype.trimEnd = function () { return this.replace(/\s+$/, ""); };
  if (!String.prototype.replaceAll) String.prototype.replaceAll = function (a, b) { return typeof a === "string" ? this.split(a).join(b) : this.replace(a, b); };
  if (!String.prototype.normalize) String.prototype.normalize = function () { return String(this); };
  if (W.Promise && !Promise.prototype["finally"]) Promise.prototype["finally"] = function (f) { return this.then(function (v) { return Promise.resolve(f()).then(function () { return v; }); }, function (e) { return Promise.resolve(f()).then(function () { throw e; }); }); };
  if (W.Promise && !Promise.allSettled) Promise.allSettled = function (l) { return Promise.all(Array.prototype.map.call(l, function (p) { return Promise.resolve(p).then(function (v) { return { status: "fulfilled", value: v }; }, function (r) { return { status: "rejected", reason: r }; }); })); };

  /* ---------- navegador recente? ---------- */
  var moderno = false;
  try { new Function("var a={b:1};return a?.b??0")(); moderno = typeof W.fetch === "function" && typeof W.Promise === "function"; } catch (e) { moderno = false; }
  try { if (/[?&]bbcompat=1(&|$)/.test(location.search)) moderno = false; } catch (e) {}

  /* ---------- versão própria (navegadores antigos) ---------- */
  function criarCliente(URL, KEY, opc) {
    opc = opc || {}; var A = opc.auth || {};
    var ref = (/^https:\/\/([^.]+)\./.exec(URL) || [])[1] || "x";
    var SK = A.storageKey || ("sb-" + ref + "-auth-token");
    var mem = {}, ST = A.persistSession === false ? { getItem: function (k) { return mem[k] || null; }, setItem: function (k, v) { mem[k] = v; }, removeItem: function (k) { delete mem[k]; } } : (A.storage || W.localStorage);
    var ouvintes = [], renovando = null;

    function ler() { try { var s = JSON.parse(ST.getItem(SK) || "null"); if (s && s.currentSession) s = s.currentSession; return s && s.access_token ? s : null; } catch (e) { return null; } }
    function gravar(s) { if (s && !s.expires_at && s.expires_in) s.expires_at = Math.floor(Date.now() / 1000) + Number(s.expires_in); try { if (s) ST.setItem(SK, JSON.stringify(s)); else ST.removeItem(SK); } catch (e) {} return s; }
    function avisar(ev, s) { ouvintes.slice().forEach(function (f) { try { f(ev, s); } catch (e) {} }); }
    function erroDe(j, st) { j = j || {}; var m = j.error_description || j.msg || j.message || j.error || ("Erro " + st); var e = new Error(m); e.message = m; e.status = st; e.code = j.code || j.error_code; e.details = j.details; e.hint = j.hint; return e; }
    function pedido(met, caminho, corpo, extra) {
      extra = extra || {};
      var h = { apikey: KEY, "Content-Type": "application/json" };
      if (extra.token !== false) h.Authorization = "Bearer " + (extra.token || KEY);
      for (var k in (extra.h || {})) h[k] = extra.h[k];
      var b = corpo;
      if (corpo != null && !extra.cru) b = JSON.stringify(corpo);
      if (extra.cru) delete h["Content-Type"];
      if (extra.tipo) h["Content-Type"] = extra.tipo;
      return W.fetch(URL + caminho, { method: met, headers: h, body: met === "GET" || met === "HEAD" ? undefined : b }).then(function (r) {
        if (extra.blob && r.ok) return r.blob().then(function (bl) { return { ok: true, status: r.status, j: bl, r: r }; });
        return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = t; } return { ok: r.ok, status: r.status, j: j, r: r }; });
      }, function (e) { return { ok: false, status: 0, j: { message: "Sem ligação à internet. Tente outra vez." } }; });
    }
    function renovar(s) {
      if (renovando) return renovando;
      renovando = pedido("POST", "/auth/v1/token?grant_type=refresh_token", { refresh_token: s.refresh_token }, { token: false }).then(function (x) {
        renovando = null;
        if (x.ok && x.j && x.j.access_token) { var n = gravar(x.j); avisar("TOKEN_REFRESHED", n); return n; }
        if (x.status >= 400 && x.status < 500) { try { var __g = window.__bbMedirLog || (window.top && window.top.__bbMedirLog); if (__g) __g("compat:renovar", String(x.status), location.pathname.slice(-24), 0); } catch (__e) {} gravar(null); avisar("SIGNED_OUT", null); return null; }
        return s;
      });
      return renovando;
    }
    function sessao() {
      var s = ler(); if (!s) return Promise.resolve(null);
      if (A.autoRefreshToken !== false && s.refresh_token && s.expires_at && s.expires_at * 1000 < Date.now() + 60000) return renovar(s);
      return Promise.resolve(s);
    }
    function token() { return sessao().then(function (s) { return s ? s.access_token : KEY; }); }

    /* sessão no endereço (links do email: recuperar palavra-passe, confirmar conta) */
    var urlPronta = Promise.resolve();
    if (A.detectSessionInUrl !== false) {
      try {
        var hs = location.hash.replace(/^#/, ""), q = {};
        hs.split("&").forEach(function (p) { var i = p.indexOf("="); if (i > 0) q[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, " ")); });
        if (q.access_token && q.refresh_token) {
          urlPronta = pedido("GET", "/auth/v1/user", null, { token: q.access_token }).then(function (x) {
            var s = { access_token: q.access_token, refresh_token: q.refresh_token, token_type: q.token_type || "bearer", expires_in: Number(q.expires_in || 3600), expires_at: Number(q.expires_at || 0) || undefined, user: x.ok ? x.j : null };
            if (!s.user) return;
            gravar(s);
            try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
            setTimeout(function () { avisar(q.type === "recovery" ? "PASSWORD_RECOVERY" : "SIGNED_IN", s); }, 0);
          });
        }
      } catch (e) {}
    }

    var auth = {
      getSession: function () { return urlPronta.then(sessao).then(function (s) { return { data: { session: s }, error: null }; }); },
      getUser: function () { return urlPronta.then(sessao).then(function (s) { if (!s) return { data: { user: null }, error: erroDe({ message: "Auth session missing!" }, 401) }; return pedido("GET", "/auth/v1/user", null, { token: s.access_token }).then(function (x) { return x.ok ? { data: { user: x.j }, error: null } : { data: { user: null }, error: erroDe(x.j, x.status) }; }); }); },
      signInWithPassword: function (c) {
        return pedido("POST", "/auth/v1/token?grant_type=password", { email: c.email, phone: c.phone, password: c.password }, { token: false }).then(function (x) {
          if (!x.ok || !x.j || !x.j.access_token) return { data: { user: null, session: null }, error: erroDe(x.j, x.status) };
          var s = gravar(x.j); avisar("SIGNED_IN", s); return { data: { user: s.user, session: s }, error: null };
        });
      },
      signUp: function (c) {
        var o = c.options || {}, rd = o.emailRedirectTo ? "?redirect_to=" + encodeURIComponent(o.emailRedirectTo) : "";
        return pedido("POST", "/auth/v1/signup" + rd, { email: c.email, phone: c.phone, password: c.password, data: o.data || {} }, { token: false }).then(function (x) {
          if (!x.ok) return { data: { user: null, session: null }, error: erroDe(x.j, x.status) };
          if (x.j && x.j.access_token) { var s = gravar(x.j); avisar("SIGNED_IN", s); return { data: { user: s.user, session: s }, error: null }; }
          return { data: { user: x.j && (x.j.user || x.j), session: null }, error: null };
        });
      },
      signOut: function () {
        var s = ler(); gravar(null);
        var p = s ? pedido("POST", "/auth/v1/logout", {}, { token: s.access_token }) : Promise.resolve();
        return p.then(function () { avisar("SIGNED_OUT", null); return { error: null }; });
      },
      updateUser: function (u) {
        return sessao().then(function (s) {
          if (!s) return { data: { user: null }, error: erroDe({ message: "Auth session missing!" }, 401) };
          return pedido("PUT", "/auth/v1/user", u, { token: s.access_token }).then(function (x) {
            if (!x.ok) return { data: { user: null }, error: erroDe(x.j, x.status) };
            s.user = x.j; gravar(s); avisar("USER_UPDATED", s); return { data: { user: x.j }, error: null };
          });
        });
      },
      setSession: function (t) {
        var s0 = { access_token: t.access_token, refresh_token: t.refresh_token };
        return pedido("GET", "/auth/v1/user", null, { token: t.access_token }).then(function (x) {
          if (x.ok) { s0.user = x.j; s0.expires_in = 3600; var s = gravar(s0); avisar("SIGNED_IN", s); return { data: { session: s, user: s.user }, error: null }; }
          if (!t.refresh_token) return { data: { session: null, user: null }, error: erroDe(x.j, x.status) };
          return pedido("POST", "/auth/v1/token?grant_type=refresh_token", { refresh_token: t.refresh_token }, { token: false }).then(function (y) {
            if (!y.ok || !y.j || !y.j.access_token) return { data: { session: null, user: null }, error: erroDe(y.j, y.status) };
            var s2 = gravar(y.j); avisar("SIGNED_IN", s2); return { data: { session: s2, user: s2.user }, error: null };
          });
        });
      },
      resetPasswordForEmail: function (email, o) {
        o = o || {}; var rd = o.redirectTo ? "?redirect_to=" + encodeURIComponent(o.redirectTo) : "";
        return pedido("POST", "/auth/v1/recover" + rd, { email: email }, { token: false }).then(function (x) { return x.ok ? { data: {}, error: null } : { data: null, error: erroDe(x.j, x.status) }; });
      },
      refreshSession: function () { var s = ler(); if (!s) return Promise.resolve({ data: { session: null }, error: null }); return renovar(s).then(function (n) { return { data: { session: n, user: n && n.user }, error: null }; }); },
      onAuthStateChange: function (f) {
        ouvintes.push(f);
        urlPronta.then(sessao).then(function (s) { try { f("INITIAL_SESSION", s); } catch (e) {} });
        return { data: { subscription: { unsubscribe: function () { var i = ouvintes.indexOf(f); if (i > -1) ouvintes.splice(i, 1); } } } };
      }
    };

    /* ---------- tabelas e funções (PostgREST) ---------- */
    function valor(v) { if (v === null) return "null"; if (Array.isArray(v)) return "{" + v.map(function (x) { return '"' + String(x).replace(/"/g, '\\"') + '"'; }).join(",") + "}"; if (typeof v === "object") return JSON.stringify(v); return String(v); }
    function lista(v) { return "(" + v.map(function (x) { x = String(x); return /[,()"\s]/.test(x) ? '"' + x.replace(/"/g, '\\"') + '"' : x; }).join(",") + ")"; }
    function Construtor(caminho, met, corpo) {
      this.c = caminho; this.m = met || "GET"; this.b = corpo; this.q = []; this.h = {}; this.prefer = []; this.modo = ""; this.temSelect = false; this.pr = null;
    }
    var P = Construtor.prototype;
    function f(op) { return function (col, v) { this.q.push(encodeURIComponent(col) + "=" + op + "." + encodeURIComponent(valor(v))); return this; }; }
    P.eq = f("eq"); P.neq = f("neq"); P.gt = f("gt"); P.gte = f("gte"); P.lt = f("lt"); P.lte = f("lte"); P.like = f("like"); P.ilike = f("ilike"); P.is = f("is");
    P.contains = f("cs"); P.containedBy = f("cd"); P.overlaps = f("ov");
    P["in"] = function (col, l) { this.q.push(encodeURIComponent(col) + "=in." + encodeURIComponent(lista(l || []))); return this; };
    P.not = function (col, op, v) { this.q.push(encodeURIComponent(col) + "=not." + op + "." + encodeURIComponent(op === "in" ? (Array.isArray(v) ? lista(v) : v) : valor(v))); return this; };
    P.or = function (s, o) { this.q.push((o && o.foreignTable ? encodeURIComponent(o.foreignTable) + "." : "") + "or=" + encodeURIComponent("(" + s + ")")); return this; };
    P.filter = function (col, op, v) { this.q.push(encodeURIComponent(col) + "=" + op + "." + encodeURIComponent(String(v))); return this; };
    P.match = function (o) { for (var k in o) this.eq(k, o[k]); return this; };
    P.order = function (col, o) { o = o || {}; var ft = o.foreignTable || o.referencedTable; this.q.push((ft ? encodeURIComponent(ft) + "." : "") + "order=" + encodeURIComponent(col + (o.ascending === false ? ".desc" : ".asc") + (o.nullsFirst === true ? ".nullsfirst" : o.nullsFirst === false ? ".nullslast" : ""))); return this; };
    P.limit = function (n, o) { var ft = o && (o.foreignTable || o.referencedTable); this.q.push((ft ? encodeURIComponent(ft) + "." : "") + "limit=" + n); return this; };
    P.range = function (a, b) { this.q.push("offset=" + a); this.q.push("limit=" + (b - a + 1)); return this; };
    P.select = function (cols, o) {
      o = o || {}; this.temSelect = true;
      if (this.m === "GET" || this.m === "HEAD") { this.q.unshift("select=" + encodeURIComponent((cols || "*").replace(/\s+/g, ""))); if (o.head) this.m = "HEAD"; }
      else { this.q.unshift("select=" + encodeURIComponent((cols || "*").replace(/\s+/g, ""))); }
      if (o.count) this.prefer.push("count=" + o.count);
      return this;
    };
    P.single = function () { this.modo = "um"; return this; };
    P.maybeSingle = function () { this.modo = "talvez"; return this; };
    P.csv = function () { return this; };
    P.abortSignal = function () { return this; };
    P.returns = function () { return this; };
    P.executar = function () {
      var me = this;
      if (me.pr) return me.pr;
      var pf = me.prefer.slice();
      if (me.m === "POST" || me.m === "PATCH" || me.m === "DELETE") { if (!me.rpc) pf.push(me.temSelect ? "return=representation" : "return=minimal"); }
      if (me.upsert) { pf.push("resolution=" + (me.upsert.ignoreDuplicates ? "ignore" : "merge") + "-duplicates"); if (me.upsert.onConflict) me.q.push("on_conflict=" + encodeURIComponent(me.upsert.onConflict)); }
      var h = {}; for (var k in me.h) h[k] = me.h[k];
      if (pf.length) h.Prefer = pf.join(",");
      if (me.modo === "um") h.Accept = "application/vnd.pgrst.object+json";
      var url = me.c + (me.q.length ? (me.c.indexOf("?") > -1 ? "&" : "?") + me.q.join("&") : "");
      me.pr = token().then(function (t) { return pedido(me.m, url, me.b === undefined ? null : me.b, { token: t, h: h }); }).then(function (x) {
        var cnt = null; try { var cr = x.r && x.r.headers.get("content-range"); if (cr && cr.indexOf("/") > -1) { var n = cr.split("/")[1]; cnt = n === "*" ? null : Number(n); } } catch (e) {}
        if (!x.ok) return { data: null, error: erroDe(x.j, x.status), count: cnt, status: x.status, statusText: "" };
        var d = x.j;
        if (me.m === "HEAD") d = null;
        if (me.modo === "talvez") { if (Array.isArray(d)) { if (d.length > 1) return { data: null, error: erroDe({ message: "JSON object requested, multiple (or no) rows returned", code: "PGRST116" }, 406), count: cnt, status: 406 }; d = d.length ? d[0] : null; } }
        if (!me.temSelect && (me.m === "POST" || me.m === "PATCH" || me.m === "DELETE") && !me.rpc) d = null;
        return { data: d === "" ? null : d, error: null, count: cnt, status: x.status, statusText: "" };
      });
      return me.pr;
    };
    P.then = function (a, b) { return this.executar().then(a, b); };
    P["catch"] = function (b) { return this.executar().then(null, b); };
    P["finally"] = function (fn) { return this.executar()["finally"](fn); };

    function Tabela(t) { this.t = "/rest/v1/" + encodeURIComponent(t); }
    Tabela.prototype.select = function (c, o) { return new Construtor(this.t, "GET").select(c, o); };
    Tabela.prototype.insert = function (v, o) { var c = new Construtor(this.t, "POST", v); if (o && o.count) c.prefer.push("count=" + o.count); return c; };
    Tabela.prototype.upsert = function (v, o) { var c = new Construtor(this.t, "POST", v); c.upsert = o || {}; return c; };
    Tabela.prototype.update = function (v, o) { var c = new Construtor(this.t, "PATCH", v); if (o && o.count) c.prefer.push("count=" + o.count); return c; };
    Tabela.prototype["delete"] = function (o) { var c = new Construtor(this.t, "DELETE"); if (o && o.count) c.prefer.push("count=" + o.count); return c; };

    /* ---------- fotos e ficheiros (Storage) ---------- */
    function caminhoF(p) { return String(p || "").replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/"); }
    function Balde(b) { this.b = b; }
    Balde.prototype.upload = function (p, ficheiro, o) {
      o = o || {}; var me = this, h = { "x-upsert": o.upsert ? "true" : "false", "cache-control": "max-age=" + (o.cacheControl || 3600) };
      var fd = typeof W.FormData !== "undefined" && ficheiro instanceof W.FormData;
      var tipo = fd ? null : (o.contentType || (ficheiro && ficheiro.type) || "application/octet-stream");
      return token().then(function (t) { return pedido("POST", "/storage/v1/object/" + me.b + "/" + caminhoF(p), ficheiro, { token: t, h: h, cru: true, tipo: tipo }); }).then(function (x) {
        return x.ok ? { data: { path: p, id: x.j && x.j.Id, fullPath: (x.j && x.j.Key) || (me.b + "/" + p) }, error: null } : { data: null, error: erroDe(x.j, x.status) };
      });
    };
    Balde.prototype.update = function (p, ficheiro, o) { o = o || {}; o.upsert = true; return this.upload(p, ficheiro, o); };
    Balde.prototype.getPublicUrl = function (p, o) { var dl = o && o.download ? (o.download === true ? "?download=" : "?download=" + encodeURIComponent(o.download)) : ""; return { data: { publicUrl: URL + "/storage/v1/object/public/" + this.b + "/" + caminhoF(p) + dl } }; };
    Balde.prototype.createSignedUrl = function (p, exp, o) {
      var me = this;
      return token().then(function (t) { return pedido("POST", "/storage/v1/object/sign/" + me.b + "/" + caminhoF(p), { expiresIn: exp || 60 }, { token: t }); }).then(function (x) {
        if (!x.ok || !x.j) return { data: null, error: erroDe(x.j, x.status) };
        var u = URL + "/storage/v1" + (x.j.signedURL || x.j.signedUrl || ""); if (o && o.download) u += (u.indexOf("?") > -1 ? "&" : "?") + "download=" + (o.download === true ? "" : encodeURIComponent(o.download));
        return { data: { signedUrl: u, signedURL: u }, error: null };
      });
    };
    Balde.prototype.createSignedUrls = function (l, exp) {
      var me = this;
      return token().then(function (t) { return pedido("POST", "/storage/v1/object/sign/" + me.b, { expiresIn: exp || 60, paths: l }, { token: t }); }).then(function (x) {
        if (!x.ok || !Array.isArray(x.j)) return { data: null, error: erroDe(x.j, x.status) };
        return { data: x.j.map(function (y) { return { path: y.path, error: y.error, signedUrl: y.signedURL ? URL + "/storage/v1" + y.signedURL : null }; }), error: null };
      });
    };
    Balde.prototype.download = function (p) {
      var me = this;
      return token().then(function (t) { return pedido("GET", "/storage/v1/object/" + me.b + "/" + caminhoF(p), null, { token: t, blob: true }); }).then(function (x) { return x.ok ? { data: x.j, error: null } : { data: null, error: erroDe(x.j, x.status) }; });
    };
    Balde.prototype.remove = function (l) {
      var me = this;
      return token().then(function (t) { return pedido("DELETE", "/storage/v1/object/" + me.b, { prefixes: l }, { token: t }); }).then(function (x) { return x.ok ? { data: x.j, error: null } : { data: null, error: erroDe(x.j, x.status) }; });
    };
    Balde.prototype.list = function (pasta, o) {
      var me = this; o = o || {};
      return token().then(function (t) { return pedido("POST", "/storage/v1/object/list/" + me.b, { prefix: pasta || "", limit: o.limit || 100, offset: o.offset || 0, sortBy: o.sortBy || { column: "name", order: "asc" }, search: o.search || "" }, { token: t }); }).then(function (x) { return x.ok ? { data: x.j, error: null } : { data: null, error: erroDe(x.j, x.status) }; });
    };

    /* ---------- tempo real: nos navegadores antigos não há (as páginas continuam a funcionar, sem atualizar sozinhas) ---------- */
    function Canal(n) { this.n = n; }
    Canal.prototype.on = function () { return this; };
    Canal.prototype.subscribe = function (cb) { var me = this; if (typeof cb === "function") setTimeout(function () { try { cb("CHANNEL_ERROR"); } catch (e) {} }, 0); return me; };
    Canal.prototype.unsubscribe = function () { return Promise.resolve("ok"); };
    Canal.prototype.send = function () { return Promise.resolve("error"); };
    Canal.prototype.track = function () { return Promise.resolve("error"); };

    return {
      auth: auth,
      from: function (t) { return new Tabela(t); },
      rpc: function (fn, args, o) { var c = new Construtor("/rest/v1/rpc/" + encodeURIComponent(fn), o && o.head ? "HEAD" : "POST", args || {}); c.rpc = true; if (o && o.count) c.prefer.push("count=" + o.count); return c; },
      storage: { from: function (b) { return new Balde(b); } },
      channel: function (n) { return new Canal(n); },
      removeChannel: function () { return Promise.resolve("ok"); },
      removeAllChannels: function () { return Promise.resolve([]); },
      getChannels: function () { return []; },
      functions: { invoke: function (n, o) { o = o || {}; return token().then(function (t) { return pedido("POST", "/functions/v1/" + n, o.body || {}, { token: t, h: o.headers || {} }); }).then(function (x) { return x.ok ? { data: x.j, error: null } : { data: null, error: erroDe(x.j, x.status) }; }); } },
      __bbCompat: true
    };
  }
  W.__bbSupabaseCompat = { createClient: criarCliente, __bbCompat: true };

  /* ---------- escolher: biblioteca oficial (recente) ou a própria (antigo / não carregou) ---------- */
  if (moderno && !W.supabase) {
    try {
      D.write('<script src="' + CDN + '"><\/script><script>if(!window.supabase||!window.supabase.createClient)window.supabase=window.__bbSupabaseCompat;<\/script>');
      return;
    } catch (e) {}
  }
  if (!W.supabase || !W.supabase.createClient || !moderno) W.supabase = W.__bbSupabaseCompat;
})();
