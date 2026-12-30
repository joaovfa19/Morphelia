const{contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('PC',{sair:()=>ipcRenderer.send('sair'),pronto:()=>ipcRenderer.send('pronto'),tela:v=>ipcRenderer.invoke('tela',!!v),mudou:f=>ipcRenderer.on('cheia',(_,v)=>f(v))});
