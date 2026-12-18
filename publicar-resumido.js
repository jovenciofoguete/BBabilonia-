/* publicar-resumido.js — BBabilônia (05/12/2026)
   Painel "Publicar produto" mais curto (pedido do dono, com as fotos aprovadas):
   - seta ← no topo; Preço, Moeda e Mín. peças na mesma linha; textos compridos fora;
   - "Preço por quantidade" fechado num botão; categoria só com a caixa "O que vendes? Ex.: Laptop, Sapatos, Calções"
     (a lista abre ao tocar e fecha depois de escolher);
   - Fotos, Cor com foto e Vídeo juntos em 3 botões; tamanhos "toque para escolher"; stock com "Marcar para todos";
   - Eletrónicos (portáteis, telemóveis, tablets, TV, monitores, câmaras, relógios): VERSÕES na mesma publicação,
     cada uma com os seus detalhes, preço, stock e foto (o servidor cobra o preço da versão escolhida: VERSOES.sql).
   Não muda o que já funciona: só arruma a página e acrescenta as versões. */
(function () {
  if (window.__bbPubRes) return; window.__bbPubRes = 1;
  var d = document;
  function $(i) { return d.getElementById(i); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  if (!$("form") || !$("sv")) return;

  var css = d.createElement("style");
  css.textContent =
    "body>h1{display:none}#catb input[type=search]{font-size:14.5px!important}" +
    "#bbr-top{display:flex;align-items:center;gap:10px;margin:2px 0 6px}#bbr-top button{border:0;background:none;color:inherit;font-size:26px;padding:0 6px 0 0;line-height:1}" +
    "#bbr-top b{font-size:22px}" +
    "#bbr-linha{display:flex;gap:9px;align-items:flex-end}#bbr-linha>div{flex:1;min-width:0}#bbr-linha>div.mo{flex:.85}#bbr-linha>div.mi{flex:.65}" +
    "#bbr-linha label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bbr-linha #moeda-fixa{padding:12px;border-radius:10px;border:1px solid var(--line,#2c2c30);background:var(--card,#1c1c1f)}" +
    ".bbr-esc{display:none!important}" +
    "#bb-pq.bbr-fechado>*:not(h4){display:none!important}#bb-pq h4{cursor:pointer}#bb-pq.bbr-fechado{padding-top:12px!important;padding-bottom:12px!important;border-style:dashed!important}" +
    "#bb-pq h4 .bbr-mais{margin-right:6px}" +
    ".bbr-m3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 10px}.bbr-m3.dois{grid-template-columns:1fr 1fr}" +
    ".bbr-m3 button{padding:12px 4px;font-size:13.5px;line-height:1.3}.bbr-m3 button b{display:block;font-size:22px;font-weight:400}.bbr-m3 small{color:var(--mut,#9a9aa2);font-size:12px}" +
    "#bbr-vers .v{border:1px solid var(--line,#2c2c30);background:var(--card,#1c1c1f);border-radius:12px;padding:10px 12px;margin-bottom:10px}" +
    "#bbr-vers .vh{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}#bbr-vers .vh b{font-size:16px}" +
    "#bbr-vers .vh button{border:0;background:none;color:var(--mut,#9a9aa2);font-size:20px;padding:0 4px}" +
    "#bbr-vers .vg{display:grid;grid-template-columns:1fr 1fr;gap:4px 8px}#bbr-vers .vg2{display:grid;grid-template-columns:1.3fr .7fr .8fr;gap:8px;margin-top:4px}" +
    "#bbr-vers label{margin:6px 0 2px;font-size:12.5px}#bbr-vers input{padding:9px 10px;font-size:15px}" +
    "#bbr-vers .ft{display:flex;align-items:center;justify-content:center;gap:6px;height:42px;border:1px solid var(--line,#2c2c30);border-radius:10px;background:var(--bg,#111);font-size:14px;overflow:hidden;cursor:pointer}" +
    "#bbr-vers .ft img{height:40px;width:40px;object-fit:cover}" +
    ".bbr-div{display:flex;align-items:center;gap:8px;margin:12px 0 8px;color:var(--mut,#9a9aa2);font-size:13px}.bbr-div::after{content:'';flex:1;height:1px;background:var(--line,#2c2c30)}" +
    "#bbr-vers .add{width:100%;border:1.5px dashed #f97316;color:#fdba74;background:none}#bbr-vers .tot{color:var(--mut,#9a9aa2);font-size:13px;margin:6px 0}";
  (d.head || d.documentElement).appendChild(css);

  /* ---------- topo: seta ← Publicar produto ---------- */
  function topo() {
    if ($("bbr-top")) return;
    var t = d.createElement("div"); t.id = "bbr-top";
    t.innerHTML = '<button type="button" aria-label="Voltar">←</button><b>Publicar produto</b>';
    t.querySelector("button").onclick = function () {
      try { if (history.length > 1) { history.back(); return; } } catch (e) {}
      try { top.location.href = "painel-vendedor-v2.html"; } catch (e) { location.href = "painel-vendedor-v2.html"; }
    };
    $("form").insertBefore(t, $("form").firstChild);
  }

  function labelAntes(el) { var p = el && el.previousElementSibling; return p && p.tagName === "LABEL" ? p : null; }

  /* ---------- Preço · Moeda · Mín. peças na mesma linha ---------- */
  function linha() {
    var pr = $("preco"); if (!pr) return;
    if ($("bbr-linha")) {   // modelo novo já no fornecedor-novo.html: só garante o "Mín. peças" no seu lugar
      var pm = $("pedMin"), mi = $("bbr-mi");
      if (pm && mi && pm.parentNode !== mi) { var lb0 = labelAntes(pm), dc = pm.nextElementSibling; if (lb0) { lb0.textContent = "Mín. peças"; mi.appendChild(lb0); } mi.appendChild(pm); if (dc && /cliente só pode comprar/i.test(dc.textContent)) dc.classList.add("bbr-esc"); }
      return;
    }
    var ped = $("pedMin"), mf = $("moeda-fixa"), ms = $("moeda");
    if (!ped) return;                                     // espera o pedido-minimo.js
    var lp = labelAntes(pr), lm = labelAntes(ms), lped = labelAntes(ped);
    var dicaPed = ped.nextElementSibling;
    var row = d.createElement("div"); row.id = "bbr-linha";
    var a = d.createElement("div"); a.className = "pr";
    var b = d.createElement("div"); b.className = "mo";
    var c = d.createElement("div"); c.className = "mi";
    pr.parentNode.insertBefore(row, lp || pr);
    if (lp) a.appendChild(lp); a.appendChild(pr);
    if (lm) { lm.textContent = "Moeda"; b.appendChild(lm); }
    if (ms) b.appendChild(ms); if (mf) b.appendChild(mf);
    if (lped) { lped.textContent = "Mín. peças"; c.appendChild(lped); }
    c.appendChild(ped);
    row.appendChild(a); row.appendChild(b); row.appendChild(c);
    var tx = $("bb-tx-r"); if (tx) row.parentNode.insertBefore(tx, row.nextSibling);
    if (dicaPed && dicaPed.tagName === "DIV" && /cliente só pode comprar/i.test(dicaPed.textContent)) dicaPed.classList.add("bbr-esc");
  }
  function moedaCurta() {
    var m = $("moeda-fixa"); if (!m) return;
    var r = /\(([A-Z]{3})\)\s*$/.exec(m.textContent); if (r && m.textContent !== r[1]) m.textContent = r[1];
  }
  function taxaNoSitio() {
    var tx = $("bb-tx-r"), row = $("bbr-linha");
    if (tx && row && tx.previousElementSibling !== row) row.parentNode.insertBefore(tx, row.nextSibling);
  }

  /* ---------- Preço por quantidade: fechado num botão ---------- */
  function pq() {
    var b = $("bb-pq"); if (!b || b.getAttribute("data-bbr")) return;
    var h = b.querySelector("h4"); if (!h) return;
    b.setAttribute("data-bbr", "1");
    var tem = b.querySelector(".ls") && b.querySelector(".ls").children.length;
    if (!tem) b.classList.add("bbr-fechado");
    var m = d.createElement("span"); m.className = "bbr-mais"; m.textContent = tem ? "−" : "+";
    h.insertBefore(m, h.firstChild);
    h.onclick = function () { var f = b.classList.toggle("bbr-fechado"); m.textContent = f ? "+" : "−"; };
    Array.prototype.forEach.call(b.children, function (x) {
      if (x.tagName === "DIV" && /compra mais paga menos/i.test(x.textContent)) x.classList.add("bbr-esc");
    });
  }

  /* ---------- Categoria: só a caixa; a lista abre ao tocar ---------- */
  var catBox = null;
  function categoria() {
    var cb = $("catb"); if (!cb) return;
    var l = cb.querySelector("label"); if (l && l.textContent !== "Categoria") l.textContent = "Categoria";
    if (catBox) return;
    var inp = cb.querySelector('input[type="search"]'); if (!inp) return;
    var bar = inp.parentNode, box = bar.parentNode, st = bar.nextElementSibling, lista = st && st.nextElementSibling;
    if (!lista) return;
    catBox = box; box.classList.add("bbr-ok");
    inp.placeholder = "O que vendes? Ex.: Laptop, Sapatos, Calções";
    function abrir(on) { lista.style.display = on ? "" : "none"; }
    function estado() { var esc0 = !$("cat").value; st.style.display = esc0 ? "none" : ""; }
    abrir(false); estado();
    inp.addEventListener("focus", function () { abrir(true); });
    inp.addEventListener("input", function () { abrir(true); });
    lista.addEventListener("click", function () {
      setTimeout(function () { if ($("cat").value) { abrir(false); inp.value = ""; inp.blur(); estado(); } }, 0);
    });
    d.addEventListener("click", function (e) { if (!box.contains(e.target)) abrir(false); });
    $("cat").addEventListener("change", estado);
  }

  /* ---------- Fotos · Cor com foto · Vídeo em 3 botões ---------- */
  function h3De(txt) {
    var l = $("form").querySelectorAll("h3");
    for (var i = 0; i < l.length; i++) if (l[i].textContent.trim().indexOf(txt) === 0) return l[i];
    return null;
  }
  function midia() {
    if ($("bbr-m3") || !$("fg") || !$("af") || !$("ac") || !$("av")) return;
    var m3 = d.createElement("div"); m3.id = "bbr-m3"; m3.className = "bbr-m3";
    m3.innerHTML = '<button type="button" data-k="af"><b>📷</b>Fotos</button>' +
      '<button type="button" data-k="ac" id="bbr-bcor"><b>🎨</b>Cor com foto</button>' +
      '<button type="button" data-k="av"><b>🎬</b>Vídeo<br><small>opcional</small></button>';
    m3.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) $(b.getAttribute("data-k")).click(); });
    var hf = h3De("Fotos do produto");
    var t = d.createElement("label"); t.id = "bbr-mt"; t.textContent = "Fotos, cores e vídeo";
    $("fg").parentNode.insertBefore(t, hf || $("fg"));
    $("fg").parentNode.insertBefore(m3, hf || $("fg"));
    [hf, h3De("Cores (uma foto"), h3De("Vídeo"), $("cor-auto-nota"), $("af"), $("ac"), $("av")].forEach(function (x) { if (x) x.classList.add("bbr-esc"); });
    var vn = $("vn"); if (vn) m3.parentNode.insertBefore(vn, m3.nextSibling);
    var cg = $("cg"); if (cg) $("fg").parentNode.insertBefore(cg, $("fg").nextSibling);
    var h = h3De("Tamanhos e stock"); if (h) h.classList.add("bbr-esc");
  }
  /* (06/12/2026) pequena divisão entre as fotos do produto e as fotos de cada cor */
  function divisoes() {
    [["fg", "bbr-dfg", "📷 Fotos do produto"], ["cg", "bbr-dcg", "🎨 Fotos por cor"]].forEach(function (a) {
      var g = $(a[0]); if (!g) return;
      var dv = $(a[1]);
      if (!dv) { dv = d.createElement("div"); dv.id = a[1]; dv.className = "bbr-div"; dv.textContent = a[2]; g.parentNode.insertBefore(dv, g); }
      else if (dv.nextElementSibling !== g) g.parentNode.insertBefore(dv, g);
      var mostra = g.children.length > 0 && !g.classList.contains("bbr-esc");
      dv.style.display = mostra ? "" : "none";
    });
  }
  function notaCor() { var n = $("cor-auto-nota"); if (n && !n.classList.contains("bbr-esc")) n.classList.add("bbr-esc"); }

  /* ---------- tamanhos e stock: textos curtos e "Marcar para todos" ---------- */
  function stock() {
    var ts = $("ts"); if (!ts) return;
    Array.prototype.forEach.call(ts.querySelectorAll(".tl-pas"), function (p) {
      var t = p.textContent;
      if (/^1\./.test(t)) p.textContent = "Tamanhos (toque para escolher)";
      else if (/^2\./.test(t)) p.textContent = "Quantidade em stock";
    });
    Array.prototype.forEach.call(ts.querySelectorAll('button[data-acao="aplicar"]'), function (b) {
      if (b.textContent !== "✓ Marcar para todos") b.textContent = "✓ Marcar para todos";
    });
    var q = $("tl-qt"); if (q && q.placeholder !== "Quantidade para todos") q.placeholder = "Quantidade para todos";
    Array.prototype.forEach.call(ts.querySelectorAll(".tl-nota"), function (n) {
      if (/não aparece ao cliente/i.test(n.textContent)) n.classList.add("bbr-esc");
    });
  }

  /* ================= VERSÕES (eletrónicos) ================= */
  var V = [], modo = "";
  function caminho() {
    var c = $("cat"); if (!c || !c.value) return "";
    var o = c.options[c.selectedIndex]; if (!o) return "";
    var g = o.parentNode && o.parentNode.tagName === "OPTGROUP" ? o.parentNode.label : "";
    return (g ? g + " › " : "") + o.textContent;
  }
  function camposDe(p) {
    var s = p.toLowerCase();
    if (/acess[oó]rio|capas|pel[ií]cula|pe[cç]as para|suporte|cabos|power bank|carregador|componentes/.test(s)) return null;
    if (/port[aá]te|laptop|macbook|notebook|computadores/.test(s)) return ["Processador", "RAM", "Armazenamento", "Ecrã"];
    if (/telem[oó]ve|smartphone|tablet/.test(s)) return ["Memória", "RAM", "Cor"];
    if (/televisor|monitor/.test(s)) return ["Tamanho do ecrã", "Resolução"];
    if (/c[aâ]mer|c[aâ]mar/.test(s)) return ["Modelo", "Lente"];
    if (/rel[oó]gio|smartwatch/.test(s)) return ["Modelo", "Tamanho"];
    return null;
  }
  function exemplo(c) {
    return { "Processador": "Intel Core i5", "RAM": "8 GB", "Memória": "128GB", "Armazenamento": "256 GB SSD", "Ecrã": "15,6\"", "Cor": "Preto",
      "Tamanho do ecrã": "43\"", "Resolução": "4K", "Modelo": "", "Lente": "18-55 mm", "Tamanho": "44 mm" }[c] || "";
  }
  /* campo igual nos "Detalhes do produto" da categoria (ex.: Processador, RAM): fica escondido e leva os valores das versões */
  function regCampo(c) {
    var l = d.querySelectorAll("#reg-campos [data-n]");
    for (var i = 0; i < l.length; i++) {
      var n = l[i].getAttribute("data-n");
      if (n === c || n.indexOf(c + " ") === 0 || n.indexOf(c + "(") === 0) return l[i];
    }
    return null;
  }
  function regEsconder() {
    var cs = modo ? modo.split("|") : [];
    Array.prototype.forEach.call(d.querySelectorAll("#reg-campos [data-n]"), function (el) {
      var n = el.getAttribute("data-n"), on = cs.some(function (c) { return n === c || n.indexOf(c + " ") === 0 || n.indexOf(c + "(") === 0; });
      el.classList.toggle("bbr-esc", on);
      var lb = el.previousElementSibling; if (lb && lb.tagName === "LABEL") lb.classList.toggle("bbr-esc", on);
    });
    Array.prototype.forEach.call(d.querySelectorAll("#reg-campos label"), function (lb) {
      var nx = lb.nextElementSibling; if (!nx || !nx.classList.contains("chips")) return;
      var t = lb.textContent.trim(), on = cs.some(function (c) { return t === c || t.indexOf(c + " ") === 0 || t.indexOf(c + "*") === 0; });
      lb.classList.toggle("bbr-esc", on); nx.classList.toggle("bbr-esc", on);
    });
  }
  /* opções que o cliente escolhe (botões) com o mesmo nome, ex.: RAM e Memória dos telemóveis */
  function chipsDe(c) {
    var l = d.querySelectorAll("#reg-campos label");
    for (var i = 0; i < l.length; i++) {
      var t = l[i].textContent.trim(), nx = l[i].nextElementSibling;
      if (nx && nx.classList.contains("chips") && (t === c || t.indexOf(c + " ") === 0 || t.indexOf(c + "*") === 0)) return { l: l[i], box: nx };
    }
    return null;
  }
  function sugestoes(c) {
    var ch = chipsDe(c);
    if (ch) return Array.prototype.map.call(ch.box.querySelectorAll(".chip"), function (b) { return b.textContent.trim(); });
    var el = regCampo(c); if (!el || el.tagName !== "SELECT") return [];
    return Array.prototype.map.call(el.options, function (o) { return o.value; }).filter(Boolean);
  }
  function nomeV(v) { return modo.split("|").map(function (c) { return (v.f[c] || "").trim(); }).filter(Boolean).join(" · "); }
  function novaV() { return { f: {}, preco: "", stock: "", file: null, prev: "" }; }

  function desenharV() {
    var box = $("bbr-vers"); if (!box) return;
    var cs = modo.split("|");
    var tot = 0;
    box.innerHTML = '<label>Versões <small style="color:var(--mut,#9a9aa2)">(cada uma com os seus detalhes)</small></label>' +
      V.map(function (v, i) {
        tot += parseInt(v.stock, 10) || 0;
        return '<div class="v" data-v="' + i + '"><div class="vh"><b>Versão ' + (i + 1) + '</b>' + (V.length > 1 ? '<button type="button" data-x="' + i + '" aria-label="Tirar">✕</button>' : "") + "</div>" +
          '<div class="vg">' + cs.map(function (c) {
            var sg = sugestoes(c), id = "bbr-dl-" + i + "-" + cs.indexOf(c);
            if (chipsDe(c)) return '<div><label>' + esc(c) + '</label><select data-c="' + esc(c) + '"><option value="">— Escolha —</option>' +
              sg.map(function (x) { return '<option' + (x === v.f[c] ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + "</select></div>";
            return '<div><label>' + esc(c) + '</label><input data-c="' + esc(c) + '" value="' + esc(v.f[c] || "") + '" placeholder="' + esc(exemplo(c)) + '"' + (sg.length ? ' list="' + id + '"' : "") + '>' +
              (sg.length ? '<datalist id="' + id + '">' + sg.map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist>" : "") + "</div>";
          }).join("") + "</div>" +
          '<div class="vg2"><div><label>Preço</label><input data-k="preco" type="number" min="0" step="any" inputmode="decimal" value="' + esc(v.preco) + '"></div>' +
          '<div><label>Stock</label><input data-k="stock" type="number" min="0" inputmode="numeric" value="' + esc(v.stock) + '"></div>' +
          '<div><label>Foto</label><div class="ft" data-f="' + i + '">' + (v.prev ? '<img src="' + esc(v.prev) + '" alt="">' : "📷 +") + "</div></div></div></div>";
      }).join("") +
      '<button type="button" class="add">+ Acrescentar versão</button>' +
      '<div class="tot">O cliente escolhe a versão e vê o preço e os detalhes dela. Total: <b>' + tot + "</b> peças</div>";
  }
  function totalV() { var t = 0; V.forEach(function (v) { t += parseInt(v.stock, 10) || 0; }); var b = $("bbr-vers") && $("bbr-vers").querySelector(".tot b"); if (b) b.textContent = t; }

  var fileV = d.createElement("input"); fileV.type = "file"; fileV.accept = "image/*"; fileV.hidden = true; fileV.id = "bbr-fv";
  d.body.appendChild(fileV);
  var alvoF = -1;
  var aVerificar = 0;
  fileV.onchange = function () {
    var f = fileV.files && fileV.files[0]; fileV.value = "";
    var v = V[alvoF]; if (!f || !v) return;
    /* a mesma verificação das outras fotos (QR, links, contactos) logo ao escolher */
    /* (06/12/2026) a foto da versão é carregada logo: a verificação e o desfoque são feitos depois no painel de produtos */
    var FI = null;
    if (!FI || typeof FI.verificar !== "function") { v.file = f; v.prev = URL.createObjectURL(f); desenharV(); return; }
    aVerificar++; v.prev = ""; v.file = null; desenharV();
    var slot = $("bbr-vers") && $("bbr-vers").querySelector('[data-f="' + V.indexOf(v) + '"]'); if (slot) slot.textContent = "🔍…";
    /* (06/12/2026) primeiro desfoca só a parte com contacto, QR, link ou nome da loja; depois verifica */
    var nDesf = 0;
    Promise.resolve(window.BBDesfocar ? window.BBDesfocar.ficheiro(f) : null).catch(function () { return null; }).then(function (d) {
      if (d && d.mudou) { f = d.file; nDesf = d.partes; }
      return FI.verificar(f);
    }).catch(function () { return { ok: false, motivo: "Não foi possível verificar a imagem." }; }).then(function (r) {
      aVerificar--;
      if (r && r.ok) { v.file = f; v.prev = URL.createObjectURL(f); msg(nDesf ? "Na foto da versão desfocámos a parte com contacto, código QR, link ou nome da loja." : ""); }
      else msg('Foto "' + f.name + '" não foi aceite: ' + ((r && r.motivo) || "não foi possível verificar."));
      if (V.indexOf(v) > -1) desenharV();
    });
  };

  function caixaV() {
    var box = $("bbr-vers");
    if (box) return box;
    box = d.createElement("div"); box.id = "bbr-vers";
    var ts = $("ts"); ts.parentNode.insertBefore(box, ts);
    box.addEventListener("input", function (e) {
      var el = e.target, vb = el.closest(".v"); if (!vb) return;
      var v = V[Number(vb.getAttribute("data-v"))]; if (!v) return;
      if (el.hasAttribute("data-c")) v.f[el.getAttribute("data-c")] = el.value;
      else if (el.getAttribute("data-k")) { v[el.getAttribute("data-k")] = el.value; totalV(); }
    });
    box.addEventListener("click", function (e) {
      var x = e.target.closest("[data-x]"), f = e.target.closest("[data-f]"), a = e.target.closest(".add");
      if (x) { V.splice(Number(x.getAttribute("data-x")), 1); desenharV(); }
      else if (f) { alvoF = Number(f.getAttribute("data-f")); fileV.click(); }
      else if (a) { V.push(novaV()); desenharV(); }
    });
    return box;
  }
  function esconderNormal(on) {
    [$("ts"), $("cg"), $("bbr-bcor"), $("ac"), $("bb-pq")].forEach(function (x) { if (x) x.classList.toggle("bbr-esc", on); });
    var pr = $("preco"); if (pr && pr.parentNode && pr.parentNode.classList.contains("pr")) pr.parentNode.classList.toggle("bbr-esc", on);
    var m3 = $("bbr-m3"); if (m3) m3.classList.toggle("dois", on);
    var mt = $("bbr-mt"); if (mt) mt.textContent = on ? "Fotos e vídeo" : "Fotos, cores e vídeo";
  }
  function verModo() {
    var cs = camposDe(caminho()), m = cs ? cs.join("|") : "";
    if (m === modo) return;
    modo = m;
    if (modo) {
      if (!V.length) V.push(novaV());
      caixaV(); desenharV(); esconderNormal(true);
    } else {
      var b = $("bbr-vers"); if (b) b.remove();
      esconderNormal(false);
    }
    regEsconder();
  }

  function variantesV() {
    return V.map(function (v) { return { cor: nomeV(v), tamanho: "", stock: parseInt(v.stock, 10) || 0 }; }).filter(function (x) { return x.cor && x.stock > 0; });
  }
  function msg(t) { var m = $("m"); if (m) m.textContent = t; }

  /* antes de publicar (corre antes dos outros): confere as versões e prepara preço, fotos e stock */
  $("sv").addEventListener("click", function (e) {
    if (!modo) return;
    var cs = modo.split("|"), nomes = {}, erro = "", mn = null;
    V.forEach(function (v, i) {
      if (erro) return;
      var n = nomeV(v);
      if (!n) erro = "Versão " + (i + 1) + ": escreva os detalhes (" + cs.join(", ") + ").";
      else if (nomes[n.toLowerCase()]) erro = "Há duas versões iguais: " + n + ".";
      else if (!(Number(v.preco) > 0)) erro = "Versão " + (i + 1) + ": escreva o preço.";
      else if (!(parseInt(v.stock, 10) > 0)) erro = "Versão " + (i + 1) + ": escreva o stock.";
      nomes[n.toLowerCase()] = 1;
      if (!erro) mn = mn == null ? Number(v.preco) : Math.min(mn, Number(v.preco));
    });
    if (!erro && !V.length) erro = "Acrescente pelo menos uma versão.";
    if (!erro && aVerificar > 0) erro = "Aguarde: a verificar a foto da versão…";
    if (erro) { e.stopImmediatePropagation(); e.preventDefault(); msg(erro); $("bbr-vers").scrollIntoView({ block: "center" }); return; }
    $("preco").value = String(mn);
    cs.forEach(function (c) {
      var el = regCampo(c); if (!el) return;
      var vals = [];
      V.forEach(function (v) { var x = (v.f[c] || "").trim(); if (x && vals.indexOf(x) < 0) vals.push(x); });
      var val = vals.join(" / ");
      if (el.tagName === "SELECT" && val && !Array.prototype.some.call(el.options, function (o) { return o.value === val; })) {
        var op = d.createElement("option"); op.textContent = val; el.appendChild(op);
      }
      el.value = val;
    });
    cs.forEach(function (c) {
      var ch = chipsDe(c); if (!ch) return;
      var quer = []; V.forEach(function (v) { var x = (v.f[c] || "").trim(); if (x) quer.push(x); });
      Array.prototype.forEach.call(ch.box.querySelectorAll(".chip"), function (b) {
        if ((quer.indexOf(b.textContent.trim()) > -1) !== b.classList.contains("on")) b.click();
      });
    });
    try {
      /* as fotos das versões vão como "cores" (o nome da cor = o nome da versão), para o cliente ver a foto de cada uma */
      for (var i = cores.length - 1; i >= 0; i--) if (cores[i].bbrV) cores.splice(i, 1);
      V.forEach(function (v) { if (v.file) cores.push({ file: v.file, prev: v.prev, nome: nomeV(v), ok: true, bbrV: 1 }); });
    } catch (x) {}
    var TS = window.TamanhosStock;
    if (TS && !TS.__bbr) {
      var o = TS.obter, dc = TS.definirCores;
      TS.obter = function () { return modo ? variantesV() : o.apply(TS, arguments); };
      TS.definirCores = function (c) { if (modo) return; return dc.apply(TS, arguments); };
      TS.__bbr = 1;
    }
  }, true);

  /* o produto guarda as versões (detalhes, preço do fornecedor e stock); o servidor soma a taxa a cada uma */
  try {
    if (typeof sb !== "undefined" && !sb.__bbrV) {
      var of = sb.from.bind(sb);
      sb.from = function (t) {
        var q = of(t);
        if (t === "products" && q && q.insert && modo) {
          var oi = q.insert.bind(q);
          q.insert = function (row, op) {
            try {
              var r = Array.isArray(row) ? row[0] : row;
              var cs = modo.split("|");
              r.versoes = V.map(function (v) {
                var n = nomeV(v), specs = {};
                cs.forEach(function (c) { if ((v.f[c] || "").trim()) specs[c] = v.f[c].trim(); });
                var cor = (r.colors || []).filter(function (c) { return c && c.nome === n; })[0];
                return { nome: n, specs: specs, preco_base: Number(v.preco), stock: parseInt(v.stock, 10) || 0, foto: cor ? cor.foto : null };
              });
              r.variants = variantesV();
              r.sizes = [];
              delete r.precos_qtd;
              /* RAM, Memória… já estão em cada versão: não ficam também como escolha separada do cliente */
              var guard = null;
              Object.defineProperty(r, "opcoes", { configurable: true, enumerable: true,
                get: function () { return guard; },
                set: function (o) {
                  if (o && typeof o === "object") { o = Object.assign({}, o); Object.keys(o).forEach(function (k) { if (cs.some(function (c) { return k === c || k.indexOf(c + " ") === 0; })) delete o[k]; }); if (!Object.keys(o).length) o = undefined; }
                  guard = o;
                } });
            } catch (x) {}
            return oi(row, op);
          };
        }
        return q;
      };
      sb.__bbrV = 1;
    }
  } catch (e) {}

  /* ---------- Detalhes: em cada lista (ex.: Marca) dá para escrever a que não está lá ---------- */
  function escreverOutra() {
    Array.prototype.forEach.call(d.querySelectorAll("#reg-campos select[data-n]"), function (sl) {
      if (sl.getAttribute("data-bbr-o")) return;
      sl.setAttribute("data-bbr-o", "1");
      var tr = Array.prototype.filter.call(sl.options, function (o) { return /^outr[ao]s?$/i.test(o.textContent.trim()); })[0];
      if (!tr) { tr = d.createElement("option"); sl.appendChild(tr); }
      tr.value = "__outra"; tr.textContent = "✍️ Outra (escrever)"; tr.setAttribute("data-bbr-tr", "1");
      var inp = d.createElement("input"); inp.className = "bbr-outro bbr-esc"; inp.maxLength = 60;
      inp.placeholder = "Escreva: " + sl.getAttribute("data-n").replace(/\*/g, "").replace(/\s*\(.*$/, "").trim().toLowerCase();
      inp.style.marginTop = "6px";
      sl.parentNode.insertBefore(inp, sl.nextSibling);
      function opcEscrita() { return sl.querySelector("option[data-bbr-esc]"); }
      sl.addEventListener("change", function () {
        var o = sl.options[sl.selectedIndex];
        var escrever = o && (o.hasAttribute("data-bbr-tr") || o.hasAttribute("data-bbr-esc"));
        inp.classList.toggle("bbr-esc", !escrever);
        if (o && o.hasAttribute("data-bbr-tr")) { inp.value = ""; var e0 = opcEscrita(); if (e0) e0.remove(); sl.value = tr.value; inp.focus(); }
      });
      inp.addEventListener("input", function () {
        var v = inp.value.trim(), o = opcEscrita();
        if (!v) { if (o) o.remove(); sl.value = tr.value; return; }
        if (!o) { o = d.createElement("option"); o.setAttribute("data-bbr-esc", "1"); sl.insertBefore(o, tr); }
        o.value = v; o.textContent = v; sl.value = v;
      });
    });
    /* "Outra (escrever)" escolhido sem escrever nada: conta como vazio */
  }
  $("sv").addEventListener("click", function () {
    Array.prototype.forEach.call(d.querySelectorAll("#reg-campos select[data-n]"), function (sl) { if (sl.value === "__outra") sl.value = ""; });
  }, true);

  /* ---------- arrumar (os outros ficheiros acrescentam partes aos poucos) ---------- */
  function arrumar() {
    try { topo(); linha(); moedaCurta(); taxaNoSitio(); pq(); categoria(); midia(); notaCor(); stock(); verModo(); regEsconder(); escreverOutra(); } catch (e) {}
  }
  arrumar();
  /* (18/12/2026) enquanto se escreve num campo de texto, o trabalho de fundo espera (as letras não atrasam); volta 1,5 s depois de parar */
  var __bbTecla = 0;
  function __bbEhTexto(t) { return t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && !/^(checkbox|radio|file|button|submit|color|range)$/i.test(t.type || "")) || t.isContentEditable); }
  ["keydown", "input", "compositionupdate"].forEach(function (n) { document.addEventListener(n, function (e) { if (__bbEhTexto(e.target)) __bbTecla = Date.now(); }, true); });
  function escrevendo() { return Date.now() - __bbTecla < 1500; }
  var n = 0, t = setInterval(function () { if (escrevendo()) return; arrumar(); if (++n > 120) clearInterval(t); }, 250);
  var ts0 = $("ts"); if (ts0) new MutationObserver(function () { stock(); }).observe(ts0, { childList: true, subtree: true });
  if ($("cat")) $("cat").addEventListener("change", function () { setTimeout(verModo, 0); });
  setInterval(function () { if (escrevendo()) return; try { verModo(); regEsconder(); escreverOutra(); pq(); notaCor(); divisoes(); } catch (e) {} }, 400);
})();
