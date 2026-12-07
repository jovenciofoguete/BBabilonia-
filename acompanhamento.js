/* acompanhamento.js — B-Babilônia (13/11/2026; v2 19/11/2026)
   Separador "🚚 Acompanhar" do pedido depois da verificação, até a entrega ser confirmada.
   - Busca e verificação (confirmar-produto.html): vê os pedidos que verificou; depois de recolher, abre o 💬 chat e envia os dados de pagamento do transporte.
   - Atendimento e dono (atd-verificacoes.html): veem todos, acompanham o chat e podem corrigir a cotação.
   19/11/2026 — v2:
   - linha do tempo em 5 passos (Produto pago · Coletado · Pagamento de transporte · Transporte pago/enviado · Recebido);
   - a cotação leva kg e medidas do pacote (comprimento × largura × altura) e o valor do transporte pode ser corrigido
     pelo agente de busca, pelo atendimento e pelo dono enquanto o cliente não pagou;
   - "enviado / a caminho" só aparece depois de o cliente pagar o transporte, o atendimento confirmar e o agente entregar na transportadora.
   Envio pela transportadora: o agente abre o 💬 chat e toca em "Enviar dados de pagamento do transporte" (transportadora, valor, taxa fixa);
   o número M-Pesa/e-Mola e o nome do recetor vão sozinhos (escritos pelo dono em 👥 Agentes); o cliente transfere fora da plataforma e carrega as provas;
   o atendimento (ou o agente de busca do pedido) confirma; o agente de busca marca "📦 Enviado" com a foto do talão e o nº de rastreamento.
   ✋ Pegar pedido: todos os agentes de busca veem todos os pedidos; só quem pegou trabalha no pedido. O dono pode passar a outro agente ou devolver à lista. */
