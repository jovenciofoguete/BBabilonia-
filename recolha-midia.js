/* recolha-midia.js — BBabilônia (07/12/2026)
   Agente de busca: "Já recolhi os produtos" pede até 3 fotos e 1 vídeo (máximo 30 segundos) dos produtos recolhidos.
   As fotos e o vídeo vão para o chat do pedido (o cliente vê e pode baixar). Usa a função verificacao_recolha do Supabase.
   Uso: BBRecolha.abrir(sb, order_id) -> Promise (resolve quando fica recolhido; rejeita se cancelar). */
(function () {
  if (window.BBRecolha) return;
  var d = document, MAXF = 3, MAXS = 30;
  var css = d.createElement("style");
  css.textContent = "#bb-rec{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99990;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,sans-serif}" +
    "#bb-rec .cx{background:#fff;color:#0f172a;border-radius:16px;padding:16px;width:100%;max-width:400px;max-height:92vh;overflow:auto}#bb-rec h3{margin:0 0 6px;font-size:18px}" +
    "#bb-rec p{margin:0 0 10px;font-size:13.5px;color:#475569}#bb-rec .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}" +
    "#bb-rec label{display:flex;flex-direction:column;align-items:center;justify-content:center;border:2px dashed #f97316;border-radius:12px;min-height:84px;font-size:12.5px;font-weight:800;color:#9a3412;text-align:center;cursor:pointer;overflow:hidden;position:relative}" +
    "#bb-rec label input{display:none}#bb-rec label img,#bb-rec label video{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;object-fit:cover}#bb-rec .v{margin-top:8px;min-height:90px}" +
    "#bb-rec .er{color:#b91c1c;font-size:13.5px;font-weight:700;min-height:18px;margin-top:8px}#bb-rec .bs{display:flex;gap:8px;margin-top:10px}" +
    "#bb-rec .bs button{flex:1;border:0;border-radius:12px;padding:13px;font:inherit;font-weight:800;font-size:15px;cursor:pointer}#bb-rec .no{background:#e2e8f0;color:#0f172a}#bb-rec .ok{background:#16a34a;color:#fff}#bb-rec button:disabled{opacity:.55}";
  (d.head || d.documentElement).appendChild(css);

  function duracao(f) {
    return new Promise(function (ok) {
      var v = d.createElement("video"); v.preload = "metadata"; v.muted = true;
      var u = URL.createObjectURL(f), fim = function (x) { URL.revokeObjectURL(u); ok(x); };
      v.onloadedmetadata = function () { fim(isFinite(v.duration) ? v.duration : 0); };
      v.onerror = function () { fim(-1); };
      setTimeout(function () { fim(-1); }, 8000);
      v.src = u;
    });
  }
  async function subir(sb, pid, f, nome) {
    var ext = ((f.name || "").split(".").pop() || (/^video/.test(f.type) ? "mp4" : "jpg")).toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    var cam = pid + "/recolha-" + nome + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7) + "." + ext;
    var r = await sb.storage.from("verificacoes").upload(cam, f, { contentType: f.type || undefined, upsert: false });
    if (r.error) throw new Error('"' + (f.name || nome) + '": ' + r.error.message);
    return sb.storage.from("verificacoes").getPublicUrl(cam).data.publicUrl;
  }
  /* botão voltar do telemóvel fecha a janela */
  function bbVoltar(fechar){var on=true;try{history.pushState(Object.assign({},history.state||{},{bbM:Date.now()}),"")}catch(e){}function pop(){if(!on)return;on=false;removeEventListener("popstate",pop);fechar()}addEventListener("popstate",pop);return function(){if(!on)return;on=false;removeEventListener("popstate",pop);try{if(history.state&&history.state.bbM)history.back()}catch(e){}}}
  function abrir(sb, pid) {
    return new Promise(function (resolve, reject) {
      var F = [null, null, null], V = null;
      var w = d.createElement("div"); w.id = "bb-rec";
      w.innerHTML = '<div class="cx" role="dialog" aria-modal="true"><h3>📦 Confirmar recolha</h3>' +
        "<p>Tire até 3 fotos e grave 1 vídeo (máximo 30 segundos) dos produtos recolhidos. Vão para o chat do cliente.</p>" +
        '<div class="g">' + [0, 1, 2].map(function (k) { return '<label data-f="' + k + '">📷 Foto ' + (k + 1) + '<input type="file" accept="image/*"></label>'; }).join("") + "</div>" +
        '<label class="v" data-v="1">🎥 Vídeo (máximo 30 segundos)<input type="file" accept="video/*" capture="environment"></label>' +
        '<div class="er"></div><div class="bs"><button type="button" class="no">Cancelar</button><button type="button" class="ok">✅ Confirmar que recolhi</button></div></div>';
      d.body.appendChild(w);
      var sair = bbVoltar(function () { w.remove(); reject(new Error("cancelado")); });
      var er = w.querySelector(".er"), bok = w.querySelector(".ok");
      w.querySelectorAll("label[data-f]").forEach(function (l) {
        var inp = l.querySelector("input"), k = +l.getAttribute("data-f");
        inp.onchange = function () {
          var f = inp.files && inp.files[0]; if (!f) return;
          if (!/^image\//.test(f.type)) { er.textContent = "Escolha uma foto."; return; }
          F[k] = f; er.textContent = "";
          var o = l.querySelector("img"); if (o) o.remove();
          var im = d.createElement("img"); im.src = URL.createObjectURL(f); l.appendChild(im);
        };
      });
      var lv = w.querySelector("label[data-v]"), iv = lv.querySelector("input");
      iv.onchange = async function () {
        var f = iv.files && iv.files[0]; iv.value = ""; if (!f) return;
        var s = await duracao(f);
        if (s > MAXS + 0.5) { er.textContent = "O vídeo tem " + Math.round(s) + " segundos. O máximo é " + MAXS + " segundos."; return; }
        if (s < 0) { er.textContent = "Não foi possível ler o vídeo. Grave outro."; return; }
        if (f.size > 50 * 1024 * 1024) { er.textContent = "O vídeo é grande demais (máximo 50 MB)."; return; }
        V = f; er.textContent = "";
        var o = lv.querySelector("video"); if (o) o.remove();
        var vv = d.createElement("video"); vv.muted = true; vv.playsInline = true; vv.src = URL.createObjectURL(f); lv.appendChild(vv);
      };
      w.querySelector(".no").onclick = function () { sair(); w.remove(); reject(new Error("cancelado")); };
      bok.onclick = async function () {
        var fs = F.filter(Boolean);
        if (!fs.length) { er.textContent = "Tire pelo menos 1 foto dos produtos recolhidos."; return; }
        if (!V) { er.textContent = "Grave o vídeo dos produtos recolhidos (máximo 30 segundos)."; return; }
        bok.disabled = true; er.textContent = "";
        try {
          var urls = [];
          for (var k = 0; k < fs.length; k++) { bok.textContent = "A enviar foto " + (k + 1) + "…"; urls.push(await subir(sb, pid, fs[k], "foto" + (k + 1))); }
          bok.textContent = "A enviar o vídeo…";
          var vu = await subir(sb, pid, V, "video");
          bok.textContent = "A confirmar…";
          var r = await sb.rpc("verificacao_recolha", { p_order: pid, p_fotos: urls, p_video: vu });
          if (r.error) throw new Error(/verificacao_recolha/.test(r.error.message) && /function|find/i.test(r.error.message) ? "Falta correr o SQL novo no Supabase (encomendas parte 1)." : r.error.message);
          sair(); w.remove(); resolve();
        } catch (e) { bok.disabled = false; bok.textContent = "✅ Confirmar que recolhi"; er.textContent = e.message || String(e); }
      };
    });
  }
  window.BBRecolha = { abrir: abrir, MAX_FOTOS: MAXF, MAX_SEG: MAXS };
})();
