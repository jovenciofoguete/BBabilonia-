/* menu-baixo.js — carrega o menu fixo em baixo (menu-babilonia.js)
   nas páginas de pesquisa por imagem. Não altera mais nada. */
(function(){
  if (window.BBPrefs || document.querySelector('script[src*="menu-babilonia.js"]')) return;
  var s = document.createElement("script");
  s.src = "menu-babilonia.js";
  document.body.appendChild(s);
})();

/* (10/12/2026) sem conta não se vê a loja; o dono e os agentes vão para as suas áreas (entrar-primeiro.js); olho 👁 nas palavras-passe (ver-senha.js) */
(function(){var d=document;try{if(/^(www\.)?bbabilonia\.com$/i.test(location.hostname)&&!/^(entrar|recuperar|nova-palavra-passe|termos|privacidade|gongyingshang|fabrica|ir-lado)\.html$/i.test(location.pathname.split("/").pop()||"")&&!/access_token=|type=recovery/.test(location.hash)&&!localStorage.getItem("sb-dsfoqoeawvjafypycldz-auth-token")){d.documentElement.style.visibility="hidden";setTimeout(function(){d.documentElement.style.visibility=""},5000)}}catch(e){}
["entrar-primeiro.js","ver-senha.js"].forEach(function(f){if((f==="entrar-primeiro.js"&&window.__bbEntrarPrimeiro)||(f==="ver-senha.js"&&window.__bbVerSenha)||d.querySelector('script[src*="'+f+'"]'))return;var s=d.createElement("script");s.src="/"+f+"?v=1";(d.head||d.documentElement).appendChild(s)})})();
