/* busca-painel.js — BBabilônia (10/12/2026) · agente de busca e verificação (service.bbabilonia.com/confirmar-produto.html)
   O lado da busca em cartões, como no painel do dono e do fornecedor: cartões pequenos (3 por linha, ícone e nome),
   preto e cinzento, bola vermelha com o número.
   Pedidos: 🆕 Novos pedidos · ⚙️ Pedidos em processo · 📊 Pagamentos de transporte · 🙋 Pedir atendimento
   Trabalho na loja: 🛡️ Por verificar · 📸 Com atendimento · 📦 Recolher · 🚚 Acompanhar
   Conta: 👤 Perfil · 🔄 Atualizar · 🚪 Sair
   Cada cartão abre a sua lista com "← Voltar ao painel"; o botão voltar do telemóvel volta ao painel. Carregado pelo atd-sessao.js. */
(function () {
  if (window.__bbBuscaPainel) return; window.__bbBuscaPainel = 1;
  if (!/^(service|atendimento)\./i.test(location.hostname)) return;
  if (!/\/confirmar-produto(\.html)?$/.test(location.pathname)) return;
  var d = document, V = "", ALTURA = false, NPED = 0, MEU = false;
  function $(i) { return d.getElementById(i); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var ABAS = { verificar: "t1", enviadas: "t2", recolher: "t3", acompanhar: "t4" };
  var VISTAS = { novos: "🆕 Novos pedidos", proc: "⚙️ Pedidos em processo", verificar: "🛡️ Por verificar", enviadas: "📸 Com atendimento", recolher: "📦 Recolher", acompanhar: "🚚 Acompanhar", pedir: "🙋 Pedir atendimento" };
  var L = "#d4d4d8";

  var css = d.createElement("style"); css.id = "bbb-css";
  css.textContent =
    "html,body{background:#f2f3f5!important}" +
    ".bar{background:#111!important;box-shadow:none!important}.bar a,.bar button{background:#2a2a2a!important;color:#fff!important}" +
    ".tabs button{border:1.5px solid " + L + "!important;background:#fff!important;color:#111!important}.tabs button.on{background:#111!important;color:#fff!important}" +
    ".box{box-shadow:none!important;border:1.5px solid " + L + "}#bb-enc{border:1.5px solid " + L + "!important;box-shadow:none!important}" +
    "#bbb-g h2{font-size:14px;color:#374151;margin:6px 2px 8px;font-weight:800}#bbb-g h2:not(:first-child){margin-top:14px}" +
    "#bbb-g .gr{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}@media (min-width:760px){#bbb-g .gr{grid-template-columns:repeat(5,1fr)}}" +
    ".bbb-c{position:relative;display:block;text-align:center;width:100%;box-sizing:border-box;border:1.5px solid " + L + ";border-radius:12px;padding:10px 6px 9px;background:#fff;color:#111;text-decoration:none;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".bbb-c:active{background:#f3f4f6}.bbb-c.esc{background:#111;color:#fff;border-color:#111}.bbb-c.sair{grid-column:1/-1;color:#dc2626;font-weight:800}" +
    ".bbb-c .i{font-size:22px;display:block;margin-bottom:4px}.bbb-c b{display:block;font-size:12.5px;line-height:1.2}" +
    ".bbb-c em{position:absolute;top:4px;right:4px;font-style:normal;background:#ef4444;color:#fff;border-radius:12px;padding:1px 6px;font-size:10.5px;font-weight:800}" +
    "#bbb-v{display:none;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px}" +
    "#bbb-v button{border:0;background:#111;color:#fff;border-radius:20px;padding:8px 14px;font:800 14px system-ui,sans-serif}#bbb-v b{font-size:17px}" +
    "#bbb-pedir{display:none}" +
    /* o que aparece em cada ecrã */
    "body.bbb-on #vApp>.tabs,body.bbb-on #vApp>a[href^='estatisticas'],body.bbb-on #lista,body.bbb-on #bb-enc{display:none!important}" +
    "body.bbb-on.bbb-x #bbb-g{display:none!important}body.bbb-on.bbb-x #bbb-v{display:flex}" +
    "body.bbb-on[data-bbb=verificar] #lista,body.bbb-on[data-bbb=enviadas] #lista,body.bbb-on[data-bbb=recolher] #lista,body.bbb-on[data-bbb=acompanhar] #lista{display:block!important}" +
    "body.bbb-on[data-bbb=novos] #bb-enc,body.bbb-on[data-bbb=proc] #bb-enc{display:block!important}" +
    "body.bbb-on[data-bbb=novos] #bb-enc .bbe-tb,body.bbb-on[data-bbb=proc] #bb-enc .bbe-tb,body.bbb-on[data-bbb=novos] #bb-enc .bbe-dc,body.bbb-on[data-bbb=proc] #bb-enc .bbe-dc{display:none!important}" +
    "body.bbb-on[data-bbb=pedir] #bbb-pedir{display:block}";
  d.head.appendChild(css);

  (function carregarPedir() {
    if (window.BBPedir) { contarPedir(); return; }
    var s = d.createElement("script"); s.src = "pedir-equipa.js?v=1"; s.onload = function () { contarPedir(); window.BBPedir.aoMudar = contarPedir; }; d.head.appendChild(s);
  })();
  function contarPedir() { if (!window.BBPedir) return; window.BBPedir.contar().then(function (n) { if (n !== NPED) { NPED = n; desenhar(); } }); }
  setInterval(function () { if (!d.hidden && visivel()) contarPedir(); }, 30000);

  function visivel() { var a = $("vApp"); return !!a && !a.classList.contains("hide"); }
  function num(t) { var n = parseInt(String(t || "").replace(/\D/g, ""), 10); return isNaN(n) ? 0 : n; }
  function abaBoard(n) { return d.querySelector('#bb-enc [data-bbe-t="' + n + '"]'); }
  function contaBoard(n) { var b = abaBoard(n); if (!b) return 0; var i = b.querySelector("i"); return num(i && i.textContent); }
  function em(n) { return n ? "<em>" + (n > 99 ? "99+" : n) + "</em>" : ""; }
  function cartao(o) {
    var dentro = '<span class="i">' + o.i + "</span><b>" + esc(o.t) + "</b>" + em(o.n), cl = "bbb-c" + (o.c ? " " + o.c : "");
    if (o.href) return '<a class="' + cl + '" href="' + o.href + '">' + dentro + "</a>";
    return '<button type="button" class="' + cl + '" data-bbb-a="' + o.a + '">' + dentro + "</button>";
  }
  var ultimo = "";
  function desenhar() {
    if (!visivel()) { d.body.classList.remove("bbb-on"); return; }
    d.body.classList.add("bbb-on");
    var p = $("vApp"), g = $("bbb-g"), v = $("bbb-v"), pv = $("bbb-pedir");
    if (!g) { g = d.createElement("div"); g.id = "bbb-g"; }
    if (p.firstChild !== g) p.insertBefore(g, p.firstChild);
    if (!v) { v = d.createElement("div"); v.id = "bbb-v"; v.innerHTML = '<button type="button" id="bbb-volta">← Voltar ao painel</button><b id="bbb-tit"></b>'; }
    if (g.nextSibling !== v) p.insertBefore(v, g.nextSibling);
    if (!pv) { pv = d.createElement("div"); pv.id = "bbb-pedir"; }
    if (v.nextSibling !== pv) p.insertBefore(pv, v.nextSibling);
    var h = "<h2>Pedidos</h2><div class=\"gr\">" +
      cartao({ a: "novos", i: "🆕", t: "Novos pedidos", n: contaBoard(0), c: "esc" }) +
      cartao({ a: "proc", i: "⚙️", t: "Pedidos em processo", n: contaBoard(1) }) +
      cartao({ href: "estatisticas.html", i: "📊", t: "Pagamentos de transporte" }) +
      cartao({ a: "pedir", i: "🙋", t: "Pedir atendimento", n: NPED }) +
      "</div><h2>Trabalho na loja</h2><div class=\"gr\">" +
      cartao({ a: "verificar", i: "🛡️", t: "Por verificar" }) +
      cartao({ a: "enviadas", i: "📸", t: "Com atendimento" }) +
      cartao({ a: "recolher", i: "📦", t: "Recolher" }) +
      cartao({ a: "acompanhar", i: "🚚", t: "Acompanhar" }) +
      "</div><h2>Conta</h2><div class=\"gr\">" +
      cartao({ href: "agente-perfil.html", i: "👤", t: "Perfil" }) +
      cartao({ a: "atu", i: "🔄", t: "Atualizar" }) +
      ($("sair") ? cartao({ a: "sair", i: "🚪", t: "Sair", c: "sair" }) : "") + "</div>";
    if (h !== ultimo) { ultimo = h; g.innerHTML = h; }
    if (V) {
      var te = $("bbb-tit"), tit = esc(VISTAS[V] || ""); if (te && te.innerHTML !== tit) te.innerHTML = tit;
      if (ALTURA) {
        ALTURA = false;
        if (ABAS[V]) { var b = $(ABAS[V]); if (b && !b.classList.contains("on")) b.click(); }
        if (V === "pedir" && window.BBPedir) window.BBPedir.montar(pv);
      }
      if (V === "novos" || V === "proc") { var bt = abaBoard(V === "novos" ? 0 : 1); if (bt && !bt.classList.contains("on")) bt.click(); }
    }
  }
  function marcar(v) {
    V = v; d.body.setAttribute("data-bbb", v); d.body.classList.toggle("bbb-x", !!v);
    /* o voltar do telemóvel fecha a lista e volta ao painel (o atd-sessao.js não salta para a página inicial) */
    if (v) { window.__bbVistaAberta = true; MEU = true; }
    else if (MEU) setTimeout(function () { if (!V && MEU) { window.__bbVistaAberta = false; MEU = false; } }, 0);  /* só depois de os outros ouvirem este voltar */
  }
  function abrir(v, semPasso) {
    if (!VISTAS[v]) return;
    marcar(v); ALTURA = true;
    if (!semPasso) { try { history.pushState({ bbbV: v }, "", location.pathname + location.search); } catch (e) {} }
    window.scrollTo(0, 0); desenhar();
  }
  function fechar() { if (!V) return; marcar(""); window.scrollTo(0, 0); desenhar(); }
  window.BBBuscaPainel = { aberta: function () { return !!V; } };
  d.addEventListener("click", function (e) {
    var x = e.target.closest && e.target.closest("[data-bbb-a], #bbb-volta"); if (!x) return;
    e.preventDefault();
    if (x.id === "bbb-volta") { if (history.state && history.state.bbbV) { try { history.back(); } catch (z) { fechar(); } } else fechar(); return; }
    var a = x.getAttribute("data-bbb-a");
    if (a === "atu") { location.reload(); return; }
    if (a === "sair") { var s = $("sair"); if (s) s.click(); return; }
    abrir(a);
  });
  window.addEventListener("popstate", function (e) {
    if (!V) return;
    var st = e.state || {};
    if (st.bbbV && VISTAS[st.bbbV]) { marcar(st.bbbV); ALTURA = true; desenhar(); return; }
    fechar();
  });
  /* nas listas dos novos/processo não se arrasta para a outra lista */
  ["touchstart", "touchmove", "touchend"].forEach(function (t) {
    d.addEventListener(t, function (e) { if ((V === "novos" || V === "proc") && e.target.closest && e.target.closest("#bb-enc .bbe-vp")) e.stopPropagation(); }, { capture: true, passive: true });
  });

  var reabrir = (history.state && history.state.bbbV) || (location.hash === "#pedir" ? "pedir" : "");
  var t = null, n = 0;
  (function arrancar() {
    if (!d.body || !$("vApp")) { if (++n < 400) setTimeout(arrancar, 100); return; }
    new MutationObserver(function (ms) {
      if (ms.every(function (m) { var g = $("bbb-g"), pv = $("bbb-pedir"); return (g && (g === m.target || g.contains(m.target))) || (pv && (pv === m.target || pv.contains(m.target))); })) return;
      clearTimeout(t); t = setTimeout(function () {
        desenhar();
        if (reabrir && visivel()) { var r = reabrir; reabrir = ""; if (history.state && history.state.bbbV) abrir(r, true); else abrir(r); }
      }, 60);
    }).observe(d.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    desenhar();
  })();
})();
