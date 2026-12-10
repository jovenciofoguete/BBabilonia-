/* ajuda.js — Atendimento BBabilônia (lado do cliente e fornecedor) */
var sb=supabase.createClient('https://dsfoqoeawvjafypycldz.supabase.co','sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0');
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function quando(d){if(!d)return'';var t=new Date(d),h=new Date(),s=(h-t)/1000;
 if(s<60)return'agora';if(s<3600)return Math.floor(s/60)+' min';if(t.toDateString()===h.toDateString())return t.toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'});
 return t.toLocaleDateString('pt-PT',{day:'2-digit',month:'short'})+' '+t.toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'})}
function din(v,m){var n=Number(v||0);return n.toLocaleString('pt-PT',{minimumFractionDigits:2,maximumFractionDigits:2})+' '+(m||'MZN')}
function arr(x){if(Array.isArray(x))return x;try{var y=JSON.parse(x);return Array.isArray(y)?y:[]}catch(e){return[]}}
function nomeErro(e){var m=(e&&e.message)||String(e||'');return m.replace(/^.*?exception:\s*/i,'')||'Algo falhou. Tente outra vez.'}

var ASSUNTOS=['📦 O meu pedido','🚚 Envio e entrega','💳 Pagamento','↩️ Reembolso ou devolução','🏪 Sou fornecedor','👤 A minha conta','💡 Outro assunto'];
var EST={fila:['A aguardar agente',''],atendimento:['Em atendimento','az'],resolvido:['Resolvida','ok'],fechado:['Fechada','no']};
var eu=null,tk=null,aberto=null,relogio=null,pedidos=[],novo={assunto:'',pedido:''},prov=null,cprov=null;
var q=new URLSearchParams(location.search);

function meus(l){var em=String(eu.email||'').toLowerCase();return(l||[]).filter(function(p){return String(p.customer_id||'')===eu.id||String(p.customer_email||'').toLowerCase()===em||String(p.supplier_id||'')===eu.id})}
function estado(e){var x=EST[e]||[e,''];return'<span class="est '+x[1]+'">'+x[0]+'</span>'}
function titulo(t,s){$('tit').innerHTML=esc(t)+'<small>'+esc(s||'')+'</small>'}
function comp(on){$('comp').classList.toggle('hide',!on);document.querySelector('main').style.paddingBottom=on?'250px':'120px'}
function parar(){if(relogio){clearInterval(relogio);relogio=null}}

async function iniciar(){
 var s=(await sb.auth.getSession()).data.session;
 if(!s){$('login').classList.remove('hide');$('app').innerHTML='';comp(false);return}
 eu=s.user;$('login').classList.add('hide');rota();
}
$('ent').onclick=async function(){var b=this;b.disabled=true;$('lmsg').textContent='';
 var r=await sb.auth.signInWithPassword({email:$('em').value.trim(),password:$('pw').value});b.disabled=false;
 if(r.error){$('lmsg').textContent='Email ou palavra-passe errados.';return}iniciar()};

function rota(){parar();q=new URLSearchParams(location.search);
 if(q.get('id'))return verConversa(q.get('id'));
 if(q.get('novo'))return verNovo();
 verLista()}
function ir(p){history.pushState({},'',p);rota()}
window.addEventListener('popstate',rota);
$('voltar').onclick=function(){if(q.get('id')||q.get('novo'))return history.length>1&&document.referrer.indexOf(location.host)>-1?history.back():ir('ajuda.html');location.href='conta.html'};

/* ---------- Lista ---------- */
async function verLista(){comp(false);titulo('🎧 Atendimento','Fale com a equipa BBabilônia');
 $('app').innerHTML='<div class="box vz">A carregar…</div>';
 var r=await sb.from('tickets').select('*').eq('user_id',eu.id).order('ultima_msg_em',{ascending:false}).limit(50);
 if(r.error){$('app').innerHTML='<div class="box err">O atendimento ainda não está disponível. Tente mais tarde.</div>';return}
 var l=r.data||[],abertas=l.filter(function(t){return t.estado==='fila'||t.estado==='atendimento'}).length;
 var h='<div class="box"><h3>Como podemos ajudar?</h3><div class="inf" style="margin-top:0">Escreva-nos sobre pedidos, pagamentos, envios ou a sua conta. Respondemos normalmente em menos de 24 horas.</div>'+
  (abertas>=3?'<div class="inf">Já tem 3 conversas abertas. Continue numa delas.</div>':'<button class="bt" id="bnovo">✍️ Nova conversa</button>')+
  '<a class="bt l" href="minhas-disputas.html">⚠️ As minhas disputas</a></div>';
 if(!l.length)h+='<div class="vz">Ainda não tem conversas com o atendimento.</div>';
 else h+='<h3 style="margin:16px 4px 10px;font-size:15px">As suas conversas</h3>'+l.map(function(t){
  var novo=t.ultima_msg_de==='atendimento'&&(t.estado==='atendimento'||t.estado==='resolvido');
  return'<button class="tk" data-id="'+t.id+'"><div class="l1"><span>'+quando(t.ultima_msg_em)+'</span><span>'+(novo?'<span class="est r">Nova resposta</span>':'')+'</span></div>'+
   '<b>'+esc(t.assunto)+'</b>'+estado(t.estado)+(t.pedido_id?'<span class="inf">Pedido #'+esc(String(t.pedido_id).slice(0,8))+'</span>':'')+
   ((t.estado==='resolvido'||t.estado==='fechado')&&t.avaliacao==null?' <span class="est">⭐ Avaliar</span>':'')+'</button>'}).join('');
 $('app').innerHTML=h;
 if($('bnovo'))$('bnovo').onclick=function(){ir('ajuda.html?novo=1')};
 document.querySelectorAll('.tk').forEach(function(b){b.onclick=function(){ir('ajuda.html?id='+b.dataset.id)}});
}

/* ---------- Nova conversa ---------- */
async function verNovo(){comp(false);titulo('✍️ Nova conversa','O atendimento responde em menos de 24 horas');
 if(q.get('assunto')&&!novo.assunto)novo.assunto=q.get('assunto');
 if(q.get('pedido')&&!novo.pedido)novo.pedido=q.get('pedido');
 if(!prov)prov=new Provas('pnovo');
 if(!pedidos.length){var r=await sb.from('orders').select('*').order('created_at',{ascending:false}).limit(300);pedidos=meus(r.data)}
 desenharNovo();
}
function desenharNovo(){var txt=$('ntxt')?$('ntxt').value:'';
 var lista=ASSUNTOS.slice();if(novo.assunto&&lista.indexOf(novo.assunto)<0)lista.unshift(novo.assunto);
 var h='<div class="box"><label class="t" style="margin-top:0">1. Sobre o que é?</label><div class="chips">'+lista.map(function(a){return'<button type="button" data-a="'+esc(a)+'" class="'+(a===novo.assunto?'on':'')+'">'+esc(a)+'</button>'}).join('')+'</div>';
 if(pedidos.length){var sel=pedidos.filter(function(p){return String(p.id)===String(novo.pedido)})[0];
  h+='<label class="t">2. É sobre um pedido? (opcional)</label>'+(sel?window.EscolherPedido.cartao(sel)+'<button type="button" class="bt l" id="nped">🔄 Trocar pedido</button><button type="button" class="bt l" id="nsem">Não é sobre um pedido</button>':'<button type="button" class="bt l" id="nped" style="margin-top:0">📦 Escolher o pedido em causa</button>')}
 h+='<label class="t">'+(pedidos.length?'3':'2')+'. Explique o que aconteceu</label><textarea id="ntxt" rows="5" maxlength="2000" placeholder="Conte com detalhe: o que aconteceu, quando, e o que precisa."></textarea>'+
  '<label class="t">Fotos ou vídeo (opcional, vídeo até 1 minuto)</label>'+prov.html()+
  '<div class="err" id="nmsg"></div><button class="bt" id="nenv">Enviar ao atendimento</button>'+
  '<div class="inf">Problema com um pedido pago (não chegou, veio errado ou danificado)? A disputa congela o dinheiro até haver decisão — o agente pode ajudar a abri-la.</div></div>';
 $('app').innerHTML=h;$('ntxt').value=txt;
 document.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){novo.assunto=b.dataset.a;guardarNovo();desenharNovo()}});
 if($('nped'))$('nped').onclick=function(){window.EscolherPedido.abrir({lista:pedidos,atual:novo.pedido,ao:function(p){novo.pedido=String(p.id);desenharNovo()}})};
 if($('nsem'))$('nsem').onclick=function(){novo.pedido='';desenharNovo()};
 prov.ligar(function(){guardarNovo();desenharNovo()},function(m){$('nmsg').textContent=m});
 $('nenv').onclick=enviarNovo;
}
function guardarNovo(){}
async function enviarNovo(){var b=$('nenv'),m=$('nmsg');m.textContent='';guardarNovo();
 var t=$('ntxt').value.trim();
 if(!novo.assunto)return m.textContent='Escolha sobre o que é.';
 if(t.length<5)return m.textContent='Escreva a sua mensagem.';
 b.disabled=true;b.textContent='A enviar…';
 try{var urls=await prov.enviar(sb,eu.id,b);
  var r=await sb.rpc('ticket_abrir',{p_assunto:novo.assunto,p_pedido:novo.pedido||null,p_texto:t,p_provas:JSON.stringify(urls)});
  if(r.error)throw r.error;
  prov=null;novo={assunto:'',pedido:''};history.replaceState({},'','ajuda.html?id='+r.data);rota();
 }catch(e){m.textContent=nomeErro(e);b.disabled=false;b.textContent='Enviar ao atendimento'}
}

