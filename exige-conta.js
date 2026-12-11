/* exige-conta.js — BBabilônia (07/12/2026) · lado do cliente (bbabilonia.com)
   Quem não tem conta pode ver as lojas e os produtos, mas não põe no carrinho, não compra nem manda mensagem:
   ao tocar em "Adicionar ao carrinho", "Chat", "Finalizar compra" ou "Comprar" aparece "Entre na sua conta ou crie uma". */
(function () {
  if (window.__bbExige) return; window.__bbExige = 1;
  if (/^(suppliers|supplies|fornecedor|administrator|admin|service|atendimento)\./i.test(location.hostname)) return;
  var d = document;
  function temConta() {
    var ws = [window]; try { if (window.top !== window) ws.push(window.top); } catch (e) {}
    for (var w = 0; w < ws.length; w++) {
      try {
        var ls = ws[w].localStorage;
        for (var i = 0; i < ls.length; i++) {
          var k = ls.key(i); if (!/^sb-.*-auth-token$/.test(k)) continue;
          var v = JSON.parse(ls.getItem(k) || "null"); if (v && v.currentSession) v = v.currentSession;
          if (v && v.access_token) return true;
        }
      } catch (e) {}
    }
    return false;
  }
  function bbVoltar(fechar){var on=true;try{history.pushState(Object.assign({},history.state||{},{bbM:Date.now()}),"")}catch(e){}function pop(){if(!on)return;on=false;removeEventListener("popstate",pop);fechar()}addEventListener("popstate",pop);return function(){if(!on)return;on=false;removeEventListener("popstate",pop);try{if(history.state&&history.state.bbM)history.back()}catch(e){}}}
  var css = d.createElement("style");
  css.textContent = "#bb-exige{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif}" +
    "#bb-exige .cx{background:#fff;color:#0f172a;border-radius:16px;padding:18px;width:100%;max-width:380px;text-align:center}#bb-exige h3{margin:0 0 8px;font-size:18px}#bb-exige p{margin:0 0 14px;font-size:14.5px;color:#475569;line-height:1.45}" +
    "#bb-exige a,#bb-exige button{display:block;width:100%;box-sizing:border-box;border:0;border-radius:12px;padding:13px;font:inherit;font-weight:800;font-size:15px;text-decoration:none;cursor:pointer;margin-top:8px}" +
    "#bb-exige a{background:#f97316;color:#fff}#bb-exige button{background:#e2e8f0;color:#0f172a}";
  (d.head || d.documentElement).appendChild(css);
  function mostrar(acao) {
    if (d.getElementById("bb-exige")) return;
    var w = d.createElement("div"); w.id = "bb-exige";
    w.innerHTML = '<div class="cx" role="dialog" aria-modal="true"><h3>🔒 Entre na sua conta</h3><p>Pode ver as lojas e os produtos à vontade. Para ' + acao + ', entre na sua conta ou crie uma (é grátis).</p>' +
      '<a href="conta.html" target="_top">Entrar ou criar conta</a><button type="button">Agora não</button></div>';
    d.body.appendChild(w);
    var sair = bbVoltar(function () { w.remove(); });
    w.querySelector("button").onclick = function () { sair(); w.remove(); };
    w.querySelector("a").onclick = function () { sair(); };
  }
  d.addEventListener("click", function (e) {
    if (temConta()) return;
    var el = e.target && e.target.closest ? e.target.closest("button,a") : null; if (!el || el.closest("#bb-exige")) return;
    var id = el.id || "", tx = (el.textContent || "").trim().toLowerCase(), hr = el.getAttribute("href") || "";
    var acao = null;
    if (id === "add" || /adicionar ao carrinho/.test(tx)) acao = "pôr no carrinho";
    else if (id === "bb-chat-forn" || /chat-novo2?\.html|chat\.html/.test(hr) || /^💬?\s*chat\b/.test(tx)) acao = "mandar mensagem";
    else if (/finalizar compra|^comprar|comprar agora|pagar agora/.test(tx) || /finalizar\.html|checkout\.html/.test(hr) || (el.getAttribute("onclick") || "").indexOf("finalizar.html") >= 0) acao = "comprar";
    if (!acao) return;
    e.preventDefault(); e.stopImmediatePropagation(); mostrar(acao);
  }, true);
})();

/* (10/12/2026) sem conta não se vê a loja; o dono e os agentes vão para as suas áreas (entrar-primeiro.js); olho 👁 nas palavras-passe (ver-senha.js) */
(function(){var d=document;try{if(/^(www\.)?bbabilonia\.com$/i.test(location.hostname)&&!/^(entrar|recuperar|nova-palavra-passe|termos|privacidade|gongyingshang|fabrica|ir-lado)\.html$/i.test(location.pathname.split("/").pop()||"")&&!/access_token=|type=recovery/.test(location.hash)&&!localStorage.getItem("sb-dsfoqoeawvjafypycldz-auth-token")){d.documentElement.style.visibility="hidden";setTimeout(function(){d.documentElement.style.visibility=""},5000)}}catch(e){}
["entrar-primeiro.js","ver-senha.js"].forEach(function(f){if((f==="entrar-primeiro.js"&&window.__bbEntrarPrimeiro)||(f==="ver-senha.js"&&window.__bbVerSenha)||d.querySelector('script[src*="'+f+'"]'))return;var s=d.createElement("script");s.src="/"+f+"?v=1";(d.head||d.documentElement).appendChild(s)})})();
