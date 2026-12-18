/* forma-auto.js — BBabilônia (17/12/2026)
   Pesquisa por imagem automática: já não é preciso abrir "Preparar pesquisa por imagem".
   - No painel do fornecedor: depois de publicar, os produtos dele que ainda não estão preparados são preparados sozinhos.
   - No painel do dono: todos os produtos que faltarem (ex.: lojas importadas) são preparados sozinhos, em segundo plano.
   Usa o mesmo analisador (forma-comum.js) da pesquisa do cliente. Precisa do SQL CONTAS (forma_pendentes, forma_guardar_auto). */
(function () {
  if (window.__bbFormaAuto) return; window.__bbFormaAuto = 1;
  var URL = "https://dsfoqoeawvjafypycldz.supabase.co", KEY = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0";
  var CH = "sb-dsfoqoeawvjafypycldz-auth-token", FALHOU = "bb-forma-falhou";

  /* o botão antigo do painel do dono deixa de aparecer */
  var esc0 = 0;
  (function esconder() {
    var a = document.querySelectorAll('a[href="gerar-formas.html"]');
    for (var i = 0; i < a.length; i++) a[i].style.display = "none";
    if (++esc0 < 40) setTimeout(esconder, 500);
  })();

  function sessao() {
    try { var s = JSON.parse(localStorage.getItem(CH) || "null"); if (s && s.currentSession) s = s.currentSession; return s && s.access_token ? s : null; } catch (e) { return null; }
  }
  function rpc(n, corpo) {
    var s = sessao(); if (!s) return Promise.resolve(null);
    return fetch(URL + "/rest/v1/rpc/" + n, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + s.access_token, "Content-Type": "application/json" }, body: JSON.stringify(corpo || {}) })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function script(src) {
    return new Promise(function (ok, falha) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = falha; document.head.appendChild(s); });
  }
  function falhados() { try { var o = JSON.parse(localStorage.getItem(FALHOU) || "{}"), agora = Date.now(); Object.keys(o).forEach(function (k) { if (agora - o[k] > 7 * 864e5) delete o[k]; }); return o; } catch (e) { return {}; } }
  function marcarFalhou(id) { try { var o = falhados(); o[id] = Date.now(); localStorage.setItem(FALHOU, JSON.stringify(o)); } catch (e) {} }
  function pausa(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  /* 18/12/2026 — o analisador é pesado: só trabalha quando o telemóvel está livre.
     Nunca enquanto aparece a verificação em 2 passos (PIN) por cima, nem enquanto a pessoa toca ou escreve (pára 8 segundos). */
  var mexeu = Date.now();                                       /* abrir a página conta como mexer */
  function ouvir(d) { ["touchstart", "pointerdown", "keydown", "input", "scroll", "wheel"].forEach(function (n) { try { d.addEventListener(n, function () { mexeu = Date.now(); parar(); }, { passive: true, capture: true }); } catch (e) {} }); }
  /* 18/12/2026 — tocar no ecrã pára logo o analisador (o trabalhador é fechado na hora); volta só depois de 1 minuto sem tocar */
  function parar() { if (!trab) return; try { trab.terminate(); } catch (e) {} trab = null; Object.keys(espera).forEach(function (k) { var f = espera[k]; delete espera[k]; f({ erro: "parado" }); }); }
  ouvir(document);
  try { if (window.top !== window) ouvir(window.top.document); } catch (e) {}
  function livre() {
    if (document.hidden) return false;
    if (Date.now() - mexeu < 8000) return false;
    try {
      if (window.top !== window) {
        var cx = window.top.document.getElementById("cx");
        if (cx && !cx.classList.contains("hide")) return false;                       /* portão do PIN aberto */
        var fe = window.frameElement;
        if (fe && (fe.style.visibility === "hidden" || fe.style.display === "none")) return false;
        var sub = window.top.__bbSub;                                                     /* outra página aberta por cima (ex.: Publicar produto) */
        if (sub && sub !== fe) return false;
      }
    } catch (e) {}
    return true;
  }
  async function esperarLivre() { while (!livre()) await pausa(1500); }

  /* 18/12/2026 — o analisador trabalha num "trabalhador" à parte (Web Worker), fora do ecrã: o telemóvel não prende nunca.
     Só nos navegadores antigos sem isso é que volta ao modo antigo (com as pausas acima). */
  var trab = null, espera = {};
  var TRAB = (function () { try { return !!(window.Worker && window.OffscreenCanvas && window.createImageBitmap); } catch (e) { return false; } })();
  function trabalhador() {
    if (!trab) {
      trab = new Worker("forma-trabalhador.js?v=1");
      trab.onmessage = function (ev) { var r = ev.data || {}, f = espera[r.id]; if (f) { delete espera[r.id]; f(r); } };
      trab.onerror = function () { Object.keys(espera).forEach(function (k) { espera[k]({ erro: "trabalhador" }); delete espera[k]; }); trab = null; TRAB = false; };
    }
    return trab;
  }
  function analisarFora(id, fotos) { return new Promise(function (ok) { espera[id] = ok; trabalhador().postMessage({ id: id, fotos: fotos }); }); }
  function semPortao() { try { if (window.top !== window) { var cx = window.top.document.getElementById("cx"); if (cx && !cx.classList.contains("hide")) return false; } } catch (e) {} return !document.hidden; }
  function fotosDe(prod) {
    var lista = [], juntar = function (u) { if (typeof u === "string" && u.indexOf("http") === 0 && lista.indexOf(u) < 0) lista.push(u); };
    juntar(prod.image_url);
    var imgs = prod.images;
    if (typeof imgs === "string") { try { imgs = JSON.parse(imgs); } catch (e) { imgs = [imgs]; } }
    if (Array.isArray(imgs)) imgs.forEach(function (it) { juntar(typeof it === "string" ? it : (it && (it.url || it.foto || it.image || it.src))); });
    return lista.slice(0, 3);
  }

  var ocupado = false;
  async function preparar() {
    if (ocupado || !sessao()) return; ocupado = true;
    try {
      for (var volta = 0; volta < 10; volta++) {
        var lista = await rpc("forma_pendentes", { p_limite: 20 });
        if (!Array.isArray(lista)) return;
        var fh = falhados();
        lista = lista.filter(function (p) { return p && p.id && !fh[p.id]; });
        if (!lista.length) return;
        if (TRAB) {
          var feitosT = 0;
          for (var t = 0; t < lista.length; t++) {
            while (!semPortao() || Date.now() - mexeu < 60000) await pausa(2000);   /* só com o telemóvel parado há 1 minuto */
            var pt = lista[t], rt = await analisarFora(String(pt.id), fotosDe(pt));
            if (rt.erro === "parado") { t--; continue; }          /* tocou no ecrã: volta a esperar e repete este produto */
            if (rt.erro === "trabalhador") break;                /* sem trabalhador: segue no modo antigo abaixo */
            if (rt.erro) return;
            if (!rt.formas || !rt.formas.length) { marcarFalhou(pt.id); continue; }
            var okT = await rpc("forma_guardar_auto", { p_id: String(pt.id), p_forma: rt.formas });
            if (okT === true) feitosT++; else marcarFalhou(pt.id);
          }
          if (TRAB) { if (lista.length < 20 || !feitosT) return; continue; }
        }
        await esperarLivre();
        if (!window.tf) await script("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js");
        if (!window.mobilenet) await script("https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js");
        if (!window.FormaBB) await script("forma-comum.js?v=1");
        var F = window.FormaBB;
        await F.carregarModelo();
        var feitos = 0;
        for (var i = 0; i < lista.length; i++) {
          await esperarLivre();                                  /* só trabalha com a página aberta à frente e o telemóvel livre */
          var p = lista[i], formas = [], fotos = F.fotosDe(p);
          for (var j = 0; j < fotos.length; j++) {
            await esperarLivre();
            try { formas.push(F.codificar(await F.vetor(await F.carregarImg(fotos[j])))); } catch (e) {}
          }
          if (!formas.length) { marcarFalhou(p.id); continue; }
          var ok = await rpc("forma_guardar_auto", { p_id: String(p.id), p_forma: formas });
          if (ok === true) feitos++; else marcarFalhou(p.id);
          await pausa(300);                                     /* não prende o telemóvel */
        }
        if (lista.length < 20 || !feitos) return;
      }
    } catch (e) { /* sem internet ou o analisador não abriu: tenta outra vez na próxima entrada */ }
    finally { ocupado = false; }
  }
  /* começa depois de a página abrir; volta a ver de 5 em 5 minutos (produtos novos) */
  setTimeout(preparar, 6000);
  setInterval(function () { if (!document.hidden) preparar(); }, 300000);
})();
