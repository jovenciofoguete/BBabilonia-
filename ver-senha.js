/* ver-senha.js — BBabilônia (10/12/2026) · todos os lados
   Em cada campo de palavra-passe ou PIN aparece, na ponta direita, o olho 👁 para ver ou ocultar o que se escreveu.
   Também entra nas páginas abertas dentro da moldura (portão 2FA). Não muda mais nada. */
(function () {
  if (window.__bbVerSenha) return; window.__bbVerSenha = 1;
  var d = document;
  var OLHO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var FECHADO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.8 10.8 0 0 1 12 19C5 19 1 12 1 12a19.8 19.8 0 0 1 5.1-5.9M9.9 5.2A9.9 9.9 0 0 1 12 5c7 0 11 7 11 7a19.6 19.6 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="M1 1l22 22"/></svg>';
  function css() {
    if (d.getElementById("bb-vs-css")) return;
    var s = d.createElement("style"); s.id = "bb-vs-css";
    s.textContent = ".bb-vs{position:relative;display:block}.bb-vs.il{display:inline-block}" +
      ".bb-vs>button.bb-vs-b{position:absolute;top:50%;right:8px;transform:translateY(-50%);width:36px;height:36px;margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;color:#64748b;display:flex;align-items:center;justify-content:center;cursor:pointer;min-width:0!important}";
    (d.head || d.documentElement).appendChild(s);
  }
  function pequeno(i) { var m = Number(i.getAttribute("maxlength") || 0); return (m && m <= 2) || (i.offsetWidth && i.offsetWidth < 70); }
  function ligar(i) {
    if (i.__bbVs || i.type !== "password") return;
    if (!i.offsetParent && i.offsetWidth === 0) return;           /* ainda escondido: tenta mais tarde */
    if (pequeno(i)) { i.__bbVs = 1; return; }                     /* caixas de 1 algarismo do PIN */
    i.__bbVs = 1; css();
    /* (10/12/2026) ao ver a palavra-passe, o teclado não pode pôr maiúscula, corrigir nem acrescentar espaço */
    i.setAttribute("autocapitalize", "off"); i.setAttribute("autocorrect", "off"); i.setAttribute("autocomplete", i.getAttribute("autocomplete") || "current-password"); i.spellcheck = false;
    var cs = getComputedStyle(i), w = d.createElement("span");
    var largo = i.parentNode && i.parentNode.clientWidth ? i.offsetWidth >= i.parentNode.clientWidth * 0.85 : true;
    w.className = "bb-vs" + (largo || cs.display === "block" ? "" : " il");
    w.style.margin = cs.margin; i.style.margin = "0";
    if (largo || cs.display === "block") i.style.width = "100%"; else w.style.width = i.offsetWidth + "px", i.style.width = "100%";
    var tinha = d.activeElement === i;                            /* (18/12/2026) mudar o campo de sítio tirava-lhe o cursor */
    i.parentNode.insertBefore(w, i); w.appendChild(i);
    var pr = parseFloat(cs.paddingRight) || 0; i.style.paddingRight = Math.max(pr, 44) + "px"; i.style.boxSizing = "border-box";
    var b = d.createElement("button"); b.type = "button"; b.className = "bb-vs-b"; b.tabIndex = -1;
    function pinta() { var v = i.type === "text"; b.innerHTML = v ? FECHADO : OLHO; b.setAttribute("aria-label", v ? "Ocultar" : "Ver"); }
    b.addEventListener("mousedown", function (e) { e.preventDefault(); });
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); i.type = i.type === "password" ? "text" : "password"; pinta(); try { i.focus(); } catch (x) {} });
    pinta(); w.appendChild(b);
    if (tinha) try { i.focus(); } catch (x) {}
  }
  function tudo() {
    var l = d.querySelectorAll('input[type="password"]');
    for (var k = 0; k < l.length; k++) { try { ligar(l[k]); } catch (e) {} }
    var f = d.querySelectorAll("iframe");
    for (var j = 0; j < f.length; j++) entrar(f[j]);
  }
  function entrar(fr) {
    try {
      var w = fr.contentWindow, fd = fr.contentDocument;
      if (!w || !fd || w.__bbVerSenha || !fd.documentElement || fd.querySelector('script[data-bb-vs]')) return;
      var s = fd.createElement("script"); s.src = "/ver-senha.js?v=1"; s.setAttribute("data-bb-vs", "1");
      (fd.head || fd.documentElement).appendChild(s);
    } catch (e) {}
  }
  function iniciar() {
    tudo();
    new MutationObserver(function () { tudo(); }).observe(d.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["type", "style", "class", "hidden"] });
    d.addEventListener("load", function (e) { if (e.target && e.target.tagName === "IFRAME") entrar(e.target); }, true);
    setInterval(tudo, 1500);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
