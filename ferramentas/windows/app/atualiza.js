// Atualização automática: o jogo é um arquivo só, então a casca baixa o arquivo novo, confere e usa. Não precisa reinstalar.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const FONTE='https://raw.githubusercontent.com/joaovfa19/Morphelia/main/atualizacao/',CASCA=1,MAX=40e6;
const maior=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++)if((x[i]||0)!=(y[i]||0))return(x[i]||0)>(y[i]||0);return false};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
module.exports=({dir,embutido,versao,busca,fonte=FONTE})=>{
const F=n=>path.join(dir,n),le=(n,d)=>{try{return JSON.parse(fs.readFileSync(F(n),'utf8'))}catch(e){return d}},grava=(n,v)=>{try{fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(F(n)+'.tmp',v);fs.renameSync(F(n)+'.tmp',F(n));return true}catch(e){return false}};
// uma versão baixada que não chegou a abrir direito duas vezes seguidas não é usada de novo
const t=le('tentando.json',null);if(t&&t.n>1){const r=le('ruins.json',[]);if(!r.includes(t.sha256))r.push(t.sha256);grava('ruins.json',JSON.stringify(r.slice(-20)));fs.rmSync(F('tentando.json'),{force:true})}
const baixada=()=>{const v=le('atual.json',null);if(!v||!maior(v.versao,versao)||le('ruins.json',[]).includes(v.sha256))return null;try{const b=fs.readFileSync(F('jogo.html'));return sha(b)==v.sha256?{...v,b}:null}catch(e){return null}};
return{casca:CASCA,
// o que abrir agora
abre(){const v=baixada();if(!v)return{versao,b:fs.readFileSync(embutido)};const k=le('tentando.json',null);grava('tentando.json',JSON.stringify({sha256:v.sha256,n:k&&k.sha256==v.sha256?k.n+1:1}));return v},
pronto(){fs.rmSync(F('tentando.json'),{force:true})},
// procura, baixa e guarda. Devolve {nova} quando há versão nova pronta, {casca} quando o próprio programa precisa ser trocado
async procura(avisa){const pega=async(u,ms)=>{const c=new AbortController(),T=setTimeout(()=>c.abort(),ms);try{const r=await busca(u,{signal:c.signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return Buffer.from(await r.arrayBuffer())}finally{clearTimeout(T)}};
const v=JSON.parse((await pega(fonte+'versao.json',8000)).toString('utf8')),b=baixada(),atual=b?b.versao:versao;
if(!/^\d+\.\d+\.\d+$/.test(v.versao)||!/^[\w.-]+$/.test(v.arquivo)||!/^[0-9a-f]{64}$/.test(v.sha256))throw Error('versao.json inválido');
if(!maior(v.versao,atual)||le('ruins.json',[]).includes(v.sha256))return{};if((v.casca||1)>CASCA)return{casca:v.versao};
avisa&&avisa(v.versao);const h=zlib.gunzipSync(await pega(fonte+v.arquivo,120000),{maxOutputLength:MAX});if(sha(h)!=v.sha256)throw Error('arquivo não confere');
if(!grava('jogo.html',h)||!grava('atual.json',JSON.stringify({versao:v.versao,sha256:v.sha256})))throw Error('sem espaço');return{nova:v.versao}}}};
module.exports.maior=maior;
