/* lives-gravadas.js — BBabilônia (12/12/2026): na página da loja (loja.html?f=DONO), a secção "🎬 Lives gravadas".
   As lives ficam gravadas em partes de 2 minutos; o leitor passa de uma parte para a seguinte sozinho.
   As lives cortadas por partilharem contactos não aparecem. Carregado pelo loja-extras.js. */
(function () {
  if (window.__bbLivesGrav) return; window.__bbLivesGrav = 1;
  var dono = new URLSearchParams(location.search).get('f'); if (!dono) return;
  var SUPA = 'https://dsfoqoeawvjafypycldz.supabase.co', KEY = 'sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0';
  var lista = [];
  function dd(n) { return (n < 10 ? '0' : '') + n; }
  function quando(t) { var d = new Date(t); return dd(d.getDate()) + '/' + dd(d.getMonth() + 1) + '/' + d.getFullYear() + ' · ' + dd(d.getHours()) + ':' + dd(d.getMinutes()); }
  function duracao(l) { var m = Math.max(1, Math.round((Date.parse(l.fim) - Date.parse(l.inicio)) / 60000)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + dd(m % 60) + ' min'; }
  function css() {
    if (document.getElementById('bblg-css')) return;
    var s = document.createElement('style'); s.id = 'bblg-css';
    s.textContent = '#bblg{margin:16px 12px;font-family:inherit}#bblg h3{font-size:17px;margin:0 0 10px}' +
      '.bblg-i{display:flex;align-items:center;gap:10px;width:100%;border:1px solid #e3e3e3;background:#fff;border-radius:12px;padding:10px;margin-bottom:8px;text-align:left;font-size:14px;color:#222;cursor:pointer}' +
      '.bblg-i b{display:block;font-size:14px}.bblg-i span{color:#666;font-size:12px}.bblg-p{width:42px;height:42px;border-radius:50%;background:#e24b4a;color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}' +
      '#bblg-v{position:fixed;top:0;right:0;bottom:0;left:0;background:#000;z-index:9999;display:flex;flex-direction:column}' +
      '#bblg-v video{flex:1;width:100%;min-height:0;background:#000}#bblg-v .bar{display:flex;align-items:center;justify-content:space-between;color:#fff;padding:12px 14px;font-size:14px}' +
      '#bblg-v button{background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:10px;padding:9px 14px;font-size:14px;font-weight:700}';
    document.head.appendChild(s);
  }
  function url(l, n) { return SUPA + '/storage/v1/object/public/lives/' + encodeURIComponent(dono) + '/' + l.id + '/' + n + '.webm'; }
  function fechar() { var v = document.getElementById('bblg-v'); if (v) { var vd = v.querySelector('video'); try { vd.pause(); } catch (e) {} v.remove(); } }
  function ver(l) {
    css(); fechar();
    var n = 1, falhas = 0, d = document.createElement('div'); d.id = 'bblg-v';
    d.innerHTML = '<div class="bar"><span id="bblg-t"></span><button id="bblg-x">✕ Fechar</button></div><video controls autoplay playsinline></video>';
    document.body.appendChild(d);
    var v = d.querySelector('video');
    function tocar() { document.getElementById('bblg-t').textContent = '🎬 ' + quando(l.inicio) + (l.partes > 1 ? ' · parte ' + n + ' de ' + l.partes : ''); v.src = url(l, n); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    v.onended = function () { if (n < l.partes) { n++; tocar(); } };
    v.onerror = function () { if (n < l.partes && ++falhas < 5) { n++; tocar(); } else document.getElementById('bblg-t').textContent = '⚠️ Esta parte da gravação não está disponível.'; };
    document.getElementById('bblg-x').onclick = function () { if (history.state && history.state.bblg) history.back(); else fechar(); };
    try { history.pushState({ bblg: 1 }, ''); } catch (e) {}
    tocar();
  }
  window.addEventListener('popstate', function () { fechar(); });
  function montar() {
    if (!lista.length || document.getElementById('bblg')) return !!document.getElementById('bblg');
    var ancora = document.getElementById('bbl-bx'); if (!ancora) return false;
    css();
    var s = document.createElement('section'); s.id = 'bblg';
    s.innerHTML = '<h3>🎬 Lives gravadas</h3>' + lista.map(function (l, i) {
      return '<button class="bblg-i" data-i="' + i + '"><span class="bblg-p">▶</span><span style="flex:1"><b>Live de ' + quando(l.inicio) + '</b><span>' + duracao(l) + '</span></span></button>';
    }).join('');
    ancora.parentNode.insertBefore(s, ancora.nextSibling);
    [].forEach.call(s.querySelectorAll('.bblg-i'), function (b) { b.onclick = function () { ver(lista[+b.getAttribute('data-i')]); }; });
    return true;
  }
  fetch(SUPA + '/rest/v1/rpc/lives_gravadas', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_dono: dono }) })
    .then(function (r) { return r.ok ? r.json() : []; }).then(function (j) {
      lista = Array.isArray(j) ? j : []; if (!lista.length) return;
      var t = 0; (function esperar() { if (!montar() && ++t < 80) setTimeout(esperar, 150); })();
      new MutationObserver(function () { if (!document.getElementById('bblg')) montar(); }).observe(document.body, { childList: true, subtree: true });
    }, function () {});
})();
