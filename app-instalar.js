/* app-instalar.js — BBabilônia (12/12/2026) · só bbabilonia.com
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

  /* capa quando abre como aplicação instalada (uma vez por abertura) */
  var app = false;
  try { app = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; } catch (e) {}
  if (!app) return;
  try { if (sessionStorage.getItem("bb-capa")) return; } catch (e) {}
  function capa() {
    if (d.getElementById("bb-capa") || !d.body) return;
    var st = d.createElement("style");
    st.textContent =
      "#bb-capa{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;" +
      "background:#10b981;background:linear-gradient(160deg,#10b981,#2563eb);color:#fff;font-family:Roboto,Arial,sans-serif;transition:opacity .35s;visibility:visible!important}" +
      "#bb-capa .r{position:relative;width:200px;height:200px;margin-bottom:30px}" +
      "#bb-capa .r i{position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:rgba(255,255,255,.18);font-style:normal;font-size:24px;line-height:48px;text-align:center}" +
      "#bb-capa .q{position:absolute;left:50%;top:50%;width:118px;height:118px;margin:-59px 0 0 -59px;border-radius:28px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.25);text-align:center}" +
      "#bb-capa .q b{display:block;font-size:60px;line-height:1;font-weight:900;color:#2563eb;margin-top:16px}" +
      "#bb-capa .q span{display:block;font-size:13px;font-weight:800;color:#0f766e;margin-top:4px}" +
      "#bb-capa .s1{font-size:15px;margin-top:4px}" +
      "#bb-capa .s2{font-size:11px;font-weight:700;margin-top:8px;padding:4px 10px;border-radius:12px;background:rgba(255,255,255,.16);white-space:nowrap}";
    h.appendChild(st);
    var c = d.createElement("div"); c.id = "bb-capa"; c.setAttribute("aria-label", "BBabilônia");
    var em = ["👗", "💻", "🚗", "📱", "👟", "🛋️", "⌚", "👜"], pos = [[50, 0], [85, 15], [100, 50], [85, 85], [50, 100], [15, 85], [0, 50], [15, 15]], r = "";
    for (var i = 0; i < em.length; i++) r += '<i style="left:' + pos[i][0] + '%;top:' + pos[i][1] + '%">' + em[i] + "</i>";
    c.innerHTML = '<div class="r">' + r + '<div class="q"><b>B</b><span>BBabilônia</span></div></div>' +
      '<div class="s1">Compre com confiança</div><div class="s2">🚚 Nós tratamos do envio e da entrega</div>';
    d.body.appendChild(c);
    setTimeout(function () {
      c.style.opacity = "0";
      try { sessionStorage.setItem("bb-capa", "1"); } catch (e) {}
      setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 400);
    }, 1600);
  }
  if (d.body) capa(); else d.addEventListener("DOMContentLoaded", capa);
})();
