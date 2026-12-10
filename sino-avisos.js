/* sino-avisos.js — BBabilônia
   Sino 🔔 com o número de avisos por ler. Toque → avisos.html.
   Fica dentro do menu de baixo (como no Alibaba), entre Carrinho e Meu Babilônia.
   Nas páginas sem menu de baixo continua o sino flutuante (só com sessão iniciada).
   Ao abrir avisos.html, os avisos ficam vistos e o número do sino desaparece;
   só volta a aparecer quando chegar um aviso novo.
   (06/11/2026) No subdomínio do vendedor (suppliers.bbabilonia.com) o sino leva a avisos-vendedor.html
   e a página de avisos do cliente passa para a do vendedor. Na loja (bbabilonia.com) fica tudo igual.
   (10/12/2026) As mensagens do chat já têm o seu número em "Chat"/Mensagens: o sino não as conta. */
(function(){
var d=document;
var VEND=/^suppliers\./i.test(location.hostname);
var PAGINA_AVISOS=VEND?"avisos-vendedor.html":"avisos.html";
if(VEND&&(location.pathname.split("/").pop()||"")==="avisos.html"){location.replace("avisos-vendedor.html"+location.hash);return;}
if(window.BBSino)return;window.BBSino=1;
var NAAVISOS=(location.pathname.split("/").pop()||"")==="avisos.html";
var URL_SB="https://dsfoqoeawvjafypycldz.supabase.co",CHAVE="sb_publishable_BN4NiVcDab9CqdTY_odgDA_uUOhjja0";
var KEY="sb-dsfoqoeawvjafypycldz-auth-token",btn=null,noMenu=false;

function sessao(){try{var s=JSON.parse(localStorage.getItem(KEY)||"null");return s&&s.access_token?s:null}catch(e){return null}}
async function token(){
  var s=sessao();if(!s)return null;
  if(!s.expires_at||s.expires_at*1000>Date.now()+30000)return s;
  if(window.supabase)return null; /* a própria página renova a sessão */
  try{
    var r=await fetch(URL_SB+"/auth/v1/token?grant_type=refresh_token",{method:"POST",
      headers:{apikey:CHAVE,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:s.refresh_token})});
    if(!r.ok)return null;
    var n=await r.json();if(!n.expires_at)n.expires_at=Math.floor(Date.now()/1000)+(n.expires_in||3600);
    localStorage.setItem(KEY,JSON.stringify(n));return n;
  }catch(e){return null}
}
var SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
function criarNoMenu(nav){
  btn=d.createElement("a");btn.href=PAGINA_AVISOS;btn.className="bb-av"+(NAAVISOS?" on":"");btn.setAttribute("aria-label","Avisos");
  btn.innerHTML='<span class="b">'+SVG+'</span><span class="n" style="display:none"></span>Avisos';
  var ult=nav.querySelector('a[href="conta.html"]');
  if(ult)nav.insertBefore(btn,ult);else nav.appendChild(btn);
  noMenu=true;
}
function criar(){
  var nav=d.querySelector(".bb-nav");
  if(nav){criarNoMenu(nav);return}
  if(NAAVISOS)return;
  var css=d.createElement("style");
  css.textContent=".bb-sino{position:fixed;right:14px;z-index:8999;width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;"+
   "background:linear-gradient(135deg,#10b981,#0ea5e9 60%,#2563eb);color:#fff;box-shadow:0 8px 20px #0ea5e966;text-decoration:none}"+
   ".bb-sino svg{width:26px;height:26px}"+
   ".bb-sino i{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;border-radius:11px;background:#ef4444;color:#fff;font:800 12px system-ui,sans-serif;font-style:normal;"+
   "display:flex;align-items:center;justify-content:center;padding:0 5px;border:2px solid #fff}";
  d.head.appendChild(css);
  btn=d.createElement("a");btn.className="bb-sino";btn.href=PAGINA_AVISOS;btn.setAttribute("aria-label","Avisos");btn.style.display="none";
  btn.innerHTML=SVG+'<i style="display:none"></i>';
  d.body.appendChild(btn);
}
function posicao(){btn.style.bottom=d.querySelector(".bb-nav")?"calc(98px + env(safe-area-inset-bottom,0px))":"calc(20px + env(safe-area-inset-bottom,0px))"}
/* (07/11/2026) só conta os avisos do lado deste domínio (lados.js) */
function carregaLado(){return new Promise(function(ok){if(window.BBLado)return ok();var x=d.querySelector('script[src*="lados.js"]');if(!x){x=d.createElement("script");x.src="lados.js?v=1";(d.head||d.documentElement).appendChild(x)}x.addEventListener("load",ok);x.addEventListener("error",ok);setTimeout(ok,4000)})}
function eMsg(a){return /^\s*(💬\s*)?nova(s)? mensage/i.test(a.titulo||'')||/(^|\/)(chat|chat-novo|chat-novo2|conversas)\.html|#mensagens/i.test(a.link||'')}
async function porLer(s){
  var r=await fetch(URL_SB+"/rest/v1/avisos?select=id,link,titulo&lido=not.is.true&limit=500&user_id=eq."+encodeURIComponent(s.user&&s.user.id||""),{headers:{apikey:CHAVE,Authorization:"Bearer "+s.access_token}});
  if(!r.ok)throw new Error("avisos");
  var l=await r.json();await carregaLado();
  l=(l||[]).filter(function(a){return!eMsg(a)});
  if(window.BBLado)l=await window.BBLado.filtrar(l,s.access_token);
  return l;
}
async function contar(){
  if(!btn)return;
  var s=await token();
  if(noMenu){if(!s||NAAVISOS)return}
  else{if(!s){btn.style.display=sessao()?btn.style.display:"none";return}
  btn.style.display="flex";posicao();}
  try{
    var n=(await porLer(s)).length,b=btn.querySelector(noMenu?".n":"i");
    b.textContent=n>99?"99+":n;b.style.display=n?"flex":"none";
  }catch(e){}
}
async function marcarVistos(){
  var s=await token();if(!s||!s.user)return;
  try{
    var ids=(await porLer(s)).map(function(a){return a.id});if(!ids.length)return;
    await fetch(URL_SB+"/rest/v1/avisos?user_id=eq."+encodeURIComponent(s.user.id)+"&id=in.("+ids.join(",")+")",
      {method:"PATCH",headers:{apikey:CHAVE,Authorization:"Bearer "+s.access_token,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({lido:true})});
  }catch(e){}
  var b=btn&&btn.querySelector(noMenu?".n":"i");if(b)b.style.display="none";
}
function iniciar(){criar();if(NAAVISOS)setTimeout(marcarVistos,2500);if(!btn)return;contar();setInterval(function(){if(!d.hidden)contar()},30000);d.addEventListener("visibilitychange",function(){if(!d.hidden)contar()})}
var esperas=0;
function arrancar(){if(window.BBPrefs&&!d.querySelector(".bb-nav")&&++esperas<30){setTimeout(arrancar,100);return}iniciar()}
if(d.body)arrancar();else d.addEventListener("DOMContentLoaded",arrancar);
})();
