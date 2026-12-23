/* La aventura de Nube: plataformas original para Nuestro Rincón */
(()=>{
const T=32,ROWS=12,H=T*ROWS;
const $=q=>document.querySelector(q);
const host=$('#s-games');if(!host)return;
const css=document.createElement('style');
css.textContent='#av{position:fixed;inset:0;z-index:9000;background:#000;display:none;touch-action:none;user-select:none;-webkit-user-select:none}#av.on{display:block}#av canvas{width:100%;height:100%;display:block}#av button{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));right:10px;border:0;border-radius:99px;padding:9px 14px;font-weight:800;background:#fff;color:#831843}';
document.head.appendChild(css);
const card=document.createElement('div');card.className='card';card.innerHTML='<h2>☁️ La aventura de Nube</h2><p>Deslizá a la izquierda de la pantalla para correr y tocá a la derecha para saltar.</p><button class="btn" type="button">▶ Jugar aventura</button>';
host.prepend(card);
const ov=document.createElement('div');ov.id='av';ov.innerHTML='<canvas></canvas><button type="button">✕ Salir</button>';document.body.appendChild(ov);
const cv=ov.querySelector('canvas'),c=cv.getContext('2d');
const LV=[
 {name:'Jardín de flores',sky:['#7dd3fc','#fce7f3'],hill:'#86efac',ground:'#a16207',top:'#4ade80',len:100,gaps:[[24,2],[47,3],[71,3]],walls:[[33,2],[57,2],[85,3]],foes:[18,30,41,55,64,80,90]},
 {name:'Noche estrellada',sky:['#1e1b4b','#7c3aed'],hill:'#312e81',ground:'#3730a3',top:'#a78bfa',len:115,gaps:[[20,3],[38,3],[60,3],[82,3],[96,3]],walls:[[30,2],[50,3],[74,2]],foes:[15,27,45,54,57,68,78,90,104]},
 {name:'Castillo de dulces',sky:['#f9a8d4','#fef3c7'],hill:'#fbcfe8',ground:'#9d174d',top:'#fb7185',len:125,gaps:[[22,3],[40,3],[63,3],[80,3]],walls:[[31,3],[53,2],[72,3]],foes:[16,27,36,49,58,60,69,89],boss:110}];
let L,map,foes,hearts,p,cam=0,n=0,lives=3,score=0,st='off',wait=0,t=0,last=0,boss,bumps=[],fx=[],unlocked=Number(localStorage.getItem('nr_av_level')||0);
const snd=f=>{try{if(window.nrSnd)window.nrSnd(f)}catch(e){}};
const key=(x,y)=>x+','+y;
function load(i){
  n=i;L=LV[i];map={};foes=[];hearts=[];bumps=[];fx=[];boss=null;
  for(let x=0;x<L.len;x++)if(!L.gaps.some(([g,w])=>x>=g&&x<g+w))for(let y=10;y<ROWS;y++)map[key(x,y)]='G';
  L.walls.forEach(([x,h])=>{for(let y=10-h;y<10;y++){map[key(x,y)]='W';map[key(x+1,y)]='W'}});
  // filas de bloques flotantes: ? = regalo, B = ladrillo
  for(let x=10,k=0;x<L.len-20;x+=17,k++){if([...L.gaps,...L.walls.map(([w])=>[w,2])].some(([g,w])=>g<x+8&&g+w>x-3))continue;['B','?','B','?','B'].forEach((b,j)=>{if(!map[key(x+j,9)])map[key(x+j,7)]=b});
    for(let j=0;j<4;j++)hearts.push({x:(x+7+j)*T+16,y:(7-(j===1||j===2))*T+16})}
  L.foes.forEach(x=>foes.push({x:x*T,y:9*T+4,w:28,h:28,vx:-45,vy:0,dead:0}));
  if(L.boss)boss={x:L.boss*T,y:7*T,w:64,h:64,vx:-60,vy:0,hp:3,dead:0,hurt:0,boss:true};
  spawn();st='intro';wait=1.6;
}
function spawn(){p={x:2*T,y:8*T,w:22,h:28,vx:0,vy:0,ground:false,coyote:0,buf:0,big:false,jumps:0,feather:0,inv:1.5,face:1,run:0,squash:0};cam=0}
const solid=(x,y)=>map[key(Math.floor(x/T),Math.floor(y/T))];
function move(o,dt,onHead){
  o.x+=o.vx*dt;
  const side=o.vx>0?o.x+o.w:o.x;let wall=false;
  if(solid(side,o.y+2)||solid(side,o.y+o.h-2)){o.x=o.vx>0?Math.floor(side/T)*T-o.w-.01:(Math.floor(side/T)+1)*T+.01;wall=true}
  o.y+=o.vy*dt;o.ground=false;
  if(o.vy>=0){const b=o.y+o.h;if(solid(o.x+3,b)||solid(o.x+o.w-3,b)){o.y=Math.floor(b/T)*T-o.h;o.vy=0;o.ground=true}}
  else{const hx=[o.x+o.w/2,o.x+3,o.x+o.w-3].find(x=>solid(x,o.y));if(hx!==undefined){const gx=Math.floor(hx/T),gy=Math.floor(o.y/T);o.y=(gy+1)*T;o.vy=0;if(onHead)onHead(gx,gy)}}
  return wall;
}
function head(x,y){
  const k=key(x,y),b=map[k];bumps.push({x,y,t:0});
  if(b==='?'){map[k]='U';score+=100;snd('coin');
    const r=(x*7)%3;if(r===0){grow();pop(x,y,'🍪')}else if(r===1&&n>0){p.feather=15;pop(x,y,'🪶')}else pop(x,y,'💖')}
  else if(b==='B'&&p.big){delete map[k];score+=50;snd('boom');for(let i=0;i<4;i++)fx.push({x:x*T+16,y:y*T+16,vx:(i%2?90:-90),vy:-250+i*40,t:0,e:'🧱'})}
}
function pop(x,y,e){fx.push({x:x*T+16,y:y*T-6,vx:0,vy:-220,t:0,e})}
function grow(){if(!p.big){p.big=true;p.h=40;p.y-=12;p.squash=.3}}
function hurt(){
  if(p.inv>0)return;
  if(p.big){p.big=false;p.h=28;p.y+=12;p.inv=2;snd('lose')}else die();
}
function die(){if(st!=='play')return;st='dying';wait=1.6;p.vy=-480;snd('lose')}
const over=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const pad={dir:0,jump:false,id:null,x0:0};
function jumpPress(){
  if(st==='over'){lives=3;score=0;load(n);return}
  if(st==='win'){load((n+1)%LV.length);return}
  pad.jump=true;if(p)p.buf=.13;
}
function update(dt){
  if(st==='intro'){wait-=dt;if(wait<=0)st='play';return}
  if(st==='dying'){wait-=dt;p.vy+=1500*dt;p.y+=p.vy*dt;if(wait<=0){if(--lives<=0)st='over';else load(n)}return}
  if(st!=='play')return;
  const aim=pad.dir*200,acc=p.ground?900:600;
  p.vx+=Math.max(-acc*dt,Math.min(acc*dt,aim-p.vx));
  if(pad.dir)p.face=Math.sign(pad.dir);
  p.buf-=dt;p.coyote=p.ground?.1:p.coyote-dt;p.feather-=dt;p.inv-=dt;p.squash=Math.max(0,p.squash-dt);
  if(p.buf>0&&(p.coyote>0||(p.feather>0&&p.jumps<1))){if(p.coyote<=0)p.jumps++;p.vy=-620;p.buf=0;p.coyote=0;snd('pop')}
  if(!pad.jump&&p.vy<-250)p.vy=-250;
  p.vy=Math.min(700,p.vy+1700*dt);
  const was=p.ground;move(p,dt,head);
  if(p.ground){p.jumps=0;if(!was)p.squash=.14}
  p.x=Math.max(cam,p.x);p.run+=Math.abs(p.vx)*dt/18;
  if(p.y>H)die();
  for(const f of boss?[...foes,boss]:foes){
    if(f.dead){f.dead+=dt;continue}
    if(f.x>cam+cv.width/scale+40)continue;
    f.vy=Math.min(600,f.vy+1500*dt);const d=f.vx;
    if(move(f,dt))f.vx=-d;
    if(f.boss){f.hurt-=dt;if(f.ground&&Math.random()<dt*.9)f.vy=-520;if(f.x<(L.boss-12)*T)f.vx=Math.abs(f.vx);if(f.x>(L.boss+6)*T)f.vx=-Math.abs(f.vx)}
    if(over(p,f)){
      if(p.vy>60&&p.y+p.h-f.y<18+f.h*.2){p.vy=pad.jump?-520:-330;snd('hit');
        if(f.boss){if(f.hurt<=0){f.hurt=1;if(--f.hp<=0){f.dead=.01;score+=2000}}}else{f.dead=.01;score+=200}}
      else if(!f.boss||f.hurt<=0)hurt();
    }
  }
  foes=foes.filter(f=>f.dead<.5&&f.y<H+50);
  hearts=hearts.filter(h=>{if(Math.abs(h.x-p.x-11)<20&&Math.abs(h.y-p.y-p.h/2)<26){score+=50;snd('coin');return false}return true});
  if(p.x>(L.len-6)*T&&(!boss||boss.dead)){st='win';score+=1000;unlocked=Math.max(unlocked,(n+1)%LV.length);localStorage.setItem('nr_av_level',unlocked);snd('win')}
  if(boss&&!boss.dead)p.x=Math.min(p.x,(L.boss+8)*T);
}
let scale=1;
function resize(){const d=Math.min(2,devicePixelRatio||1);cv.width=ov.clientWidth*d;cv.height=ov.clientHeight*d;scale=Math.min(cv.height/H,cv.width/340)}
const oval=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
const text=(s,x,y,size,col='#fff')=>{c.font='900 '+size+'px system-ui';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#4c1d95';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
function nube(){
  if(p.inv>0&&st==='play'&&Math.floor(t*12)%2)return;
  const s=p.big?1.4:1,sq=p.squash>0?p.squash:0,air=!p.ground,step=air?0:Math.sin(p.run*3)*(Math.abs(p.vx)>20?4:0);
  c.save();c.translate(p.x+11,p.y+p.h);c.scale(p.face*s*(1+sq),s*(1-sq+(air?.08:0)));
  oval(-7+step,-2,6,3,'#8b6cf0');oval(7-step,-2,6,3,'#8b6cf0');
  const ear=air?-.5:Math.sin(p.run*3)*.15;
  [-6,6].forEach(x=>{c.save();c.translate(x,-22);c.rotate(x/20+ear);oval(0,-7,4,10,'#c4b5fd');oval(0,-7,2,6,'#fbcfe8');c.restore()});
  oval(0,-14,13,12.5,'#c4b5fd');oval(2,-10,8,7,'#f5f3ff');
  oval(1,-17,2.4,3,'#3b0764');oval(8,-17,2.4,3,'#3b0764');oval(2,-18,1,1,'#fff');oval(9,-18,1,1,'#fff');oval(10,-12,3,2,'#f9a8d4');
  if(p.feather>0){c.font='13px system-ui';c.textAlign='center';c.fillText('🪶',-13,-14)}
  c.restore();
}
function grump(f){
  c.save();c.translate(f.x+f.w/2,f.y+f.h);const s=f.w/28;c.scale(s,f.dead?s*.3:s);
  const col=f.boss?(f.hurt>0&&Math.floor(t*14)%2?'#fecaca':'#475569'):'#94a3b8';
  oval(-8,-10,9,9,col);oval(8,-10,9,9,col);oval(0,-17,11,11,col);oval(0,-8,15,8,col);
  oval(-5,-13,2,2.5,'#111827');oval(5,-13,2,2.5,'#111827');
  c.strokeStyle='#111827';c.lineWidth=2;c.beginPath();c.moveTo(-9,-19);c.lineTo(-2,-15);c.moveTo(9,-19);c.lineTo(2,-15);c.moveTo(-4,-6);c.quadraticCurveTo(0,-9,4,-6);c.stroke();
  const w=Math.sin(t*12)*3;oval(-7+w,-1,5,3,'#1f2937');oval(7-w,-1,5,3,'#1f2937');c.restore();
}
function draw(){
  const W=cv.width/scale;c.setTransform(1,0,0,1,0,0);c.fillStyle=L.ground;c.fillRect(0,0,cv.width,cv.height);
  c.setTransform(scale,0,0,scale,0,(cv.height-H*scale)/2);
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,L.sky[0]);g.addColorStop(1,L.sky[1]);c.fillStyle=g;c.fillRect(0,-400,W,H+400);
  for(let i=-1;i<W/180+1;i++){const x=i*180-(cam*.3)%180;oval(x+90,H-40,110,80,L.hill);oval(x+40,60+(i&1)*40,28,12,'#ffffff99');oval(x+60,54+(i&1)*40,20,14,'#ffffff99')}
  cam=Math.max(cam,Math.min(p.x-W*.38,L.len*T-W));
  c.save();c.translate(-cam,0);
  for(let x=Math.floor(cam/T);x<(cam+W)/T+1;x++)for(let y=0;y<ROWS;y++){
    const b=map[key(x,y)];if(!b)continue;const bp=bumps.find(q=>q.x===x&&q.y===y),X=x*T,Y=y*T-(bp?Math.sin(bp.t/.2*Math.PI)*9:0);
    c.fillStyle={G:L.ground,W:L.top,B:'#c2410c','?':'#f472b6',U:'#a8a29e'}[b];c.fillRect(X,Y,T+.5,T+.5);
    if(b==='G'){if(y===10){c.fillStyle=L.top;c.fillRect(X,Y,T+.5,8)}}
    else{c.strokeStyle='#00000055';c.lineWidth=2;c.strokeRect(X+1,Y+1,T-2,T-2);
      if(b==='?')text('🎁',X+16,Y+23+Math.sin(t*5)*1.5,18);if(b==='B'){c.fillStyle='#fed7aa';c.fillRect(X+4,Y+15,24,2);c.fillRect(X+15,Y+4,2,11)}}
  }
  hearts.forEach(h=>text('💗',h.x,h.y+6+Math.sin(t*4+h.x)*3,16));
  foes.forEach(grump);if(boss&&boss.dead<.6){grump(boss);text('❤'.repeat(boss.hp),boss.x+32,boss.y-8,14,'#fb7185')}
  const gx=(L.len-4)*T;c.fillStyle='#78350f';c.fillRect(gx+12,8*T,8,2*T);c.fillStyle='#e11d48';c.fillRect(gx-4,7*T,40,34);text('💌',gx+16,7*T+25,20);
  nube();fx.forEach(q=>text(q.e,q.x,q.y,18));
  c.restore();
  text('Mundo '+(n+1)+'   💗 '+score+'   Vidas '+lives,W/2-20,62,14);
  const msg={intro:['Mundo '+(n+1),L.name],over:['Fin del juego 💔','Tocá a la derecha para reintentar'],win:[n===2?'¡Ganaron! 💞':'¡Carta entregada! 💌','Tocá a la derecha para seguir']}[st];
  if(msg){c.fillStyle='#0008';c.fillRect(0,-400,W,H+800);text(msg[0],W/2,H/2-10,26);text(msg[1],W/2,H/2+24,14)}
}
function loop(now){
  if(st==='off')return;const dt=Math.min(.025,(now-last)/1000||0);last=now;t+=dt;
  update(dt);bumps.forEach(q=>q.t+=dt);bumps=bumps.filter(q=>q.t<.2);fx.forEach(q=>{q.t+=dt;q.vy+=500*dt;q.x+=q.vx*dt;q.y+=q.vy*dt});fx=fx.filter(q=>q.t<.8);
  draw();requestAnimationFrame(loop);
}
let jid=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);
  if(e.clientX<innerWidth/2){pad.id=e.pointerId;pad.x0=e.clientX}else{jid=e.pointerId;jumpPress()}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pad.id)return;const d=e.clientX-pad.x0;pad.dir=Math.abs(d)<8?0:Math.max(-1,Math.min(1,d/40));if(Math.abs(d)>45)pad.x0=e.clientX-45*Math.sign(d)});
const up=e=>{if(e.pointerId===pad.id){pad.id=null;pad.dir=0}if(e.pointerId===jid){jid=null;pad.jump=false}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('resize',()=>{if(st!=='off')resize()});
function close(){st='off';ov.classList.remove('on');document.body.style.overflow=''}
ov.querySelector('button').onclick=close;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&st!=='off')close()});
card.querySelector('button').onclick=()=>{ov.classList.add('on');document.body.style.overflow='hidden';resize();lives=3;score=0;pad.dir=0;pad.jump=false;load(unlocked);last=performance.now();requestAnimationFrame(loop)};
})();
