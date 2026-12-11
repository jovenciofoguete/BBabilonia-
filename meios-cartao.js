/* meios-cartao.js — BBabilônia (12/11/2026): botão "💰 Meios para receber" no painel do vendedor (painel-vendedor-v2.html).
   Mostra se o fornecedor já registou M-Pesa / e-Mola / banco e leva a meios-receber.html. Não altera o painel. */
(function () {
  if (window.__bbMeiosCartao || !/painel-vendedor/.test(location.pathname)) return; window.__bbMeiosCartao = 1;
  var SB = "https://dsfoqoeawvjafypycldz.supabase.co", K = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0";
  function sessao() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/^sb-.*-auth-token$/.test(k)) { var s = JSON.parse(localStorage.getItem(k) || "null"); if (s && s.access_token) return s; }
      }
    } catch (e) {}
    return null;
  }
  var css = document.createElement("style");
  css.textContent = "#bb-meios{display:flex;gap:12px;align-items:center;margin:12px auto;max-width:620px;padding:14px;border-radius:16px;text-decoration:none;" +
    "background:linear-gradient(135deg,#065f46,#059669);color:#fff;box-shadow:0 4px 14px #0002;font-family:system-ui,sans-serif}" +
    "#bb-meios .i{font-size:28px}#bb-meios .t{flex:1}#bb-meios b{display:block;font-size:16px}#bb-meios small{display:block;font-size:13px;opacity:.95;margin-top:2px}" +
    "#bb-meios .s{background:#fff;color:#065f46;border-radius:999px;padding:6px 11px;font-size:12.5px;font-weight:800;white-space:nowrap}" +
    "#bb-meios.falta{background:linear-gradient(135deg,#b45309,#f59e0b)}#bb-meios.falta .s{color:#b45309}";
  document.head.appendChild(css);

  /* (11/12/2026) só aparece depois de entrar e com a loja criada */
  var temLoja = null;
  function verLoja() {
    var s = sessao(); if (!s || !s.user) { temLoja = false; return; }
    fetch(SB + "/rest/v1/lojas?select=id&limit=1&dono_id=eq." + s.user.id, { headers: { apikey: K, Authorization: "Bearer " + s.access_token } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (l) { temLoja = !!(l && l.length); arrancar(); })
      .catch(function () { temLoja = false; });
  }
  function entrada() { var e = document.getElementById("v-entrar"); return e && !e.classList.contains("hide"); }
  function por() {
    var ja = document.getElementById("bb-meios");
    if (!temLoja || !sessao() || entrada()) { if (ja) ja.remove(); return false; }
    if (ja) return true;
    var top = document.querySelector(".top");
    var a = document.createElement("a"); a.id = "bb-meios"; a.href = "meios-receber.html";
    a.innerHTML = "<span class='i'>💰</span><span class='t'><b>Meios para receber</b><small>M-Pesa, e-Mola, mKesh, banco… onde a BBabilônia lhe paga as vendas.</small></span><span class='s'>Abrir ›</span>";
    if (top && top.parentNode) top.insertAdjacentElement("afterend", a);
    else if (document.body) document.body.insertBefore(a, document.body.firstChild);
    else return false;
    estado(a);
    return true;
  }
  function estado(a) {
    var s = sessao(); if (!s || !s.user) return;
    fetch(SB + "/rest/v1/meios_recebimento?select=id&dono=eq." + s.user.id, { headers: { apikey: K, Authorization: "Bearer " + s.access_token } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (l) {
        if (!l) return;
        var st = a.querySelector(".s");
        if (l.length) st.textContent = "✅ " + l.length + " registado" + (l.length > 1 ? "s" : "");
        else { a.classList.add("falta"); st.textContent = "⚠️ Registar"; a.querySelector("small").textContent = "Ainda não registou nenhum. Sem isto não recebe o dinheiro das vendas."; }
      }).catch(function () {});
  }
  function arrancar() { if (por()) return; var n = 0, t = setInterval(function () { if (por() || ++n > 20) clearInterval(t); }, 300); }
  var ultima = Date.now(), tinha = !!sessao();
  setInterval(function () { var ok = !!sessao(); if (!ok) temLoja = false; else if (!temLoja && (!tinha || Date.now() - ultima > 8000)) { ultima = Date.now(); verLoja(); } tinha = ok; por(); }, 1500);
  verLoja();
})();
