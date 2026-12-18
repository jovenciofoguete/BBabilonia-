/* medir-travar.js — BBabilônia (18/12/2026)
   Só mede: quando o ecrã fica bloqueado mais de 0,15 s ou um toque demora mais de 0,2 s a ser tratado, guarda qual ficheiro o causou.
   Não guarda nomes, emails, palavras-passe nem o que se escreve. Não muda nada na página. */
(function () {
  if (window.__bbMedir) return; window.__bbMedir = 1;
  var SB = "https://dsfoqoeawvjafypycldz.supabase.co", K = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0";
  var L = [], PO = window.PerformanceObserver; if (!PO || !window.fetch) return;
  function curto(u) { try { u = String(u || ""); var a = document.createElement("a"); a.href = u; return (a.pathname || u).slice(0, 80); } catch (e) { return ""; } }
  function alvo(t) { try { if (!t || !t.tagName) return ""; return (t.tagName + (t.id ? "#" + t.id : "") + (t.className && typeof t.className === "string" ? "." + t.className.split(" ")[0] : "")).slice(0, 60); } catch (e) { return ""; } }
  function ponto(o) { if (L.length < 40) L.push(o); }
  function ver(tipo, opc, fn) { try { var p = new PO(function (l) { l.getEntries().forEach(function (e) { try { fn(e); } catch (x) {} }); }); var o = { type: tipo, buffered: true }; if (opc) for (var k in opc) o[k] = opc[k]; p.observe(o); return true; } catch (e) { return false; } }
  var temQuadro = ver("long-animation-frame", null, function (e) {
    if (e.duration < 150) return;
    var s = (e.scripts || []).slice().sort(function (a, b) { return b.duration - a.duration; })[0];
    ponto({ tipo: "quadro", dur: Math.round(e.duration), atraso: Math.round(e.blockingDuration || 0), fonte: s ? curto(s.sourceURL) : "", extra: s ? String(s.invoker || s.sourceFunctionName || "").slice(0, 80) : "" });
  });
  if (!temQuadro) ver("longtask", null, function (e) {
    if (e.duration < 150) return;
    var a = e.attribution && e.attribution[0];
    ponto({ tipo: "tarefa", dur: Math.round(e.duration), fonte: a ? curto(a.containerSrc || a.containerName) : "", extra: a ? String(a.containerType || "") : "" });
  });
  ver("event", { durationThreshold: 200 }, function (e) {
    if (e.name !== "click" && e.name !== "keydown" && e.name !== "pointerdown") return;
    ponto({ tipo: "toque:" + e.name, dur: Math.round(e.duration), atraso: Math.round((e.processingStart || 0) - e.startTime), fonte: alvo(e.target), extra: "" });
  });
  function enviar() {
    if (!L.length) return; var itens = L; L = [];
    try {
      fetch(SB + "/rest/v1/rpc/bb_medida", { method: "POST", keepalive: true, headers: { apikey: K, Authorization: "Bearer " + K, "Content-Type": "application/json" },
        body: JSON.stringify({ p: { pagina: (location.hostname.split(".")[0] + location.pathname).slice(0, 120), aparelho: String(navigator.userAgent || "").slice(0, 160), itens: itens } }) }).catch(function () {});
    } catch (e) {}
  }
  window.__bbMedirLog = function (tipo, fonte, extra, dur) { ponto({ tipo: String(tipo).slice(0, 40), fonte: String(fonte || "").slice(0, 80), extra: String(extra || "").slice(0, 80), dur: Math.round(dur || 0) }); if (/^(sessao|2fa|painel|compat):/.test(String(tipo))) setTimeout(enviar, 800); };   /* passos da verificação das fotos */
  setInterval(enviar, 30000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") enviar(); });
  addEventListener("pagehide", enviar);
})();
