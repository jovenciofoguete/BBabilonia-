/* conversa-menu.js — BBabilônia (06/12/2026)
   Tocar e segurar numa conversa (como no Alibaba): Fixar no topo, Arquivar, Bloquear, Apagar chat.
   Usado na lista do chat e no painel do fornecedor. Cada pessoa só muda o seu lado. */
(function () {
  if (window.BBConvMenu) return;
  var d = document;
  var css = d.createElement('style');
  css.textContent =
    '#bb-cm{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;background:#0008;display:flex;align-items:center;justify-content:center;padding:24px;font-family:Arial,sans-serif}' +
    '#bb-cm .cx{background:#fff;width:100%;max-width:420px;border-radius:4px;padding:18px 0 14px;box-shadow:0 8px 30px #0004}' +
    '#bb-cm .tt{padding:4px 28px 14px;font-size:16px;color:#777;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#bb-cm button{display:flex;align-items:center;gap:22px;width:100%;border:0;background:#fff;padding:16px 28px;font-size:19px;color:#111;text-align:left}' +
    '#bb-cm button:active{background:#f3f3f3}#bb-cm svg{flex:none;width:26px;height:26px}' +
    '#bb-toast{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:99999;background:#222;color:#fff;border-radius:14px;padding:14px 22px;font:16px Arial,sans-serif;max-width:86%;text-align:center;box-shadow:0 6px 20px #0005}' +
    '.bb-segura{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}';
  (d.head || d.documentElement).appendChild(css);

  var I = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  var ICON = {
    pin: I('<path d="M14 3l7 7-3 1-4 4 1 5-2 1-4-5-5 5"/><path d="M9 9l6 6"/>'),
    arq: I('<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/><path d="M10 13h4"/>'),
    blq: I('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'),
    lix: I('<path d="M4 6h16"/><path d="M9 6V4h6v2"/><path d="M6 6l1 14h10l1-14"/><path d="M10 10v7M14 10v7"/>')
  };

  function toast(t) {
    var o = d.getElementById('bb-toast'); if (o) o.remove();
    o = d.createElement('div'); o.id = 'bb-toast'; o.textContent = t; d.body.appendChild(o);
    setTimeout(function () { o.remove(); }, 2500);
  }

  /* botão voltar do telemóvel: fecha o menu (não sai da página) */
  function fechar() {
    var f = d.getElementById('bb-cm'); if (!f) return;
    f.remove();
    try { if (history.state && history.state.bbcm) history.back(); } catch (x) {}
  }
  window.addEventListener('popstate', function () { var f = d.getElementById('bb-cm'); if (f) f.remove(); });

  function abrir(titulo, e, feito) {
    e = e || {};
    var f = d.getElementById('bb-cm'); if (f) f.remove();
    try { if (!(history.state && history.state.bbcm)) history.pushState({ bbcm: 1 }, '', location.href); } catch (x) {}
    f = d.createElement('div'); f.id = 'bb-cm';
    var op = [
      [e.fixada ? 'desafixar' : 'fixar', 'pin', e.fixada ? 'Desafixar' : 'Fixar no topo'],
      [e.arquivada ? 'desarquivar' : 'arquivar', 'arq', e.arquivada ? 'Desarquivar' : 'Arquivar'],
      [e.bloqueada ? 'desbloquear' : 'bloquear', 'blq', e.bloqueada ? 'Desbloquear' : 'Bloquear'],
      ['apagar', 'lix', 'Excluir']
    ];
    var cx = d.createElement('div'); cx.className = 'cx';
    var tt = d.createElement('div'); tt.className = 'tt'; tt.textContent = 'Chat de ' + (titulo || 'Conversa'); cx.appendChild(tt);
    op.forEach(function (o) {
      var b = d.createElement('button'); b.type = 'button';
      b.innerHTML = ICON[o[1]] + '<span></span>'; b.lastChild.textContent = o[2];
      b.onclick = function () {
        if (o[0] === 'apagar' && !confirm('Excluir este chat?\nAs mensagens desaparecem só do seu lado. Se a outra pessoa escrever de novo, a conversa volta a aparecer.')) return;
        if (o[0] === 'bloquear' && !confirm('Bloquear esta pessoa?\nNinguém poderá enviar mensagens nesta conversa até desbloquear.')) return;
        fechar(); feito(o[0]);
      };
      cx.appendChild(b);
    });
    f.appendChild(cx);
    f.addEventListener('click', function (ev) { if (ev.target === f) fechar(); });
    d.body.appendChild(f);
  }

  /* tocar e segurar (meio segundo) numa linha que corresponde ao seletor */
  function segurar(seletor, quando) {
    var t = null, alvo = null, x0 = 0, y0 = 0, usado = 0;
    function para() { if (t) clearTimeout(t); t = null; }
    d.addEventListener('touchstart', function (ev) {
      var r = ev.target.closest && ev.target.closest(seletor); if (!r) return;
      alvo = r; x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; para();
      t = setTimeout(function () { t = null; usado = Date.now(); quando(alvo); }, 550);
    }, { passive: true });
    d.addEventListener('touchmove', function (ev) { if (t && (Math.abs(ev.touches[0].clientX - x0) > 10 || Math.abs(ev.touches[0].clientY - y0) > 10)) para(); }, { passive: true });
    d.addEventListener('touchend', para, { passive: true });
    d.addEventListener('touchcancel', para, { passive: true });
    d.addEventListener('contextmenu', function (ev) {
      var r = ev.target.closest && ev.target.closest(seletor); if (!r) return;
      ev.preventDefault();
      if (Date.now() - usado > 800) { usado = Date.now(); quando(r); }
    });
    /* o toque que abriu o menu não abre a conversa */
    window.addEventListener('click', function (ev) {
      if (Date.now() - usado < 800 && ev.target.closest && ev.target.closest(seletor)) { ev.preventDefault(); ev.stopImmediatePropagation(); }
    }, true);
  }

  window.BBConvMenu = { abrir: abrir, segurar: segurar, toast: toast };
})();