/* ---------- Conversa ---------- */
async function verConversa(id){
 if(aberto!==id){aberto=id;cprov=new Provas('pconv',{max:9,semBotao:true});$('ctxt').value='';$('cprov').classList.add('hide');fecharEncs()}
 titulo('💬 Conversa','A carregar…');
 if(!pedidos.length){var o=await sb.from('orders').select('*').order('created_at',{ascending:false}).limit(300);pedidos=meus(o.data)}
 if(!$('msgs'))$('app').innerHTML='<div class="box vz">A carregar…</div>';
 await carregar(true);
 relogio=setInterval(function(){if(!document.hidden)carregar(false)},10000);
}
var ultimo='';
async function carregar(forcar){
 var a=await sb.from('tickets').select('*').eq('id',aberto).maybeSingle();
 if(a.error||!a.data){$('app').innerHTML='<div class="box err">Conversa não encontrada.</div>';comp(false);return}
 var m=await sb.from('ticket_mensagens').select('*').eq('ticket_id',aberto).order('created_at').limit(500);
 var l=m.data||[],chave=a.data.estado+a.data.avaliacao+l.length;
 if(!forcar&&chave===ultimo)return;ultimo=chave;tk=a.data;desenharConversa(l);
}
function desenharConversa(l){var t=tk,fim=window.innerHeight+window.scrollY>=document.body.scrollHeight-80;
 titulo('💬 '+t.assunto,(EST[t.estado]||[t.estado])[0]+(t.pedido_id?' · Pedido #'+String(t.pedido_id).slice(0,8):''));
 var h='';
 if(t.estado==='fila')h+='<div class="box inf" style="margin:0 0 12px">⏳ A sua conversa está na fila. O primeiro agente livre responde-lhe — normalmente em menos de 24 horas. Vai receber um aviso.</div>';
 if(t.pedido_id){var pp=pedidos.filter(function(p){return String(p.id)===String(t.pedido_id)})[0];
  h+='<div style="margin-bottom:12px">'+(pp?window.EscolherPedido.cartao(pp):'<div class="box inf" style="margin:0">Pedido #'+esc(String(t.pedido_id).slice(0,8))+'</div>')+
   (t.estado!=='fechado'?'<button class="bt l" data-esc="1" style="margin-top:6px">🔄 Trocar o pedido</button>':'')+'</div>'}
 else if(t.estado!=='fechado'&&pedidos.length)h+='<button class="bt l" data-esc="1" style="margin:0 0 12px">📦 Escolher o pedido em causa</button>';
 h+='<div class="msgs">'+l.map(function(x){
  if(x.autor==='sistema'&&x.acao==='pedido'&&x.dados&&x.dados.pedido){var op=pedidos.filter(function(p){return String(p.id)===String(x.dados.pedido)})[0];
   return'<div class="m cliente" style="max-width:92%"><b>📦 '+(/cliente/.test(x.texto)?'Encomenda enviada':'Encomenda ligada pelo Atendimento')+'</b>'+(op?window.EscolherPedido.cartao(op):'<div>Pedido #'+esc(String(x.dados.pedido).slice(0,8))+'</div>')+'<small>'+quando(x.created_at)+'</small></div>'}
  if(x.autor==='sistema')return'<div class="m sistema">'+esc(x.texto)+'<small>'+quando(x.created_at)+'</small></div>';
  var extra='';
  if(x.acao==='escolher_pedido'&&t.estado!=='fechado')extra='<button class="bt" data-esc="1" style="margin-top:8px">📦 Escolher o pedido</button>';
  if(x.acao==='disputa'&&x.dados&&x.dados.pedido)extra+='<a class="bt" style="background:linear-gradient(90deg,#f59e0b,#ea580c);margin-top:8px" href="disputa.html?pedido='+encodeURIComponent(x.dados.pedido)+'">⚠️ Abrir disputa deste pedido</a>';
  return'<div class="m '+(x.autor==='cliente'?'cliente':'admin')+'">'+(x.autor==='admin'?'<div class="q">🎧 Atendimento BBabilônia</div>':'')+esc(x.texto)+
   window.provasVer(arr(x.provas),esc)+extra+'<small>'+quando(x.created_at)+'</small></div>'}).join('')+'</div>';
 if(t.estado==='atendimento'||t.estado==='fila')h+='<button class="bt l" id="cres" style="margin-top:16px">✅ O meu problema ficou resolvido</button>';
 if((t.estado==='resolvido'||t.estado==='fechado')&&t.avaliacao==null)h+='<div class="box" style="margin-top:16px"><h3>Como foi o atendimento?</h3><textarea id="atxt" rows="2" maxlength="500" placeholder="Comentário (opcional)"></textarea><div class="aval"><button data-n="1" aria-label="Bom">👍</button><button data-n="-1" aria-label="Mau">👎</button></div><div class="err" id="amsg"></div></div>';
 else if(t.avaliacao!=null)h+='<div class="inf" style="text-align:center;margin-top:14px">Avaliou este atendimento com '+(t.avaliacao>0?'👍':'👎')+'. Obrigado!</div>';
 if(t.estado==='resolvido')h+='<div class="inf" style="text-align:center">Ainda precisa de ajuda? Escreva abaixo e a conversa reabre.</div>';
 if(t.estado==='fechado')h+='<div class="box" style="margin-top:14px"><div class="inf" style="margin-top:0">Esta conversa está fechada.</div><button class="bt" id="cnova">✍️ Abrir nova conversa</button></div>';
 $('app').innerHTML=h;comp(t.estado!=='fechado');
 if($('cres'))$('cres').onclick=function(){acao('resolver',this)};
 if($('cnova'))$('cnova').onclick=function(){novo.assunto=t.assunto;novo.pedido=t.pedido_id||'';ir('ajuda.html?novo=1')};
 document.querySelectorAll('[data-esc]').forEach(function(b){b.onclick=escolherPedido});
 document.querySelectorAll('.aval button').forEach(function(b){b.onclick=function(){acao('avaliar',b,+b.dataset.n)}});
 if(fim||!window.__rolou){window.__rolou=1;window.scrollTo(0,document.body.scrollHeight)}
}
function escolherPedido(){if(!pedidos.length){alert('Esta conta ainda não tem pedidos.');return}
 window.EscolherPedido.abrir({lista:pedidos,atual:tk.pedido_id,ao:async function(p){
  var r=await sb.rpc('ticket_pedido',{p_id:aberto,p_acao:'cliente',p_pedido:String(p.id),p_texto:null});if(r.error)throw r.error;await carregar(true)}})}
