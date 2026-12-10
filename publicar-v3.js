(function () {
  var btn = document.getElementById('sv');
  if (!btn) return;
  var KEY = 'sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0';
  var URL_TUS = 'https://dsfoqoeawvjafypycldz.supabase.co/storage/v1/upload/resumable';
  var LIMITE = 6 * 1048576;

  function mb(f) { return (f.size / 1048576).toFixed(1) + ' MB'; }

  /* (10/12/2026) fotos mais leves: a foto do telemóvel (3–10 MB) é reduzida a no máximo 1600 px e ~0,3–0,6 MB
     antes de enviar (fica nítida no ecrã). Começa logo que a foto é escolhida, para o Publicar não esperar. */
  var MAXLADO = 1600, QUAL = 0.85, cache = new Map();
  function reduzir(file) {
    if (!file || !/^image\/(jpeg|jpg|png|webp|heic|heif)$/i.test(file.type) || file.size < 450 * 1024) return Promise.resolve(file);
    if (cache.has(file)) return cache.get(file);
    var p = new Promise(function (ok) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        try {
          var w = img.naturalWidth, h = img.naturalHeight, e = Math.min(1, MAXLADO / Math.max(w, h));
          if (e === 1 && file.size < 900 * 1024) { URL.revokeObjectURL(url); return ok(file); }
          var c = document.createElement('canvas'); c.width = Math.round(w * e); c.height = Math.round(h * e);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          c.toBlob(function (b) {
            if (!b || b.size >= file.size) return ok(file);
            ok(new File([b], String(file.name || 'foto').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg', lastModified: Date.now() }));
          }, 'image/jpeg', QUAL);
        } catch (er) { ok(file); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); ok(file); };
      img.src = url;
    });
    cache.set(file, p);
    return p;
  }
  /* prepara as fotos escolhidas por trás, uma de cada vez */
  var fila = Promise.resolve(), naFila = new WeakSet();
  setInterval(function () {
    try {
      (typeof fotos !== 'undefined' ? fotos : []).concat(typeof cores !== 'undefined' ? cores : []).forEach(function (o) {
        if (o && o.file && !naFila.has(o.file)) { var f = o.file; naFila.add(f); fila = fila.then(function () { return reduzir(f); }); }
      });
    } catch (e) {}
  }, 700);
  /* envia várias ao mesmo tempo (3), mantendo a ordem das fotos */
  async function emParalelo(itens, fn) {
    var out = new Array(itens.length), i = 0;
    async function trab() { while (i < itens.length) { var k = i++; out[k] = await fn(itens[k], k); } }
    await Promise.all([trab(), trab(), trab()]);
    return out;
  }

  function carregarTus() {
    return new Promise(function (ok, no) {
      if (window.tus) return ok();
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tus-js-client@4.1.0/dist/tus.min.js';
      s.onload = ok;
      s.onerror = function () { no(new Error('não carregou a biblioteca de envio')); };
      document.head.appendChild(s);
    });
  }

  async function grande(file, p, rotulo) {
    await carregarTus();
    var ses = (await sb.auth.getSession()).data.session;
    return new Promise(function (ok, no) {
      var up = new tus.Upload(file, {
        endpoint: URL_TUS,
        retryDelays: [0, 2000, 5000, 10000, 20000],
        headers: { authorization: 'Bearer ' + ses.access_token, apikey: KEY },
        uploadDataDuringCreation: true,
        removeFingerprintOnSuccess: true,
        metadata: {
          bucketName: 'produtos',
          objectName: p,
          contentType: file.type || 'application/octet-stream',
          cacheControl: '3600'
        },
        chunkSize: 6 * 1024 * 1024,
        onError: function (e) { no(e); },
        onProgress: function (a, b) {
          msg('A enviar ' + rotulo + ' (' + mb(file) + ') ' + Math.round(a / b * 100) + '%');
        },
        onSuccess: function () { ok(); }
      });
      up.start();
    });
  }

  async function pequeno(file, p) {
    var erro = null;
    for (var t = 0; t < 2; t++) {
      try {
        var r = await sb.storage.from('produtos').upload(p, file);
        if (r.error) throw r.error;
        return;
      } catch (e) { erro = e; }
    }
    throw erro;
  }

  async function enviar(file, rotulo) {
    if (/^image\//.test(file.type || '')) file = await reduzir(file);
    msg('A enviar ' + rotulo + ' (' + mb(file) + ')…');
    var p = user.id + '/' + Date.now() + '-' + Math.random().toString(36).slice(2) + '-' + file.name.replace(/[^\w.]/g, '_');
    try {
      if (file.size > LIMITE) {
        try { await grande(file, p, rotulo); }
        catch (e1) { await pequeno(file, p); }
      } else {
        await pequeno(file, p);
      }
    } catch (e) {
      throw new Error('falhou o envio de ' + rotulo + ' "' + file.name + '" (' + mb(file) + '): ' + ((e && e.message) || e));
    }
    return sb.storage.from('produtos').getPublicUrl(p).data.publicUrl;
  }

  btn.onclick = async function () {
    if (!$('nome').value || !$('preco').value) return msg('Preencha o nome e o preço.');
    if (!$('catb').classList.contains('hide') && !$('cat').value) return msg('Escolha a categoria.');
    if (!fotos.length && !cores.length) return msg('Adicione pelo menos uma foto.');
    if (cores.some(function (c) { return !c.nome.trim(); })) return msg('Dê um nome a cada cor.');
    $('sv').disabled = true;
    try {
      /* (10/12/2026) fotos e fotos das cores enviadas 3 de cada vez (antes uma de cada vez), pela mesma ordem */
      var todos = fotos.map(function (f, i) { return { file: f.file, rot: 'foto ' + (i + 1) + ' de ' + fotos.length }; })
        .concat(cores.map(function (c) { return { file: c.file, rot: 'foto da cor "' + c.nome.trim() + '"' }; }));
      var urls = await emParalelo(todos, function (o) { return enviar(o.file, o.rot); });
      var imgs = urls.slice(0, fotos.length);
      var cs = [];
      for (var j = 0; j < cores.length; j++) {
        var c = cores[j], u = urls[fotos.length + j];
        cs.push({ nome: c.nome.trim(), foto: u, disponivel: c.ok });
        if (imgs.indexOf(u) === -1) imgs.push(u);
      }
      var v = null;
      if (video) v = await enviar(video, 'vídeo');

      msg('A guardar o produto…');
      refreshTs();
      var vars = TamanhosStock.obter();
      var tamUn = Array.from(new Set(vars.map(function (x) { return x.tamanho; })));
      var row = {
        name: $('nome').value,
        price: Number($('preco').value),
        currency: $('moeda').value,
        description: $('desc').value,
        images: imgs,
        image_url: imgs[0],
        video_url: v,
        colors: cs,
        sizes: tamUn,
        variants: vars,
        supplier_id: user.id
      };
      if (!$('catb').classList.contains('hide')) row.category_id = $('cat').value;
      var res = await sb.from('products').insert(row).select('id').single();
      if (res.error) throw new Error('falhou guardar o produto: ' + res.error.message);
      msg('Produto publicado ✓');
      /* (06/12/2026) volta logo ao painel, sem espera (as fotos são verificadas lá, no painel de produtos) */
      location.href = '/painel-vendedor-v2.html';
    } catch (e) {
      msg('Erro: ' + (e.message || e));
      $('sv').disabled = false;
    }
  };
})();
