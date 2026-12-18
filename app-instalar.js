/* app-instalar.js — BBabilônia (12/12/2026; capa azul céu 17/12/2026) · só bbabilonia.com
   Aplicação da loja (sem lojas de apps): manifest.json + ícones (B e BBabilônia), para o Chrome/Edge/Safari
   poderem instalar o site como aplicação; guarda o pedido de instalação do Chrome (window.BBInstalar)
   e, quando a loja abre como aplicação instalada, mostra a capa (desenhos à volta do B,
   "Compre com confiança" e "Nós tratamos do envio e da entrega") 1,6 s. Carregado pelo abrir-chrome.js e pelo app.html. */
(function () {
  if (window.__bbAppInstalar) return; window.__bbAppInstalar = 1;
  if (!/^(www\.)?bbabilonia\.com$/i.test(location.hostname) && !window.__bbTesteApp) return;
  var d = document, h = d.head || d.documentElement;
  function liga(rel, href, extra) {
    if (d.querySelector('link[rel="' + rel + '"]')) return;
    var l = d.createElement("link"); l.rel = rel; l.href = href;
    if (extra) for (var k in extra) l.setAttribute(k, extra[k]);
    h.appendChild(l);
  }
  function meta(n, c) { if (d.querySelector('meta[name="' + n + '"]')) return; var m = d.createElement("meta"); m.name = n; m.content = c; h.appendChild(m); }
  liga("manifest", "/manifest.json");
  liga("apple-touch-icon", "/icones/apple-touch-icon.png");
  liga("icon", "/icones/favicon-48.png", { type: "image/png", sizes: "48x48" });
  meta("theme-color", "#10b981");
  meta("mobile-web-app-capable", "yes");
  meta("apple-mobile-web-app-capable", "yes");
  meta("apple-mobile-web-app-title", "BBabilônia");

  /* o Chrome guarda o pedido de instalação para o botão da página app.html */
  window.BBInstalar = window.BBInstalar || null;
  window.addEventListener("beforeinstallprompt", function (e) {
    try { e.preventDefault(); } catch (x) {}
    window.BBInstalar = e;
    try { d.dispatchEvent(new Event("bb-pode-instalar")); } catch (x) {}
  });
  /* o sw.js (avisos) já existe; registar ajuda o Chrome a oferecer a instalação */
  try { if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(function () {}); } catch (e) {}

  /* capa quando abre como aplicação instalada (uma vez por abertura)
     (17/12/2026) capa nova azul céu com desenhos dos produtos no fundo; aparece logo no início, antes dos produtos
     (o aplicativo Android abre em /?app=1 e mostra antes a mesma capa como ecrã de arranque) */
  var app = /[?&]app=1(&|$)/.test(location.search);
  try { app = app || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; } catch (e) {}
  if (!app) return;
  /* (17/12/2026) no aplicativo Android a capa já aparece no arranque do próprio aplicativo: aqui não se repete */
  /* (18/12/2026) marca a aba do aplicativo Android, para a capa não voltar ao abrir outra página (ex.: Meu Babilônia) */
  if (/^android-app:/i.test(d.referrer || "")) { try { sessionStorage.setItem("bb-capa", "1"); } catch (e) {} return; }
  try { if (sessionStorage.getItem("bb-capa")) return; } catch (e) {}
  var EM = ["👗", "📱", "💻", "👟", "⌚", "👜", "🚗", "🛋️"];
  function capa() {
    if (d.getElementById("bb-capa") || !d.body) return;
    var st = d.createElement("style");
    st.textContent =
      "#bb-capa{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483647;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;" +
      "background:#38bdf8;background:linear-gradient(165deg,#7dd3fc 0,#38bdf8 40%,#0284c7 100%);color:#fff;font-family:Roboto,Arial,sans-serif;transition:opacity .35s;visibility:visible!important}" +
      "#bb-capa .pt{position:absolute;top:-40px;right:-40px;bottom:-40px;left:-40px;font-size:30px;line-height:56px;word-spacing:18px;opacity:.22;-webkit-transform:rotate(-12deg);transform:rotate(-12deg);text-align:center;pointer-events:none}" +
      "#bb-capa .q{position:relative;width:110px;height:110px;border-radius:32px;background:#fff;box-shadow:0 12px 30px rgba(0,0,0,.28);text-align:center}" +
      "#bb-capa .q b{display:block;font-size:64px;line-height:1;font-weight:900;color:#0284c7;margin-top:14px}" +
      "#bb-capa .q span{display:block;font-size:12px;font-weight:800;color:#1B2F6B;margin-top:3px}" +
      "#bb-capa .s1{position:relative;font-size:20px;font-weight:800;margin-top:26px;letter-spacing:.3px;text-shadow:0 1px 4px rgba(0,0,0,.15)}" +
      "#bb-capa .s2{position:relative;font-size:11px;font-weight:700;margin-top:10px;padding:5px 12px;border-radius:14px;background:rgba(255,255,255,.2);white-space:nowrap}";
    h.appendChild(st);
    var c = d.createElement("div"); c.id = "bb-capa"; c.setAttribute("aria-label", "BBabilônia");
    var p = "", n = Math.ceil((screen.width || 400) * (screen.height || 900) / 2600) + 30;
    for (var i = 0; i < n; i++) p += EM[(i * 5 + Math.floor(i / 7)) % EM.length] + " ";
    c.innerHTML = '<div class="pt">' + p + '</div><div class="q"><b>B</b><span>BBabilônia</span></div>' +
      '<div class="s1">Compre com confiança</div><div class="s2">🚚 Nós tratamos do envio e da entrega</div>';
    d.body.insertBefore(c, d.body.firstChild);
    setTimeout(function () {
      c.style.opacity = "0";
      try { sessionStorage.setItem("bb-capa", "1"); } catch (e) {}
      setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 400);
    }, 1600);
  }
  /* logo que a página começa (ainda sem produtos no ecrã) */
  if (d.body) capa();
  else {
    try {
      var mo = new MutationObserver(function () { if (d.body) { mo.disconnect(); capa(); } });
      mo.observe(d.documentElement, { childList: true });
    } catch (e) {}
    d.addEventListener("DOMContentLoaded", capa);
  }
})();