async function acao(tipo,b,nota){b.disabled=true;
 var r=await sb.rpc('ticket_cliente',{p_id:aberto,p_acao:tipo,p_texto:tipo==='avaliar'&&$('atxt')?$('atxt').value:null,p_provas:null,p_nota:nota||null});
 b.disabled=false;if(r.error){var e=$('amsg')||$('cmsg');e.textContent=nomeErro(r.error);return}
 carregar(true)}

function desenharProvas(){var c=$('cprov');c.classList.toggle('hide',!cprov.l.length);c.innerHTML=cprov.html();cprov.ligar(desenharProvas,function(m){$('cmsg').textContent=m})}
/* (10/12/2026) 📷 Foto (até 9), 🎥 Vídeo (até 1 minuto) e 📦 As minhas encomendas */
function erroC(m){$('cmsg').textContent=m||''}
$('bfoto').onclick=function(){$('ffoto').click()};$('bvid').onclick=function(){$('fvid').click()};
$('ffoto').onchange=async function(){var l=[].slice.call(this.files||[]);this.value='';erroC('');
 if(cprov.l.length+l.length>9){erroC('Pode enviar até 9 fotos de cada vez.');l=l.slice(0,Math.max(0,9-cprov.l.length))}
 $('cprov').classList.remove('hide');desenharProvas();for(var i=0;i<l.length;i++)await cprov.juntar(l[i],desenharProvas,function(m){if(m)erroC(m)})};
