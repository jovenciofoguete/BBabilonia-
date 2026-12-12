// api/site.js — BBabilônia (11/12/2026): várias funções do mesmo tipo num só ficheiro (partilhar produto (/p/ID), modelo da pesquisa por imagem, sitemap e limpeza diária das lives gravadas).
// O plano gratuito da Vercel só aceita 12 funções; o código de cada uma está igual, nos ficheiros api/_NOME.js (a Vercel não os conta).
// Os endereços continuam os mesmos (/api/p/api/sitemap): o vercel.json manda cada um para aqui.
const F = {
  'p': require('./_p.js'),
  'sitemap': require('./_sitemap.js'),
  'limpar-lives': require('./_limpar-lives.js')
};
module.exports = async function handler(req, res) {
  let fn = String((req.query && req.query.fn) || '');
  if (!F[fn]) { const m = /\/api\/([a-z0-9-]+)/.exec(String(req.url || '')); if (m && F[m[1]]) fn = m[1]; }
  if (!F[fn]) { res.statusCode = 404; res.end('não encontrado'); return; }
  try { if (req.query) delete req.query.fn; } catch (e) {}
  return F[fn](req, res);
};
