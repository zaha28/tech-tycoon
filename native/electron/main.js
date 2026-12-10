// Tech Tycoon 3D — оболочка для Windows/Mac/Linux. Открывает сайт игры, поэтому обновления приходят сами.
const {app,BrowserWindow,shell,Menu,ipcMain}=require('electron');
const path=require('path'),fs=require('fs');
let cfg={url:''};try{cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'config.json'),'utf8'))}catch(e){}
const isOk=u=>/^https:\/\//.test(u)&&u.indexOf('YOUR-DOMAIN')<0;
const clean=u=>String(u||'').trim().replace(/\/+$/,'').replace(/\/play\.html$/,'');
let BASE=clean(cfg.url);
// если адрес не вшит при сборке, берём тот, что игрок ввёл при первом запуске
const SF=()=>path.join(app.getPath('userData'),'site.json');
if(!isOk(BASE)){try{BASE=clean(JSON.parse(fs.readFileSync(SF(),'utf8')).url)}catch(e){}}
let GAME=BASE+'/play.html';
let okUrl=isOk(BASE);
if(!app.requestSingleInstanceLock()){app.quit()}
let win=null;
function setup(){win.loadFile(path.join(__dirname,'setup.html'))}
ipcMain.handle('save-site',(e,u)=>{u=clean(u);if(!isOk(u))return false;BASE=u;GAME=u+'/play.html';okUrl=true;try{fs.writeFileSync(SF(),JSON.stringify({url:u}))}catch(x){}win.loadURL(GAME);return true});
function offline(){win.loadFile(path.join(__dirname,'offline.html'),{hash:encodeURIComponent(okUrl?GAME:'')})}
function create(){
  Menu.setApplicationMenu(null);
  win=new BrowserWindow({width:1280,height:800,minWidth:900,minHeight:600,backgroundColor:'#0d1117',title:'Tech Tycoon 3D',autoHideMenuBar:true,
    icon:path.join(__dirname,'icon.png'),webPreferences:{contextIsolation:true,sandbox:true,nodeIntegration:false,preload:path.join(__dirname,'preload.js')}});
  // метка для игры: в этой версии кнопки «Установить приложение» и «Скачать для ПК» скрыты
  win.webContents.setUserAgent(win.webContents.getUserAgent()+' TechTycoonDesktop/'+app.getVersion());
  win.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return {action:'deny'}});
  win.webContents.on('will-navigate',(e,url)=>{if(okUrl&&url.indexOf(BASE)!==0&&url.indexOf('file:')!==0){e.preventDefault();if(/^https?:/.test(url))shell.openExternal(url)}});
  win.webContents.on('did-fail-load',(e,code,desc,url,main)=>{if(main&&code!==-3)offline()});
  win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){win.setFullScreen(!win.isFullScreen());e.preventDefault()}});
  if(okUrl)win.loadURL(GAME);else setup();
}
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.whenReady().then(create);
app.on('window-all-closed',()=>app.quit());
