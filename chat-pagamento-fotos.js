/* chat-pagamento-fotos.js — BBabilônia
   Junta FOTOS ao link de pagamento do chat (como no Alibaba). Corre dentro do chat.html,
   carregado pelo chat-novo.html DEPOIS do chat-pagamento.js. Não altera o chat-pagamento.js.
   - O fornecedor, ao criar o link, escolhe as fotos: do chat (as que o cliente enviou),
     dos seus produtos publicados (com cor e tamanho) ou carregadas do aparelho.
   - O cartão do link no chat e a página de pagamento mostram essas fotos.
   - É obrigatório pelo menos 1 foto: fica como prova do que foi combinado.
   (06/12/2026) O fornecedor escreve o SEU preço; a taxa da BBabilônia e os impostos ligados (IVA, IRPS…) entram sozinhos
   (o servidor calcula: LINKS-IMPOSTOS.sql). Lojas de Moçambique escolhem receber por M-Pesa ou banco.
   (10/12/2026) Moeda do link = a que o dono definiu para o país da loja (Moçambique só MZN). Envio doméstico
   só quando o dono escolheu "Produto + envio doméstico" para esse país; a taxa entra também no envio
   (o servidor calcula: MOEDAS-LINKS.sql). O cartão de produto no chat mostra também a descrição.
   Campo "Prazo de envio" (dias) no link: aparece no cartão do chat e na página de pagamento (PRAZO-ENVIO.sql).
   "Tipo de produto": Produto físico (só fotos, como antes) ou Produto digital (ficheiros + fotos, sem envio
   doméstico nem prazo de envio). Os ficheiros ficam na pasta fechada links-ficheiros: o cliente vê só o nome
   e o tamanho e só pode baixar depois de pagar (PRODUTO-DIGITAL.sql).
   (10/12/2026) Ficheiros: só PDF e documentos. Um só prazo: "Prazo de produção e entrega" (físico). Resumo: "Taxa de serviço de pagamento".
   (12/12/2026) Link pago: o fornecedor vê o endereço de entrega em texto (uma linha por parte) dentro do cartão,
   com "📋 Copiar endereço". O servidor (bb_link_endereco, ENDERECO.sql) esconde telemóvel e email quando o cliente
   é de Moçambique e a loja é de Moçambique, Tanzânia ou África do Sul. */
