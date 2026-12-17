/* chat-lido.js — BBabilônia (06/12/2026; 17/12/2026 hora do servidor)
   Quando uma conversa está aberta: guarda neste aparelho que foi lida (o painel deixa de a marcar "nova")
   e marca como lidos os avisos 🔔 de mensagens dessa conversa. */
(function () {
  if (window.__bbLido) return; window.__bbLido = 1;
  var feito = {}, ultima = {}, quando = {};
  setInterval(function () {
    try {
      if (typeof vista === "undefined" || vista !== "chat" || typeof conv === "undefined" || !conv || !conv.id) return;
      if (document.hidden) return;
      /* (17/12/2026) lida até à última mensagem pela hora do servidor (se o relógio do telemóvel estiver atrasado, o número não fica) */
      var id = conv.id, t = Date.now(), u = ultima[id] || 0;
      localStorage.setItem("bbLido:" + id, new Date(Math.max(t, u)).toISOString());
      if (typeof api === "function" && t - (quando[id] || 0) > 5000) {
        quando[id] = t;
        api("mensagens?select=created_at&conversa_id=eq." + id + "&order=created_at.desc&limit=1").then(function (r) {
          var x = r && r[0] ? new Date(r[0].created_at).getTime() : 0;
          if (x > (ultima[id] || 0)) { ultima[id] = x; if (typeof conv !== "undefined" && conv && conv.id === id && vista === "chat") localStorage.setItem("bbLido:" + id, new Date(Math.max(Date.now(), x)).toISOString()); }
        }).catch(function () {});
      }
      if (!feito[conv.id] && typeof api === "function") {
        feito[conv.id] = 1;
        api("avisos?lido=eq.false&or=(link.ilike.*" + encodeURIComponent(conv.id) + "*,link.in.(chat-novo2.html,chat-novo.html,chat.html,conversas.html))", "PATCH", { lido: true }).catch(function () {});
      }
    } catch (e) {}
  }, 1500);
})();
