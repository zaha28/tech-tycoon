const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('ttSetup',{save:u=>ipcRenderer.invoke('save-site',u)});
