// Liga o jogo ao sistema. No PC, window.PC vem do preload do Electron. No Android, window.COFRE vem da Activity, que também chama APP.voltar().
window.APP={voltar(){const q=x=>document.querySelector('#m:not([hidden]) '+x),b=q('[data-back]');if(b){b.click();return 1}if(q('.ver'))return 0;const e={key:'Escape',code:'Escape',bubbles:true,cancelable:true};dispatchEvent(new KeyboardEvent('keydown',e));dispatchEvent(new KeyboardEvent('keyup',e));return 1}};
addEventListener('beforeunload',()=>{try{if(playing)save()}catch(e){}});
// avisa a casca que esta versão abriu direito. Sem este aviso, na próxima vez ela volta para a versão anterior
addEventListener('load',()=>setTimeout(()=>{try{if(last>0){/* last é o relógio do laço do jogo: só anda se o código inteiro rodou */window.PC&&PC.pronto&&PC.pronto();window.COFRE&&COFRE.pronto()}}catch(e){}},1500));
// Android: cópia dos saves fora da página, para uma atualização nunca deixá-los para trás
if(window.COFRE)try{const T='morphelia_cofre',todos=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o},g=JSON.parse(COFRE.le()||'null');
if(g&&+g[T]>+(localStorage.getItem(T)||0))for(const k in g)localStorage.setItem(k,g[k]);
let ult='';const guarda=()=>{try{const o=todos();delete o[T];const j=JSON.stringify(o);if(j==ult||j=='{}')return;ult=j;const n=String(Date.now());localStorage.setItem(T,n);o[T]=n;COFRE.guarda(JSON.stringify(o))}catch(e){}};
setInterval(guarda,15000);setTimeout(guarda,3000);document.addEventListener('visibilitychange',()=>{if(document.hidden)guarda()})}catch(e){}
{let cheia=false;const D=(k,f)=>Object.defineProperty(document,k,{get:f,configurable:true});
if(window.PC){APP.sair=()=>PC.sair();D('fullscreenEnabled',()=>true);D('fullscreenElement',()=>cheia?document.documentElement:null);
Element.prototype.requestFullscreen=async()=>PC.tela(true);document.exitFullscreen=async()=>PC.tela(false);
PC.mudou(v=>{cheia=v;document.dispatchEvent(new Event('fullscreenchange'))})}
else D('fullscreenEnabled',()=>false)}
