/* marketplace-pedidos.js — BBabilônia (17/12/2026)
   Compras do Marketplace (vender produtos usados) do lado do cliente e do vendedor:
   - caixa de pagamento M-Pesa (compra e transporte), o dinheiro fica retido na BBabilônia (api/mpesa-pagar.js, tipos mk_compra / mk_transporte)
   - etapas uma a uma e os botões de cada lado: vendedor "Entreguei ao agente", cliente "Pagar transporte" e "Recebi".
   Usado por servicos.html, servicos-registar.html e pela conversa (link de pagamento, tipo mk_link). Precisa do SQL MK-PEDIDOS. */
(function () {
  if (window.BBMkPed) return;
  var d = document;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function din(v, m) { return Number(v || 0).toLocaleString("pt-PT", { maximumFractionDigits: 2 }) + " " + (m || "MZN"); }
  var css = d.createElement("style");
  css.textContent =
    ".mkp{border:1.5px solid #e5e7eb;border-radius:12px;padding:10px;margin-top:8px;background:#fff}" +
    ".mkp .tt{font-weight:800;font-size:14px}.mkp .et{display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-size:13px}" +
    ".mkp .et i{font-style:normal;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;flex:none;background:#e5e7eb;color:#666}" +
    ".mkp .et.f i{background:#16a34a;color:#fff}.mkp .et.a i{background:#f59e0b;color:#fff}.mkp .et.p{color:#9ca3af}" +
    ".mkp .bs{display:flex;gap:6px;justify-content:flex-end;margin-top:6px}.mkp .bs button{border-radius:999px;padding:5px 12px;font-weight:700;font-size:12.5px;background:#fff;border:1px solid #86efac;color:#166534}" +
    ".mkp .fo{display:flex;gap:6px;margin-top:6px}.mkp .fo img{width:56px;height:56px;border-radius:8px;object-fit:cover}" +
    ".mkpg{border:2px solid #10b981;background:#ecfdf5;border-radius:12px;padding:10px;margin-top:10px}" +
    ".mkpg input{width:100%;padding:11px;border:2px solid #d1fae5;border-radius:10px;font:inherit;font-size:16px;margin-top:6px;background:#fff}" +
    ".mkpg button{display:block;width:100%;border:0;border-radius:10px;padding:12px;font-weight:800;font-size:15px;color:#fff;background:#10b981;margin-top:8px}.mkpg button:disabled{opacity:.55}" +
    ".mkpg .m{font-size:13px;color:#dc2626;margin-top:6px;white-space:pre-line}.mkpg .m.ok{color:#166534;font-weight:700}";
  d.head.appendChild(css);
  var ETC = ["Pago — o seu pagamento está seguro na BBabilônia", "Vendedor entregou ao agente BBabilônia", "Coletado e verificado pela BBabilônia", "Cotação do transporte", "Transporte pago", "Enviado", "Recebido pelo cliente", "Concluído: dinheiro libertado ao vendedor"];
  var IDX = { pago: 1, entregue: 2, coletado: 3, cotado: 4, transporte_pago: 5, enviado: 6, recebido: 7, concluido: 8 };
  function etapas(p) {
    var n = IDX[p.estado] || 0;
    return ETC.map(function (t, i) { var k = i + 1; return '<div class="et ' + (k <= n ? "f" : k === n + 1 ? "a" : "p") + '"><i>' + (k <= n ? "✓" : k) + "</i>" + esc(i === 0 && p.papel === "vendedor" ? "Pago pelo cliente" : t) + "</div>"; }).join("");
  }
  /* bloco da encomenda: cliente (as minhas compras) ou vendedor (na publicação vendida) */
  function bloco(p) {
    var cli = p.papel === "cliente", s = p.estado, bt = "";
    if (cli && s === "cotado") bt = '<div class="mkpg" data-mkpg="' + esc(p.id) + '"><b>🚚 Transporte: ' + esc(din(p.transporte, p.moeda)) + (p.transportadora ? " · " + esc(p.transportadora) : "") + '</b>' + caixa("mk_transporte", p.id, din(p.transporte, p.moeda)) + "</div>";
    if (cli && s === "enviado") bt = '<div class="bs"><button type="button" data-mkp="recebi" data-id="' + esc(p.id) + '">📦 Recebi</button></div>';
    if (!cli && s === "pago") bt = '<div class="bs"><button type="button" data-mkp="entreguei" data-id="' + esc(p.id) + '">🤝 Entreguei ao agente</button></div>';
    return '<div class="mkp"><div class="tt">' + (cli ? "📦 A minha encomenda" : "🛒 Vendida") + " · #" + esc(p.codigo) + "</div>" +
      (!cli && s !== "pago" ? '<div style="font-size:12.5px;color:#166534;font-weight:700;margin-top:4px">' + (s === "concluido" ? "✅ Concluído" : "Entregue ao agente BBabilônia.") + "</div>" : "") +
      (cli ? etapas(p) : "") + ((p.coletado_fotos || []).length && cli ? '<div class="fo">' + p.coletado_fotos.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener"><img src="' + esc(u) + '" alt=""></a>'; }).join("") + "</div>" : "") +
      (cli && p.rastreio ? '<div style="font-size:12.5px;margin-top:4px">Nº de rastreamento: <b>' + esc(p.rastreio) + "</b></div>" : "") + bt + '<div class="m" style="font-size:12.5px;color:#dc2626" data-mkpm="' + esc(p.id) + '"></div></div>';
  }
  /* caixa M-Pesa: número + Pagar (o PIN aparece no telemóvel) */
  function caixa(tipo, id, valor) {
    return '<div data-mkcx="' + esc(tipo) + '" data-alvo="' + esc(id) + '"><input type="tel" inputmode="tel" placeholder="Número M-Pesa (84 ou 85)" data-mktel>' +
      '<button type="button" data-mkpagar>Pagar ' + esc(valor) + '</button><p class="m" data-mkm></p></div>';
  }
  function caixaCompra(anuncio, valor) { return '<div class="mkpg"><b>🛒 Comprar · ' + esc(valor) + "</b>" + caixa("mk_compra", anuncio, valor) + "</div>"; }
  var cfg = null;
  async function pagar(b) {
    var cx = b.closest("[data-mkcx]"), m = cx.querySelector("[data-mkm]"), tel = (cx.querySelector("[data-mktel]") || {}).value || "";
    m.className = "m"; m.textContent = "";
    if (tel.replace(/\D/g, "").length < 9) { m.textContent = "Escreva o número do seu M-Pesa."; return; }
    var s = (await cfg.sb.auth.getSession()).data.session; if (!s) { m.textContent = "Entre na sua conta."; return; }
    var tipo = cx.getAttribute("data-mkcx"), alvo = cx.getAttribute("data-alvo"), t0 = b.textContent;
    b.disabled = true; b.textContent = "Veja o telemóvel e ponha o PIN…";
    try {
      var corpo = { tipo: tipo, telefone: tel }; if (tipo === "mk_compra") corpo.anuncio_id = alvo; else corpo.pedido_id = alvo;
      var r = await fetch("/api/mpesa-pagar", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + s.access_token }, body: JSON.stringify(corpo) });
      var j = {}; try { j = await r.json(); } catch (x) {}
      if (!r.ok || j.erro) { m.textContent = j.erro || "Não foi possível pagar."; b.disabled = false; b.textContent = t0; return; }
      cx.innerHTML = '<p class="m ok">✅ Pago (' + esc(j.referencia || "") + ").</p>";
      if (cfg.aoPagar) cfg.aoPagar(tipo, alvo);
    } catch (x) { m.textContent = "Sem ligação. Se o M-Pesa já lhe pediu o PIN, espere antes de pagar outra vez."; b.disabled = false; b.textContent = t0; }
  }
  d.addEventListener("click", async function (e) {
    if (!cfg) return;
    var b = e.target.closest("[data-mkpagar]"); if (b && !b.disabled) { pagar(b); return; }
    var a = e.target.closest("[data-mkp]"); if (!a || a.disabled) return;
    var id = a.getAttribute("data-id"), m = d.querySelector('[data-mkpm="' + id + '"]');
    a.disabled = true;
    var r = await cfg.sb.rpc(a.getAttribute("data-mkp") === "recebi" ? "mk_cliente_recebi" : "mk_vendedor_entregou", { p_id: id });
    a.disabled = false;
    if (r.error) { if (m) m.textContent = r.error.message; return; }
    if (cfg.aoMudar) cfg.aoMudar();
  });
  async function meus(sb) { var r = await sb.rpc("mk_meus_pedidos"); return r.error ? [] : (r.data || []); }
  function caixaLink(id, valor) { return '<div class="mkpg" style="margin-top:4px">' + caixa("mk_link", id, valor) + "</div>"; }
  window.BBMkPed = { iniciar: function (o) { cfg = o; }, bloco: bloco, caixaCompra: caixaCompra, caixaLink: caixaLink, meus: meus };
})();
