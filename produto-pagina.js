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

  function iniciar() {
    var dono = P.supplier_id || P.vendedor_id || P.fornecedor_id || "";
    var info = d.querySelector(".info");

    /* número de vendas deste produto (por baixo do preço) */
    var vend = d.createElement("div"); vend.id = "pp-vend"; vend.style.display = "none";
    var pr = d.getElementById("preco"); if (pr) pr.insertAdjacentElement("afterend", vend);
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
    var cx = d.createElement("div"); cx.className = "bloco"; cx.id = "pp-lojab"; cx.style.display = "none";
    d.body.appendChild(cx);
    var rec = d.createElement("div"); rec.id = "pp-rec"; d.body.appendChild(rec);
    if (dono) {
      Promise.all([
        get("lojas_publicas?select=*&dono_id=eq." + encodeURIComponent(dono) + "&limit=1"),
        rpc("paises_fornecedores", {}),
        get("products?select=id&supplier_id=eq." + encodeURIComponent(dono) + "&limit=1000")
      ]).then(function (r) {
        var l = (r[0] || [])[0] || {}, loc = null;
        (Array.isArray(r[1]) ? r[1] : []).forEach(function (x) { if (String(x.supplier_id || x.dono || x.dono_id) === String(dono)) loc = x; });
        loc = loc || {};
        var nome = l.nome || "Loja", np = (r[2] || []).length;
        var tot = Number(loc.avaliacoes) || 0, boas = Number(loc.positivas) || 0;
        var lugar = (bandeira(loc.pais || l.pais) + " " + String(loc.provincia || l.provincia || "")).trim();
        var fot = l.foto_url || l.foto || "";
        cx.innerHTML = '<div id="pp-loja"><div class="av">' + (fot ? '<img alt="" src="' + esc(fot) + '">' : esc(nome.trim().charAt(0).toUpperCase() || "B")) + "</div>" +
          '<div class="i"><b>' + esc(nome) + "</b>" +
          (lugar ? "<small>" + esc(lugar) + (np ? " · " + np + (np === 1 ? " produto" : " produtos") : "") + "</small>" : (np ? "<small>" + np + " produtos</small>" : "")) +
          "<small>" + (tot ? '<span class="ok">👍 ' + Math.round(boas * 100 / tot) + "% avaliações positivas</span> (" + tot + ")" : "👍 Loja ainda sem avaliações") + "</small></div>" +
          '<a target="_top" href="loja.html?f=' + encodeURIComponent(dono) + '">Ver loja ›</a></div>';
        cx.style.display = "";
      });
    }

    /* produtos recomendados (mesma loja e outras lojas, misturados): parecidos (mesma categoria) primeiro, depois outros */
    var campos = "id,name,price,currency,image_url,images,category_id,supplier_id";
    var pedidos = [];
    if (P.category_id) pedidos.push(get("products?select=" + campos + "&category_id=eq." + encodeURIComponent(P.category_id) + "&id=neq." + encodeURIComponent(P.id) + "&limit=20"));
    else pedidos.push(Promise.resolve([]));
    pedidos.push(dono ? get("products?select=" + campos + "&supplier_id=eq." + encodeURIComponent(dono) + "&id=neq." + encodeURIComponent(P.id) + "&limit=12") : Promise.resolve([]));
    pedidos.push(get("products?select=" + campos + "&id=neq." + encodeURIComponent(P.id) + "&order=created_at.desc&limit=60"));
    Promise.all(pedidos).then(function (r) {
      function baralha(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
      var vistos = {}, lista = [];
      /* parecidos primeiro; os da mesma loja e os outros entram misturados */
      var mesma = baralha(r[1] || []), outros = baralha(r[2] || []), mix = [];
      while (mesma.length || outros.length) { if (outros.length) mix.push(outros.shift()); if (outros.length) mix.push(outros.shift()); if (mesma.length) mix.push(mesma.shift()); }
      [baralha(r[0] || []), mix].forEach(function (g) {
        g.forEach(function (p) { if (!p || vistos[p.id] || String(p.id) === String(P.id)) return; vistos[p.id] = 1; lista.push(p); });
      });
      /* misturar as lojas: não pôr seguidos dois produtos da mesma loja (quando há outras) */
      var res = [];
      while (lista.length && res.length < 30) {
        var ult = res.length ? String(res[res.length - 1].supplier_id || "") : null, k = 0;
        while (k < lista.length && ult !== null && String(lista[k].supplier_id || "") === ult) k++;
        if (k >= lista.length) k = 0;
        res.push(lista.splice(k, 1)[0]);
      }
      lista = res;
      if (!lista.length) return;
      rec.innerHTML = "<h3>❤️ Recomendados para si</h3><div class='g'>" + lista.map(function (p) {
        var f = foto(p);
        return '<a target="_top" href="produto-bbabilonia.html?id=' + encodeURIComponent(p.id) + '">' + (f ? '<img loading="lazy" alt="" src="' + esc(f) + '">' : '<div class="sf"></div>') +
          "<span>" + esc(p.name || "Produto") + "</span><b>" + num(p.price) + " " + esc(p.currency || "MZN") + "</b></a>";
      }).join("") + "</div>";
    });
  }
})();
