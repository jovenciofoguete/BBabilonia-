/* chat-lido.js — BBabilônia (06/12/2026)
   Quando uma conversa está aberta: guarda neste aparelho que foi lida (o painel deixa de a marcar "nova")
   e marca como lidos os avisos 🔔 de mensagens dessa conversa. */
(function () {
  if (window.__bbLido) return; window.__bbLido = 1;
  var feito = {};
  setInterval(function () {
    try {
      if (typeof vista === "undefined" || vista !== "chat" || typeof conv === "undefined" || !conv || !conv.id) return;
      if (document.hidden) return;
      localStorage.setItem("bbLido:" + conv.id, new Date().toISOString());
      if (!feito[conv.id] && typeof api === "function") {
        feito[conv.id] = 1;
        api("avisos?lido=eq.false&or=(link.ilike.*" + encodeURIComponent(conv.id) + "*,link.in.(chat-novo2.html,chat-novo.html,chat.html,conversas.html))", "PATCH", { lido: true }).catch(function () {});
      }
    } catch (e) {}
  }, 1500);
})();
