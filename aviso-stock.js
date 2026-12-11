/* aviso-stock.js — BBabilônia (23/11/2026)
   Carregado pelo carrinho.html. Não altera o resto do carrinho.
   1) Em cada produto do carrinho: botão "💬 Chat — consultar stock" que abre o chat da loja
      (com o filtro anti-contactos) já com o produto (foto, preço e link) no início da conversa.
   2) Ao tocar em "Finalizar compra": aviso vermelho com contagem de 12 segundos;
      o OK só fica ativo no fim da contagem; depois do OK segue para o pagamento.
   (06/12/2026) O aviso aparece uma só vez por produto; no mesmo produto só volta a aparecer passadas 24 horas.
   O chat aberto por "consultar stock" tem o botão "← Voltar ao carrinho" (chat-novo2.html, &de=carrinho).
   O produto já não é enviado sozinho no chat: aparece o cartão do produto e o cliente toca "Enviar".
   (10/12/2026) O carrinho só guarda (paga-se pelo link da loja no chat). Botão pequeno "💬 Falar com a loja"
   ao lado de cada produto (menor que a foto) e os produtos ficam juntos por loja, com o nome da loja por cima. */
(function () {
  if (window.__bbAvisoStock) return; window.__bbAvisoStock = 1;
  var d = document;
  if (!d.getElementById("lista") || !d.getElementById("rodape") || typeof window.desenhar !== "function") return;
  var SUPA = "https://dsfoqoeawvjafypycldz.supabase.co", KEY = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0";
  var SEG = 12, VEND = {}, pedidos = {};
  var VISTO = "bb-aviso-stock", DIA = 24 * 60 * 60 * 1000;
  function vistos() { try { var o = JSON.parse(localStorage.getItem(VISTO) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  /* produtos do carrinho que ainda não tiveram o aviso nas últimas 24 horas */
  function porAvisar() {
    var v = vistos(), agora = Date.now();
    return lista().map(idI).filter(Boolean).filter(function (x, n, a) { return a.indexOf(x) === n; })
      .filter(function (k) { return !(Number(v[k]) > agora - DIA); });
  }
  function marcar(ids) {
    var v = vistos(), agora = Date.now();
    Object.keys(v).forEach(function (k) { if (!(Number(v[k]) > agora - DIA)) delete v[k]; });
    ids.forEach(function (k) { v[k] = agora; });
    try { localStorage.setItem(VISTO, JSON.stringify(v)); } catch (e) {}
  }

  var css = d.createElement("style");
  css.textContent =
    ".item{position:relative}" +
    ".bb-chat{flex:none;align-self:center;display:flex;flex-direction:column;align-items:center;justify-content:center;width:56px;height:52px;padding:2px;border:1.5px solid #f97316;border-radius:10px;background:#fff;color:#c2410c;font:800 9.5px Arial,sans-serif;line-height:1.15;text-align:center}" +
    ".bb-chat i{font-style:normal;font-size:16px;line-height:1.2}" +
    ".bb-loja{font:700 13.5px Arial,sans-serif;color:#64748b;margin:12px 2px 6px}" +
    ".bb-chat:disabled{opacity:.5}" +
    "#bb-av{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:18px}" +
    "#bb-av .cx{width:100%;max-width:420px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px #0007;border:3px solid #dc2626}" +
    "#bb-av .tp{background:#dc2626;color:#fff;padding:12px 16px;font:800 18px Arial,sans-serif;display:flex;align-items:center;gap:8px}" +
    "#bb-av .tx{padding:16px;color:#7f1d1d;font:600 15.5px/1.45 Arial,sans-serif;background:#fef2f2}" +
    "#bb-av .tx b{color:#b91c1c}" +
    "#bb-av .bx{display:flex;align-items:center;gap:12px;padding:12px 16px 16px;background:#fef2f2}" +
    "#bb-av .ct{flex:none;width:52px;height:52px;border-radius:50%;border:4px solid #dc2626;color:#dc2626;display:flex;align-items:center;justify-content:center;font:800 22px Arial,sans-serif;background:#fff}" +
    "#bb-av .ok{flex:1;height:52px;border:0;border-radius:12px;background:#dc2626;color:#fff;font:800 18px Arial,sans-serif}" +
    "#bb-av .ok:disabled{background:#d1d5db;color:#6b7280}";
  d.head.appendChild(css);

  function lista() {
    try { if (typeof itens !== "undefined" && Array.isArray(itens)) return itens; } catch (e) {}
    try { var r = JSON.parse(localStorage.getItem("carrinho") || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; }
  }
  function idI(i) { return (i && (i.id || i.produto_id || i.product_id)) || ""; }

  /* vendedor (fornecedor) de cada produto */
  function buscarVendedores(ids) {
    var falta = ids.filter(function (k) { return !(k in VEND) && !pedidos[k]; });
    if (!falta.length) return;
    falta.forEach(function (k) { pedidos[k] = 1; });
    fetch(SUPA + "/rest/v1/products?select=id,supplier_id&id=in.(" + falta.join(",") + ")", { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (a) { (a || []).forEach(function (p) { VEND[p.id] = p.supplier_id || ""; }); falta.forEach(function (k) { if (!(k in VEND)) VEND[k] = ""; }); window.desenhar(); })
      .catch(function () { falta.forEach(function (k) { delete pedidos[k]; }); });
  }

  function abrirChat(i, b) {
    var id = idI(i);
    if (!id) return;
    var v = VEND[id];
    if (v === undefined) { b.disabled = true; buscarVendedores([id]); setTimeout(function () { b.disabled = false; abrirChat(i, b); }, 900); return; }
    if (!v) { alert("Não foi possível encontrar o fornecedor deste produto."); return; }
    location.href = "chat-novo2.html?vendedor=" + encodeURIComponent(v) + "&produto=" + encodeURIComponent(id) +
      "&assunto=" + encodeURIComponent(i.nome || i.name || "Produto") + "&de=carrinho";
  }

  /* nome de cada loja (pelo fornecedor) */
  var LOJA = {}, pedL = {};
  function buscarLojas() {
    var vs = Object.keys(VEND).map(function (k) { return VEND[k]; }).filter(function (v, n, a) { return v && a.indexOf(v) === n && !(v in LOJA) && !pedL[v]; });
    if (!vs.length) return;
    vs.forEach(function (v) { pedL[v] = 1; });
    fetch(SUPA + "/rest/v1/lojas?select=dono_id,nome&dono_id=in.(" + vs.join(",") + ")", { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (a) { (a || []).forEach(function (l) { LOJA[l.dono_id] = l.nome || ""; }); vs.forEach(function (v) { if (!(v in LOJA)) LOJA[v] = ""; }); window.desenhar(); })
      .catch(function () { vs.forEach(function (v) { delete pedL[v]; }); });
  }
  /* produtos da mesma loja juntos (a ordem dentro de cada loja fica igual) */
  function agrupar() {
    var its = lista(); if (its.length < 2) return;
    var ordem = [];
    its.forEach(function (i) { var v = VEND[idI(i)] || ""; if (ordem.indexOf(v) < 0) ordem.push(v); });
    var novo = its.map(function (i, n) { return { i: i, n: n }; }).sort(function (a, b) {
      return (ordem.indexOf(VEND[idI(a.i)] || "") - ordem.indexOf(VEND[idI(b.i)] || "")) || (a.n - b.n);
    }).map(function (x) { return x.i; });
    if (novo.every(function (x, n) { return x === its[n]; })) return;
    its.splice.apply(its, [0, its.length].concat(novo));
    try { gravar(); } catch (e) { try { localStorage.setItem("carrinho", JSON.stringify(its)); } catch (x) {} }
  }
  function poeLojas() {
    var its = lista(), els = d.querySelectorAll("#lista .item"), antes = null;
    Array.prototype.forEach.call(d.querySelectorAll("#lista .bb-loja"), function (x) { x.remove(); });
    Array.prototype.forEach.call(els, function (el, n) {
      if (!its[n]) return;
      var v = VEND[idI(its[n])];
      if (!v || v === antes) { antes = v; return; }
      antes = v;
      if (!LOJA[v]) return;
      var h = d.createElement("div"); h.className = "bb-loja"; h.textContent = "🏪 " + LOJA[v];
      el.parentNode.insertBefore(h, el);
    });
  }

  function poeBotoes() {
    var its = lista(), els = d.querySelectorAll("#lista .item");
    buscarVendedores(its.map(idI).filter(Boolean).filter(function (x, n, a) { return a.indexOf(x) === n; }));
    buscarLojas();
    try { poeLojas(); } catch (e) {}
    Array.prototype.forEach.call(els, function (el, n) {
      if (el.querySelector(".bb-chat") || !its[n]) return;
      var b = d.createElement("button"); b.type = "button"; b.className = "bb-chat";
      b.innerHTML = "<i>💬</i>Falar com a loja";
      b.onclick = function () { abrirChat(its[n], b); };
      el.appendChild(b);
    });
  }
  var desenhar0 = window.desenhar;
  window.desenhar = function () { try { agrupar(); } catch (e) {} var r = desenhar0.apply(this, arguments); try { poeBotoes(); } catch (e) {} return r; };
  poeBotoes();

  /* aviso vermelho de 12 segundos antes de pagar */
  function aviso(seguir) {
    if (d.getElementById("bb-av")) return;
    var w = d.createElement("div"); w.id = "bb-av";
    w.innerHTML = '<div class="cx" role="alertdialog" aria-modal="true">' +
      '<div class="tp">⚠️ Atenção antes de pagar</div>' +
      '<div class="tx">Consulte primeiro com o fornecedor se este produto está em stock antes de pagar.<br><br>' +
      '<b>A BBabilônia não faz devoluções por falta de stock.</b><br><br>' +
      'Se pagar sem consultar e se não houver stock, será obrigado a escolher outro produto disponível na loja.</div>' +
      '<div class="bx"><div class="ct">' + SEG + '</div><button type="button" class="ok" disabled>OK</button></div></div>';
    d.body.appendChild(w);
    var ct = w.querySelector(".ct"), ok = w.querySelector(".ok"), n = SEG;
    var t = setInterval(function () {
      n--; ct.textContent = n > 0 ? n : "✓";
      if (n <= 0) { clearInterval(t); ok.disabled = false; ok.focus(); }
    }, 1000);
    ok.onclick = function () { if (ok.disabled) return; w.remove(); seguir(); };
  }
  d.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("#btn") : null;
    if (!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    var ids = porAvisar();
    if (!ids.length) { location.href = "finalizar.html"; return; }
    aviso(function () { marcar(ids); location.href = "finalizar.html"; });
  }, true);
})();
