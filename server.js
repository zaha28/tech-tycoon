// Tech Tycoon 3D — сервер: регистрация/вход с кодом на почту, облачное сохранение в Firebase Firestore. Без зависимостей (Node 18+).
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const E=process.env,PORT=E.PORT||3000,SECRET=E.SECRET||'change-me-please',PUB=path.join(__dirname,'public');
/* ---------- Хранилище: Firestore (если задан ключ) или локальный файл (для проверки на компьютере) ---------- */
function readSA(){const raw=(E.FIREBASE_SERVICE_ACCOUNT||E.FIREBASE_SERVICE_ACCOUNT_B64||'').trim();if(!raw)return null;
  try{return JSON.parse(raw)}catch(e){}try{return JSON.parse(Buffer.from(raw,'base64').toString())}catch(e){console.error('❌ FIREBASE_SERVICE_ACCOUNT: неверный формат (нужен весь JSON-файл ключа)');return null}}
const SA=readSA();
const TOKEN_URL=E.TOKEN_URL_OVERRIDE||'https://oauth2.googleapis.com/token',FS=E.FIRESTORE_URL_OVERRIDE||'https://firestore.googleapis.com';
let tk={t:'',x:0};
async function token(){
  if(Date.now()<tk.x)return tk.t;
  const n=Math.floor(Date.now()/1e3),b=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
  const u=b({alg:'RS256',typ:'JWT'})+'.'+b({iss:SA.client_email,scope:'https://www.googleapis.com/auth/datastore',aud:TOKEN_URL,iat:n,exp:n+3600});
  const sig=crypto.createSign('RSA-SHA256').update(u).sign(SA.private_key.replace(/\\n/g,'\n'),'base64url');
  const r=await fetch(TOKEN_URL,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type='+encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')+'&assertion='+u+'.'+sig});
  const j=await r.json();if(!r.ok)throw new Error('Google auth: '+JSON.stringify(j));
  tk={t:j.access_token,x:Date.now()+(j.expires_in-120)*1e3};return tk.t;
}
const docUrl=(em,col)=>`${FS}/v1/projects/${SA.project_id}/databases/(default)/documents/${col==='co'?'companies':'users'}/${col==='co'?em:crypto.createHash('sha256').update(em).digest('hex')}`;
let U={};const DB=path.join(E.DATA_DIR||__dirname,'users.json');let C={};const DBC=path.join(E.DATA_DIR||__dirname,'companies.json');try{C=JSON.parse(fs.readFileSync(DBC,'utf8'))}catch(e){}
const sv=()=>{try{fs.writeFileSync(DB,JSON.stringify(U));fs.writeFileSync(DBC,JSON.stringify(C))}catch(e){console.error(e)}};
const store=SA?{
  async get(em,col){const r=await fetch(docUrl(em,col),{headers:{Authorization:'Bearer '+await token()}});if(r.status===404)return null;
    if(!r.ok)throw new Error('Firestore get '+r.status+' '+await r.text());return JSON.parse((await r.json()).fields.json.stringValue)},
  async del(em,col){const r=await fetch(docUrl(em,col),{method:'DELETE',headers:{Authorization:'Bearer '+await token()}});if(!r.ok&&r.status!==404)throw new Error('Firestore del '+r.status)},
  async put(em,u,col){const r=await fetch(docUrl(em,col),{method:'PATCH',headers:{Authorization:'Bearer '+await token(),'Content-Type':'application/json'},
    body:JSON.stringify({fields:{email:{stringValue:em},json:{stringValue:JSON.stringify(u)}}})});
    if(!r.ok)throw new Error('Firestore put '+r.status+' '+await r.text())}
}:(()=>{try{U=JSON.parse(fs.readFileSync(DB,'utf8'))}catch(e){}
  return {async get(em,col){return (col==='co'?C:U)[em]||null},async put(em,u,col){(col==='co'?C:U)[em]=u;sv()},async del(em,col){delete (col==='co'?C:U)[em];sv()}}})();
