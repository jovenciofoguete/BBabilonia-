// api/seguranca.js — BBabilônia (11/12/2026): várias funções do mesmo tipo num só ficheiro (chave de acesso (passkey) e PIN/2FA).
// O plano gratuito da Vercel só aceita 12 funções; o código de cada uma está igual, nos ficheiros api/_NOME.js (a Vercel não os conta).
// Os endereços continuam os mesmos (/api/passkey/api/pin-2fa): o vercel.json manda cada um para aqui.
const F = {
  'passkey': require('./_passkey.js'),
  'pin-2fa': require('./_pin-2fa.js')
};
module.exports = async function handler(req, res) {
  let fn = String((req.query && req.query.fn) || '');
  if (!F[fn]) { const m = /\/api\/([a-z0-9-]+)/.exec(String(req.url || '')); if (m && F[m[1]]) fn = m[1]; }
  if (!F[fn]) { res.statusCode = 404; res.end('não encontrado'); return; }
  try { if (req.query) delete req.query.fn; } catch (e) {}
  return F[fn](req, res);
};