/* 07/12/2026: recolha com 3 fotos + vídeo (recolha-midia.js) */
(function(){if(!window.BBRecolha&&!document.querySelector('script[src*="recolha-midia.js"]')){var s=document.createElement("script");s.src="recolha-midia.js?v=1";(document.head||document.documentElement).appendChild(s)}})();
(function () {
  if (window.Acomp) return;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function arr(x) { if (typeof x === "string") { try { x = JSON.parse(x); } catch (e) { x = []; } } return Array.isArray(x) ? x : []; }
  function dt(t) { var d = new Date(t); return t && !isNaN(d) ? d.toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : ""; }
  function din(v, m) { return Number(v || 0).toLocaleString("pt-PT", { maximumFractionDigits: 2 }) + " " + (m || ""); }
  function tel(t) { var n = String(t || "").replace(/[^\d+]/g, ""); return n ? ' · 📞 <a href="tel:' + esc(n) + '">' + esc(t) + "</a>" : ""; }
  function pessoa(nome, email, telefone) { return email || nome ? "<b>" + esc(nome || email) + "</b>" + (nome && email ? " · " + esc(email) : "") + tel(telefone) : ""; }
  function med(e) { return e && Number(e.peso_kg) > 0 ? esc(e.peso_kg) + " kg · " + esc(e.comprimento_cm) + " × " + esc(e.largura_cm) + " × " + esc(e.altura_cm) + " cm (comprimento × largura × altura)" : ""; }

  var css = document.createElement("style");
  css.textContent = ".ac-c{background:#fff;border-radius:16px;padding:14px;box-shadow:0 4px 14px #0001;margin-bottom:12px}" +
    ".ac-c .l1{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:#64748b}" +
    ".ac-c h4{font-size:15px;margin:10px 0 6px}.ac-est{display:inline-block;font-size:12.5px;font-weight:800;padding:3px 10px;border-radius:20px;margin-top:6px}" +
    ".ac-est.a{background:#fef3c7;color:#92400e}.ac-est.v{background:#d1fae5;color:#065f46}.ac-est.z{background:#dbeafe;color:#1e40af}" +
    ".ac-cx{background:#f8fafc;border-radius:12px;padding:10px;font-size:14px;line-height:1.5;margin-top:8px}.ac-cx a{color:#1d4ed8;font-weight:700}" +
    ".ac-tl{list-style:none;padding:0;margin:10px 0 0}.ac-tl li{position:relative;padding:0 0 12px 30px;font-size:14px;line-height:1.45}" +
    ".ac-tl li:before{content:'';position:absolute;left:10px;top:20px;bottom:0;width:2px;background:#e2e8f0}.ac-tl li:last-child:before{display:none}" +
    ".ac-tl .p{position:absolute;left:0;top:0;width:22px;height:22px;border-radius:50%;background:#e2e8f0;color:#fff;font-size:12px;font-weight:900;text-align:center;line-height:22px}" +
    ".ac-tl li.ok .p{background:#10b981}.ac-tl li.ag .p{background:#f59e0b}.ac-tl li .t{font-weight:800}.ac-tl li.no{color:#94a3b8}.ac-tl small{display:block;color:#64748b;font-size:12.5px}" +
    ".ac-l5{border:2px solid #bfdbfe;border-radius:14px;padding:10px 12px;margin-top:10px;background:#f8fbff}.ac-l5 h5{margin:0 0 6px;font-size:14.5px}" +
    ".ac-md{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.ac-md img{width:74px;height:74px;object-fit:cover;border-radius:10px}.ac-md video{width:100%;max-height:240px;border-radius:10px;background:#000}" +
    ".ac-up{display:block;text-align:center;border:2px dashed #10b981;border-radius:12px;padding:12px 6px;font-weight:800;font-size:14px;color:#065f46;background:#f0fdf4;margin-top:10px}.ac-up input{display:none}" +
    ".ac-bt{display:block;width:100%;border:0;border-radius:12px;padding:13px;font:inherit;font-size:15px;font-weight:800;color:#fff;margin-top:10px;background:#2563eb}.ac-bt.v{background:#10b981}.ac-bt:disabled{opacity:.45}" +
    ".ac-env{margin-top:10px;border:2px solid #bfdbfe;border-radius:14px;padding:12px;background:#f8fbff}.ac-env h5{margin:0 0 6px;font-size:15px}" +
    ".ac-env input{width:100%;box-sizing:border-box;margin-top:6px;padding:11px;border:2px solid #e2e8f0;border-radius:10px;font:inherit;font-size:15px}" +
    ".ac-env .ac-lb{font-size:12.5px;color:#475569;margin-top:8px;font-weight:700}.ac-env .ac-pg{font-size:13.5px;background:#eef2ff;border-radius:10px;padding:8px 10px;margin-top:8px;line-height:1.5}" +
    ".ac-env .ac-dois{display:flex;gap:8px}.ac-env .ac-dois .ac-bt{flex:1}.ac-bt.r{background:#ef4444}.ac-env .ac-tx{font-size:13.5px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:8px;margin-top:6px;white-space:pre-line}" +
    ".ac-ch{margin-top:10px;border:1px solid #e2e8f0;border-radius:14px;background:#fff;padding:10px}.ac-ms{max-height:380px;overflow:auto;display:flex;flex-direction:column;gap:8px}" +
    ".ac-b{max-width:86%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-break:break-word}.ac-b.eu{align-self:flex-end;background:#dbeafe;color:#1e3a8a}" +
    ".ac-b.ou{align-self:flex-start;background:#f1f5f9}.ac-b small{display:block;font-size:11.5px;color:#64748b;margin-top:3px}.ac-b .nm{display:block;font-weight:800;font-size:12.5px;color:#0f766e}" +
    ".ac-sis{align-self:center;font-size:12.5px;color:#475569;background:#e2e8f0;border-radius:10px;padding:6px 10px;text-align:center}" +
    ".ac-dp{align-self:stretch;border:2px solid #16a34a;border-radius:12px;padding:10px;font-size:14px;background:#f0fdf4}" +
    ".ac-es{display:flex;gap:6px;margin-top:8px}.ac-es input{flex:1;min-width:0;margin:0!important}.ac-es button{border:0;border-radius:10px;padding:0 14px;font:inherit;font-weight:800;background:#0ea5e9;color:#fff}" +
    ".ac-df{margin-top:8px;border:2px solid #16a34a;border-radius:12px;padding:10px;background:#f0fdf4}.ac-df .ac-2c{display:flex;gap:8px}.ac-df .ac-2c input{min-width:0}" +
    ".ac-rs{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;padding:10px;border-radius:12px;font-size:14px;font-weight:700}.ac-rs.livre{background:#fff7ed;color:#9a3412}.ac-rs.meu{background:#ecfdf5;color:#065f46}.ac-rs.outro{background:#f1f5f9;color:#334155}" +
    ".ac-rs button{border:0;border-radius:10px;padding:9px 12px;font:inherit;font-size:13.5px;font-weight:800;color:#fff;background:#ea580c}.ac-rs button.l{background:#fff;color:#065f46;border:2px solid #a7f3d0}.ac-rs select{flex:1;min-width:150px;padding:9px;border:2px solid #e2e8f0;border-radius:10px;font:inherit;font-size:13.5px;background:#fff}" +
    ".ac-m{font-size:14px;margin-top:8px;color:#dc2626;white-space:pre-line}.ac-m.ok{color:#059669}.ac-vz{text-align:center;color:#64748b;padding:30px 10px}";
  document.head.appendChild(css);

  function itens(l) {
    return arr(l).map(function (i) { return "• " + esc(i.nome || i.descricao || i.name || "Produto") + (i.cor || i.tamanho ? " (" + esc([i.cor, i.tamanho].filter(Boolean).join(" · ")) + ")" : "") + " × " + esc(i.qtd || i.quantidade || 1); }).join("<br>") || "Sem itens";
  }
  function midia(f, v) {
    return (arr(f).length ? '<div class="ac-md">' + arr(f).map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener"><img loading="lazy" src="' + esc(u) + '" alt=""></a>'; }).join("") + "</div>" : "") +
      (arr(v).length ? '<div class="ac-md">' + arr(v).map(function (u) { return '<video controls playsinline preload="metadata" src="' + esc(u) + '"></video>'; }).join("") + "</div>" : "");
  }
  function passo(feito, agora, titulo, quando, quem, extra) {
    return '<li class="' + (feito ? "ok" : agora ? "ag" : "no") + '"><span class="p">' + (feito ? "✓" : agora ? "…" : "") + '</span><span class="t">' + titulo + "</span>" +
      (quando ? "<small>" + esc(dt(quando)) + "</small>" : "") + (quem ? "<small>" + quem + "</small>" : "") + (extra || "") + "</li>";
  }

  /* 19/11/2026 — a linha dos 5 passos (a mesma que o cliente vê, com os dados de quem trata o pedido) */
  function linha5(p, env, recolhido, enviado, fim, rec, conf) {
    var pagoT = !!(env && (env.estado === "pago_confirmado" || env.estado === "enviado"));
    var cot = env ? "Transportadora " + esc(env.transportadora || "") + "<br>" + (med(env) ? med(env) + "<br>" : "") +
      "Transporte " + din(env.valor_envio, env.moeda) + " · taxa de serviço " + din(env.taxa_servico, env.moeda) + "<br><b>Total: " + din(env.total != null ? env.total : Number(env.valor_envio || 0) + Number(env.taxa_servico || 0), env.moeda) + "</b>" : "";
    return '<div class="ac-l5"><h5>📋 Os 5 passos do pedido</h5><ul class="ac-tl">' +
      passo(true, false, "1 · PRODUTO PAGO", p.pago_em || p.criado, "O cliente pagou. A BBabilônia está a tratar do pedido.") +
      passo(recolhido, !recolhido, "2 · COLETADO", p.recolhido_em, recolhido ? "A BBabilônia coletou o produto. Aguarde a cotação do valor de transporte.<br>" + (conf ? "🤝 O fornecedor confirmou o agente que levou o produto · " + esc(dt(conf.em)) : "⏳ O fornecedor ainda não confirmou o agente que levou o produto.") : "Falta o agente de busca recolher o produto na loja.") +
      passo(pagoT, recolhido && !pagoT, "3 · PAGAMENTO DE TRANSPORTE", env && env.criado_em, env ? cot : "Falta enviar a cotação (kg, medidas, valor) ao cliente no 💬 chat.") +
      passo(enviado, pagoT && !enviado, "4 · TRANSPORTE PAGO · ENVIADO", env && env.enviado_em,
        enviado ? "A BBabilônia enviou o pedido (" + esc(env.transportadora || "") + ")." + (env.rastreio ? " Rastreamento: <b>" + esc(env.rastreio) + "</b>" : "") : pagoT ? "Transporte pago. O agente de busca entrega na transportadora." : "Só depois de o cliente pagar o transporte e o atendimento confirmar.") +
      passo(!!fim, enviado && !fim, "5 · RECEBIDO", fim, fim ? "Recebido" + (rec && rec.estrelas ? " · avaliação " + "⭐".repeat(rec.estrelas) : "") : "À espera da receção e da avaliação do cliente (ou disputa).") +
      "</ul></div>";
  }

  function respBloco(p, modo, R) {
    var r = (R.pedidos || {})[String(p.order_id)], h;
    if (modo !== "verificacao") return '<div class="ac-rs outro">👤 ' + (r ? "Com: " + esc(r.nome || r.email) : "Nenhum agente de busca pegou este pedido") + "</div>";
    if (!r) h = '<div class="ac-rs livre">🟠 Ninguém pegou este pedido' + (R.dono ? "" : '<button data-acx="pegar">✋ Pegar pedido</button>') + "</div>";
    else if (r.email === R.eu) h = '<div class="ac-rs meu">👤 Este pedido está consigo<button class="l" data-acx="devolver">↩️ Devolver à lista</button></div>';
    else h = '<div class="ac-rs outro">👤 Com: ' + esc(r.nome || r.email) + "</div>";
    if (R.dono) h += '<div class="ac-rs outro">👑 <select data-atr><option value="">Passar a outro agente…</option>' +
      (R.agentes || []).map(function (a) { return '<option value="' + esc(a.email) + '">' + esc(a.nome) + "</option>"; }).join("") + '<option value="__livre">↩️ Devolver à lista</option></select></div>';
    return h;
  }
  function caixa(p, i, modo, env, def, ent, R) {
    ent = ent || {}; R = R || {};
    var rp = (R.pedidos || {})[String(p.order_id)], mexe = modo !== "verificacao" || !!R.dono || !!(rp && rp.email === R.eu);
    var fim = p.entrega_confirmada_em || p.cliente_confirmou_em, entregue = !!p.entregue_em, recolhido = p.estado === "recolhido";
    var enviado = !!(env && env.estado === "enviado");
    var rec = (R.rec || {})[String(p.order_id)];
    var est = fim ? ["📍 Recebido pelo cliente", "v"] : enviado ? ["🚚 Enviado · na transportadora" + (env.transportadora ? " (" + esc(env.transportadora) + ")" : ""), "z"] : env ? ["💬 Transporte · " + ({ aguarda_pagamento: "à espera do pagamento do cliente", pago_cliente: "provas para confirmar", pago_confirmado: "pago · por entregar na transportadora" })[env.estado], "a"] : entregue ? ["🚚 Entregue · à espera de confirmação", "z"] : recolhido ? ["📦 Coletado · aguarde a cotação e o pagamento do transporte", "a"] : ["✅ Confirmado · por recolher na loja", "a"];
    /* 19/11/2026 — o chat e o botão dos dados de pagamento do transporte ficam logo por baixo dos 5 passos (antes ficavam no fim, escondidos) */
    var acoes = "";
    if (recolhido && !entregue) acoes += envioHtml(env, def, mexe ? modo : "ver");
    /* a receção é a última a confirmar — só depois de o cliente pagar o transporte, o atendimento confirmar e a encomenda ser entregue na transportadora */
    if (recolhido && !fim && !entregue && enviado) acoes += rececaoHtml(enviado);
    if (modo === "verificacao" && mexe && !recolhido && p.decidido_em) acoes += '<div class="ac-pg">📦 Ainda falta recolher na loja. Quando tiver os produtos consigo, toque em <b>"Já recolhi"</b>. Logo a seguir abre o 💬 chat para enviar ao cliente o <b>pagamento do transporte</b> (kg, medidas e valor).</div><button class="ac-bt v" data-acx="recolhi">📦 Já recolhi os produtos</button>';
    acoes += chatBloco(env, def, mexe && recolhido && !entregue && (!env || env.estado === "aguarda_pagamento"), p);
    acoes += '<div class="ac-m"></div>';
    var h = '<div class="ac-c" data-ac="' + i + '"><div class="l1"><span>Pedido ' + esc(String(p.order_id).slice(0, 8).toUpperCase()) + " · " + din(p.total, p.moeda) + "</span><span>" + esc(dt(p.criado)) + "</span></div>" +
      '<span class="ac-est ' + est[1] + '">' + est[0] + "</span>" + (fim ? "" : respBloco(p, modo, R)) +
      '<div class="ac-cx">🧾 ' + itens(p.itens) + "</div>" +
      '<div class="ac-cx">🏪 <b>' + esc(p.loja_nome || "Loja") + "</b>" + (p.loja_local ? "<br>" + esc(p.loja_local) : "") + (p.loja_endereco ? "<br>📍 " + esc(p.loja_endereco) : "") + tel(p.loja_telefone).replace(" · ", "<br>") + "</div>" +
      '<div class="ac-cx">🙋 Cliente: <b>' + esc(p.cliente_nome || "—") + "</b>" + tel(p.cliente_telefone) + (p.cliente_endereco ? "<br>📍 " + esc(p.cliente_endereco) : "") + "</div>" +
      linha5(p, env, recolhido, enviado, fim, rec, (R.forn || {})[String(p.order_id)]) +
      acoes +
      "<h4>🔎 Detalhes do tratamento</h4>" +
      '<ul class="ac-tl">' +
      passo(true, false, "💳 Pago pelo cliente", p.pago_em || p.criado, "") +
      passo(!!p.verificado_em, false, "🛡️ Verificado na loja", p.verificado_em, pessoa(p.agente_nome, p.agente_email, p.agente_telefone), midia(p.fotos, p.videos)) +
      passo(!!p.decidido_em, false, "🎧 Confirmado pelo atendimento (iguais ao pedido)", p.decidido_em, pessoa(p.atendente_nome, p.atendente_email, p.atendente_telefone) + (p.motivo_atendimento ? "<br>Nota: " + esc(p.motivo_atendimento) : "")) +
      passo(!!p.libertado, false, "💰 Valor libertado ao fornecedor", "", p.erro_libertar ? "Não libertado: " + esc(p.erro_libertar) : "") +
      passo(recolhido, !recolhido, "📦 Recolhido na loja", p.recolhido_em, recolhido ? pessoa(p.agente_nome, p.agente_email, p.agente_telefone) : "") +
      (env || !entregue ? passo(enviado, false, enviado ? "🚚 Enviado: entregue na transportadora" + (env && env.transportadora ? " (" + esc(env.transportadora) + ")" : "") : "🚚 Entrega na transportadora (só depois de o cliente pagar o transporte)", env && env.enviado_em, enviado ? (env.rastreio ? "Nº de rastreamento: <b>" + esc(env.rastreio) + "</b>" : "") : "", enviado ? midia(env.fotos) : "") :
      passo(entregue, recolhido && !entregue, "🚚 Entregue ao cliente", p.entregue_em, entregue ? pessoa(p.entregue_nome, p.entregue_por, p.entregue_telefone) : "", midia(p.entrega_fotos))) +
      passo(!!fim, (entregue || enviado) && !fim, "📍 Recebido pelo cliente" + (rec ? (rec.local === "estacao" ? " (estação BBabilônia)" : " (transportadora)") : ""), fim,
        rec ? "Confirmado por: <b>" + esc(rec.papel === "cliente" ? "o próprio cliente" : (rec.nome || rec.por)) + "</b>" : p.entrega_confirmada_em ? pessoa(p.confirmou_nome, p.entrega_confirmada_por, "") : p.cliente_confirmou_em ? "Pelo cliente" : "",
        rec ? '<div class="ac-md" data-provas="' + esc(JSON.stringify(arr(rec.fotos))) + '"></div>' + (rec.estrelas ? "<small>Avaliação do cliente: " + "⭐".repeat(rec.estrelas) + (rec.comentario ? " · " + esc(rec.comentario) : "") + "</small>" : "<small>⏳ À espera da avaliação do cliente</small>") : "") +
      "</ul>";
    if ((p.cliente_recebeu || p.cliente_confirmou_em) && p.avaliado_fotos && !p.disputa) h += '<button class="ac-bt r" data-acx="apagar">🗑️ Apagar da minha lista</button>';
    else if (entregue || enviado) h += '<div class="ac-pg" style="margin-top:10px">🗑️ Pode apagar este pedido da sua lista depois de o cliente confirmar que recebeu e avaliar com fotos.</div>';
    if (p.disputa) h += '<a class="ac-bt" style="background:#ea580c;text-align:center;text-decoration:none;box-sizing:border-box" href="disputa.html?pedido=' + encodeURIComponent(p.order_id) + '&como=admin">⚠️ Disputa aberta pelo cliente · ver e responder</a>';
    if (R.dono) h += '<button class="ac-bt" style="background:#475569" data-acx="apagardono">🗑️ Apagar pedido (só o dono)</button>';
    if (modo === "atendimento" && entregue && !fim)
      h += '<button class="ac-bt v" data-acx="confirmar">✅ Confirmar entrega</button>';
    return h + "</div>";
  }

  /* 📍 receção: qualquer agente (atendimento ou busca) ou o dono confirma com fotos quando o cliente levanta a encomenda */
  function rececaoHtml(enviado) {
    return '<div class="ac-env" style="border-color:#a7f3d0;background:#f0fdf4"><h5>📍 O cliente levantou a encomenda?</h5>' +
      '<select data-env="local" style="width:100%;box-sizing:border-box;margin-top:6px;padding:11px;border:2px solid #e2e8f0;border-radius:10px;font:inherit;font-size:15px;background:#fff">' +
      (enviado ? '<option value="transportadora">Na transportadora</option><option value="estacao">Na estação BBabilônia</option>' : '<option value="estacao">Na estação BBabilônia</option>') + '</select>' +
      '<label class="ac-up">📷 Foto do produto entregue ao cliente<input type="file" accept="image/*" multiple data-rc="1"></label><div class="ac-pv ac-rcv ac-md"></div>' +
      '<button class="ac-bt v" data-acx="rececao">✅ Confirmar receção</button></div>';
  }

  /* 💬 chat com o cliente: em todos os pedidos; a cotação (kg, medidas, valor) só depois de recolher e antes de entregar */
  function chatBloco(env, def, podeDados, p) {
    def = def || {};
    var h = "", v = function (x) { return esc(x != null ? x : ""); };
    h += '<button class="ac-bt" style="background:#0ea5e9" data-acx="chat">💬 Chat com o cliente<i data-bola="' + esc(p && p.order_id) + '" style="display:none;margin-left:6px;min-width:20px;height:20px;line-height:20px;border-radius:10px;background:#ef4444;color:#fff;font-style:normal;font-size:12px;font-weight:800;padding:0 5px"></i></button>' +
      '<div class="ac-ch" data-chat style="display:none"><div class="ac-ms"><div class="ac-sis">A carregar…</div></div>' +
      (podeDados ? (
        '<button class="ac-bt v" data-acx="dados">' + (env ? "✏️ Corrigir os dados de pagamento do transporte" : "📨 Enviar dados de pagamento do transporte") + '</button>' +
        '<div class="ac-df" data-df style="display:none"><div class="ac-lb">Recebe o dinheiro 🔒</div><div class="ac-tx" style="background:#f1f5f9">' + esc([def.mpesa_numero ? "M-Pesa " + def.mpesa_numero : "", def.emola_numero ? "e-Mola " + def.emola_numero : ""].filter(Boolean).join(" · ") || "—") + (def.nome_recetor ? " · " + esc(def.nome_recetor) : "") + '</div>' +
        '<div class="ac-lb">Nome da transportadora</div><input data-env="transp" placeholder="Transportadora (ex.: Nhamaz, Etrago…)" value="' + v(env ? env.transportadora : "") + '">' +
        '<div class="ac-lb">Peso do pacote (kg)</div><input data-env="peso" type="number" inputmode="decimal" min="0" step="any" placeholder="Ex.: 2.5" value="' + v(env ? env.peso_kg : "") + '">' +
        '<div class="ac-lb">Medidas do pacote (cm)</div><div class="ac-2c"><input data-env="comp" type="number" inputmode="decimal" min="0" step="any" placeholder="Compr." value="' + v(env ? env.comprimento_cm : "") + '">' +
        '<input data-env="larg" type="number" inputmode="decimal" min="0" step="any" placeholder="Largura" value="' + v(env ? env.largura_cm : "") + '">' +
        '<input data-env="alt" type="number" inputmode="decimal" min="0" step="any" placeholder="Altura" value="' + v(env ? env.altura_cm : "") + '"></div>' +
        '<div class="ac-lb">Valor do transporte cobrado pela transportadora</div><input data-env="valor" type="number" inputmode="decimal" min="0" step="any" placeholder="Valor do transporte" value="' + v(env ? env.valor_envio : "") + '">' +
        '<div class="ac-lb">Taxa de serviço</div><input data-env="taxa" type="number" inputmode="decimal" min="0" step="any" value="' + v(env && env.taxa_servico != null ? env.taxa_servico : def.taxa_servico != null ? def.taxa_servico : 200) + '">' +
        '<div class="ac-lb">Fotos</div><div class="ac-2c" style="grid-template-columns:1fr 1fr"><label class="ac-up" style="margin-top:0;flex:1">📷 Foto do produto<input type="file" accept="image/*" data-xf="produto"></label><label class="ac-up" style="margin-top:0;flex:1">🧾 Foto do talão<input type="file" accept="image/*" data-xf="talao"></label></div><div class="ac-md ac-xfv"></div>' +
        '<div class="ac-lb">O valor pode ser corrigido até o cliente pagar.</div>' +
        '<button class="ac-bt v" data-acx="cotar">📨 Enviar ao cliente</button></div>') : "") +
      '<div class="ac-es"><input data-chatin placeholder="Escreva ao cliente" maxlength="1000"><button type="button" data-acx="chatenv">Enviar</button></div></div>';
    return h;
  }
  function envioHtml(env, def, modo) {
    def = def || {};
    var h = '<div class="ac-env"><h5>🚚 Pagamento do transporte</h5>';
    var podeDados = !env || env.estado === "aguarda_pagamento";
    if (!env) h += '<div class="ac-pg">Depois de a transportadora dizer o preço, abra o 💬 chat e toque em "📨 Enviar dados de pagamento do transporte" (kg, medidas e valor).</div>';
    else if (env.estado === "aguarda_pagamento") h += '<div class="ac-pg">⏳ Dados enviados no chat: <b>' + din(env.total, env.moeda) + "</b> (" + esc(env.transportadora || "") + ")" + (med(env) ? "<br>📦 " + med(env) : "") + "." +
      (env.recusa_motivo ? "<br>⚠️ Pagamento recusado: " + esc(env.recusa_motivo) : "<br>À espera que o cliente pague e carregue as provas.") + "</div>";
    if (podeDados) return h + "</div>";
    if (env.estado === "pago_cliente") {
      h += '<div class="ac-pg">💰 O cliente carregou as provas da transferência (' + (env.cliente_meio === "emola" ? "e-Mola" : "M-Pesa") + ") de <b>" + din(env.total, env.moeda) + "</b> · " + esc(dt(env.cliente_pagou_em)) + "</div>" +
        '<div class="ac-md" data-provas="' + esc(JSON.stringify(arr(env.cliente_fotos))) + '"></div>' +
        (env.cliente_ref ? '<div class="ac-tx">' + esc(env.cliente_ref) + "</div>" : "");
      if (modo === "atendimento" || modo === "verificacao") h += '<div class="ac-dois"><button class="ac-bt v" data-acx="pagok">✅ O dinheiro entrou</button><button class="ac-bt r" data-acx="pagno">❌ Não entrou</button></div>';
      else h += '<div class="ac-pg">⏳ À espera da confirmação do pagamento.</div>';
    } else if (env.estado === "pago_confirmado") {
      h += '<div class="ac-pg">✅ Transporte pago e confirmado (' + din(env.total, env.moeda) + "). " + (modo === "verificacao" ? "Entregue a mercadoria na transportadora:" : "À espera que o agente de busca envie.") + "</div>";
      if (modo === "verificacao")
        h += '<input data-env="rastreio" placeholder="Nº de rastreamento / guia da transportadora">' +
          '<label class="ac-up">📷 Foto do talão da transportadora ou do pacote<input type="file" accept="image/*" multiple></label><div class="ac-pv ac-md"></div>' +
          '<button class="ac-bt v" data-acx="enviado">📦 Enviado</button>';
    } else return "";
    return h + "</div>";
  }

  function chatMsg(m) {
    var t = esc(dt(m.criado_em));
    if (m.tipo === "aviso") return '<div class="ac-sis">' + esc(m.texto) + "<br>" + t + "</div>";
    if (m.tipo === "dados_pagamento") {
      var x = m.dados || {};
      return '<div class="ac-dp"><b>📨 Pagamento do transporte enviado ao cliente</b><br>' + esc(x.transportadora || "") + (med(x) ? "<br>📦 " + med(x) : "") + "<br>Transporte " + din(x.valor_envio, x.moeda) + " + taxa de serviço " + din(x.taxa_servico, x.moeda) +
        " = <b>" + din(x.total, x.moeda) + "</b>" + (x.fotos ? midia([x.fotos.produto, x.fotos.talao].filter(Boolean)) : "") + "<br><small>" + (m.nome ? esc(m.nome) + " · " : "") + t + "</small></div>";
    }
    if (m.tipo === "recolha") { var xr = m.dados || {}; return '<div class="ac-b eu"><span class="nm">' + esc(m.nome || "Agente") + "</span>📦 " + esc(m.texto) + midia(xr.fotos, xr.video ? [xr.video] : []) + "<small>" + t + "</small></div>"; }
    if (m.tipo === "provas") return '<div class="ac-b ou"><span class="nm">Cliente</span><b>📤 Provas de pagamento</b> (' + ((m.dados || {}).meio === "emola" ? "e-Mola" : "M-Pesa") + ')' +
      '<div class="ac-md" data-provas="' + esc(JSON.stringify((m.dados || {}).fotos || [])) + '"></div>' + esc(m.texto) + "<small>" + t + "</small></div>";
    var eu = m.autor !== "cliente";
    return '<div class="ac-b ' + (eu ? "eu" : "ou") + '"><span class="nm">' + (eu ? esc(m.nome || "Agente") : "Cliente") + "</span>" + esc(m.texto) + "<small>" + t + "</small></div>";
  }
  async function provasImg(sb, raiz) {
    raiz.querySelectorAll("[data-provas]").forEach(async function (bx) {
      if (bx.getAttribute("data-ok")) return; bx.setAttribute("data-ok", "1");
      var l = []; try { l = JSON.parse(bx.getAttribute("data-provas")) || []; } catch (e) {}
      for (var k = 0; k < l.length; k++) {
        try { var u = await sb.storage.from("provas-envio").createSignedUrl(l[k], 3600);
          if (u.data && u.data.signedUrl) bx.insertAdjacentHTML("beforeend", '<a href="' + esc(u.data.signedUrl) + '" target="_blank" rel="noopener"><img src="' + esc(u.data.signedUrl) + '" alt="Comprovativo"></a>'); } catch (e) {}
      }
    });
  }
  async function carregarChat(sb, ch, pid) {
    var ms = ch.querySelector(".ac-ms"), r = await sb.rpc("envio_chat_ver", { p_order: pid });
    if (r.error) { ms.innerHTML = '<div class="ac-sis">' + esc(r.error.message) + "</div>"; return; }
    var L = r.data || [];
    ms.innerHTML = L.length ? L.map(chatMsg).join("") : '<div class="ac-sis">Ainda não há mensagens.</div>';
    ms.scrollTop = ms.scrollHeight; provasImg(sb, ms);
  }

  async function enviarFoto(sb, pid, file) {
    var ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    var caminho = pid + "/entrega-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
    var r = await sb.storage.from("verificacoes").upload(caminho, file, { contentType: file.type || undefined, upsert: false });
    if (r.error) throw new Error('"' + file.name + '": ' + r.error.message);
    return sb.storage.from("verificacoes").getPublicUrl(caminho).data.publicUrl;
  }

  function bbVoltar(fechar){var on=true;try{history.pushState(Object.assign({},history.state||{},{bbM:Date.now()}),"")}catch(e){}function pop(){if(!on)return;on=false;removeEventListener("popstate",pop);fechar()}addEventListener("popstate",pop);return function(){if(!on)return;on=false;removeEventListener("popstate",pop);try{if(history.state&&history.state.bbM)history.back()}catch(e){}}}
  async function carregar(sb, el, modo) {
    el.innerHTML = '<div class="ac-vz">A carregar…</div>';
    var r = await sb.rpc("verificacoes_acompanhamento");
    if (r.error) { el.innerHTML = '<div class="ac-c ac-vz">' + esc(/function|exist|find/i.test(r.error.message) ? "Falta correr o SQL novo no Supabase." : r.error.message) + "</div>"; return; }
    var L = r.data || [], FOT = {}, RFOT = {}, XF = {}, URLS = {}, ENV = {}, DEF = {}, ENT = {}, RS = {};
    try { var e2 = await sb.rpc("envio_definicoes_ver"); if (!e2.error && e2.data) DEF = e2.data; } catch (e) {}
    if (L.length) {
      try { var e1 = await sb.rpc("envio_equipa_lista", { p_orders: L.map(function (p) { return p.order_id; }) }); if (!e1.error && e1.data) ENV = e1.data; } catch (e) {}
      try { var e4 = await sb.rpc("verificacao_responsaveis", { p_orders: L.map(function (p) { return p.order_id; }) }); if (!e4.error && e4.data) RS = e4.data; } catch (e) {}
      try { var e6 = await sb.rpc("fornecedor_confirmacoes", { p_orders: L.map(function (p) { return p.order_id; }) }); if (!e6.error && e6.data) RS.forn = e6.data; } catch (e) {}
      try { var e5 = await sb.rpc("rececoes_ver", { p_orders: L.map(function (p) { return p.order_id; }) }); if (!e5.error && e5.data) RS.rec = e5.data; } catch (e) {}
    }
    el.innerHTML = (L.length ? L.map(function (p, i) { return caixa(p, i, modo, ENV[String(p.order_id)], DEF, ENT[String(p.order_id)], RS); }).join("") :
      '<div class="ac-c ac-vz">' + (modo === "verificacao" ? "Ainda não há pedidos seus para acompanhar." : "Não há pedidos em acompanhamento.") + "</div>");
    provasImg(sb, el);
    /* (06/12/2026) bola vermelha com as mensagens do cliente por ler em cada pedido */
    if (L.length) sb.rpc("envio_chat_por_ler", { p_orders: L.map(function (p) { return p.order_id; }) }).then(function (r7) {
      if (!r7 || r7.error || !r7.data) return;
      el.querySelectorAll("[data-bola]").forEach(function (b) { var n = r7.data[b.getAttribute("data-bola")]; if (n > 0) { b.textContent = n; b.style.display = "inline-block"; } });
    }).catch(function () {});
    el.querySelectorAll("[data-ac]").forEach(function (c) {
      var i = +c.getAttribute("data-ac"), p = L[i], m = c.querySelector(".ac-m");
      c.addEventListener("change", async function (e) {
        var sel = e.target.closest && e.target.closest("[data-atr]");
        if (sel) {
          e.stopPropagation(); if (!sel.value) return;
          var para = sel.value === "__livre" ? "" : sel.value;
          if (!confirm(para ? "Passar o pedido " + String(p.order_id).slice(0, 8).toUpperCase() + " para " + sel.options[sel.selectedIndex].text + "?" : "Devolver este pedido à lista (fica livre para qualquer agente)?")) { sel.value = ""; return; }
          var qa1 = await sb.rpc("verificacao_atribuir", { p_order: p.order_id, p_email: para });
          if (qa1.error) { m.className = "ac-m"; m.textContent = qa1.error.message; sel.value = ""; return; }
          m.className = "ac-m ok"; m.textContent = para ? "👤 Pedido passado." : "↩️ Pedido devolvido à lista.";
          setTimeout(function () { carregar(sb, el, modo); }, 1000);
          return;
        }
        var inp = e.target; if (!inp || inp.type !== "file") return; e.stopPropagation();
        if (inp.getAttribute("data-xf")) {
          var xk = inp.getAttribute("data-xf"), xf = inp.files && inp.files[0]; inp.value = ""; if (!xf) return;
          XF[i] = XF[i] || {}; XF[i][xk] = xf;
          c.querySelector(".ac-xfv").innerHTML = ["produto", "talao"].filter(function (k) { return XF[i][k]; }).map(function (k) { return '<img src="' + URL.createObjectURL(XF[i][k]) + '" alt="' + k + '">'; }).join("");
          return;
        }
        if (inp.getAttribute("data-rc")) {
          RFOT[i] = (RFOT[i] || []).concat(Array.prototype.slice.call(inp.files)); inp.value = "";
          c.querySelector(".ac-rcv").innerHTML = RFOT[i].map(function (f) { return '<img src="' + URL.createObjectURL(f) + '" alt="">'; }).join("");
          return;
        }
        FOT[i] = (FOT[i] || []).concat(Array.prototype.slice.call(inp.files)); inp.value = ""; URLS[i] = null;
        c.querySelector(".ac-pv").innerHTML = FOT[i].map(function (f) { return '<img src="' + URL.createObjectURL(f) + '" alt="">'; }).join("");
      });
      c.addEventListener("click", async function (e) {
        var b = e.target.closest("[data-acx]"); if (!b) return; e.stopPropagation();
        m.className = "ac-m"; m.textContent = "";
        var acx = b.getAttribute("data-acx"), ok = function (t) { m.className = "ac-m ok"; m.textContent = t; setTimeout(function () { carregar(sb, el, modo); }, 1500); };
        var campo = function (n) { var x = c.querySelector('[data-env="' + n + '"]'); return x ? x.value.trim() : ""; };
        var num = function (n) { return Number(campo(n).replace(",", ".")); };
        if (acx === "chat") {
          var ch = c.querySelector("[data-chat]"), abre = ch.style.display === "none";
          var poe = function (ab) { ch.style.display = ab ? "" : "none"; b.textContent = ab ? "💬 Fechar o chat" : "💬 Chat com o cliente"; if (ab) carregarChat(sb, ch, p.order_id); };
          /* 07/12/2026: o botão voltar do telemóvel fecha o chat */
          if (abre) { poe(true); c.__sair = bbVoltar(function () { c.__sair = null; poe(false); }); }
          else { var s0 = c.__sair; c.__sair = null; poe(false); if (s0) s0(); }
          return;
        }
        if (acx === "apagar") {
          if (!confirm("Apagar o pedido " + String(p.order_id).slice(0, 8).toUpperCase() + " da sua lista? O pedido continua guardado na plataforma.")) return;
          b.disabled = true;
          var qa = await sb.rpc("acomp_apagar", { p_order: p.order_id });
          if (qa.error) { b.disabled = false; m.textContent = qa.error.message; return; }
          c.remove();
          return;
        }
        if (acx === "rececao") {
          if (!(RFOT[i] || []).length) { m.textContent = "Tire pelo menos uma foto do produto entregue ao cliente."; return; }
          var lc = campo("local");
          if (!confirm("Confirmar que o cliente levantou a encomenda do pedido " + String(p.order_id).slice(0, 8).toUpperCase() + (lc === "estacao" ? " na estação BBabilônia?" : " na transportadora?"))) return;
          b.disabled = true; b.textContent = "A enviar fotos…";
          try {
            var ses = (await sb.auth.getSession()).data.session; if (!ses) throw new Error("Entre de novo na sua conta.");
            var cams = [];
            for (var y = 0; y < RFOT[i].length; y++) {
              var ff = RFOT[i][y], ex = ((ff.name || "").split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
              var cm = ses.user.id + "/" + p.order_id + "/rececao-" + Date.now() + "-" + y + "." + ex;
              var up = await sb.storage.from("provas-envio").upload(cm, ff, { contentType: ff.type || undefined, upsert: false });
              if (up.error) throw new Error('"' + (ff.name || y + 1) + '": ' + up.error.message);
              cams.push(cm);
            }
            var qr = await sb.rpc("rececao_confirmar", { p_order: p.order_id, p_fotos: cams, p_local: lc });
            if (qr.error) throw new Error(qr.error.message);
            ok("📍 Receção confirmada. O cliente e o atendimento foram avisados.");
          } catch (er) { b.disabled = false; b.textContent = "✅ Confirmar receção"; m.textContent = er.message; }
          return;
        }
        if (acx === "apagardono") {
          if (!confirm("APAGAR o pedido " + String(p.order_id).slice(0, 8).toUpperCase() + " e tudo o que está ligado a ele?\nNão dá para desfazer.")) return;
          b.disabled = true;
          var qx = await sb.rpc("dono_apagar_pedido", { p_order: p.order_id });
          if (qx.error) { b.disabled = false; m.textContent = qx.error.message; return; }
          c.remove();
          return;
        }
        if (acx === "pegar" || acx === "devolver") {
          if (acx === "devolver" && !confirm("Devolver este pedido à lista? Outro agente poderá pegá-lo.")) return;
          b.disabled = true;
          var qp = acx === "pegar" ? await sb.rpc("verificacao_pegar", { p_order: p.order_id }) : await sb.rpc("verificacao_atribuir", { p_order: p.order_id, p_email: "" });
          if (qp.error) { b.disabled = false; m.textContent = qp.error.message; return; }
          ok(acx === "pegar" ? "✋ O pedido agora é seu. Só você pode trabalhar nele." : "↩️ Pedido devolvido à lista.");
          return;
        }
        if (acx === "recolhi") {
          if (!window.BBRecolha) { m.textContent = "A carregar… toque de novo."; return; }
          try { await window.BBRecolha.abrir(sb, p.order_id); } catch (er0) { return; }
          ok("📦 Coletado. Agora abra o 💬 chat e toque em \"📨 Enviar dados de pagamento do transporte\" (kg, medidas e valor).");
          return;
        }
        if (acx === "dados") { var df = c.querySelector("[data-df]"); df.style.display = df.style.display === "none" ? "" : "none"; return; }
        if (acx === "chatenv") {
          var inp2 = c.querySelector("[data-chatin]"), tx0 = inp2.value.trim(); if (!tx0) return;
          b.disabled = true; var q0 = await sb.rpc("envio_chat_enviar", { p_order: p.order_id, p_texto: tx0 }); b.disabled = false;
          if (q0.error) { m.textContent = q0.error.message; return; }
          inp2.value = ""; carregarChat(sb, c.querySelector("[data-chat]"), p.order_id);
          return;
        }
        if (acx === "cotar") {
          var tr = campo("transp"), vl = num("valor"), tx = Number((campo("taxa") || "0").replace(",", ".")), kg = num("peso"), cp = num("comp"), lg = num("larg"), al = num("alt");
          if (!tr) { m.textContent = "Escreva o nome da transportadora."; return; }
          if (!(kg > 0)) { m.textContent = "Escreva o peso do pacote em kg."; return; }
          if (!(cp > 0) || !(lg > 0) || !(al > 0)) { m.textContent = "Escreva o comprimento, a largura e a altura do pacote (em cm)."; return; }
          if (!(vl > 0)) { m.textContent = "Escreva o valor do envio cobrado pela transportadora."; return; }
          if (!(tx >= 0)) { m.textContent = "Escreva a taxa de serviço (0 ou mais)."; return; }
          if (!XF[i] || !XF[i].produto || !XF[i].talao) { m.textContent = "Junte a foto do produto e a foto do talão."; return; }
          if (!confirm("Enviar ao cliente no chat: " + kg + " kg · " + cp + "×" + lg + "×" + al + " cm\nTransporte " + din(vl, p.moeda) + " + taxa de serviço " + din(tx, p.moeda) + " = " + din(vl + tx, p.moeda) + "?")) return;
          b.disabled = true; b.textContent = "A enviar as fotos…";
          var xfu = {};
          try { xfu.produto = await enviarFoto(sb, p.order_id, XF[i].produto); xfu.talao = await enviarFoto(sb, p.order_id, XF[i].talao); }
          catch (er1) { b.disabled = false; b.textContent = "📨 Enviar ao cliente"; m.textContent = er1.message; return; }
          var q1 = await sb.rpc("envio_cotar", { p_order: p.order_id, p_transportadora: tr, p_valor: vl, p_taxa: tx, p_peso: kg, p_largura: lg, p_comprimento: cp, p_altura: al, p_fotos: xfu });
          b.textContent = "📨 Enviar ao cliente";
          if (q1.error) { b.disabled = false; m.textContent = /function|find/i.test(q1.error.message) && /envio_cotar/.test(q1.error.message) ? "Falta correr o SQL novo no Supabase (parte 1)." : q1.error.message; return; }
          ok("📨 Pagamento do transporte enviado no chat. O cliente foi avisado.");
          return;
        }
        if (acx === "pagok" || acx === "pagno") {
          var mot = null;
          if (acx === "pagno") { mot = prompt("Motivo (o cliente vai ver):", "O dinheiro não entrou na conta."); if (!mot) return; }
          else if (!confirm("Confirma que o dinheiro do envio entrou na conta?")) return;
          b.disabled = true;
          var q2 = await sb.rpc("envio_confirmar_pagamento", { p_order: p.order_id, p_ok: acx === "pagok", p_motivo: mot });
          if (q2.error) { b.disabled = false; m.textContent = q2.error.message; return; }
          ok(acx === "pagok" ? "✅ Pagamento confirmado. O agente de busca já pode enviar." : "O cliente foi avisado para carregar as provas de novo.");
          return;
        }
        if (acx === "enviado") {
          if (!(FOT[i] || []).length) { m.textContent = "Tire pelo menos uma foto do talão da transportadora ou do pacote."; return; }
          if (!confirm("Confirmar que entregou o pedido " + String(p.order_id).slice(0, 8).toUpperCase() + " na transportadora?")) return;
          b.disabled = true; b.textContent = "A enviar fotos…";
          try {
            var us = [];
            for (var z = 0; z < FOT[i].length; z++) us.push(await enviarFoto(sb, p.order_id, FOT[i][z]));
            var q3 = await sb.rpc("envio_marcar_enviado", { p_order: p.order_id, p_rastreio: campo("rastreio"), p_fotos: us });
            if (q3.error) throw new Error(q3.error.message);
            ok("📦 Enviado. O cliente recebeu o aviso com o número de rastreamento.");
          } catch (er) { b.disabled = false; b.textContent = "📦 Enviado"; m.textContent = er.message; }
          return;
        }
        if (acx === "confirmar") {
          if (!confirm("Confirmar que o pedido " + String(p.order_id).slice(0, 8).toUpperCase() + " foi entregue ao cliente?")) return;
          b.disabled = true;
          var y2 = await sb.rpc("verificacao_confirmar_entrega", { p_order: p.order_id });
          if (y2.error) { b.disabled = false; m.textContent = y2.error.message; return; }
          m.className = "ac-m ok"; m.textContent = "✅ Entrega confirmada.";
          setTimeout(function () { carregar(sb, el, modo); }, 1500);
        }
      });
    });
  }
  window.Acomp = { carregar: carregar };
})();
