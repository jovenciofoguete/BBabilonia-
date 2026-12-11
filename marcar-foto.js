/* marcar-foto.js — BBabilônia (10/12/2026)
   Marcar uma foto antes de a juntar a uma mensagem automática: ⭕ círculo, ➜ seta, 🔤 texto, ↩️ desfazer.
   Uso: window.MarcarFoto.abrir(ficheiro) → Promise com o ficheiro PNG marcado (ou null se cancelar). */
(function () {
  if (window.MarcarFoto) return;
  var VERM = "#ef4444";
  var css = document.createElement("style");
  css.textContent =
    ".mf-f{position:fixed;top:0;right:0;bottom:0;left:0;background:#000;z-index:80;display:flex;flex-direction:column}" +
    ".mf-t{display:flex;gap:6px;padding:10px;background:#111;flex:none;overflow-x:auto}" +
    ".mf-t button{flex:1;min-width:64px;border:0;border-radius:12px;padding:10px 6px;font:inherit;font-size:13px;font-weight:800;background:#2a2a2a;color:#fff}" +
    ".mf-t button.on{background:#fff;color:#111}" +
    ".mf-c{flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none}" +
    ".mf-c canvas{max-width:100%;max-height:100%;background:#fff}" +
    ".mf-b{display:flex;gap:8px;padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px));background:#111;flex:none}" +
    ".mf-b button{flex:1;border:0;border-radius:12px;padding:13px;font:inherit;font-size:15px;font-weight:800}" +
    ".mf-i{color:#bbb;font-size:12.5px;text-align:center;padding:4px 10px 0;background:#111}";
  document.head.appendChild(css);

  function carregar(f) {
    return new Promise(function (ok, falha) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = function () { falha(new Error("Não foi possível abrir esta imagem.")); };
      im.src = u;
    });
  }

  function desenharSeta(c, x1, y1, x2, y2, lw) {
    var a = Math.atan2(y2 - y1, x2 - x1), p = lw * 4;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.beginPath(); c.moveTo(x2, y2);
    c.lineTo(x2 - p * Math.cos(a - 0.5), y2 - p * Math.sin(a - 0.5));
    c.lineTo(x2 - p * Math.cos(a + 0.5), y2 - p * Math.sin(a + 0.5));
    c.closePath(); c.fill();
  }

  function pintar(ctx, im, marcas, atual) {
    var W = ctx.canvas.width, H = ctx.canvas.height, lw = Math.max(3, Math.round(Math.min(W, H) / 120));
    ctx.clearRect(0, 0, W, H); ctx.drawImage(im, 0, 0, W, H);
    ctx.strokeStyle = VERM; ctx.fillStyle = VERM; ctx.lineWidth = lw; ctx.lineCap = "round";
    marcas.concat(atual ? [atual] : []).forEach(function (m) {
      if (m.t === "circ") {
        var cx = (m.x1 + m.x2) / 2, cy = (m.y1 + m.y2) / 2, rx = Math.abs(m.x2 - m.x1) / 2, ry = Math.abs(m.y2 - m.y1) / 2;
        ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(rx, 4), Math.max(ry, 4), 0, 0, Math.PI * 2); ctx.stroke();
      } else if (m.t === "seta") {
        desenharSeta(ctx, m.x1, m.y1, m.x2, m.y2, lw);
      } else if (m.t === "txt") {
        var fs = Math.max(16, Math.round(Math.min(W, H) / 18));
        ctx.font = "800 " + fs + "px system-ui,sans-serif";
        var w = ctx.measureText(m.s).width, pad = fs * 0.35;
        ctx.fillStyle = VERM; ctx.fillRect(m.x1 - pad, m.y1 - fs - pad * 0.4, w + pad * 2, fs + pad * 1.4);
        ctx.fillStyle = "#fff"; ctx.fillText(m.s, m.x1, m.y1); ctx.fillStyle = VERM;
      }
    });
  }

  function abrir(f) {
    return carregar(f).then(function (im) {
      return new Promise(function (ok) {
        var max = 1600, esc = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
        var fr = document.createElement("div"); fr.className = "mf-f";
        fr.innerHTML =
          '<div class="mf-t"><button type="button" data-f="circ" class="on">⭕ Círculo</button><button type="button" data-f="seta">➜ Seta</button>' +
          '<button type="button" data-f="txt">🔤 Texto</button><button type="button" data-f="undo">↩️ Desfazer</button></div>' +
          '<div class="mf-i">Toque e arraste na foto para marcar onde o cliente deve tocar.</div>' +
          '<div class="mf-c"><canvas></canvas></div>' +
          '<div class="mf-b"><button type="button" data-f="nao" style="background:#2a2a2a;color:#fff">Cancelar</button><button type="button" data-f="ok" style="background:#fff;color:#111">✓ Pronto</button></div>';
        document.body.appendChild(fr); document.body.style.overflow = "hidden";
        var cv = fr.querySelector("canvas"), ctx = cv.getContext("2d");
        cv.width = Math.round(im.naturalWidth * esc); cv.height = Math.round(im.naturalHeight * esc);
        var ferr = "circ", marcas = [], atual = null;
        pintar(ctx, im, marcas, null);
        function ponto(e) {
          var r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] || e.changedTouches[0] : e;
          return { x: (t.clientX - r.left) * cv.width / r.width, y: (t.clientY - r.top) * cv.height / r.height };
        }
        function ini(e) {
          e.preventDefault(); var p = ponto(e);
          if (ferr === "txt") {
            var s = prompt("Texto a pôr na foto (ex.: Toque aqui)", "Toque aqui");
            if (s && s.trim()) { marcas.push({ t: "txt", x1: p.x, y1: p.y, s: s.trim().slice(0, 40) }); pintar(ctx, im, marcas, null); }
            return;
          }
          atual = { t: ferr, x1: p.x, y1: p.y, x2: p.x, y2: p.y };
        }
        function mexe(e) { if (!atual) return; e.preventDefault(); var p = ponto(e); atual.x2 = p.x; atual.y2 = p.y; pintar(ctx, im, marcas, atual); }
        function fim(e) {
          if (!atual) return; if (e) e.preventDefault();
          if (Math.abs(atual.x2 - atual.x1) + Math.abs(atual.y2 - atual.y1) > 8) marcas.push(atual);
          atual = null; pintar(ctx, im, marcas, null);
        }
        cv.addEventListener("mousedown", ini); cv.addEventListener("mousemove", mexe); window.addEventListener("mouseup", fim);
        cv.addEventListener("touchstart", ini, { passive: false }); cv.addEventListener("touchmove", mexe, { passive: false }); cv.addEventListener("touchend", fim, { passive: false });
        function fechar(v) { window.removeEventListener("mouseup", fim); fr.remove(); document.body.style.overflow = ""; ok(v); }
        fr.querySelector(".mf-t").onclick = function (e) {
          var b = e.target.closest("button"); if (!b) return; var a = b.getAttribute("data-f");
          if (a === "undo") { marcas.pop(); pintar(ctx, im, marcas, null); return; }
          ferr = a; fr.querySelectorAll(".mf-t button").forEach(function (x) { x.classList.toggle("on", x === b); });
        };
        fr.querySelector(".mf-b").onclick = function (e) {
          var b = e.target.closest("button"); if (!b) return;
          if (b.getAttribute("data-f") === "nao") return fechar(null);
          cv.toBlob(function (bl) {
            if (!bl) return fechar(null);
            fechar(new File([bl], "marcada-" + Date.now() + ".png", { type: "image/png" }));
          }, "image/png");
        };
      });
    });
  }
  window.MarcarFoto = { abrir: abrir };
})();
