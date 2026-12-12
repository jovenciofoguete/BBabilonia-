/* chat-extra.js — BBabilônia
   Corre dentro do chat.html (carregado pelo chat-novo.html).
   Quando o cliente abre o chat a partir de um produto (botão Chat da página do produto):
   - aparece em baixo "Pergunte sobre este produto:" com foto, preço, nome e botão "Enviar";
   - o cliente só toca em "Enviar" e o cartão do produto vai para a conversa;
   - se tocar em "Escreva a mensagem" (ou no ×) o cartão desaparece sem ser enviado.
   Também mostra os cartões de produto já enviados como cartão (foto + nome + preço).
   (23/11/2026) Vindo do carrinho ("Chat — consultar stock", &auto=1): o cartão do produto
   (foto, preço e link) entra sozinho no início da conversa, uma só vez por produto.
   (10/12/2026) O cartão enviado leva também a descrição do produto, como foi publicada.
   (12/12/2026) O cartão já não desaparece quando o cliente toca em "Escreva a mensagem": se o cliente escrever
   e enviar a mensagem sem tocar em "Enviar" no cartão, o cartão vai primeiro, sozinho. Só o × tira o cartão.
   A mensagem escrita aparece logo no chat de quem envia (⏳ a verificar…) e a caixa fica limpa; é verificada ali e só chega
   à outra pessoa se passar. Se tiver contacto, fica no chat de quem enviou marcada "❌ Não enviada" (a outra pessoa não a recebe).
   (12/12/2026) Também bairros, ruas e lugares (lugares-proibidos.js); e a pergunta do cliente sobre entregas fica "🚚 Não enviada ao vendedor". */
