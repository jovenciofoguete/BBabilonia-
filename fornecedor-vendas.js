/* fornecedor-vendas.js — BBabilônia (07/12/2026) · página do saldo do fornecedor (fornecedor-saldo.html)
   Cartão "📊 Vendas e entradas": saldo disponível, total vendido, à espera de libertar e cada venda com o seu estado,
   mesmo que o dinheiro ainda não esteja no saldo (Hoje / Semana / Mês / Tudo). Função fornecedor_vendas do Supabase. */
(function () {
  if (window.__bbVendas) return; window.__bbVendas = 1;
  var d = document, SB = "https://dsfoqoeawvjafypycldz.supabase.co", K = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0", CH = "sb-dsfoqoeawvjafypycldz-auth-token";
  var P = "mes";
  function tok() { try { var s = JSON.parse(localStorage.getItem(CH) || "null"); if (s && s.currentSession) s = s.currentSession; return s && s.access_token; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function din(v, m) { return Number(v || 0).toLocaleString("pt-PT", { maximumFractionDigits: 2 }) + " " + (m || ""); }
  function dt(t) { try { return new Date(t).toLocaleDateString("pt-PT", { day: "2-digit", month: "2-digit" }); } catch (e) { return ""; } }
  function desde() { var x = new Date(); if (P === "hoje") { x.setHours(0, 0, 0, 0); return x.toISOString(); } if (P === "semana") { x.setDate(x.getDate() - 7); return x.toISOString(); } if (P === "mes") { x.setDate(x.getDate() - 30); return x.toISOString(); } return null; }
  var css = d.createElement("style");
  css.textContent = "#bb-vendas .tb{display:flex;gap:6px;margin:6px 0 10px}#bb-vendas .tb button{flex:1;border:1.5px solid #e2e8f0;background:#fff;border-radius:20px;padding:7px 4px;font:inherit;font-size:13px;font-weight:700;color:#334155}" +
    "#bb-vendas .tb button.on{background:#f97316;border-color:#f97316;color:#fff}#bb-vendas .k{display:grid;grid-template-columns:1fr 1fr;gap:8px}#bb-vendas .kp{background:#fff7ed;border-radius:12px;padding:10px}" +
    "#bb-vendas .kp small{display:block;font-size:12px;color:#9a3412}#bb-vendas .kp b{display:block;font-size:16px}#bb-vendas .rw{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #f1f5f9}" +
    "#bb-vendas .rw span:last-child{font-weight:700;text-align:right;white-space:nowrap}#bb-vendas .bars{display:flex;align-items:flex-end;gap:5px;height:70px;margin-top:10px}#bb-vendas .bars div{flex:1;background:#fdba74;border-radius:4px 4px 0 0;min-height:2px}" +
    "#bb-vendas .bl{display:flex;gap:5px;font-size:10.5px;color:#64748b;margin-top:3px}#bb-vendas .bl span{flex:1;text-align:center;overflow:hidden}";
  d.head.appendChild(css);
  var EST = { no_saldo: "✅ no saldo", a_espera: "⏳ à espera", em_levantamento: "🏦 em levantamento", recebido: "💸 recebido", em_disputa: "⚠️ em disputa" };
  function moedas(t, c) { var k = Object.keys(t || {}); return k.length ? k.map(function (m) { return din(t[m][c], m); }).join("<br>") : din(0, "MZN"); }
  async function carregar() {
    var bx = d.getElementById("bb-vendas"); if (!bx) return;
    var o = bx.querySelector(".ct"); o.innerHTML = '<p class="sub">A carregar…</p>';
    try {
      var r = await fetch(SB + "/rest/v1/rpc/fornecedor_vendas", { method: "POST", headers: { apikey: K, Authorization: "Bearer " + (tok() || K), "Content-Type": "application/json" }, body: JSON.stringify({ p_desde: desde() }) });
      var j = await r.json().catch(function () { return null; });
      if (!r.ok) throw new Error(/fornecedor_vendas/.test(JSON.stringify(j)) ? "Falta correr o SQL novo no Supabase (estatísticas)." : ((j && j.message) || "Erro"));
      var t = j.totais || {}, L = j.vendas || [], n = 0; Object.keys(t).forEach(function (m) { n += Number(t[m].n || 0); });
      var dias = {}, ord = []; L.slice().reverse().forEach(function (x) { var k = dt(x.em); if (!(k in dias)) { dias[k] = 0; ord.push(k); } if (x.moeda === "MZN") dias[k] += Number(x.valor || 0); });
      ord = ord.slice(-12); var mx = Math.max.apply(null, ord.map(function (k) { return dias[k]; }).concat([1]));
      o.innerHTML = '<div class="k"><div class="kp"><small>Saldo disponível</small><b>' + moedas(t, "no_saldo") + '</b></div><div class="kp"><small>Total vendido</small><b>' + moedas(t, "vendido") + "</b></div>" +
        '<div class="kp"><small>À espera de libertar</small><b>' + moedas(t, "a_espera") + '</b></div><div class="kp"><small>Vendas</small><b>' + n + "</b></div></div>" +
        (ord.length ? '<div class="bars">' + ord.map(function (k) { return '<div style="height:' + Math.max(2, Math.round(dias[k] / mx * 100)) + '%"></div>'; }).join("") + '</div><div class="bl">' + ord.map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("") + "</div>" : "") +
        '<h3 style="font-size:14.5px;margin:12px 0 4px">Cada venda e entrada</h3>' +
        (L.length ? L.map(function (x) { return '<div class="rw"><span>' + esc(dt(x.em)) + " · " + esc(x.produtos) + '<br><small style="color:#64748b">Pedido #' + esc(x.pedido) + "</small></span><span>" + din(x.valor, x.moeda) + "<br><small>" + (EST[x.estado] || esc(x.estado)) + "</small></span></div>"; }).join("") : '<p class="sub">Ainda não há vendas neste período.</p>');
    } catch (e) { o.innerHTML = '<p class="msg" style="color:#b91c1c">' + esc(e.message || e) + "</p>"; }
  }
  function montar() {
    var vf = d.getElementById("v-forn"); if (!vf || vf.classList.contains("hide") || d.getElementById("bb-vendas")) return;
    var bx = d.createElement("div"); bx.className = "cx"; bx.id = "bb-vendas";
    bx.innerHTML = '<h2>📊 Vendas e entradas</h2><div class="tb">' + [["hoje", "Hoje"], ["semana", "Semana"], ["mes", "Mês"], ["tudo", "Tudo"]].map(function (p) { return '<button type="button" data-vp="' + p[0] + '"' + (p[0] === P ? ' class="on"' : "") + ">" + p[1] + "</button>"; }).join("") + '</div><div class="ct"></div>';
    var p1 = vf.querySelector(".cx"); if (p1) p1.insertAdjacentElement("afterend", bx); else vf.insertBefore(bx, vf.firstChild);
    bx.querySelectorAll("[data-vp]").forEach(function (b) { b.onclick = function () { P = b.getAttribute("data-vp"); bx.querySelectorAll("[data-vp]").forEach(function (x) { x.classList.toggle("on", x === b); }); carregar(); }; });
    carregar();
  }
  setInterval(montar, 800); montar();
})();
