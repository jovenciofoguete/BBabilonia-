/* assistente.js — BBabilônia (11/12/2026): 🤖 Assistente no Atendimento (ajuda.html).
   Responde a perguntas normais sobre a plataforma e mostra os pedidos do próprio cliente.
   Só lê: não decide casos, não cancela, não reembolsa, não muda nada. Casos vão para um agente (Nova conversa).
   Abas junto à caixa de escrever: ❓ Perguntas e 📦 Meus pedidos (fechadas; não ficam por cima do chat). */
(function () {
  if (window.__bbAssistente) return; window.__bbAssistente = 1;
  var d = document;
  function el(i) { return d.getElementById(i); }
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lista(x) { if (typeof x === "string") { try { x = JSON.parse(x); } catch (er) { x = []; } } return Array.isArray(x) ? x : []; }
  function k(x) { return String(x || "").toLowerCase(); }
  function sa(t) { return k(t).normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function dinheiro(v, m) { return Number(v || 0).toLocaleString("pt-PT", { maximumFractionDigits: 2 }) + " " + (m || "MZN"); }
  function data(x) { try { return x ? new Date(x).toLocaleDateString("pt-PT") : ""; } catch (er) { return ""; } }

  var css = d.createElement("style");
  css.textContent =
    "#bb-as{background:var(--papel,#fff);border:1px solid var(--linha,#e3e1db);border-radius:18px;padding:12px;margin-bottom:12px}" +
    "#bb-as .hd{font-weight:800;font-size:15px;margin:2px 2px 10px}#bb-as .hd small{display:block;font-weight:400;color:var(--suave,#6b6f76);font-size:12.5px}" +
    "#bb-as .ms{display:flex;flex-direction:column;gap:8px}" +
    ".as-b,.as-e{max-width:88%;padding:10px 12px;border-radius:14px;font-size:14.5px;line-height:1.45;word-wrap:break-word}" +
    ".as-b{align-self:flex-start;background:var(--fundo,#f3f2ee);border-top-left-radius:4px}.as-b .n{font-size:11.5px;color:#7c3aed;font-weight:800;margin-bottom:3px}" +
    ".as-e{align-self:flex-end;background:#7c3aed;color:#fff;border-top-right-radius:4px}.as-e.p{background:#ede9fe;color:#111}" +
    ".as-b a,.as-b button.lk{color:#7c3aed;font-weight:800;text-decoration:none;border:0;background:none;padding:0;font:inherit;font-weight:800;cursor:pointer;text-align:left}" +
    ".as-p{display:block;border:1px solid var(--linha,#e3e1db);background:var(--papel,#fff);border-radius:10px;padding:7px 9px;margin-top:6px;font-size:13px;color:inherit;text-decoration:none;text-align:left;width:100%;font-family:inherit}" +
    ".as-p b{display:block}.as-t{display:inline-block;font-size:11.5px;font-weight:800;padding:1px 7px;border-radius:8px;background:#dbeafe;color:#1e40af}" +
    ".as-t.ok{background:#d1fae5;color:#065f46}.as-t.am{background:#fef3c7;color:#92400e}.as-t.r{background:#fee2e2;color:#991b1b}.as-t.n{background:#e5e7eb;color:#374151}" +
    "#bb-asb{position:fixed;left:0;right:0;bottom:0;background:var(--papel,#fff);border-top:1px solid var(--linha,#e3e1db);z-index:7;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px))}" +
    "#bb-asb .in{max-width:640px;margin:0 auto}#bb-asb .ab{display:flex;gap:6px;margin-bottom:8px}" +
    "#bb-asb .ab button{border:1.5px solid #c4b5fd;color:#5b21b6;border-radius:10px;padding:6px 10px;font:inherit;font-size:13px;font-weight:800;background:#faf5ff}#bb-asb .ab button.on{background:#7c3aed;color:#fff;border-color:#7c3aed}" +
    "#bb-asb .pn{max-height:45vh;overflow-y:auto;margin-bottom:8px}" +
    "#bb-asb .pn .q{display:flex;justify-content:space-between;width:100%;border:0;border-bottom:1px solid var(--linha,#eee);background:none;padding:11px 4px;font:inherit;font-size:14.5px;font-weight:600;text-align:left;color:inherit}#bb-asb .pn .q:after{content:'›';color:#94a3b8}" +
    "#bb-asb .r{display:flex;gap:8px}#bb-asb input{flex:1;min-width:0;padding:11px 14px;border:2px solid var(--linha,#e3e1db);border-radius:22px;font:inherit;font-size:16px;background:var(--fundo,#f3f2ee);color:inherit}" +
    "#bb-asb .env{width:46px;height:46px;flex:none;border:0;border-radius:50%;background:#7c3aed;color:#fff;font-size:18px}";
  d.head.appendChild(css);

  var PERG = [["pedidos", "📦 Os meus pedidos"], ["pagar", "💳 Como pagar"], ["envio", "🚚 Envio e entrega"], ["reembolso", "↩️ Reembolso e devolução"], ["loja", "🏪 Abrir loja"], ["conta", "👤 A minha conta"], ["agente", "🎧 Falar com um agente"]];
  var PEDIDOS = null, LOJAS = {}, HIST = [], CH = "bb-assistente";

  function utilizador() { try { return typeof window.eu !== "undefined" ? window.eu : null; } catch (er) { return null; } }

  /* ---------- estado do pedido (só leitura) ---------- */
  function pago(p) { return /pago|paid|succeeded|confirmado|retido|liberado/.test(k(p.payment_status)) || /pago|paid/.test(k(p.status)); }
  function cancelado(p) { return /cancel/.test(k(p.status)); }
  function enviado(p) { return /enviad|shipped|transito/.test(k(p.status)); }
  function recebido(p) { return /entregue|recebid|delivered|conclu/.test(k(p.status)) || /entregue|liberado/.test(k(p.escrow_status)); }
  function estado(p) {
    if (p.disputa_estado) return ["⚠️ Em disputa", "r"];
    if (cancelado(p)) return ["Cancelado", "n"];
    if (recebido(p)) return ["✅ Recebido", "ok"];
    if (enviado(p)) return ["🚚 Enviado", ""];
    if (pago(p)) return ["📦 Pago · a aguardar envio", "am"];
    return ["⏳ Pagamento pendente", "am"];
  }
  function nomeDe(p) { var l = lista(p.items), i = l[0] || {}; return (i.nome || i.name || "Produto") + (l.length > 1 ? " +" + (l.length - 1) : (Number(i.qtd) > 1 ? " ×" + i.qtd : "")); }
  function cod(p) { return "#" + String(p.id).slice(0, 8); }
  function cartao(p, botao) {
    var s = estado(p);
    return (botao ? '<button type="button" class="as-p" data-asp="' + e(p.id) + '">' : '<a class="as-p" href="pedidos.html?pedido=' + encodeURIComponent(p.id) + '">') +
      "<b>" + e(cod(p)) + " · " + e(nomeDe(p)) + "</b>" + e(dinheiro(p.total, p.currency)) + ' · <span class="as-t ' + s[1] + '">' + e(s[0]) + "</span>" + (botao ? "</button>" : "</a>");
  }
  async function carregarPedidos() {
    if (PEDIDOS) return PEDIDOS;
    var u = utilizador(); if (!u) return [];
    var r = await sb.from("orders").select("*").order("created_at", { ascending: false }).limit(300);
    var em = k(u.email);
    PEDIDOS = (r.data || []).filter(function (p) { return String(p.customer_id || "") === u.id || k(p.customer_email) === em || String(p.supplier_id || "") === u.id; });
    var ids = PEDIDOS.map(function (p) { return p.supplier_id; }).filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 80);
    if (ids.length) { try { var l = await sb.from("lojas_publicas").select("dono_id,nome").in("dono_id", ids); (l.data || []).forEach(function (x) { LOJAS[String(x.dono_id)] = x.nome; }); } catch (er) {} }
    return PEDIDOS;
  }
  function detalhe(p) {
    var s = estado(p), l = lista(p.items), h = "<b>Pedido " + e(cod(p)) + "</b><br>";
    h += l.length ? l.slice(0, 5).map(function (i) { return "Produto: " + e(i.nome || i.name || "Produto") + " ×" + e(i.qtd || 1); }).join("<br>") + (l.length > 5 ? "<br>… e mais " + (l.length - 5) : "") + "<br>" : "";
    h += "Total: " + e(dinheiro(p.total, p.currency)) + (pago(p) ? " · pago" : "") + "<br>";
    if (LOJAS[String(p.supplier_id)]) h += "Loja: " + e(LOJAS[String(p.supplier_id)]) + "<br>";
    h += "Feito a: " + e(data(p.created_at)) + "<br>Estado: " + e(s[0]);
    var env = p.enviado_em || p.shipped_at; if (enviado(p) && env) h += " a " + e(data(env));
    if (p.transportadora) h += "<br>Transportadora: " + e(p.transportadora);
    if (p.rastreio) h += "<br>Rastreio: " + e(p.rastreio);
    h += "<br><br>";
    if (p.disputa_estado) h += "Este pedido tem uma disputa aberta: o dinheiro fica congelado até a equipa decidir.";
    else if (cancelado(p)) h += "Este pedido foi cancelado.";
    else if (recebido(p)) h += "Já foi recebido. Pode avaliar em Meu Babilônia › Avaliação.";
    else if (enviado(p)) h += "Quando receber, confirme em Meu Babilônia › Enviados · recebimento pendente.";
    else if (pago(p)) h += "O pagamento está feito. Agora o pedido é preparado e enviado; acompanhe as etapas no pedido.";
    else h += "Ainda falta pagar. Abra o pedido para concluir o pagamento.";
    h += '<br><a href="pedidos.html?pedido=' + encodeURIComponent(p.id) + '">Ver o pedido ›</a><br><button type="button" class="lk" data-asag="' + e(p.id) + '">Tem um problema? Falar com um agente ›</button>';
    return h;
  }

  /* ---------- respostas ---------- */
  var AGENTE = '<br><button type="button" class="lk" data-asag="">Falar com um agente ›</button>';
  var R = {
    ola: "Olá! Escreva a sua pergunta, ou toque em ❓ Perguntas. Em 📦 Meus pedidos pode enviar um pedido para ver os detalhes.",
    pagar: "<b>Como pagar na BBabilônia:</b><br>• Moçambique (loja e cliente em Moçambique): <b>M-Pesa</b> — escreve o número e confirma o PIN no telemóvel.<br>• Lojas de fora ou clientes fora de Moçambique: <b>cartão Visa/Mastercard</b> ou <b>cripto</b> (USDT/USDC), útil se no seu país não há divisas.<br>O dinheiro fica retido na BBabilônia até o produto ser verificado e só depois é pago à loja.",
    envio: "<b>Envio e entrega:</b><br>• Moçambique: depois do pagamento, um agente BBabilônia vai buscar e verifica o produto. No chat do pedido recebe o link para pagar o transporte (transportadora, preço e taxa de serviço). Depois de pago, o pedido é enviado.<br>• Lojas de fora: a loja envia e marca o pedido como enviado, com o número de rastreamento.<br>Quando receber, confirme em Meu Babilônia › Enviados · recebimento pendente.",
    reembolso: "<b>Reembolso e devolução:</b><br>Os reembolsos são decididos pela equipa. Se o pedido não chegou, veio errado ou danificado, abra uma disputa no pedido (Meu Babilônia › Disputa e reembolso): o dinheiro fica congelado até haver decisão." + AGENTE,
    loja: "<b>Abrir loja na BBabilônia:</b><br>1. Toque em <b>Meu Babilônia</b> (em baixo, à direita)<br>2. Desça a página<br>3. Toque em <b>Minha loja</b><br>4. Siga as etapas",
    conta: "<b>A minha conta:</b><br>Em <b>Meu Babilônia</b>, toque na ⚙️ (em cima, à direita): perfil, nome, telefone, palavra-passe, e-mail e apagar a conta.<br>Esqueceu a palavra-passe? No ecrã de entrar, toque em <b>Esqueci a palavra-passe</b>.<br>Os produtos guardados estão em Favoritos e Gostei.",
    caso: "Isso é um caso que só a equipa pode tratar. Eu só vejo pedidos e dou informações." + AGENTE,
    nao: "Desculpe, não percebi. Toque em ❓ Perguntas, envie um pedido em 📦 Meus pedidos, ou fale com a equipa." + AGENTE
  };
  var PALAVRAS = [
    ["agente", /\b(agente|humano|pessoa|atendente|operador|falar com)\b/],
    ["caso", /\b(cancela|cancelar|anula|mudar (o|a) (morada|endereco)|alterar pedido|trocar (o|a)|desconto pra mim)\b/],
    ["reembolso", /(reembols|devolu|devolver|dinheiro de volta|disputa|errad|danific|estragad|partid|nao chegou|nunca chegou|falso|burla)/],
    ["loja", /(\bab(rir|ro|re)\b.*\bloja|\bcri(ar|o)\b.*\bloja|minha loja|ter (uma )?loja|vender|vendedor|fornecedor|ser parceiro|anunciar produto)/],
    ["pagar", /(pagar|pagamento|paguei|m-?pesa|e-?mola|cartao|visa|mastercard|cripto|usdt|usdc|divisas)/],
    ["envio", /(envio|enviar|entrega|transporte|transportadora|portes|demora|prazo|quando chega|chegar|rastrei|tracking|recebi|confirmar rece)/],
    ["conta", /(conta|palavra.?passe|senha|e-?mail|perfil|telefone|apagar a conta|entrar|login)/],
    ["pedidos", /(pedido|encomenda|compra|comprei|onde esta)/],
    ["ola", /^(ola|oi|bom dia|boa tarde|boa noite|hello|hi)\b/]
  ];

  async function responder(texto) {
    var t = sa(texto).trim(), m;
    /* pedido pelo código (#a3f9c2e1) */
    if ((m = t.match(/#?\b([0-9a-f]{6,8})\b/))) {
      var l = await carregarPedidos(), p = l.filter(function (x) { return String(x.id).indexOf(m[1]) === 0; })[0];
      if (p) return detalhe(p);
    }
    var tema = null;
    for (var i = 0; i < PALAVRAS.length; i++) if (PALAVRAS[i][1].test(t)) { tema = PALAVRAS[i][0]; break; }
    /* pergunta sobre um produto de um pedido ("quando chega o meu vestido?") */
    if (!tema || tema === "envio" || tema === "pedidos") {
      var ls = await carregarPedidos(), w = t.split(/[^a-z0-9]+/).filter(function (x) { return x.length >= 4; });
      var achado = ls.filter(function (p) { var n = sa(lista(p.items).map(function (i) { return i.nome || i.name || ""; }).join(" ")); return w.some(function (x) { return n.indexOf(x) > -1 || n.indexOf(x.replace(/s$/, "")) > -1; }); });
      if (achado.length === 1) return detalhe(achado[0]);
    }
    if (tema === "agente") { agente(""); return null; }
    if (tema === "pedidos") return await meusPedidos();
    return R[tema || "nao"];
  }
  async function meusPedidos() {
    var l = await carregarPedidos();
    if (!l.length) return "Ainda não tem pedidos.";
    return "Estes são os seus últimos pedidos:" + l.slice(0, 5).map(function (p) { return cartao(p, true); }).join("") + "Toque num pedido para ver os detalhes.";
  }

  /* ---------- conversa ---------- */
  function guardar() { try { sessionStorage.setItem(CH, JSON.stringify(HIST.slice(-40))); } catch (er) {} }
  function ler() { try { HIST = JSON.parse(sessionStorage.getItem(CH) || "[]") || []; } catch (er) { HIST = []; } }
  function desenhar() {
    var b = el("bb-as-ms"); if (!b) return;
    var h = '<div class="as-b"><div class="n">🤖 Assistente BBabilônia</div>Olá! Sou o assistente da BBabilônia. Posso mostrar os seus pedidos e explicar como funciona a plataforma. Escreva a sua pergunta.</div>';
    h += HIST.map(function (x) { return x.de === "eu" ? '<div class="as-e' + (x.p ? " p" : "") + '">' + x.h + "</div>" : '<div class="as-b"><div class="n">🤖 Assistente BBabilônia</div>' + x.h + "</div>"; }).join("");
    b.innerHTML = h;
  }
  function descer() { setTimeout(function () { var b = el("bb-as-ms"); if (b && b.lastElementChild) b.lastElementChild.scrollIntoView({ block: "end", behavior: "smooth" }); }, 30); }
  async function perguntar(texto, htmlEu, pedidoId) {
    HIST.push({ de: "eu", h: htmlEu || e(texto), p: !!pedidoId }); desenhar(); descer();
    var r;
    try {
      if (pedidoId) { var l = await carregarPedidos(); var p = l.filter(function (x) { return String(x.id) === String(pedidoId); })[0]; r = p ? detalhe(p) : "Não encontrei esse pedido."; }
      else r = await responder(texto);
    } catch (er) { r = "Não consegui ver agora. Tente outra vez." + AGENTE; }
    if (r) { HIST.push({ de: "bot", h: r }); guardar(); desenhar(); descer(); } else guardar();
  }
  function agente(pid) { try { ir("ajuda.html?novo=1" + (pid ? "&pedido=" + encodeURIComponent(pid) : "")); } catch (er) { location.href = "ajuda.html?novo=1" + (pid ? "&pedido=" + encodeURIComponent(pid) : ""); } }

  /* ---------- barra de baixo com as abas ---------- */
  var aba = "";
  function barra() {
    var b = el("bb-asb");
    if (!b) {
      b = d.createElement("div"); b.id = "bb-asb";
      b.innerHTML = '<div class="in"><div class="pn" id="bb-as-pn" hidden></div><div class="ab"><button type="button" data-asab="perg">❓ Perguntas</button><button type="button" data-asab="ped">📦 Meus pedidos</button></div>' +
        '<div class="r"><input id="bb-as-tx" type="text" maxlength="300" placeholder="Escreva a sua pergunta…" autocomplete="off"><button type="button" class="env" id="bb-as-env" aria-label="Enviar">➤</button></div></div>';
      d.body.appendChild(b);
      el("bb-as-env").onclick = enviar;
      el("bb-as-tx").onkeydown = function (ev) { if (ev.key === "Enter") { ev.preventDefault(); enviar(); } };
      b.querySelectorAll("[data-asab]").forEach(function (x) { x.onclick = function () { abrirAba(aba === x.dataset.asab ? "" : x.dataset.asab); }; });
    }
    return b;
  }
  async function abrirAba(qual) {
    aba = qual; var pn = el("bb-as-pn");
    el("bb-asb").querySelectorAll("[data-asab]").forEach(function (x) { x.classList.toggle("on", x.dataset.asab === qual); x.textContent = (x.dataset.asab === "perg" ? "❓ Perguntas" : "📦 Meus pedidos") + (x.dataset.asab === qual ? " ▾" : ""); });
    if (!qual) { pn.hidden = true; pn.innerHTML = ""; return; }
    pn.hidden = false;
    if (qual === "perg") pn.innerHTML = PERG.map(function (x) { return '<button type="button" class="q" data-asq="' + x[0] + '">' + e(x[1]) + "</button>"; }).join("");
    else {
      pn.innerHTML = '<div style="padding:10px;color:var(--suave)">A carregar…</div>';
      var l = await carregarPedidos();
      if (aba !== "ped") return;
      pn.innerHTML = l.length ? l.slice(0, 30).map(function (p) { return cartao(p, true); }).join("") : '<div style="padding:10px;color:var(--suave)">Ainda não tem pedidos.</div>';
    }
  }
  function enviar() { var i = el("bb-as-tx"), t = i.value.trim(); if (!t) return; i.value = ""; abrirAba(""); perguntar(t); }

  d.addEventListener("click", function (ev) {
    var q = ev.target.closest && ev.target.closest("[data-asq]"), p = ev.target.closest && ev.target.closest("[data-asp]"), a = ev.target.closest && ev.target.closest("[data-asag]");
    if (q) {
      var x = q.dataset.asq, nome = PERG.filter(function (y) { return y[0] === x; })[0][1]; abrirAba("");
      if (x === "agente") return agente("");
      HIST.push({ de: "eu", h: e(nome) }); desenhar(); descer();
      (x === "pedidos" ? meusPedidos() : Promise.resolve(R[x])).then(function (r) { HIST.push({ de: "bot", h: r }); guardar(); desenhar(); descer(); });
    } else if (p) {
      ev.preventDefault(); var id = p.dataset.asp, ped = (PEDIDOS || []).filter(function (y) { return String(y.id) === String(id); })[0]; abrirAba("");
      if (ped) { var s = estado(ped); perguntar("", "📦 <b>" + e(cod(ped)) + " · " + e(nomeDe(ped)) + "</b><br>" + e(dinheiro(ped.total, ped.currency)) + " · " + e(s[0]), id); }
    } else if (a) { ev.preventDefault(); agente(a.dataset.asag); }
  });

  /* ---------- liga-se à página do Atendimento (só na lista; as conversas com agentes ficam como estão) ---------- */
  function mostrar(on) {
    var b = el("bb-asb"); if (on) barra().hidden = false; else if (b) { b.hidden = true; abrirAba(""); }
    var m = d.querySelector("main"); if (m && on) m.style.paddingBottom = "190px";
  }
  function montar() {
    if (el("bb-as") || !el("app")) return;
    var c = d.createElement("div"); c.id = "bb-as";
    c.innerHTML = '<div class="hd">🤖 Assistente BBabilônia<small>Responde já · só mostra informações e os seus pedidos</small></div><div class="ms" id="bb-as-ms"></div>';
    el("app").insertBefore(c, el("app").firstChild);
    ler(); desenhar(); mostrar(true);
  }
  try {
    var orig = window.verLista, rotaOrig = window.rota;
    window.verLista = async function () { var r = await orig.apply(this, arguments); montar(); return r; };
    window.rota = function () { mostrar(false); return rotaOrig.apply(this, arguments); };
    ["verConversa", "verNovo"].forEach(function (n) { var f = window[n]; if (typeof f === "function") window[n] = function () { mostrar(false); return f.apply(this, arguments); }; });
  } catch (er) {}
  /* se a lista já estava desenhada antes deste ficheiro carregar */
  var t0 = setInterval(function () { var q2 = new URLSearchParams(location.search); if (!q2.get("id") && !q2.get("novo") && el("app") && el("app").querySelector("#bnovo, .tk, .vz") && !el("bb-as") && utilizador()) { montar(); } }, 400);
  setTimeout(function () { clearInterval(t0); }, 8000);
})();
