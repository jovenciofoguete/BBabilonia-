/* produto-pagina.js — BBabilônia (06/12/2026)
   Página do produto como nas grandes plataformas:
   - sem "Verificação BBabilônia" e sem "Detalhes do produto";
   - descrição do produto (letra maior e carregada) e número de vendas deste produto por baixo do preço;
   - sem a tabela "Quantidade / Preço por peça" (o preço por quantidade continua a contar no carrinho);
   - avaliações dos clientes (avaliacoes-produto.js, como antes);
   - cartão da loja: nome, bandeira e província, avaliação da loja e "Ver loja";
   - na barra de baixo o botão 🏪 Loja (todos os produtos da loja);
   - por baixo, produtos recomendados da mesma loja e de outras lojas, misturados: primeiro os parecidos com este
     (mesma categoria), depois outros; não vêm seguidos da mesma loja quando há outras.
   Carregado pelo produto-bbabilonia.html dentro da página do produto (produto-loja.html). */
(function () {
  if (window.__bbPP) return; window.__bbPP = 1;
  var d = document;
  var SB = "https://dsfoqoeawvjafypycldz.supabase.co", K = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0";
  var H = { apikey: K, Authorization: "Bearer " + K };

  var css = d.createElement("style");
  css.textContent =
    "#detalhes,#bb-conf,#bb-pqt{display:none!important}" +
    ".barra>div:first-child{display:none!important}" +
    "#pp-vend{margin-top:4px;color:var(--cinza);font-size:.9rem}" +
    "#pp-desc{margin:10px 16px 0;font-size:1.1rem;font-weight:700;line-height:1.45;white-space:pre-line;color:var(--texto)}" +
    "#pp-desc.fechada{max-height:4.4em;overflow:hidden}" +
    "#pp-mais{margin:4px 16px 0;border:0;background:none;color:var(--azul);font-weight:700;padding:4px 0;font-size:.9rem}" +
    "#pp-loja{display:flex;align-items:center;gap:12px}" +
    "#pp-loja .av{width:52px;height:52px;border-radius:50%;flex:none;background:var(--azul);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1.3rem;overflow:hidden}" +
    "#pp-loja .av img{width:100%;height:100%;object-fit:cover}" +
    "#pp-loja .i{flex:1;min-width:0}#pp-loja .i b{display:block;font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#pp-loja .i small{display:block;color:var(--cinza);font-size:.82rem;margin-top:2px}#pp-loja .i .ok{color:#0f9d58;font-weight:700}" +
    "#pp-loja a{flex:none;padding:9px 14px;border-radius:20px;border:1px solid var(--azul);color:var(--azul);font-weight:800;font-size:.9rem;text-decoration:none}" +
    "#pp-rec h3{margin:18px 16px 10px;font-size:1.05rem;text-align:center}" +
    "#pp-rec .g{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 10px 10px}" +
    "#pp-rec a{display:block;background:var(--card);border:1px solid var(--linha);border-radius:12px;overflow:hidden;color:inherit;text-decoration:none}" +
    "#pp-rec img,#pp-rec .sf{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:var(--linha)}" +
    "#pp-rec span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;padding:6px 8px 0;font-size:.85rem;line-height:1.3}" +
    "#pp-rec b{display:block;padding:4px 8px 8px;color:var(--ouro);font-size:1rem}" +
    "#pp-bloja{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:58px;padding:8px 10px;border-radius:10px;border:1px solid var(--linha);background:var(--card);color:var(--texto);font-weight:800;font-size:.8rem;text-decoration:none}" +
    "#pp-bloja i{font-style:normal;font-size:20px;line-height:1}";
  d.head.appendChild(css);

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function arr(x) { if (typeof x === "string") { try { x = JSON.parse(x); } catch (e) { x = []; } } return Array.isArray(x) ? x : []; }
  function foto(p) { if (p.image_url) return p.image_url; var a = arr(p.images)[0]; return typeof a === "string" ? a : (a && (a.url || a.foto || a.src)) || ""; }
  function num(v) { return Number(v || 0).toLocaleString("pt-PT", { maximumFractionDigits: 2 }); }
  function bandeira(c) { c = String(c || "").toUpperCase(); return /^[A-Z]{2}$/.test(c) ? String.fromCodePoint(127397 + c.charCodeAt(0), 127397 + c.charCodeAt(1)) : ""; }
  function get(q) { return fetch(SB + "/rest/v1/" + q, { headers: H }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }); }
  function rpc(n, b) { return fetch(SB + "/rest/v1/rpc/" + n, { method: "POST", headers: { apikey: K, Authorization: "Bearer " + K, "Content-Type": "application/json" }, body: JSON.stringify(b || {}) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }

  var n = 0;
  var t = setInterval(function () {
    if (++n > 100) { clearInterval(t); return; }
    if (typeof P === "undefined" || !P || !P.id || !d.getElementById("add")) return;
    clearInterval(t);
    iniciar();
  }, 200);

  /* (11/12/2026) preço: sem desconto numa seta amarela fina; com desconto o preço antigo riscado bem preto, o novo em vermelho
     e a barra vermelha do desconto. Por baixo: ❤️ Gosto e ↗ Partilhar (link com foto, nome e preço) */
  function nomePais(c) { try { return new Intl.DisplayNames(["pt"], { type: "region" }).of(c) || c; } catch (e) { return c; } }
  function fotosTodas(p) {
    var l = [], im = p.images;
    if (p.image_url) l.push(p.image_url);
    if (typeof im === "string") { try { im = JSON.parse(im); } catch (e) { im = [im]; } }
    (Array.isArray(im) ? im : []).forEach(function (a) { var u = typeof a === "string" ? a : (a && (a.url || a.foto || a.src)) || ""; if (u && l.indexOf(u) < 0) l.push(u); });
    return l;
  }
  function estrelasLoja(x) {
    var n = Number(x.loja_n) || 0, v = Number(x.loja_est) || 0;
    if (!n) return '<div class="pp-st">☆☆☆☆☆<span>Loja ainda sem avaliações</span></div>';
    var r = Math.round(v), s = ""; for (var i = 1; i <= 5; i++) s += i <= r ? "★" : "☆";
    return '<div class="pp-st">' + s + "<span>" + String(v.toFixed(1)).replace(".", ",") + " (" + n + (n === 1 ? " avaliação" : " avaliações") + ")</span></div>";
  }
  function precoDesconto(pr) {
    if (!pr || d.getElementById("pp-acc")) return;
    var cs = d.createElement("style");
    cs.textContent = ".pp-seta{display:inline-block!important;background:#facc15;color:#111!important;font-weight:900!important;font-size:15px!important;line-height:1.3;padding:3px 18px 3px 8px;border-radius:5px 0 0 5px;clip-path:polygon(0 0,calc(100% - 11px) 0,100% 50%,calc(100% - 11px) 100%,0 100%)}" +
      ".pp-old{display:block;color:#111;font-size:16px;font-weight:700;text-decoration:line-through;text-decoration-thickness:2px;text-decoration-color:#111;margin-top:4px}" +
      ".pp-novo{color:#dc2626!important}.pp-tag{display:inline-block;margin-top:5px;background:#dc2626;color:#fff;border-radius:6px;padding:3px 9px;font:900 12px system-ui,sans-serif;letter-spacing:.3px}" +
      ".pp-tag i{font-style:normal;background:#fff;color:#dc2626;border-radius:4px;padding:0 5px;margin-left:5px}" +
      "#pp-acc{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #f1f5f9;border-bottom:1px solid #f1f5f9;margin:8px 0;padding:8px 64px 8px 0}#pp-acc button svg{display:block}" +
      "#pp-fotos{display:flex;flex-direction:column;gap:6px;margin:12px 0}#pp-fotos img{display:block;width:100%;height:auto;background:#f1f5f9}" +
      ".pp-st{color:#f59e0b;letter-spacing:1px;font-size:14px;margin:1px 0}.pp-st span{color:#6b7280;letter-spacing:0;font-size:12.5px;margin-left:4px}" +
      "#pp-rec b.rc-seta{display:inline-block;background:#facc15;color:#111!important;font-weight:900;font-size:11.5px;padding:2px 14px 2px 6px;margin:4px 8px 8px;clip-path:polygon(0 0,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,0 100%)}" +
      "#pp-rec em.rc-old{display:block;font-style:normal;color:#111;font-weight:700;font-size:12.5px;text-decoration:line-through;text-decoration-thickness:2px;padding:4px 8px 0}" +
      "#pp-rec b.rc-novo{color:#dc2626!important;padding:0 8px}#pp-rec i.rc-tag{display:block;font-style:normal;margin:2px 8px 8px;background:#dc2626;color:#fff;border-radius:6px;padding:2px 6px;font:900 10.5px system-ui,sans-serif;text-align:center}" +
      "#pp-acc button{border:0;background:none;font:700 14.5px system-ui,sans-serif;color:#374151;padding:4px 2px}#pp-acc button.on{color:#dc2626}";
    d.head.appendChild(cs);
    var hj = new Date(); hj = new Date(hj.getTime() - hj.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    var depois = pr;
    if (Number(P.desc_pct) > 0 && P.desc_preco_antes && (!P.desc_ate || String(P.desc_ate) >= hj)) {
      var o = d.createElement("span"); o.className = "pp-old"; o.textContent = num(P.desc_preco_antes) + " " + (P.currency || "MZN");
      pr.insertAdjacentElement("beforebegin", o); pr.classList.add("pp-novo");
      var t = d.createElement("div"); t.innerHTML = '<span class="pp-tag">' + esc(P.desc_nome || "DESCONTO") + "<i>−" + num(P.desc_pct) + "%</i></span>";
      pr.insertAdjacentElement("afterend", t); depois = t;
    } else pr.classList.add("pp-seta");
    var acc = d.createElement("div"); acc.id = "pp-acc";
    acc.innerHTML = '<button type="button" id="pp-gosto">🤍 0</button><button type="button" aria-label="Partilhar" title="Partilhar" id="pp-part"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M14 4.5v4.1C7.6 9.3 4.2 13.2 3 19.5c2.4-3.4 5.8-5 11-5v4.2l7-7.1-7-7.1z"/></svg></button>';
    depois.insertAdjacentElement("afterend", acc);
    var tk = null; try { var s = JSON.parse(localStorage.getItem("sb-dsfoqoeawvjafypycldz-auth-token") || "null"); if (s && s.currentSession) s = s.currentSession; tk = s && s.access_token; } catch (e) {}
    function pinta(eu, n) { var b = d.getElementById("pp-gosto"); b.classList.toggle("on", !!eu); b.textContent = (eu ? "❤️" : "🤍") + " " + (Number(n) || 0); }
    fetch(SB + "/rest/v1/rpc/bb_cartoes_info", { method: "POST", headers: { apikey: K, Authorization: "Bearer " + (tk || K), "Content-Type": "application/json" }, body: JSON.stringify({ p_ids: [String(P.id)] }) })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (l) { var x = (l || [])[0]; if (x) pinta(x.eu, x.gostos); }).catch(function () {});
    d.getElementById("pp-gosto").onclick = function () {
      var b = this; if (!tk) { window.top.location.href = "entrar.html"; return; }
      if (b.__oc) return; b.__oc = 1;
      fetch(SB + "/rest/v1/rpc/bb_gosto", { method: "POST", headers: { apikey: K, Authorization: "Bearer " + tk, "Content-Type": "application/json" }, body: JSON.stringify({ p_produto: String(P.id) }) })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) pinta(j.gosto, j.total); }).catch(function () {}).then(function () { b.__oc = 0; });
    };
    d.getElementById("pp-part").onclick = function () {
      var url = "https://bbabilonia.com/p/" + P.id, nm = P.name || P.nome_ || "Produto";
      var txt = nm + " · " + num(P.price) + " " + (P.currency || "MZN") + (Number(P.desc_pct) > 0 && P.desc_preco_antes ? " (" + (P.desc_nome || "desconto") + " −" + num(P.desc_pct) + "%)" : "") + " na BBabilônia";
      if (navigator.share) { navigator.share({ title: nm, text: txt, url: url }).catch(function () {}); return; }
      try { navigator.clipboard.writeText(txt + "\n" + url); alertar("🔗 Link copiado. Cole no WhatsApp ou noutra aplicação."); } catch (e) { alertar(url); }
    };
  }
  function alertar(t) { var e = d.getElementById("pp-toast"); if (!e) { e = d.createElement("div"); e.id = "pp-toast"; e.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#111;color:#fff;border-radius:12px;padding:10px 14px;font:600 14px system-ui,sans-serif;z-index:99999;max-width:90%;text-align:center"; d.body.appendChild(e); } e.textContent = t; e.style.display = ""; setTimeout(function () { e.style.display = "none"; }, 2600); }

  function iniciar() {
    var dono = P.supplier_id || P.vendedor_id || P.fornecedor_id || "";
    var info = d.querySelector(".info");

    /* número de vendas deste produto (por baixo do preço) */
    var vend = d.createElement("div"); vend.id = "pp-vend"; vend.style.display = "none";
    var pr = d.getElementById("preco"); if (pr) pr.insertAdjacentElement("afterend", vend);
    precoDesconto(pr);
    rpc("bb_vendas_produto", { p_id: String(P.id) }).then(function (v) {
      if (v == null || isNaN(Number(v))) return;
      v = Number(v); vend.textContent = "🛍️ " + num(v) + (v === 1 ? " vendido" : " vendidos"); vend.style.display = "";
    });

    /* descrição do produto */
    var txt = String(P.description || P.descricao || "").trim();
    if (txt && info && !d.getElementById("pp-desc")) {
      var ds = d.createElement("div"); ds.id = "pp-desc"; ds.textContent = txt;
      info.insertAdjacentElement("afterend", ds);
      if (txt.length > 180 || txt.split("\n").length > 3) {
        ds.className = "fechada";
        var mb = d.createElement("button"); mb.id = "pp-mais"; mb.type = "button"; mb.textContent = "Ver mais ▾";
        mb.onclick = function () { var f = ds.classList.toggle("fechada"); mb.textContent = f ? "Ver mais ▾" : "Ver menos ▴"; };
        ds.insertAdjacentElement("afterend", mb);
      }
    }

    /* botão 🏪 Loja na barra de baixo */
    var add = d.getElementById("add");
    if (dono && add && !d.getElementById("pp-bloja")) {
      var bl = d.createElement("a"); bl.id = "pp-bloja"; bl.target = "_top";
      bl.href = "loja.html?f=" + encodeURIComponent(dono);
      bl.innerHTML = "<i>🏪</i>Loja";
      add.parentNode.insertBefore(bl, add.parentNode.firstElementChild ? add.parentNode.firstElementChild.nextSibling : add);
    }

    /* cartão da loja: nome, bandeira e província, avaliação, Ver loja */
    /* (11/12/2026) fotos do produto, uma por baixo da outra */
    var fts = fotosTodas(P);
    if (fts.length && !d.getElementById("pp-fotos")) {
      var fb = d.createElement("div"); fb.id = "pp-fotos";
      fb.innerHTML = fts.slice(0, 10).map(function (u) { return '<img loading="lazy" alt="" src="' + esc(u) + '">'; }).join("");
      d.body.appendChild(fb);
    }
    var cx = d.createElement("div"); cx.className = "bloco"; cx.id = "pp-lojab"; cx.style.display = "none";
    d.body.appendChild(cx);
    var rec = d.createElement("div"); rec.id = "pp-rec"; d.body.appendChild(rec);
    if (dono) {
      Promise.all([
        get("lojas_publicas?select=*&dono_id=eq." + encodeURIComponent(dono) + "&limit=1"),
        rpc("paises_fornecedores", {}),
        get("products?select=id&supplier_id=eq." + encodeURIComponent(dono) + "&limit=1000"),
        rpc("bb_cartoes_info", { p_ids: [String(P.id)] })
      ]).then(function (r) {
        var ci = (Array.isArray(r[3]) ? r[3] : [])[0] || {};
        var l = (r[0] || [])[0] || {}, loc = null;
        (Array.isArray(r[1]) ? r[1] : []).forEach(function (x) { if (String(x.supplier_id || x.dono || x.dono_id) === String(dono)) loc = x; });
        loc = loc || {};
        var nome = l.nome || "Loja", np = (r[2] || []).length;
        var tot = Number(loc.avaliacoes) || 0, boas = Number(loc.positivas) || 0;
        var pc = String(loc.pais || l.pais || "").toUpperCase(), lugar = pc ? (bandeira(pc) + " " + nomePais(pc)).trim() : "";   /* (11/12/2026) só o país, sem a província */
        var fot = l.foto_url || l.foto || "";
        cx.innerHTML = '<div id="pp-loja"><div class="av">' + (fot ? '<img alt="" src="' + esc(fot) + '">' : esc(nome.trim().charAt(0).toUpperCase() || "B")) + "</div>" +
          '<div class="i"><b>' + esc(nome) + "</b>" + estrelasLoja(ci) +
          (lugar ? "<small>" + esc(lugar) + (np ? " · " + np + (np === 1 ? " produto" : " produtos") : "") + "</small>" : (np ? "<small>" + np + " produtos</small>" : "")) +
          "</div>" +
          '<a target="_top" href="loja.html?f=' + encodeURIComponent(dono) + '">Ver loja ›</a></div>';
        cx.style.display = "";
      });
    }

    /* (11/12/2026) produtos recomendados: só iguais ou semelhantes ao que o cliente abriu (mesma categoria e nomes parecidos) */
    var campos = "id,name,price,currency,image_url,images,category_id,supplier_id,desc_pct,desc_nome,desc_preco_antes,desc_ate";
    function palavras(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; }); }
    var pal = palavras(P.name).slice(0, 4), pedidos = [];
    pedidos.push(P.category_id ? get("products?select=" + campos + "&category_id=eq." + encodeURIComponent(P.category_id) + "&id=neq." + encodeURIComponent(P.id) + "&limit=60") : Promise.resolve([]));
    pedidos.push(pal.length ? get("products?select=" + campos + "&id=neq." + encodeURIComponent(P.id) + "&or=(" + pal.map(function (w) { return "name.ilike.*" + encodeURIComponent(w) + "*"; }).join(",") + ")&limit=60") : Promise.resolve([]));
    Promise.all(pedidos).then(function (r) {
      var vistos = {}, lista = [];
      (r[0] || []).concat(r[1] || []).forEach(function (p) {
        if (!p || vistos[p.id] || String(p.id) === String(P.id)) return; vistos[p.id] = 1;
        var pw = palavras(p.name), com = pal.filter(function (w) { return pw.indexOf(w) > -1; }).length;
        var mesmaCat = P.category_id && String(p.category_id) === String(P.category_id);
        if (!com && !mesmaCat) return;
        lista.push({ p: p, n: com * 2 + (mesmaCat ? 1 : 0) });
      });
      lista.sort(function (a, b) { return b.n - a.n; });
      lista = lista.slice(0, 20).map(function (x) { return x.p; });
      if (!lista.length) return;
      var hj2 = new Date(); hj2 = new Date(hj2.getTime() - hj2.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      rec.innerHTML = "<h3>Produtos recomendados</h3><div class='g'>" + lista.map(function (p) {
        var f = foto(p), m = esc(p.currency || "MZN"), dsc = Number(p.desc_pct) > 0 && p.desc_preco_antes && (!p.desc_ate || String(p.desc_ate) >= hj2);
        return '<a target="_top" href="produto-bbabilonia.html?id=' + encodeURIComponent(p.id) + '">' + (f ? '<img loading="lazy" alt="" src="' + esc(f) + '">' : '<div class="sf"></div>') +
          "<span>" + esc(p.name || "Produto") + "</span>" +
          (dsc ? '<em class="rc-old">' + num(p.desc_preco_antes) + " " + m + '</em><b class="rc-novo">' + num(p.price) + " " + m + '</b><i class="rc-tag">' + esc(p.desc_nome || "DESCONTO") + " −" + num(p.desc_pct) + "%</i>"
               : '<b class="rc-seta">' + num(p.price) + " " + m + "</b>") + "</a>";
      }).join("") + "</div>";
    });
  }
})();
