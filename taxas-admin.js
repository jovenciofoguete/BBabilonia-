/* taxas-admin.js — BBabilônia (23/11/2026) · painel do dono (administrator.bbabilonia.com)
   Só acrescenta ao Início os cartões "💲 Taxas e planos" → admin-taxas.html, "🔢 Repor PIN" → admin-pins.html
   e (26/11/2026) "🏪 Verificar lojas" → atd-lojas.html; (10/12/2026) "⏰ Turnos dos agentes" → admin-turnos.html; (11/12/2026) o Eliminar loja passou para dentro de Verificar lojas; cartão em branco (último do Início) → admin-alternativo.html
   (taxa no preço para Moçambique e internacional, mensalidade/anuidade das lojas e anuidade Pro).
   Carregado pelo painel-admin-rececao.js. Não muda os outros cartões. */
(function () {
  if (window.__bbTaxasAdmin) return; window.__bbTaxasAdmin = 1;
  if (!/^(admin|administrator)\./i.test(location.hostname)) return;
  var n = 0;
  (function pôr() {
    var ini = document.getElementById("t-inicio"), g = ini && ini.querySelector(".grid");
    if (!g) { if (++n < 400) setTimeout(pôr, 150); return; }
    if (document.getElementById("bb-c-taxas")) return;
    g.insertAdjacentHTML("afterbegin", '<a id="bb-c-taxas" class="c k2" href="admin-taxas.html"><span class="i">💲</span><b>Taxas e planos</b><span>Taxa no preço, mensalidade das lojas e anuidade Pro</span></a>' +
      '<a id="bb-c-turnos" class="c k4" href="admin-turnos.html"><span class="i">⏰</span><b>Turnos dos agentes</b><span>Horas de entrada de cada agente, pela hora do seu país</span></a>' +
      '<a id="bb-c-pins" class="c k5" href="admin-pins.html"><span class="i">🔢</span><b>Repor PIN</b><span>Fornecedor ou agente que esqueceu o PIN pessoal</span></a>' +
      '<a id="bb-c-meupin" class="c k2" href="#pin"><span class="i">🔐</span><b>PIN e palavra-passe</b><span>Mudar o meu PIN de entrada e a palavra-passe</span></a>' +
      '<a id="bb-c-vlojas" class="c k1" href="atd-lojas.html"><span class="i">🏪</span><b>Verificar lojas</b><span>Conferir os documentos das lojas novas e recusar se houver algo errado</span></a>' +
      '<a id="bb-c-mprod" class="c k3" href="atd-produtos.html"><span class="i">🛡️</span><b>Moderar produtos</b><span>Ativar, inativar, bloquear ou remover produtos de uma loja</span></a>');
    var gs = ini.querySelectorAll(".grid"), ult = gs[gs.length - 1];
    if (ult && !document.getElementById("bb-c-altadm")) ult.insertAdjacentHTML("beforeend", '<a id="bb-c-altadm" class="c k6" href="admin-alternativo.html" aria-label=" "><span class="i">&nbsp;</span><b>&nbsp;</b></a>');
  })();
  /* 12/12/2026 — o meu PIN e a palavra-passe (o botão flutuante "Meu PIN" deixou de existir) */
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("#bb-c-meupin"); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var ok = false; try { ok = window.top.bbMeuPin && window.top.bbMeuPin(); } catch (x) {}
    if (!ok) alert("Abra o painel pelo endereço administrator.bbabilonia.com.");
  }, true);
})();
