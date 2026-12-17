/* marketplace-chat.js — BBabilônia (17/12/2026)
   Conversa do Marketplace e Serviços entre o cliente e quem publicou.
   Texto, fotos e vídeos (botão 📎 à esquerda da barra de escrever). Sem anticontacto (o Marketplace mostra o contacto).
   Usado por servicos.html (cliente: "💬 Conversar") e servicos-registar.html (quem publicou: "💬 Mensagens").
   Precisa do SQL MK-CHAT (mk_enviar, mk_conversa, mk_conversas). */
(function () {
  if (window.BBMkChat) return;
  var d = document, ab = null, timer = null, ultimo = "", enviando = false, anexos = [];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var css = d.createElement("style");
  css.textContent =
    "#mkc{position:fixed;inset:0;z-index:50;background:#f0f2f5;display:flex;flex-direction:column}" +
    "#mkc .hd{display:flex;align-items:center;gap:6px;background:linear-gradient(135deg,#ff6a00,#ff8c1a);color:#fff;padding:8px}" +
    "#mkc .hd button{border:0;background:none;color:#fff;font-size:26px;width:44px;height:44px}#mkc .hd b{font-size:16px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#mkc .rf{display:flex;gap:8px;align-items:center;background:#fff;margin:8px;padding:8px;border-radius:12px;font-size:13px}" +
    "#mkc .rf img,#mkc .rf i{width:44px;height:44px;border-radius:8px;object-fit:cover;background:#f0f0f0;flex:none;font-style:normal;display:flex;align-items:center;justify-content:center;font-size:24px}" +
    "#mkc .ls{flex:1;overflow-y:auto;padding:4px 10px 10px;display:flex;flex-direction:column;gap:7px}" +
    "#mkc .m{max-width:80%;padding:7px 10px;border-radius:12px;font-size:14.5px;line-height:1.35;word-break:break-word;white-space:pre-line}" +
    "#mkc .m.eu{align-self:flex-end;background:#dcfce7}#mkc .m.ele{align-self:flex-start;background:#fff}" +
    "#mkc .m small{display:block;font-size:10.5px;color:#777;text-align:right;margin-top:2px}" +
    "#mkc .m img,#mkc .m video{display:block;max-width:100%;max-height:260px;border-radius:8px;margin-bottom:4px;background:#000}" +
    "#mkc .vz{text-align:center;color:#777;font-size:13.5px;padding:20px}" +
    "#mkc .px{display:flex;gap:6px;padding:0 10px;overflow-x:auto}#mkc .px div{position:relative;flex:none}" +
    "#mkc .px img,#mkc .px video{width:60px;height:60px;object-fit:cover;border-radius:8px;background:#000}" +
    "#mkc .px b{position:absolute;top:-5px;right:-5px;background:#ef4444;color:#fff;width:20px;height:20px;border-radius:50%;text-align:center;line-height:20px;font-size:13px}" +
    "#mkc .br{display:flex;gap:6px;align-items:center;padding:8px 10px calc(8px + env(safe-area-inset-bottom))}" +
    "#mkc .br label{width:42px;height:42px;border-radius:50%;background:#fff;border:2px solid #e5e7eb;display:flex;align-items:center;justify-content:center;font-size:20px;flex:none;cursor:pointer}" +
    "#mkc .br input[type=text]{flex:1;min-width:0;border:2px solid #e5e7eb;border-radius:999px;padding:10px 14px;font:inherit;font-size:15px;margin:0;background:#fff}" +
    "#mkc .br button{border:0;background:#16a34a;color:#fff;border-radius:999px;padding:11px 15px;font-weight:800;font-size:14px;flex:none}" +
    "#mkc .br button:disabled{opacity:.55}#mkc .er{color:#dc2626;font-size:13px;padding:0 12px}" +
    "#mkc .lk{align-self:stretch;max-width:100%;background:#fff;border:2px solid #10b981;border-radius:12px;padding:10px;font-size:13.5px}#mkc .lk .v{font-size:18px;font-weight:900;color:#065f46}" +
    "#mkc .pop{background:#fff;border-radius:14px;margin:0 10px 6px;padding:11px;box-shadow:0 6px 20px #0003;font-size:13.5px}#mkc .pop input{width:100%;border:2px solid #e5e7eb;border-radius:10px;padding:10px;font:inherit;font-size:16px;margin-top:6px}" +
    "#mkc .pop .nt{background:#f0fdf4;border-radius:10px;padding:8px;font-size:12.5px;margin-top:6px;color:#166534}#mkc .pop button{width:100%;border:0;border-radius:10px;padding:10px;font-weight:800;color:#fff;background:#10b981;margin-top:8px}";
  d.head.appendChild(css);
  function hora(t) { try { var x = new Date(t); return x.toLocaleDateString("pt-PT", { day: "2-digit", month: "2-digit" }) + " " + x.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } }
  function midia(m) {
    return (m || []).map(function (x) {
      if (!x || !/^https?:\/\//.test(x.url || "")) return "";
      return x.tipo === "video" ? '<video src="' + esc(x.url) + '" controls playsinline preload="metadata"></video>' : '<a href="' + esc(x.url) + '" target="_blank" rel="noopener"><img src="' + esc(x.url) + '" alt="" loading="lazy"></a>';
    }).join("");
  }
  var PCT = null;
  function num(v) { return Number(v || 0).toLocaleString("pt-PT", { maximumFractionDigits: 2 }); }
  /* link de pagamento: o cliente paga aqui (M-Pesa); quem publicou vê o valor e se já foi pago */
  function cartaoLink(x) {
    var k = x.link, pago = k.estado !== "aguarda_pagamento";
    return '<div class="lk"><b>🔗 Link de pagamento</b><div class="v">' + esc(num(k.valor) + " " + (k.moeda || "MZN")) + "</div>" +
      (x.eu ? '<div style="font-size:12.5px">Você recebe ' + esc(num(k.vendedor) + " " + (k.moeda || "MZN")) + " · " + (pago ? "✅ Pago" : "⏳ À espera do pagamento") + "</div>"
        : pago ? '<div style="font-size:13px;color:#166534;font-weight:700">✅ Pago</div>' : (window.BBMkPed ? window.BBMkPed.caixaLink(k.id, num(k.valor) + " " + (k.moeda || "MZN")) : "")) +
      '<small style="display:block;font-size:10.5px;color:#777;text-align:right;margin-top:2px">' + esc(hora(x.criado_em)) + "</small></div>";
  }
  function pintar(l) {
    var k = JSON.stringify(l.map(function (x) { return x.id + ":" + (x.link ? x.link.estado : ""); }));

    if (k === ultimo) return; ultimo = k;
    var ls = d.getElementById("mkcLs"), fim = ls.scrollHeight - ls.scrollTop - ls.clientHeight < 80;
    ls.innerHTML = l.length ? l.map(function (x) {
      if (x.link) return cartaoLink(x);
      return '<div class="m ' + (x.eu ? "eu" : "ele") + '">' + midia(x.midia) + (x.texto ? esc(x.texto) : "") + "<small>" + esc(hora(x.criado_em)) + "</small></div>";
    }).join("") : '<div class="vz">Escreva a primeira mensagem.</div>';
    if (fim || l.length && l[l.length - 1].eu) ls.scrollTop = ls.scrollHeight;
  }
  async function ler() {
    if (!ab) return;
    var r = await ab.sb.rpc("mk_conversa", { p_anuncio: ab.anuncio, p_cliente: ab.cliente || null });
    if (!ab) return;
    if (r.error) { erro(/function|find|exist/i.test(r.error.message) ? "Falta correr o SQL da conversa no Supabase." : r.error.message); return; }
    pintar(r.data || []);
  }
  function erro(t) { var e = d.getElementById("mkcEr"); if (e) e.textContent = t || ""; }
  function pintarAnexos() {
    var p = d.getElementById("mkcPx"); if (!p) return;
    p.innerHTML = anexos.map(function (a, i) { return "<div>" + (a.video ? '<video src="' + a.url + '" muted></video>' : '<img src="' + a.url + '" alt="">') + '<b data-tira="' + i + '">×</b></div>'; }).join("");
  }
  function reduzir(file) {
    return new Promise(function (ok) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var m = 1280, k = Math.min(1, m / Math.max(img.width, img.height)), c = d.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { URL.revokeObjectURL(u); ok(b || file); }, "image/jpeg", 0.82);
      };
      img.onerror = function () { URL.revokeObjectURL(u); ok(file); };
      img.src = u;
    });
  }
  async function enviar() {
    if (!ab || enviando) return;
    var inp = d.getElementById("mkcIn"), bt = d.getElementById("mkcEnv"), t = inp.value.trim();
    if (!t && !anexos.length) return;
    enviando = true; bt.disabled = true; erro("");
    try {
      var s = (await ab.sb.auth.getSession()).data.session; if (!s) throw new Error("Entre na sua conta.");
      var md = [];
      for (var i = 0; i < anexos.length; i++) {
        var a = anexos[i]; bt.textContent = (i + 1) + "/" + anexos.length + "…";
        var blob = a.video ? a.file : await reduzir(a.file), ext = a.video ? ((a.file.name.match(/\.(mp4|mov|webm|3gp|mkv)$/i) || [".mp4"])[0].toLowerCase()) : ".jpg";
        var cam = s.user.id + "/mk-chat-" + Date.now() + "-" + i + ext;
        var up = await ab.sb.storage.from("produtos").upload(cam, blob, { contentType: a.video ? (a.file.type || "video/mp4") : "image/jpeg" });
        if (up.error) throw new Error((a.video ? "O vídeo" : "A foto") + " não foi enviado(a): " + up.error.message);
        md.push({ url: ab.sb.storage.from("produtos").getPublicUrl(cam).data.publicUrl, tipo: a.video ? "video" : "foto" });
      }
      var r = await ab.sb.rpc("mk_enviar", { p_anuncio: ab.anuncio, p_cliente: ab.cliente || null, p_texto: t, p_midia: md });
      if (r.error) throw new Error(/function|find|exist/i.test(r.error.message) ? "Falta correr o SQL da conversa no Supabase." : r.error.message);
      inp.value = ""; anexos = []; pintarAnexos(); await ler();
      var ls = d.getElementById("mkcLs"); if (ls) ls.scrollTop = ls.scrollHeight;
    } catch (e) { erro(e.message || String(e)); }
    enviando = false; if (bt) { bt.disabled = false; bt.textContent = "Enviar"; }
  }
  function fechar(semHist) {
    var o = d.getElementById("mkc"); if (!o) return;
    clearInterval(timer); timer = null; ab = null; anexos = []; o.remove(); d.body.style.overflow = "";
    if (window.BBMkChat.aoFechar) try { window.BBMkChat.aoFechar(); } catch (e) {}
    if (!semHist && history.state && history.state.bbMkChat) history.back();
  }
  addEventListener("popstate", function () { if (d.getElementById("mkc")) fechar(true); });
  window.BBMkChat = {
    /* o: { sb, anuncio, cliente (só para quem publicou), venda (produto usado: link de pagamento 🔗), titulo, sub, foto } */
    abrir: function (o) {
      fechar(true); ab = o; ultimo = ""; anexos = [];
      var w = d.createElement("div"); w.id = "mkc";
      w.innerHTML = '<div class="hd"><button type="button" id="mkcX" aria-label="Voltar">&#8592;</button><b>💬 ' + esc(o.titulo || "Conversa") + "</b></div>" +
        '<div class="rf">' + (o.foto ? '<img src="' + esc(o.foto) + '" alt="">' : "<i>💬</i>") + "<div><b>" + esc(o.titulo || "") + "</b><br>" + esc(o.sub || "") + "</div></div>" +
        '<div class="ls" id="mkcLs"><div class="vz">A carregar…</div></div><div class="px" id="mkcPx"></div><p class="er" id="mkcEr"></p>' +
        '<div class="pop" id="mkcPop" style="display:none"><b>🔗 Link de pagamento</b><div style="margin-top:6px;font-weight:700">Preço combinado (MZN)</div><input type="number" id="mkcLv" min="1" step="any" inputmode="decimal"><div class="nt" id="mkcLn"></div><button type="button" id="mkcLe">Enviar link</button></div>' +
        '<div class="br"><label for="mkcF" title="Fotos e vídeos">📎</label>' + (o.cliente && o.venda ? '<label id="mkcL" title="Link de pagamento">🔗</label>' : "") + '<input type="file" id="mkcF" accept="image/*,video/*" multiple style="display:none">' +
        '<input type="text" id="mkcIn" placeholder="Escreva a mensagem…" maxlength="2000" autocomplete="off"><button type="button" id="mkcEnv">Enviar</button></div>';
      d.body.appendChild(w); d.body.style.overflow = "hidden";
      try { history.pushState({ bbMkChat: 1 }, "", location.href); } catch (e) {}
      d.getElementById("mkcX").onclick = function () { fechar(); };
      d.getElementById("mkcEnv").onclick = enviar;
      d.getElementById("mkcIn").onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); enviar(); } };
      d.getElementById("mkcF").onchange = function () {
        var msgE = "";
        Array.prototype.slice.call(this.files).forEach(function (f) {
          var v = /^video\//.test(f.type), im = /^image\//.test(f.type);
          if (!v && !im) return;
          if (anexos.length >= 9) { msgE = "No máximo 9 fotos ou vídeos de cada vez."; return; }
          if (v && f.size > 50 * 1024 * 1024) { msgE = "O vídeo é grande demais (máximo 50 MB)."; return; }
          anexos.push({ file: f, url: URL.createObjectURL(f), video: v });
        });
        this.value = ""; pintarAnexos(); erro(msgE);
      };
      d.getElementById("mkcPx").onclick = function (e) { var b = e.target.closest("[data-tira]"); if (!b) return; anexos.splice(Number(b.getAttribute("data-tira")), 1); pintarAnexos(); };
      if (o.cliente && o.venda) {
        if (PCT === null) o.sb.rpc("mk_taxa").then(function (r) { PCT = r.error ? null : Number(r.data); });
        d.getElementById("mkcL").onclick = function () { var p = d.getElementById("mkcPop"); p.style.display = p.style.display === "none" ? "block" : "none"; };
        d.getElementById("mkcLv").oninput = function () {
          var v = Number(this.value), n = d.getElementById("mkcLn");
          n.innerHTML = v > 0 && PCT !== null ? "O cliente paga <b>" + esc(num(Math.ceil(v * (1 + PCT / 100)))) + " MZN</b> (inclui " + esc(num(PCT)) + "%). Você recebe <b>" + esc(num(v)) + " MZN</b>." : "";
        };
        d.getElementById("mkcLe").onclick = async function () {
          var b = this, v = Number(d.getElementById("mkcLv").value); erro("");
          if (!(v > 0)) { erro("Escreva o preço combinado."); return; }
          b.disabled = true; var r = await ab.sb.rpc("mk_link_criar", { p_anuncio: ab.anuncio, p_cliente: ab.cliente, p_valor: v }); b.disabled = false;
          if (r.error) { erro(/function|find|exist/i.test(r.error.message) ? "Falta correr o SQL das compras do Marketplace no Supabase." : r.error.message); return; }
          d.getElementById("mkcPop").style.display = "none"; d.getElementById("mkcLv").value = ""; d.getElementById("mkcLn").innerHTML = ""; ultimo = ""; ler();
        };
      }
      ler(); timer = setInterval(ler, 4000);
    },
    fechar: fechar
  };
})();