(function () {
  if (window.__bbLpFotos) return; window.__bbLpFotos = 1;
  var d = document;
  if (typeof api !== 'function' || typeof $ !== 'function' || !$('bb-lpm')) return;
  var MAX = 9;
  var fotos = [], produto = null, painel = '';

  var css = d.createElement('style');
  css.textContent =
    '#lpf label.t{display:block;font-size:13.5px;font-weight:700;color:#334155;margin:12px 0 4px}' +
    '#lpf-g{display:flex;flex-wrap:wrap;gap:8px}' +
    '#lpf-g div{position:relative}#lpf-g img{width:72px;height:72px;object-fit:cover;border-radius:10px;display:block;border:1px solid #e2e8f0}' +
    '#lpf-g b{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;background:#ef4444;color:#fff;font-size:14px;line-height:22px;text-align:center;cursor:pointer}' +
    '#lpf-g .vz{font-size:13px;color:#b45309}' +
    '#lpf .bts{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}' +
    '#lpf .bts button,#lpf .bts label{flex:1;min-width:100px;border:1px solid #0ea5e9;background:#f0f9ff;color:#0369a1;border-radius:10px;padding:9px 6px;font-size:13.5px;font-weight:700;text-align:center;cursor:pointer;margin:0}' +
    '#lpf-esc{margin-top:8px}#lpf-esc .gr{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-height:230px;overflow:auto}' +
    '#lpf-esc .gr img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;border:3px solid transparent;display:block;cursor:pointer}' +
    '#lpf-esc .gr img.on{border-color:#10b981}' +
    '#lpf-esc .pl{max-height:230px;overflow:auto;border:1px solid #e2e8f0;border-radius:10px}' +
    '#lpf-esc .pl button{display:flex;gap:8px;align-items:center;width:100%;border:0;border-bottom:1px solid #f1f5f9;background:#fff;padding:7px;text-align:left;font-size:14px}' +
    '#lpf-esc .pl img,#lpf-esc .pl i{width:44px;height:44px;border-radius:8px;object-fit:cover;flex:none;background:#f1f5f9}' +
    '#lpf-esc .pl span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#lpf-esc .sub{font-size:12.5px;color:#64748b;margin:0 0 6px}' +
    '#lpf-pi{margin-top:8px;background:#ecfdf5;border-radius:10px;padding:8px 10px;font-size:13.5px}' +
    '#lpf-pi .x{float:right;border:0;background:none;color:#be123c;text-decoration:underline;font-size:13px;padding:0}' +
    '.bb-pg .fs{display:flex;gap:4px;overflow-x:auto;margin:6px 0}.bb-pg .fs img{width:64px;height:64px;object-fit:cover;border-radius:8px;flex:none;display:block}' +
    '.bb-pg .pr{display:block;font-size:12.5px;color:#0b57d0;margin-top:2px}' +
    '#lpt .tp{display:flex;gap:8px}#lpt .tp label{flex:1;margin:0;border:2px solid #e2e8f0;border-radius:12px;padding:10px 8px;cursor:pointer}' +
    '#lpt .tp label.on{border-color:#f97316;background:#fff7ed}#lpt .tp b{display:block;font-size:14.5px;color:#0f172a}#lpt .tp small{display:block;font-size:12px;color:#64748b;font-weight:400;margin-top:3px;line-height:1.35}' +
    '#lpd{display:none}#lpd.on{display:block}.bb-fi{display:flex;align-items:center;gap:8px;border:1.5px solid #e2e8f0;border-radius:10px;padding:7px 9px;margin:5px 0;font-size:13.5px;background:#fff}' +
    '.bb-fi i{font-style:normal;font-size:19px}.bb-fi span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bb-fi small{display:block;color:#64748b;font-size:11.5px}' +
    '.bb-fi .x{border:0;background:none;color:#ef4444;font-size:18px;font-weight:900;padding:0 4px}.bb-fi.lk{background:#f8fafc;color:#94a3b8}' +
    '.bb-fi .dl{flex:none;border:0;border-radius:8px;background:#16a34a;color:#fff;font-weight:800;font-size:12.5px;padding:7px 10px}.bb-fi .dl:disabled{opacity:.5}' +
    '#lpd .up{display:block;border:2px dashed #f97316;border-radius:10px;padding:10px;text-align:center;color:#c2410c;font-weight:800;font-size:14px;margin-top:6px;cursor:pointer}' +
    '.bb-pg .fl{margin:6px 0}.bb-pg .fl .h2{font-size:13px;font-weight:800;color:#334155;margin-bottom:2px}' +
    '.bb-pg .bb-endt{margin:10px 0 0;white-space:pre-wrap;word-break:break-word;font-family:inherit;font-size:14px;line-height:1.5;color:#0f172a;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}' +
    '.bb-pg .bb-copiar{display:block;width:100%;margin-top:8px;border:0;border-radius:10px;padding:10px;font-size:14px;font-weight:800;color:#fff;background:#0e7490}' +
    '.bb-pg .bb-copiado{display:block;text-align:center;font-size:12.5px;color:#065f46;font-weight:700;margin-top:5px}' +
    '.bb-pc .ds{margin:4px 0 0;font-size:13.5px;line-height:1.4;color:#334155;white-space:pre-line;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}';
  d.head.appendChild(css);

  /* ---------- secção de fotos dentro da janela "Criar link de pagamento" ---------- */
  var sec = d.createElement('div'); sec.id = 'lpf';
  sec.innerHTML = '<label class="t">Fotos do que o cliente vai pagar * <small style="font-weight:400;color:#64748b">(até ' + MAX + ')</small></label>' +
    '<div id="lpf-g"></div>' +
    '<div class="bts"><button type="button" id="lpf-chat">🖼️ Do chat</button><button type="button" id="lpf-prod">📦 Dos meus produtos</button>' +
    '<label>📷 Carregar<input type="file" id="lpf-file" accept="image/jpeg,image/png,image/webp" multiple hidden></label></div>' +
    '<div id="lpf-pi" style="display:none"></div>' +
    '<div id="lpf-esc"></div>';
  $('lp-t').parentNode.insertBefore(sec, $('lp-t'));

  /* ---------- Tipo de produto (físico / digital) e ficheiros do produto digital ---------- */
  var TIPO = 'fisico', FICH = [], MAXF = 20, MAXMB = 50;
  var tsec = d.createElement('div'); tsec.id = 'lpt';
  tsec.innerHTML = '<label class="t">Tipo de produto *</label><div class="tp">' +
    '<label data-t="fisico" class="on"><b>📦 Produto físico</b><small>Ex.: roupa, eletrónicos, cabelos e outros</small></label>' +
    '<label data-t="digital"><b>💾 Produto digital</b><small>Ex.: documentos, PDF, livros, manuais em PDF</small></label></div>';
  var lpd0 = $('lp-d'), lbd = lpd0 && lpd0.previousElementSibling;
  if (lbd && lbd.tagName === 'LABEL') lbd.parentNode.insertBefore(tsec, lbd);
  var dsec = d.createElement('div'); dsec.id = 'lpd';
  dsec.innerHTML = '<label class="t">📎 Ficheiros que o cliente recebe depois de pagar *</label><div id="lpd-l"></div>' +
    '<label class="up">⬆️ Carregar ficheiros <small style="font-weight:400">(PDF e documentos)</small><input type="file" id="lpd-file" multiple hidden accept=".pdf,.doc,.docx,.odt,.rtf,.txt,.xls,.xlsx,.ods,.csv,.ppt,.pptx,.odp,.epub,application/pdf"></label>';
  sec.parentNode.insertBefore(dsec, sec);
  function tam(n) { n = Number(n) || 0; return n >= 1048576 ? (n / 1048576).toLocaleString('pt-PT', { maximumFractionDigits: 1 }) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function icone(nome) { return /\.pdf$/i.test(nome) ? '📕' : (/\.(zip|rar|7z)$/i.test(nome) ? '🗜️' : (/\.(mp3|wav|m4a)$/i.test(nome) ? '🎵' : (/\.(mp4|mov|avi|mkv)$/i.test(nome) ? '🎬' : (/\.(jpe?g|png|webp|gif)$/i.test(nome) ? '🖼️' : '📄')))); }
  function desenharF() {
    $('lpd-l').innerHTML = FICH.map(function (f, i) { return '<div class="bb-fi"><i>' + icone(f.nome) + '</i><span>' + esc(f.nome) + '<small>' + tam(f.tamanho) + '</small></span><button type="button" class="x" data-rf="' + i + '">×</button></div>'; }).join('');
  }
  $('lpd-l').addEventListener('click', function (e) { var b = e.target.closest('[data-rf]'); if (!b) return; FICH.splice(+b.getAttribute('data-rf'), 1); desenharF(); });
  function mudarTipo(t) {
    TIPO = t === 'digital' ? 'digital' : 'fisico';
    tsec.querySelectorAll('label[data-t]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-t') === TIPO); });
    dsec.classList.toggle('on', TIPO === 'digital');
    var lf = sec.querySelector('label.t'); if (lf) lf.firstChild.textContent = TIPO === 'digital' ? 'Fotos (o cliente vê antes de pagar) * ' : 'Fotos do que o cliente vai pagar * ';
    try { aplicarML(); } catch (e) {}
    var pe = $('lp-pew'); if (pe) pe.style.display = TIPO === 'digital' ? 'none' : '';
    try { recalcular(); } catch (e) {}
  }
  tsec.addEventListener('click', function (e) { var l = e.target.closest('label[data-t]'); if (l) mudarTipo(l.getAttribute('data-t')); });
  $('lpd-file').onchange = async function () {
    var lista = [].slice.call(this.files || []); this.value = '';
    for (var i = 0; i < lista.length; i++) {
      var f = lista[i];
      if (FICH.length >= MAXF) { erro('Máximo de ' + MAXF + ' ficheiros.'); break; }
      if (!/\.(pdf|docx?|odt|rtf|txt|xlsx?|ods|csv|pptx?|odp|epub)$/i.test(f.name || '')) { erro('«' + f.name + '»: só PDF e documentos. As imagens vão em Fotos, por baixo.'); continue; }
      if (f.size > MAXMB * 1048576) { erro('«' + f.name + '» tem mais de ' + MAXMB + ' MB.'); continue; }
      try {
        erro('A carregar ' + f.name + '…');
        var t = await token();
        var limpo = String(f.name || 'ficheiro').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9._-]+/g, '-').slice(-80) || 'ficheiro';
        var caminho = eu + '/' + conv.id + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '-' + limpo;
        var up = await fetch(U + '/storage/v1/object/links-ficheiros/' + caminho, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + (t || K), 'Content-Type': f.type || 'application/octet-stream', 'x-upsert': 'false' }, body: f });
        if (!up.ok) { var tx = ''; try { tx = await up.text(); } catch (x) {} throw new Error(/bucket|not found/i.test(tx) ? 'Falta correr o SQL do produto digital no Supabase.' : 'Não foi possível carregar ' + f.name + '.'); }
        FICH.push({ path: caminho, nome: f.name || limpo, tamanho: f.size || 0 }); desenharF(); erro('');
      } catch (e) { erro(e.message || String(e)); }
    }
  };
  $('bb-lp').addEventListener('click', function () { FICH = []; desenharF(); mudarTipo('fisico'); });

  function arr(x) { if (typeof x === 'string') { try { x = JSON.parse(x); } catch (e) { x = x ? [x] : []; } } return Array.isArray(x) ? x : []; }
  function urlDe(a) { return typeof a === 'string' ? a : (a && (a.url || a.foto || a.src)) || ''; }
  function fotosProduto(p) {
    var l = [];
    if (p.image_url) l.push(p.image_url);
    arr(p.images).forEach(function (a) { l.push(urlDe(a)); });
    arr(p.colors).forEach(function (c) { l.push(urlDe(c)); });
    return l.filter(function (u, i) { return /^https?:\/\//.test(u) && l.indexOf(u) === i; });
  }
  function coresProduto(p) { return arr(p.colors).map(function (c) { return typeof c === 'string' ? c : (c && (c.nome || c.cor || c.name)) || ''; }).filter(Boolean); }
  function tamanhosProduto(p) {
    var t = arr(p.sizes).map(String);
    arr(p.variants).forEach(function (v) { var x = v && (v.tamanho || v.size); if (x && t.indexOf(String(x)) < 0) t.push(String(x)); });
    return t;
  }
  function juntar(u) { if (!u || fotos.indexOf(u) > -1) return; if (fotos.length >= MAX) { erro('Máximo de ' + MAX + ' fotos.'); return; } fotos.push(u); }
  function tirar(u) { var i = fotos.indexOf(u); if (i > -1) fotos.splice(i, 1); }
  function erro(t) { var x = $('lp-x'); if (x) x.textContent = t || ''; }

  function desenhar() {
    $('lpf-g').innerHTML = fotos.length ? fotos.map(function (u, i) { return '<div><img src="' + esc(u) + '" alt=""><b data-rm="' + i + '">×</b></div>'; }).join('')
      : '<span class="vz">Ainda sem fotos. Escolha do chat, dos seus produtos ou carregue.</span>';
    var pi = $('lpf-pi');
    if (produto) {
      var cs = coresProduto(produto), ts = tamanhosProduto(produto);
      pi.style.display = 'block';
      pi.innerHTML = '<button type="button" class="x" id="lpf-px">Tirar</button>📦 <b>' + esc(produto.name || 'Produto') + '</b>' +
        '<div style="display:flex;gap:8px;margin-top:6px"><div style="flex:1"><label style="margin:0 0 3px;font-size:12.5px">Cor</label><input id="lpf-cor" list="lpf-cl" value="' + esc(produto._cor || '') + '"><datalist id="lpf-cl">' + cs.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist></div>' +
        '<div style="flex:1"><label style="margin:0 0 3px;font-size:12.5px">Tamanho / modelo</label><input id="lpf-tam" list="lpf-tl" value="' + esc(produto._tam || '') + '"><datalist id="lpf-tl">' + ts.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist></div></div>';
      $('lpf-px').onclick = function () { produto = null; desenhar(); };
      $('lpf-cor').oninput = function () { produto._cor = this.value; };
      $('lpf-tam').oninput = function () { produto._tam = this.value; };
    } else { pi.style.display = 'none'; pi.innerHTML = ''; }
  }
  $('lpf-g').addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (!b) return; fotos.splice(+b.getAttribute('data-rm'), 1); desenhar(); marcarGrelha(); });

  function grelha(urls, titulo) {
    if (!urls.length) { $('lpf-esc').innerHTML = '<p class="sub">' + esc(titulo.vazio) + '</p>'; return; }
    $('lpf-esc').innerHTML = '<p class="sub">' + esc(titulo.txt) + '</p><div class="gr">' + urls.map(function (u) { return '<img data-u="' + esc(u) + '" src="' + esc(u) + '" loading="lazy" alt="" class="' + (fotos.indexOf(u) > -1 ? 'on' : '') + '">'; }).join('') + '</div>';
  }
  function marcarGrelha() { Array.prototype.forEach.call($('lpf-esc').querySelectorAll('img[data-u]'), function (im) { im.classList.toggle('on', fotos.indexOf(im.getAttribute('data-u')) > -1); }); }
  $('lpf-esc').addEventListener('click', function (e) {
    var im = e.target.closest('img[data-u]');
    if (im) { var u = im.getAttribute('data-u'); if (fotos.indexOf(u) > -1) tirar(u); else juntar(u); desenhar(); marcarGrelha(); return; }
    var pb = e.target.closest('button[data-p]');
    if (pb) escolherProduto(pb.getAttribute('data-p'));
  });

  /* Do chat: imagens enviadas na conversa (pelo cliente ou pelo fornecedor) e fotos dos cartões de produto */
  $('lpf-chat').onclick = async function () {
    if (painel === 'chat') { painel = ''; $('lpf-esc').innerHTML = ''; return; }
    painel = 'chat'; $('lpf-esc').innerHTML = '<p class="sub">A carregar…</p>';
    try {
      var m = await api('mensagens?select=anexo_url,tipo,created_at&conversa_id=eq.' + conv.id + '&order=created_at.desc&limit=200');
      var l = []; (m || []).forEach(function (x) { if (x.anexo_url && /^https?:\/\//.test(x.anexo_url) && l.indexOf(x.anexo_url) < 0) l.push(x.anexo_url); });
      if (painel === 'chat') grelha(l, { txt: 'Toque nas fotos para juntar ao link:', vazio: 'Ainda não há fotos nesta conversa. Peça ao cliente para enviar com 📎, ou carregue.' });
    } catch (e) { $('lpf-esc').innerHTML = '<p class="sub">' + esc(e.message) + '</p>'; }
  };

  /* Dos meus produtos publicados */
  var meus = null;
  $('lpf-prod').onclick = async function () {
    if (painel === 'prod') { painel = ''; $('lpf-esc').innerHTML = ''; return; }
    painel = 'prod'; $('lpf-esc').innerHTML = '<p class="sub">A carregar…</p>';
    try {
      if (!meus) meus = await api('products?select=*&supplier_id=eq.' + eu + '&order=created_at.desc&limit=300') || [];
      if (painel !== 'prod') return;
      var l = meus.slice();
      if (conv.produto_id) l.sort(function (a, b) { return (String(b.id) === String(conv.produto_id)) - (String(a.id) === String(conv.produto_id)); });
      $('lpf-esc').innerHTML = l.length ? '<p class="sub">Escolha o produto:</p><div class="pl">' + l.map(function (p) {
        var f = fotosProduto(p)[0];
        return '<button type="button" data-p="' + esc(p.id) + '">' + (f ? '<img src="' + esc(f) + '" alt="">' : '<i></i>') + '<span>' + esc(p.name || 'Produto') + '</span><small>' + esc(Number(p.price || 0).toLocaleString('pt-PT') + ' ' + (p.currency || '')) + '</small></button>';
      }).join('') + '</div>' : '<p class="sub">Ainda não tem produtos publicados.</p>';
    } catch (e) { $('lpf-esc').innerHTML = '<p class="sub">' + esc(e.message) + '</p>'; }
  };
  function escolherProduto(id) {
    var p = (meus || []).filter(function (x) { return String(x.id) === String(id); })[0]; if (!p) return;
    produto = p; p._cor = ''; p._tam = '';
    if (!$('lp-d').value.trim()) $('lp-d').value = p.name || '';
    if (!Number($('lp-p').value) && Number(p.price)) $('lp-p').value = p.price;
    if (p.currency && !ML) { var s = $('lp-m'); if (![].some.call(s.options, function (o) { return o.value === p.currency; })) s.insertAdjacentHTML('beforeend', '<option>' + esc(p.currency) + '</option>'); s.value = p.currency; }
    ['lp-p', 'lp-m'].forEach(function (i) { $(i).dispatchEvent(new Event('input')); });
    var fs = fotosProduto(p); if (fs.length && !fotos.length) juntar(fs[0]);
    desenhar();
    grelha(fs, { txt: 'Fotos deste produto — toque para juntar:', vazio: 'Este produto não tem fotos.' });
  }

  /* Carregar do aparelho (passa pelo filtro de imagens com contactos, como no chat) */
  $('lpf-file').onchange = async function () {
    var lista = [].slice.call(this.files || []); this.value = '';
    for (var i = 0; i < lista.length; i++) {
      var f = lista[i];
      if (fotos.length >= MAX) { erro('Máximo de ' + MAX + ' fotos.'); break; }
      try {
        if (window.FiltroImagem) {
          var r = await window.FiltroImagem.verificar(f, function (t) { erro(t); });
          if (!r.ok) { erro(r.motivo); continue; }
        }
        erro('A enviar a foto ' + (i + 1) + ' de ' + lista.length + '…');
        var t = await token();
        var ext = f.type === 'image/png' ? 'png' : (f.type === 'image/webp' ? 'webp' : 'jpg');
        var caminho = conv.id + '/link-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10) + '.' + ext;
        var up = await fetch(U + '/storage/v1/object/chat-imagens/' + caminho, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + (t || K), 'Content-Type': f.type, 'x-upsert': 'false' }, body: f });
        if (!up.ok) throw new Error('Não foi possível enviar a foto ' + (i + 1) + '.');
        juntar(U + '/storage/v1/object/public/chat-imagens/' + caminho); desenhar(); erro('');
      } catch (e) { erro(e.message || String(e)); }
    }
  };

  /* Abrir a janela: começa sempre limpo */
  $('bb-lp').addEventListener('click', function () { fotos = []; produto = null; painel = ''; $('lpf-esc').innerHTML = ''; desenhar(); });
  desenhar();

  /* ---------- taxa + impostos no preço e "receber por" (Moçambique) ---------- */
  var TX = null, REC = '';
  var cssT = d.createElement('style');
  cssT.textContent = '#lp-tx{margin-top:8px;padding:8px 10px;border-radius:10px;background:#f0fdfa;color:#0f766e;font-size:13.5px;line-height:1.45}' +
    '#lp-m:disabled{opacity:1;color:#c2410c;font-weight:800;background:#fff7ed;border-color:#f97316}' +
    '#lp-tx .ln{display:flex;justify-content:space-between;gap:8px;margin:2px 0;color:#0f172a}#lp-tx .ln b{white-space:nowrap}#lp-tx small{display:block;margin-top:4px}' +
    '#lp-rp{display:none;margin-top:4px}#lp-rp.on{display:block}#lp-rp .o{display:flex;gap:8px}#lp-rp .o label{flex:1;margin:0;border:2px solid #e2e8f0;border-radius:12px;padding:11px 6px;text-align:center;font-size:14.5px;color:#0f172a}' +
    '#lp-rp .o label.on{border-color:#10b981;background:#ecfdf5;color:#065f46}#lp-rp input{display:none}';
  d.head.appendChild(cssT);
  (function () {
    var pp = $('lp-p'), g = pp && pp.closest('.g'); if (!g) return;
    var lb = pp.previousElementSibling; if (lb && lb.tagName === 'LABEL') lb.textContent = 'Valor do produto (por unidade) *';
    /* (10/12/2026) "Envio doméstico" volta, só quando o dono o permite para o país da loja */
    var ed = $('lp-e'); if (ed) { ed.value = '0'; var le = ed.previousElementSibling; if (le && le.tagName === 'LABEL') le.textContent = '🚚 Envio doméstico'; if (ed.parentNode) ed.parentNode.style.display = 'none'; }
    var ge = ed && ed.closest('.g');
    var tx = d.createElement('div'); tx.id = 'lp-tx'; (ge || g).insertAdjacentElement('afterend', tx);
    var rp = d.createElement('div'); rp.id = 'lp-rp';
    rp.innerHTML = '<label>Receber este pagamento por *</label><div class="o"><label data-r="mpesa"><input type="radio" name="lprp" value="mpesa">📱 M-Pesa</label><label data-r="banco"><input type="radio" name="lprp" value="banco">🏦 Banco</label></div>';
    tx.insertAdjacentElement('afterend', rp);
    var z = $('lp-z');
    if (z) {
      var pe = d.createElement('div'); pe.id = 'lp-pew';
      pe.innerHTML = '<label>⏱️ Prazo de produção e entrega *</label><select id="lp-pe"><option value="">Escolha</option>' +
        [1, 2, 3, 5, 7, 10, 15, 20, 30, 45, 60].map(function (n) { return '<option value="' + n + '">' + n + (n === 1 ? ' dia' : ' dias') + '</option>'; }).join('') + '</select>';
      z.insertAdjacentElement('afterend', pe);
      /* um só prazo: o antigo "Prazo de produção" fica escondido */
      z.value = ''; z.style.display = 'none'; var lz = z.previousElementSibling; if (lz && lz.tagName === 'LABEL') lz.style.display = 'none';
    }
    rp.addEventListener('click', function (e) { var l = e.target.closest('label[data-r]'); if (!l) return; REC = l.getAttribute('data-r'); rp.querySelectorAll('label[data-r]').forEach(function (x) { x.classList.toggle('on', x === l); }); });
  })();
  function taxas() {
    var t = TX ? Number(TX.taxa) || 0 : 0, e = TX ? Number(TX.total) || 0 : 0, l = TX && Array.isArray(TX.lista) ? TX.lista : [];
    function nm(x) { return x.nome + ' ' + Number(x.pct).toLocaleString('pt-PT') + '%'; }
    return { t: t, e: e, nomes: l.filter(function (x) { return x.de !== 'fornecedor'; }).map(nm), rec: l.filter(function (x) { return x.de === 'fornecedor'; }).map(nm) };
  }
  /* moeda e envio doméstico definidos pelo dono para o país da loja */
  var ML = null;
  function aplicarML() {
    var s = $('lp-m'), ed = $('lp-e');
    if (ML && ML.moeda && s) { s.innerHTML = '<option value="' + esc(ML.moeda) + '">' + esc(ML.moeda) + '</option>'; s.value = ML.moeda; s.disabled = true; }
    if (ed && ed.parentNode) { var on = !!(ML && ML.envio) && TIPO !== 'digital'; ed.parentNode.style.display = on ? '' : 'none'; if (!on) ed.value = '0'; }
  }
  function recalcular() {
    if (!$('lp-tx')) return;
    var k = taxas(), q = Math.max(Math.floor(num($('lp-q').value)), 0), p = num($('lp-p').value), en = (ML && ML.envio && TIPO !== 'digital') ? Math.max(num($('lp-e').value), 0) : 0, m = $('lp-m').value;
    var uc = Math.round(p * (1 + (k.e + k.t) / 100) * 100) / 100, enc = Math.round(en * (1 + k.t / 100) * 100) / 100;
    var taxaV = Math.round((p * q * k.t / 100 + en * k.t / 100) * 100) / 100, impV = Math.round(p * q * k.e / 100 * 100) / 100;
    var tot = Math.round((uc * q + enc) * 100) / 100;
    var L = '<div class="ln"><span>Produto</span><b>' + dinheiro(p * q, m) + '</b></div>' +
      '<div class="ln"><span>Taxa de serviço de pagamento (' + k.t.toLocaleString('pt-PT') + '% do produto' + (en > 0 ? ' + envio' : '') + ')</span><b>' + dinheiro(taxaV, m) + '</b></div>' +
      (k.nomes.length ? '<div class="ln"><span>' + esc(k.nomes.join(' + ')) + '</span><b>' + dinheiro(impV, m) + '</b></div>' : '') +
      (en > 0 ? '<div class="ln"><span>Envio doméstico</span><b>' + dinheiro(en, m) + '</b></div>' : '');
    $('lp-tx').innerHTML = L + (k.rec.length ? '<small>' + esc(k.rec.join(' + ')) + ' descontado(s) da sua receita (o cliente não paga).</small>' : '');
    $('lp-t').textContent = 'Total do cliente: ' + dinheiro(tot, m);
  }
  ['lp-q', 'lp-p', 'lp-e', 'lp-m'].forEach(function (i) { $(i).addEventListener('input', function () { setTimeout(recalcular, 0); }); $(i).addEventListener('change', function () { setTimeout(recalcular, 0); }); });
  $('bb-lp').addEventListener('click', function () {
    REC = ''; var rp = $('lp-rp'); if (rp) rp.querySelectorAll('label[data-r]').forEach(function (x) { x.classList.remove('on'); });
    setTimeout(recalcular, 0);
    api('rpc/bb_meus_impostos', 'POST', {}).then(function (j) { TX = j || null; if ($('lp-rp')) $('lp-rp').classList.toggle('on', !!(TX && TX.mz)); recalcular(); }).catch(function () {});
    aplicarML();
    api('rpc/bb_minha_moeda_link', 'POST', {}).then(function (j) { ML = j && j.moeda ? j : null; aplicarML(); mudarTipo(TIPO); }).catch(function () { ML = null; aplicarML(); recalcular(); });
  });

  /* ---------- enviar o link (substitui o botão do chat-pagamento.js, agora com fotos) ---------- */
  function num(v) { return Number(String(v || '').replace(',', '.')) || 0; }
  function dinheiro(v, m) { return Number(v || 0).toLocaleString('pt-PT', { maximumFractionDigits: 2 }) + ' ' + (m || ''); }
  function semContacto(t) { return !t || !window.FiltroContactos || window.FiltroContactos.verificar(t).ok; }
  $('lp-ok').onclick = async function () {
    var b = this; erro('');
    var desc = $('lp-d').value.trim(), q = Math.floor(num($('lp-q').value)), p = num($('lp-p').value), e = (ML && ML.envio && TIPO !== 'digital') ? num($('lp-e').value) : 0, m = (ML && ML.moeda) || $('lp-m').value, z = $('lp-z').value;
    var cor = produto ? String(produto._cor || '').trim() : '', tam = produto ? String(produto._tam || '').trim() : '';
    if (desc.length < 3) return erro('Escreva o que o cliente vai pagar.');
    if (q < 1) return erro('A quantidade tem de ser 1 ou mais.');
    if (p <= 0) return erro('Escreva o preço unitário.');
    if (e < 0) return erro('O envio doméstico não pode ser negativo.');
    if (!fotos.length) return erro('Junte pelo menos 1 foto do que o cliente vai pagar.');
    var pz = TIPO === 'digital' ? 0 : ($('lp-pe') ? Number($('lp-pe').value) || 0 : 0);
    if (TIPO === 'digital' && !FICH.length) return erro('Carregue pelo menos 1 ficheiro do produto digital.');
    if (TIPO !== 'digital' && !pz) return erro('Escolha o prazo de produção e entrega.');
    if (TX && TX.mz && !REC) return erro('Escolha receber por M-Pesa ou por banco.');
    if (!semContacto(desc) || !semContacto(cor) || !semContacto(tam)) return erro('O texto tem contactos ou links. Não é permitido.');
    var t = Math.round((q * p + e) * 100) / 100;
    if (!ML) return erro('Falta correr o SQL das moedas e links no Supabase.');
    var opcoes = [cor && 'Cor: ' + cor, tam && 'Tamanho: ' + tam].filter(Boolean).join(' · ') || null;
    b.disabled = true;
    try {
      var r;
      try {
        r = await api('links_pagamento', 'POST', { conversa_id: String(conv.id), vendedor_id: eu, cliente_id: conv.cliente_id, descricao: desc, quantidade: q, preco_unitario: p, envio: e, total: t, moeda: m, prazo_dias: z ? Number(z) : null, fotos: fotos, produto_id: produto ? produto.id : null, opcoes: opcoes , receber_por: (TX && TX.mz) ? REC : null, prazo_envio_dias: pz || null, tipo_produto: TIPO, ficheiros: TIPO === 'digital' ? FICH : null});
      } catch (er) {
        if (/tipo_produto|ficheiros/i.test(er.message)) throw new Error('Falta correr o SQL do produto digital no Supabase.');
        if (/prazo_envio/i.test(er.message)) throw new Error('Falta correr o SQL do prazo de envio no Supabase.');
        if (/receber_por/i.test(er.message)) throw new Error('Falta correr o SQL dos links e impostos no Supabase.');
        if (/fotos|produto_id|opcoes|column|schema cache/i.test(er.message)) throw new Error('Falta correr o SQL das fotos do link no Supabase.');
        throw er;
      }
      var L = r && r[0]; if (!L) throw new Error('Não foi possível criar o link.');
      await api('mensagens', 'POST', { conversa_id: conv.id, remetente_id: eu, tipo: 'texto', texto: '💳 Link de pagamento: ' + desc + ' — ' + dinheiro(L.total != null ? L.total : t, L.moeda || m), dados: { pagamento: { id: L.id } } });
      $('bb-lpm').style.display = 'none'; $('lp-d').value = ''; $('lp-p').value = ''; $('lp-e').value = '0'; $('lp-q').value = '1'; if ($('lp-pe')) $('lp-pe').value = '';
      fotos = []; produto = null; desenhar(); FICH = []; desenharF(); mudarTipo('fisico');
      await window.carregar(true);
    } catch (er2) { erro(er2.message || String(er2)); }
    finally { b.disabled = false; }
  };

  /* ---------- desenho das mensagens: igual ao chat-pagamento.js + fotos no cartão ---------- */
  var links = {};
  function corpoProduto(x) {
    var q = x.dados && x.dados.produto;
    return '<a class="bb-pc" target="_top" href="produto-bbabilonia.html?id=' + esc(q.id) + '">' + (x.anexo_url ? '<img loading="lazy" src="' + esc(x.anexo_url) + '">' : '') +
      '<b>' + esc(q.nome || 'Produto') + '</b>' + (q.descricao ? '<p class="ds">' + esc(q.descricao) + '</p>' : '') + '<span>' + esc(q.preco || '') + '</span><em>Ver produto ›</em></a>';
  }
  function corpoPagamento(x) {
    var L = links[x.dados.pagamento.id];
    if (!L) return '<div class="bb-pg"><div class="h">💳 LINK DE PAGAMENTO</div>' + esc(x.texto) + '</div>';
    var fs = arr(L.fotos).map(urlDe).filter(Boolean);
    var est = L.estado === 'pago' ? '<span class="e ok">✅ Pago</span>' : (L.estado === 'cancelado' ? '<span class="e no">Cancelado</span>' : '');
    var acao = '';
    if (L.estado === 'por_pagar') {
      if (String(L.cliente_id) === String(eu)) acao = '<a class="pagar" target="_top" href="pagar-link-v2.html?id=' + esc(L.id) + '">Pagar agora</a>';
      else acao = '<span class="e">⏳ A aguardar pagamento</span><button class="cx" data-cancelar="' + esc(L.id) + '">Cancelar este link</button>';
    }
    return '<div class="bb-pg"><div class="h">💳 LINK DE PAGAMENTO</div>' +
      (fs.length ? '<div class="fs">' + fs.map(function (u) { return '<a href="' + esc(u) + '" target="_blank"><img loading="lazy" src="' + esc(u) + '" alt=""></a>'; }).join('') + '</div>' : '') +
      '<b>' + esc(L.descricao) + '</b>' +
      (L.opcoes ? '<div class="l">' + esc(L.opcoes) + '</div>' : '') +
      '<div class="l">' + esc(L.quantidade) + ' × ' + dinheiro(L.preco_unitario, L.moeda) + '</div>' +
      (Number(L.envio) ? '<div class="l">🚚 Envio doméstico: ' + dinheiro(L.envio, L.moeda) + '</div>' : '') +
      (L.prazo_dias ? '<div class="l">Prazo de produção: ' + esc(L.prazo_dias) + ' dias</div>' : '') +
      ficheirosCartao(L) +
      (L.prazo_envio_dias ? '<div class="l">⏱️ Prazo de produção e entrega: ' + esc(L.prazo_envio_dias) + (Number(L.prazo_envio_dias) === 1 ? ' dia' : ' dias') + '</div>' : '') +
      (L.produto_id ? '<a class="pr" target="_top" href="produto-bbabilonia.html?id=' + esc(L.produto_id) + '">Ver o produto publicado ›</a>' : '') +
      '<div class="t">' + dinheiro(L.total, L.moeda) + '</div>' + est + acao + endereco(L) + '</div>';
  }
  /* (12/12/2026) endereço de entrega em texto para o fornecedor, depois de pago */
  var ENDS = {};
  function endereco(L) {
    if (L.estado !== 'pago' || String(L.vendedor_id) !== String(eu)) return '';
    return '<div class="bb-endw" data-end="' + esc(L.id) + '">' + endHtml(L.id) + '</div>';
  }
  function endHtml(id) {
    var t = ENDS[id];
    if (!t) return '';
    return '<pre class="bb-endt">' + esc(t) + '</pre><button type="button" class="bb-copiar" data-copiar="' + esc(id) + '">📋 Copiar endereço</button>';
  }
  function preencherEnd(box) {
    Array.prototype.forEach.call(box.querySelectorAll('[data-end]'), function (w) {
      var id = w.getAttribute('data-end');
      if (id in ENDS) { if (!w.firstChild && ENDS[id]) w.innerHTML = endHtml(id); return; }
      ENDS[id] = '';
      api('rpc/bb_link_endereco', 'POST', { p_link: id }).then(function (t) {
        ENDS[id] = typeof t === 'string' ? t : '';
        Array.prototype.forEach.call(d.querySelectorAll('[data-end="' + id + '"]'), function (x) { x.innerHTML = endHtml(id); });
      }, function () { delete ENDS[id]; });
    });
  }
  function copiarTexto(t) {
    function velho() {
      var a = d.createElement('textarea'); a.value = t; a.setAttribute('readonly', '');
      a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; d.body.appendChild(a);
      a.focus(); a.select(); try { a.setSelectionRange(0, t.length); } catch (e) {}
      var ok = false; try { ok = d.execCommand('copy'); } catch (e) {}
      a.remove(); return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, velho);
    return Promise.resolve(velho());
  }
  d.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-copiar]'); if (!b) return;
    var t = ENDS[b.getAttribute('data-copiar')]; if (!t) return;
    copiarTexto(t).then(function (ok) {
      var w = b.parentNode, v = w.querySelector('.bb-copiado');
      if (!v) { v = d.createElement('span'); v.className = 'bb-copiado'; w.appendChild(v); }
      v.textContent = ok ? '✓ Endereço copiado' : 'Não copiou: carregue no texto e escolha Copiar.';
      setTimeout(function () { if (v.parentNode) v.remove(); }, 3000);
    });
  });
  /* ficheiros do produto digital no cartão: com cadeado até pagar; depois o cliente baixa cada um */
  function ficheirosCartao(L) {
    if (L.tipo_produto !== 'digital') return '';
    var fs = arr(L.ficheiros); if (!fs.length) return '';
    var pago = L.estado === 'pago', cli = String(L.cliente_id) === String(eu);
    return '<div class="fl"><div class="h2">💾 Ficheiros (' + fs.length + ')</div>' + fs.map(function (f) {
      var nm = f && f.nome || 'ficheiro';
      if (pago && cli) return '<div class="bb-fi"><i>' + icone(nm) + '</i><span>' + esc(nm) + '<small>' + tam(f.tamanho) + '</small></span><button type="button" class="dl" data-dl="' + esc(f.path) + '" data-nm="' + esc(nm) + '">⬇️ Baixar</button></div>';
      return '<div class="bb-fi lk"><i>' + icone(nm) + '</i><span>' + esc(nm) + '<small>' + tam(f.tamanho) + '</small></span>' + (cli ? '🔒' : '') + '</div>';
    }).join('') + (!pago && cli ? '<div class="l">🔒 Os ficheiros abrem depois de pagar.</div>' : '') + '</div>';
  }
  async function baixar(bt) {
    bt.disabled = true;
    try {
      var t = await token();
      var r = await fetch(U + '/storage/v1/object/sign/links-ficheiros/' + bt.getAttribute('data-dl').split('/').map(encodeURIComponent).join('/'), { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + (t || K), 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 300 }) });
      var j = {}; try { j = await r.json(); } catch (e) {}
      var su = j.signedURL || j.signedUrl;
      if (!r.ok || !su) throw new Error('Ainda não pode baixar este ficheiro.');
      var a = d.createElement('a'); a.href = U + '/storage/v1' + su + (su.indexOf('?') > -1 ? '&' : '?') + 'download=' + encodeURIComponent(bt.getAttribute('data-nm') || '');
      a.rel = 'noopener'; d.body.appendChild(a); a.click(); a.remove();
    } catch (e) { alert(e.message || String(e)); }
    finally { bt.disabled = false; }
  }
  window.carregar = async function (forcar) {
    var m = await api('mensagens?select=*&conversa_id=eq.' + conv.id + '&order=created_at.asc');
    var temPg = m.some(function (x) { return x.dados && x.dados.pagamento; });
    var ls = [];
    if (temPg) { try { ls = await api('links_pagamento?select=*&conversa_id=eq.' + encodeURIComponent(String(conv.id))); } catch (e) { ls = []; } }
    var marca = m.length + ':' + (m.length ? m[m.length - 1].id : '') + ':' + ls.map(function (l) { return l.estado; }).join(',');
    if (!forcar && marca === ultimo) return;
    ultimo = marca; links = {}; ls.forEach(function (l) { links[l.id] = l; });
    var box = $('msgs');
    var perto = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.innerHTML = m.map(function (x) {
      var meu = x.remetente_id === eu, corpo;
      if (x.dados && x.dados.pagamento) corpo = corpoPagamento(x);
      else if (x.dados && x.dados.produto) corpo = corpoProduto(x);
      else if (x.tipo === 'endereco') corpo = cartao(x.dados);
      else if (x.tipo === 'imagem') corpo = '<a href="' + esc(x.anexo_url) + '" target="_blank"><img class="foto" loading="lazy" src="' + esc(x.anexo_url) + '"></a>';
      else corpo = esc(x.texto);
      return '<div class="m' + (meu ? ' eu' : '') + (x.tipo === 'endereco' ? ' end' : '') + '">' + corpo + '<small>' + hora(x.created_at) + '</small></div>';
    }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('[data-dl]'), function (bt) { bt.onclick = function () { baixar(bt); }; });
    preencherEnd(box);
    Array.prototype.forEach.call(box.querySelectorAll('[data-cancelar]'), function (bt) {
      bt.onclick = async function () {
        if (!confirm('Cancelar este link de pagamento? O cliente já não poderá pagar por ele.')) return;
        bt.disabled = true;
        try { await api('links_pagamento?id=eq.' + encodeURIComponent(bt.getAttribute('data-cancelar')), 'PATCH', { estado: 'cancelado' }); await window.carregar(true); }
        catch (e) { alert(e.message); bt.disabled = false; }
      };
    });
    if (forcar || perto) box.scrollTop = box.scrollHeight;
  };
  try { if (typeof conv !== 'undefined' && conv && vista === 'chat') window.carregar(true); } catch (e) {}
})();
