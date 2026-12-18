/* pais-fornecedor.js — BBabilônia · cartões dos produtos no lado do cliente (página inicial e página da loja)
   (11/12/2026) Por baixo do preço: só a bandeira e o país da loja (já não a província), as estrelas do produto
   (ou da loja, se o produto ainda não tem avaliações) e, por baixo, ❤️ Gosto à esquerda e ↗ Partilhar à direita.
   Preço: sem desconto, numa seta amarela fina; com desconto (Black Friday…), o preço antigo riscado bem preto,
   o preço novo em vermelho e a barra vermelha com o nome do desconto e a percentagem.
   Partilhar abre a lista do telemóvel (WhatsApp, Facebook…) com o link https://bbabilonia.com/p/ID (foto, nome e preço).
   Dados: função bb_cartoes_info do Supabase. Não altera o index.html nem o loja.html. */
(function () {
  if (window.__bbCartoes) return; window.__bbCartoes = 1;
  if (/^(suppliers|supplies|fornecedor|administrator|admin|service|atendimento)\./i.test(location.hostname)) return;
  var SB = "https://dsfoqoeawvjafypycldz.supabase.co", KEY = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0", SK = "sb-dsfoqoeawvjafypycldz-auth-token";
  var d = document, INFO = {}, PEDIDOS = {}, nomes = null, CK = "bbx-cartoes-" + (token() ? "c" : "a");
  try { var cc = JSON.parse(sessionStorage.getItem(CK) || "null"); if (cc && Date.now() - cc.t < 120000) INFO = cc.i || {}; } catch (e) {}
  function guardar() { try { var o = {}; for (var k in INFO) if (INFO[k]) o[k] = INFO[k]; sessionStorage.setItem(CK, JSON.stringify({ t: Date.now(), i: o })); } catch (e) {} }
  try { nomes = new Intl.DisplayNames(["pt"], { type: "region" }); } catch (e) {}
  var css = d.createElement("style");
  css.textContent =
    "#grelha .card .cores,#grelha .card .in .mo{display:none!important}" +
    "#grelha a.card:not(.bbx-ok) .info,#grelha a.card:not(.bbx-ok) .in{visibility:hidden}" +
    ".bbx-seta{display:inline-block!important;background:#facc15;color:#111!important;font-family:system-ui,sans-serif!important;font-weight:900!important;font-size:14.5px!important;line-height:1.3;padding:3px 16px 3px 7px;border-radius:4px 0 0 4px;margin-top:4px;clip-path:polygon(0 0,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,0 100%)}" +
    ".bbx-old{display:block;color:#111;font-family:system-ui,sans-serif;font-size:14.5px;font-weight:700;margin-top:4px;line-height:1.25}" +
    ".bbx-old u{text-decoration:line-through;text-decoration-thickness:2px;text-decoration-color:#111}.bbx-lb{font-size:11px;font-weight:700;color:#374151;margin-right:5px;text-decoration:none}.bbx-novo{color:#dc2626!important;font-weight:800!important;display:block!important;font-size:15.5px!important;line-height:1.25}" +
    ".bbx-tag{display:block;margin-top:4px;background:#dc2626;color:#fff;border-radius:6px;padding:3px 6px;font:900 11.5px system-ui,sans-serif;letter-spacing:.3px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".bbx-tag i{font-style:normal;background:#fff;color:#dc2626;border-radius:4px;padding:0 4px;margin-left:4px}" +
    "#grelha .card h2,#grelha .card h3{font-size:17px!important;font-weight:800!important;color:#111!important}" +
    ".bbx{font-family:system-ui,sans-serif}.bbx .pf{display:block;font-size:15px;font-weight:700;color:#111;margin-top:4px;line-height:1.3}" +
    ".bbx-moq{font-size:15px;font-weight:700;color:#111;margin-top:2px}.bbx-moq b{color:#111}" +
    ".bbx-st{white-space:nowrap;overflow:hidden;font-size:13.5px;font-weight:700;color:#f59e0b;margin-top:2px;letter-spacing:1px}.bbx-st span{color:#374151;font-size:12px;letter-spacing:0;margin-left:3px}" +
    ".bbx-acc{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #f1f5f9;margin-top:6px;padding:5px 14px 0 2px}" +
    ".bbx-acc button{border:0;background:none;padding:3px 0;font:700 12.5px system-ui,sans-serif;color:#374151;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".bbx-acc button.on{color:#dc2626}.bbx-acc button svg{display:block}" +
    /* (12/12/2026) o cartão só fica marcado quando se toca para ver o produto; tocar no ❤️ ou na seta não marca o cartão */
    "#grelha a.card{-webkit-tap-highlight-color:transparent}#grelha a.card.bbx-toque{background-color:#e8eefc!important}" +
    "#bbx-toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#111;color:#fff;border-radius:12px;padding:10px 14px;font:600 14px system-ui,sans-serif;z-index:99999;max-width:90%;text-align:center}";
  d.head.appendChild(css);

  function bandeira(c) { return /^[A-Z]{2}$/.test(c) ? String.fromCodePoint(127397 + c.charCodeAt(0), 127397 + c.charCodeAt(1)) : ""; }
  /* (11/12/2026) telemóveis antigos não sabem os nomes dos países nem mostram o emoji 🤍: nomes aqui e coração desenhado */
  var PAISES = {MZ:"Moçambique",TZ:"Tanzânia",ZA:"África do Sul",AO:"Angola",MW:"Malawi",ZM:"Zâmbia",ZW:"Zimbabué",SZ:"Essuatíni",LS:"Lesoto",BW:"Botsuana",NA:"Namíbia",MG:"Madagáscar",KE:"Quénia",UG:"Uganda",RW:"Ruanda",BI:"Burundi",CD:"Congo (RDC)",CG:"Congo",ET:"Etiópia",SO:"Somália",NG:"Nigéria",GH:"Gana",CI:"Costa do Marfim",SN:"Senegal",CM:"Camarões",EG:"Egito",MA:"Marrocos",DZ:"Argélia",TN:"Tunísia",CV:"Cabo Verde",GW:"Guiné-Bissau",ST:"São Tomé e Príncipe",MU:"Maurícia",SC:"Seicheles",KM:"Comores",CN:"China",HK:"Hong Kong",TW:"Taiwan",JP:"Japão",KR:"Coreia do Sul",IN:"Índia",PK:"Paquistão",BD:"Bangladesh",VN:"Vietname",TH:"Tailândia",ID:"Indonésia",MY:"Malásia",AE:"Emirados Árabes Unidos",SA:"Arábia Saudita",TR:"Turquia",PT:"Portugal",BR:"Brasil",US:"Estados Unidos",GB:"Reino Unido",FR:"França",DE:"Alemanha",IT:"Itália",ES:"Espanha",NL:"Países Baixos",BE:"Bélgica",CH:"Suíça",CA:"Canadá",AU:"Austrália",RU:"Rússia"};
  function nomePais(c) { var n = ""; try { n = nomes ? nomes.of(c) : ""; } catch (e) {} return (n && n !== c) ? n : (PAISES[c] || c); }
  function coracao(on) { return on ? '<svg viewBox="0 0 24 24" width="19" height="19" style="display:inline-block;vertical-align:-4px" aria-hidden="true"><path fill="#dc2626" d="M12 21s-7.5-4.6-10-9.3C.4 8.5 2.3 4.5 6.1 4.5c2.3 0 3.9 1.3 5.9 3.6 2-2.3 3.6-3.6 5.9-3.6 3.8 0 5.7 4 4.1 7.2C19.5 16.4 12 21 12 21z"/></svg>' : '<svg viewBox="0 0 24 24" width="19" height="19" style="display:inline-block;vertical-align:-4px" aria-hidden="true"><path fill="none" stroke="#374151" stroke-width="2" d="M12 20s-7-4.3-9.2-8.7C1.4 8.4 3.1 5.5 6.2 5.5c2.1 0 3.6 1.3 5.8 3.8 2.2-2.5 3.7-3.8 5.8-3.8 3.1 0 4.8 2.9 3.4 5.8C19 15.7 12 20 12 20z"/></svg>'; }
  function token() { try { var s = JSON.parse(localStorage.getItem(SK) || "null"); if (s && s.currentSession) s = s.currentSession; return s && s.access_token ? s.access_token : null; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function num(v) { return Number(v || 0).toLocaleString("pt-PT", { maximumFractionDigits: 2 }); }
  function conv(v, m) {
    try {
      var tx = window.__taxas; try { if (!tx && typeof TAXAS !== "undefined") tx = TAXAS; } catch (e) {}
      if (window.BBPrefs && BBPrefs.converter) { var c = BBPrefs.converter(Number(v), m || "MZN", tx); return num(c.valor) + " " + c.moeda; }
    } catch (e) {}
    return num(v) + " " + (m || "MZN");
  }
  function hoje() { var x = new Date(); return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function temDesc(x) { return x && Number(x.desc_pct) > 0 && x.desc_antes && (!x.desc_ate || String(x.desc_ate) >= hoje()); }
  function estrelas(x) {
    var v = x.n > 0 ? Number(x.est) : (x.loja_n > 0 ? Number(x.loja_est) : 0), n = x.n > 0 ? x.n : x.loja_n;
    if (!n) return '<div class="bbx-st">☆☆☆☆☆<span>sem avaliações</span></div>';
    var r = Math.round(v), s = ""; for (var i = 1; i <= 5; i++) s += i <= r ? "★" : "☆";
    return '<div class="bbx-st" title="' + (x.n > 0 ? "Avaliação do produto" : "Avaliação da loja") + '">' + s + "<span>" + String(v.toFixed(1)).replace(".", ",") + " (" + n + ")</span></div>";
  }
  function toast(t) { var e = d.getElementById("bbx-toast"); if (!e) { e = d.createElement("div"); e.id = "bbx-toast"; d.body.appendChild(e); } e.textContent = t; e.style.display = ""; clearTimeout(e.__t); e.__t = setTimeout(function () { e.style.display = "none"; }, 2600); }

  function cartoes() { return d.querySelectorAll("#grelha a.card"); }
  function idDe(a) { var m = /[?&]id=([^&#]+)/.exec(a.getAttribute("href") || ""); return m ? decodeURIComponent(m[1]) : null; }

  function pedir(ids) {
    ids = ids.filter(function (i) { return !(i in INFO) && !PEDIDOS[i] && /^[0-9a-f-]{36}$/i.test(i); });
    if (!ids.length) return;
    ids = ids.slice(0, 200); ids.forEach(function (i) { PEDIDOS[i] = 1; });
    var t = token(), ab = window.AbortController ? new AbortController() : null; if (ab) setTimeout(function () { ab.abort(); }, 8000);
    fetch(SB + "/rest/v1/rpc/bb_cartoes_info", { signal: ab ? ab.signal : undefined, method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + (t || KEY), "Content-Type": "application/json" }, body: JSON.stringify({ p_ids: ids }) })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (l) { ids.forEach(function (i) { INFO[i] = null; }); (Array.isArray(l) ? l : []).forEach(function (x) { INFO[String(x.id)] = x; }); })
      .catch(function () { ids.forEach(function (i) { INFO[i] = null; }); })
      .then(function () { ids.forEach(function (i) { delete PEDIDOS[i]; }); guardar(); aplicar(); });
  }

  function aplicar() {
    var faltam = [];
    cartoes().forEach(function (a) {
      if (a.__bbx) return;
      var id = idDe(a); if (!id || !/^[0-9a-f-]{36}$/i.test(id)) { a.classList.add("bbx-ok"); return; }
      if (!(id in INFO)) { faltam.push(id); return; }
      var x = INFO[id]; a.__bbx = 1; a.classList.add("bbx-ok"); if (!x) return;
      var pr = a.querySelector(".preco, .pr"); if (!pr) return;
      var depois = pr;
      if (temDesc(x)) {
        var s = d.createElement("span"); s.className = "bbx-old"; s.innerHTML = '<small class="bbx-lb">Antes</small><u>' + esc(conv(x.desc_antes, x.currency)) + "</u>";
        var ag = d.createElement("small"); ag.className = "bbx-lb"; ag.textContent = "Agora"; pr.insertBefore(ag, pr.firstChild);
        pr.insertBefore(s, pr.firstChild); pr.classList.add("bbx-novo");
        var tg = d.createElement("span"); tg.className = "bbx-tag"; tg.innerHTML = esc(x.desc_nome || "DESCONTO") + "<i>−" + num(x.desc_pct) + "%</i>";
        pr.insertAdjacentElement("afterend", tg); depois = tg;
      } else pr.classList.add("bbx-seta");
      var c = String(x.pais || "").toUpperCase(), w = d.createElement("div"); w.className = "bbx";
      w.innerHTML = (c ? '<span class="pf" title="Loja de ' + esc(nomePais(c)) + '">' + bandeira(c) + " " + esc(nomePais(c)) + "</span>" : "") + '<div class="bbx-moq">MOQ: <b>' + (Number(x.moq) > 1 ? Math.floor(Number(x.moq)) : 1) + "</b></div>" + estrelas(x);
      var ac = d.createElement("div"); ac.className = "bbx-acc"; ac.innerHTML = '<button type="button" class="' + (x.eu ? "on" : "") + '" data-bbx-gosto="' + esc(id) + '">' + coracao(x.eu) + " " + (Number(x.gostos) || 0) + '</button>' +
        '<button type="button" aria-label="Partilhar" title="Partilhar" data-bbx-part="' + esc(id) + '"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M14 4.5v4.1C7.6 9.3 4.2 13.2 3 19.5c2.4-3.4 5.8-5 11-5v4.2l7-7.1-7-7.1z"/></svg></button>';
      pr.insertAdjacentElement("beforebegin", w);
      pr.parentNode.appendChild(ac);
    });
    /* ❤️ e a seta ficam sempre na última linha do cartão (depois do MOQ e do resto) */
    cartoes().forEach(function (a) { var ac = a.querySelector(".bbx-acc"); if (ac && ac.nextElementSibling) ac.parentNode.appendChild(ac); });
    if (faltam.length) pedir(faltam);
  }

  function marcar(e) {
    var t = e.target, a = t && t.closest && t.closest("#grelha a.card");
    if (!a || t.closest(".bbx-acc")) return;
    a.classList.add("bbx-toque"); setTimeout(function () { a.classList.remove("bbx-toque"); }, 400);
  }
  d.addEventListener("touchstart", marcar, true);
  d.addEventListener("mousedown", marcar, true);
  /* ❤️ Gosto e ↗ Partilhar (dentro do cartão, sem abrir o produto) */
  d.addEventListener("click", function (e) {
    var g = e.target.closest && e.target.closest("[data-bbx-gosto]"), p = e.target.closest && e.target.closest("[data-bbx-part]");
    if (!g && !p) return;
    e.preventDefault(); e.stopPropagation();
    if (g) return gostar(g);
    partilhar(p.getAttribute("data-bbx-part"));
  }, true);
  async function gostar(b) {
    var id = b.getAttribute("data-bbx-gosto"), t = token();
    if (!t) { location.href = "entrar.html?voltar=" + encodeURIComponent(location.pathname + location.search); return; }
    if (b.__ocupado) return; b.__ocupado = 1;
    try {
      var r = await fetch(SB + "/rest/v1/rpc/bb_gosto", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify({ p_produto: id }) });
      var j = await r.json();
      if (r.ok && j) { if (INFO[id]) { INFO[id].eu = j.gosto; INFO[id].gostos = j.total; guardar(); } b.classList.toggle("on", !!j.gosto); b.innerHTML = coracao(j.gosto) + " " + (Number(j.total) || 0); }
      else toast("Não foi possível guardar o gosto.");
    } catch (x) { toast("Sem ligação. Tente outra vez."); }
    b.__ocupado = 0;
  }
  function partilhar(id) {
    var x = INFO[id] || {}, url = "https://bbabilonia.com/p/" + id;
    var preco = temDesc(x) ? conv(x.price, x.currency) + " (" + (x.desc_nome || "desconto") + " −" + num(x.desc_pct) + "%)" : conv(x.price, x.currency);
    var dados = { title: x.nome || "BBabilônia", text: (x.nome || "Produto") + " · " + preco + " na BBabilônia", url: url };
    if (navigator.share) { navigator.share(dados).catch(function () {}); return; }
    try { navigator.clipboard.writeText(dados.text + "\n" + url).then(function () { toast("🔗 Link copiado. Cole no WhatsApp ou noutra aplicação."); }, function () { prompt("Copie o link:", url); }); }
    catch (e) { toast(url); }
  }
  window.BBCartoes = { partilhar: function (id, info) { if (info) INFO[id] = info; partilhar(id); }, info: INFO, temDesc: temDesc, conv: conv };

  function observar() {
    var g = d.getElementById("grelha");
    if (!g) return setTimeout(observar, 300);
    var t = null;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(aplicar, 40); }).observe(g, { childList: true, subtree: true });
    aplicar();
  }
  observar();
})();
/* (11/12/2026) o antigo moq-cartao.js (MOQ · "Negociável" e descrição) deixou de ser usado: o MOQ vem agora por baixo do país */
