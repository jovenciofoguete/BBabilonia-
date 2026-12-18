/* abrir-chrome.js — BBabilônia (10/12/2026) · todos os lados (cliente, fornecedor, dono, agentes)
   Quando o link abre dentro de outra aplicação (WhatsApp, Facebook, Instagram, Telegram…) num telemóvel Android,
   pede logo ao Android para abrir a mesma página no navegador principal do telemóvel (Chrome ou outro; telemóveis da China sem Chrome).
   Se o telemóvel não tiver navegador principal escolhido, o Android mostra a lista "Abrir com".
   Sem aviso nem botão no ecrã. Tenta uma vez por visita. */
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
  var k = "bb-nav-" + location.host + location.pathname + location.search;
  try { if (sessionStorage.getItem(k) === "1") return; sessionStorage.setItem(k, "1"); } catch (e) {}
  var l = location;
  var alvo = "intent://" + l.host + l.pathname + l.search + "#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=" +
    encodeURIComponent(l.href) + ";end";
  try { location.replace(alvo); } catch (e) {}
})();

/* (12/12/2026) app.html (baixar a aplicação) abre sem conta; app-instalar.js: ícone, instalação e capa da aplicação.
   (10/12/2026) sem conta não se vê a loja; o dono e os agentes vão para as suas áreas (entrar-primeiro.js); olho 👁 nas palavras-passe (ver-senha.js) */
(function(){var d=document;try{if(/^(www\.)?bbabilonia\.com$/i.test(location.hostname)&&!/^(entrar|recuperar|nova-palavra-passe|termos|privacidade|gongyingshang|fabrica|ir-lado|app)\.html$/i.test(location.pathname.split("/").pop()||"")&&!/access_token=|type=recovery/.test(location.hash)&&!localStorage.getItem("sb-dsfoqoeawvjafypycldz-auth-token")){d.documentElement.style.visibility="hidden";setTimeout(function(){d.documentElement.style.visibility=""},5000)}}catch(e){}
["entrar-primeiro.js","ver-senha.js","app-instalar.js","medir-travar.js"].forEach(function(f){if((f==="entrar-primeiro.js"&&window.__bbEntrarPrimeiro)||(f==="ver-senha.js"&&window.__bbVerSenha)||(f==="app-instalar.js"&&window.__bbAppInstalar)||d.querySelector('script[src*="'+f+'"]'))return;var s=d.createElement("script");s.src="/"+f+"?v=1";(d.head||d.documentElement).appendChild(s)})})();
