const {app,BrowserWindow,Menu,shell}=require('electron'),path=require('path');
const cfg=require('./config.json'),URL0=String(cfg.url).replace(/\/$/,'')+'/play.html';
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
function create(){
  const w=new BrowserWindow({width:1280,height:800,minWidth:800,minHeight:560,backgroundColor:'#0d1117',title:'Tech Tycoon 3D',icon:path.join(__dirname,'icon.png'),autoHideMenuBar:true,webPreferences:{contextIsolation:true,sandbox:true}});
  Menu.setApplicationMenu(null);
  w.webContents.setWindowOpenHandler(({url})=>{shell.openExternal(url);return {action:'deny'}});
  w.webContents.on('did-fail-load',(e,code,desc,url,main)=>{if(main&&code!==-3)w.loadFile(path.join(__dirname,'offline.html'),{query:{url:URL0}})});
  w.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11')w.setFullScreen(!w.isFullScreen())});
  w.loadURL(URL0);
}
app.whenReady().then(create);
app.on('window-all-closed',()=>app.quit());
