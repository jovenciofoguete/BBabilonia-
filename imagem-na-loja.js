/* imagem-na-loja.js — B-Babilônia: pesquisa por imagem igual ao Alibaba.
   Parte 1: botão da câmara, ecrã "A pesquisar…" e preparação.
   Usa também imagem-analise.js (parte 2) e imagem-cartoes.js (parte 3).
   Versão rápida (01/11/2026), os resultados são os mesmos:
   - usa os produtos que a página inicial já descarregou (antes descarregava tudo outra vez);
   - o modelo de imagens (~14 MB) fica guardado no telemóvel: só se descarrega uma vez;
   - as formas dos produtos novos calculadas no telemóvel ficam guardadas (não se repetem);
   - a lista de lojas já não atrasa a pesquisa;
   - a preparação começa depois de a página inicial abrir, para não a atrasar.
   01/11/2026 (2): foto com vários produtos -> cada produto aparece separado na fila de cima
   (até 9, da esquerda para a direita), como nas outras plataformas; a fila ocupa a largura toda. */
(function () {
  if (window.__bbImgLoja) return; window.__bbImgLoja = true;

  var LIBS = [
    "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js",
    "https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js",
    "forma-comum.js", "imagem-analise.js?v=3", "imagem-cartoes.js"
  ];
  var PRONTO = { "forma-comum.js": "FormaBB", "imagem-analise.js?v=3": "BBImgAnalise", "imagem-cartoes.js": "BBImgCartoes" };
  var F = null, A = null, C = null, indice = [], semForma = [], lojas = [], preparar = null, aCompletar = null;
  var vez = 0, urlAnt = null, aberto = false, ocupado = false, ultimo = null;
  var MOD_IDB = "indexeddb://bb-mobilenet-v2-100", modeloRapido = null, aCarregarMod = null, G = null;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- ecrã "A pesquisar…" (foto em ecrã inteiro escuro) ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#bbiLoad{position:fixed;top:0;right:0;bottom:0;left:0;z-index:100002;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:inherit}" +
    "#bbiLoad .ft{position:relative;width:100%;max-height:60vh;display:flex;justify-content:center;overflow:hidden}" +
    "#bbiLoad .ft img{max-width:100%;max-height:60vh;object-fit:contain;filter:brightness(.6)}" +
    "#bbiLoad .gi{width:40px;height:40px;border:3px solid #fff;border-right-color:transparent;border-radius:50%;margin:28px 0 16px;animation:bbiG .8s linear infinite}" +
    "@keyframes bbiG{to{transform:rotate(360deg)}}" +
    "#bbiLoad p{margin:0 20px;font-size:16px;text-align:center;line-height:1.4}" +
    "#bbiLoad button{margin-top:34px;width:46px;height:46px;border-radius:50%;border:1.5px solid #fff;background:none;color:#fff;font-size:20px;cursor:pointer}" +
    /* fila dos produtos da foto: linha própria, largura toda, miniaturas maiores */
    "#bbiFolha .tp{flex-wrap:wrap;row-gap:8px}" +
    "#bbiObjs{order:-1;flex:1 1 100%!important;max-width:100%!important;gap:10px!important;padding:0 2px 9px!important}" +
    "#bbiObjs .ob{width:64px!important;height:64px!important}" +
    "#bbiObjs canvas{width:64px!important;height:64px!important;border-radius:8px!important;object-fit:contain}" +
    "#bbiObjs .on canvas{border-color:#e4393c!important}" +
    "#bbiObjs .on:after{border-top-color:#e4393c!important}";
  document.head.appendChild(css);
  var load = document.createElement("div"); load.id = "bbiLoad";
  load.innerHTML = '<div class="ft"><img alt=""></div><div class="gi"></div><p id="bbiMsg"></p><button type="button" aria-label="Cancelar">✕</button>';
  document.body.appendChild(load);
  load.querySelector("button").onclick = function () { fechar(); };

  /* ---------- câmara / galeria ---------- */
  var fich = document.createElement("input");
  fich.type = "file"; fich.accept = "image/*"; fich.hidden = true;
  document.body.appendChild(fich);
  fich.addEventListener("change", procurar);
  document.addEventListener("click", function (e) {
    if (!(e.target.closest && e.target.closest("#bb-camara"))) return;
    e.preventDefault(); e.stopPropagation();
    prepararTudo().catch(function () {});
    fich.click();
  }, true);

  /* botão "voltar" do telemóvel fecha a pesquisa */
  window.addEventListener("popstate", function () { if (aberto) fechar(true); });
  function fechar(doVoltar) {
    vez++;
    load.style.display = "none";
    if (C) C.fechar();
    var estava = aberto; aberto = false;
    if (estava && !doVoltar) { try { history.back(); } catch (e) {} }
  }

  /* ---------- preparar (em segundo plano, logo que a página abre) ---------- */
  function js(src) {
    return new Promise(function (ok, falha) {
      if (PRONTO[src] && window[PRONTO[src]]) return ok();
      var s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = function () { falha(new Error("Sem internet")); };
      document.head.appendChild(s);
    });
  }
  function prepararTudo() {
    if (!preparar) {
      preparar = (async function () {
        await Promise.all([js(LIBS[0]).then(function () { return js(LIBS[1]); }), js(LIBS[2]), js(LIBS[3]), js(LIBS[4])]);
        F = window.FormaBB; A = window.BBImgAnalise; C = window.BBImgCartoes;
        G = Object.assign({}, F, { carregarModelo: carregarModeloRapido, vetor: vetorRapido });
        lerLojas().then(function () { if (aberto && ultimo) refazer(); });   // não espera pelas lojas
        await Promise.all([carregarModeloRapido(), lerProdutos().then(lerFormasGuardadas)]);
      })();
      preparar.catch(function () { preparar = null; });
    }
    return preparar;
  }
  function cab() { return { apikey: F.SUPA_KEY, Authorization: "Bearer " + F.SUPA_KEY }; }

  /* ---------- modelo guardado no telemóvel (IndexedDB) ---------- */
  function carregarModeloRapido() {
    if (modeloRapido) return Promise.resolve(modeloRapido);
    if (!aCarregarMod) {
      aCarregarMod = (async function () {
        var m = null, daRede = false;
        try { m = await mobilenet.load({ version: 2, alpha: 1.0, modelUrl: MOD_IDB, inputRange: [0, 1] }); }
        catch (e) { m = null; }
        /* (11/12/2026) modelo servido pelo próprio site (funciona em todos os telemóveis); se falhar, o do Google */
        if (!m) { try { m = await mobilenet.load({ version: 2, alpha: 1.0, modelUrl: "/modelo-imagem/model.json", inputRange: [0, 1] }); daRede = true; } catch (e) { m = null; } }
        if (!m) { m = await mobilenet.load({ version: 2, alpha: 1.0 }); daRede = true; }
        await aquecer(m, 2);                       // o 1.º resultado usa 2 imagens (foto + espelho)
        modeloRapido = m;
        if (daRede) setTimeout(function () { try { m.model.save(MOD_IDB).catch(function () {}); } catch (e) {} }, 1500);
        setTimeout(function () { if (!ocupado) aquecer(m, 16).catch(function () {}); }, 800);   // objetos da foto
        return m;
      })();
      aCarregarMod.catch(function () { aCarregarMod = null; });
    }
    return aCarregarMod;
  }
  async function aquecer(m, n) {
    var z = tf.zeros([n, F.LADO, F.LADO, 3], "int32"), t = m.infer(z, true);
    await t.data(); t.dispose(); z.dispose();
  }
  async function vetorRapido(im) {   // igual ao FormaBB.vetor, mas com o modelo guardado
    var m = await carregarModeloRapido(), L = F.LADO;
    var cv = F.prepararForma(im);
    var esp = document.createElement("canvas"); esp.width = esp.height = L;
    var e = esp.getContext("2d"); e.translate(L, 0); e.scale(-1, 1); e.drawImage(cv, 0, 0);
    var t1 = m.infer(cv, true), t2 = m.infer(esp, true);
    var a = await t1.data(), b = await t2.data();
    t1.dispose(); t2.dispose();
    var v = new Float32Array(a.length), s = 0, i;
    for (i = 0; i < a.length; i++) { v[i] = (a[i] + b[i]) / 2; s += v[i] * v[i]; }
    s = Math.sqrt(s) || 1; for (i = 0; i < v.length; i++) v[i] /= s;
    return v;
  }

  /* ---------- formas dos produtos novos, guardadas no telemóvel ---------- */
  var formasGuardadas = {};
  function bd() {
    return new Promise(function (ok, falha) {
      try {
        var r = indexedDB.open("bb-pesquisa-imagem", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("formas"); };
        r.onsuccess = function () { ok(r.result); };
        r.onerror = function () { falha(r.error); };
      } catch (e) { falha(e); }
    });
  }
  async function lerFormasGuardadas() {
    try {
      var db = await bd();
      formasGuardadas = await new Promise(function (ok) {
        var q = db.transaction("formas").objectStore("formas").get("todas");
        q.onsuccess = function () { ok(q.result || {}); };
        q.onerror = function () { ok({}); };
      });
    } catch (e) { formasGuardadas = {}; }
    var resto = [];   // produtos sem forma que o telemóvel já calculou noutra visita
    semForma.forEach(function (p) {
      var foto = F.fotosDe(p)[0], g = formasGuardadas[p.id + "|" + foto];
      if (g) { try { indice.push({ p: p, foto: foto, v: F.descodificar(g) }); return; } catch (e) {} }
      resto.push(p);
    });
    semForma = resto;
  }
  async function guardarForma(p, foto, v) {
    try {
      formasGuardadas[p.id + "|" + foto] = F.codificar(v);
      var db = await bd(), tr = db.transaction("formas", "readwrite");
      tr.objectStore("formas").put(formasGuardadas, "todas");
    } catch (e) {}
  }

  /* ---------- produtos: os que a página inicial já tem ---------- */
  function daPagina() { try { return (typeof produtos !== "undefined" && Array.isArray(produtos)) ? produtos : null; } catch (e) { return null; } }
  async function esperarPagina() {
    for (var t = 0; t < 100; t++) {          // até 20 s, enquanto a página inicial carrega os produtos
      var p = daPagina();
      if (p && p.length) return p;
      if (!p || document.querySelector("#grelha .estado")) return null;   // a página não os tem / deu erro
      if (t > 5 && !document.querySelector("#grelha .skel")) return null;   // a página acabou e não tem produtos
      await new Promise(function (r) { setTimeout(r, 200); });
    }
    return null;
  }
  async function lerProdutos() {
    var lista = await esperarPagina();
    if (!lista) lista = await descarregarProdutos();
    montarIndice(lista);
  }
  async function descarregarProdutos() {
    var lista = [];
    for (var ini = 0; ini < 20000; ini += 1000) {
      var r = await fetch(F.SUPA_URL + "/rest/v1/products?select=*&offset=" + ini + "&limit=1000", { headers: cab() });
      if (!r.ok) throw new Error("Não foi possível ler os produtos (" + r.status + ")");
      var parte = await r.json(); lista = lista.concat(parte);
      if (parte.length < 1000) break;
    }
    return lista;
  }
  function montarIndice(lista) {
    indice = []; semForma = [];
    lista.forEach(function (p) {
      var f = p.forma;
      if (typeof f === "string") { try { f = JSON.parse(f); } catch (e) { f = null; } }
      var fotos = F.fotosDe(p);
      if (!fotos.length) return;
      if (!Array.isArray(f) || !f.length) { semForma.push(p); return; }
      f.forEach(function (t, i) { try { indice.push({ p: p, foto: fotos[i] || fotos[0], v: F.descodificar(t) }); } catch (e) {} });
    });
  }
  async function lerLojas() {   // para "anos · país" e a aba Fornecedores; se não der, a pesquisa funciona na mesma
    try { var r = await fetch(F.SUPA_URL + "/rest/v1/lojas?select=*&limit=5000", { headers: cab() }); lojas = r.ok ? await r.json() : []; }
    catch (e) { lojas = []; }
    if (!Array.isArray(lojas)) lojas = [];
  }
  async function completar() {   // produtos novos sem forma guardada
    var falta = semForma.splice(0, 40);
    for (var i = 0; i < falta.length; i++) {
      while (ocupado) await new Promise(function (r) { setTimeout(r, 300); });   // a pesquisa do cliente vem primeiro
      var p = falta[i], foto = F.fotosDe(p)[0];
      try { var im = await F.carregarImg(foto), v = await vetorRapido(im); indice.push({ p: p, foto: foto, v: v }); guardarForma(p, foto, v); } catch (e) {}
    }
  }
  /* (10/12/2026) a pesquisa por imagem só se prepara quando o cliente toca na câmara (já fazia isso ao tocar):
     antes descarregava o modelo de imagens e lia as fotos dos produtos sempre que alguém abria a página inicial,
     o que deixava a página lenta no telemóvel. Os resultados da pesquisa são os mesmos. */

  /* ---------- comparar ---------- */
  function poucas(z) {   // foto inteira e até 10 objetos (cada produto da foto)
    return [z[0]].concat(z.filter(function (a) { return a.objeto; }).slice(0, 10));
  }
  function comparar(q) {   // todos com alguma semelhança, do mais parecido para o menos
    var melhor = new Map();
    indice.forEach(function (it) {
      var s = 0, v = it.v;
      for (var i = 0; i < v.length; i++) s += q[i] * v[i];
      var ant = melhor.get(it.p.id);
      if (!ant || s > ant.nota) melhor.set(it.p.id, { p: it.p, foto: it.foto, nota: s });
    });
    var ord = Array.from(melhor.values()).sort(function (a, b) { return b.nota - a.nota; });
    var topo = ord.length ? ord[0].nota : 0;
    // mesmo TIPO de produto primeiro: as categorias dos mais parecidos sobem (camiseta -> outras camisetas)
    var cs = cats(), pai = {}, peso = {}, pesoPai = {};
    cs.forEach(function (c) { pai[c.id] = c.parent_id; });
    ord.slice(0, 6).forEach(function (x, i) {
      var c = x.p.category_id; if (c == null || x.nota < topo - 0.15) return;   // só os realmente parecidos decidem o tipo
      var w = i === 0 ? 10 : 6 - i;   // o mais parecido de todos é o que mais decide o tipo
      peso[c] = (peso[c] || 0) + w;
      if (pai[c] != null) pesoPai[pai[c]] = (pesoPai[pai[c]] || 0) + w;
    });
    var maxP = 0, maxPai = 0, k;
    for (k in peso) if (peso[k] > maxP) maxP = peso[k];
    for (k in pesoPai) if (pesoPai[k] > maxPai) maxPai = pesoPai[k];
    ord.forEach(function (x) {
      var c = x.p.category_id, b = 0;
      if (c != null && peso[c]) b = 0.10 * peso[c] / maxP;
      if (c != null && pai[c] != null && pesoPai[pai[c]]) b = Math.max(b, 0.05 * pesoPai[pai[c]] / maxPai);
      x.ordem = x.nota + b;
    });
    ord.sort(function (a, b) { return b.ordem - a.ordem; });
    var res = ord.filter(function (x) { return x.nota >= 0.3; });
    if (res.length < 20) res = ord.slice(0, 40);   // nunca fica vazio: mostra sempre os mais parecidos que existem
    return { topo: topo, res: res.slice(0, 80) };
  }
  function preco(p) {
    try { if (typeof precoConv === "function") return precoConv(p); } catch (e) {}
    return Number(p.price || 0).toLocaleString("pt-PT") + " " + (p.currency || "MZN");
  }
  function cats() { try { return (typeof categorias !== "undefined" && Array.isArray(categorias)) ? categorias : []; } catch (e) { return []; } }
  function inter(a, b) {
    return Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  }
  function dados(base, lista, vs) {
    var todas = lista.map(function (z, i) { return Object.assign({ z: z }, comparar(vs[i])); });
    var inteira = todas[0];
    var comRes = todas.filter(function (a) { return a.res.length; }).sort(function (a, b) { return b.topo - a.topo; });
    // cada produto da foto separado; uma caixa que junta 2 ou mais produtos não entra
    var obj = comRes.filter(function (a) { return a.z.objeto; }), achados = [];
    // ordem do imagem-analise.js: primeiro os produtos separados por cor (os maiores primeiro), depois as outras caixas
    var porTam = todas.filter(function (a) { return a.z.objeto && a.res.length; });   // cada cor aparece, mesmo sem produto igual na loja
    for (var i = 0; i < porTam.length && achados.length < 9; i++) {
      var a = porTam[i];
      if (!a.z.cor && obj.filter(function (b) { return A.dentro(b.z, a.z); }).length >= 2) continue;   // caixa que junta vários produtos
      if (achados.some(function (b) {   // repetido? (dois produtos encostados podem partilhar um bocado da caixa)
        if (a.z.cor && b.z.cor) return inter(a.z, b.z) / (a.z.w * a.z.h + b.z.w * b.z.h - inter(a.z, b.z)) > 0.5;
        return A.sobrepoe(a.z, b.z);
      })) continue;
      // uma tira que atravessa vários produtos (cabeças dos manequins, cabide, prateleira) não é um produto
      if (achados.filter(function (b) { return inter(a.z, b.z) > a.z.w * a.z.h * 0.12 && a.z.w > b.z.w * 1.4; }).length >= 2) continue;
      achados.push(a);
    }
    achados.sort(function (a, b) { return (a.z.x + a.z.w / 2) - (b.z.x + b.z.w / 2); });   // da esquerda para a direita
    var primeira = { z: inteira.z, res: inteira.res.length ? inteira.res : (comRes[0] ? comRes[0].res : []), topo: inteira.topo };
    var sel = 0;   // começa na foto inteira (como nas outras plataformas); toca num produto da fila para ver só esse
    return { escolhas: [primeira].concat(achados), sel: sel, base: base, recorte: A.recorte, preco: preco,
      categorias: cats(), lojas: lojas, fechar: function () { fechar(); }, outraFoto: function () { fich.click(); } };
  }

  function refazer() {   // quando chegam as lojas ou formas novas, atualiza a janela aberta
    if (!ultimo || ultimo.minha !== vez || !aberto) return;
    A.usar(G, indice);
    C.atualizar(dados(ultimo.base, ultimo.lista, ultimo.vs));
  }

  /* ---------- procurar ---------- */
  async function procurar() {
    var f = fich.files && fich.files[0];
    fich.value = "";
    if (!f) return;
    var minha = ++vez;
    if (urlAnt) URL.revokeObjectURL(urlAnt);
    var url = urlAnt = URL.createObjectURL(f);
    if (C) C.fechar();
    load.querySelector("img").src = url;
    load.querySelector(".gi").style.visibility = "";
    $("bbiMsg").textContent = indice.length ? "A pesquisar entre todos os produtos…" : "A preparar a pesquisa (só demora na primeira vez)…";
    load.style.display = "flex";
    if (!aberto) { aberto = true; try { history.pushState({ bbImg: 1 }, ""); } catch (e) {} }
    try {
      await prepararTudo();
      if (minha !== vez) return;
      $("bbiMsg").textContent = "A pesquisar entre todos os produtos…";
      var im = await F.carregarImg(url);
      var e = Math.min(1, 720 / Math.max(im.width, im.height));
      var base = document.createElement("canvas");
      base.width = Math.max(1, Math.round(im.width * e)); base.height = Math.max(1, Math.round(im.height * e));
      base.getContext("2d").drawImage(im, 0, 0, base.width, base.height);
      ocupado = true;
      A.usar(G, indice);
      // resultado da foto inteira primeiro; só depois se separam os produtos da foto (não atrasa nada)
      var lista = [{ x: 0, y: 0, w: base.width, h: base.height, inteira: true }], vs = await A.vetores(base, lista);
      if (minha !== vez) { ocupado = false; return; }
      ultimo = { minha: minha, base: base, lista: lista, vs: vs };
      C.abrir(dados(base, lista, vs));
      load.style.display = "none";
      await new Promise(function (r) { setTimeout(r, 60); });   // deixa o ecrã mostrar os resultados
      if (minha !== vez) { ocupado = false; return; }
      lista = lista.concat(poucas(A.zonas(base)).slice(1));
      if (lista.length > 1) {                               // depois os objetos da foto
        vs = vs.concat(await A.vetores(base, lista.slice(1)));
        if (minha !== vez) { ocupado = false; return; }
        ultimo = { minha: minha, base: base, lista: lista, vs: vs };
        C.atualizar(dados(base, lista, vs));
      } else lista = lista.slice(0, 1);
      ocupado = false;
      if (semForma.length && !aCompletar) aCompletar = completar().then(function () { aCompletar = null; });
      if (aCompletar) aCompletar.then(function () { if (minha === vez && aberto) C.atualizar(dados(base, lista, vs)); });
    } catch (err) {
      ocupado = false;
      if (minha !== vez) return;
      $("bbiMsg").textContent = "Não foi possível pesquisar: " + err.message;
      load.querySelector(".gi").style.visibility = "hidden";
    }
  }
})();
                            
