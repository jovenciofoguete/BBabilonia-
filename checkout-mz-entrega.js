/* checkout-mz-entrega.js — BBabilônia (06/12/2026)
   Cliente de Moçambique a comprar a fornecedor de Moçambique (página com html.bb-solo, decidido pelo checkout-mpesa.js):
   em vez dos endereços de entrega (interno / internacional) aparece só: Bairro, Província, Cidade e Número de celular.
   A BBabilônia trata da busca e da entrega; o fornecedor não vê estes dados (fornecedor-envios.html já os esconde nos pedidos de Moçambique).
   Fornecedor de fora de Moçambique: fica tudo como antes (os endereços gerais). */
(function () {
  if (window.__bbMzEnt) return; window.__bbMzEnt = 1;
  var d = document, H = d.documentElement, $ = function (i) { return d.getElementById(i); };
  if (!$("continuar") || !$("dados")) return;
  var CH = "bb_mz_entrega";
  var PROV = ["Maputo Cidade", "Maputo Província", "Gaza", "Inhambane", "Sofala", "Manica", "Tete", "Zambézia", "Nampula", "Niassa", "Cabo Delgado"];

  var css = d.createElement("style");
  css.textContent =
    "html.bb-mze-on #dados>label:nth-of-type(-n+5),html.bb-mze-on #nome,html.bb-mze-on #tel,html.bb-mze-on #email,html.bb-mze-on #pais,html.bb-mze-on #morada{display:none!important}" +
    "html.bb-mze-on .bb-mze-esc{display:none!important}" +
    "#bb-mze{display:none;background:#161b27;border-radius:10px;padding:14px;margin:12px 0;color:#e9ecf2}html.bb-mze-on #bb-mze{display:block}" +
    "#bb-mze b.t{display:block;font-size:16px;margin-bottom:4px}#bb-mze small{display:block;color:#9aa3b8;font-size:13px;margin-bottom:6px}" +
    "#bb-mze label{display:block;margin:10px 0 4px;font-size:14px;color:#c9cfdd}" +
    "#bb-mze input,#bb-mze select{width:100%;box-sizing:border-box;padding:12px;border-radius:8px;border:1px solid #2b3350;background:#0f1320;color:#fff;font-size:16px}" +
    "#bb-mze .er{color:#ff7a7a;margin-top:8px;font-size:14px;min-height:0}";
  d.head.appendChild(css);

  var box = d.createElement("div"); box.id = "bb-mze";
  box.innerHTML = "<b class='t'>📍 Entrega em Moçambique</b><small>A BBabilônia trata da busca e da entrega. O fornecedor não vê estes dados.</small>" +
    "<label>Bairro</label><input id='bb-mze-b' autocomplete='address-level3' maxlength='60' placeholder='Ex.: Chissui'>" +
    "<label>Província</label><select id='bb-mze-p'><option value=''>Escolha a província</option>" + PROV.map(function (p) { return "<option>" + p + "</option>"; }).join("") + "</select>" +
    "<label>Cidade</label><input id='bb-mze-c' autocomplete='address-level2' maxlength='60' placeholder='Ex.: Chimoio'>" +
    "<label>Número de celular</label><input id='bb-mze-t' type='tel' inputmode='tel' maxlength='18' placeholder='84 123 4567'>" +
    "<div class='er' id='bb-mze-e'></div>";
  var dados = $("dados"); dados.parentNode.insertBefore(box, dados);

  /* valores guardados neste aparelho */
  try { var g = JSON.parse(localStorage.getItem(CH) || "{}"); $("bb-mze-b").value = g.b || ""; $("bb-mze-p").value = g.p || ""; $("bb-mze-c").value = g.c || ""; $("bb-mze-t").value = g.t || ""; } catch (e) {}
  function guardar() { try { localStorage.setItem(CH, JSON.stringify({ b: $("bb-mze-b").value.trim(), p: $("bb-mze-p").value, c: $("bb-mze-c").value.trim(), t: $("bb-mze-t").value.trim() })); } catch (e) {} }
  box.addEventListener("input", guardar); box.addEventListener("change", guardar);

  /* caixa dos endereços (checkout-morada.js): escondida neste modo, menos quando pede para entrar na conta */
  function caixaMoradas() {
    var a = d.querySelector('a[href*="moradas-v3"]'); if (!a) return null;
    var el = a; while (el.parentNode && el.parentNode !== dados.parentNode) el = el.parentNode;
    return el.parentNode === dados.parentNode && el !== dados ? el : null;
  }
  var sess = null;
  try { if (typeof sb !== "undefined") sb.auth.getSession().then(function (r) { sess = r && r.data && r.data.session; }); } catch (e) {}
  function sessLocal() { try { var s = JSON.parse(localStorage.getItem("sb-dsfoqoeawvjafypycldz-auth-token") || "null"); if (s && s.currentSession) s = s.currentSession; return s && s.access_token ? s : null; } catch (e) { return null; } }

  function modo() {
    var on = H.classList.contains("bb-solo");
    H.classList.toggle("bb-mze-on", on);
    var cx = caixaMoradas();
    if (cx) cx.classList.toggle("bb-mze-esc", on && !cx.querySelector("#bbm-entrar"));
  }
  modo(); setInterval(modo, 300);

  /* antes de criar o pedido: valida e passa os dados para os campos do pedido */
  d.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("#continuar") : null;
    if (!b || !H.classList.contains("bb-mze-on")) return;
    var bai = $("bb-mze-b").value.trim(), pro = $("bb-mze-p").value, cid = $("bb-mze-c").value.trim(), tel = $("bb-mze-t").value.trim(), er = $("bb-mze-e");
    er.textContent = "";
    var falta = [];
    if (bai.length < 2) falta.push("bairro"); if (!pro) falta.push("província"); if (cid.length < 2) falta.push("cidade");
    if (tel.replace(/\D/g, "").length < 9) falta.push("número de celular");
    if (falta.length) { e.preventDefault(); e.stopImmediatePropagation(); er.textContent = "Preencha: " + falta.join(", ") + "."; box.scrollIntoView({ block: "center" }); return; }
    var ss = sess || sessLocal(), u = ss && ss.user, md = (u && u.user_metadata) || {};
    var em = (u && u.email) || $("email").value.trim();
    if (!em) { e.preventDefault(); e.stopImmediatePropagation(); er.textContent = "Entre na sua conta para continuar."; return; }
    $("nome").value = (md.nome || md.full_name || $("nome").value || String(em).split("@")[0] || "Cliente").trim();
    $("tel").value = tel;
    $("email").value = em;
    $("pais").value = "Moçambique";
    $("morada").value = "Bairro: " + bai + ", Cidade: " + cid + ", Província: " + pro + ", Moçambique";
    guardar();
  }, true);
})();
