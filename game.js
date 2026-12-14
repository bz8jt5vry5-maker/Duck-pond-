'use strict';
const $=q=>document.querySelector(q),W=216,cv=$('#c'),g=cv.getContext('2d'),rnd=(a,b)=>a+Math.random()*(b-a);
let H=384,P,S,T=0,flash=0,noSave=0,DC=[],coins=[],ps=[],rg=[],bt=60,lt=0,tab='pond';
const KEY='duckpond1',MAXL=10,MAXD=8;
const DK=[
{n:'Yellow Duck',r:'Common',c:'#ffd23f',p:10,i:.5,e:0},
{n:'White Duck',r:'Common',c:'#f4f4f4',p:60,i:1.5,e:0},
{n:'Brown Duck',r:'Uncommon',c:'#a0693b',p:300,i:5,e:1},
{n:'Black Duck',r:'Rare',c:'#3a3a48',p:2000,i:20,e:2},
{n:'Pink Duck',r:'Epic',c:'#ff7eb6',p:15000,i:100,e:3},
{n:'Golden Duck',r:'Legendary',c:'#ffc400',p:120000,i:600,e:4},
{n:'Rainbow Duck',r:'Mythical',c:'#fff',p:1e6,i:4000,e:9,rb:1}];
const RC={Common:'#777',Uncommon:'#3a9a3a',Rare:'#2a6ad0',Epic:'#c040c0',Legendary:'#d09000',Mythical:'#e03060'};
const EV=[
{n:'Small Garden Pond',cost:0,gr:'#5fb85a',g2:'#4aa04a',wa:'#3fa7e0',w2:'#7fd0f5',sk:'#9fdcff'},
{n:'Forest Pond',cost:3000,gr:'#2f8a3c',g2:'#25702f',wa:'#2a8f8f',w2:'#5cc4b0',sk:'#7fb89a'},
{n:'Tropical Lagoon',cost:60000,gr:'#e8d27a',g2:'#d4bb60',wa:'#19c7c7',w2:'#7ff5e0',sk:'#ffd7a0'},
{n:'Frozen Lake',cost:1e6,gr:'#eef6ff',g2:'#d3e4f5',wa:'#8fd0f0',w2:'#e4f7ff',sk:'#b8c8e8'},
{n:'Golden Kingdom',cost:2e7,gr:'#c9a233',g2:'#a8841f',wa:'#e6a817',w2:'#ffe27a',sk:'#6a3a8a'}];
const UP=[
{n:'Better Food',d:'+25% income from all ducks',b:50,k:1.8},
{n:'Bigger Pond',d:'+2 max ducks',b:100,k:2.1},
{n:'Auto Feeder',d:'+0.3 coins/sec per level',b:200,k:1.9},
{n:'Golden Nest',d:'+40% total income',b:1000,k:2.4},
{n:'Coin Magnet',d:'Coins collect themselves faster',b:500,k:2.2}];
const MN=['Collect 500 coins','Buy 3 ducks','Merge 2 times','Buy 5 upgrades'],MG=[500,3,2,5];
const MAP=["................","......bbbb......",".....bbbbbb.....",".....bbbbeb.....",".....bbbbbboo...",".....bbbbbbooo..","......bbbbb.....",".....bbbbb......","..bb.bbbbbbb....",".bbbbbbbbbbbb...","bbbbwwwbbbbbb...","bbbwwwwwbbbbb...",".bbbwwwwwbbb....","..bbbbbbbbb.....","...BBBBBBB......","................"];
const A=[['Merge your first ducks',()=>S.stat.merge>0],['Own 8 ducks at once',()=>S.ducks.length>=8],['Earn 10K coins in total',()=>S.total>=1e4],['Unlock the Forest Pond',()=>S.envMax>=1],['Unlock the Frozen Lake',()=>S.envMax>=3],['Unlock the Golden Kingdom',()=>S.envMax>=4],['Discover all 7 ducks',()=>S.col.every(x=>x)],['Do your first Rebirth',()=>S.rb>0]];
const fresh=()=>({coins:0,total:0,run:0,ducks:[{t:0,l:1}],bought:[0,0,0,0,0,0,0],up:[0,0,0,0,0],env:0,envMax:0,col:[1,0,0,0,0,0,0],ach:{},mi:{d:'',p:[0,0,0,0],c:[0,0,0,0]},daily:{last:'',streak:0},rb:0,last:Date.now(),snd:1,mus:1,stat:{merge:0}});
try{S=Object.assign(fresh(),JSON.parse(localStorage.getItem(KEY)))}catch(e){S=fresh()}
const today=()=>new Date().toDateString();
const save=()=>{if(noSave)return;S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(Object.assign({},S,{ducks:S.ducks.map(d=>({t:d.t,l:d.l}))})))}catch(e){}};
const fmt=n=>{if(n<1000)return n<10&&n%1?n.toFixed(1):''+Math.floor(n);const u=['K','M','B','T','Qa','Qi'];let i=-1;while(n>=1000&&i<5){n/=1000;i++}return n.toFixed(n<10?2:1)+u[i]};
const gm=()=>(1+.4*S.up[3])*(1+.5*S.rb);
const rate=d=>(DK[d.t].i*Math.pow(3,d.l-1)*(1+.25*S.up[0])+.3*S.up[2]/S.ducks.length)*gm();
const cps=()=>S.ducks.reduce((a,d)=>a+rate(d),0);
const maxD=()=>4+2*S.up[1],upCost=i=>Math.floor(UP[i].b*Math.pow(UP[i].k,S.up[i])),dkCost=t=>Math.floor(DK[t].p*Math.pow(1.12,S.bought[t]));
const avail=t=>DK[t].rb?S.rb>0:S.envMax>=DK[t].e,rbReq=()=>5e6*Math.pow(4,S.rb),rw=()=>Math.floor(100+cps()*100);
const dReady=()=>S.daily.last!=today(),dStreak=()=>S.daily.last==new Date(Date.now()-864e5).toDateString()?Math.min(S.daily.streak+1,7):1;
// ---------- sprites ----------
function mk(t){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d'),B=DK[t];
MAP.forEach((r,y)=>[...r].forEach((ch,i)=>{if(ch=='.')return;x.fillStyle=ch=='o'?'#ff8a1f':ch=='e'?(t==3?'#fff':'#222'):B.rb?`hsl(${y*24},85%,60%)`:B.c;x.fillRect(i,y,1,1);if(ch=='w'||ch=='B'){x.fillStyle=ch=='w'?'rgba(0,0,0,.2)':'rgba(0,0,0,.3)';x.fillRect(i,y,1,1)}}));
if(t==4){x.fillStyle='#e0204f';x.fillRect(4,3,2,2);x.fillRect(7,3,1,1)}
if(t==2){x.fillStyle='#5a3a1a';x.fillRect(5,0,5,1);x.fillRect(6,1,3,1)}
if(t>=5){x.fillStyle=t==5?'#e03030':'#fff';x.fillRect(6,0,4,1);x.fillRect(6,-0,1,1);x.fillStyle='#ffe27a';x.fillRect(6,1,1,1);x.fillRect(9,1,1,1)}
return c}
const SP=DK.map((_,t)=>mk(t)),SPU=SP.map(s=>{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(s,0,0,48,48);return c.toDataURL()});
// ---------- audio ----------
let AC;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();music()}catch(e){}}if(AC&&AC.state=='suspended')AC.resume()}
function tone(f,d,ty,v,t0,f2){if(!AC||!S.snd)return;const o=AC.createOscillator(),n=AC.createGain(),t=AC.currentTime+(t0||0);o.type=ty||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);n.gain.setValueAtTime(v||.08,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n);n.connect(AC.destination);o.start(t);o.stop(t+d)}
function noise(){if(!AC||!S.snd)return;const n=AC.sampleRate*.2|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),v=AC.createGain();f.type='lowpass';f.frequency.value=1500;v.gain.value=.12;s.buffer=b;s.connect(f);f.connect(v);v.connect(AC.destination);s.start()}
function sfx(k){if(k=='coin'){tone(880,.08,'sine',.1);tone(1320,.12,'sine',.1,.07)}else if(k=='quack'){tone(500,.12,'sawtooth',.07,0,300);tone(420,.1,'sawtooth',.06,.1,260)}else if(k=='splash')noise();else if(k=='buy'){[523,659,784].forEach((f,i)=>tone(f,.1,'square',.07,i*.06))}else if(k=='merge'){[392,523,659,784,1046].forEach((f,i)=>tone(f,.12,'triangle',.1,i*.07))}else if(k=='fan'){[523,659,784,1046,784,1046,1318].forEach((f,i)=>tone(f,.18,'square',.07,i*.1))}}
function music(){const n=[523,587,659,784,880,784,659,587];let i=0;setInterval(()=>{if(S.mus&&S.snd&&!document.hidden)tone(n[i%8]*(i%32<16?1:.75),.25,'triangle',.035);i++},330)}
// ---------- world ----------
function inP(x,y,m){return((x-P.cx)/(P.rx-m))**2+((y-P.cy)/(P.ry-m))**2<=1}
function rs(){H=Math.round(W*innerHeight/innerWidth);cv.width=W;cv.height=H;g.imageSmoothingEnabled=false;P={cx:W/2,cy:H*.52,rx:96,ry:Math.min(110,H*.27)};deco()}
function deco(){let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;DC=[];for(let i=0;i<46;i++){const x=r()*W,y=H*.1+r()*H*.9;if(((x-P.cx)/(P.rx+9))**2+((y-P.cy)/(P.ry+9))**2>1)DC.push({x,y,k:i})}DC.sort((a,b)=>a.y-b.y)}
function tgt(d){const a=Math.random()*6.28,r=Math.sqrt(Math.random());d.tx=P.cx+Math.cos(a)*r*(P.rx-16);d.ty=P.cy+Math.sin(a)*r*(P.ry-14)}
function initD(d){Object.assign(d,{st:'swim',tm:rnd(1,4),face:1,dir:1,ct:rnd(0,2)});const a=Math.random()*6.28,r=Math.sqrt(Math.random());d.x=P.cx+Math.cos(a)*r*(P.rx-16);d.y=P.cy+Math.sin(a)*r*(P.ry-14);tgt(d);return d}
function add(t,l){const d=initD({t,l:l||1});S.ducks.push(d);S.col[t]=1;splash(d.x,d.y,8);return d}
function pick(d){const r=Math.random();if(r<.55){d.st='swim';d.tm=rnd(3,7);tgt(d)}else{d.st=r<.7?'eat':r<.82?'sleep':r<.94?'dive':'play';d.tm=rnd(2,4.5);if(d.st=='dive'||d.st=='play')splash(d.x,d.y,6)}}
function upd(d,dt){d.tm-=dt;
if(d.st=='swim'){const dx=d.tx-d.x,dy=d.ty-d.y,m=Math.hypot(dx,dy)||1;if(m<3||d.tm<=0)pick(d);else{d.x+=dx/m*14*dt;d.y+=dy/m*14*dt*.8;d.dir=dx>0?1:-1}}
else if(d.tm<=0){d.st='swim';d.tm=rnd(3,6);tgt(d)}
else if(d.st=='eat'&&Math.random()<.05)ps.push({x:d.x+8*d.dir,y:d.y+6,vx:rnd(-6,6),vy:-10,gr:60,l:.5,c:'#c8a060',s:1});
else if(d.st=='dive'&&Math.random()<.1)ps.push({x:d.x+rnd(-6,6),y:d.y,vx:0,vy:-14,l:.8,c:'#fff',s:1});
else if(d.st=='play'&&Math.random()<.02)sfx('quack');
d.face+=(d.dir-d.face)*Math.min(1,dt*8);
if(d.t>=5&&Math.random()<.06)ps.push({x:d.x+rnd(-10,10),y:d.y+rnd(-14,4),vx:0,vy:-8,l:.6,c:d.t==5?'#fff3a0':`hsl(${Math.random()*360},90%,65%)`,s:2});
if(d.t==4&&Math.random()<.008)ps.push({x:d.x,y:d.y-14,vx:0,vy:-12,l:1,txt:'\u2665',c:'#ff4f8f'});
d.ct-=dt;if(d.ct<=0){d.ct=2;coins.push({x:d.x+rnd(-8,8),y:d.y+rnd(-8,6),v:rate(d)*2,a:0});if(coins.length>40)collect(coins[0],1)}}
function gain(v){S.coins+=v;S.total+=v;S.run+=v;S.mi.p[0]+=v}
function collect(c,auto){const i=coins.indexOf(c);if(i<0)return;coins.splice(i,1);gain(c.v);ps.push({x:c.x-8,y:c.y-6,vx:0,vy:-18,l:1.2,txt:'+'+fmt(c.v),c:c.b?'#ff9bf0':'#fff3a0'});if(!auto){sfx('coin');burst(c.x,c.y,c.b?18:4,'#ffd23f')}if(c.b)pop('Bonus!','Lucky bonus: +'+fmt(c.v)+' coins')}
function splash(x,y,n){for(let i=0;i<n;i++)ps.push({x,y,vx:rnd(-20,20),vy:rnd(-40,-15),gr:90,l:.6,c:i%2?'#fff':'#9fe0ff',s:2});if(Math.random()<.4)sfx('splash')}
function burst(x,y,n,c){for(let i=0;i<n;i++)ps.push({x,y,vx:rnd(-40,40),vy:rnd(-50,10),gr:60,l:rnd(.5,1),c:c||`hsl(${Math.random()*360},90%,65%)`,s:2})}
// ---------- actions ----------
function buyDuck(t){const c=dkCost(t);if(S.coins<c||S.ducks.length>=maxD()||!avail(t))return;S.coins-=c;S.bought[t]++;add(t);S.mi.p[1]++;sfx('buy')}
function merge(t,l){const a=S.ducks.filter(d=>d.t==t&&d.l==l);if(a.length<2||l>=MAXD)return;S.ducks.splice(S.ducks.indexOf(a[1]),1);a[0].l++;S.mi.p[2]++;S.stat.merge++;burst(a[0].x,a[0].y,18);sfx('merge')}
function buyUp(i){const c=upCost(i);if(S.up[i]>=MAXL||S.coins<c)return;S.coins-=c;S.up[i]++;S.mi.p[3]++;sfx('buy');burst(P.cx,P.cy,20);if(i==1)[5,-10,-25].forEach(r=>rg.push({r}))}
function envAct(i){if(i<=S.envMax){S.env=i;deco();return}if(i!=S.envMax+1||S.coins<EV[i].cost)return;S.coins-=EV[i].cost;S.envMax=i;S.env=i;deco();flash=1;sfx('fan');for(let k=0;k<5;k++)burst(rnd(30,W-30),rnd(60,H-100),20);[5,-10,-25,-40].forEach(r=>rg.push({r}));pop('NEW POND UNLOCKED!','<b>'+EV[i].n+'</b><br>New ducks to discover in the Shop!')}
function claimM(i){if(S.mi.p[i]>=MG[i]&&!S.mi.c[i]){S.mi.c[i]=1;const v=rw();S.coins+=v;S.total+=v;sfx('buy');pop('Mission done!','+'+fmt(v)+' coins')}}
function claimDaily(){if(!dReady())return;const k=dStreak(),v=Math.floor(200*k+cps()*300);S.daily={last:today(),streak:k};S.coins+=v;S.total+=v;sfx('buy');pop('Reward claimed!','+'+fmt(v)+' coins<br>Streak: day '+k+'/7')}
function rbAsk(){if(S.run<rbReq())return;pop('Rebirth?','Your coins, ducks, upgrades and ponds reset.<br>You keep: collection, achievements and +50% income forever. You also unlock the Rainbow Duck!',[['Yes, rebirth',doRb],['Cancel']])}
function doRb(){S.rb++;S.coins=0;S.run=0;S.bought=[0,0,0,0,0,0,0];S.up=[0,0,0,0,0];S.env=0;S.envMax=0;S.ducks=[];coins=[];add(0);deco();flash=1;sfx('fan');burst(P.cx,P.cy,40);pop('REBIRTH '+S.rb+'!','Income is now x'+(1+.5*S.rb)+'. Rainbow Duck unlocked in the Shop!')}
function catchUp(){const s=Math.min((Date.now()-S.last)/1000,28800);if(s>30){const v=cps()*s;gain(v);pop('Welcome back!','Your ducks earned<br><b>'+fmt(v)+'</b> coins while you were away ('+Math.floor(s/60)+' min)')}S.last=Date.now()}
// ---------- modal ----------
const Q=[];
function pop(...a){Q.push(a);if($('#modal').classList.contains('hide'))nx()}
function nx(){const a=Q.shift();if(!a){$('#modal').classList.add('hide');return}const el=$('#mb');el.innerHTML='<h2>'+a[0]+'</h2><p>'+a[1]+'</p>';(a[2]||[['OK']]).forEach(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{ac();f&&f();nx();ui()};el.appendChild(b)});$('#modal').classList.remove('hide')}
function settings(){pop('Settings','Duck Pond saves automatically.',[['Sound: '+(S.snd?'ON':'OFF'),()=>{S.snd^=1;settings()}],['Music: '+(S.mus?'ON':'OFF'),()=>{S.mus^=1;settings()}],['Reset save',()=>pop('Reset everything?','This erases ALL your progress.',[['Yes, erase',()=>{noSave=1;localStorage.removeItem(KEY);location.reload()}],['Cancel']])],['Close']])}
// ---------- UI ----------
const img=t=>`<img src="${SPU[t]}">`,V={};
V.ducks=()=>{let h=`<h3>Collection ${S.col.filter(Boolean).length}/7</h3>`;
DK.forEach((d,t)=>{const f=S.col[t],a=S.ducks.filter(x=>x.t==t),mx=Math.max(0,...a.map(x=>x.l));h+=`<div class="card"><img src="${SPU[t]}" ${f?'':'style="filter:brightness(0)"'}><div class="i">${f?d.n:'???'}<br><span style="color:${RC[d.r]}">${d.r}</span><br>${f?`Makes ${fmt(d.i)}/s<br>Owned ${a.length}${a.length?' (best L'+mx+')':''}`:'Not discovered yet'}</div></div>`});
h+='<h3>Merge ducks</h3>';let any=0;
DK.forEach((d,t)=>{for(let l=1;l<MAXD;l++){const n=S.ducks.filter(x=>x.t==t&&x.l==l).length;if(n>=2){any=1;h+=`<div class="card">${img(t)}<div class="i">${d.n} L${l} (x${n})<br>2 ducks become 1 L${l+1} duck with 3x income</div><button data-a="merge:${t}:${l}">Merge</button></div>`}}});
return h+(any?'':'<p>Own 2 ducks of the same type and level to merge them.</p>')};
V.up=()=>{let h='<h3>Upgrades</h3>';
UP.forEach((u,i)=>{const L=S.up[i],mx=L>=MAXL,c=upCost(i);h+=`<div class="card"><div class="i">${u.n} <b>Lv ${L}/${MAXL}</b><br>${u.d}<br>${mx?'MAX LEVEL':'Next: '+fmt(c)+' coins'}<div class="bar"><i style="width:${L*10}%"></i></div></div><button data-a="up:${i}" data-c="${c}" ${mx?'disabled data-x=1':''}>${mx?'MAX':'Buy'}</button></div>`});
h+='<h3>Daily missions</h3>';
MN.forEach((n,i)=>{const p=S.mi.p[i],ok=p>=MG[i],cl=S.mi.c[i];h+=`<div class="card"><div class="i">${n}<br>${fmt(Math.min(p,MG[i]))}/${MG[i]} - reward ${fmt(rw())}<div class="bar"><i style="width:${Math.min(100,p/MG[i]*100)}%"></i></div></div><button data-a="claim:${i}" ${ok&&!cl?'':'disabled data-x=1'}>${cl?'Done':'Claim'}</button></div>`});
h+='<h3>Achievements</h3>';A.forEach((a,i)=>h+=`<div class="card"><div class="i">${S.ach[i]?'[x] ':'[ ] '}${a[0]}</div></div>`);return h};
V.shop=()=>{let h=`<h3>Daily reward</h3><div class="card"><div class="i">Streak day ${dStreak()}/7<br>${dReady()?'Ready to claim!':'Come back tomorrow'}</div><button data-a="daily" ${dReady()?'':'disabled data-x=1'}>Claim</button></div><h3>Buy ducks (${S.ducks.length}/${maxD()})</h3>`;
DK.forEach((d,t)=>{if(!avail(t))return;const c=dkCost(t),f=S.ducks.length>=maxD();h+=`<div class="card">${img(t)}<div class="i">${d.n}<br><span style="color:${RC[d.r]}">${d.r}</span> - ${fmt(d.i)}/s<br>${fmt(c)} coins</div><button data-a="buy:${t}" data-c="${c}" ${f?'disabled data-x=1':''}>${f?'Full':'Buy'}</button></div>`});
h+='<h3>Ponds</h3>';
EV.forEach((e,i)=>{let b;if(i==S.env)b='<button disabled data-x=1>Here</button>';else if(i<=S.envMax)b=`<button data-a="env:${i}">Go</button>`;else if(i==S.envMax+1)b=`<button data-a="env:${i}" data-c="${e.cost}">${fmt(e.cost)}</button>`;else b='<button disabled data-x=1>Locked</button>';h+=`<div class="card"><div class="i">${e.n}<br>${i<=S.envMax?'Unlocked':'Has new ducks to find'}</div>${b}</div>`});
const q=rbReq();return h+`<h3>Rebirth (x${S.rb})</h3><div class="card"><div class="i">Reset for +50% income forever and the Rainbow Duck.<br>Earn ${fmt(q)} this run (now ${fmt(S.run)})<div class="bar"><i style="width:${Math.min(100,S.run/q*100)}%"></i></div></div><button data-a="rb" ${S.run>=q?'':'disabled data-x=1'}>Rebirth</button></div>`};
function hud(){$('#coins').textContent=fmt(S.coins);$('#dk').textContent=S.ducks.length+'/'+maxD();$('#cps').textContent=fmt(cps())}
function refresh(){document.querySelectorAll('#pc button[data-c]').forEach(b=>{if(!b.dataset.x)b.disabled=S.coins<+b.dataset.c})}
function ui(){hud();const p=$('#panel');if(tab=='pond'){p.classList.add('hide');return}p.classList.remove('hide');$('#pc').innerHTML=V[tab]();refresh()}
$('#pc').onclick=e=>{const b=e.target.closest('button[data-a]');if(!b||b.disabled)return;ac();const[a,x,y]=b.dataset.a.split(':');({buy:()=>buyDuck(+x),up:()=>buyUp(+x),env:()=>envAct(+x),merge:()=>merge(+x,+y),claim:()=>claimM(+x),daily:claimDaily,rb:rbAsk})[a]();ui()};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{ac();tab=b.dataset.t;document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x==b));ui()});
$('#gear').onclick=()=>{ac();settings()};
function tap(e,down){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;let hit=0;coins.slice().forEach(c=>{if(Math.hypot(c.x-x,c.y-y)<(down?18:13)){collect(c);hit=1}});if(down&&!hit){const d=S.ducks.find(d=>Math.hypot(d.x-x,d.y-y-6)<15);if(d){d.st='play';d.tm=1.2;sfx('quack');splash(d.x,d.y,5)}}}
cv.addEventListener('pointerdown',e=>{ac();tap(e,1)});cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType=='touch')tap(e,0)});
document.addEventListener('gesturestart',e=>e.preventDefault());
// ---------- drawing ----------
function txt(s,x,y,c){g.font='bold 8px "Courier New",monospace';g.fillStyle='#000';g.fillText(s,x+1,y+1);g.fillStyle=c;g.fillText(s,x,y)}
function ell(cx,cy,rx,ry,c){g.fillStyle=c;for(let y=-ry;y<=ry;y+=2){const w=Math.sqrt(1-(y/ry)**2)*rx;g.fillRect((cx-w)|0,(cy+y)|0,(2*w)|0,2)}}
function dec(o){const x=o.x|0,y=o.y|0,s=Math.sin(T*2+o.k*9)*1.2|0,k=o.k,e=S.env;
if(e==0){g.fillStyle='#2f8a3c';g.fillRect(x,y,1,5);g.fillStyle=['#ff6b9d','#fff','#ffd23f','#b06bff'][k%4];g.fillRect(x-1+s,y-2,3,3);g.fillStyle='#ffd23f';g.fillRect(x+s,y-1,1,1)}
else if(e==1){if(k%3){g.fillStyle='#6b4423';g.fillRect(x,y,4,10);g.fillStyle='#1f6b2a';g.fillRect(x-5+s,y-10,14,12);g.fillStyle='#3aa04a';g.fillRect(x-3+s,y-14,10,6)}else{g.fillStyle='#fff';g.fillRect(x,y+2,2,3);g.fillStyle='#e03030';g.fillRect(x-2,y,6,3)}}
else if(e==2){if(k%3){g.fillStyle='#8a5a2a';g.fillRect(x,y-12,3,14);g.fillStyle='#2fa84a';g.fillRect(x-6+s,y-15,15,3);g.fillRect(x-4+s,y-18,11,3)}else{g.fillStyle='#ffb0c0';g.fillRect(x,y,4,3)}}
else if(e==3){g.fillStyle='#bfe8ff';g.fillRect(x,y,3,6);g.fillRect(x-2,y+2,7,2);g.fillStyle='#fff';g.fillRect(x,y,1,2)}
else{g.fillStyle='#ffe27a';g.fillRect(x,y-10,5,12);g.fillStyle='#fff3b0';g.fillRect(x,y-10,2,12);g.fillStyle='#a8841f';g.fillRect(x-1,y-11,7,2);if(Math.sin(T*3+k*7)>.9){g.fillStyle='#fff';g.fillRect(x+2,y-14,2,2)}}}
function dd(d){const bob=Math.sin(T*(3+d.t*.4)+d.x)*(d.st=='swim'?1:.5);let sy=1,oy=0,al=1;
if(d.st=='sleep')sy=.88;else if(d.st=='eat')oy=Math.sin(T*10)>0?3:0;else if(d.st=='play')oy=-Math.abs(Math.sin(T*6))*9;else if(d.st=='dive'){sy=-1;al=.6;oy=-6}
g.fillStyle='rgba(255,255,255,.35)';g.fillRect((d.x-11)|0,(d.y+8)|0,22,2);
g.save();g.globalAlpha=al;g.translate(d.x|0,(d.y+bob+oy)|0);g.scale(d.face,sy);g.drawImage(SP[d.t],-16,-20,32,32);g.restore();
if(d.l>1)txt('L'+d.l,d.x-5,d.y-24,'#fff');
if(d.st=='sleep')txt('z',d.x+8,d.y-20-(T*8%10),'#cfe8ff')}
function draw(){const e=EV[S.env];g.fillStyle=e.gr;g.fillRect(0,0,W,H);g.fillStyle=e.sk;g.fillRect(0,0,W,H*.1);
DC.forEach(dec);ell(P.cx,P.cy+3,P.rx+4,P.ry+4,e.g2);ell(P.cx,P.cy,P.rx,P.ry,e.wa);
g.fillStyle=e.w2;for(let i=0;i<14;i++){const yy=P.cy-P.ry+10+i*((P.ry*2-20)/14),dy=(yy-P.cy)/P.ry,hw=Math.sqrt(Math.max(0,1-dy*dy))*P.rx*.85;g.fillRect((P.cx-hw+((T*12+i*37)%Math.max(1,2*hw-14)))|0,yy|0,14,1)}
for(let i=0;i<Math.min(S.rb,6);i++){const a=i/6*6.28+.5,x=P.cx+Math.cos(a)*(P.rx+9),y=P.cy+Math.sin(a)*(P.ry+9);g.fillStyle='#ffe27a';g.fillRect(x-2|0,y-4|0,4,6);g.fillStyle='rgba(255,226,122,'+(.3+.2*Math.sin(T*4+i))+')';g.fillRect(x-4|0,y-6|0,8,10)}
g.strokeStyle='rgba(255,255,255,.7)';rg.forEach(r=>{if(r.r>0){g.globalAlpha=Math.max(0,1-r.r/110);g.beginPath();g.ellipse(P.cx,P.cy,r.r,r.r*.7,0,0,6.28);g.stroke()}});g.globalAlpha=1;
S.ducks.slice().sort((a,b)=>a.y-b.y).forEach(dd);
coins.forEach(c=>{const y=c.y+Math.sin(T*3+c.x)*1.5-Math.max(0,.3-c.a)*30;if(c.b){const s=8+Math.sin(T*8)*2;g.fillStyle='#ff6bd6';g.fillRect(c.x-s/2|0,y-s/2|0,s,s);g.fillStyle='#fff';g.fillRect(c.x-1|0,y-1|0,3,3);txt('BONUS',c.x-14,y-8,'#fff')}else{const w=Math.abs(Math.cos(T*4+c.x))*5+1;g.fillStyle='#b8860b';g.fillRect(c.x-w/2-1|0,y-4|0,w+2,8);g.fillStyle='#ffd23f';g.fillRect(c.x-w/2|0,y-3|0,w,6)}});
ps.forEach(p=>{g.globalAlpha=Math.min(1,p.l*2);if(p.txt)txt(p.txt,p.x,p.y,p.c);else{g.fillStyle=p.c;g.fillRect(p.x|0,p.y|0,p.s||2,p.s||2)}});g.globalAlpha=1;
if(flash>0){g.fillStyle='rgba(255,255,255,'+flash+')';g.fillRect(0,0,W,H)}}
function step(dt){S.ducks.forEach(d=>upd(d,dt));const ad=S.up[4]?6-.55*S.up[4]:1e9;
for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.a+=dt;if(c.b){if(c.a>15)coins.splice(i,1)}else if(c.a>ad)collect(c,1)}
for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.gr||0)*dt;p.l-=dt;if(p.l<=0)ps.splice(i,1)}
for(let i=rg.length-1;i>=0;i--){rg[i].r+=dt*70;if(rg[i].r>115)rg.splice(i,1)}
flash=Math.max(0,flash-dt*1.2);bt-=dt;if(bt<=0){bt=rnd(60,120);coins.push({x:rnd(30,W-30),y:P.cy+rnd(-P.ry*.6,P.ry*.6),v:cps()*40+100,a:0,b:1})}
if(S.env==3&&Math.random()<.4)ps.push({x:Math.random()*W,y:0,vx:rnd(-4,4),vy:rnd(12,22),l:H/15,c:'#fff',s:1})}
function tick(){if(S.mi.d!=today())S.mi={d:today(),p:[0,0,0,0],c:[0,0,0,0]};A.forEach((a,i)=>{if(!S.ach[i]&&a[1]()){S.ach[i]=1;const v=Math.floor(500+cps()*200);S.coins+=v;S.total+=v;sfx('buy');pop('Achievement!',a[0]+'<br>+'+fmt(v)+' coins')}});hud();refresh()}
function loop(n){const dt=Math.min((n-lt)/1000,.1);lt=n;T+=dt;step(dt);draw();requestAnimationFrame(loop)}
// ---------- start ----------
rs();addEventListener('resize',rs);S.ducks.forEach(initD);S.mi.d!=today()&&(S.mi={d:today(),p:[0,0,0,0],c:[0,0,0,0]});
catchUp();if(dReady())pop('Daily reward!','Day '+dStreak()+' of your streak. Collect your coins!',[['Claim',claimDaily]]);
ui();setInterval(tick,1000);setInterval(save,5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else{catchUp();lt=performance.now()}});addEventListener('pagehide',save);
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('service-worker.js').catch(()=>{}));
lt=performance.now();requestAnimationFrame(loop);
