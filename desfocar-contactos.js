/* desfocar-contactos.js — BBabilônia (06/12/2026; 10/12/2026: rápido — 1 leitura, máx. 20 s por foto, menos falsos)
   Pedido do dono: nas fotos que o fornecedor publica, desfocar SÓ a parte que tem contacto, código QR,
   link, @perfil, nome da loja ou marca de água — o resto da foto fica igual.
   Uso: BBDesfocar.ficheiro(file) -> Promise<{ file, mudou, partes }>
   (devolve a foto nova já desfocada, ou a mesma foto se não houver nada para esconder). */
(function () {
  'use strict';
  if (window.BBDesfocar) return;

  var JSQR = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
  var TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  var MAXLADO = 2400;            // a foto publicada fica no máximo com 2400 px de lado
  var LER = 1100;                // tamanho usado para ler o texto (10/12/2026: mais pequeno = mais rápido)
  var LIMITE = 20000;            // (10/12/2026) no máximo 20 s por foto: se demorar mais, a foto segue como está (nunca fica parada)
  var worker = null;
  var LENTO = false;             // (10/12/2026) se o leitor de letras não responder a tempo, as fotos seguintes desta visita usam só o QR

  /* o que se esconde: contactos, links, @perfis, redes sociais, nome de loja/perfil e marca de água */
  var PALAVRAS = /(@[\w.]{3,}|www\.|https?:|\.com\b|\.co\b|\.mz\b|\.net\b|\.org\b|whats ?app|\bwhats\b|wechat|weixin|\bwx\b|\bvx\b|telegram|instagram|\binsta\b|facebook|\bfb\b|tiktok|youtube|twitter|snapchat|kwai|\bloja\b|\blojas\b|store|\bshop\b|boutique|\bmodas?\b|fashion|official|oficial|wholesale|atacado|revenda|encomend|contact|contato|contacto|\btel\b|\btelf?\b|\bcel\b|\bphone\b|follow|siga|perfil|profile|watermark|copyright|©|®|微信|电话|联系|淘宝|店|号)/i;
  var MEDIDA = /tamanh|medida|size|bust|waist|hip|chest|shoulder|length|cintura|peito|ombro|altura|comprimento|\bcm\b|inch/i;

  function carregar(src, pronto) {
    return new Promise(function (ok, erro) {
      if (pronto()) return ok();
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { pronto() ? ok() : erro(new Error('lib')); };
      s.onerror = function () { erro(new Error('lib')); };
      document.head.appendChild(s);
    });
  }

  function abrir(file) {
    return new Promise(function (ok, erro) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight, m = Math.max(w, h) || 1, e = Math.min(1, MAXLADO / m);
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * e)); c.height = Math.max(1, Math.round(h * e));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c);
      };
      img.onerror = function () { URL.revokeObjectURL(url); erro(new Error('img')); };
      img.src = url;
    });
  }

  function copia(c, lado, cinza, limiar) {
    var e = lado / Math.max(c.width, c.height);
    var o = document.createElement('canvas');
    o.width = Math.max(1, Math.round(c.width * e)); o.height = Math.max(1, Math.round(c.height * e));
    var x = o.getContext('2d'); x.drawImage(c, 0, 0, o.width, o.height);
    if (cinza) {   // cinzento com contraste esticado: lê melhor marcas de água claras
      var im = x.getImageData(0, 0, o.width, o.height), d = im.data, mn = 255, mx = 0, i, g;
      for (i = 0; i < d.length; i += 4) { g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; d[i] = g; if (g < mn) mn = g; if (g > mx) mx = g; }
      var f = mx > mn ? 255 / (mx - mn) : 1;
      for (i = 0; i < d.length; i += 4) { g = (d[i] - mn) * f; d[i] = d[i + 1] = d[i + 2] = g; }
      if (limiar) {  // só as letras escuras (<90) ou só as claras (>200) ficam pretas: tira riscas, tecido e chão
        for (i = 0; i < d.length; i += 4) {
          var on = limiar < 0 ? d[i] < -limiar : d[i] > limiar;
          d[i] = d[i + 1] = d[i + 2] = on ? 0 : 255;
        }
      }
      x.putImageData(im, 0, 0);
    }
    return { c: o, e: e };
  }

  /* telefone: 8 ou mais algarismos seguidos (com espaços/traços), mas não uma tabela de tamanhos (36 38 40 42) */
  function telefone(t) {
    var m = t.match(/\+?\d[\d\s\-().]{6,}\d/g) || [];
    return m.some(function (s) {
      var dig = s.replace(/\D/g, '');
      if (dig.length < 9) return false;   // (10/12/2026) 9+ algarismos: menos falsos (preços, códigos, tamanhos)
      var grupos = s.split(/[\s\-().]+/).filter(Boolean);
      return grupos.some(function (g) { return g.replace(/\D/g, '').length >= 4; });
    });
  }
  function linhaSuspeita(t) {
    t = String(t || '').trim();
    if (t.replace(/[^A-Za-z0-9一-鿿@]/g, '').length < 3) return false;
    if (telefone(t) && !MEDIDA.test(t)) return true;
    if (PALAVRAS.test(t)) return true;
    if (window.FiltroContactos && !MEDIDA.test(t)) { try { if (!window.FiltroContactos.verificar(t).ok) return true; } catch (e) {} }
    return false;
  }

  function linhasDe(data) {
    var out = [];
    if (data && data.blocks) data.blocks.forEach(function (b) { (b.paragraphs || []).forEach(function (p) { (p.lines || []).forEach(function (l) { out.push(l); }); }); });
    if (!out.length && data && data.lines) out = data.lines;
    return out;
  }

  async function lerLinhas(c, psm) {
    await carregar(TESS, function () { return typeof window.Tesseract !== 'undefined'; });
    if (!worker) { if (!window.__bbTessW) window.__bbTessW = window.Tesseract.createWorker('eng'); worker = await window.__bbTessW; }
    try { await worker.setParameters({ tessedit_pageseg_mode: String(psm || 3) }); } catch (e) {}
    var r = await worker.recognize(c, {}, { text: true, blocks: true });
    return linhasDe(r && r.data);
  }

  /* aperta a caixa às letras: usa as cópias a preto e branco (letras escuras / letras claras) e corta as margens sem letras */
  function apertar(bins, bb) {
    var melhor = null;
    bins.forEach(function (bn) {
      var x0 = Math.max(0, Math.floor(bb.x0 * bn.e)), y0 = Math.max(0, Math.floor(bb.y0 * bn.e));
      var x1 = Math.min(bn.c.width, Math.ceil(bb.x1 * bn.e)), y1 = Math.min(bn.c.height, Math.ceil(bb.y1 * bn.e));
      var w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return;
      var d = bn.ctx.getImageData(x0, y0, w, h).data, lin = new Array(h).fill(0), col = new Array(w).fill(0), tot = 0;
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4] < 128) { lin[y]++; col[x]++; tot++; }
      var fr = tot / (w * h); if (fr < 0.03 || fr > 0.7) return;      // aqui não há letras desta cor
      var ml = Math.max.apply(0, lin), mc = Math.max.apply(0, col);
      var ya = 0, yb = h - 1, xa = 0, xb = w - 1;
      while (ya < yb && lin[ya] < ml * 0.12) ya++; while (yb > ya && lin[yb] < ml * 0.12) yb--;
      while (xa < xb && col[xa] < mc * 0.05) xa++; while (xb > xa && col[xb] < mc * 0.05) xb--;
      var cand = { x0: (x0 + xa) / bn.e, y0: (y0 + ya) / bn.e, x1: (x0 + xb + 1) / bn.e, y1: (y0 + yb + 1) / bn.e, fr: Math.abs(fr - 0.25) };
      if (!melhor || cand.fr < melhor.fr) melhor = cand;
    });
    return melhor || bb;
  }

  async function caixasTexto(c) {
    var caixas = [];
    var g = copia(c, LER, true), esc = copia(c, LER, true, -90), cla = copia(c, LER, true, 200);
    var bins = [esc, cla].map(function (b) { return { c: b.c, e: b.e, ctx: b.c.getContext('2d') }; });
    // 1.º leitura normal; 2.º só as letras escuras; 3.º só as letras claras (marcas de água pretas ou brancas por cima da foto)
    /* (10/12/2026) uma só leitura (antes eram 3 seguidas e demorava minutos no telemóvel) */
    var passos = [{ p: g, psm: 11 }];
    for (var k = 0; k < passos.length; k++) {
      var p = passos[k].p, linhas = (await lerLinhas(p.c, passos[k].psm)).filter(function (l) { return l && l.bbox; });
      var texto = function (l) { return l.text || (l.words || []).map(function (w) { return w.text; }).join(' '); };
      /* (10/12/2026) só linhas lidas com segurança (letras mal lidas do tecido/fundo davam "contacto" sem haver nada) */
      var susp = linhas.filter(function (l) { return (l.confidence == null || l.confidence >= 60) && linhaSuspeita(texto(l)); });
      // o resto do mesmo contacto na mesma linha da foto (ex.: "4567" lido à parte de "Tel: 84 123")
      linhas.forEach(function (l) {
        if (susp.indexOf(l) > -1) return;
        var b = l.bbox, h = b.y1 - b.y0;
        var junto = susp.some(function (s) {
          var t = s.bbox, ht = t.y1 - t.y0, sob = Math.min(b.y1, t.y1) - Math.max(b.y0, t.y0);
          var gap = Math.max(t.x0 - b.x1, b.x0 - t.x1);
          return sob >= Math.min(h, ht) * 0.5 && gap < ht * 2.5 && h < ht * 1.8;
        });
        if (junto && /\d{2,}/.test(texto(l))) susp.push(l);
      });
      var desta = [];
      susp.forEach(function (l) {
        /* (06/12/2026) só no tamanho das letras: uma caixa por palavra, apertada às letras */
        var ws = (l.words || []).filter(function (w) {
          return w.bbox && /[A-Za-z0-9@\u4E00-\u9FFF]/.test(w.text || '') && (w.confidence == null || w.confidence >= 35 || /\d|@/.test(w.text || ''));
        });
        if (!ws.length) ws = [{ text: texto(l), bbox: l.bbox }];
        ws.forEach(function (w) {
          var bb = w.bbox;
          var o = apertar(bins, { x0: bb.x0 / p.e, y0: bb.y0 / p.e, x1: bb.x1 / p.e, y1: bb.y1 / p.e });
          desta.push({ x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1, t: 'texto' });
        });
      });
      // caixas muito mais altas do que as letras (tecido, gola, riscas lidas como letras) não contam
      var hs = desta.map(function (b) { return b.y1 - b.y0; }).sort(function (a, b) { return a - b; });
      var ref = hs[Math.floor(hs.length / 2)] || 0;
      var normais = desta.filter(function (b) { return !ref || b.y1 - b.y0 <= ref * 1.7; });
      desta.forEach(function (b) {
        if (normais.indexOf(b) > -1) { caixas.push(b); return; }
        // caixa alta demais: fica só na faixa das letras vizinhas da mesma linha (ex.: "4567" colado à gola da camisa)
        var viz = normais.filter(function (n) { return n.y1 > b.y0 && n.y0 < b.y1; });
        if (!viz.length) return;
        var y0 = Math.min.apply(0, viz.map(function (n) { return n.y0; })), y1 = Math.max.apply(0, viz.map(function (n) { return n.y1; }));
        var o = apertar(bins, { x0: b.x0, y0: y0, x1: b.x1, y1: y1 });
        caixas.push({ x0: o.x0, y0: y0, x1: o.x1, y1: y1, t: 'texto' });
      });
    }
    return caixas;
  }

  function qrValido(s) {
    s = String(s || '').trim();
    if (s.length < 6) return false;
    var leg = (s.match(/[\x20-\x7E -ɏ一-鿿]/g) || []).length;
    return leg / s.length >= 0.85;
  }
  /* (18/12/2026) a leitura do QR passa para fora do ecrã (worker): antes bloqueava o telemóvel 10 a 16 s e congelava o PIN, o painel e os cartões */
  var QRW = null;
  function qrLer(im) {
    return new Promise(function (ok) {
      try {
        if (!window.Worker || !window.Blob || !window.URL) throw 0;
        if (!QRW) {
          var src = "importScripts(" + JSON.stringify(JSQR) + ");onmessage=function(e){var d=e.data,q=null;try{q=self.jsQR(new Uint8ClampedArray(d.b),d.w,d.h,{inversionAttempts:'attemptBoth'});}catch(x){}postMessage(q?{data:q.data,location:q.location}:null);};";
          QRW = new Worker(URL.createObjectURL(new Blob([src], { type: 'application/javascript' })));
        }
        var w = QRW, fim = setTimeout(function () { try { w.terminate(); } catch (x) {} if (QRW === w) QRW = null; ok(null); }, 25000);
        w.onmessage = function (e) { clearTimeout(fim); ok(e.data); };
        w.onerror = function () { clearTimeout(fim); try { w.terminate(); } catch (x) {} if (QRW === w) QRW = null; ok(undefined); };
        w.postMessage({ b: im.data.buffer, w: im.width, h: im.height }, [im.data.buffer]);
      } catch (e) { ok(undefined); }
    });
  }
  async function caixasQR(c) {
    var caixas = [];
    if (window.BarcodeDetector) {
      try {
        var r = await new window.BarcodeDetector({ formats: ['qr_code'] }).detect(c);
        (r || []).forEach(function (q) { if (qrValido(q.rawValue) && q.boundingBox) { var b = q.boundingBox; caixas.push({ x0: b.x, y0: b.y, x1: b.x + b.width, y1: b.y + b.height, t: 'qr' }); } });
        if (caixas.length) return caixas;
      } catch (e) {}
    }
    try { await carregar(JSQR, function () { return typeof window.jsQR === 'function'; }); } catch (e) { return caixas; }
    var W = c.width, H = c.height, ctx = c.getContext('2d');
    var areas = [[0, 0, W, H], [0, 0, W >> 1, H >> 1], [W >> 1, 0, W - (W >> 1), H >> 1], [0, H >> 1, W >> 1, H - (H >> 1)], [W >> 1, H >> 1, W - (W >> 1), H - (H >> 1)]];
    for (var ai = 0; ai < areas.length; ai++) {
      var a = areas[ai];
      await new Promise(function (ok) { setTimeout(ok, 0); });      /* entre cada leitura deixa passar os toques */
      var s = Math.min(1, 900 / Math.max(a[2], a[3])), im;           /* lê uma cópia com no máximo 900 px (era a foto inteira, até 2400 px) */
      if (s < 1) {
        var t = document.createElement('canvas'); t.width = Math.max(1, Math.round(a[2] * s)); t.height = Math.max(1, Math.round(a[3] * s));
        var tx = t.getContext('2d'); tx.drawImage(c, a[0], a[1], a[2], a[3], 0, 0, t.width, t.height); im = tx.getImageData(0, 0, t.width, t.height);
      } else im = ctx.getImageData(a[0], a[1], a[2], a[3]);
      var iw = im.width, ih = im.height, q = await qrLer(im);
      if (q === undefined) { var im2 = s < 1 ? tx.getImageData(0, 0, iw, ih) : ctx.getImageData(a[0], a[1], a[2], a[3]); q = window.jsQR(im2.data, iw, ih, { inversionAttempts: 'attemptBoth' }); }   /* sem worker: lê aqui mesmo */
      if (!q || !qrValido(q.data) || !q.location) continue;
      var L = q.location, xs = [L.topLeftCorner.x, L.topRightCorner.x, L.bottomLeftCorner.x, L.bottomRightCorner.x], ys = [L.topLeftCorner.y, L.topRightCorner.y, L.bottomLeftCorner.y, L.bottomRightCorner.y];
      caixas.push({ x0: a[0] + Math.min.apply(0, xs) / s, y0: a[1] + Math.min.apply(0, ys) / s, x1: a[0] + Math.max.apply(0, xs) / s, y1: a[1] + Math.max.apply(0, ys) / s, t: 'qr' });
    }
    return caixas;
  }

  /* desfoca só dentro da caixa (com uma pequena margem), até não se ler nada */
  function desfocarCaixa(c, b) {
    var ctx = c.getContext('2d');
    var h = b.y1 - b.y0, w = b.x1 - b.x0;
    var pad = b.t === 'qr' ? Math.max(w, h) * 0.06 : Math.max(2, h * 0.12);
    var x = Math.max(0, Math.floor(b.x0 - pad)), y = Math.max(0, Math.floor(b.y0 - pad));
    var X = Math.min(c.width, Math.ceil(b.x1 + pad)), Y = Math.min(c.height, Math.ceil(b.y1 + pad));
    var cw = X - x, ch = Y - y; if (cw < 2 || ch < 2) return;
    // 1) pixeliza (os blocos ficam do tamanho das letras: nada se lê)
    var bloco = Math.max(4, Math.round(Math.min(cw, ch) / (b.t === 'qr' ? 6 : 2.2)));
    var p = document.createElement('canvas');
    p.width = Math.max(1, Math.round(cw / bloco)); p.height = Math.max(1, Math.round(ch / bloco));
    p.getContext('2d').drawImage(c, x, y, cw, ch, 0, 0, p.width, p.height);
    // 2) alisa os blocos para ficar desfocado (não fica um quadrado de cor)
    var q = document.createElement('canvas'); q.width = cw; q.height = ch;
    var qx = q.getContext('2d'); qx.imageSmoothingEnabled = true; qx.imageSmoothingQuality = 'high';
    qx.drawImage(p, 0, 0, cw, ch);
    try { qx.filter = 'blur(' + Math.max(4, Math.round(bloco / 2)) + 'px)'; qx.drawImage(q, 0, 0); qx.filter = 'none'; } catch (e) {}
    ctx.drawImage(q, x, y);
  }

  async function ficheiro0(file) {
    try {
      if (!file || !/^image\//.test(file.type)) return { file: file, mudou: false, partes: 0 };
      var c = await abrir(file);
      var caixas = (await caixasQR(c)).concat(LENTO ? [] : await caixasTexto(c));   /* leitor de letras não respondeu antes: só o QR */
      if (!caixas.length) return { file: file, mudou: false, partes: 0 };
      caixas.forEach(function (b) { desfocarCaixa(c, b); });
      var blob = await new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.92); });
      if (!blob) return { file: file, mudou: false, partes: 0 };
      var nome = String(file.name || 'foto').replace(/\.\w+$/, '') + '.jpg';
      var novo = new File([blob], nome, { type: 'image/jpeg', lastModified: Date.now() });
      novo.__bbDesfocado = caixas.length;
      return { file: novo, mudou: true, partes: caixas.length };
    } catch (e) {
      return { file: file, mudou: false, partes: 0, erro: true };
    }
  }

  /* (10/12/2026) nunca fica parado: no máximo LIMITE por foto; se não acabar, a foto segue como está */
  function ficheiro(file) {
    var feito = false;
    return Promise.race([
      ficheiro0(file).then(function (r) { feito = true; return r; }),
      new Promise(function (ok) { setTimeout(function () { if (!feito) { LENTO = true; ok({ file: file, mudou: false, partes: 0, tempo: true }); } }, LIMITE); })
    ]);
  }
  /* prepara o leitor logo (descarrega uma vez e fica guardado no telemóvel), para a 1.ª foto não demorar */
  function preparar() {
    return carregar(TESS, function () { return typeof window.Tesseract !== 'undefined'; })
      .then(function () { if (!worker) { if (!window.__bbTessW) window.__bbTessW = window.Tesseract.createWorker('eng'); return window.__bbTessW.then(function (w) { worker = w; }); } }).catch(function () {});
  }
  window.BBDesfocar = { ficheiro: ficheiro, linhaSuspeita: linhaSuspeita, preparar: preparar };
})();
