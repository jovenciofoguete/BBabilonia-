/* carrinho-escolher.js — (06/12/2026) o cliente toca "Adicionar ao carrinho" na página do produto
   e escolhe os tamanhos e as quantidades aqui no carrinho (por cor / versão).
   Os produtos por escolher ficam em localStorage "carrinho-escolher"; ao tocar "Pôr no carrinho"
   passam a linhas normais do carrinho ("carrinho"), como antes. */
(function () {
  var SB = "https://dsfoqoeawvjafypycldz.supabase.co";
  var KEY = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0";
  var ORDEM = ["XS","S","M","L","XL","2XL","3XL","4XL","5XL","6XL","7XL","8XL"];
  var CH = "carrinho-escolher";
  var box = document.getElementById("escolher");
  if (!box) return;
  var PROD = {};

  var css = document.createElement("style");
  css.textContent =
    "#escolher .pe{background:#fff;border-radius:10px;padding:10px;margin-bottom:10px;border:2px solid #e67e22}" +
    "#escolher .pe-t{display:flex;gap:10px;align-items:center;margin-bottom:6px}" +
    "#escolher .pe-t img,#escolher .pe-t .sf{width:56px;height:56px;border-radius:8px;object-fit:cover;background:#eee;flex:none}" +
    "#escolher .pe-t b{font-size:15px;display:block}#escolher .pe-t small{color:#e67e22;font-weight:bold;font-size:13px}" +
    "#escolher .pe-x{margin-left:auto;border:1px solid #e6b0aa;background:#fff;color:#c0392b;border-radius:6px;padding:6px 10px;font-size:13px}" +
    "#escolher .pc{display:flex;gap:10px;padding:8px 0;border-top:1px solid #eee}" +
    "#escolher .pc>img,#escolher .pc>.sf{width:72px;height:90px;border-radius:8px;object-fit:cover;background:#eee;flex:none}" +
    "#escolher .pc .d{flex:1;min-width:0}#escolher .pc .nc{font-weight:bold;margin-bottom:6px}" +
    "#escolher .pr{color:#e67e22;font-weight:bold;font-size:14px}" +
    "#escolher .tm{display:flex;align-items:center;gap:6px;margin-bottom:6px}" +
    "#escolher .tm b{width:40px;font-size:14px}#escolher .tm small{flex:1;color:#888;font-size:12px}" +
    "#escolher .tm button{width:34px;height:34px;border:1px solid #ccc;background:#fff;border-radius:6px;font-size:18px}" +
    "#escolher .tm input{width:50px;padding:6px;border:1px solid #ccc;border-radius:6px;text-align:center;font-size:15px}" +
    "#escolher .pe-ok{width:100%;margin-top:8px;padding:13px;border:0;border-radius:10px;background:#e67e22;color:#fff;font-size:15px;font-weight:bold}" +
    "#escolher .pe-ok:disabled{background:#bbb}#escolher .pe-m{font-size:13px;color:#555;margin-top:6px;text-align:center}";
  document.head.appendChild(css);

  function ler() { try { var r = JSON.parse(localStorage.getItem(CH) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
  function gravarP(l) { localStorage.setItem(CH, JSON.stringify(l)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function parse(x) { if (typeof x === "string") { var t = x.trim(); if (t[0] === "[" || t[0] === "{") { try { return JSON.parse(t); } catch (e) {} } } return x; }
  function urlDe(x) { if (!x) return ""; if (typeof x === "string") return x; return x.url || x.src || x.image_url || x.foto || ""; }
  function norm(s) { return String(s == null ? "" : s).toLowerCase().replace(/[\s.·]+$/g, "").trim(); }
  function achaUrl(o) {
    if (!o) return "";
    if (typeof o === "string") return /^https?:\/\/\S+/i.test(o) ? o : "";
    if (typeof o === "object") { var ks = Object.keys(o); for (var i = 0; i < ks.length; i++) { var v = o[ks[i]]; if (typeof v === "string" && /^https?:\/\/\S+/i.test(v) && /(\.(jpe?g|png|webp|gif|avif)|\/storage\/|image|foto)/i.test(v)) return v; } }
    return "";
  }
  function procura(x, cor, prof) {
    x = parse(x);
    if (!x || typeof x !== "object" || prof > 5) return "";
    var i, k, u, r;
    if (Array.isArray(x)) { for (i = 0; i < x.length; i++) { r = procura(x[i], cor, prof + 1); if (r) return r; } return ""; }
    var ks = Object.keys(x);
    for (i = 0; i < ks.length; i++) { k = ks[i]; if (typeof x[k] === "string" && /^(cor|color|colour|name|nome|label)$/i.test(k) && norm(x[k]) === norm(cor)) { u = achaUrl(x); if (u) return u; } }
    for (i = 0; i < ks.length; i++) { if (norm(ks[i]) === norm(cor)) { u = achaUrl(parse(x[ks[i]])); if (u) return u; } }
    for (i = 0; i < ks.length; i++) { if (ks[i] === "variants") continue; r = procura(x[ks[i]], cor, prof + 1); if (r) return r; }
    return "";
  }
  function versoes(P) { var v = parse(P && P.versoes); return Array.isArray(v) ? v : []; }
  function versaoDe(P, cor) { var k = norm(cor); return versoes(P).filter(function (v) { return norm(v.nome) === k; })[0] || null; }
  function obj(x) { x = parse(x); return (x && typeof x === "object" && !Array.isArray(x)) ? x : {}; }

  /* mesmos grupos de cor/tamanho que a página do produto mostrava */
  function grupos(P) {
    var vs = parse(P.variants), bruto = Array.isArray(vs) ? vs : [];
    vs = bruto.map(function (v) {
      var st = v.stock != null ? v.stock : (v.quantity != null ? v.quantity : v.qtd);
      return { cor: String(v.cor || v.color || v.colour || "Única"), tam: String(v.tamanho != null ? v.tamanho : (v.size != null ? v.size : "")),
        stock: (st == null ? 9999 : Number(st) || 0), foto: urlDe(v.foto || v.image || v.imagem || v.image_url || v.img) || achaUrl(v) };
    }).filter(function (v) { return v.stock > 0; });
    if (!bruto.length) {
      var s0 = P.stock != null ? P.stock : (P.quantity != null ? P.quantity : P.qtd);
      s0 = (s0 == null || isNaN(Number(s0))) ? 9999 : Number(s0);
      if (s0 > 0) vs = [{ cor: "", tam: "", stock: s0, foto: "" }];
    }
    var mapa = {};
    vs.forEach(function (v) { var g = mapa[v.cor] || (mapa[v.cor] = { cor: v.cor, foto: "", tams: [] }); if (!g.foto && v.foto) g.foto = v.foto; g.tams.push(v); });
    var imgs = parse(P.images); imgs = Array.isArray(imgs) ? imgs : [];
    var chaves = Object.keys(mapa), distintas = {};
    chaves.forEach(function (k) { if (mapa[k].foto) distintas[mapa[k].foto] = 1; });
    if (chaves.length > 1 && Object.keys(distintas).length < 2) chaves.forEach(function (k) { mapa[k].foto = ""; });
    return chaves.map(function (k) {
      var g = mapa[k];
      if (!g.foto && k) g.foto = procura(P, k, 0);
      if (!g.foto && !k) g.foto = urlDe(imgs[0]) || P.image_url || "";
      if (g.foto && chaves.length > 1 && g.foto === (P.image_url || "") && Object.keys(distintas).length < 2) g.foto = "";
      if (k) { var vz = versaoDe(P, k); if (vz && vz.foto) g.foto = vz.foto; }
      g.tams.sort(function (a, b) {
        var ia = ORDEM.indexOf(a.tam.toUpperCase()), ib = ORDEM.indexOf(b.tam.toUpperCase());
        if (ia > -1 && ib > -1) return ia - ib;
        var na = parseFloat(a.tam), nb = parseFloat(b.tam);
        if (!isNaN(na) && !isNaN(nb)) return na - nb;
        return a.tam < b.tam ? -1 : 1;
      });
      return g;
    });
  }
  function precoDe(P, g) { var v = g && versaoDe(P, g.cor); var base = Number(P.price != null ? P.price : P.preco) || 0; return v && Number(v.preco) > 0 ? Number(v.preco) : base; }
  function num(n) { return Number(n).toLocaleString("pt-PT"); }

  function desenharTudo() {
    var l = ler();
    box.innerHTML = "";
    var vz = document.querySelector("#lista .vazio");
    if (vz) vz.style.display = l.length ? "none" : "";
    l.forEach(function (it, k) {
      var P = PROD[String(it.id)];
      var d = document.createElement("div"); d.className = "pe";
      var foto = (P && P.image_url) || it.foto;
      d.innerHTML = '<div class="pe-t">' + (foto ? '<img src="' + esc(foto) + '" alt="">' : '<div class="sf"></div>') +
        '<div><b>' + esc((P && (P.name || P.nome)) || it.nome || "Produto") + '</b><small>Escolha os tamanhos e as quantidades</small>' +
        (it.extra ? '<div style="font-size:12px;color:#555">' + esc(it.extra) + '</div>' : '') + '</div>' +
        '<button type="button" class="pe-x">Remover</button></div>';
      d.querySelector(".pe-x").onclick = function () { var a = ler(); a.splice(k, 1); gravarP(a); desenharTudo(); };
      box.appendChild(d);
      if (!P) { var c = document.createElement("div"); c.className = "pe-m"; c.textContent = P === null ? "Produto indisponível." : "A carregar…"; d.appendChild(c); return; }
      var gs = grupos(P), moeda = P.currency || "MZN";
      if (!gs.length) { var s = document.createElement("div"); s.className = "pe-m"; s.textContent = "Sem stock disponível."; d.appendChild(s); return; }
      gs.forEach(function (g, gi) {
        var pc = document.createElement("div"); pc.className = "pc";
        var h = (g.foto ? '<img src="' + esc(g.foto) + '" alt="">' : '<div class="sf"></div>') + '<div class="d"><div class="nc"></div>';
        g.tams.forEach(function (t, ti) {
          h += '<div class="tm"><b>' + esc(t.tam || "Qtd") + '</b><small>' + (t.stock >= 9999 ? "" : t.stock + " disp.") + '</small>' +
            '<button type="button" data-a="-1" data-g="' + gi + '" data-t="' + ti + '">−</button>' +
            '<input type="number" inputmode="numeric" min="0" max="' + t.stock + '" value="0" data-g="' + gi + '" data-t="' + ti + '">' +
            '<button type="button" data-a="1" data-g="' + gi + '" data-t="' + ti + '">+</button></div>';
        });
        pc.innerHTML = h + "</div>";
        var nc = pc.querySelector(".nc"), vv = versaoDe(P, g.cor);
        if (vv) {
          var sp = obj(vv.specs), ks = Object.keys(sp);
          nc.textContent = ks.length ? ks.map(function (x) { return sp[x]; }).join(" · ") : vv.nome;
          var pr = document.createElement("div"); pr.className = "pr"; pr.textContent = num(precoDe(P, g)) + " " + moeda; nc.appendChild(pr);
        } else nc.textContent = g.cor || "Quantidade";
        d.appendChild(pc);
      });
      var ok = document.createElement("button"); ok.type = "button"; ok.className = "pe-ok"; ok.textContent = "Pôr no carrinho"; ok.disabled = true;
      var m = document.createElement("div"); m.className = "pe-m"; m.textContent = "Escolha as quantidades";
      d.appendChild(ok); d.appendChild(m);
      function escolhidos() {
        var r = [];
        d.querySelectorAll("input[data-g]").forEach(function (inp) {
          var g = gs[inp.dataset.g], t = g.tams[inp.dataset.t];
          var q = Math.min(Number(inp.max), Math.max(0, Math.floor(Number(inp.value) || 0)));
          if (q > 0) r.push({ g: g, t: t, q: q });
        });
        return r;
      }
      function tot() {
        var e = escolhidos(), n = 0, v = 0;
        e.forEach(function (x) { n += x.q; });
        var ja = 0; try { (itens || []).forEach(function (i) { if (String(i.id) === String(P.id)) ja += Number(i.qtd) || 0; }); } catch (x) {}
        var pq = window.BBPrecosQtd && BBPrecosQtd.faixas(P).length && !versoes(P).length;   /* preço por quantidade */
        e.forEach(function (x) { v += x.q * (pq ? BBPrecosQtd.precoPara(P, n + ja) : precoDe(P, x.g)); });
        ok.disabled = !n;
        m.textContent = n ? n + " peça(s) · " + num(v) + " " + moeda : "Escolha as quantidades";
      }
      d.addEventListener("input", tot);
      d.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-a]"); if (!b) return;
        var inp = d.querySelector('input[data-g="' + b.dataset.g + '"][data-t="' + b.dataset.t + '"]');
        inp.value = Math.min(Number(inp.max), Math.max(0, (Number(inp.value) || 0) + Number(b.dataset.a)));
        tot();
      });
      ok.onclick = function () {
        var e = escolhidos(); if (!e.length) return;
        var c = window.itens || [];
        try { c = itens; } catch (x) {}
        e.forEach(function (x) {
          var ex = c.filter(function (i) { return String(i.id) === String(P.id) && i.cor === x.g.cor && String(i.tamanho) === String(x.t.tam) && (i.extra || "") === (it.extra || ""); })[0];
          if (ex) ex.qtd = (Number(ex.qtd) || 0) + x.q;
          else c.push({ id: P.id, nome: P.name || P.nome || it.nome || "Produto", cor: x.g.cor, tamanho: x.t.tam, qtd: x.q, preco: precoDe(P, x.g), moeda: moeda,
            foto: x.g.foto || P.image_url || "", extra: it.extra || "", opcoes: it.opcoes || {}, medidas: it.medidas || null });
        });
        localStorage.setItem("carrinho", JSON.stringify(c));
        var a = ler(); a.splice(k, 1); gravarP(a);
        if (typeof window.iniciar === "function") window.iniciar(); else location.reload();
        desenharTudo();
      };
    });
  }

  function carregar() {
    var ids = ler().map(function (i) { return String(i.id); }).filter(function (i) { return i && !(i in PROD); });
    desenharTudo();
    if (!ids.length) return;
    fetch(SB + "/rest/v1/products?select=*&id=in.(" + ids.join(",") + ")", { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (a) { (a || []).forEach(function (p) { PROD[String(p.id)] = p; }); ids.forEach(function (i) { if (!(i in PROD)) PROD[i] = null; }); desenharTudo(); })
      .catch(function () { var m = box.querySelectorAll(".pe-m"); m.forEach(function (x) { if (/A carregar/.test(x.textContent)) x.textContent = "Sem ligação à internet. Ligue-se e abra o carrinho outra vez."; }); });
  }
  /* o carrinho redesenha a lista: volta a esconder o "carrinho vazio" quando há produtos por escolher */
  var d0 = window.desenhar;
  if (typeof d0 === "function") window.desenhar = function () { var r = d0.apply(this, arguments); var vz = document.querySelector("#lista .vazio"); if (vz && ler().length) vz.style.display = "none"; return r; };
  carregar();
})();
