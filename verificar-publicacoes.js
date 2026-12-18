/* verificar-publicacoes.js — BBabilônia (05/12/2026; 10/12/2026: sem 2.ª leitura nem recusa por contacto nas fotos dos produtos, tempo máximo por foto;
   17/12/2026: Marketplace e Serviços — recusa só o outro lado e roupa/sapatos/bolsas, também pela foto)
   Depois de publicar, as fotos dos produtos e dos anúncios de serviços/aluguer ficam "em verificação"
   (escondidas da plataforma). Este ficheiro verifica-as no aparelho de quem publicou, com o mesmo filtro do chat
   (imagem-filtro.js: código QR, contactos, links, redes sociais e marca de água; o vídeo em 5 imagens).
   - Sem nada: a publicação fica visível sozinha.
   - Com algo: continua escondida e aparece o motivo para trocar a foto.
   - Se fechar a página a meio, retoma da próxima vez que abrir o painel.
   (06/12/2026) Serviços e aluguer com pacote (Serviços, Aluguer, Venda): fotos e panfletos com contactos são aceites,
   mas o texto da foto tem de falar do pacote pago; se não fala dele ou fala de outro pacote, é recusada.
   Carregado pelo perfil-loja-painel.js (painel do vendedor) e pelo servicos-registar.html. */
