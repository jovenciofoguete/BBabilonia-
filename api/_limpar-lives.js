// api/limpar-lives.js — BBabilônia (12/12/2026): apaga as gravações das lives com mais de 1 dia, para libertar espaço.
// Corre sozinho uma vez por dia (relógio do Supabase, pg_cron, com a palavra secreta de bb_config). Apaga os ficheiros da pasta 'lives' e põe partes = 0,
// por isso a live deixa de aparecer em "Lives gravadas". Não apaga mais nada.
const SUPA = process.env.SUPABASE_URL || 'https://dsfoqoeawvjafypycldz.supabase.co';
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const K = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!K) { res.statusCode = 500; return res.end(JSON.stringify({ erro: 'Falta a chave do servidor.' })); }
  const H = { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' };
  /* (18/12/2026) fechado: só quem traz a palavra secreta guardada na base de dados (bb_config "lives_segredo") pode pedir a limpeza.
     Quem a chama é o relógio do próprio Supabase (pg_cron), uma vez por dia. Sem a palavra certa: 403 e nada é apagado. */
  try {
    const c = await fetch(SUPA + "/rest/v1/bb_config?select=valor&nome=eq.lives_segredo&limit=1", { headers: H });
    const l = c.ok ? await c.json() : [];
    const seg = l && l[0] && String(l[0].valor || '');
    const veio = String((req.headers && req.headers['x-segredo']) || '');
    if (!seg || seg.length < 20 || veio !== seg) { res.statusCode = 403; return res.end(JSON.stringify({ erro: 'Sem permissão.' })); }
  } catch (e) { res.statusCode = 403; return res.end(JSON.stringify({ erro: 'Sem permissão.' })); }
  const limite = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  try {
    const r = await fetch(SUPA + '/rest/v1/lives_sessoes?select=id,dono_id,partes&partes=gt.0&fim=lt.' + encodeURIComponent(limite) + '&limit=200', { headers: H });
    if (!r.ok) throw new Error('lista ' + r.status);
    const lives = await r.json();
    let ficheiros = 0, feitas = 0;
    for (const l of lives) {
      const nomes = [];
      for (let n = 1; n <= Math.min(l.partes, 500); n++) nomes.push(l.dono_id + '/' + l.id + '/' + n + '.webm');
      const d = await fetch(SUPA + '/storage/v1/object/lives', { method: 'DELETE', headers: H, body: JSON.stringify({ prefixes: nomes }) });
      if (!d.ok) continue;
      const p = await fetch(SUPA + '/rest/v1/lives_sessoes?id=eq.' + l.id, { method: 'PATCH', headers: Object.assign({ Prefer: 'return=minimal' }, H), body: JSON.stringify({ partes: 0 }) });
      if (p.ok) { feitas++; ficheiros += nomes.length; }
    }
    res.statusCode = 200; res.end(JSON.stringify({ lives: feitas, ficheiros: ficheiros }));
  } catch (e) { res.statusCode = 500; res.end(JSON.stringify({ erro: String(e.message || e) })); }
};
