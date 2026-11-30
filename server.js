// Tech Tycoon 3D — сервер: регистрация/вход с кодом на почту, облачное сохранение. Без зависимостей (Node 18+).
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const E=process.env,PORT=E.PORT||3000,SECRET=E.SECRET||'change-me-please',PUB=path.join(__dirname,'public');
const DB=path.join(E.DATA_DIR||__dirname,'users.json');
let U={};try{U=JSON.parse(fs.readFileSync(DB,'utf8'))}catch(e){}
const persist=()=>{try{fs.writeFileSync(DB,JSON.stringify(U))}catch(e){console.error(e)}};
const hh=s=>crypto.createHash('sha256').update(SECRET+s).digest('hex');
const hpw=(p,s)=>crypto.scryptSync(p,s,32).toString('hex');
const hmac=b=>crypto.createHmac('sha256',SECRET).update(b).digest('base64url');
const tokMake=e=>{const b=Buffer.from(e+'|'+(Date.now()+30*864e5)).toString('base64url');return b+'.'+hmac(b)};
const tokRead=t=>{try{const[b,s]=t.split('.');if(s!==hmac(b))return null;const[e,x]=Buffer.from(b,'base64url').toString().split('|');return +x>Date.now()?e:null}catch(e){return null}};
const hits={};const limited=(k,max)=>{const n=Date.now(),a=(hits[k]=(hits[k]||[]).filter(t=>n-t<6e4));a.push(n);return a.length>max};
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
  const c=String(crypto.randomInt(0,1e6)).padStart(6,'0');u.code=hh(email+c);u.exp=Date.now()+6e5;u.tries=0;u.last=Date.now();persist();
  return (await mail(email,c))?null:'Не удалось отправить письмо. Попробуйте позже.';
}
const J=(res,c,o)=>{res.writeHead(c,{'Content-Type':'application/json'});res.end(JSON.stringify(o))};
const mime={'.html':'text/html;charset=utf-8','.txt':'text/plain','.xml':'application/xml','.png':'image/png','.ico':'image/x-icon'};
http.createServer((req,res)=>{
  const ip=(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();
  if(req.url.startsWith('/api/')){
    let body='';req.on('data',d=>{body+=d;if(body.length>2e6)req.destroy()});
    req.on('end',async()=>{try{
      if(limited(ip,40))return J(res,429,{error:'Слишком много запросов. Подождите минуту.'});
      const ep=req.url.slice(5).split('?')[0];let b={};try{b=JSON.parse(body||'{}')}catch(e){}
      const email=String(b.email||'').trim().toLowerCase(),pw=String(b.password||''),auth=tokRead((req.headers.authorization||'').slice(7));
      const okE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)&&email.length<=100;
      if(ep==='register'){
        const nick=String(b.nick||'').trim();
        if(!okE)return J(res,400,{error:'Введите корректную почту.'});
        if(nick.length<2||nick.length>20)return J(res,400,{error:'Ник должен быть от 2 до 20 символов.'});
        if(pw.length<6||pw.length>100)return J(res,400,{error:'Пароль должен быть не короче 6 символов.'});
        const ex=U[email];if(ex&&ex.ok)return J(res,409,{error:'Эта почта уже зарегистрирована. Нажмите «У меня есть аккаунт».'});
        const salt=crypto.randomBytes(8).toString('hex'),u=U[email]={nick,salt,pw:hpw(pw,salt),ok:false,data:null,last:ex?ex.last:0};
        const err=await sendCode(u,email);return err?J(res,429,{error:err}):J(res,200,{ok:true});
      }
      if(ep==='login'){
        const u=U[email];
        if(!u||!u.ok||u.pw!==hpw(pw,u.salt))return J(res,401,{error:'Неверная почта или пароль.'});
        const err=await sendCode(u,email);return err?J(res,429,{error:err}):J(res,200,{ok:true});
      }
      if(ep==='resend'){const u=U[email];if(!u)return J(res,404,{error:'Аккаунт не найден.'});const err=await sendCode(u,email);return err?J(res,429,{error:err}):J(res,200,{ok:true})}
      if(ep==='verify'){
        const u=U[email],code=String(b.code||'').trim();
        if(!u||!u.code)return J(res,400,{error:'Сначала запросите код.'});
        if(Date.now()>u.exp)return J(res,400,{error:'Код истёк. Нажмите «Отправить снова».'});
        if(u.tries>=5)return J(res,429,{error:'Слишком много попыток. Запросите новый код.'});
        u.tries++;if(hh(email+code)!==u.code){persist();return J(res,400,{error:'Неверный код.'})}
        u.ok=true;u.code=null;persist();return J(res,200,{token:tokMake(email),nick:u.nick});
      }
      if(!auth||!U[auth])return J(res,401,{error:'Нужно войти.'});
      if(ep==='me')return J(res,200,{email:auth,nick:U[auth].nick});
      if(ep==='save'){U[auth].data=b.data||null;persist();return J(res,200,{ok:true})}
      if(ep==='load')return J(res,200,{data:U[auth].data||null});
      J(res,404,{error:'Не найдено'});
    }catch(e){console.error(e);J(res,500,{error:'Ошибка сервера'})}});
    return;
  }
  let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';
  const f=path.join(PUB,p);
  if(!f.startsWith(PUB)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('404')}
  res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
}).listen(PORT,()=>console.log('Сервер запущен: http://localhost:'+PORT));
