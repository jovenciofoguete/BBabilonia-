/* forma-trabalhador.js — BBabilônia (18/12/2026)
   O analisador da pesquisa por imagem a trabalhar FORA do ecrã (Web Worker): o telemóvel nunca prende,
   mesmo enquanto prepara as fotos. Faz exatamente as mesmas contas que forma-comum.js (forma, sem cor nem fundo). */
var LADO = 224, modelo = null, aCarregar = null;
importScripts("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js",
              "https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js");

function carregarModelo() {
  if (modelo) return Promise.resolve(modelo);
  if (!aCarregar) {
    aCarregar = tf.setBackend("webgl").catch(function () { return false; }).then(function (ok) { if (!ok) return tf.setBackend("cpu"); })
      .then(function () { return tf.ready(); })
      .then(function () { return mobilenet.load({ version: 2, alpha: 1.0, modelUrl: "/modelo-imagem/model.json", inputRange: [0, 1] }).catch(function () { return mobilenet.load({ version: 2, alpha: 1.0 }); }); })
      .then(async function (m) { var z = tf.zeros([LADO, LADO, 3]); var t = m.infer(z, true); await t.data(); t.dispose(); z.dispose(); modelo = m; return m; })
      .catch(function (e) { aCarregar = null; throw e; });
  }
  return aCarregar;
}

async function carregarImg(src) {
  var r = await fetch(src, { mode: "cors", credentials: "omit" });
  if (!r.ok) throw new Error("Não abriu a imagem");
  return await createImageBitmap(await r.blob());
}

/* igual a prepararForma() de forma-comum.js, com OffscreenCanvas */
function prepararForma(im) {
  var iw = im.width, ih = im.height;
  if (!iw || !ih) throw new Error("Imagem vazia");
  var W = 160, H = Math.max(1, Math.round(160 * ih / iw));
  var c = new OffscreenCanvas(W, H), x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(im, 0, 0, W, H);
  var d = x.getImageData(0, 0, W, H), p = d.data;
  var r = 0, g = 0, b = 0, n = 0, i, j, k;
  var somar = function (q) { r += p[q]; g += p[q + 1]; b += p[q + 2]; n++; };
  for (i = 0; i < W; i++) { somar(i * 4); somar(((H - 1) * W + i) * 4); }
  for (j = 0; j < H; j++) { somar((j * W) * 4); somar((j * W + W - 1) * 4); }
  r /= n; g /= n; b /= n;
  var minX = W, minY = H, maxX = 0, maxY = 0;
  for (j = 0; j < H; j++) for (i = 0; i < W; i++) {
    k = (j * W + i) * 4;
    if (Math.abs(p[k] - r) + Math.abs(p[k + 1] - g) + Math.abs(p[k + 2] - b) < 60) { p[k] = p[k + 1] = p[k + 2] = 255; }
    else {
      var v = Math.min(200, 0.299 * p[k] + 0.587 * p[k + 1] + 0.114 * p[k + 2]);
      p[k] = p[k + 1] = p[k + 2] = v;
      if (i < minX) minX = i; if (i > maxX) maxX = i; if (j < minY) minY = j; if (j > maxY) maxY = j;
    }
  }
  x.putImageData(d, 0, 0);
  if (maxX - minX < 8 || maxY - minY < 8) { minX = 0; minY = 0; maxX = W - 1; maxY = H - 1; }
  var out = new OffscreenCanvas(LADO, LADO), o = out.getContext("2d");
  o.fillStyle = "#fff"; o.fillRect(0, 0, LADO, LADO);
  var bw = maxX - minX + 1, bh = maxY - minY + 1, esc = (LADO * 0.9) / Math.max(bw, bh);
  o.drawImage(c, minX, minY, bw, bh, (LADO - bw * esc) / 2, (LADO - bh * esc) / 2, bw * esc, bh * esc);
  return out;
}

function pixels(cv) { return tf.browser.fromPixels(cv.getContext("2d").getImageData(0, 0, LADO, LADO)); }

async function vetor(im) {
  var m = await carregarModelo();
  var cv = prepararForma(im);
  var esp = new OffscreenCanvas(LADO, LADO), e = esp.getContext("2d");
  e.translate(LADO, 0); e.scale(-1, 1); e.drawImage(cv, 0, 0);
  var p1 = pixels(cv), p2 = pixels(esp);
  var t1 = m.infer(p1, true), t2 = m.infer(p2, true);
  var a = await t1.data(), b = await t2.data();
  t1.dispose(); t2.dispose(); p1.dispose(); p2.dispose();
  var v = new Float32Array(a.length), s = 0, i;
  for (i = 0; i < a.length; i++) { v[i] = (a[i] + b[i]) / 2; s += v[i] * v[i]; }
  s = Math.sqrt(s) || 1; for (i = 0; i < v.length; i++) v[i] /= s;
  return v;
}

function codificar(v) {
  var mx = 0, i; for (i = 0; i < v.length; i++) if (Math.abs(v[i]) > mx) mx = Math.abs(v[i]);
  mx = mx || 1;
  var q = new Int8Array(v.length);
  for (i = 0; i < v.length; i++) q[i] = Math.round(v[i] / mx * 127);
  var bin = "", u = new Uint8Array(q.buffer);
  for (i = 0; i < u.length; i++) bin += String.fromCharCode(u[i]);
  return btoa(bin);
}

/* pedido: { id, fotos: [url,…] } → resposta: { id, formas: [texto,…] } */
onmessage = async function (ev) {
  var q = ev.data || {}, formas = [];
  try { await carregarModelo(); } catch (e) { postMessage({ id: q.id, erro: "modelo" }); return; }
  for (var i = 0; i < (q.fotos || []).length; i++) {
    try { formas.push(codificar(await vetor(await carregarImg(q.fotos[i])))); } catch (e) {}
  }
  postMessage({ id: q.id, formas: formas });
};
