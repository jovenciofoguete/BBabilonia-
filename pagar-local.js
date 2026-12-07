/* pagar-local.js — BBabilônia (07/12/2026)
   Pagamento por país (só anúncios: mensalidade/anuidade e destaque).
   Quando o dono põe meios de receber para um país (painel do dono › Pagamento por país),
   as contas desse país pagam para esses meios e enviam o comprovativo; a equipa aprova.
   Uso: BBLocal.form(caixa, sb, { meios:[{id,nome,numero,recetor,moeda,cambio}], valor:function(meio){return "1 000 TZS"},
                                  enviar:async function(meioId, texto, fotos){ return await sb.rpc(...) }, fim:function(){} }) */
(function () {
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function locais(meios) { return (meios || []).filter(function (m) { return m.id === "m1" || m.id === "m2"; }); }

  function form(cx, sb, o) {
    var ms = locais(o.meios);
    cx.innerHTML =
      '<div data-bbl style="margin-top:10px">' +
      '<p style="font-size:13.5px;color:#475569;margin:6px 0">Pague para um destes números e envie o comprovativo. A BBabilônia confirma e fica pago.</p>' +
      ms.map(function (m, i) {
        return '<label style="display:flex;gap:8px;align-items:flex-start;border:2px solid #e5e7eb;border-radius:12px;padding:10px;margin:6px 0">' +
          '<input type="radio" name="bblm" value="' + esc(m.id) + '"' + (i === 0 ? " checked" : "") + ' style="width:auto;margin:3px 0 0">' +
          '<span><b>' + esc(m.nome || "Meio") + '</b> · ' + esc(m.numero) + '<br><small style="color:#64748b">Em nome de ' + esc(m.recetor || "") + '</small><br>' +
          '<b style="color:#c2410c" data-bblv="' + esc(m.id) + '">' + esc(o.valor ? o.valor(m) : "") + "</b></span></label>";
      }).join("") +
      '<label style="display:block;font-weight:700;margin-top:10px">📷 Foto do comprovativo (até 5)</label>' +
      '<input type="file" accept="image/*" multiple data-bblf style="margin-top:6px">' +
      '<label style="display:block;font-weight:700;margin-top:10px">✉️ Texto da transferência (a mensagem que recebeu)</label>' +
      '<textarea data-bblt rows="3" style="width:100%;box-sizing:border-box;margin-top:6px" placeholder="Cole aqui a mensagem da transferência"></textarea>' +
      '<button class="bt" type="button" data-bbls style="margin-top:10px;background:#10b981">Enviar comprovativo</button>' +
      '<p class="msg" data-bblm></p></div>';
    var b = cx.querySelector("[data-bbls]"), msg = cx.querySelector("[data-bblm]");
    b.onclick = async function () {
      msg.className = "msg"; msg.textContent = "";
      var mi = (cx.querySelector("input[name=bblm]:checked") || {}).value;
      var fs = [].slice.call(cx.querySelector("[data-bblf]").files || []);
      var tx = cx.querySelector("[data-bblt]").value.trim();
      if (!mi) { msg.textContent = "Escolha o número para onde pagou."; return; }
      if (!fs.length) { msg.textContent = "Carregue a foto do comprovativo."; return; }
      if (fs.length > 5) { msg.textContent = "No máximo 5 fotos."; return; }
      if (tx.length < 10) { msg.textContent = "Cole o texto da transferência (a mensagem que recebeu)."; return; }
      b.disabled = true; b.textContent = "A enviar…";
      try {
        var s = (await sb.auth.getSession()).data.session; if (!s) throw new Error("Entre de novo na sua conta.");
        var cam = [];
        for (var i = 0; i < fs.length; i++) {
          var f = fs[i], ext = ((f.name || "").split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
          var p = s.user.id + "/servicos/" + Date.now() + "-" + i + "." + ext;
          var up = await sb.storage.from("provas-envio").upload(p, f, { contentType: f.type || undefined, upsert: false });
          if (up.error) throw new Error("A foto não carregou. Tente de novo.");
          cam.push(p);
        }
        var r = await o.enviar(mi, tx, cam);
        if (r && r.error) throw new Error(r.error.message);
        msg.className = "msg ok"; msg.textContent = "✅ Comprovativo enviado. A BBabilônia vai confirmar e recebe um aviso.";
        b.style.display = "none";
        if (o.fim) setTimeout(o.fim, 1500);
      } catch (e) { msg.textContent = e.message || "Erro. Tente de novo."; b.disabled = false; b.textContent = "Enviar comprovativo"; }
    };
    return cx;
  }
  window.BBLocal = { form: form, locais: locais, atualizar: function (cx, o) { [].forEach.call(cx.querySelectorAll("[data-bblv]"), function (e) { var m = locais(o.meios).filter(function (x) { return x.id === e.getAttribute("data-bblv"); })[0]; if (m && o.valor) e.textContent = o.valor(m); }); } };
})();