/* ---------- Версия сборки (для автообновления в приложениях) ---------- */
const VER=(()=>{const h=crypto.createHash('sha256');const walk=d=>fs.readdirSync(d).sort().forEach(f=>{const p=path.join(d,f);fs.statSync(p).isDirectory()?walk(p):h.update(f).update(fs.readFileSync(p))});try{walk(PUB)}catch(e){}return h.digest('hex')})();
/* ---------- Безопасность ---------- */
const hh=s=>crypto.createHash('sha256').update(SECRET+s).digest('hex');
const hpw=(p,s)=>crypto.scryptSync(p,s,32).toString('hex');
const hmac=b=>crypto.createHmac('sha256',SECRET).update(b).digest('base64url');
const tokMake=e=>{const b=Buffer.from(e+'|'+(Date.now()+30*864e5)).toString('base64url');return b+'.'+hmac(b)};
const tokRead=t=>{try{const[b,s]=t.split('.');if(s!==hmac(b))return null;const[e,x]=Buffer.from(b,'base64url').toString().split('|');return +x>Date.now()?e:null}catch(e){return null}};
const hits={};const limited=(k,max)=>{const n=Date.now(),a=(hits[k]=(hits[k]||[]).filter(t=>n-t<6e4));a.push(n);return a.length>max};
/* ---------- Почта ---------- */
async function mail(to,code){
  const html=`<div style="font-family:Arial;text-align:center"><h2>Tech Tycoon 3D</h2><p>Ваш код подтверждения:</p><p style="font-size:36px;letter-spacing:8px;font-weight:bold">${code}</p><p>Код действует 10 минут. Если это были не вы — просто игнорируйте письмо.</p></div>`,subject='Код подтверждения Tech Tycoon: '+code;
  try{
    if(E.BREVO_API_KEY){const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':E.BREVO_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'Tech Tycoon',email:E.SENDER_EMAIL},to:[{email:to}],subject,htmlContent:html})});if(!r.ok)console.error('brevo',r.status,await r.text());return r.ok}
    if(E.RESEND_API_KEY){const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+E.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:E.MAIL_FROM||'Tech Tycoon <onboarding@resend.dev>',to:[to],subject,html})});if(!r.ok)console.error('resend',r.status,await r.text());return r.ok}
    console.log('[DEV, почта не настроена] код для',to,':',code);return true;
  }catch(e){console.error(e);return false}
}
async function sendCode(u,email){
  if(u.last&&Date.now()-u.last<6e4)return 'Подождите минуту перед повторной отправкой кода.';
  const c=String(crypto.randomInt(0,1e6)).padStart(6,'0');u.code=hh(email+c);u.exp=Date.now()+6e5;u.tries=0;u.last=Date.now();await store.put(email,u);
  return (await mail(email,c))?null:'Не удалось отправить письмо. Попробуйте позже.';
}
/* ---------- Совместные компании ---------- */
const CC={},PRES={},dirtyCo=new Set();
const clean=o=>JSON.parse(JSON.stringify(o),(k,v)=>(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v);
async function coGet(id){if(!id)return null;if(CC[id])return CC[id];const c=await store.get(id,'co');if(c)CC[id]=c;return c}
const flushCo=async()=>{for(const id of [...dirtyCo]){dirtyCo.delete(id);try{if(CC[id])await store.put(id,CC[id],'co')}catch(e){console.error('co save',e.message);dirtyCo.add(id)}}};
setInterval(flushCo,5000);
process.on('SIGTERM',async()=>{await flushCo();process.exit(0)});
const PK=new Set(['name','color','slogan','speed','cur','hist','+money','+fans','+rep','+rp','+week','~staff','~res','prods']);
function ap(st,p){for(const k in p){if(!PK.has(k))continue;const v=p[k];
  if(k==='prods'){const pr=st.prods=st.prods||[];Object.keys(v.mod||{}).forEach(i=>{if(pr[i])Object.assign(pr[i],v.mod[i])});(v.add||[]).slice(0,5).forEach(x=>pr.push(x))}
  else if(k[0]==='+'){const q=k.slice(1);st[q]=(+st[q]||0)+(+v||0)}
  else if(k[0]==='~'){const q=k.slice(1);st[q]=Object.assign(st[q]||{},v)}
  else st[k]=v}}
/* ---------- Сервер ---------- */
const J=(res,c,o)=>{res.writeHead(c,{'Content-Type':'application/json'});res.end(JSON.stringify(o))};
const mime={'.html':'text/html;charset=utf-8','.txt':'text/plain','.xml':'application/xml','.png':'image/png','.ico':'image/x-icon','.js':'text/javascript','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
  const ip=(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();
  if(req.url.startsWith('/api/')){
    let body='';req.on('data',d=>{body+=d;if(body.length>2e6)req.destroy()});
    req.on('end',async()=>{try{
      if(limited(ip,300))return J(res,429,{error:'Слишком много запросов. Подождите минуту.'});
      const ep=req.url.slice(5).split('?')[0];let b={};try{b=JSON.parse(body||'{}')}catch(e){}
      if(ep==='version')return J(res,200,{v:VER});
      const email=String(b.email||'').trim().toLowerCase(),pw=String(b.password||''),auth=tokRead((req.headers.authorization||'').slice(7));
      const okE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)&&email.length<=100;
      if(ep==='register'){
        const nick=String(b.nick||'').trim();
        if(!okE)return J(res,400,{error:'Введите корректную почту.'});
        if(nick.length<2||nick.length>20)return J(res,400,{error:'Ник должен быть от 2 до 20 символов.'});
        if(pw.length<6||pw.length>100)return J(res,400,{error:'Пароль должен быть не короче 6 символов.'});
        const ex=await store.get(email);if(ex&&ex.ok)return J(res,409,{error:'Эта почта уже зарегистрирована. Нажмите «У меня есть аккаунт».'});
        const salt=crypto.randomBytes(8).toString('hex'),u={nick,salt,pw:hpw(pw,salt),ok:false,data:null,last:ex?ex.last:0};
        const err=await sendCode(u,email);return err?J(res,429,{error:err}):J(res,200,{ok:true});
      }
      if(ep==='login'){
        const u=await store.get(email);
        if(!u||!u.ok||u.pw!==hpw(pw,u.salt))return J(res,401,{error:'Неверная почта или пароль.'});
        const err=await sendCode(u,email);return err?J(res,429,{error:err}):J(res,200,{ok:true});
      }
      if(ep==='resend'){const u=await store.get(email);if(!u)return J(res,404,{error:'Аккаунт не найден.'});const err=await sendCode(u,email);return err?J(res,429,{error:err}):J(res,200,{ok:true})}
      if(ep==='verify'){
        const u=await store.get(email),code=String(b.code||'').trim();
        if(!u||!u.code)return J(res,400,{error:'Сначала запросите код.'});
        if(Date.now()>u.exp)return J(res,400,{error:'Код истёк. Нажмите «Отправить снова».'});
        if(u.tries>=5)return J(res,429,{error:'Слишком много попыток. Запросите новый код.'});
        u.tries++;if(hh(email+code)!==u.code){await store.put(email,u);return J(res,400,{error:'Неверный код.'})}
        u.ok=true;u.code=null;await store.put(email,u);return J(res,200,{token:tokMake(email),nick:u.nick});
      }
      if(!auth)return J(res,401,{error:'Нужно войти.'});
      const u=await store.get(auth);if(!u)return J(res,401,{error:'Нужно войти.'});
      if(ep==='me')return J(res,200,{email:auth,nick:u.nick});
      if(ep==='delete'){if(u.pw!==hpw(pw,u.salt))return J(res,401,{error:'Неверный пароль.'});await store.del(auth);return J(res,200,{ok:true})}
      if(ep.startsWith('co/')){
        const code=String(b.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
        if(ep==='co/create'){let id;do{id=Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[crypto.randomInt(0,32)]).join('')}while(await coGet(id));
          const st=b.state&&typeof b.state==='object'?clean(b.state):null;if(!st)return J(res,400,{error:'Нет данных компании.'});
          CC[id]={id,owner:auth,members:{[auth]:u.nick},state:st,ver:1,msgs:[]};dirtyCo.add(id);u.cos=(u.cos||[]).concat(id);await store.put(auth,u);return J(res,200,{code:id})}
        if(ep==='co/list'){const out=[];for(const c of (u.cos||[])){const co=await coGet(c);if(co&&co.members[auth])out.push({code:c,name:co.state&&co.state.name,members:Object.values(co.members)})}return J(res,200,{list:out})}
        const co=await coGet(code);if(!co)return J(res,404,{error:'Компания с таким кодом не найдена.'});
        if(ep==='co/join'){if(!co.members[auth]){if(Object.keys(co.members).length>=4)return J(res,409,{error:'В компании уже 4 игрока.'});co.members[auth]=u.nick;dirtyCo.add(code)}
          if(!(u.cos||[]).includes(code)){u.cos=(u.cos||[]).concat(code);await store.put(auth,u)}return J(res,200,{code})}
        if(!co.members[auth])return J(res,403,{error:'Вы не участник этой компании.'});
        if(ep==='co/say'){const t=String(b.text||'').trim().slice(0,200);if(t){co.msgs.push({n:u.nick,t,ts:Date.now()});if(co.msgs.length>30)co.msgs.shift();dirtyCo.add(code)}return J(res,200,{ok:true})}
        if(ep==='co/leave'){delete co.members[auth];u.cos=(u.cos||[]).filter(x=>x!==code);await store.put(auth,u);
          if(!Object.keys(co.members).length){delete CC[code];dirtyCo.delete(code);await store.del(code,'co')}else dirtyCo.add(code);return J(res,200,{ok:true})}
        if(ep==='co/sync'){const now=Date.now(),pr=PRES[code]=PRES[code]||{},me=b.me||{};pr[auth]={t:now,x:+me.x||0,z:+me.z||0,yaw:+me.yaw||0,w:me.w?1:0};
          let ch=false;const pt=b.patch&&typeof b.patch==='object'?clean(b.patch):null;
          if(pt&&Object.keys(pt).length&&co.state){ap(co.state,pt);co.ver++;ch=true;dirtyCo.add(code)}
          const on=e=>pr[e]&&now-pr[e].t<8000,lead=Object.keys(co.members).filter(on).sort()[0];
          const members=Object.keys(co.members).map(e=>({n:co.members[e],on:!!on(e),me:e===auth,lead:e===lead,p:on(e)?{x:pr[e].x,z:pr[e].z,yaw:pr[e].yaw,w:pr[e].w}:null}));
          const out={ver:co.ver,members,msgs:co.msgs.slice(-15)};if(ch||b.ver!==co.ver)out.state=co.state;return J(res,200,out)}
        return J(res,404,{error:'Не найдено'})}
      if(ep==='save'){u.data=b.data||null;await store.put(auth,u);return J(res,200,{ok:true})}
      if(ep==='load')return J(res,200,{data:u.data||null});
      J(res,404,{error:'Не найдено'});
    }catch(e){console.error(e);J(res,500,{error:'Ошибка сервера'})}});
    return;
  }
  let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';
  const f=path.join(PUB,p);
  if(!f.startsWith(PUB)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('404')}
  res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(f).pipe(res);
}).listen(PORT,()=>{console.log('Сервер запущен: http://localhost:'+PORT);
  if(SA)token().then(()=>console.log('✅ Firebase Firestore подключён, проект: '+SA.project_id)).catch(e=>console.error('❌ Firebase не подключился:',e.message));
  else console.log('⚠️ Ключ Firebase не задан — аккаунты хранятся в локальном файле users.json (на Render он стирается!)')});
