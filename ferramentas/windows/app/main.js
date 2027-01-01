const{app,BrowserWindow,Menu,protocol,ipcMain,session,net,shell,dialog}=require('electron'),fs=require('fs'),path=require('path');
// Endereço próprio e fixo: os saves ficam ligados a ele. NÃO mudar, senão os saves somem.
protocol.registerSchemesAsPrivileged([{scheme:'morphelia',privileges:{standard:true,secure:true}}]);
// Sem isto, a ferramenta de captura do Windows, ao cobrir a tela, faz o jogo achar que foi escondido
app.commandLine.appendSwitch('disable-features','CalculateNativeWinOcclusion');
const URL_='morphelia://jogo/jogo.html',ESPERA_='morphelia://jogo/espera.html',PAGINA='https://github.com/joaovfa19/Morphelia/releases/latest';let win,jogo=null;
const cfg=()=>path.join(app.getPath('userData'),'janela.json');
const le=()=>{try{return JSON.parse(fs.readFileSync(cfg(),'utf8'))}catch(e){return{cheia:true}}};
const LG={pt:['Procurando atualização','Baixando a versão ','Há um programa Morphelia novo','A versão nova precisa do instalador novo. Seus saves continuam. Abrir a página para baixar?','Abrir','Agora não'],es:['Buscando actualización','Descargando la versión ','Hay un programa Morphelia nuevo','La versión nueva necesita el instalador nuevo. Tus partidas se conservan. ¿Abrir la página para descargarlo?','Abrir','Ahora no'],fr:['Recherche de mise à jour','Téléchargement de la version ','Un nouveau programme Morphelia est disponible','La nouvelle version a besoin du nouvel installateur. Tes sauvegardes sont conservées. Ouvrir la page pour le télécharger ?','Ouvrir','Pas maintenant'],en:['Looking for an update','Downloading version ','A new Morphelia program is available','The new version needs the new installer. Your saves are kept. Open the page to download it?','Open','Not now']};
const espera=tx=>`<!doctype html><meta charset="utf-8"><title>Morphelia</title><style>html,body{height:100%;margin:0;background:#000;color:#8c8c8c;cursor:none;font:16px monospace}body{display:grid;place-content:center;justify-items:center;gap:22px}svg{width:66px;animation:b 1s steps(3) infinite}@keyframes b{30%{transform:scale(1.15)}}</style><svg viewBox="0 0 11 10" shape-rendering="crispEdges" fill="#e0202c"><path d="M1 1h3v1h1v1h1V2h1V1h3v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1z"/></svg><div id="t">${tx}</div>`;
if(!app.requestSingleInstanceLock())app.quit();
else{
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.whenReady().then(async()=>{
Menu.setApplicationMenu(null);const lg=LG[(app.getLocale()||'en').slice(0,2)]||LG.en;
const At=require('./atualiza.js')({dir:path.join(app.getPath('userData'),'atualizacao'),embutido:path.join(__dirname,'jogo.html'),versao:require('./package.json').version,busca:(u,o)=>net.fetch(u,o),...(process.env.MORPHELIA_FONTE&&!app.isPackaged?{fonte:process.env.MORPHELIA_FONTE}:{})});
const pg=(b,s=200)=>new Response(b,{status:s,headers:{'content-type':'text/html; charset=utf-8'}});
protocol.handle('morphelia',r=>{const u=r.url.split(/[?#]/)[0];return u==URL_&&jogo?pg(jogo):u==ESPERA_?pg(espera(lg[0])):pg('',404)});
session.defaultSession.setPermissionRequestHandler((w,p,cb)=>cb(false));
win=new BrowserWindow({width:1280,height:720,minWidth:640,minHeight:360,backgroundColor:'#000',title:'Morphelia',icon:path.join(__dirname,process.platform=='win32'?'icone.ico':'icone.png'),fullscreen:le().cheia,show:false,webPreferences:{preload:path.join(__dirname,'preload.js'),sandbox:true,spellcheck:false,contextIsolation:true,autoplayPolicy:'no-user-gesture-required'}});
// a página do jogo não acessa a internet: só a casca, e só para procurar atualização
win.webContents.session.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(d,cb)=>cb({cancel:d.webContentsId!=null}));
const avisa=()=>{const v=win.isFullScreen();win.webContents.send('cheia',v);try{fs.writeFileSync(cfg(),JSON.stringify({cheia:v}))}catch(e){}};
win.on('enter-full-screen',avisa);win.on('leave-full-screen',avisa);win.webContents.on('did-finish-load',()=>win.webContents.send('cheia',win.isFullScreen()));
win.once('ready-to-show',()=>win.show());
win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());
win.webContents.on('before-input-event',(e,i)=>{if(i.type=='keyDown'&&!i.isAutoRepeat&&(i.key=='F11'||i.key=='Enter'&&i.alt)){e.preventDefault();win.setFullScreen(!win.isFullScreen())}
// PrtScn: se nenhuma ferramenta de captura abriu em meio segundo, abre a do Windows
if(i.type=='keyUp'&&i.key=='PrintScreen'&&process.platform=='win32')setTimeout(()=>{if(win&&win.isFocused())shell.openExternal('ms-screenclip:').catch(()=>{})},500)});
ipcMain.handle('tela',(_,v)=>win.setFullScreen(v));ipcMain.on('sair',()=>win.close());ipcMain.on('pronto',()=>At.pronto());
// Procura a versão nova antes de abrir. Sem internet ou com internet lenta, abre a que já tem em 3 segundos, e a nova fica para a próxima vez
win.loadURL(ESPERA_);let baixando=false,fim=false;const abre=()=>{if(fim)return;fim=true;jogo=At.abre().b;win.loadURL(URL_)};
const T=setTimeout(()=>{if(!baixando)abre()},3000),T2=setTimeout(abre,25000);
At.procura(v=>{baixando=true;if(!fim)win.webContents.executeJavaScript(`document.getElementById('t').textContent=${JSON.stringify(lg[1]+v)}`).catch(()=>{})}).then(r=>{if(r.casca&&win)dialog.showMessageBox(win,{type:'info',title:'Morphelia',message:lg[2],detail:lg[3],buttons:[lg[4],lg[5]],defaultId:0,cancelId:1}).then(q=>{if(!q.response)shell.openExternal(PAGINA)})}).catch(()=>{}).finally(()=>{clearTimeout(T);clearTimeout(T2);abre()});
});
app.on('window-all-closed',()=>{session.defaultSession.flushStorageData();app.quit()})}
