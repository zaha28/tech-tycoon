// Подставляет ваш адрес сайта во все файлы. Запуск: node set-domain.js ваш-домен.com
const fs=require('fs'),path=require('path');
const d=(process.argv[2]||'').replace(/^https?:\/\//,'').replace(/\/+$/,'');
if(!d){console.log('Использование: node set-domain.js ваш-домен.com');process.exit(1)}
const files=['native/config.json'];
(function w(x){fs.readdirSync(x).forEach(f=>{const p=path.join(x,f);if(fs.statSync(p).isDirectory())w(p);else if(/\.(html|txt|xml|json|webmanifest)$/.test(f))files.push(p)})})('public');
let n=0;files.forEach(f=>{let t=fs.readFileSync(f,'utf8');if(t.includes('YOUR-DOMAIN')){fs.writeFileSync(f,t.replace(/YOUR-DOMAIN/g,d));n++;console.log('обновлён',f)}});
console.log(n?'Готово. Теперь загрузите изменённые файлы на GitHub.':'Заглушка YOUR-DOMAIN не найдена (адрес, возможно, уже подставлен).');
