/* abrir-chrome.js — BBabilônia (07/12/2026) · todos os lados (cliente, fornecedor, dono, agentes)
   Quando o link abre dentro de outra aplicação (WhatsApp, Facebook, Instagram, Telegram…) num telemóvel Android,
   aparece em baixo o botão "Abrir no navegador": abre a mesma página no navegador principal do telemóvel (Chrome ou outro, ex.: telemóveis da China sem Chrome),
   onde a conta, o 2FA e a impressão digital funcionam bem.
   O WhatsApp não deixa saltar sozinho: é preciso tocar uma vez. "Continuar aqui" esconde o aviso nesta visita. */
(function () {
  if (window.__bbChrome) return; window.__bbChrome = 1;
  try { if (window.top !== window) return; } catch (e) { return; }
  var ua = navigator.userAgent || "";
  if (!/Android/i.test(ua)) return;
  var app = /WhatsApp/i.test(ua) ? "WhatsApp" : /FBAN|FBAV|FB_IAB|FBIOS/i.test(ua) ? "Facebook" : /Instagram/i.test(ua) ? "Instagram" :
    /Telegram/i.test(ua) ? "Telegram" : /Line\//i.test(ua) ? "LINE" : /; wv\)/i.test(ua) ? "outra aplicação" :
    /* navegador escondido dentro de aplicação (sem nome no navegador): não tem avisos nem chave de acesso como um navegador normal */
    (!("Notification" in window) || !window.PublicKeyCredential) ? "outra aplicação" : "";
  if (!app) return;
  try { if (sessionStorage.getItem("bb-chrome-nao") === "1") return; } catch (e) {}
  function intent() {
    var l = location;
    return "intent://" + l.host + l.pathname + l.search + "#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=" +
      encodeURIComponent(l.href) + ";end";
  }
  function mostrar() {
    if (document.getElementById("bb-chrome")) return;
    var css = document.createElement("style");
    css.textContent = "#bb-chrome{position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483600;background:#fff;border:2px solid #f97316;border-radius:16px;" +
      "box-shadow:0 8px 30px rgba(15,23,42,.25);padding:12px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a}" +
      "#bb-chrome p{margin:0 0 10px;font-size:14px;line-height:1.4}#bb-chrome a{display:block;text-align:center;background:#f97316;color:#fff;" +
      "border-radius:12px;padding:12px;font-weight:800;font-size:15.5px;text-decoration:none}#bb-chrome button{display:block;width:100%;margin-top:6px;" +
      "border:0;background:none;color:#64748b;font:inherit;font-size:13.5px;font-weight:700;padding:8px;cursor:pointer}";
    document.head.appendChild(css);
    var w = document.createElement("div"); w.id = "bb-chrome";
    w.innerHTML = '<p>Está a abrir dentro do <b>' + app + '</b>. Para tudo funcionar bem (entrar na conta, PIN e impressão digital), abra no navegador do telemóvel.</p>' +
      '<a href="' + intent().replace(/"/g, "&quot;") + '">🌐 Abrir no navegador</a><button type="button">Continuar aqui</button>';
    w.querySelector("button").onclick = function () { try { sessionStorage.setItem("bb-chrome-nao", "1"); } catch (e) {} w.remove(); };
    document.body.appendChild(w);
  }
  if (document.body) mostrar(); else document.addEventListener("DOMContentLoaded", mostrar);
})();
