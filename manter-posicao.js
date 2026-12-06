/* manter-posicao.js — BBabilônia (06/12/2026)
   Painel do dono e painel do fornecedor: ao abrir um painel e voltar à página principal, o ecrã fica onde estava
   (não salta para cima). Vale para as vistas dentro da página e para as páginas abertas a partir dela. */
(function () {
  if (window.__bbPos) return; window.__bbPos = 1;
  try { history.scrollRestoration = "manual"; } catch (e) {}
  var d = document, K = "bbpos:" + location.pathname;
  function vis(e) { return !!e && !e.classList.contains("hide") && e.offsetParent !== null; }
  function principal() {
    var ti = d.getElementById("t-inicio");
    if (ti) { var ex = d.getElementById("t-extra"); return vis(ti) && !vis(ex); }
    var vi = d.getElementById("v-inicio");
    return vis(vi);
  }
  var y = 0, estava = null, ate = 0, tempo = null;
  try { y = +(sessionStorage.getItem(K) || 0) || 0; } catch (e) {}
  /* ao entrar na página: só volta à posição quando se regressa (botão voltar ou link de outra página do mesmo painel) */
  var regresso = false;
  try {
    var nav = performance.getEntriesByType("navigation")[0];
    if (nav && nav.type === "back_forward") regresso = true;
    var r = d.referrer ? new URL(d.referrer) : null;
    if (r && r.host === location.host && r.pathname !== location.pathname) regresso = true;
  } catch (e) {}
  if (!regresso) y = 0;
  function guardar() {
    if (!estava || Date.now() < ate) return;
    y = window.scrollY;
    try { sessionStorage.setItem(K, String(y)); } catch (e) {}
  }
  var scrollOrig = window.scrollTo.bind(window);
  function repor() {
    if (!(y > 0)) return;
    var fim = Date.now() + 2500; ate = fim;
    clearTimeout(tempo);
    (function passo() {
      if (!principal()) { ate = 0; return; }
      scrollOrig(0, y);
      if (Date.now() < fim && Math.abs(window.scrollY - y) > 2) { tempo = setTimeout(passo, 60); return; }
      if (Date.now() < fim) { tempo = setTimeout(function () { if (principal() && Math.abs(window.scrollY - y) > 2) passo(); else ate = 0; }, 250); return; }
      ate = 0;
    })();
  }
  /* as páginas chamam scrollTo(0,0) ao redesenhar: na página principal isso já não manda o ecrã para cima */
  window.scrollTo = function (a, b) {
    var topo = (a === 0 && (b === 0 || b === undefined)) || (a && typeof a === "object" && !a.top);
    if (topo && principal() && y > 0) return;
    return scrollOrig.apply(window, arguments);
  };
  function verificar() {
    var p = principal();
    if (estava === null) { estava = p; if (p) repor(); return; }
    if (p && !estava) { estava = true; repor(); return; }
    estava = p;
  }
  addEventListener("scroll", guardar, { passive: true });
  ["touchstart", "wheel"].forEach(function (n) { addEventListener(n, function () { ate = 0; clearTimeout(tempo); }, { passive: true }); });
  new MutationObserver(verificar).observe(d.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
  addEventListener("hashchange", verificar);
  addEventListener("popstate", function () { setTimeout(verificar, 0); });
  addEventListener("pageshow", function (e) { if (e.persisted) { estava = null; verificar(); } });
  addEventListener("pagehide", guardar);
})();
