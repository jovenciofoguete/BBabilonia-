/* loja-ligar.js — BBabilônia (07/12/2026) · painel do vendedor (suppliers.bbabilonia.com)
   Ao lado de "Sair": "⏻ Desligar loja" / "⏻ Ligar loja" e "🗑️ Eliminar loja" (só o dono da loja; os funcionários não veem).
   - Desligar: a loja e os produtos ficam invisíveis para os clientes, sem perder nada, até tocar em "Ligar loja".
   - Eliminar: apaga tudo o que publicou e a conta; o email fica livre para criar conta do zero. */
(function () {
  if (window.__bbLojaLigar) return; window.__bbLojaLigar = 1;
  var d = document, SB = "https://dsfoqoeawvjafypycldz.supabase.co", K = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0", CH = "sb-dsfoqoeawvjafypycldz-auth-token";
  var EST = null, aCarregar = false, ultimoTok = "";
  function sessao() { try { var s = JSON.parse(localStorage.getItem(CH) || "null"); if (s && s.currentSession) s = s.currentSession; return s && s.access_token ? s : null; } catch (e) { return null; } }
  function rpc(nome, corpo) {
    var s = sessao();
    return fetch(SB + "/rest/v1/rpc/" + nome, { method: "POST", headers: { apikey: K, Authorization: "Bearer " + (s ? s.access_token : K), "Content-Type": "application/json" }, body: JSON.stringify(corpo || {}) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { if (!r.ok) throw new Error((j && (j.message || j.erro)) || "Erro"); return j; }); });
  }
  var css = d.createElement("style");
  css.textContent =
    "#bbLg{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}" +
    "#bbLg button{border:2px solid #f97316;color:#c2410c;background:#fff;border-radius:20px;padding:7px 12px;font:inherit;font-weight:700;font-size:13.5px;cursor:pointer;float:none!important;margin:0!important}" +
    "#bbLg .r{border-color:#dc2626;color:#b91c1c}#bbLg .lig{background:#16a34a;color:#fff;border-color:#16a34a}" +
    "#bbLgAv{margin:14px 14px 0;border:2px solid #fca5a5;background:#fef2f2;border-radius:14px;padding:12px;font-size:14px;color:#7f1d1d}" +
    "#bbLgM{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99998;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif}" +
    "#bbLgM .cx{background:#fff;border-radius:16px;padding:18px;width:100%;max-width:380px;color:#0f172a}#bbLgM h3{margin:0 0 8px;font-size:18px}" +
    "#bbLgM .ex{background:#fff7ed;border-radius:12px;padding:11px;font-size:14px;color:#7c2d12;line-height:1.45}#bbLgM .ex.r{background:#fef2f2;color:#7f1d1d}" +
    "#bbLgM .bs{display:flex;gap:8px;margin-top:12px}#bbLgM .bs button{flex:1;border:0;border-radius:12px;padding:13px;font:inherit;font-weight:800;font-size:15px;cursor:pointer}" +
    "#bbLgM .no{background:#e2e8f0;color:#0f172a}#bbLgM .ok{background:#1e3a8a;color:#fff}#bbLgM .del{background:#dc2626;color:#fff}#bbLgM .er{color:#b91c1c;font-size:13.5px;font-weight:700;min-height:16px;margin-top:8px}#bbLgM button:disabled{opacity:.55}";
  (d.head || d.documentElement).appendChild(css);

  /* 07/12/2026: botão voltar do telemóvel fecha a janela */
  function bbVoltar(fechar){var on=true;try{history.pushState(Object.assign({},history.state||{},{bbM:Date.now()}),"")}catch(e){}function pop(){if(!on)return;on=false;removeEventListener("popstate",pop);fechar()}addEventListener("popstate",pop);return function(){if(!on)return;on=false;removeEventListener("popstate",pop);try{if(history.state&&history.state.bbM)history.back()}catch(e){}}}
  function janela(tit, txt, verm, botao, cls, acao) {
    var w = d.createElement("div"); w.id = "bbLgM";
    w.innerHTML = '<div class="cx" role="dialog" aria-modal="true"><h3>' + tit + '</h3><div class="ex' + (verm ? " r" : "") + '">' + txt + '</div><div class="er"></div>' +
      '<div class="bs"><button type="button" class="no">Cancelar</button><button type="button" class="' + cls + '">' + botao + '</button></div></div>';
    d.body.appendChild(w);
    var sair = bbVoltar(function () { w.remove(); });
    var b = w.querySelector("." + cls), er = w.querySelector(".er");
    w.querySelector(".no").onclick = function () { sair(); w.remove(); };
    b.onclick = function () {
      b.disabled = true; er.textContent = "";
      acao().then(function () { sair(); w.remove(); }, function (e) { b.disabled = false; er.textContent = e.message || String(e); });
    };
  }
  function desligar() {
    janela("⏻ Desligar a loja?", 'A loja e os seus produtos ficam <b>invisíveis para os clientes</b> até tocar em <b>"Ligar loja"</b>. Não perde dados nem produtos publicados.',
      false, "Desligar", "ok", function () { return rpc("loja_ligar", { p_ligar: false }).then(function (j) { EST = j; pintar(); }); });
  }
  function ligar() {
    var b = d.getElementById("bbLgLiga"); if (b) b.disabled = true;
    rpc("loja_ligar", { p_ligar: true }).then(function (j) { EST = j; pintar(); }, function (e) { if (b) b.disabled = false; alert(e.message); });
  }
  function eliminar() {
    janela("🗑️ Eliminar a loja?", 'Tudo o que publicou desaparece: loja, produtos, fotos e documentos. A conta é apagada como se este email <b>nunca tivesse criado conta</b>. Para usar o mesmo email terá de criar conta do zero. <b>Não dá para desfazer.</b>',
      true, "Eliminar para sempre", "del", function () {
        var s = sessao(), uid = s && s.user && s.user.id;
        return rpc("loja_eliminar", {}).then(function () {
          try {
            localStorage.removeItem(CH);
            var l = JSON.parse(localStorage.getItem("bb-contas") || "[]").filter(function (c) { return c.id !== uid; });
            localStorage.setItem("bb-contas", JSON.stringify(l));
          } catch (e) {}
          try { window.top.location.replace("/"); } catch (e) { location.replace("/"); }
        });
      });
  }
  function pintar() {
    var top = d.querySelector(".top"), sair = d.getElementById("bSairTopo");
    var row = d.getElementById("bbLg"), av = d.getElementById("bbLgAv");
    var mostra = top && sair && !sair.classList.contains("hide") && EST && EST.tem_loja;
    if (!mostra) {
      if (row) { if (sair && sair.parentNode === row) top.insertBefore(sair, top.firstChild); row.remove(); }
      if (av) av.remove();
      return;
    }
    if (!row) { row = d.createElement("div"); row.id = "bbLg"; top.appendChild(row); }
    var des = !!EST.desligada;
    row.innerHTML = (des ? '<button type="button" class="lig" id="bbLgLiga">⏻ Ligar loja</button>' : '<button type="button" id="bbLgDes">⏻ Desligar loja</button>') +
      '<button type="button" class="r" id="bbLgEli">🗑️ Eliminar loja</button>';
    row.appendChild(sair);   /* o "Sair" fica na mesma linha */
    if (des) d.getElementById("bbLgLiga").onclick = ligar; else d.getElementById("bbLgDes").onclick = desligar;
    d.getElementById("bbLgEli").onclick = eliminar;
    if (des && !av) { av = d.createElement("div"); av.id = "bbLgAv"; av.innerHTML = '⏸️ <b>Loja desligada.</b> Os clientes não veem a loja nem os produtos. Toque em "Ligar loja" para voltar a aparecer.'; top.parentNode.insertBefore(av, top.nextSibling); }
    if (!des && av) av.remove();
  }
  function vigiar() {
    var s = sessao(), sair = d.getElementById("bSairTopo");
    var tok = s ? s.access_token : "";
    if (tok !== ultimoTok) { ultimoTok = tok; EST = null; }
    if (s && sair && !sair.classList.contains("hide") && !EST && !aCarregar) {
      aCarregar = true;
      rpc("loja_ligar", {}).then(function (j) { EST = j || { tem_loja: false }; }, function () { EST = { tem_loja: false }; }).then(function () { aCarregar = false; pintar(); });
      return;
    }
    var row = d.getElementById("bbLg");
    if (EST && EST.tem_loja && sair && !sair.classList.contains("hide") && (!row || sair.parentNode !== row)) pintar();
    if (row && (!sair || sair.classList.contains("hide") || !s)) pintar();
  }
  setInterval(vigiar, 800); vigiar();
})();
