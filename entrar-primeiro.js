/* entrar-primeiro.js — BBabilônia (10/12/2026) · só bbabilonia.com
   1) Sem conta ninguém vê a loja: quem não entrou vai para entrar.html (e volta à mesma página depois de entrar).
   2) O email do dono vai para a área do dono (administrator.bbabilonia.com) e os agentes para a sua área
      (service.bbabilonia.com): nunca ficam no lado do cliente. */
(function () {
  if (window.__bbEntrarPrimeiro) return; window.__bbEntrarPrimeiro = 1;
  var h = location.hostname;
  if (!(/^(www\.)?bbabilonia\.com$/i.test(h) || window.__bbTesteCliente)) return;
  var pg = location.pathname.split("/").pop() || "index.html";
  if (/^(entrar|recuperar|nova-palavra-passe|termos|privacidade|gongyingshang|fabrica|ir-lado)\.html$/i.test(pg)) return;
  if (/access_token=|type=recovery|type=signup|error_code=/.test(location.hash) || /[?&]code=/.test(location.search)) return;
  var DONO = "jovenciofoguete1904@gmail.com", ADMIN = "https://administrator.bbabilonia.com/", SERV = "https://service.bbabilonia.com/";
  var URL_SB = "https://dsfoqoeawvjafypycldz.supabase.co", CHAVE = "sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0";
  var topo = window; try { if (window.top && window.top.location.host === location.host) topo = window.top; } catch (e) {}
  function sessao() {
    try { var s = JSON.parse(localStorage.getItem("sb-dsfoqoeawvjafypycldz-auth-token") || "null"); if (s && s.currentSession) s = s.currentSession; return s && (s.access_token || s.refresh_token) && s.user ? s : null; } catch (e) { return null; }
  }
  function ir(u) { try { document.documentElement.style.visibility = "hidden"; } catch (e) {} topo.location.replace(u); }
  var s = sessao();
  if (!s) { var aqui = topo.location.pathname + topo.location.search + topo.location.hash; ir("/entrar.html" + (aqui && aqui !== "/" && aqui !== "/index.html" ? "?voltar=" + encodeURIComponent(aqui) : "")); return; }
  if (String(s.user.email || "").toLowerCase() === DONO) { ir(ADMIN); return; }
  var k = "bb-area:" + s.user.id, a = null;
  try { a = sessionStorage.getItem(k); } catch (e) {}
  if (a === "agente") { ir(SERV); return; }
  if (a === "dono") { ir(ADMIN); return; }
  if (a) return;
  if (!s.access_token || (s.expires_at && s.expires_at * 1000 < Date.now())) return;   /* sessão a renovar: verifica na próxima página */
  fetch(URL_SB + "/rest/v1/rpc/bb_minha_area", { method: "POST", headers: { apikey: CHAVE, Authorization: "Bearer " + s.access_token, "Content-Type": "application/json" }, body: "{}" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (x) {
      if (typeof x !== "string") return;
      try { sessionStorage.setItem(k, x); } catch (e) {}
      if (x === "agente") ir(SERV); else if (x === "dono") ir(ADMIN);
    }).catch(function () {});
})();
