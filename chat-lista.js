/* chat-lista.js — BBabilônia (06/12/2026)
   Lista de mensagens arrumada como no Alibaba: ecrã inteiro, foto com o número de mensagens por ler
   numa bola vermelha, nome, loja/produto, última mensagem, dia/hora e foto do produto à direita.
   Separadores "Todas", "Não lidas" e "Arquivadas". Só muda a lista: a conversa aberta fica igual.
   Tocar e segurar numa conversa: fixar no topo, arquivar, bloquear, apagar chat (conversa-menu.js + CONVERSA-ACOES.sql).
   Conversa bloqueada por mim: ao abrir (também a partir de um produto) aparece "Desbloquear" no lugar da caixa de escrever. */
(function () {
  if (window.__bbLista) return; window.__bbLista = 1;
  var d = document, $ = function (i) { return d.getElementById(i); };
  var H = location.hostname.toLowerCase();
  var VEND = /^(suppliers|fornecedor|supplies)\./.test(H);
  var DIA = 864e5, filtro = 'todas', ultimoHtml = '', aCarregar = false;

  var css = d.createElement('style');
  css.textContent =
    'body.bb-l{background:#fff}' +
    'body.bb-l #topo{background:#fff;color:#111;padding:16px 16px 6px!important;min-height:0}' +
    'body.bb-l #titulo{font-size:26px;font-weight:800}body.bb-l #topo #voltar{color:#111;font-size:26px}' +
    'body.bb-l #lista{padding:0;background:#fff}' +
    '#bb-sep{display:flex;gap:10px;padding:8px 16px 10px;background:#fff;position:sticky;top:0;z-index:2}' +
    '#bb-sep button{border:1.5px solid #ddd;background:#fff;color:#333;border-radius:999px;padding:8px 16px;font:600 15px Arial,sans-serif;display:flex;align-items:center;gap:6px}' +
    '#bb-sep button.on{border-color:#ff6a00;color:#ff6a00;background:#fff6ef}' +
    '#bb-sep i{font-style:normal;background:#ef4444;color:#fff;border-radius:999px;font-size:12px;font-weight:700;padding:1px 7px}' +
    '#lista .bb-r{display:flex;gap:12px;align-items:flex-start;background:#fff;border-radius:0;box-shadow:none;margin:0;padding:14px 16px 0;cursor:pointer}' +
    '#lista .bb-r:active{background:#f6f6f6}' +
    '.bb-r .av{position:relative;flex:none;width:56px;height:56px}' +
    '.bb-r .av>img,.bb-r .av>span{width:56px;height:56px;border-radius:50%;object-fit:cover;display:flex;align-items:center;justify-content:center;color:#fff;font:700 22px Arial,sans-serif}' +
    '.bb-r .av b{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;border-radius:11px;background:#ef1c1c;color:#fff;font:700 12.5px/22px Arial,sans-serif;text-align:center;padding:0 6px;border:2px solid #fff}' +
    '.bb-r .tx{flex:1;min-width:0;padding-bottom:14px;border-bottom:1px solid #eee}' +
    '.bb-r .l1{display:flex;justify-content:space-between;gap:8px;align-items:baseline}' +
    '.bb-r .nm{font:700 17px Arial,sans-serif;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.bb-r .hr{flex:none;font-size:13px;color:#888}' +
    '.bb-r .l2{display:flex;gap:10px;align-items:flex-start;margin-top:3px}' +
    '.bb-r .l2>div{flex:1;min-width:0}' +
    '.bb-r .lj{font-size:13.5px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.bb-r .ul{font-size:15px;color:#222;margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.bb-r.nl .ul{font-weight:700}' +
    '.bb-r .pf{flex:none;width:52px;height:52px;border-radius:8px;object-fit:cover;background:#f3f3f3}' +
    '#lista .vazio{padding:40px 20px}' +
    '#lista .bb-r.fx{background:#f6f6f6}.bb-r .pin{font-size:12px;margin-right:4px}.bb-r .blq{color:#e11d48;font-size:13px}' +
    '#bb-blq{background:#fff;border-radius:16px;margin:14px 6% 8px;padding:14px 18px;font-size:15.5px;line-height:1.4;color:#222;box-shadow:0 1px 2px #0001}' +
    '#bb-blq a{display:block;color:#1677ff;font-weight:700;text-decoration:none;margin-top:2px;cursor:pointer}';
  (d.head || d.documentElement).appendChild(css);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lidoEm(cid) { try { var v = localStorage.getItem('bbLido:' + cid); return v ? new Date(v) : null; } catch (e) { return null; } }
  function fotoDe(p) {
    if (!p) return '';
    var im = p.images; if (typeof im === 'string') { try { im = JSON.parse(im); } catch (e) { im = null; } }
    if (Array.isArray(im) && im.length) { var a = im[0]; var u = typeof a === 'string' ? a : (a && (a.url || a.foto || a.src)); if (u) return u; }
    return p.image_url || '';
  }
  function quando(t) {
    if (!t) return '';
    var x = new Date(t), h = new Date(); h.setHours(0, 0, 0, 0);
    if (x >= h) return x.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    if (x >= h - DIA) return 'Ontem';
    if (x >= h - 6 * DIA) return x.toLocaleDateString('pt-PT', { weekday: 'long' });
    return x.toLocaleDateString('pt-PT');
  }
  function resumo(m) {
    if (!m) return '';
    var dd = m.dados || {};
    if (dd.produto) return '[Produto]';
    if (dd.pagamento) return '[Link de pagamento]';
    if (m.tipo === 'endereco') return '[Endereço de entrega]';
    if (m.tipo === 'imagem') return /\.(mp4|mov|webm|3gp)(\?|$)/i.test(m.anexo_url || '') ? '[Vídeo]' : '[Imagem]';
    return m.texto || '';
  }
  var CORES = ['#10b981', '#3b82f6', '#a855f7', '#f59e0b', '#ec4899', '#ef4444', '#0ea5e9'];
  function cor(s) { s = String(s || ''); var n = 0; for (var i = 0; i < s.length; i++) n += s.charCodeAt(i); return CORES[n % CORES.length]; }
  /* estado de cada conversa no meu lado: fixada, arquivada, bloqueada, apagada_em */
  var E = {}, pedidoE = {};
  function lerEstado(cid) {
    if (E[cid] || !cid) return Promise.resolve(E[cid]);
    if (!pedidoE[cid]) pedidoE[cid] = apiOrig('conversa_estado?select=*&conversa_id=eq.' + encodeURIComponent(cid))
      .then(function (r) { if (r && r[0]) E[cid] = r[0]; else E[cid] = E[cid] || {}; return E[cid]; }, function () { E[cid] = E[cid] || {}; return E[cid]; });
    return pedidoE[cid];
  }
  /* mensagens de um chat apagado: só aparecem as que chegaram depois de apagar */
  var apiOrig = window.api;
  window.api = async function (path, metodo, corpo) {
    if ((!metodo || metodo === 'GET') && /^mensagens\?/.test(path)) {
      var m = path.match(/conversa_id=eq\.([^&]+)/);
      if (m) { var e = await lerEstado(decodeURIComponent(m[1])); if (e && e.apagada_em) path += '&created_at=gt.' + encodeURIComponent(e.apagada_em); }
    }
    return apiOrig(path, metodo, corpo);
  };
  async function acao(cid, a) {
    try { await apiOrig('rpc/conversa_estado_mudar', 'POST', { p_conversa: cid, p_acao: a }); }
    catch (er) { alert(er.message); return; }
    delete E[cid]; delete pedidoE[cid]; await lerEstado(cid);
    if (a === 'desbloquear' && window.BBConvMenu) window.BBConvMenu.toast('Esta pessoa foi desbloqueada.');
    if (a === 'bloquear' && window.BBConvMenu) window.BBConvMenu.toast('Esta pessoa foi bloqueada.');
    if (window.vista === 'lista') { ultimoHtml = ''; window.listar().catch(function () {}); } else blq();
  }
  function inList(ids) { return ids.map(encodeURIComponent).join(','); }

  /* barra do telemóvel (menu de baixo) só na lista; dentro da conversa fica só o chat */
  function lado(v) {
    d.body.classList.toggle('bb-l', v === 'lista');
    var s = $('bb-sep'); if (s && v !== 'lista') s.remove();
    try { var tp = window.parent.parent; if (tp !== window && tp.document.getElementById('cn2')) tp.document.body.classList.toggle('bb-semnav', v !== 'lista'); } catch (e) {}
  }
  var mostrarAntigo = window.mostrar;
  window.mostrar = function (v) { mostrarAntigo(v); lado(v); setaPainel(v); };
  /* fornecedor: na lista, a seta ← volta ao painel */
  function setaPainel(v) {
    var b = $('voltar'); if (!VEND || !b) return;
    if (v === 'lista') { b.style.display = 'inline'; b.setAttribute('data-bb-painel', '1'); }
    else b.removeAttribute('data-bb-painel');
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#voltar[data-bb-painel]'); if (!b || window.vista !== 'lista') return;
    e.preventDefault(); e.stopImmediatePropagation();
    var t = window.top;
    try { if (t.history.length > 1) { t.history.back(); return; } } catch (x) {}
    try { window.parent.parent.location.href = 'painel-vendedor-v2.html'; } catch (x) { location.href = 'painel-vendedor-v2.html'; }
  }, true);
  lado(window.vista || ''); setaPainel(window.vista || '');

  async function dados() {
    var eu = window.eu;
    var c = await window.api('conversas?select=*&or=(cliente_id.eq.' + eu + ',vendedor_id.eq.' + eu + ')&order=created_at.desc');
    c = Array.isArray(c) ? c : [];
    var ids = c.map(function (x) { return x.id; });
    var pids = c.map(function (x) { return x.produto_id; }).filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var vids = c.map(function (x) { return x.vendedor_id; }).filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var r = await Promise.all([
      ids.length ? window.api('mensagens?select=conversa_id,remetente_id,tipo,texto,dados,anexo_url,created_at&conversa_id=in.(' + inList(ids) + ')&order=created_at.desc&limit=1000').catch(function () { return []; }) : [],
      pids.length ? window.api('products?select=id,name,image_url,images&id=in.(' + inList(pids) + ')').catch(function () { return []; }) : [],
      (!VEND && vids.length) ? window.api('lojas_publicas?select=*&dono_id=in.(' + inList(vids) + ')').catch(function () { return []; }) : [],
      ids.length ? apiOrig('conversa_estado?select=*&conversa_id=in.(' + inList(ids) + ')').catch(function () { return []; }) : []
    ]);
    (r[3] || []).forEach(function (e) { E[e.conversa_id] = e; pedidoE[e.conversa_id] = Promise.resolve(e); });
    ids.forEach(function (i) { if (!E[i]) { E[i] = {}; pedidoE[i] = Promise.resolve(E[i]); } });
    var M = {}, N = {}, P = {}, L = {}, Y = {};
    (r[0] || []).forEach(function (m) {
      var ap = E[m.conversa_id] && E[m.conversa_id].apagada_em;
      if (ap && new Date(m.created_at) <= new Date(ap)) return;      // apagadas do meu lado
      if (!M[m.conversa_id]) M[m.conversa_id] = m;
      if (m.remetente_id === eu) { Y[m.conversa_id] = 1; return; }   // depois de responder, o que veio antes já foi lido
      if (Y[m.conversa_id]) return;
      var l = lidoEm(m.conversa_id), t = new Date(m.created_at);
      if (l ? t > l : Date.now() - t < DIA) N[m.conversa_id] = (N[m.conversa_id] || 0) + 1;
    });
    (r[1] || []).forEach(function (p) { P[p.id] = p; });
    (r[2] || []).forEach(function (l) { if (!L[l.dono_id]) L[l.dono_id] = l; });
    c = c.filter(function (x) { return !(E[x.id] && E[x.id].apagada_em) || M[x.id]; });   // chat apagado volta só com mensagem nova
    c.sort(function (a, b) { var fa = E[a.id] && E[a.id].fixada ? 1 : 0, fb = E[b.id] && E[b.id].fixada ? 1 : 0; if (fa !== fb) return fb - fa; return new Date((M[b.id] || b).created_at) - new Date((M[a.id] || a).created_at); });
    return { c: c, M: M, N: N, P: P, L: L };
  }

  function linha(x, D) {
    var eu = window.eu, sou = x.cliente_id === eu ? 'cli' : 'vend';
    var e = E[x.id] || {}, m = D.M[x.id], n = D.N[x.id] || 0, p = D.P[x.produto_id], lj = D.L[x.vendedor_id];
    var nome, sub, foto = '';
    if (sou === 'cli') {
      nome = (lj && lj.nome) || 'Loja';
      foto = lj ? (lj.logo_url || lj.foto_url || '') : '';
      sub = (p && p.name) || x.assunto || '';
    } else {
      nome = 'Cliente ' + String(x.cliente_id || '').slice(0, 4).toUpperCase();
      sub = (p && p.name) || x.assunto || '';
    }
    var pf = fotoDe(p);
    var av = foto ? '<img src="' + esc(foto) + '" alt="">' : '<span style="background:' + cor(sou === 'cli' ? x.vendedor_id : x.cliente_id) + '">' + esc(nome.trim().charAt(0).toUpperCase() || '?') + '</span>';
    return '<div class="item bb-r bb-segura' + (n ? ' nl' : '') + (e.fixada ? ' fx' : '') + '" data-id="' + esc(x.id) + '">' +
      '<div class="av">' + av + (n ? '<b>' + (n > 99 ? '99+' : n) + '</b>' : '') + '</div>' +
      '<div class="tx"><div class="l1"><span class="nm">' + esc(nome) + '</span><span class="hr">' + (e.fixada ? '<span class="pin">📌</span>' : '') + esc(quando(m ? m.created_at : x.created_at)) + '</span></div>' +
      '<div class="l2"><div><div class="lj">' + esc(sub) + '</div><div class="ul">' + (e.bloqueada ? '<span class="blq">🚫 Bloqueada · </span>' : '') + esc(m ? resumo(m) : 'Sem mensagens') + '</div></div>' +
      (pf ? '<img class="pf" src="' + esc(pf) + '" alt="" loading="lazy">' : '') + '</div></div></div>';
  }

  var ultimoD = null;
  function pintar(D) {
    ultimoD = D;
    var l = $('lista'); if (!l) return;
    var arq = D.c.filter(function (x) { return E[x.id] && E[x.id].arquivada; });
    var ativas = D.c.filter(function (x) { return !(E[x.id] && E[x.id].arquivada); });
    var nao = ativas.filter(function (x) { return D.N[x.id]; });
    if (filtro === 'arq' && !arq.length) filtro = 'todas';
    var mostra = filtro === 'nao' ? nao : filtro === 'arq' ? arq : ativas;
    var h = '<div id="bb-sep"><button type="button" data-f="todas"' + (filtro === 'todas' ? ' class="on"' : '') + '>Todas</button>' +
      '<button type="button" data-f="nao"' + (filtro === 'nao' ? ' class="on"' : '') + '>Não lidas' + (nao.length ? ' <i>' + nao.reduce(function (s, x) { return s + D.N[x.id]; }, 0) + '</i>' : '') + '</button>' +
      (arq.length ? '<button type="button" data-f="arq"' + (filtro === 'arq' ? ' class="on"' : '') + '>🗂️ Arquivadas ' + arq.length + '</button>' : '') + '</div>' +
      (mostra.length ? mostra.map(function (x) { return linha(x, D); }).join('') :
        '<p class="vazio">' + (filtro === 'nao' ? 'Não tem mensagens por ler.' : 'Ainda não tem conversas.') + '</p>');
    if (h === ultimoHtml && l.querySelector('.bb-r,.vazio')) return;   // nada mudou: não mexe no ecrã
    var y = l.scrollTop;
    ultimoHtml = h; l.innerHTML = h; l.scrollTop = y;
  }

  window.listar = async function () {
    window.mostrar('lista');
    if (aCarregar) return; aCarregar = true;
    try { pintar(await dados()); } finally { aCarregar = false; }
  };

  d.addEventListener('click', function (e) {
    if (window.vista !== 'lista') return;
    var b = e.target.closest('#bb-sep button');
    if (b) { filtro = b.getAttribute('data-f'); ultimoHtml = ''; if (ultimoD) pintar(ultimoD); return; }
    var r = e.target.closest('#lista .bb-r');
    if (r) { e.stopPropagation(); window.abrir(r.getAttribute('data-id')).catch(function (er) { alert(er.message); }); }
  }, true);

  /* tocar e segurar numa conversa da lista */
  function ligarMenu() {
    if (!window.BBConvMenu) { setTimeout(ligarMenu, 200); return; }
    window.BBConvMenu.segurar('#lista .bb-r', function (r) {
      var cid = r.getAttribute('data-id'), nm = r.querySelector('.nm');
      window.BBConvMenu.abrir(nm ? nm.textContent : '', E[cid], function (a) { acao(cid, a); });
    });
  }
  ligarMenu();

  /* dentro da conversa (como no Alibaba): se eu a bloqueei, aparece um aviso no fim das mensagens com "Clique aqui para desbloquear" */
  function blq() {
    var c = window.conv, e = c && E[c.id], on = window.vista === 'chat' && e && e.bloqueada;
    var box = $('msgs'), b = $('bb-blq');
    if (!on || !box) { if (b) b.remove(); return; }
    if (b && b.parentNode === box && box.lastElementChild === b) return;
    var perto = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
    if (!b) {
      b = d.createElement('div'); b.id = 'bb-blq';
      b.innerHTML = 'Você bloqueou esta pessoa. Não poderá receber nem enviar mensagens nesta conversa.<a>Clique aqui para desbloquear</a>';
      b.querySelector('a').onclick = function () { if (window.conv) acao(window.conv.id, 'desbloquear'); };
    }
    box.appendChild(b);
    if (perto) box.scrollTop = box.scrollHeight;
  }
  setInterval(function () {
    var c = window.conv;
    if (window.vista === 'chat' && c && c.id) { if (!E[c.id]) lerEstado(c.id).then(blq); else blq(); }
    else blq();
  }, 500);

  /* se chegar a lista antiga do chat.html depois desta, volta a pôr a nova */
  (function vigia() {
    var l = $('lista'); if (!l) { setTimeout(vigia, 100); return; }
    new MutationObserver(function () {
      if (window.vista === 'lista' && ultimoD && l.querySelector('.item:not(.bb-r)')) { ultimoHtml = ''; pintar(ultimoD); }
    }).observe(l, { childList: true });
  })();

  /* números por ler atualizados enquanto a lista está aberta */
  setInterval(function () {
    if (window.vista === 'lista' && !d.hidden && window.eu) window.listar().catch(function () {});
  }, 15000);
  if (window.vista === 'lista' && window.eu) window.listar().catch(function () {});
})();
