/* admin-servicos.js — BBabilônia (14/11/2026): painel do dono (administrator.bbabilonia.com)
   Cartão "🛠️ Aluguer, serviços e diversos": o dono vê todos os anúncios (de todos os países) e pode remover;
   abre as mensalidades (atd-servicos.html), muda as taxas (em MT) de cada categoria e das categorias novas por tipo,
   e a moeda, o câmbio e os números de pagamento de cada país. Todo o mundo paga a mensalidade (equivalente na sua moeda);
   sem mensalidade paga o anúncio fica escondido.
   Carregado pelo painel-admin-rececao.js. Não altera painel-admin.html nem os outros cartões. */
(function () {
  if (window.__bbAdmServ) return; window.__bbAdmServ = 1;
  var $ = function (i) { return document.getElementById(i); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function erroSql(e) { var t = String(e && e.message || e); return /function|find|relation|exist/i.test(t) ? "Falta correr o SQL novo (PARTE 16) no Supabase." : t; }
  var L = [], FILTRO = "ativo", MODO = "precos";

  var tent = 0;
  (function arrancar() {
    var g = document.querySelector("#t-inicio .grid");
    if (typeof window.sb === "undefined" || !g || !$("t-extra")) { if (++tent < 120) setTimeout(arrancar, 150); return; }
    if (!$("bb-card-serv")) {
      var a = document.createElement("a");
      a.id = "bb-card-serv"; a.className = "c k6"; a.href = "#"; a.setAttribute("data-x", "servicos");
      a.innerHTML = '<span class="i">🛒</span><b>Marketplace e Serviços</b><span>Anúncios, mensalidades e taxas</span><span id="bb-serv-n" style="display:none;margin-top:6px;font-weight:800"></span>';
      var ref = $("bb-card-lev") || g.querySelector('a[href="admin-agentes.html"]');
      if (ref) ref.insertAdjacentElement("afterend", a); else g.appendChild(a);
      contar();
    }
    /* (17/12/2026) cartão próprio: encomendas do Marketplace (produtos usados), separadas das encomendas gerais */
    if (!$("bb-card-mkped")) {
      var a7 = document.createElement("a");
      a7.id = "bb-card-mkped"; a7.className = "c k6"; a7.href = "atd-marketplace.html";
      a7.innerHTML = '<span class="i">🛒</span><b>Encomendas do Marketplace</b><span>Compras de produtos usados, separadas das encomendas gerais</span>';
      var r7 = $("bb-card-serv"); if (r7) r7.insertAdjacentElement("afterend", a7); else g.appendChild(a7);
    }
    /* (07/12/2026) cartão próprio: onde o dono recebe a mensalidade/anuidade e o destaque dos anúncios */
    if (!$("bb-card-receber")) {
      var a2 = document.createElement("a");
      a2.id = "bb-card-receber"; a2.className = "c k6"; a2.href = "#"; a2.setAttribute("data-x", "receber-anuncios");
      a2.innerHTML = '<span class="i">🏦</span><b>Contas que recebem</b><span>Comissões, dinheiro dos fornecedores, destaque e mensalidade, transporte</span>';   /* (17/12/2026) um só cartão para as 3 contas */
      var r2 = $("bb-card-mkped") || $("bb-card-serv"); if (r2) r2.insertAdjacentElement("afterend", a2); else g.appendChild(a2);
    }
    /* (07/12/2026) cartão próprio: só as comissões da plataforma (vendas de fornecedores de Moçambique e estrangeiros) */
    if (false && !$("bb-card-comissoes")) {   /* (17/12/2026) as comissões passaram para o cartão "🏦 Contas que recebem" */
      var a3 = document.createElement("a");
      a3.id = "bb-card-comissoes"; a3.className = "c k6"; a3.href = "#"; a3.setAttribute("data-x", "comissoes");
      a3.innerHTML = '<span class="i">🏦</span><b>Comissões da plataforma</b><span>Paga-se aqui: a comissão de cada venda — lojas de Moçambique (M-Pesa) e fornecedores estrangeiros (cartão e crypto)</span>';
      var r3 = $("bb-card-receber"); if (r3) r3.insertAdjacentElement("afterend", a3); else g.appendChild(a3);
    }
    /* (07/12/2026) cartão: quem vê as lojas, produtos, anúncios e destaques de Moçambique */
    if (!$("bb-card-vis")) {
      var a6 = document.createElement("a");
      a6.id = "bb-card-vis"; a6.className = "c k6"; a6.href = "admin-visibilidade.html";
      a6.innerHTML = '<span class="i">🌍</span><b>Visibilidade de Moçambique</b><span>Quem vê as lojas, produtos, anúncios e destaques de Moçambique: Todos ou Apenas Moçambique</span>';
      var r6 = $("bb-card-dprecos") || $("bb-card-receber"); if (r6) r6.insertAdjacentElement("afterend", a6); else g.appendChild(a6);
    }
    /* (07/12/2026) cartão: estatísticas da plataforma (comissões, anuidade e mensalidade, anúncio e destaque, transporte) */
    if (!$("bb-card-estat")) {
      var a5 = document.createElement("a");
      a5.id = "bb-card-estat"; a5.className = "c k6"; a5.href = "estatisticas.html";
      a5.innerHTML = '<span class="i">📈</span><b>Estatísticas</b><span>Comissões, anuidade e mensalidade, anúncio e destaque, transporte e taxas</span>';
      var r5 = $("bb-card-dprecos") || $("bb-card-receber"); if (r5) r5.insertAdjacentElement("afterend", a5); else g.appendChild(a5);
    }
    /* (07/12/2026) cartão próprio: preços dos destaques (lojas e aluguer/serviços), cada um na sua caixa */
    if (!$("bb-card-dprecos")) {
      var a4 = document.createElement("a");
      a4.id = "bb-card-dprecos"; a4.className = "c k6"; a4.href = "#"; a4.setAttribute("data-x", "precos-destaque");
      a4.innerHTML = '<span class="i">⭐</span><b>Preços dos destaques</b><span>Preço por dia e alcance: destaque das lojas (produtos) e de aluguer e serviços</span>';
      var r4 = $("bb-card-receber"); if (r4) r4.insertAdjacentElement("afterend", a4); else g.appendChild(a4);
    }
  })();

  async function carregar() {
    var r = await sb.rpc("dono_servicos_lista");
    if (r.error) throw r.error;
    L = r.data || [];
    return L;
  }
  async function contar() {
    try { await carregar(); var n = L.filter(function (x) { return x.estado === "ativo"; }).length, s = $("bb-serv-n");
      if (s) { s.textContent = n + " anúncio(s) ativo(s)"; s.style.display = "block"; } } catch (e) {}
  }

  function pintar() {
    var c = $("serv-l"); if (!c) return;
    var q = ($("serv-q").value || "").toLowerCase().trim();
    var l = L.filter(function (a) {
      if (FILTRO && a.estado !== FILTRO) return false;
      if (!q) return true;
      return [a.titulo, a.categoria, a.pais, a.provincia, a.bairro, a.conta, a.telefone, a.email].join(" ").toLowerCase().indexOf(q) > -1;
    });
    $("serv-t").textContent = l.length + " anúncio(s)";
    c.innerHTML = l.length ? l.map(function (a) {
      var f = (a.fotos || [])[0];
      return '<div class="box" style="display:flex;gap:10px;align-items:flex-start">' + (f ? '<img src="' + esc(f) + '" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:10px;flex:none">' : "") +
        '<div style="flex:1;min-width:0"><b>' + esc(a.titulo) + '</b><div style="font-size:13px;color:#64748b">' + esc(a.categoria) + " · " + esc(a.pais) + " · " + esc(a.provincia) + (a.bairro ? " · " + esc(a.bairro) : "") + "</div>" +
        '<div style="font-size:13px;margin-top:4px">👤 ' + esc(a.conta || "-") + (a.telefone ? " · 📞 " + esc(a.telefone) : "") + (a.whatsapp ? " · 💬 " + esc(a.whatsapp) : "") + (a.email ? " · ✉️ " + esc(a.email) : "") + "</div>" +
        (a.descricao ? '<div style="font-size:13px;margin-top:4px">' + esc(String(a.descricao).slice(0, 140)) + "</div>" : "") +
        '<div style="font-size:12px;color:#94a3b8;margin-top:2px">' + esc(new Date(a.criado_em).toLocaleString("pt-PT")) + (a.estado !== "ativo" ? " · removido" : a.visivel ? ' · <b style="color:#059669">👁️ visível</b>' + (a.valido_ate ? " até " + esc(new Date(a.valido_ate).toLocaleDateString("pt-PT")) : "") : ' · <b style="color:#dc2626">🙈 escondido (mensalidade por pagar)</b>') + "</div>" +
        (a.estado === "ativo" ? '<button class="bt" data-rm="' + esc(a.id) + '" type="button" style="margin-top:8px;background:#dc2626">🗑️ Remover</button>' : "") + "</div></div>";
    }).join("") : '<div class="box" style="text-align:center;color:#64748b">Nenhum anúncio.</div>';
  }

  async function abrir() {
    MODO = "precos";
    var ex = $("t-extra"); if (!ex) return;
    ["t-inicio", "t-produtos", "t-pedidos"].forEach(function (x) { var e = $(x); if (e) e.classList.add("hide"); });
    document.querySelectorAll("#tabs button").forEach(function (b) { b.classList.remove("on"); });
    ex.innerHTML = '<button class="voltar" data-x="voltar">← Voltar ao início</button>' +
      '<div class="box"><b>🛒 Marketplace e Serviços</b><p style="font-size:13px;color:#64748b;margin:6px 0 0">Cada anúncio só é visto no país da conta de quem o publicou. Fica escondido até a mensalidade da categoria ser aprovada (todos os países).</p>' +
      '<div style="display:flex;gap:6px;margin-top:10px"><a class="bt" href="atd-servicos.html" style="flex:1;text-align:center;text-decoration:none;background:#059669">💵 Mensalidades e destaques pagos</a><button class="bt" type="button" id="serv-tx" style="flex:1;background:#7c3aed">🏷️ Preços dos serviços</button></div><div id="serv-taxas"></div>' +
      '<input id="serv-q" placeholder="Pesquisar (título, conta, província, telefone…)" style="margin-top:10px">' +
      '<div class="row" style="display:flex;gap:6px;margin-top:8px"><button class="bt" type="button" data-f="ativo">Ativos</button><button class="bt" type="button" data-f="removido">Removidos</button><button class="bt" type="button" data-f="">Todos</button></div>' +
      '<p style="font-size:13px;margin:8px 0 0" id="serv-t"></p><div class="msg" id="serv-m"></div></div><div id="serv-l"><div class="box">A carregar…</div></div>';
    ex.classList.remove("hide"); window.scrollTo(0, 0);
    $("serv-q").oninput = pintar;
    $("serv-tx").onclick = taxas;
    taxas();   /* (06/12/2026) os preços dos serviços abrem logo */
    try { await carregar(); pintar(); } catch (e) { $("serv-m").textContent = erroSql(e); $("serv-l").innerHTML = ""; }
  }

  function abrirReceber() {
    MODO = "receber";
    var ex = $("t-extra"); if (!ex) return;
    ["t-inicio", "t-produtos", "t-pedidos"].forEach(function (x) { var e = $(x); if (e) e.classList.add("hide"); });
    document.querySelectorAll("#tabs button").forEach(function (b) { b.classList.remove("on"); });
    ex.innerHTML = '<button class="voltar" data-x="voltar">← Voltar ao início</button><div class="box"><b style="font-size:17px">🏦 Contas que recebem</b><p style="font-size:12.5px;color:#64748b;margin:4px 0 0">Cada pagamento vai para a sua conta. As 4 contas têm de ser diferentes.</p><div id="serv-taxas"></div></div>';
    ex.classList.remove("hide"); window.scrollTo(0, 0);
    taxas();
  }

  /* 🏦 Comissões da plataforma: só as contas das comissões; as contas dos anúncios ficam como estão */
  async function abrirComissoes() {
    var ex = $("t-extra"); if (!ex) return;
    ["t-inicio", "t-produtos", "t-pedidos"].forEach(function (x) { var e = $(x); if (e) e.classList.add("hide"); });
    document.querySelectorAll("#tabs button").forEach(function (b) { b.classList.remove("on"); });
    ex.innerHTML = '<button class="voltar" data-x="voltar">← Voltar ao início</button><div class="box" id="com-box"><b>🏦 Comissões da plataforma</b><p style="font-size:13px;margin-top:8px">A carregar…</p></div>';
    ex.classList.remove("hide"); window.scrollTo(0, 0);
    var r = await sb.rpc("bb_contas_receber_ver"), bx = $("com-box");
    if (r.error) { bx.innerHTML = '<b>🏦 Comissões da plataforma</b><p class="msg">' + esc(erroSql(r.error)) + "</p>"; return; }
    var CR = r.data || {}; window.__servCR = CR;
    var MC = CR.mz_comissoes || {}, IC = CR.int_comissoes || {};
    var ci = function (k, v, ph, w) { return '<input data-rc="' + k + '" value="' + esc(v == null ? "" : v) + '" placeholder="' + ph + '" style="margin:4px 0 0' + (w ? ";" + w : "") + '">'; };
    bx.innerHTML = '<b>🏦 Comissões da plataforma</b><div style="font-size:13px;background:#eff6ff;border-radius:10px;padding:8px 10px;margin-top:6px"><b>O que se paga aqui:</b><br>🇲🇿 A comissão de cada venda das lojas de Moçambique (o cliente paga por M-Pesa)<br>🌍 A comissão de cada venda dos fornecedores estrangeiros (o cliente paga por cartão ou crypto)<br><span style="color:#64748b">Mensalidade, anuidade, destaque e anúncios ficam no cartão 💳 Receber dos anúncios.</span></div>' +
      '<div class="box" data-rcbox="com-mpesa" style="margin-top:8px;padding:10px"><b style="font-size:13.5px">🇲🇿 Moçambique · M-Pesa de empresa</b>' +
      '<div style="display:flex;gap:6px">' + ci("mz_comissoes.codigo", MC.codigo, "Código de empresa (ex.: 900900)") + ci("mz_comissoes.nome", MC.nome, "Nome da conta") + "</div>" +
      '<p style="font-size:12px;color:#64748b;margin:4px 0 0">O código tem de estar ligado à aplicação BBabilonia no portal M-Pesa da Vodacom.</p>' +
      '<button class="bt" type="button" data-com-ok style="margin-top:6px">Gravar M-Pesa</button></div>' +
      '<div class="box" data-rcbox="com-banco" style="margin-top:8px;padding:10px"><b style="font-size:13.5px">🌍 Outros países · Banco (SWIFT)</b>' +
      ci("int_comissoes.banco", IC.banco, "Banco") + ci("int_comissoes.titular", IC.titular, "Titular") +
      '<div style="display:flex;gap:6px">' + ci("int_comissoes.conta", IC.conta, "IBAN ou número da conta") + ci("int_comissoes.swift", IC.swift, "SWIFT", "max-width:130px") + "</div>" +
      ci("int_comissoes.moeda", IC.moeda, "Moeda (ex.: USD)") +
      '<p style="font-size:12px;color:#64748b;margin:4px 0 0">Os pagamentos por cartão e crypto ficam ligados a esta conta quando o gateway estiver ativo.</p>' +
      '<button class="bt" type="button" data-com-ok style="margin-top:6px">Gravar banco</button></div>';
  }

  /* (07/12/2026) ⭐ preço do destaque dos anúncios: preço por dia, aumento, alcance e a barra como o publicador vê */
  function unidD(d, a) { return Math.floor(d / 5) * 5 * (1 + (Number(a) || 0) / 100) + (d % 5); }
  function caixaDestaque(c) {
    if (!c) return '<div class="box" style="margin-top:12px;padding:10px"><b>⭐ Destaque de aluguer e serviços</b><p class="msg">Não foi possível ler os preços.</p></div>';
    var f = function (id, v, l, st) { return '<label style="display:block;font-size:12.5px;font-weight:700;margin-top:6px">' + l + '</label><input id="' + id + '" type="number" min="0" step="' + (st || "any") + '" value="' + esc(v == null ? "" : v) + '" style="margin:4px 0 0">'; };
    return '<div class="box" id="dst-box" style="margin-top:14px;padding:10px"><b style="font-size:15px">🛠️ Destaque de aluguer e serviços</b>' +
      '<p style="font-size:12.5px;color:#64748b;margin:4px 0 0">Para cada anúncio de aluguer, venda ou serviços. O publicador escolhe os dias na barra e vê o preço e o alcance. Nos outros países converte pelo câmbio.</p>' +
      f("dst-mt", c.preco_dia_mt, "Preço por dia (MTS)") + f("dst-alc", c.alcance_dia, "Alcance por dia (pessoas)", "1") +
      f("dst-aum", c.aumento, "Aumento a cada 5 dias seguidos (%)") + f("dst-max", c.max_dias, "Máximo de dias na barra", "1") +
      '<div style="background:#fff7ed;border-radius:12px;padding:10px;margin-top:10px"><b style="font-size:13px">Como o publicador vê:</b>' +
      '<input id="dst-barra" type="range" min="1" max="' + esc(c.max_dias || 30) + '" value="' + Math.min(7, c.max_dias || 30) + '" style="width:100%;margin:8px 0 0;padding:0;border:0">' +
      '<div id="dst-ver" style="font-size:14px;font-weight:800;color:#c2410c"></div></div>' +
      '<button class="bt" type="button" id="dst-ok" style="margin-top:8px">Gravar destaque</button><p class="msg" id="dst-m"></p></div>';
  }
  function caixaDestaqueLojas(c) {
    if (!c) return '<div class="box" style="margin-top:12px;padding:10px"><b>🏪 Destaque das lojas (produtos)</b><p class="msg">Não foi possível ler os preços.</p></div>';
    var f = function (id, v, l, st) { return '<label style="display:block;font-size:12.5px;font-weight:700;margin-top:6px">' + l + '</label><input id="' + id + '" type="number" min="0" step="' + (st || "any") + '" value="' + esc(v == null ? "" : v) + '" style="margin:4px 0 0">'; };
    return '<div class="box" id="dpl-box" style="margin-top:12px;padding:10px"><b style="font-size:15px">🏪 Destaque das lojas (produtos)</b>' +
      '<p style="font-size:12.5px;color:#64748b;margin:4px 0 0">Para cada produto das lojas. As lojas de Moçambique pagam em MZN (M-Pesa); as lojas estrangeiras em USD (cartão).</p>' +
      f("dpl-mzn", c.preco_dia_mzn, "Preço por dia em Moçambique (MZN)") + f("dpl-usd", c.preco_dia_usd, "Preço por dia para estrangeiros (USD)") +
      f("dpl-alc", c.alcance_dia, "Alcance por dia (pessoas)", "1") + f("dpl-aum", c.aumento_5dias == null ? 50 : c.aumento_5dias, "Aumento a cada 5 dias seguidos (%)") + f("dpl-max", c.max_dias, "Máximo de dias na barra", "1") +
      '<input type="hidden" id="dpl-ins" value="' + esc(c.instrucoes_estrangeiro || "") + '">' +
      '<div style="background:#eff6ff;border-radius:12px;padding:10px;margin-top:10px"><b style="font-size:13px">Como a loja vê:</b>' +
      '<input id="dpl-barra" type="range" min="1" max="' + esc(c.max_dias || 30) + '" value="' + Math.min(7, c.max_dias || 30) + '" style="width:100%;margin:8px 0 0;padding:0;border:0">' +
      '<div id="dpl-ver" style="font-size:14px;font-weight:800;color:#1d4ed8"></div></div>' +
      '<button class="bt" type="button" id="dpl-ok" style="margin-top:8px">Gravar destaque das lojas</button><p class="msg" id="dpl-m"></p></div>';
  }
  function verLojas() {
    var v = $("dpl-ver"), b = $("dpl-barra"); if (!v || !b) return;
    var mz = Number($("dpl-mzn").value) || 0, us = Number($("dpl-usd").value) || 0, alc = Number($("dpl-alc").value) || 0, aum = Number($("dpl-aum").value) || 0, mx = parseInt($("dpl-max").value, 10) || 1;
    b.max = mx; if (Number(b.value) > mx) b.value = mx;
    var d = Number(b.value), u = unidD(d, aum);
    v.innerHTML = d + (d === 1 ? " dia" : " dias") + " · 🇲🇿 " + Math.ceil(u * mz).toLocaleString("pt-PT") + " MZN · 🌍 " + (Math.round(u * us * 100) / 100).toLocaleString("pt-PT") + " USD<br>≈ " + Math.round(u * alc).toLocaleString("pt-PT") + " pessoas";
  }
  async function abrirDestaques() {
    var ex = $("t-extra"); if (!ex) return;
    ["t-inicio", "t-produtos", "t-pedidos"].forEach(function (x) { var e = $(x); if (e) e.classList.add("hide"); });
    document.querySelectorAll("#tabs button").forEach(function (b) { b.classList.remove("on"); });
    ex.innerHTML = '<button class="voltar" data-x="voltar">← Voltar ao início</button><div class="box" id="dpr"><b>⭐ Preços dos destaques</b><p style="font-size:13px;margin-top:8px">A carregar…</p></div>';
    ex.classList.remove("hide"); window.scrollTo(0, 0);
    var r1 = await sb.rpc("destaque_config_ler"), r2 = await sb.rpc("servicos_destaque_config_ler");
    $("dpr").innerHTML = '<b>⭐ Preços dos destaques</b><p style="font-size:12.5px;color:#64748b;margin:4px 0 0">Cada destaque tem os seus preços. O dinheiro vai para o cartão 💳 Receber dos anúncios.</p>' +
      caixaDestaqueLojas(r1.error ? null : r1.data) + caixaDestaque(r2.error ? null : r2.data);
    verLojas(); verDestaque();
  }
  function verDestaque() {
    var b = $("dst-barra"); if (!b) return;
    var mt = Number($("dst-mt").value) || 0, alc = Number($("dst-alc").value) || 0, aum = Number($("dst-aum").value) || 0, mx = parseInt($("dst-max").value, 10) || 1;
    b.max = mx; if (Number(b.value) > mx) b.value = mx;
    var d = Number(b.value), u = unidD(d, aum);
    $("dst-ver").textContent = d + (d === 1 ? " dia" : " dias") + " · " + Math.ceil(u * mt).toLocaleString("pt-PT") + " MTS · ≈ " + Math.round(u * alc).toLocaleString("pt-PT") + " pessoas";
  }
  document.addEventListener("input", function (e) { if (!e.target || !e.target.closest) return; if (e.target.closest("#dst-box")) verDestaque(); if (e.target.closest("#dpl-box")) verLojas(); });

  /* 🏷️ taxas: cada categoria e as categorias novas por tipo (serviço, venda, aluguer, lugar fixo) */
  async function taxas() {
    var c = $("serv-taxas"); if (!c) return;
    if (c.innerHTML) { c.innerHTML = ""; return; }
    c.innerHTML = '<p style="font-size:13px;margin-top:8px">A carregar…</p>';
    var r = await sb.rpc("dono_servicos_taxas");
    if (r.error) { c.innerHTML = '<p class="msg">' + esc(erroSql(r.error)) + "</p>"; return; }
    /* (06/12/2026) cada serviço com o seu botão Ativo: ligado cobra a taxa; desligado fica grátis (a taxa fica guardada) */
    var d = r.data || {}, linha = function (rot, attr, v, ativo) {
      var tg = ativo === undefined ? "" : '<label title="Ativo" style="flex:none;position:relative;width:46px;height:26px;margin:0;cursor:pointer"><input type="checkbox" data-tx-at ' + attr + (ativo ? " checked" : "") + ' style="opacity:0;width:0;height:0;position:absolute">' +
        '<i data-tg-f style="position:absolute;top:0;right:0;bottom:0;left:0;border-radius:26px;transition:background .15s;background:' + (ativo ? "#16a34a" : "#cbd5e1") + '"></i><i data-tg-b style="position:absolute;width:20px;height:20px;top:3px;transition:left .15s;left:' + (ativo ? "23px" : "3px") + ';border-radius:50%;background:#fff;box-shadow:0 1px 3px #0003"></i></label>';
      return '<div data-tx-ln style="display:flex;gap:6px;align-items:center;border-top:1px solid #eee;padding:6px 0' + (ativo === false ? ";opacity:.55" : "") + '"><span style="flex:1;font-size:13.5px">' + rot + (ativo === undefined ? "" : ' <small data-tx-gr style="color:#64748b' + (ativo === false ? "" : ";display:none") + '">(grátis)</small>') + '</span><input type="number" min="0" value="' + esc(v) + '" style="width:90px;margin:0" ' + attr + '><span style="font-size:12px">MTS</span><button class="bt" type="button" data-tx-ok style="width:auto;margin:0;padding:8px 10px">Gravar</button>' + tg + '</div>';
    };
    /* (06/12/2026) um preço por pacote (Serviços, Aluguer, Venda); só o que não é de pacote (ex.: Namoro) tem preço próprio */
    var gs = {}, ord = [];
    (d.categorias || []).filter(function (k) { return !k.pacote; }).forEach(function (k) { if (!gs[k.grupo]) { gs[k.grupo] = []; ord.push(k.grupo); } gs[k.grupo].push(k); });
    var PKI = { servico: ["🛠️", "todas as prestações de serviços e lugares fixos (mecânico, lavagem, barbearia, salão…)"], aluguer: ["🔑", "tudo o que é aluguer (casa, terreno, máquina, carro…)"], venda: ["🏷️", "vender produtos usados (carros, eletrónicos, eletrodomésticos e mobília)"] };
    var linhaPk = function (p) {
      if (p.tipo === "aluguer") return "";   /* (17/12/2026) Marketplace e Serviços: sem aluguer */
      var ic = PKI[p.tipo] || ["", ""];
      /* mensalidade e anuidade escritas pelo dono */
      var h = linha('<b>' + ic[0] + " Pacote " + esc(p.tipo === "venda" ? "Produtos usados" : p.nome) + '</b><br><small style="color:#64748b">' + esc(ic[1]) + "</small>", 'data-pk="' + esc(p.tipo) + '"', p.taxa, p.ativo === true);
      return h.replace('<span style="font-size:12px">MTS</span>', '<span style="font-size:12px">MTS/mês</span><input type="number" min="0" data-pk-ano value="' + esc(p.taxa_ano == null ? "" : p.taxa_ano) + '" placeholder="Ano" style="width:90px;margin:0"><span style="font-size:12px">MTS/ano</span>').replace('<div data-tx-ln style="display:flex;', '<div data-tx-ln style="display:flex;flex-wrap:wrap;');
    };
    var rp = await sb.rpc("dono_servicos_paises"), PS = rp.error ? [] : (rp.data || []);
    var rg = await sb.rpc("dono_servicos_global"), GL = rg.error ? [] : (rg.data || []);
    var rr = await sb.rpc("bb_contas_receber_ver"), CR = rr.error ? {} : (rr.data || {});   /* as mesmas contas que o M-Pesa automático usa ("planos") */
    window.__servCR = CR;
    var rv = await sb.rpc("dono_servicos_recebido"), RV = rv.error ? [] : (rv.data || []);
    var formGlobal = function (g) {
      var cr = /USDC|USDT/i.test(g.moeda);
      return '<div class="box" data-glbox data-id="' + esc(g.id) + '" style="margin-top:8px;padding:10px"><b style="font-size:13.5px">' + esc(g.nome) + "</b>" +
        '<input data-gl="numero" value="' + esc(g.numero || "") + '" placeholder="' + (cr ? "Endereço da carteira USDC" : "Conta / IBAN / número para receber USD") + '" style="margin:4px 0 0">' +
        '<div style="display:flex;gap:6px"><input data-gl="recetor" value="' + esc(g.recetor || "") + '" placeholder="' + (cr ? "Rede (ex.: Polygon, Tron, Ethereum)" : "Nome de quem recebe") + '" style="margin:4px 0 0">' +
        '<input data-gl="cambio" value="' + esc(g.cambio) + '" placeholder="1 MT = ? ' + esc(g.moeda) + '" style="margin:4px 0 0;max-width:120px"></div>' +
        '<button class="bt" type="button" data-gl-ok style="margin-top:6px">Gravar ' + esc(g.nome) + "</button></div>";
    };
    var inp = function (k, v, ph) { return '<input data-pp="' + k + '" value="' + esc(v == null ? "" : v) + '" placeholder="' + ph + '" style="margin:4px 0 0">'; };
    /* (07/12/2026) Pagamento por país: escolher o país na lista e pôr os meios onde o dono recebe (só anúncios) */
    var PAISES = [["TZ","Tanzânia","TZS"],["ZA","África do Sul","ZAR"],["AO","Angola","AOA"],["MW","Malawi","MWK"],["ZM","Zâmbia","ZMW"],["ZW","Zimbabué","USD"],["SZ","Essuatíni","SZL"],["BW","Botswana","BWP"],["NA","Namíbia","NAD"],["LS","Lesoto","LSL"],["KE","Quénia","KES"],["UG","Uganda","UGX"],["RW","Ruanda","RWF"],["CD","RD Congo","CDF"],["NG","Nigéria","NGN"],["GH","Gana","GHS"],["PT","Portugal","EUR"],["BR","Brasil","BRL"],["CN","China","CNY"],["AE","Emirados Árabes","AED"],["IN","Índia","INR"],["GB","Reino Unido","GBP"],["US","Estados Unidos","USD"]];
    var nomePais = function (c) { var x = PAISES.filter(function (k) { return k[0] === c; })[0]; return x ? x[1] : c; };
    var formPais = function (p) {
      p = p || {};
      var ops = PAISES.slice(); if (p.pais && !PAISES.some(function (k) { return k[0] === p.pais; })) ops.unshift([p.pais, p.pais, p.moeda || ""]);
      var tem = p.meio1_numero || p.meio2_numero;
      return '<div class="box" data-ppbox data-orig="' + esc(p.pais || "") + '" style="margin-top:8px;padding:10px">' +
        '<select data-pp="pais" style="margin:0">' + (p.pais ? "" : '<option value="">Escolha o país…</option>') + ops.map(function (k) { return '<option value="' + k[0] + '" data-moeda="' + k[2] + '"' + (k[0] === p.pais ? " selected" : "") + ">" + esc(k[1]) + "</option>"; }).join("") + "</select>" +
        '<div style="display:flex;gap:6px">' + inp("moeda", p.moeda, "Moeda") + inp("cambio", p.cambio, "1 MT = ? (câmbio)") + "</div>" +
        '<div style="display:flex;gap:6px">' + inp("meio1_nome", p.meio1_nome, "Meio 1 (ex.: M-Pesa TZ)") + inp("meio1_numero", p.meio1_numero, "Número / conta") + inp("meio1_recetor", p.meio1_recetor, "Nome de quem recebe") + "</div>" +
        '<div style="display:flex;gap:6px">' + inp("meio2_nome", p.meio2_nome, "Meio 2 (opcional)") + inp("meio2_numero", p.meio2_numero, "Número / conta") + inp("meio2_recetor", p.meio2_recetor, "Nome de quem recebe") + "</div>" +
        (p.pais ? '<p style="font-size:12.5px;margin:6px 0 0;font-weight:700;color:' + (tem ? "#166534" : "#64748b") + '">' + (tem ? "✅ " + esc(nomePais(p.pais)) + " paga a mensalidade, a anuidade e o destaque por " + esc([p.meio1_nome, p.meio2_nome].filter(Boolean).join(" ou ")) + "." : "Sem meios gravados: paga por cartão.") + "</p>" : "") +
        '<div style="display:flex;gap:6px"><button class="bt" type="button" data-pp-ok style="margin-top:6px">Gravar</button>' + (p.pais ? '<button class="bt" type="button" data-pp-rm="' + esc(p.pais) + '" style="margin-top:6px;background:#fff;color:#dc2626;border:1.5px solid #fecaca">🗑️ Tirar país</button>' : "") + "</div></div>";
    };
    var ri = function (k, v, ph, w) { return '<input data-rc="' + k + '" value="' + esc(v == null ? "" : v) + '" placeholder="' + ph + '" style="margin:4px 0 0' + (w ? ";" + w : "") + '">'; };
    var usdRow = GL.filter(function (g) { return /^USD$/i.test(g.moeda); })[0];
    var MP = CR.mz_planos || {}, IP = CR.int_planos || {};
    window.__servFormPais = formPais;
    /* (17/12/2026) 🏦 Contas que recebem: 3 botões lado a lado (Comissões · Destaque e mensalidade · Transporte),
       cada conta com M-Pesa de empresa, e-Mola e conta bancária. "planos" = destaque e mensalidade (a mesma que o M-Pesa já usa). */
    var CTS = [["comissoes", "🏦", "Comissões da plataforma", "Entra aqui só o que é da plataforma: a comissão de cada venda das lojas e do Marketplace passa sozinha da conta Dinheiro dos fornecedores.", "Comissões"],
      ["fornecedores", "👜", "Dinheiro dos fornecedores", "Entra aqui o que o cliente paga pelos produtos (lojas e Marketplace). A comissão passa sozinha para a conta das Comissões; o resto fica para pagar ao fornecedor.", "Dinheiro dos fornecedores"],
      ["planos", "⭐", "Destaque e mensalidade", "Paga-se aqui: destaques das lojas e do Marketplace e Serviços; mensalidade, anuidade e Pro das lojas; mensalidade e anuidade do Marketplace e Serviços.", "Destaque e mensalidade"],
      ["transporte", "🚚", "Transporte", "Paga-se aqui: o transporte das encomendas e do Marketplace.", "Transporte"]];
    var TAB = window.__ctTab || "comissoes";
    var rpc0 = await sb.rpc("mk_taxa"), PCTX = rpc0.error ? 6 : (Number(rpc0.data) || 0);
    var exemplo = function () {
      var t = Math.ceil(1000 * (1 + PCTX / 100)), n = function (v) { return Number(v).toLocaleString("pt-PT"); }, l = function (a, b) { return '<div style="display:flex;justify-content:space-between;margin-top:4px;font-size:13px"><span>' + a + "</span><b>" + b + "</b></div>"; };
      return '<div style="border-top:1px solid #eef2f7;margin-top:10px;padding-top:8px"><b style="font-size:13.5px">Exemplo: o cliente paga ' + n(t) + " MZN</b>" +
        l("👜 Entra em Dinheiro dos fornecedores", n(t)) + l("🏦 Passa sozinho para Comissões (" + PCTX + "%)", n(t - 1000)) + l("👜 Fica para pagar ao fornecedor", n(1000)) + "</div>";
    };
    var caixaConta = function (x) {
      var k = x[0], M = CR["mz_" + k] || {}, I = CR["int_" + k] || {}, ln = function (a) { return '<div style="display:flex;gap:6px">' + a + "</div>"; };
      var sub = function (t) { return '<div style="font-size:12.5px;font-weight:800;margin:10px 0 0">' + t + "</div>"; };
      return '<div class="box" data-ctbox="' + k + '" style="margin-top:8px;padding:10px' + (k === TAB ? "" : ";display:none") + '"><b style="font-size:15px">' + x[1] + " " + esc(x[2]) + '</b><p style="font-size:12.5px;color:#475569;margin:3px 0 0">' + esc(x[3]) + "</p>" +
        sub("🇲🇿 M-Pesa de empresa") + ln(ri("mz_" + k + ".codigo", M.codigo, "Código de empresa") + ri("mz_" + k + ".nome", M.nome, "Nome da conta")) +
        sub("🇲🇿 e-Mola") + ln(ri("mz_" + k + ".emola_numero", M.emola_numero, "Número / código e-Mola") + ri("mz_" + k + ".emola_nome", M.emola_nome, "Nome da conta")) +
        sub("🌍 Outros países · Conta bancária") + ln(ri("int_" + k + ".banco", I.banco, "Banco") + ri("int_" + k + ".titular", I.titular, "Titular")) +
        ln(ri("int_" + k + ".conta", I.conta, "IBAN / conta") + ri("int_" + k + ".swift", I.swift, "SWIFT", "max-width:110px")) +
        (k === "planos" && usdRow ? '<div style="display:flex;gap:6px;align-items:center;margin-top:6px"><span style="font-size:12.5px;color:#64748b;flex:1">Câmbio para mostrar o preço em dólares</span><input data-usd="' + esc(usdRow.id) + '" data-num="' + esc(usdRow.numero || "") + '" data-rec="' + esc(usdRow.recetor || "") + '" value="' + esc(usdRow.cambio == null ? "" : usdRow.cambio) + '" placeholder="1 MT = ? USD" style="margin:0;max-width:120px"></div>' : "") +
        (k === "fornecedores" ? exemplo() : "") +
        '<div style="display:flex;align-items:center;gap:8px;margin-top:8px"><button class="bt" type="button" data-ct-ok="' + k + '" style="margin:0">Gravar</button><span data-ct-m style="font-size:12.5px;font-weight:700"></span></div></div>';
    };
    var caixaReceber =
      '<div style="display:flex;gap:6px;margin-top:10px">' + CTS.map(function (x) { var on = x[0] === TAB; return '<button type="button" data-ct-tab="' + x[0] + '" style="flex:1;border:1.5px solid ' + (on ? "#111" : "#e2e8f0") + ";background:" + (on ? "#111" : "#fff") + ";color:" + (on ? "#fff" : "#111") + ';border-radius:12px;padding:8px 3px;font-weight:800;font-size:11.5px;line-height:1.3;margin:0">' + x[1] + "<br>" + esc(x[4]) + "</button>"; }).join("") + "</div>" +
      CTS.map(caixaConta).join("") +
      '<details class="box" style="margin-top:10px;padding:10px"><summary style="font-weight:800;font-size:14px;cursor:pointer">📊 Quanto entrou em cada conta</summary>' +
      (RV.length ? RV.map(function (x) { return '<div style="display:flex;gap:8px;padding:6px 0;border-bottom:1px solid #eef2f7;font-size:13px"><span style="flex:1"><b>' + esc(x.tipo) + "</b>" + (x.numero ? " · " + esc(x.numero) : "") + (x.nome ? '<br><small style="color:#64748b">' + esc(x.nome) + "</small>" : "") + "</span><span><b>" + esc(Number(x.total).toLocaleString("pt-PT")) + " " + esc(x.moeda || "") + '</b><br><small style="color:#64748b">' + x.pagamentos + " pagamento(s)</small></span></div>"; }).join("") : '<p style="font-size:13px;color:#64748b;margin:6px 0 0">Ainda não entrou nada.</p>') + "</details>";
    /* (06/12/2026) os preços de cada serviço (com o botão Ativo) aparecem primeiro; os meios de pagamento por país ficam por baixo */
    if (MODO !== "receber") { c.innerHTML = '<div style="margin-top:10px"><b style="font-size:15px">📦 Preço de cada pacote (MTS por mês)</b><p style="font-size:12.5px;color:#64748b;margin:4px 0 6px">Quem paga um pacote publica tudo desse pacote. Escreva a mensalidade e a anuidade e toque em Gravar. Botão Ativo ligado: cobra. Desligado: fica grátis.</p><div style="display:flex;gap:6px;margin:0 0 8px"><button class="bt" type="button" data-tx-todos="1" style="flex:1;margin:0;background:#16a34a">✅ Ligar todos</button><button class="bt" type="button" data-tx-todos="0" style="flex:1;margin:0;background:#64748b">⛔ Desligar todos</button></div>' +
      (d.pacotes || []).map(linhaPk).join("") +
      (ord.length ? '<b style="display:block;font-size:14px;margin-top:12px">Fora dos pacotes</b>' : "") +
      ord.map(function (g) { return '<b style="display:block;font-size:14px;margin-top:12px">' + esc(g) + "</b>" + gs[g].map(function (k) { return linha(esc(k.nome) + (k.nova ? ' <small style="color:#7c3aed">(nova)</small>' : ""), 'data-cat="' + k.id + '"', k.taxa, k.ativo !== false); }).join(""); }).join("") +
      '<p class="msg" id="serv-tx-m"></p></div>'; return; }
    c.innerHTML = caixaReceber + '<details class="box" style="margin-top:10px;padding:10px"><summary style="font-weight:800;font-size:14px;cursor:pointer">🌍 Pagamento por país</summary>' + '<div><p style="font-size:12.5px;color:#64748b;margin:4px 0 0">Escolha o país e ponha os meios onde recebe. Nesse país, a mensalidade/anuidade e o destaque dos serviços e aluguer passam a ser pagos por estes meios (com comprovativo). O resto continua por cartão.</p>' +
      PS.map(formPais).join("") + '<div id="serv-pp-novo"></div><button class="bt" type="button" data-pp-add style="width:100%;margin-top:8px;background:#fff3e8;color:#c2410c;border:2px dashed #ff6a00">＋ Acrescentar país</button></div></details>';
  }

  /* botão Ativo de cada serviço: muda só a linha, sem voltar a carregar a lista */
  function pintarLinha(ln, ativo) {
    var at = ln.querySelector("[data-tx-at]"); if (!at) return;
    at.checked = ativo;
    ln.style.opacity = ativo ? "" : ".55";
    var f = ln.querySelector("[data-tg-f]"), b = ln.querySelector("[data-tg-b]"), g = ln.querySelector("[data-tx-gr]");
    if (f) f.style.background = ativo ? "#16a34a" : "#cbd5e1";
    if (b) b.style.left = ativo ? "23px" : "3px";
    if (g) g.style.display = ativo ? "none" : "";
  }
  /* (07/12/2026) ao escolher o país, a moeda aparece sozinha */
  document.addEventListener("change", function (e) {
    var sl = e.target.closest && e.target.closest('#serv-taxas select[data-pp="pais"]'); if (!sl) return;
    var o = sl.options[sl.selectedIndex], m = sl.closest("[data-ppbox]").querySelector('[data-pp="moeda"]');
    if (o && m && o.getAttribute("data-moeda")) m.value = o.getAttribute("data-moeda");
  });
  document.addEventListener("change", async function (e) {
    var at = e.target && e.target.closest ? e.target.closest("#serv-taxas [data-tx-at]") : null; if (!at) return;
    var ln = at.closest("[data-tx-ln]"), quer = at.checked;
    pintarLinha(ln, quer); at.disabled = true;
    var rr = at.getAttribute("data-pk") ? await sb.rpc("dono_servicos_pacote", { p_tipo: at.getAttribute("data-pk"), p_taxa: null, p_ativo: quer, p_taxa_ano: null })
      : await sb.rpc("dono_servicos_cobrar", { p_categoria: Number(at.getAttribute("data-cat")), p_ativo: quer });
    at.disabled = false;
    if (rr.error) { pintarLinha(ln, !quer); alert(erroSql(rr.error)); }
  });
  document.addEventListener("click", async function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var x = t.closest('[data-x="servicos"]');
    if (x) { e.preventDefault(); abrir(); return; }
    var xd = t.closest('[data-x="precos-destaque"]');
    if (xd) { e.preventDefault(); abrirDestaques(); return; }
    var lok = t.closest("#dpl-ok");
    if (lok) {
      var lm = $("dpl-m"); lm.className = "msg"; lm.textContent = ""; lok.disabled = true;
      var rl = await sb.rpc("destaque_config_guardar", { p_mzn: Number($("dpl-mzn").value), p_usd: Number($("dpl-usd").value), p_alcance: parseInt($("dpl-alc").value, 10), p_max: parseInt($("dpl-max").value, 10), p_instr: $("dpl-ins").value, p_aum: Number($("dpl-aum").value) });
      lok.disabled = false;
      if (rl.error) { lm.textContent = erroSql(rl.error); return; }
      lm.className = "msg ok"; lm.textContent = "✅ Gravado."; return;
    }
    var dok = t.closest("#dst-ok");
    if (dok) {
      var dm = $("dst-m"); dm.className = "msg"; dm.textContent = ""; dok.disabled = true;
      var rd = await sb.rpc("servicos_destaque_config_gravar", { p_mt: Number($("dst-mt").value), p_aum: Number($("dst-aum").value), p_alc: parseInt($("dst-alc").value, 10), p_max: parseInt($("dst-max").value, 10) });
      dok.disabled = false;
      if (rd.error) { dm.textContent = erroSql(rd.error); return; }
      dm.className = "msg ok"; dm.textContent = "✅ Gravado."; return;
    }
    var xc = t.closest('[data-x="comissoes"]');
    if (xc) { e.preventDefault(); abrirComissoes(); return; }
    var com = t.closest("#com-box [data-com-ok]");
    if (com) {
      var cb3 = com.closest("[data-rcbox]"), cr3 = JSON.parse(JSON.stringify(window.__servCR || {}));
      ["mz_planos", "int_planos", "mz_comissoes", "int_comissoes"].forEach(function (k) { cr3[k] = cr3[k] || {}; });
      cb3.querySelectorAll("[data-rc]").forEach(function (x) { var k = x.getAttribute("data-rc").split("."); cr3[k[0]][k[1]] = x.value.trim(); });
      if (cr3.mz_comissoes.codigo && cr3.mz_comissoes.codigo === cr3.mz_planos.codigo) { alert("A conta M-Pesa das comissões tem de ser diferente da conta dos anúncios."); return; }
      var c1 = String(cr3.int_comissoes.conta || "").replace(/\s/g, "").toUpperCase(), c2 = String(cr3.int_planos.conta || "").replace(/\s/g, "").toUpperCase();
      if (c1 && c1 === c2) { alert("A conta bancária das comissões tem de ser diferente da conta dos anúncios."); return; }
      com.disabled = true; var rz = await sb.rpc("bb_contas_receber_definir", { p: cr3 }); com.disabled = false;
      if (rz.error) { alert(erroSql(rz.error)); return; }
      window.__servCR = cr3; var t1 = com.textContent; com.textContent = "✓ Gravado"; setTimeout(function () { com.textContent = t1; }, 1500); return;
    }
    /* (17/12/2026) 🏦 Contas que recebem: botões das 3 contas e Gravar de cada uma */
    var ctb = t.closest("#serv-taxas [data-ct-tab]");
    if (ctb) {
      var tk = ctb.getAttribute("data-ct-tab"); window.__ctTab = tk;
      document.querySelectorAll("#serv-taxas [data-ct-tab]").forEach(function (b) { var on = b === ctb; b.style.background = on ? "#111" : "#fff"; b.style.color = on ? "#fff" : "#111"; b.style.borderColor = on ? "#111" : "#e2e8f0"; });
      document.querySelectorAll("#serv-taxas [data-ctbox]").forEach(function (x) { x.style.display = x.getAttribute("data-ctbox") === tk ? "" : "none"; });
      return;
    }
    var cto = t.closest("#serv-taxas [data-ct-ok]");
    if (cto) {
      var cbx = cto.closest("[data-ctbox]"), cm = cbx.querySelector("[data-ct-m]"), sk = cto.getAttribute("data-ct-ok"), crx = JSON.parse(JSON.stringify(window.__servCR || {}));
      var SIT = ["planos", "comissoes", "transporte", "fornecedores"], NOME = { planos: "Destaque e mensalidade", comissoes: "Comissões da plataforma", transporte: "Transporte", fornecedores: "Dinheiro dos fornecedores" };
      SIT.forEach(function (k) { crx["mz_" + k] = crx["mz_" + k] || {}; crx["int_" + k] = crx["int_" + k] || {}; });
      cbx.querySelectorAll("[data-rc]").forEach(function (x) { var kk = x.getAttribute("data-rc").split("."); crx[kk[0]][kk[1]] = x.value.trim(); });
      cm.style.color = "#dc2626"; cm.textContent = "";
      var limpo = function (v) { return String(v || "").replace(/\s/g, "").toUpperCase(); };
      var igual = function (pre, campo) { var v = limpo(crx[pre + sk][campo]); if (!v) return ""; var o = SIT.filter(function (k) { return k !== sk && limpo(crx[pre + k][campo]) === v; })[0]; return o ? NOME[o] : ""; };
      var rep = igual("mz_", "codigo"), qual = "O M-Pesa";
      if (!rep) { rep = igual("mz_", "emola_numero"); qual = "O e-Mola"; }
      if (!rep) { rep = igual("int_", "conta"); qual = "A conta bancária"; }
      if (rep) { cm.textContent = qual + " tem de ser diferente do de " + rep + "."; return; }
      cto.disabled = true;
      var rq = await sb.rpc("bb_contas_receber_definir", { p: crx });
      if (!rq.error) {
        window.__servCR = rq.data && typeof rq.data === "object" ? rq.data : crx;
        if (sk === "planos") {
          /* a mesma conta fica escrita em cada pagamento dos serviços (como antes) */
          await sb.rpc("dono_servicos_receber_gravar", { d: { mpesa_numero: crx.mz_planos.codigo || "", mpesa_nome: crx.mz_planos.nome || "", banco_nome: crx.int_planos.banco || "", banco_titular: crx.int_planos.titular || "", banco_conta: crx.int_planos.conta || "", banco_swift: crx.int_planos.swift || "", banco_pais: "" } });
          var us2 = cbx.querySelector("[data-usd]");
          if (us2 && us2.value.trim()) rq = await sb.rpc("dono_servicos_global_gravar", { d: { id: us2.getAttribute("data-usd"), cambio: us2.value.trim(), numero: us2.getAttribute("data-num") || null, recetor: us2.getAttribute("data-rec") || null } });
        }
      }
      cto.disabled = false;
      if (rq.error) { cm.textContent = erroSql(rq.error); return; }
      cm.style.color = "#166534"; cm.textContent = "✅ Gravado"; return;
    }
    var xr = t.closest('[data-x="receber-anuncios"]');
    if (xr) { e.preventDefault(); abrirReceber(); return; }
    var f = t.closest("#t-extra [data-f]");
    if (f && $("serv-l")) { FILTRO = f.getAttribute("data-f"); pintar(); return; }
    var gk = t.closest("#serv-taxas [data-gl-ok]");
    if (gk) {
      var gb = gk.closest("[data-glbox]"), dg = { id: gb.getAttribute("data-id") };
      gb.querySelectorAll("[data-gl]").forEach(function (x) { dg[x.getAttribute("data-gl")] = x.value.trim(); });
      gk.disabled = true;
      var r4 = await sb.rpc("dono_servicos_global_gravar", { d: dg });
      gk.disabled = false;
      if (r4.error) { alert(erroSql(r4.error)); return; }
      gk.textContent = "✓ Gravado"; setTimeout(function () { gk.textContent = "Gravar"; }, 1500);
      return;
    }
    var pad = t.closest("#serv-taxas [data-pp-add]");
    if (pad) { var nv = $("serv-pp-novo"); if (nv && window.__servFormPais) nv.insertAdjacentHTML("beforeend", window.__servFormPais(null)); return; }
    var prm = t.closest("#serv-taxas [data-pp-rm]");
    if (prm) {
      var pc = prm.getAttribute("data-pp-rm");
      if (!confirm("Tirar este país? Volta a pagar por cartão.")) return;
      prm.disabled = true; var rx = await sb.rpc("dono_servicos_pais_tirar", { p_pais: pc }); prm.disabled = false;
      if (rx.error) { alert(erroSql(rx.error)); return; }
      var cx2 = $("serv-taxas"); if (cx2) { cx2.innerHTML = ""; taxas(); } return;
    }
    var rco = t.closest("#serv-taxas [data-rc-ok]");
    if (rco) {
      var rb = rco.closest("[data-rcbox]"), cr = JSON.parse(JSON.stringify(window.__servCR || {}));
      ["mz_planos", "int_planos", "mz_comissoes", "int_comissoes"].forEach(function (k) { cr[k] = cr[k] || {}; });
      rb.querySelectorAll("[data-rc]").forEach(function (x) { var k = x.getAttribute("data-rc").split("."); cr[k[0]][k[1]] = x.value.trim(); });
      if (cr.mz_planos.codigo && cr.mz_planos.codigo === cr.mz_comissoes.codigo) { alert("A conta M-Pesa dos anúncios tem de ser diferente da conta das comissões."); return; }
      var ca = String(cr.int_planos.conta || "").replace(/\s/g, "").toUpperCase(), cb2 = String(cr.int_comissoes.conta || "").replace(/\s/g, "").toUpperCase();
      if (ca && ca === cb2) { alert("A conta bancária dos anúncios tem de ser diferente da conta das comissões."); return; }
      rco.disabled = true;
      var ry = await sb.rpc("bb_contas_receber_definir", { p: cr });
      if (!ry.error) {
        window.__servCR = cr;
        /* a mesma conta fica escrita em cada pagamento dos serviços e aluguer */
        await sb.rpc("dono_servicos_receber_gravar", { d: { mpesa_numero: cr.mz_planos.codigo || "", mpesa_nome: cr.mz_planos.nome || "", banco_nome: cr.int_planos.banco || "", banco_titular: cr.int_planos.titular || "", banco_conta: cr.int_planos.conta || "", banco_swift: cr.int_planos.swift || "", banco_pais: "" } });
        var us = rb.querySelector("[data-usd]");
        if (us && us.value.trim()) ry = await sb.rpc("dono_servicos_global_gravar", { d: { id: us.getAttribute("data-usd"), cambio: us.value.trim(), numero: us.getAttribute("data-num") || null, recetor: us.getAttribute("data-rec") || null } });
      }
      rco.disabled = false;
      if (ry.error) { alert(erroSql(ry.error)); return; }
      var t0 = rco.textContent; rco.textContent = "✓ Gravado"; setTimeout(function () { rco.textContent = t0; }, 1500); return;
    }
    var pp = t.closest("#serv-taxas [data-pp-ok]");
    if (pp) {
      var bx = pp.closest("[data-ppbox]"), d = {};
      bx.querySelectorAll("[data-pp]").forEach(function (x) { d[x.getAttribute("data-pp")] = x.value.trim(); });
      pp.disabled = true;
      if (!d.pais) { alert("Escolha o país."); pp.disabled = false; return; }
      var r3 = await sb.rpc("dono_servicos_pais_gravar", { d: d });
      pp.disabled = false;
      if (r3.error) { alert(erroSql(r3.error)); return; }
      var org = bx.getAttribute("data-orig");
      if (org && org !== d.pais) await sb.rpc("dono_servicos_pais_tirar", { p_pais: org });
      pp.textContent = "✓ Gravado"; setTimeout(function () { var c2 = $("serv-taxas"); if (c2) { c2.innerHTML = ""; taxas(); } }, 900);
      return;
    }
    var td = t.closest("#serv-taxas [data-tx-todos]");
    if (td) {
      var on = td.getAttribute("data-tx-todos") === "1";
      if (!confirm(on ? "Ligar todos? Todos os pacotes passam a cobrar o seu preço." : "Desligar todos? Todos os pacotes ficam grátis (os preços ficam guardados).")) return;
      td.disabled = true;
      var rt = await sb.rpc("dono_servicos_cobrar_todos", { p_ativo: on });
      td.disabled = false;
      if (rt.error) { alert(erroSql(rt.error)); return; }
      document.querySelectorAll("#serv-taxas [data-tx-ln]").forEach(function (ln) { pintarLinha(ln, on); });
      return;
    }
    var tx = t.closest("#serv-taxas [data-tx-ok]");
    if (tx) {
      var inp = tx.parentNode.querySelector('input[type="number"]'), m = $("serv-tx-m");
      tx.disabled = true;
      var ia = tx.parentNode.querySelector("[data-pk-ano]");
      var rr = inp.getAttribute("data-pk") ? await sb.rpc("dono_servicos_pacote", { p_tipo: inp.getAttribute("data-pk"), p_taxa: Number(inp.value), p_ativo: null, p_taxa_ano: ia && ia.value !== "" ? Number(ia.value) : null }) : await sb.rpc("dono_servicos_taxa_mudar", { p_categoria: inp.getAttribute("data-cat") ? Number(inp.getAttribute("data-cat")) : null, p_tipo: inp.getAttribute("data-tipo") || null, p_taxa: Number(inp.value) });
      tx.disabled = false;
      if (rr.error) { alert(erroSql(rr.error)); return; }
      tx.textContent = "✓ Gravado"; setTimeout(function () { tx.textContent = "Gravar"; }, 1500);
      return;
    }
    var rm = t.closest("#serv-l [data-rm]");
    if (rm) {
      if (!confirm("Remover este anúncio? Deixa de aparecer para todos.")) return;
      rm.disabled = true;
      var r = await sb.rpc("dono_servico_remover", { p_id: rm.getAttribute("data-rm") });
      if (r.error) { rm.disabled = false; alert(erroSql(r.error)); return; }
      await carregar(); pintar(); contar();
    }
  });
})();
