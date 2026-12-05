const c=require('../config.json'),fs=require('fs');
fs.writeFileSync('capacitor.config.json',JSON.stringify({appId:'com.zzstudio.techtycoon',appName:'Tech Tycoon 3D',webDir:'www',backgroundColor:'#0d1117',server:{url:String(c.url).replace(/\/$/,'')+'/play.html',androidScheme:'https'}},null,2));
