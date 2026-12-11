/* entrada-registo.js — BBabilônia (11/12/2026)
   Quando uma entrada (email + palavra-passe) ou uma conta nova falha, guarda no Supabase o que é preciso para ver a causa:
   email, página, hora, resposta do Supabase, nº de letras da palavra-passe, espaço no início/fim e maiúscula no início.
   A palavra-passe NUNCA é guardada. Não muda mais nada na página. */
(function () {
  if (window.__bbEntReg) return; window.__bbEntReg = 1;
  var SB = "https://dsfoqoeawvjafypycldz.supabase.co", K = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0";
  var of = window.fetch; if (!of) return;
  function enviar(o) {
    try {
      of.call(window, SB + "/rest/v1/rpc/bb_entrada_falhou", { method: "POST", headers: { apikey: K, Authorization: "Bearer " + K, "Content-Type": "application/json" }, body: JSON.stringify({ p: o }) }).catch(function () {});
    } catch (e) {}
  }
  function info(corpo, tipo, erro) {
    var pw = String(corpo.password || "");
    return { tipo: tipo, email: String(corpo.email || "").slice(0, 200), pagina: (location.host + location.pathname).slice(0, 200), erro: String(erro || "").slice(0, 300),
      pw_letras: pw.length, espaco_inicio: /^\s/.test(pw), espaco_fim: /\s$/.test(pw), maiuscula_inicio: /^[A-ZÀ-Ý]/.test(pw), aparelho: navigator.userAgent.slice(0, 160) };
  }
  window.fetch = function (url, opc) {
    var u = typeof url === "string" ? url : (url && url.url) || "", p = of.apply(this, arguments);
    try {
      var login = u.indexOf(SB + "/auth/v1/token?grant_type=password") === 0, criar = u.indexOf(SB + "/auth/v1/signup") === 0;
      if ((login || criar) && opc && typeof opc.body === "string") {
        var corpo = JSON.parse(opc.body);
        p.then(function (r) {
          r.clone().text().then(function (t) {
            var j = {}; try { j = JSON.parse(t || "{}"); } catch (e) {}
            if (!r.ok) { enviar(info(corpo, login ? "entrar" : "criar_conta", j.error_description || j.msg || j.message || j.error || ("HTTP " + r.status))); return; }
            if (criar && !j.access_token) {
              var us = j.user || j;
              if (Array.isArray(us.identities) && !us.identities.length) enviar(info(corpo, "criar_conta", "email já tinha conta (não criou conta nova)"));
            }
          }).catch(function () {});
        }).catch(function (e) { enviar(info(corpo, login ? "entrar" : "criar_conta", "sem ligação: " + (e && e.message))); });
      }
    } catch (e) {}
    return p;
  };
})();
