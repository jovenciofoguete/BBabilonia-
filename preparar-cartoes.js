/* preparar-cartoes.js — BBabilônia (17/12/2026; 18/12/2026 espera pelo fim do PIN)
   Ao entrar no painel do fornecedor e no Meu Babilônia, as páginas de todos os cartões (e os ficheiros que elas usam)
   ficam carregadas logo por trás, para abrirem sem esperar quando se toca no cartão. Não muda nada no ecrã. */
(function () {
  if (window.__bbPreparar) return; window.__bbPreparar = 1;
  var d = document, feitos = {}, fila = [], aCorrer = 0, MAX = 150, total = 0, caminhos = {};
  var pode = (function () { try { var l = d.createElement("link"); return l.relList && l.relList.supports && l.relList.supports("prefetch"); } catch (e) { return false; } })();
  var poupar = false; try { var c = navigator.connection; poupar = !!(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ""))); } catch (e) {}
  if (poupar) return;

  function absoluto(h) { try { var u = new URL(h, location.href); u.hash = ""; return u; } catch (e) { return null; } }
  function pagina(u) { return /\.html$/i.test(u.pathname) || u.pathname === "/"; }
  function nossa(u) { return u.protocol === "https:" && /(^|\.)bbabilonia\.com$/i.test(u.hostname) || u.origin === location.origin; }

  function buscar(url, comoPagina) {
    if (feitos[url] || total >= MAX) return; feitos[url] = 1; total++;
    fila.push([url, comoPagina]); andar();
  }
  function andar() {
    while (aCorrer < 3 && fila.length) {
      var x = fila.shift(); aCorrer++;
      (function (url, comoPagina) {
        var fim = function () { aCorrer--; setTimeout(andar, 30); };
        if (pode) {
          var l = d.createElement("link"); l.rel = "prefetch"; l.href = url;
          if (comoPagina) l.setAttribute("as", "document");
          l.onload = l.onerror = fim; (d.head || d.documentElement).appendChild(l);
        } else fim();
        /* páginas do mesmo site: ver os ficheiros .js e .css que usam e prepará-los também */
        if (comoPagina && window.fetch && new URL(url).origin === location.origin) {
          fetch(url, { credentials: "same-origin" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
            var re = /<(?:script[^>]+src|link[^>]+href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/gi, m;
            while ((m = re.exec(t))) { var u = absoluto(m[1]); if (u && u.origin === location.origin) buscar(u.href, false); }
          }).catch(function () {});
        }
      })(x[0], x[1]);
    }
  }
  /* 18/12/2026: não gasta a rede enquanto aparece a verificação em 2 passos (PIN) por cima: tenta outra vez daqui a 2 s */
  function portaoAberto() { try { if (window.top !== window) { var cx = window.top.document.getElementById("cx"); return !!(cx && !cx.classList.contains("hide")); } } catch (e) {} return false; }
  function varrer() {
    if (portaoAberto()) { setTimeout(depois, 2000); return; }
    var as = d.querySelectorAll("a[href]");
    for (var i = 0; i < as.length; i++) {
      var h = as[i].getAttribute("href") || ""; if (!h || h.charAt(0) === "#" || /^(javascript|mailto|tel):/i.test(h)) continue;
      var u = absoluto(h); if (!u || !nossa(u) || !pagina(u)) continue;
      if (u.href === absoluto(location.href).href) continue;
      var ch = u.origin + u.pathname; if (caminhos[ch]) continue; caminhos[ch] = 1;   /* uma vez por página (ex.: um só produto-bbabilonia) */
      buscar(u.href, true);
    }
  }
  var t = null;
  function depois() { clearTimeout(t); t = setTimeout(function () { (window.requestIdleCallback || function (f) { setTimeout(f, 1); })(varrer); }, 400); }
  function arrancar() {
    if (!d.body) return setTimeout(arrancar, 100);
    depois();
    try { new MutationObserver(depois).observe(d.body, { childList: true, subtree: true }); } catch (e) { setInterval(varrer, 3000); }
  }
  if (d.readyState === "complete") arrancar(); else window.addEventListener("load", arrancar);
})();