$('fvid').onchange=async function(){var f=this.files&&this.files[0];this.value='';erroC('');if(!f)return;
 if(!/^video\//.test(f.type))return erroC('Escolha um vídeo.');$('cprov').classList.remove('hide');desenharProvas();await cprov.juntar(f,desenharProvas,erroC)};
function fecharEncs(){$('encs').classList.add('hide');$('encs').innerHTML='';$('benc').classList.remove('on')}
function desenharEncs(){var b=$('encs');
 b.innerHTML='<div class="h">📦 As minhas encomendas<button type="button" id="encx" aria-label="Fechar">✕</button></div>'+
  (pedidos.length?'<div class="l">'+pedidos.map(function(p){var l=arr(p.items),i=l[0]||{};
   return'<div class="c">'+(i.foto?'<img src="'+esc(i.foto)+'" alt="" loading="lazy">':'<div class="sf">📦</div>')+'<div style="min-width:0"><b>'+esc(i.nome||i.name||'Produto')+'</b><small>#'+esc(String(p.id).slice(0,8))+'</small>'+
    (window.EscolherPedido.etiqueta?'<div style="transform:scale(.9);transform-origin:left">'+window.EscolherPedido.etiqueta(p)+'</div>':'')+'<button type="button" data-encv="'+esc(p.id)+'">Enviar</button></div></div>'}).join('')+'</div>'
   :'<div class="v">Ainda não tem encomendas.</div>');
 $('encx').onclick=fecharEncs;
 b.querySelectorAll('[data-encv]').forEach(function(x){x.onclick=async function(){x.disabled=true;x.textContent='A enviar…';erroC('');
  var r=await sb.rpc('ticket_pedido',{p_id:aberto,p_acao:'cliente',p_pedido:x.dataset.encv,p_texto:null});
  if(r.error){erroC(nomeErro(r.error));x.disabled=false;x.textContent='Enviar';return}
  fecharEncs();await carregar(true);window.scrollTo(0,document.body.scrollHeight)}});
}
$('benc').onclick=function(){if(!$('encs').classList.contains('hide'))return fecharEncs();$('benc').classList.add('on');$('encs').classList.remove('hide');desenharEncs()};
$('ctxt').oninput=function(){this.style.height='auto';this.style.height=Math.min(this.scrollHeight,140)+'px'};
$('cenv').onclick=async function(){var b=this,t=$('ctxt').value.trim();$('cmsg').textContent='';
 if(!t&&!cprov.l.length)return;
 b.disabled=true;
 try{var urls=await cprov.enviar(sb,eu.id,null);
  var r=await sb.rpc('ticket_cliente',{p_id:aberto,p_acao:'mensagem',p_texto:t,p_provas:JSON.stringify(urls),p_nota:null});
  if(r.error)throw r.error;
  $('ctxt').value='';$('ctxt').style.height='';cprov=new Provas('pconv',{max:9,semBotao:true});$('cprov').classList.add('hide');$('cprov').innerHTML='';
  await carregar(true);window.scrollTo(0,document.body.scrollHeight);
 }catch(e){$('cmsg').textContent=nomeErro(e)}
 b.disabled=false;b.textContent='Enviar'};

iniciar();
