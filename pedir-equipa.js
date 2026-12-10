/* pedir-equipa.js — BBabilônia (10/12/2026)
   🙋 Pedir atendimento entre as equipas: o agente de busca avisa o atendimento (e o atendimento avisa a busca)
   quando está à espera da confirmação deles. A outra equipa recebe o aviso no sino e a bola vermelha no cartão.
   Uso: BBPedir.contar() → Promise(número por tratar) · BBPedir.montar(elemento) desenha a vista. */
(function () {
  if (window.BBPedir) return;
  var U = "https://dsfoqoeawvjafypycldz.supabase.co", K = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0", sb = null;
  function cli() { if (!sb && window.supabase) sb = window.supabase.createClient(U, K, window.ATD_AUTH || {}); return sb; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function erro(e) { return String((e && e.message) || e || "").replace(/^.*?exception:\s*/i, "") || "Algo falhou. Tente outra vez."; }
  function quando(d) {
    var t = new Date(d), s = (Date.now() - t) / 1000;
    if (s < 60) return "agora"; if (s < 3600) return Math.floor(s / 60) + " min"; if (s < 86400) return Math.floor(s / 3600) + " h";
    return t.toLocaleDateString("pt-PT", { day: "2-digit", month: "short" });
  }
  var css = document.createElement("style");
  css.textContent =
    ".bpq{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#111}.bpq h3{font-size:15px;margin:14px 2px 8px}" +
    ".bpq .cx{background:#fff;border:1.5px solid #d4d4d8;border-radius:14px;padding:12px;margin-bottom:10px}" +
    ".bpq .cx b{display:block;font-size:14px}.bpq .cx small{display:block;color:#6b7280;font-size:12px;margin-top:2px}.bpq .cx p{font-size:14px;margin:6px 0 0;white-space:pre-line}" +
    ".bpq input,.bpq textarea{width:100%;box-sizing:border-box;padding:11px;border:1.5px solid #d4d4d8;border-radius:12px;font:inherit;font-size:16px;margin-top:6px;background:#fff;color:#111}" +
    ".bpq textarea{min-height:80px}.bpq .bt{display:block;width:100%;margin-top:10px;padding:12px;border:0;border-radius:12px;font:inherit;font-size:15px;font-weight:800;background:#111;color:#fff}" +
    ".bpq .bt.l{background:#f3f4f6;color:#111}.bpq .bt:disabled{opacity:.5}.bpq .er{color:#dc2626;font-size:14px;margin-top:6px}.bpq .ok{color:#059669;font-size:14px;margin-top:6px}" +
    ".bpq .vz{color:#6b7280;font-size:13.5px;text-align:center;padding:14px 4px}.bpq .tg{display:inline-block;font-size:11.5px;font-weight:800;border-radius:10px;padding:2px 8px;margin-top:6px;background:#fef3c7;color:#92400e}.bpq .tg.ok{background:#d1fae5;color:#065f46}";
  document.head.appendChild(css);

  async function dados() { var r = await cli().rpc("bb_pedidos_equipa"); if (r.error) throw r.error; return r.data || { recebidos: [], enviados: [] }; }
  var ultimoN = 0;
  async function contar() { try { var x = await dados(); ultimoN = (x.recebidos || []).length; } catch (e) {} return ultimoN; }

  async function montar(el) {
    el.innerHTML = '<div class="bpq"><div class="vz">A carregar…</div></div>';
    var x;
    try { x = await dados(); } catch (e) { el.innerHTML = '<div class="bpq"><div class="cx er">' + esc(/function|exist/i.test(erro(e)) ? "Falta correr o SQL da parte 2 no Supabase." : erro(e)) + "</div></div>"; return; }
    var rec = x.recebidos || [], env = x.enviados || [];
    ultimoN = rec.length;
    var h = '<div class="bpq"><h3>📥 Pedidos que recebi (' + rec.length + ")</h3>" +
      (rec.length ? rec.map(function (p) {
        return '<div class="cx"><b>🙋 ' + esc(p.de || "Agente") + (p.order_id ? " · pedido #" + esc(String(p.order_id).slice(0, 8)) : "") + "</b><small>há " + quando(p.criado_em) + "</small><p>" + esc(p.texto) + "</p>" +
          '<button type="button" class="bt" data-bpq-t="' + esc(p.id) + '">✅ Já tratei</button></div>';
      }).join("") : '<div class="vz">Ninguém está à sua espera. 👍</div>') +
      '<h3>🙋 Pedir à outra equipa</h3><div class="cx"><small>Está à espera da confirmação da outra equipa? Escreva o que precisa: eles recebem logo o aviso.</small>' +
      '<input id="bpq-o" maxlength="60" placeholder="Número do pedido (opcional)"><textarea id="bpq-x" maxlength="500" placeholder="Ex.: Já enviei as fotos e o vídeo do produto. Confirmem, por favor."></textarea>' +
      '<div class="er" id="bpq-m"></div><button type="button" class="bt" id="bpq-e">Enviar o pedido</button></div>' +
      (env.length ? "<h3>📤 Os meus pedidos (7 dias)</h3>" + env.map(function (p) {
        return '<div class="cx"><b>' + (p.order_id ? "Pedido #" + esc(String(p.order_id).slice(0, 8)) : "Pedido") + "</b><small>há " + quando(p.criado_em) + "</small><p>" + esc(p.texto) + "</p>" +
          (p.tratado_em ? '<span class="tg ok">✅ Tratado' + (p.tratado_por ? " por " + esc(p.tratado_por) : "") + "</span>" : '<span class="tg">⏳ À espera</span>') + "</div>";
      }).join("") : "") + "</div>";
    el.innerHTML = h;
    el.querySelectorAll("[data-bpq-t]").forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true; var r = await cli().rpc("bb_tratar_pedido_equipa", { p_id: b.getAttribute("data-bpq-t") });
        if (r.error) { b.disabled = false; alert(erro(r.error)); return; }
        montar(el); if (window.BBPedir.aoMudar) window.BBPedir.aoMudar();
      };
    });
    var e = el.querySelector("#bpq-e");
    e.onclick = async function () {
      var m = el.querySelector("#bpq-m"), t = el.querySelector("#bpq-x").value.trim(); m.className = "er"; m.textContent = "";
      if (t.length < 3) { m.textContent = "Escreva o que precisa."; return; }
      if (window.FiltroContactos && window.FiltroContactos.verificar) { var f = window.FiltroContactos.verificar(t); if (f && f.ok === false) { m.textContent = f.motivo || "O texto tem contactos."; return; } }
      e.disabled = true; e.textContent = "A enviar…";
      var r = await cli().rpc("bb_pedir_equipa", { p_order: el.querySelector("#bpq-o").value.trim() || null, p_texto: t });
      if (r.error) { e.disabled = false; e.textContent = "Enviar o pedido"; m.textContent = erro(r.error); return; }
      await montar(el); var ok = el.querySelector("#bpq-m"); if (ok) { ok.className = "ok"; ok.textContent = "✅ Pedido enviado. A outra equipa já foi avisada."; }
    };
  }
  window.BBPedir = { contar: contar, montar: montar, n: function () { return ultimoN; }, aoMudar: null };
})();