(function(){
  var d=document;
  var p=new URLSearchParams(location.search),prod=p.get('produto'),auto=p.get('auto')==='1';

  var css=d.createElement('style');
  css.textContent=
    '#bb-pp{position:relative;border:1px solid #e5e7eb;border-radius:14px;padding:10px 12px;margin:0 0 8px;background:#fff;box-shadow:0 2px 8px #0001}'+
    '#bb-pp .t{font-size:13px;color:#6b7280;margin-bottom:8px}'+
    '#bb-pp .x{position:absolute;top:4px;right:6px;border:0;background:none;font-size:22px;color:#555;padding:2px 8px}'+
    '#bb-pp .l{display:flex;align-items:center;gap:10px}'+
    '#bb-pp img,#bb-pp .sf{width:64px;height:64px;border-radius:8px;object-fit:cover;flex:none;background:#eee}'+
    '#bb-pp .i{flex:1;min-width:0}'+
    '#bb-pp .i b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '#bb-pp .i span{display:block;font-size:13px;color:#444;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '#bb-pp .e{border:0;border-radius:20px;padding:10px 18px;font-size:15px;font-weight:800;color:#fff;background:linear-gradient(90deg,#10b981,#0ea5e9)}'+
    '#bb-pp .e:disabled{opacity:.5}'+
    '.bb-pc{display:block;color:inherit;text-decoration:none}'+
    '.bb-pc img{width:100%;max-height:220px;object-fit:cover;border-radius:8px;display:block}'+
    '.bb-pc b{display:block;margin-top:6px;font-size:15px}'+
    '.bb-pc span{display:block;font-weight:800;font-size:16px;color:#0b7a55;margin-top:2px}'+
    '.bb-pc .ds{margin:4px 0 0;font-size:13.5px;line-height:1.4;color:#334155;white-space:pre-line;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}'+
    '.bb-pc em{display:block;font-style:normal;font-size:12px;color:#0b57d0;margin-top:4px}';
  d.head.appendChild(css);

  /* 1) Mostrar cartões de produto nas mensagens (substitui o desenho das mensagens) */
  function corpoProduto(x){
    var q=x.dados&&x.dados.produto;
    return '<a class="bb-pc" target="_top" href="produto-bbabilonia.html?id='+esc(q.id)+'">'+
      (x.anexo_url?'<img loading="lazy" src="'+esc(x.anexo_url)+'">':'')+
      '<b>'+esc(q.nome||'Produto')+'</b>'+(q.descricao?'<p class="ds">'+esc(q.descricao)+'</p>':'')+'<span>'+esc(q.preco||'')+'</span><em>Ver produto ›</em></a>';
  }
  if(typeof carregar==='function'&&typeof api==='function'){
    window.carregar=async function(forcar){
      var m=await api('mensagens?select=*&conversa_id=eq.'+conv.id+'&order=created_at.asc');
      var marca=m.length+':'+(m.length?m[m.length-1].id:'');
      if(!forcar&&marca===ultimo)return;
      ultimo=marca;
      var box=$('msgs');
      var perto=box.scrollHeight-box.scrollTop-box.clientHeight<80;
      box.innerHTML=m.map(function(x){
        var meu=x.remetente_id===eu;
        var corpo;
        if(x.dados&&x.dados.produto)corpo=corpoProduto(x);
        else if(x.tipo==='endereco')corpo=cartao(x.dados);
        else if(x.tipo==='imagem')corpo='<a href="'+esc(x.anexo_url)+'" target="_blank"><img class="foto" loading="lazy" src="'+esc(x.anexo_url)+'"></a>';
        else corpo=esc(x.texto);
        return '<div class="m'+(meu?' eu':'')+(x.tipo==='endereco'?' end':'')+'">'+corpo+'<small>'+hora(x.created_at)+'</small></div>';
      }).join('');
      if(forcar||perto)box.scrollTop=box.scrollHeight;
    };
    try{if(typeof conv!=='undefined'&&conv&&vista==='chat')window.carregar(true)}catch(e){}
  }

  /* 3) (12/12/2026) mensagem escrita aparece logo (⏳) e a caixa fica limpa; se houver cartão do produto à espera, vai primeiro */
  var pendente=null;
  (function(){
    if(typeof window.mandar==='function'&&!window.mandar.__bbCartao){
      var orig=window.mandar;
      var novo=async function(msg){
        if(pendente&&msg&&msg.tipo==='texto'){var f=pendente;pendente=null;try{await f();}catch(e){}}
        return orig.apply(this,arguments);
      };
      novo.__bbCartao=1;window.mandar=novo;
    }
    var env=$('enviar'),txt=$('texto');if(!env||!txt)return;
    /* as mensagens ⏳ e ❌ só existem no telemóvel de quem enviou: voltam a aparecer depois de o chat se redesenhar */
    var locais=[],caixa=$('msgs');
    if(caixa&&window.MutationObserver)new MutationObserver(function(){
      locais=locais.filter(function(b){return b.__viva;});
      var falta=locais.filter(function(b){return b.parentNode!==caixa;});
      if(falta.length){falta.forEach(function(b){caixa.appendChild(b);});caixa.scrollTop=caixa.scrollHeight;}
    }).observe(caixa,{childList:true});
    env.onclick=function(){
      var t=txt.value.trim();
      if(!t||typeof conv==='undefined'||!conv)return;
      var box=$('msgs'),bolha=d.createElement('div');
      bolha.className='m eu bb-pend';bolha.innerHTML=esc(t)+'<small>⏳ a verificar…</small>';bolha.__viva=1;locais.push(bolha);
      function recusar(m){
        m=m||'tem contacto.';bolha.className='m eu bb-rec';
        /* (12/12/2026) pergunta do cliente sobre entregas: não vai ao vendedor; fica com o aviso azul das entregas */
        if(m.indexOf('🚚')===0)bolha.innerHTML=esc(t)+'<small style="display:block;margin-top:3px;color:#0c447c;background:#eff6ff;border-radius:6px;padding:3px 5px;font-weight:700"><b>🚚 Não enviada ao vendedor.</b> '+esc(m.replace(/^🚚\s*/,''))+'</small>';
        else bolha.innerHTML=esc(t)+'<small style="color:#8b1414;font-weight:700"><b>❌</b> Não enviada: '+esc(m)+'</small>';
        if(box)box.scrollTop=box.scrollHeight;
      }
      if(box){box.appendChild(bolha);box.scrollTop=box.scrollHeight;}
      txt.value='';txt.dispatchEvent(new Event('input'));
      var v=window.FiltroContactos?window.FiltroContactos.verificar(t):{ok:true};
      if(!v.ok){recusar(v.motivo);return;}
      var L=window.BBLugares;
      if(L){var lv=L.verificar(t);if(!lv.ok){recusar(lv.motivo);return;}
        if(String(conv.cliente_id)===String(eu)&&L.entrega(t)){recusar(L.ENTREGA);return;}}
      Promise.resolve().then(function(){return window.mandar({conversa_id:conv.id,remetente_id:eu,tipo:'texto',texto:t});}).then(function(){
        bolha.__viva=0;if(bolha.parentNode)bolha.parentNode.removeChild(bolha);
      },function(e){
        /* a mensagem fica no chat de quem enviou, marcada como não enviada; a outra pessoa nunca a recebe */
        if(!box||!bolha.parentNode){if(box)box.appendChild(bolha);}
        recusar((e&&e.message)||'Não foi possível enviar.');
        var a=$('aviso');if(a)setTimeout(function(){a.style.display='none'},4500);
      });
    };
  })();

  /* 2) Cartão "Pergunte sobre este produto" em baixo, à espera de "Enviar" */
  if(!prod||!p.get('vendedor'))return;
  /* (12/12/2026) continua a tentar até 2 minutos: se a rede falhar ao buscar o produto, volta a pedir (antes desistia e o cartão não aparecia) */
  var tent=0,feito=false,aPedir=false;
  var t=setInterval(async function(){
    if(feito||++tent>300){clearInterval(t);return}
    if(aPedir||typeof conv==='undefined'||!conv||String(conv.vendedor_id)!==String(p.get('vendedor'))||typeof api!=='function'||!$('linha'))return;
    aPedir=true;
    try{
      var r=await api('products?select=id,name,price,currency,image_url,images,description&id=eq.'+encodeURIComponent(prod));
      var x=r&&r[0];if(!x){feito=true;return}
      var foto=x.image_url||'';
      var im=x.images;if(typeof im==='string'){try{im=JSON.parse(im)}catch(e){im=[]}}
      if(!foto&&Array.isArray(im)&&im.length)foto=typeof im[0]==='string'?im[0]:(im[0].url||'');
      var preco=Number(x.price||0).toLocaleString('pt-PT')+' '+(x.currency||'MZN');
      if(auto){
        /* vindo do carrinho: se o produto ainda não está na conversa, entra sozinho no início */
        var ja=await api('mensagens?select=id,dados&conversa_id=eq.'+conv.id);
        feito=true;
        var tem=(ja||[]).some(function(m){var dd=m.dados;if(typeof dd==='string'){try{dd=JSON.parse(dd)}catch(e){dd=null}}return dd&&dd.produto&&String(dd.produto.id)===String(prod)});
        if(tem)return;
        mostrarCartao(x,foto,preco);
        var bt=d.querySelector('#bb-pp .e');if(bt)bt.click();
        return;
      }
      feito=true;
      mostrarCartao(x,foto,preco);
    }catch(e){}
    finally{aPedir=false}
  },400);

  function mostrarCartao(x,foto,preco){
    var linha=$('linha');if(!linha||$('bb-pp'))return;
    var c=d.createElement('div');c.id='bb-pp';
    c.innerHTML='<button class="x" aria-label="Fechar">×</button><div class="t">Pergunte sobre este produto:</div>'+
      '<div class="l">'+(foto?'<img src="'+esc(foto)+'" alt="">':'<div class="sf"></div>')+
      '<div class="i"><b>'+esc(preco)+'</b><span>'+esc(x.name||'Produto')+'</span></div>'+
      '<button class="e">Enviar</button></div>';
    linha.parentNode.insertBefore(c,linha);
    function tirar(){if(c.parentNode)c.parentNode.removeChild(c);pendente=null}
    c.querySelector('.x').onclick=tirar;
    $('voltar').addEventListener('click',tirar);
    var b=c.querySelector('.e');
    pendente=function(){return b.onclick();};
    b.onclick=async function(){
      if(b.disabled)return;
      b.disabled=true;pendente=null;
      var ds=String(x.description||'').trim().slice(0,800);
      var dados={produto:{id:x.id,nome:x.name||'Produto',preco:preco}};if(ds)dados.produto.descricao=ds;
      try{
        try{
          await api('mensagens','POST',{conversa_id:conv.id,remetente_id:eu,tipo:'imagem',texto:'',anexo_url:foto||null,dados:dados});
        }catch(e1){
          if(foto)await api('mensagens','POST',{conversa_id:conv.id,remetente_id:eu,tipo:'imagem',texto:'',anexo_url:foto});
          await api('mensagens','POST',{conversa_id:conv.id,remetente_id:eu,tipo:'texto',
            texto:'🛍️ '+(x.name||'Produto')+' — '+preco+'\n'+location.origin+'/produto-bbabilonia.html?id='+x.id});
        }
        tirar();
        await window.carregar(true);
      }catch(e){alert(e.message);b.disabled=false}
    };
  }
})();
