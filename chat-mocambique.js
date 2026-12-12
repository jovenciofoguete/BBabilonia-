/* chat-mocambique.js — BBabilônia (14/11/2026; 23/11/2026)
   Corre dentro do chat.html (carregado pelo chat-novo.html).
   Por enquanto, quando o fornecedor tem a loja em Moçambique e o cliente está em Moçambique:
   - o cliente não vê "Compartilhar endereço de entrega";
   - o fornecedor não vê "💳 Criar link de pagamento".
   A base de dados (PARTE10.sql) também bloqueia, mesmo que alguém tente por fora.
   (23/11/2026) "Compartilhar endereço de entrega" fica escondido enquanto se confirma a regra
   (e se a confirmação falhar): só aparece depois de confirmado que NÃO é loja MZ + cliente MZ.
   Não mexe em mais nada: texto, fotos, vídeos e cartões de produto continuam.
   (06/12/2026) O fornecedor de Moçambique já pode criar link de pagamento (recebe por M-Pesa ou banco).
   (10/12/2026) O carrinho já não paga: a nota manda pagar pelo link de pagamento da loja.
   (12/12/2026) Já não há nota fixa por cima da caixa: o aviso do transporte e da taxa de serviço aparece no chat do cliente,
   logo por baixo de cada cartão de produto que ele envia (só ele vê; não é uma mensagem guardada). */
(function(){
  var d=document;
  if(typeof api!=='function')return;
  var css=d.createElement('style');
  css.textContent=
    'body.bb-mz #partilhar{display:none!important}'+
    'body.bb-mzver #partilhar{display:none!important}'+
    '#bb-mz-nota{display:none!important}'+
    '.bb-mz-av{align-self:flex-end;margin:2px 0 8px auto;max-width:74%;font-size:10px;line-height:1.28;font-weight:600;color:#083344;background:#ecfeff;border-radius:6px;padding:3px 6px;clear:both}'+
    'body.bb-mz #bb-mz-nota{display:block}#bb-mz-nota:empty{display:none!important}';
  d.head.appendChild(css);
  d.body.classList.add('bb-mzver');
  var nota=d.createElement('div');nota.id='bb-mz-nota';
  var rod=d.getElementById('rodape');if(rod)rod.insertBefore(nota,rod.firstChild);

  var cache={},atual=null,erroEm=0,avisoOn=false;
  var AVISO='🇲🇿 O preço do produto não inclui o transporte até à sua cidade. A BBabilônia cobra 100 a 200 MT de serviço para inspecionar o produto na loja (qualidade, defeito ou falsificação) antes da entrega. Na mesma província paga só a taxa de serviço de inspeção, e levanta o seu pacote no escritório da BBabilônia na sua cidade ou paga a entrega domiciliar.';
  /* por baixo de cada cartão de produto enviado pelo cliente */
  function avisos(){
    var box=d.getElementById('msgs');if(!box)return;
    if(!avisoOn){[].slice.call(box.querySelectorAll('.bb-mz-av')).forEach(function(a){a.parentNode.removeChild(a)});return;}
    [].slice.call(box.querySelectorAll('.m.eu')).forEach(function(m){
      if(!m.querySelector('.bb-pc'))return;
      var n=m.nextElementSibling;if(n&&n.className==='bb-mz-av')return;
      var a=d.createElement('div');a.className='bb-mz-av';a.textContent=AVISO;m.parentNode.insertBefore(a,m.nextSibling);
    });
  }
  (function(){var box=d.getElementById('msgs');if(box&&window.MutationObserver)new MutationObserver(function(){if(avisoOn)avisos()}).observe(box,{childList:true});})();
  function aplicar(mz,souCliente){
    d.body.classList.remove('bb-mzver');
    d.body.classList.toggle('bb-mz',!!mz);
    nota.textContent='';
    avisoOn=!!(mz&&souCliente);avisos();
  }
  async function ver(){
    var c=(typeof conv!=='undefined')?conv:null;
    if(!c||!c.id){if(atual!==null){atual=null;d.body.classList.remove('bb-mz');d.body.classList.add('bb-mzver');nota.textContent=''}return}
    var souCliente=String(c.cliente_id)===String(typeof eu!=='undefined'?eu:'');
    if(c.id in cache){aplicar(cache[c.id],souCliente);atual=c.id;return}
    if(atual==='a-ver:'+c.id)return;
    if(erroEm&&Date.now()-erroEm<5000)return;      /* falhou há pouco: tenta de novo daqui a 5 s, com o botão escondido */
    atual='a-ver:'+c.id;
    d.body.classList.add('bb-mzver');
    try{
      var r=await api('rpc/bb_conversa_mz','POST',{p_conversa:c.id});
      cache[c.id]=r===true;erroEm=0;
    }catch(e){erroEm=Date.now();atual=null;return}
    atual=c.id;
    aplicar(cache[c.id],souCliente);
  }
  window.BBMzRever=function(){cache={};atual=null;erroEm=0;ver()};  /* o cliente escolheu o país: voltar a perguntar (pais-cliente.js) */
  setInterval(ver,500);ver();
})();
