// api/p.js — BBabilônia (11/12/2026): link de partilha de um produto (https://bbabilonia.com/p/ID)
// O WhatsApp, o Facebook e as outras aplicações leem daqui a foto, o nome, o preço e a descrição.
// Quem toca no link vai para o produto na loja (sem conta: a loja pede primeiro para entrar ou criar conta e depois abre o produto).
const SUPA = 'https://dsfoqoeawvjafypycldz.supabase.co';
const KEY = 'sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0';
const BASE = 'https://bbabilonia.com';

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function num(v) { return Number(v || 0).toLocaleString('pt-PT', { maximumFractionDigits: 2 }); }
function foto(p) {
  if (p.image_url) return p.image_url;
  let im = p.images;
  if (typeof im === 'string') { try { im = JSON.parse(im); } catch (e) { return im; } }
  if (Array.isArray(im) && im.length) { const a = im[0]; return typeof a === 'string' ? a : (a && (a.url || a.foto || a.src)) || ''; }
  return '';
}

/* (11/12/2026) no mesmo ficheiro (o plano da Vercel só deixa 12 funções): modelo da pesquisa por imagem servido pelo site
   (https://bbabilonia.com/modelo-imagem/...). O servidor vai buscá-lo ao Google (tfhub.dev) e fica na cache da Vercel,
   para todos os telemóveis, também os antigos que não conseguem abrir o endereço do Google. */
const MODELO = 'https://tfhub.dev/google/imagenet/mobilenet_v2_100_224/classification/2/';
async function modelo(f, res) {
  if (!/^(model\.json|group\d+-shard\d+of\d+(\.bin)?)$/.test(f)) { res.statusCode = 404; res.end('não encontrado'); return; }
  try {
    const r = await fetch(MODELO + f + '?tfjs-format=file', { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (BBabilonia modelo)' } });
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
}

module.exports = async function handler(req, res) {
  if (req.query && req.query.modelo) return modelo(String(req.query.modelo), res);
  const id = String((req.query && req.query.id) || '').trim();
  const destino = BASE + '/produto-bbabilonia.html?id=' + encodeURIComponent(id);
  if (!/^[0-9a-fA-F-]{36}$/.test(id)) { res.writeHead(302, { Location: BASE + '/' }); return res.end(); }
  let p = null;
  try {
    const r = await fetch(SUPA + '/rest/v1/products?select=name,description,price,currency,image_url,images,desc_nome,desc_pct,desc_preco_antes&id=eq.' + id,
      { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
    if (r.ok) p = (await r.json())[0] || null;
  } catch (e) {}
  const nome = (p && p.name) || 'Produto na BBabilônia';
  const m = (p && p.currency) || 'MZN';
  let preco = p ? num(p.price) + ' ' + m : '';
  if (p && Number(p.desc_pct) > 0 && p.desc_preco_antes) preco = num(p.price) + ' ' + m + ' (antes ' + num(p.desc_preco_antes) + ' · ' + (p.desc_nome || 'desconto') + ' −' + num(p.desc_pct) + '%)';
  const titulo = nome + (preco ? ' · ' + preco : '');
  const desc = String((p && p.description) || 'Veja este produto na BBabilônia.').replace(/\s+/g, ' ').trim().slice(0, 200);
  const img = p ? foto(p) : '';
  const html = '<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + esc(titulo) + '</title>' +
    '<meta property="og:type" content="product"><meta property="og:site_name" content="BBabilônia">' +
    '<meta property="og:title" content="' + esc(titulo) + '"><meta property="og:description" content="' + esc(desc) + '">' +
    '<meta property="og:url" content="' + esc(BASE + '/p/' + id) + '">' +
    (img ? '<meta property="og:image" content="' + esc(img) + '"><meta name="twitter:image" content="' + esc(img) + '">' : '') +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(titulo) + '"><meta name="twitter:description" content="' + esc(desc) + '">' +
    '<meta name="description" content="' + esc(desc) + '">' +
    '<meta http-equiv="refresh" content="0;url=' + esc(destino) + '">' +
    '</head><body style="font-family:system-ui,sans-serif;text-align:center;padding:40px 16px">' +
    '<p>A abrir o produto na BBabilônia…</p><p><a href="' + esc(destino) + '">Abrir ' + esc(nome) + '</a></p>' +
    '<script>location.replace(' + JSON.stringify(destino) + ')</script></body></html>';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.status(200).send(html);
};