(function () {
  if (window.__bbVerifPub) return; window.__bbVerifPub = 1;
  /* (10/12/2026) dentro do Publicar não verifica (deixava a página lenta enquanto o fornecedor publica): verifica no painel */
  if (/fornecedor-novo|registar-produto/.test(location.pathname)) return;
  var d = document, SB = "https://dsfoqoeawvjafypycldz.supabase.co", K = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0", CH = "sb-dsfoqoeawvjafypycldz-auth-token";
  function sessao() { try { var s = JSON.parse(localStorage.getItem(CH) || "null"); if (s && s.currentSession) s = s.currentSession; return s && s.access_token ? s : null; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function rpc(nome, corpo) {
    var s = sessao(); if (!s) return Promise.resolve(null);
    return fetch(SB + "/rest/v1/rpc/" + nome, { method: "POST", headers: { apikey: K, Authorization: "Bearer " + s.access_token, "Content-Type": "application/json" }, body: JSON.stringify(corpo || {}) })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function script(src, pronto) {
    return new Promise(function (ok) {
      if (pronto()) return ok();
      var s = d.createElement("script"); s.src = src; s.onload = function () { ok(); }; s.onerror = function () { ok(); }; d.head.appendChild(s);
    });
  }
  function libs() {
    return script("filtro-contactos.js?v=1", function () { return !!window.FiltroContactos; })
      .then(function () { return script("imagem-filtro.js?v=2", function () { return !!window.FiltroImagem; }); })
      .then(function () { return script("desfocar-contactos.js?v=1", function () { return !!window.BBDesfocar; }); });
  }

  /* sem aviso no fundo do ecrã: o estado aparece só na linha de cada publicação */
  function L(t, f, e, d) { try { var g = window.__bbMedirLog; if (!g && window.top !== window) g = window.top.__bbMedirLog; if (g) g(t, f, e, d); } catch (x) {} }   /* (18/12/2026) só regista passos para se ver onde a verificação pára */
  /* (18/12/2026) lembra as fotos que já passaram: se a página recarregar a meio, a verificação continua onde ficou em vez de recomeçar */
  function feitas() { try { var l = JSON.parse(localStorage.getItem("bb-vp-fotos") || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function jaFeita(u) { return feitas().indexOf(u) > -1; }
  function feita(u) { try { var l = feitas(); if (l.indexOf(u) < 0) { l.push(u); localStorage.setItem("bb-vp-fotos", JSON.stringify(l.slice(-400))); } } catch (e) {} }
  function aviso() { var a = d.getElementById("bbvp"); if (a) a.remove(); }

  /* ---------- verificar uma foto ou um vídeo pelo endereço ---------- */
  function paraFicheiro(blob, nome) {
    return new Promise(function (ok) {
      var tipoOk = /^image\/(jpeg|png|webp)$/.test(blob.type);
      if (tipoOk && blob.size <= 5 * 1024 * 1024) return ok(new File([blob], nome, { type: blob.type }));
      var url = URL.createObjectURL(blob), im = new Image();
      im.onload = function () {
        var m = Math.max(im.naturalWidth, im.naturalHeight) || 1, e = Math.min(1, 1800 / m), c = d.createElement("canvas");
        c.width = Math.max(1, Math.round(im.naturalWidth * e)); c.height = Math.max(1, Math.round(im.naturalHeight * e));
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(function (b) { ok(b ? new File([b], nome + ".jpg", { type: "image/jpeg" }) : null); }, "image/jpeg", 0.9);
      };
      im.onerror = function () { URL.revokeObjectURL(url); ok(null); };
      im.src = url;
    });
  }
  /* (06/12/2026) a foto com contacto, QR, link ou nome da loja não é recusada: desfoca só essas letras,
     guarda a foto nova no mesmo sítio das fotos e o produto passa a usar a foto desfocada */
  async function enviarFoto(urlVelha, file) {
    var s = sessao(); if (!s || !s.user) return null;
    var m = /\/storage\/v1\/object\/public\/([^/]+)\//.exec(urlVelha); var balde = m ? m[1] : "produtos";
    var caminho = s.user.id + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "-desfocada.jpg";
    try {
      var r = await fetch(SB + "/storage/v1/object/" + balde + "/" + caminho, { method: "POST", headers: { apikey: K, Authorization: "Bearer " + s.access_token, "Content-Type": "image/jpeg", "x-upsert": "false" }, body: file });
      if (!r.ok) { L("verif:upload", balde, "HTTP " + r.status, 0); return null; }
    } catch (e) { L("verif:upload", balde, "rede " + String(e && e.message || e).slice(0, 40), 0); return null; }
    return SB + "/storage/v1/object/public/" + balde + "/" + caminho;
  }
  async function verificarFoto(url) {
    var P0 = Date.now(), P1, P2, P3 = 0, P4 = 0;   /* (18/12/2026) só mede o tempo de cada passo no registo escondido */
    var r; try { r = await fetch(url, { cache: "no-store" }); } catch (e) { return { erro: 1 }; }
    if (!r.ok) return { ok: true };                 /* foto já não existe: não há nada para mostrar */
    var bl = await r.blob(); P1 = Date.now();
    var f = await paraFicheiro(bl, "foto");
    if (!f) return { ok: false, motivo: "Formato de foto não suportado. Use JPG, PNG ou WEBP." };
    var nova = null; P2 = Date.now();
    if (window.BBDesfocar) {
      var dz = await window.BBDesfocar.ficheiro(f); P3 = Date.now();
      if (dz && dz.mudou) {
        nova = await enviarFoto(url, dz.file); P4 = Date.now();
        if (!nova) return { erro: 1 };            /* sem internet: tenta mais tarde */
        f = dz.file;
      }
    }
    try { L("verif:passos", "foto", "baixar " + (P1 - P0) + " · abrir " + (P2 - P1) + " · procurar contactos " + (P3 ? P3 - P2 : 0) + " · enviar " + (P4 ? P4 - P3 : 0) + " · " + Math.round((bl.size || 0) / 1024) + "KB", Date.now() - P0); } catch (e) {}
    /* (10/12/2026) a foto do produto não é recusada: o que tiver contacto/QR/nome da loja já foi desfocado acima
       (antes lia a foto outra vez e recusava com "contém contactos" — lento e com falsos) */
    var v = { ok: true };
    if (nova) v.nova = nova;
    return v;
  }
  /* ---------- (06/12/2026) panfletos dos pacotes: o texto tem de ser do pacote pago ---------- */
  var PKN = { servico: "Serviços", aluguer: "Aluguer", venda: "Venda" };
  var PKR = {
    venda: /\b(vendo|vende|vendem|vendemos|vender|venda|vendas|vendido|vendida|vende-se)\b/,
    aluguer: /\b(aluga|alugo|alugam|alugamos|alugar|aluguer|alugueres|aluguel|arrenda|arrendo|arrendamos|arrendar|arrendamento|aluga-se|renda|rent)\b/,
    servico: /\b(servico|servicos|presto|prestamos|prestacao|conserto|consertos|concerto|reparo|reparos|reparacao|reparacoes|reparamos|manutencao|instalacao|instalamos|lavagem|lavamos|mecanico|barbeiro|oficina)\b/
  };
  function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function palavrasDe(t) { return (norm(t).match(/[a-z]{4,}/g) || []); }
  function textoDoPacote(texto, it, oque) {
    var Q = oque === "descricao" ? "a descrição" : "o panfleto", R = oque === "descricao" ? "Descrição recusada: " : "Foto recusada: ",
        P = oque === "descricao" ? "Escreva só o que publica no pacote " : "Ponha uma foto do pacote ";
    var t = norm(texto), ps = palavrasDe(texto);
    if ((t.match(/[a-z]{3,}/g) || []).length < 4) return { ok: true };   /* foto sem texto (o produto, a casa…): aceite */
    var pk = it.pk, nm = PKN[pk];
    if (!it.fixo) {
      for (var o in PKR) if (o !== pk && PKR[o].test(t))
        return { ok: false, motivo: R + Q + " fala de " + PKN[o] + ", mas você pagou o pacote " + nm + ". " + P + nm + "." };
    }
    if (PKR[pk].test(t)) return { ok: true };
    var dic = {}; palavrasDe((it.palavras || "") + " " + (it.categoria || "") + " " + (it.grupo || "") + " " + (oque === "descricao" ? "" : (it.descricao || ""))).forEach(function (w) { dic[w] = 1; });
    for (var i = 0; i < ps.length; i++) if (dic[ps[i]]) return { ok: true };
    return { ok: false, motivo: R + Q + " não fala do pacote " + nm + " (" + (it.categoria || "") + "). " + P + nm + "." };
  }
  async function verificarFotoPacote(url, it) {
    var r; try { r = await fetch(url, { cache: "no-store" }); } catch (e) { return { erro: 1 }; }
    if (!r.ok) return { ok: true };
    var f = await paraFicheiro(await r.blob(), "foto");
    if (!f) return { ok: false, motivo: "Formato de foto não suportado. Use JPG, PNG ou WEBP." };
    if (!window.FiltroImagem.lerFicheiro) return { erro: 1 };
    var l = await window.FiltroImagem.lerFicheiro(f);
    if (!l.ok) return { erro: 1 };
    return textoDoPacote(l.texto, it, "panfleto");
  }
  window.__bbTextoDoPacote = textoDoPacote;

  /* ---------- (17/12/2026) Marketplace e Serviços: serviços ou vender produtos usados ----------
     Recusa só o que é do outro lado (ou roupa/sapatos/bolsas nas vendas); não exige que o texto fale do pacote.
     Nas vendas a foto também é vista pelo leitor de imagens (o mesmo da pesquisa por imagem). */
  var R_ROUPA = /\b(roupa|roupas|camisa|camisas|camiseta|camisetas|calca|calcas|vestido|vestidos|saia|saias|blusa|blusas|casaco|casacos|sapato|sapatos|tenis|sandalia|sandalias|chinelo|chinelos|calcado|calcados|capulana|capulanas|jaqueta|jaquetas|t-?shirt|t-?shirts|cueca|cuecas|lingerie|bone|bones|fato de treino|bolsa|bolsas|mochila|mochilas|bota|botas|sapatilha|sapatilhas)\b/;
  function semLavar(t) { return t.replace(/(maquina de )?lavar (a )?roupa|guarda-? ?roupa|engomar (a )?roupa|secar (a )?roupa|engomadoria de roupa/g, " "); }
  var NAO_V = "Não é aceite na área de vendas: ", NAO_S = "Não é aceite na área de serviços: ";
  function textoMarket(texto, pk, onde) {
    var t = norm(texto);
    if (pk === "venda") {
      if (R_ROUPA.test(semLavar(t))) return { ok: false, motivo: NAO_V + (onde ? onde + " fala de " : "") + "roupa, sapatos, botas, bolsas e mochilas não são aceites." };
      if (PKR.servico.test(t)) return { ok: false, motivo: NAO_V + (onde ? onde + " fala de um serviço" : "isto é um serviço") + '. Publique em "Publicar serviço".' };
    } else if (PKR.venda.test(t)) return { ok: false, motivo: NAO_S + (onde ? onde + " fala de venda" : "isto é uma venda") + '. Publique em "Vender produtos usados".' };
    if (PKR.aluguer.test(t)) return { ok: false, motivo: "Não é aceite: aluguer não faz parte do Marketplace e Serviços." };
    return { ok: true };
  }
  /* leitor de imagens (MobileNet), guardado no telemóvel depois da 1.ª vez */
  var MN = null, aCarregarMN = null;
  function leitor() {
    if (MN) return Promise.resolve(MN);
    if (aCarregarMN) return aCarregarMN;
    aCarregarMN = script("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js", function () { return !!window.tf; })
      .then(function () { return script("https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js", function () { return !!window.mobilenet; }); })
      .then(async function () {
        if (!window.mobilenet) return null;
        var m = null;
        try { m = await window.mobilenet.load({ version: 2, alpha: 1.0, modelUrl: "indexeddb://bb-mobilenet-v2-100", inputRange: [0, 1] }); } catch (e) { m = null; }
        if (!m) { try { m = await window.mobilenet.load({ version: 2, alpha: 1.0 }); } catch (e) { m = null; } }
        MN = m; return m;
      }).catch(function () { return null; });
    return aCarregarMN;
  }
  var CL_BOLSA = /\b(backpack|purse|mailbag|wallet|handbag)\b/i,
      CL_SAPATO = /\b(cowboy boot|running shoe|loafer|clog|sandal|sneaker|boot)\b/i,
      CL_ROUPA = /\b(jersey|t-shirt|tee shirt|sweatshirt|cardigan|jean|blue jean|denim|miniskirt|gown|kimono|trench coat|fur coat|suit|abaya|bikini|brassiere|swimming trunks|overskirt|hoopskirt|sarong|poncho|pajama|pyjama|lab coat|military uniform|vestment|cloak|apron|stole|maillot|sock|bow tie|windsor tie|bulletproof vest|diaper)\b/i;
  function tipoRoupa(nome) { return CL_BOLSA.test(nome) ? "uma bolsa ou mochila" : CL_SAPATO.test(nome) ? "sapatos ou botas" : CL_ROUPA.test(nome) ? "roupa" : ""; }
  function classificar(file) {
    return new Promise(function (ok) {
      leitor().then(function (m) {
        if (!m) return ok(null);
        var url = URL.createObjectURL(file), im = new Image();
        im.onload = function () { m.classify(im, 5).then(function (p) { URL.revokeObjectURL(url); ok(p || []); }).catch(function () { URL.revokeObjectURL(url); ok(null); }); };
        im.onerror = function () { URL.revokeObjectURL(url); ok(null); };
        im.src = url;
      });
    });
  }
  /* decide pela lista do leitor: uma classe de roupa com 35% ou mais, ou várias que somam 50% */
  function roupaNaFoto(pred) {
    var soma = 0, melhor = "";
    (pred || []).forEach(function (p) { var k = tipoRoupa(p.className || ""); if (!k) return; soma += p.probability; if (!melhor && p.probability >= 0.35) melhor = k; });
    if (!melhor && soma >= 0.5) (pred || []).some(function (p) { return (melhor = tipoRoupa(p.className || "")); });
    return melhor;
  }
  window.__bbRoupaNaFoto = roupaNaFoto; window.__bbTextoMarket = textoMarket;
  async function verificarFotoMarket(url, it, n) {
    var r; try { r = await fetch(url, { cache: "no-store" }); } catch (e) { return { erro: 1 }; }
    if (!r.ok) return { ok: true };
    var f = await paraFicheiro(await r.blob(), "foto");
    if (!f) return { ok: false, motivo: "Formato de foto não suportado. Use JPG, PNG ou WEBP." };
    if (it.pk === "venda") {
      var pred = await limite(classificar(f), 40000, null);
      var k = roupaNaFoto(pred);
      if (k) return { ok: false, motivo: NAO_V + "a foto " + n + " parece " + k + " (roupa, sapatos, botas, bolsas e mochilas não são aceites)." };
    }
    if (!window.FiltroImagem.lerFicheiro) return { erro: 1 };
    var l = await window.FiltroImagem.lerFicheiro(f);
    if (!l.ok) return { erro: 1 };
    return textoMarket(l.texto, it.pk, "a foto " + n);
  }

  /* troca as fotos antigas pelas desfocadas em todo o produto (fotos, cores, versões) */
  function trocarUrls(x, mapa) {
    if (typeof x === "string") return mapa[x] || x;
    if (Array.isArray(x)) return x.map(function (y) { return trocarUrls(y, mapa); });
    if (x && typeof x === "object") { var o = {}; Object.keys(x).forEach(function (k) { o[k] = trocarUrls(x[k], mapa); }); return o; }
    return x;
  }
  async function gravarFotos(it, mapa) {
    var s = sessao(); if (!s) return false;
    var tabela = it.tipo === "produto" ? "products" : "servicos_anuncios";
    var corpo = {};
    Object.keys(it.campos || {}).forEach(function (k) { corpo[k] = trocarUrls(it.campos[k], mapa); });
    if (it.tipo === "produto") {   // as fotos das versões (laptops, telemóveis) também
      try {
        var rv = await fetch(SB + "/rest/v1/products?select=versoes&id=eq." + encodeURIComponent(it.id), { headers: { apikey: K, Authorization: "Bearer " + s.access_token } });
        var jv = rv.ok ? await rv.json() : null;
        if (jv && jv[0] && Array.isArray(jv[0].versoes)) corpo.versoes = trocarUrls(jv[0].versoes, mapa);
      } catch (e) {}
    }
    try {
      var r = await fetch(SB + "/rest/v1/" + tabela + "?id=eq." + encodeURIComponent(it.id), { method: "PATCH", headers: { apikey: K, Authorization: "Bearer " + s.access_token, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(corpo) });
      return r.ok;
    } catch (e) { return false; }
  }
  function framesDoVideo(url) {
    return new Promise(function (ok) {
      var v = d.createElement("video"), out = [], pos = [0.05, 0.25, 0.5, 0.75, 0.95], k = 0;
      v.crossOrigin = "anonymous"; v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = url;
      var fim = function () { ok(out); }, tempo = setTimeout(fim, 30000);
      v.onerror = function () { clearTimeout(tempo); fim(); };
      v.onloadedmetadata = function () { if (!v.duration || !isFinite(v.duration)) { clearTimeout(tempo); return fim(); } v.currentTime = v.duration * pos[0]; };
      v.onseeked = function () {
        try {
          var c = d.createElement("canvas"), m = Math.max(v.videoWidth, v.videoHeight) || 1, e = Math.min(1, 1280 / m);
          c.width = Math.max(1, Math.round(v.videoWidth * e)); c.height = Math.max(1, Math.round(v.videoHeight * e));
          c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
          c.toBlob(function (b) {
            if (b) out.push(new File([b], "frame" + k + ".jpg", { type: "image/jpeg" }));
            k++; if (k < pos.length) v.currentTime = v.duration * pos[k]; else { clearTimeout(tempo); fim(); }
          }, "image/jpeg", 0.9);
        } catch (e) { clearTimeout(tempo); fim(); }
      };
    });
  }
  /* (10/12/2026) nada fica parado: cada passo tem um tempo máximo */
  function limite(p, ms, valor) { return Promise.race([p, new Promise(function (ok) { setTimeout(function () { ok(valor); }, ms); })]); }
  async function verificarVideo(url) {
    var fr = await framesDoVideo(url);
    for (var i = 0; i < fr.length; i++) { var v = await limite(window.FiltroImagem.verificar(fr[i]), 20000, { ok: true }); if (!v.ok) return /internet/i.test(v.motivo || "") ? { erro: 1 } : { ok: false, motivo: "Vídeo recusado: " + v.motivo }; }
    return { ok: true };
  }
  function fotosDoProduto(p) {
    var l = [];
    function add(u) { if (typeof u === "string" && /^https?:\/\//.test(u) && l.indexOf(u) < 0) l.push(u); }
    add(p.image_url);
    (Array.isArray(p.images) ? p.images : []).forEach(function (x) { add(typeof x === "string" ? x : x && (x.url || x.foto)); });
    (Array.isArray(p.colors) ? p.colors : []).forEach(function (c) { if (c) add(c.foto || c.imagem || c.image); });
    return l;
  }

  /* ---------- a recusa no seu lugar (painel do vendedor) ---------- */
  function marcarLinha(id, estado, motivo) {
    var a = d.querySelector('.ln a[href*="id=' + encodeURIComponent(id) + '"]'), ln = a && a.closest(".ln"); if (!ln) return;
    var b = ln.querySelector(".bdg"), t = ln.querySelector(".t");
    var velho = ln.querySelector(".bbvp-m"); if (velho) velho.remove();
    if (estado === "ok") { if (b) { b.className = "bdg b-ok"; b.textContent = "Publicado"; } return; }
    if (b) { b.className = "bdg"; b.style.cssText = "background:#fee2e2;color:#991b1b"; b.textContent = "❌ Recusado"; }
    if (t) { var m = d.createElement("span"); m.className = "bbvp-m"; m.style.cssText = "display:block;color:#b91c1c;font-weight:700"; m.textContent = "🔴 " + (motivo || "Foto recusada"); t.appendChild(m); }
  }
  function contarRecusados(n) {
    var c = d.querySelector('a.c[href="#produtos"]'); if (!c) return;
    if (c.querySelector(".nb:not(.bbvp-nb)")) return;   /* o painel já mostra o número */
    var i = c.querySelector(".bbvp-nb");
    if (!n) { if (i) i.remove(); return; }
    if (!i) { i = d.createElement("i"); i.className = "nb bbvp-nb"; c.appendChild(i); }
    i.textContent = n;
  }

  /* ---------- ciclo: verifica uma publicação de cada vez ---------- */
  var aCorrer = false;
  async function correr() {
    if (aCorrer || !sessao()) return;
    aCorrer = true;
    try {
      var r = await rpc("publicacoes_por_verificar");
      if (!r) return;
      var lista = (r.produtos || []).map(function (p) { return { tipo: "produto", id: p.id, nome: p.nome, fotos: fotosDoProduto(p), video: p.video_url, campos: { image_url: p.image_url, images: p.images, colors: p.colors } }; })
        .concat((r.servicos || []).map(function (a) { return { tipo: "servico", id: a.id, nome: a.nome, fotos: (a.fotos || []).filter(function (u) { return typeof u === "string"; }), video: null, campos: { fotos: a.fotos },
          pk: PKN[a.pacote] ? a.pacote : null, fixo: a.tipo === "fixo", market: a.pacote === "servico" || a.pacote === "venda", categoria: a.nome, grupo: a.grupo, descricao: a.descricao, palavras: a.palavras }; }));
      var rec = r.recusados || [];
      if (lista.length) { await libs(); if (window.BBDesfocar && window.BBDesfocar.preparar) await limite(window.BBDesfocar.preparar(), 15000, null); }
      var falhou = false, T0 = Date.now(); if (lista.length) L("verif:inicio", "", lista.length + " itens", 0);
      for (var i = 0; i < lista.length; i++) {
        var it = lista[i], id8 = String(it.id).slice(0, 8);
        aviso("<b>🔍 A verificar as fotos de " + (lista.length - i) + " publicação(ões)…</b><small>" + esc(it.nome || "") + " · Fica escondida na plataforma até acabar. Não feche a página.</small>");
        if (!window.FiltroImagem) { falhou = true; break; }
        var res = { ok: true }, mapa = {}, trocou = false;
        if (it.pk) res = it.market ? textoMarket(it.descricao, it.pk, "") : textoDoPacote(it.descricao, it, "descricao");   /* (06/12/2026) a descrição também tem de falar do pacote */
        var T1 = Date.now();
        for (var j = 0; j < it.fotos.length && res.ok; j++) {
          res = it.market ? await limite(verificarFotoMarket(it.fotos[j], it, j + 1), 70000, { ok: true }) : it.pk ? await limite(verificarFotoPacote(it.fotos[j], it), 30000, { ok: true }) : (jaFeita(it.fotos[j]) ? { ok: true, cache: 1 } : await limite(verificarFoto(it.fotos[j]), 45000, { ok: true }));
          if (!it.market && !it.pk && res.ok && !res.erro && !res.cache) feita(it.fotos[j]);
          L("verif:foto", id8, (j + 1) + "/" + it.fotos.length + " " + (res.erro ? "ERRO" : res.ok ? (res.nova ? "ok desfocada" : "ok") : "recusada"), Date.now() - T1);
          T1 = Date.now();
          if (res.nova) { mapa[it.fotos[j]] = res.nova; trocou = true; }
          if (!it.market && !res.ok && !res.erro && it.fotos.length > 1) res.motivo = (res.motivo || "") + " (foto " + (j + 1) + " de " + it.fotos.length + ")";
        }
        if (res.ok && it.video) res = await verificarVideo(it.video);
        if (res.erro) { L("verif:erro", id8, "foto ou video", 0); falhou = true; break; }      /* sem internet: tenta mais tarde, continua escondida */
        /* fotos desfocadas: o produto passa a usar as fotos novas antes de ficar visível */
        if (res.ok && trocou && !(await gravarFotos(it, mapa))) { L("verif:gravar", id8, "falhou", 0); falhou = true; break; }
        var rr = await rpc("publicacao_fotos_resultado", { p_tipo: it.tipo, p_id: it.id, p_ok: !!res.ok, p_motivo: res.ok ? null : res.motivo });
        L("verif:resultado", id8, rr ? "gravado" : "FALHOU", Date.now() - T0);
        if (!res.ok) rec.unshift({ tipo: it.tipo, id: it.id, nome: it.nome, motivo: res.motivo });
        marcarLinha(it.id, res.ok ? "ok" : "recusada", res.motivo);
      }
      /* (05/12/2026) a recusa aparece no seu lugar: na linha do produto (ponto vermelho e motivo) e no cartão 📦 Produtos */
      contarRecusados(rec.filter(function (x) { return x.tipo === "produto"; }).length);
      if (falhou) aviso("<b>⏳ Ainda há publicações em verificação</b><small>Verifique a internet. A verificação continua quando a ligação voltar.</small>");
      else if (lista.length) { aviso("<b>✅ Fotos verificadas</b><small>As publicações já estão visíveis na plataforma.</small>"); setTimeout(function () { aviso(""); }, 4000); }
      else aviso("");
      if (lista.length) try { d.dispatchEvent(new Event("bb-verif-fim")); } catch (e) {}
    } catch (e) { L("verif:excecao", "", String(e && e.message || e), 0); throw e;
    } finally { aCorrer = false; }
  }
  window.__bbVerifAgora = function () { setTimeout(correr, 300); };
  function arrancar() { correr(); }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", arrancar); else arrancar();
})();
