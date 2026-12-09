/* Tech Tycoon 3D — экономика v2 (рынок, конкуренты, маржа, налоги, события). Работает в браузере (ECON) и в Node. */
(function(root){
var P={fg:.04,k0:4000,g:.3,o1:.1,o2:1.5e-6,churn:.997};
var TY={os:{price:45,cogs:.03,base:7000,gr:.06,life:.955,fg:.5},phone:{price:520,cogs:.80,base:900,gr:.04,life:.93,fg:1},pc:{price:1100,cogs:.84,base:380,gr:.03,life:.945,fg:.8},console:{price:420,cogs:.97,base:520,gr:.05,life:.95,fg:2},game:{price:42,cogs:.10,base:11000,gr:.06,life:.92,fg:1}};
function yr(w){return w/48}
function infl(w){return Math.pow(1.03,yr(w))}
function season(w){var m=Math.floor(w/4)%12;return m>=9?1.3:(m<=1?.82:1)}
function rnd(w,k){var x=Math.sin(w*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)}
var EV=[{n:'Рецессия: спрос на технику упал',dur:22,dem:.68,cog:1,p:.004},{n:'Экономический подъём: спрос вырос',dur:16,dem:1.22,cog:1,p:.004},{n:'Нехватка чипов: комплектующие подорожали',dur:18,dem:1,cog:1.18,p:.003},{n:'Вирусная волна в соцсетях: всплеск интереса',dur:5,dem:1.35,cog:1,p:.003},{n:'Судебный иск против компании',once:1,p:.003},{n:'Хакерская атака: утечка данных',once:1,p:.002}];
function active(w){var d=1,c=1,names=[];if(w<30)return {dem:1,cog:1,names:names};EV.forEach(function(e,i){if(e.once)return;for(var s=Math.max(30,w-e.dur+1);s<=w;s++){if(rnd(s,i+1)<e.p){d*=e.dem;c*=e.cog;names.push(e.n);break}}});return {dem:d,cog:c,names:names}}
function comp(w,t){return Math.min(14,5+.09*yr(w)+(t==='phone'||t==='pc'||t==='console'?.3:0))}
function level(S){return Math.min(5,1+Math.floor(S.prods.length/2)+Math.floor(Math.max(0,S.money)/150000))}
function eff(p){return Math.min(14,(p.score||0)+.5*(p.gen||0))}
function share(p,S,w){var c=comp(w,p.type),r=Math.pow(Math.max(.5,eff(p))/c,3.2),sc=r/(1+r)*.5,K=P.k0*(1+.35*yr(w)),brand=S.fans/(S.fans+K),rep=.7+.6*S.rep/100;return Math.min(.5,sc*brand*rep)}
function resB(S,k){return S.res&&S.res[k]?1:0}
function calc(S,mut){
  var w=S.week,ev=active(w),inf=infl(w),st=S.staff,mkB=(1+.5*(1-Math.exp(-st.mkt/6)))*(1+.2*resB(S,'mkt')),rows=[],cat={};
  S.prods.forEach(function(p,i){var T=TY[p.type]||TY.game,age=(p.age||0)+1;if(age>500){rows.push({p:p,i:i,T:T,age:age,dec:0,u:0,plat:false});return}var dec=Math.pow(T.life,age)+.012,h=1+.25*(p.hype||0)*Math.pow(.85,age),u,sh=0;
    var plat=(p.type==='game'&&p.plat>=0&&S.prods[p.plat])?S.prods[p.plat]:null;
    if(plat){u=(plat.units||0)*.012*Math.pow(eff(p)/comp(w,'game'),2)*dec*h*mkB*ev.dem}
    else{sh=share(p,S,w);u=-1;(cat[p.type]=cat[p.type]||[]).push({i:i,sh:sh,dec:dec,h:h})}
    rows.push({p:p,i:i,T:T,age:age,dec:dec,u:u,plat:!!plat})});
  Object.keys(cat).forEach(function(t){var arr=cat[t],tot=0;arr.forEach(function(x){x.s=x.sh*x.dec*x.h;tot+=x.s});var cap=.55,sc=tot>cap?cap/tot:1,M=P.g*(1+.6*Math.max(0,1-w/96))*TY[t].base*Math.pow(1+TY[t].gr,yr(w))*season(w)*ev.dem;arr.forEach(function(x){rows[x.i].u=M*x.s*sc*mkB})});
  var rev=0,gross=0,cogsT=0,fansG=0,repD=-.03;
  rows.forEach(function(r){var p=r.p,T=r.T,isHw=p.type==='phone'||p.type==='pc'||p.type==='console',ratio=isHw?Math.max(.5,Math.min(.99,T.cogs-.012*((p.q||5)-5)))*ev.cog:T.cogs,pr=T.price*(p.type==='game'&&r.plat?1.5:1)*inf,rv=r.u*pr;
    r.rev=rv;r.cogs=rv*Math.min(.995,ratio);rev+=rv;cogsT+=r.cogs;gross+=rv-r.cogs;fansG+=r.u*P.fg*T.fg*Math.pow(eff(p)/10,2);if(r.dec>.25)repD+=eff(p)>=7?.12:(eff(p)<4?-.15:0)});
  var n=st.prog+st.des+st.mkt,sal=n*375*inf*(1+.004*n),rent=(200+120*Math.pow(level(S),2.2))*inf,over=Math.max(0,Math.min(.92*gross,P.o1*gross+P.o2*gross*gross/inf)),net=gross-sal-rent-over,b1=20000*inf,b2=200000*inf,tax=net>0?.15*Math.min(net,b1)+.28*Math.max(0,Math.min(net,b2)-b1)+.4*Math.max(0,net-b2):0;
  var out={rev:rev,cogs:cogsT,gross:gross,sal:sal,rent:rent,over:over,net:net,tax:tax,after:net-tax,ev:ev.names,comp:comp(w,'game'),rows:rows,fansG:fansG,repD:repD,news:[]};
  if(mut){S.prods.forEach(function(p,i){var r=rows[i];p.age++;p.rev=(p.rev||0)+r.rev;p.units=(p.units||0)+r.u});
    S.money+=out.after;S.lt=(S.lt||0)+rev;S.hist.push(rev);if(S.hist.length>60)S.hist.shift();S.fans=Math.max(50,S.fans*P.churn+fansG);S.rep=Math.max(0,Math.min(100,S.rep+repD));
    EV.forEach(function(e,i){if(e.once&&w>=30&&rnd(w,i+1)<e.p){if(i===4){var f=Math.round(5000*inf+.08*Math.max(0,S.money));S.money-=f;out.news.push(e.n+': штраф $'+f.toLocaleString('en-US'))}else{S.fans*=resB(S,'sec')?.97:.9;S.money-=Math.round(2000*inf);out.news.push(e.n)}}});
    var prev=active(w-1).names;ev.names.forEach(function(x){if(prev.indexOf(x)<0)out.news.push(x)})}
  return out}
function score(c,S){return Math.max(1,Math.min(10,c.q*.7+Math.min(3,(c.des+c.tech)/60)-c.bugs*.08+.5*(resB(S,'ui')+resB(S,'hw'))+(c.type==='game'?resB(S,'eng')+Math.min(2,(c.obj||[]).length*.1):0)+S.rep/100))}
root.ECON={P:P,TY:TY,yr:yr,infl:infl,comp:comp,level:level,calc:calc,tick:function(S){return calc(S,true)},preview:function(S){return calc(S,false)},score:score,limit:function(S){return -(30000+Math.min(5e6,.03*(S.lt||0)))},genCost:function(n){return Math.round(40*Math.pow(1.65,n))},season:season,share:share};
if(typeof module!=='undefined')module.exports=root.ECON;
})(typeof window!=='undefined'?window:globalThis);
