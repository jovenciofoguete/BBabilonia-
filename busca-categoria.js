(function () {
  var sel = null, input, list, status;

  function norm(t) {
    return (t || '').toString().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function findSelect() {
    var all = document.querySelectorAll('select');
    for (var i = 0; i < all.length; i++) {
      var s = all[i];
      var key = (s.id || '') + ' ' + (s.name || '');
      if (/moeda|currency/i.test(key)) continue;
      var first = s.options[0] ? s.options[0].text : '';
      if (/categ/i.test(key) || /categoria/i.test(first)) return s;
    }
    return null;
  }

  /* (05/12/2026) pesquisa por singular/plural e por outros nomes:
     "telemóvel" e "celular" encontram Telemóveis, "laptop" encontra Portáteis, "calção" encontra Calções */
  var SIN = {
    celular: ['telemov', 'smartphone'], celulares: ['telemov', 'smartphone'], telefone: ['telemov', 'telefone'], smartphone: ['telemov', 'smartphone'],
    laptop: ['laptop', 'portat', 'macbook', 'notebook'], notebook: ['laptop', 'portat', 'notebook'], computador: ['computad', 'portat'],
    tv: ['televis', 'tv'], televisao: ['televis', 'tv'], tenis: ['tenis', 'sapatilh'], sapatilha: ['sapatilh', 'tenis'],
    frigorifico: ['frigorif', 'geleira'], geleira: ['geleira', 'frigorif'], carro: ['carro', 'automov', 'viatura'], mota: ['mota', 'motorizada', 'moto']
  };
  function sing(w) { return w.replace(/(oes|aes)$/, 'ao').replace(/eis$/, 'el').replace(/s$/, ''); }
  function raiz(w) { w = w.replace(/(oes|aes)$/, 'ao').replace(/eis$/, 'el').replace(/s$/, ''); return w.length > 5 ? w.slice(0, Math.max(5, w.length - 2)) : w; }
  function bate(texto, q) {
    if (texto.indexOf(q) > -1) return true;
    var ps = texto.split(/[^a-z0-9]+/);
    return q.split(/\s+/).filter(Boolean).every(function (w) {
      var rs = (SIN[w] || []).concat([raiz(w)]);
      return rs.some(function (r) { return ps.some(function (p) { return p.indexOf(r) === 0; }); });
    });
  }

  /* (06/12/2026) o que foi pesquisado aparece primeiro, também pelos outros nomes (celular = telemóvel) */
  var SINF = {
    celular: ['telemovel', 'smartphone'], celulares: ['telemovel', 'smartphone'], telefone: ['telemovel', 'telefone'], smartphone: ['telemovel', 'smartphone'],
    laptop: ['laptop', 'portatil', 'macbook', 'notebook'], notebook: ['notebook', 'laptop', 'portatil'], computador: ['computador', 'portatil'],
    tv: ['televisor', 'televisao', 'tv'], televisao: ['televisor', 'televisao'], tenis: ['tenis', 'sapatilha'], sapatilha: ['sapatilha', 'tenis'],
    frigorifico: ['frigorifico', 'geleira'], geleira: ['geleira', 'frigorifico'], carro: ['carro', 'automovel', 'viatura'], mota: ['mota', 'motorizada', 'moto']
  };
  function formas(w) {
    var f = [w, w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/(oes|aes)$/, 'ao'), w.replace(/eis$/, 'el'), w.replace(/eis$/, 'il'), w.replace(/ais$/, 'al'), w.replace(/ns$/, 'm')];
    return f;
  }
  function igual(a, b) { var fb = formas(b); return formas(a).some(function (x) { return x.length > 1 && fb.indexOf(x) > -1; }); }
  function pontos1(nn, ng, q) {
    var pal = nn.split(/[^a-z0-9]+/).filter(Boolean), ult = ng.split(/\s*›\s*/).pop();
    if (nn === q || igual(nn, q)) return 0;                 /* a própria categoria */
    if (ult && igual(ult, q)) {                              /* dentro da categoria com esse nome (as que também batem pelo nome primeiro) */
      if (nn.indexOf(q) === 0) return 1;
      if (pal.some(function (p) { return p.indexOf(q) === 0 || igual(p, q); })) return 1.3;
      return 1.6;
    }
    if (nn.indexOf(q) === 0) return 2;                       /* começa por */
    if (pal.some(function (p) { return p.indexOf(q) === 0 || igual(p, q); })) return 3;
    if (nn.indexOf(q) > -1) return 4;
    if (bate(nn, q)) return 5;
    if (ng.indexOf(q) > -1) return 6;
    if (bate(nn + ' ' + ng, q)) return 7;
    return -1;
  }
  function pontos(nn, ng, q) {
    var qs = [q].concat(SINF[q] || []), m = -1;
    qs.forEach(function (x, k) { var p = pontos1(nn, ng, x); if (!k && qs.length > 1 && p >= 5) p = -1; if (p > -1) { if (k) p += 3.5; if (m < 0 || p < m) m = p; } });
    return m;
  }

  function render() {
    if (!sel) return;
    /* (06/12/2026) o teclado do telemóvel põe um espaço no fim ("Celular "): tira os espaços a mais */
    var q = norm(input.value).trim().replace(/\s+/g, ' ');
    list.innerHTML = '';
    var lastGroup = null, shown = 0, achados = [];
    Array.prototype.forEach.call(sel.options, function (o, idx) {
      if (!o.value) return;
      var parts = o.text.split(/\s*[›>]\s*/);
      var name = parts.pop();
      var group = parts.join(' › ');
      if (!group && o.parentNode.tagName === 'OPTGROUP') group = o.parentNode.label;
      var nn = norm(name), ng = norm(group), pt = 0;
      if (q) {
        /* (06/12/2026) primeiro as categorias cujo nome bate; depois as que só batem pelo grupo */
        /* o que foi pesquisado aparece primeiro: igual (ou só singular/plural) > começa por > palavra que começa por > contém > parecido > pelo grupo */
        pt = pontos(nn, ng, q);
        if (pt < 0) return;
      }
      achados.push({ o: o, name: name, group: group, pt: pt, i: idx });
    });
    achados.sort(function (a, b) { return a.pt - b.pt || a.i - b.i; });
    achados.forEach(function (x) {
      var o = x.o, name = x.name, group = x.group;
      if (group && group !== lastGroup) {
        var h = document.createElement('div');
        h.textContent = group;
        h.style.cssText = 'padding:8px 12px;font-size:13px;color:#9aa0a6;background:#17171a;position:sticky;top:0';
        list.appendChild(h);
        lastGroup = group;
      }
      var it = document.createElement('div');
      var isSel = o.value === sel.value;
      it.textContent = (isSel ? '✓ ' : '') + name;
      it.style.cssText = 'padding:12px 16px;font-size:16px;border-top:1px solid #2a2a2e;cursor:pointer;color:#fff;' +
        (isSel ? 'background:#1d3b6e;font-weight:bold;' : '');
      it.onclick = function () {
        sel.value = o.value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        status.textContent = 'Escolhida: ' + o.text;
        render();
      };
      list.appendChild(it);
      shown++;
    });
    if (!shown) {
      var e = document.createElement('div');
      e.textContent = 'Nenhuma categoria encontrada';
      e.style.cssText = 'padding:14px;color:#9aa0a6';
      list.appendChild(e);
    }
    /* (05/12/2026) em todas as categorias: escrever a categoria que não existe */
    if (q.length >= 2) {
      var w = document.createElement('div');
      w.className = 'bb-escrever';
      w.textContent = '✍️ Não encontrou? Escrever a categoria «' + input.value.trim() + '»';
      w.style.cssText = 'padding:13px 16px;font-size:15px;border-top:1px solid #2a2a2e;cursor:pointer;color:#fdba74;font-weight:600';
      w.onclick = function (ev) { ev.stopPropagation(); escrever(input.value.trim()); };
      list.appendChild(w);
    }
  }

  /* ---------- categoria escrita pelo fornecedor (fica criada para todos) ---------- */
  var SUPA = 'https://dsfoqoeawvjafypycldz.supabase.co', CHAVE = 'sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0';
  var todas = null;
  function token() { try { var s = JSON.parse(localStorage.getItem('sb-dsfoqoeawvjafypycldz-auth-token') || 'null'); if (s && s.currentSession) s = s.currentSession; return s && s.access_token; } catch (e) { return null; } }
  function carregarTodas() {
    if (todas) return Promise.resolve(todas);
    var out = [];
    function pag(o) {
      return fetch(SUPA + '/rest/v1/categories?select=id,name,parent_id&order=id&offset=' + o + '&limit=1000', { headers: { apikey: CHAVE, Authorization: 'Bearer ' + CHAVE } })
        .then(function (r) { return r.json(); }).then(function (l) { if (!Array.isArray(l)) return out; out = out.concat(l); return l.length < 1000 ? out : pag(o + 1000); });
    }
    return pag(0).then(function (l) { todas = l; return l; });
  }
  function caminhoDe(m, c) { var o = [], n = 0; while (c && n++ < 8) { o.unshift(c.name); c = m[c.parent_id]; } return o.join(' › '); }
  function escrever(nome) {
    list.innerHTML = '<div style="padding:14px;color:#9aa0a6">A carregar…</div>';
    carregarTodas().then(function (l) {
      var m = {}, temFilhos = {};
      l.forEach(function (c) { m[c.id] = c; if (c.parent_id) temFilhos[c.parent_id] = 1; });
      var grupos = l.filter(function (c) { return temFilhos[c.id] || !c.parent_id; })
        .map(function (c) { return { id: c.id, p: caminhoDe(m, c) }; })
        .sort(function (a, b) { return a.p.localeCompare(b.p, 'pt'); });
      var outros = grupos.filter(function (g) { return norm(g.p) === 'outros'; })[0];
      /* sugere o grupo do primeiro resultado parecido */
      var sug = '';
      var qn = norm(nome);
      for (var i = 0; i < l.length && !sug; i++) if (l[i].parent_id && bate(norm(l[i].name), qn)) sug = l[i].parent_id;
      if (!sug && outros) sug = outros.id;
      var css = 'width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:1px solid #333;background:#111;color:#fff;font-size:15px;margin:4px 0 10px';
      list.innerHTML = '<div style="padding:12px 14px">' +
        '<div style="font-weight:700;margin-bottom:8px;color:#fff">✍️ Escrever a categoria</div>' +
        '<div style="font-size:13px;color:#9aa0a6">Nome</div><input class="bb-en" maxlength="60" style="' + css + '">' +
        '<div style="font-size:13px;color:#9aa0a6">Dentro de</div><select class="bb-ep" style="' + css + '">' +
        grupos.map(function (g) { return '<option value="' + g.id + '"' + (g.id === sug ? ' selected' : '') + '></option>'; }).join('') + '</select>' +
        '<div class="bb-er" style="color:#f87171;font-size:13px;min-height:16px"></div>' +
        '<div style="display:flex;gap:8px"><button type="button" class="bb-ec" style="flex:1;padding:12px;border-radius:10px;border:1px solid #333;background:#1c1c1e;color:#fff">Cancelar</button>' +
        '<button type="button" class="bb-eo" style="flex:1;padding:12px;border-radius:10px;border:0;background:#f97316;color:#fff;font-weight:700">Criar e escolher</button></div></div>';
      var opts = list.querySelectorAll('.bb-ep option');
      grupos.forEach(function (g, k) { opts[k].textContent = g.p; });
      var en = list.querySelector('.bb-en'), ep = list.querySelector('.bb-ep'), er = list.querySelector('.bb-er');
      en.value = nome; 
      list.querySelector('.bb-ec').onclick = function (ev) { ev.stopPropagation(); render(); };
      list.querySelector('.bb-eo').onclick = function (ev) {
        ev.stopPropagation();
        var n = en.value.trim(), b = this;
        if (n.length < 2) { er.textContent = 'Escreva o nome da categoria.'; return; }
        var t = token(); if (!t) { er.textContent = 'Entre na sua conta primeiro.'; return; }
        b.disabled = true; er.textContent = '';
        fetch(SUPA + '/rest/v1/rpc/bb_categoria_escrita', { method: 'POST', headers: { apikey: CHAVE, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_nome: n, p_pai: ep.value }) })
          .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (x) {
            b.disabled = false;
            if (!x.ok || !x.j) { er.textContent = (x.j && x.j.message) || 'Não foi possível criar a categoria.'; return; }
            var id = x.j.id || x.j, nomeF = x.j.nome || n, pai = ep.options[ep.selectedIndex].textContent;
            todas = null;
            var og = null;
            Array.prototype.forEach.call(sel.querySelectorAll('optgroup'), function (g) { if (g.label === pai) og = g; });
            if (!og) { og = document.createElement('optgroup'); og.label = pai; sel.appendChild(og); }
            var op = Array.prototype.filter.call(sel.options, function (o) { return o.value === id; })[0];
            if (!op) { op = document.createElement('option'); op.value = id; op.textContent = nomeF; og.appendChild(op); }
            sel.value = id;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            status.textContent = 'Escolhida: ' + nomeF;
            status.style.display = '';
            input.value = '';
            render();
            list.style.display = 'none';
          })
          .catch(function () { b.disabled = false; er.textContent = 'Sem ligação. Tente outra vez.'; });
      };
    });
  }

  function build() {
    sel = findSelect();
    if (!sel || sel.options.length < 2) { sel = null; return false; }
    var box = document.createElement('div');
    box.style.cssText = 'margin:6px 0 14px';

    var bar = document.createElement('div');
    bar.style.cssText = 'display:flex;align-items:center;background:#1c1c1e;border:1px solid #333;border-radius:12px;padding:0 12px';
    var icon = document.createElement('span');
    icon.textContent = '🔍';
    input = document.createElement('input');
    input.type = 'search';
    input.placeholder = 'Pesquisar categoria...';
    input.style.cssText = 'flex:1;background:transparent;border:0;outline:0;color:#fff;font-size:16px;padding:14px 10px';
    input.oninput = render;
    bar.appendChild(icon);
    bar.appendChild(input);

    status = document.createElement('div');
    status.style.cssText = 'font-size:13px;color:#9aa0a6;margin:6px 2px';
    var cur = sel.options[sel.selectedIndex];
    status.textContent = sel.value && cur ? 'Escolhida: ' + cur.text : 'Nenhuma categoria escolhida';

    list = document.createElement('div');
    list.style.cssText = 'max-height:320px;overflow-y:auto;background:#1c1c1e;border:1px solid #333;border-radius:12px';

    box.appendChild(bar);
    box.appendChild(status);
    box.appendChild(list);
    sel.style.display = 'none';
    sel.parentNode.insertBefore(box, sel.nextSibling);
    new MutationObserver(render).observe(sel, { childList: true, subtree: true });
    render();
    return true;
  }

  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    if (build() || tries > 40) clearInterval(timer);
  }, 300);
})();
