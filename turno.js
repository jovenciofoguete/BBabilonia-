/* turno.js — BBabilônia (10/12/2026) · agentes de busca e de atendimento (service.bbabilonia.com)
   Turnos definidos pelo dono (⏰ Turnos dos agentes). A hora conta pelo país de cada agente.
   - No fim do turno: "O seu turno terminou" com contagem de 10 até 0; depois a sessão termina e o agente vai para a página inicial.
   - Fora do turno: "Entre na hora do seu turno" (o servidor também não deixa trabalhar).
   Agente sem turno (ou com o turno desligado) e o dono: nada muda. Carregado pelo atd-sessao.js. */
(function () {
  if (window.__bbTurno) return; window.__bbTurno = 1;
  if (!/^(service|atendimento)\./i.test(location.hostname)) return;
  var U = "https://dsfoqoeawvjafypycldz.supabase.co", K = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0";
  var sb = null, T = null, OFF = 0, relogio = null, contando = false, d = document;
  function cli() { if (!sb && window.supabase) sb = window.supabase.createClient(U, K, window.ATD_AUTH || {}); return sb; }
  function agora() { return Date.now() + OFF; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var css = d.createElement("style");
  css.textContent =
    ".bbt-f{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    ".bbt-f.esc{background:#111}.bbt-f.cl{background:#f2f3f5}" +
    ".bbt-c{background:#fff;border-radius:20px;padding:26px 18px;text-align:center;width:100%;max-width:380px;border:1.5px solid #e5e7eb;color:#111}" +
    ".bbt-c b{display:block;font-size:18px;font-weight:900;margin:6px 0}.bbt-c p{font-size:14px;color:#374151;margin:6px 0}.bbt-c small{display:block;font-size:13px;color:#6b7280;margin-top:8px}" +
    ".bbt-n{font-size:84px;font-weight:900;color:#ef4444;line-height:1.1;margin:8px 0}" +
    ".bbt-c button{display:block;width:100%;margin-top:16px;padding:13px;border:0;border-radius:12px;background:#111;color:#fff;font:inherit;font-size:15px;font-weight:800}";
  d.head.appendChild(css);

  function sair() {
    try { sessionStorage.removeItem("bb-atd"); } catch (e) {}
    try { for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (/^sb-.*-auth-token$/.test(k)) localStorage.removeItem(k); } } catch (e) {}
    try { cli().auth.signOut({ scope: "local" }); } catch (e) {}
    var topo = window; try { if (window.top && window.top.location.host === location.host) topo = window.top; } catch (e) {}
    topo.location.replace("/");
  }
  function falta(ms) {
    var m = Math.max(1, Math.round(ms / 60000)), h = Math.floor(m / 60); m = m % 60;
    return (h ? h + " h " : "") + (m ? m + " min" : "");
  }
  function hp() { try { return window.BBPaises ? window.BBPaises.nome(T.pais) : T.pais; } catch (e) { return T.pais || ""; } }
  function tela(html, escuro) {
    var f = d.getElementById("bbt-f");
    if (!f) { f = d.createElement("div"); f.id = "bbt-f"; (d.body || d.documentElement).appendChild(f); }
    f.className = "bbt-f " + (escuro ? "esc" : "cl"); f.innerHTML = '<div class="bbt-c">' + html + "</div>";
    return f;
  }
  function fora() {
    if (contando) return;
    var prox = T.proximo_em ? Date.parse(T.proximo_em) - agora() : 0;
    var f = tela('<div style="font-size:40px">🕗</div><b>Entre na hora do seu turno</b><p>O seu turno: <b style="display:inline;font-size:14px">' + esc(T.inicio) + " → " + esc(T.fim) + "</b><br>Hora local · " + esc(hp()) + "</p>" +
      (prox > 0 ? "<small>Pode entrar daqui a " + falta(prox) + ".</small>" : "") + '<button type="button" id="bbt-s">Voltar à página inicial</button>', false);
    f.querySelector("#bbt-s").onclick = sair;
  }
  function contagem() {
    if (contando) return; contando = true;
    var n = 10, f = tela('<b>⏰ O seu turno terminou</b><div class="bbt-n" id="bbt-n">10</div><p>A sessão vai terminar. Guarde o que estiver a escrever.</p>', true);
    var t = setInterval(function () { n--; var e = f.querySelector("#bbt-n"); if (e) e.textContent = Math.max(0, n); if (n <= 0) { clearInterval(t); sair(); } }, 1000);
  }
  function vigiar() {
    clearInterval(relogio);
    relogio = setInterval(function () {
      if (!T || !T.tem) return;
      if (T.fim_em) { var r = Date.parse(T.fim_em) - agora(); if (r <= 10500) contagem(); }
    }, 500);
  }
  async function ver() {
    var c = cli(); if (!c) return;
    var s = null; try { s = (await c.auth.getSession()).data.session; } catch (e) {}
    if (!s) return;
    var r = await c.rpc("bb_meu_turno"); if (r.error || !r.data) return;
    T = r.data; if (T.agora) OFF = Date.parse(T.agora) - Date.now();
    if (!T.tem) { var f = d.getElementById("bbt-f"); if (f && !contando) f.remove(); return; }
    if (!T.dentro) { fora(); return; }
    var x = d.getElementById("bbt-f"); if (x && !contando) x.remove();
    vigiar();
  }
  function carregarPaises() { if (window.BBPaises) return; var s = d.createElement("script"); s.src = "paises-tz.js?v=1"; d.head.appendChild(s); }
  function iniciar() { carregarPaises(); ver(); setInterval(function () { if (!d.hidden && !contando) ver(); }, 60000); d.addEventListener("visibilitychange", function () { if (!d.hidden && !contando) ver(); }); }
  var n = 0;
  (function esperar() { if (window.supabase && d.body) return iniciar(); if (++n < 200) setTimeout(esperar, 100); })();
  window.BBTurno = { ver: ver };
})();
