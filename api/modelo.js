// api/modelo.js — BBabilônia (11/12/2026): modelo da pesquisa por imagem servido pelo próprio site (https://bbabilonia.com/modelo-imagem/...)
// O servidor do site vai buscá-lo ao Google (tfhub.dev) e guarda-o na cache da Vercel. Assim todos os telemóveis,
// também os antigos que não conseguem abrir o endereço do Google, recebem o mesmo modelo a partir do site.
const BASE = 'https://tfhub.dev/google/imagenet/mobilenet_v2_100_224/classification/2/';

module.exports = async function handler(req, res) {
  const f = String((req.query && req.query.f) || '');
  if (!/^(model\.json|group\d+-shard\d+of\d+(\.bin)?)$/.test(f)) { res.statusCode = 404; res.end('não encontrado'); return; }
  try {
    const r = await fetch(BASE + f + '?tfjs-format=file', { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (BBabilonia modelo)' } });
    if (!r.ok) { res.statusCode = 502; res.end('modelo indisponível (' + r.status + ')'); return; }
    const buf = Buffer.from(await r.arrayBuffer());
    if (f === 'model.json') {
      try { JSON.parse(buf.toString('utf8')); } catch (e) { res.statusCode = 502; res.end('modelo indisponível (resposta inválida)'); return; }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    } else res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable');
    res.statusCode = 200; res.end(buf);
  } catch (e) { res.statusCode = 502; res.end('modelo indisponível'); }
};
