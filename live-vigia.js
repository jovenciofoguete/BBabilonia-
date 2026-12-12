/* live-vigia.js — BBabilônia (11/12/2026)
   Só no telemóvel do vendedor, durante a live:
   🎤 ouve a voz e procura números, contactos e moradas ditos em voz alta;
   📄 lê o texto que aparece na câmara (papel, cartaz, ecrã) e procura números, emails e links.
   Quando encontra, chama aoDetetar(tipo, motivo, texto). Se o telemóvel não aguentar, desliga-se sozinho e a live continua. */
(function () {
  'use strict';
  var V = { ativo: false, voz: 'desligada', papel: 'desligado' };
  var op = null, rec = null, recFim = 0, finais = [], ultimaDet = 0, falou = 0, nivelT = null, ctxAudio = null, analisador = null, silencioDesde = 0;
  var ocrT = null, worker = null, ocupado = false, intervalo = 4000, tela = null;

  function limpar(t) {
    t = String(t || '').toLowerCase();
    if (t.normalize) t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return t.replace(/\s+/g, ' ').trim();
  }
  var VOZES = { pt: 'pt-PT', zh: 'zh-CN', en: 'en-US', sw: 'sw-TZ', fr: 'fr-FR', es: 'es-ES', ar: 'ar-SA', hi: 'hi-IN', ru: 'ru-RU', de: 'de-DE', it: 'it-IT', ja: 'ja-JP', ko: 'ko-KR', tr: 'tr-TR', vi: 'vi-VN', id: 'id-ID', zu: 'zu-ZA', af: 'af-ZA' };
  V.VOZES = VOZES;
  /* palavras de contacto e morada noutras línguas (chinês e inglês) */
  var OUTRAS = /(微信|电话|手机|号码|地址|联系我|联系方式|加我|街道|门牌|whatsapp|wechat)|\b(phone number|my number|call me|text me|address|street|located at|come to (our|the) (shop|store))\b/;
  var LOCAL = /\b(rua|avenida|quarteirao|endereco|morada|localizacao|coordenadas|bairro)\b|\b(estamos|ficamos|fica|localizad[oa]s?)\s+(no|na|em|perto|ao lado)\b|\b(venha|venham|passe|passem|apareca|aparecam)\s+(a|na|ate a)\s+(loja|nossa loja)\b|\bnossa loja fica\b/;
  /* texto dito ou escrito tem contacto? devolve o motivo ou '' */
  function contacto(texto, soEscrito) {
    var t = limpar(texto); if (!t) return '';
    if (window.FiltroContactos) {
      var r = window.FiltroContactos.verificar(t);
      if (!r.ok) {
        if (!soEscrito) return r.motivo;
        if (/numero|link|site|email|redes|conta/i.test(limpar(r.motivo))) return r.motivo;
      }
    }
    /* (12/12/2026) bairros, ruas, lugares e pontos de referência — dito, escrito ou mostrado no papel */
    if (window.BBLugares && !window.BBLugares.verificar(t).ok) return window.BBLugares.MSG;
    if (!soEscrito && OUTRAS.test(t)) return 'Não pode partilhar contactos ou a localização da loja.';
    if (!soEscrito && LOCAL.test(t)) return 'Não pode partilhar endereços ou localização.';
    return '';
  }
  V.contacto = contacto;

  function detetar(tipo, motivo, texto) {
    var agora = Date.now();
    if (agora - ultimaDet < 15000) return;
    ultimaDet = agora; finais = [];
    try { op.aoDetetar(tipo, motivo, String(texto || '').slice(0, 160)); } catch (e) {}
  }

  /* ---------- 🎤 voz ---------- */
  function vozLigar() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { V.voz = 'sem suporte'; return; }
    try { rec = new SR(); } catch (e) { V.voz = 'sem suporte'; return; }
    rec.lang = VOZES[op.lingua] || op.lingua || 'pt-PT'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    rec.onresult = function (ev) {
      falou = Date.now();
      var interino = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        var txt = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) { finais.push({ t: Date.now(), x: txt }); if (op.aoFalar && txt.trim()) { try { op.aoFalar(txt.trim()); } catch (e) {} } }
        else interino += ' ' + txt;
      }
      var limite = Date.now() - 20000;
      finais = finais.filter(function (f) { return f.t > limite; });
      var junto = finais.map(function (f) { return f.x; }).join(' ') + interino;
      var m = contacto(junto, false);
      if (m) detetar('voz', m, junto);
    };
    rec.onspeechstart = function () { falou = Date.now(); };
    rec.onerror = function (e) {
      if (e && /not-allowed|service-not-allowed|audio-capture|language-not-supported/.test(e.error)) { V.voz = 'sem suporte'; vozParar(); }
    };
    rec.onend = function () {
      if (!V.ativo || V.voz !== 'ligada') return;
      /* o Android fecha o reconhecimento depois de silêncio: volta a ligar (sem ficar em ciclo se falhar logo) */
      var pausa = Date.now() - recFim < 1500 ? 2500 : 300; recFim = Date.now();
      setTimeout(function () { if (V.ativo && V.voz === 'ligada' && rec) { try { rec.start(); } catch (e) {} } }, pausa);
    };
    try { rec.start(); V.voz = 'ligada'; recFim = Date.now(); } catch (e) { V.voz = 'sem suporte'; rec = null; return; }
    vigiarMicrofone();
  }
  /* em alguns Android o reconhecimento de voz tira o microfone à live: se a live ficar sem som enquanto há fala, desliga a voz */
  function vigiarMicrofone() {
    try {
      var tr = op.microfone && op.microfone(); var AC = window.AudioContext || window.webkitAudioContext;
      if (!tr || !AC) return;
      ctxAudio = new AC(); analisador = ctxAudio.createAnalyser(); analisador.fftSize = 512;
      ctxAudio.createMediaStreamSource(new MediaStream([tr])).connect(analisador);
      var buf = new Uint8Array(analisador.fftSize);
      nivelT = setInterval(function () {
        if (!analisador || V.voz !== 'ligada') return;
        if (op.somCortado && op.somCortado()) { silencioDesde = 0; return; }
        analisador.getByteTimeDomainData(buf);
        var mx = 0; for (var i = 0; i < buf.length; i++) { var d = Math.abs(buf[i] - 128); if (d > mx) mx = d; }
        if (mx > 2) { silencioDesde = 0; return; }
        if (!silencioDesde) silencioDesde = Date.now();
        if (Date.now() - falou < 2500 && Date.now() - silencioDesde > 4000) { V.voz = 'desligada (microfone ocupado)'; vozParar(); }
      }, 500);
    } catch (e) {}
  }
  function vozParar() {
    var r = rec; rec = null;
    if (r) { r.onend = null; r.onresult = null; r.onerror = null; try { r.abort(); } catch (e) {} }
    clearInterval(nivelT); nivelT = null; analisador = null;
    if (ctxAudio) { try { ctxAudio.close(); } catch (e) {} ctxAudio = null; }
  }

  /* ---------- 📄 texto na câmara ---------- */
  function papelLigar() {
    if (window.Tesseract) return ocrIniciar();
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    s.onload = function () { if (V.ativo) ocrIniciar(); };
    s.onerror = function () { V.papel = 'sem suporte'; };
    document.head.appendChild(s);
  }
  function ocrIniciar() {
    if (!window.Tesseract || !Tesseract.createWorker || !window.Worker || !window.WebAssembly) { V.papel = 'sem suporte'; return; }
    V.papel = 'a preparar';
    Promise.resolve().then(function () { return Tesseract.createWorker('eng'); }).then(function (w) {
      if (!V.ativo) { try { w.terminate(); } catch (e) {} return; }
      worker = w; V.papel = 'ligado'; tela = document.createElement('canvas'); ocrPasso();
    }, function () { V.papel = 'sem suporte'; });
  }
  function ocrPasso() {
    clearTimeout(ocrT);
    if (!V.ativo || !worker) return;
    ocrT = setTimeout(function () {
      var v = op.video;
      if (ocupado || !v || !v.videoWidth || (op.imagemTapada && op.imagemTapada())) return ocrPasso();
      var k = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
      tela.width = Math.round(v.videoWidth * k); tela.height = Math.round(v.videoHeight * k);
      try { tela.getContext('2d').drawImage(v, 0, 0, tela.width, tela.height); } catch (e) { return ocrPasso(); }
      ocupado = true; var t0 = Date.now();
      worker.recognize(tela).then(function (r) {
        ocupado = false;
        var dur = Date.now() - t0; intervalo = Math.max(4000, Math.min(15000, dur * 2));
        var d = (r && r.data) || {}, txt = '';
        if (d.words && d.words.length) txt = d.words.filter(function (w) { return w.confidence >= 60; }).map(function (w) { return w.text; }).join(' ');
        else txt = d.text || '';
        var m = contacto(txt, true);
        if (m) detetar('papel', m, txt);
        ocrPasso();
      }, function () { ocupado = false; ocrPasso(); });
    }, intervalo);
  }
  function papelParar() {
    clearTimeout(ocrT); ocrT = null;
    if (worker) { try { worker.terminate(); } catch (e) {} worker = null; }
    if (V.papel === 'ligado' || V.papel === 'a preparar') V.papel = 'desligado';
  }

  V.iniciar = function (o) {
    if (V.ativo) return; op = o || {}; V.ativo = true; ultimaDet = 0; finais = []; silencioDesde = 0;
    vozLigar(); papelLigar();
  };
  V.parar = function () {
    V.ativo = false; vozParar(); papelParar();
    if (V.voz === 'ligada') V.voz = 'desligada';
  };
  window.LiveVigia = V;
})();
