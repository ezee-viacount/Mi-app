/* La aventura de Nube: plataformas original para Nuestro Rincón */
(()=>{
const T=32,ROWS=12,H=T*ROWS;
const $=q=>document.querySelector(q);
const host=$('#s-games');if(!host)return;
const css=document.createElement('style');
css.textContent='#av{position:fixed;inset:0;width:100vw;height:100dvh;z-index:9000;background:#09051f;display:none;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}#av.on{display:block}#av canvas{width:100%;height:100%;display:block}#av button{position:absolute;border:2px solid #ffffffbb;border-radius:50%;background:linear-gradient(145deg,#6d4acb99,#211344bb);box-shadow:0 4px 14px #09051f88,inset 0 1px 5px #ffffff55;color:#fff;font:900 26px system-ui;touch-action:none;backdrop-filter:blur(5px)}#av button:active{transform:scale(.94);background:#ec4899bb}#av .r{top:max(8px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));border-radius:99px;padding:7px 14px;font-size:14px}#av .x{top:max(8px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));border-radius:99px;padding:7px 14px;font-size:14px}#av .dp{position:absolute;left:max(22px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));width:clamp(140px,23vw,190px);height:clamp(64px,15vh,86px);display:flex;gap:12px}#av .dp i{flex:1;display:grid;place-items:center;border:2px solid #ffffffbb;border-radius:22px;background:#28194f99;color:#fff;font:normal 30px system-ui;pointer-events:none;box-shadow:inset 0 2px 8px #ffffff22}#av .dp i.on{background:#ec4899cc}#av .j{right:max(24px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:clamp(68px,12vh,92px);height:clamp(68px,12vh,92px)}#av .f{right:clamp(108px,19vh,142px);bottom:max(20px,env(safe-area-inset-bottom));width:clamp(58px,10vh,76px);height:clamp(58px,10vh,76px);display:none}#av .d{left:50%;transform:translateX(-50%);bottom:max(18px,env(safe-area-inset-bottom));width:58px;height:58px;display:none;font-size:22px}#av button .av-icon{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}#av .dp i{padding:8px}#av .f{padding:10px}#av .j{padding:10px}#av.portrait .dp{left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));width:min(42vw,166px);height:62px;gap:7px}#av.portrait .j{right:max(12px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));width:68px;height:68px;display:block}#av.portrait .f{right:88px;bottom:max(16px,env(safe-area-inset-bottom));width:54px;height:54px}#av.portrait .d{left:50%;bottom:max(12px,env(safe-area-inset-bottom));width:52px;height:52px}#av.portrait .r{display:block}';
css.textContent += '#s-games .card:has(.av-hint){border:1px solid #c4b5fd;background:linear-gradient(145deg,#24134f,#4c1d95);box-shadow:0 12px 35px #09051f66;border-radius:22px;padding:22px}#s-games .card .av-hint{font-size:12px;opacity:.8;margin-top:12px}';
css.textContent+='#av.rot .dp{left:22px;bottom:16px;width:170px;height:76px}#av.rot .j{right:28px;bottom:18px;width:80px;height:80px}#av.rot .f{right:122px;bottom:22px;width:64px;height:64px}';
css.textContent+='#av:not(.portrait) .dp{width:216px;height:92px;gap:14px;left:max(18px,env(safe-area-inset-left))}#av:not(.portrait) .j{width:100px;height:100px;right:max(22px,env(safe-area-inset-right));bottom:18px}#av:not(.portrait) .f{width:72px;height:72px;right:max(142px,env(safe-area-inset-right));bottom:20px}#av .dp::after,#av .j::after{content:"";position:absolute;inset:-16px;border-radius:inherit}';
css.textContent += '#av.menu .dp,#av.menu .j,#av.menu .f,#av.menu .d,#av.menu .r{display:none!important}#av.menu .x{display:block}#av canvas{touch-action:none}';
document.head.appendChild(css);
const card=document.createElement('div');card.className='card';card.innerHTML='<h2>☁️ La aventura de Nube <small style="font-size:11px;opacity:.6">v30</small></h2><p>15 niveles en tres mundos mágicos. Desbloqueá nuevas etapas y elegí cualquier nivel que ya hayas superado.</p><button class="btn" type="button">🗺️ Elegir nivel</button><p class="av-hint">← → Mover · ▲ Saltar · Explorá los tubos y reuní potenciadores</p>';
host.prepend(card);
const ov=document.createElement('div');ov.id='av';ov.innerHTML='<canvas></canvas><button class="d" type="button"><img class="av-icon" src="./NUBE_ASSETS/ui/ui_tuberia.png" alt="Entrar al tubo"></button><button class="x" type="button">✕ Salir</button><button class="r" type="button">🔄 Girar</button><div class="dp"><i><img class="av-icon" src="./NUBE_ASSETS/ui/ui_izquierda.png" alt="Izquierda"></i><i><img class="av-icon" src="./NUBE_ASSETS/ui/ui_derecha.png" alt="Derecha"></i></div><button class="f" type="button"><img class="av-icon" src="./NUBE_ASSETS/ui/ui_flor.png" alt="Disparar flor"></button><button class="j" type="button"><img class="av-icon" src="./NUBE_ASSETS/ui/ui_saltar.png" alt="Saltar"></button>';document.body.appendChild(ov);
const cv=ov.querySelector('canvas'),c=cv.getContext('2d',{alpha:false,desynchronized:true});
const ASSET_ROOT='./NUBE_ASSETS/';
const imageCache=new Map();
function imageAsset(path){
  if(imageCache.has(path))return imageCache.get(path);
  const im=new Image();im.decoding='async';im.src=ASSET_ROOT+path;imageCache.set(path,im);return im;
}
function imageReady(im){return !!(im&&im.complete&&im.naturalWidth>0)}
function drawAsset(path,x,y,w,h,flip=false){
  const im=imageAsset(path);if(!imageReady(im))return false;
  if(flip){c.save();c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,0,0,w,h);c.restore()}
  else c.drawImage(im,x,y,w,h);
  return true;
}
const ANIM={
 nube_idle:{file:'characters/nube_idle.png',frames:8,fw:64,fh:64,fps:8,loop:true},
 nube_caminar:{file:'characters/nube_caminar.png',frames:8,fw:64,fh:64,fps:10,loop:true},
 nube_correr:{file:'characters/nube_correr.png',frames:10,fw:64,fh:64,fps:14,loop:true},
 nube_salto:{file:'characters/nube_salto.png',frames:5,fw:64,fh:64,fps:12,loop:false},
 nube_caida:{file:'characters/nube_caida.png',frames:4,fw:64,fh:64,fps:10,loop:true},
 nube_aterrizaje:{file:'characters/nube_aterrizaje.png',frames:4,fw:64,fh:64,fps:14,loop:false},
 nube_doble_salto:{file:'characters/nube_doble_salto.png',frames:6,fw:64,fh:64,fps:14,loop:false},
 nube_recibir_danio:{file:'characters/nube_recibir_danio.png',frames:4,fw:64,fh:64,fps:12,loop:false},
 nube_celebrar:{file:'characters/nube_celebrar.png',frames:8,fw:64,fh:64,fps:10,loop:true},
 nube_morir:{file:'characters/nube_morir.png',frames:6,fw:64,fh:64,fps:10,loop:false},
 nube_transformacion:{file:'characters/nube_transformacion.png',frames:8,fw:64,fh:64,fps:12,loop:false},
 nube_victoria:{file:'characters/nube_victoria.png',frames:8,fw:64,fh:64,fps:10,loop:true},
 enemigo_nube_idle:{file:'enemies/enemigo_nube_idle.png',frames:6,fw:64,fh:64,fps:8,loop:true},
 enemigo_nube_caminar:{file:'enemies/enemigo_nube_caminar.png',frames:8,fw:64,fh:64,fps:10,loop:true},
 enemigo_nube_danio:{file:'enemies/enemigo_nube_danio.png',frames:4,fw:64,fh:64,fps:12,loop:false},
 enemigo_nube_muerte:{file:'enemies/enemigo_nube_muerte.png',frames:6,fw:64,fh:64,fps:10,loop:false},
 enemigo_abeja_idle:{file:'enemies/enemigo_abeja_idle.png',frames:6,fw:64,fh:64,fps:10,loop:true},
 enemigo_abeja_volar:{file:'enemies/enemigo_abeja_volar.png',frames:8,fw:64,fh:64,fps:12,loop:true},
 enemigo_abeja_danio:{file:'enemies/enemigo_abeja_danio.png',frames:4,fw:64,fh:64,fps:12,loop:false},
 enemigo_abeja_muerte:{file:'enemies/enemigo_abeja_muerte.png',frames:6,fw:64,fh:64,fps:10,loop:false},
 enemigo_pinchos_idle:{file:'enemies/enemigo_pinchos_idle.png',frames:4,fw:64,fh:64,fps:6,loop:true},
 enemigo_pinchos_danio:{file:'enemies/enemigo_pinchos_danio.png',frames:4,fw:64,fh:64,fps:10,loop:false},
 enemigo_pinchos_muerte:{file:'enemies/enemigo_pinchos_muerte.png',frames:5,fw:64,fh:64,fps:10,loop:false},
 rey_tormenta_idle:{file:'bosses/rey_tormenta_idle.png',frames:8,fw:128,fh:128,fps:8,loop:true},
 rey_tormenta_caminar:{file:'bosses/rey_tormenta_caminar.png',frames:8,fw:128,fh:128,fps:8,loop:true},
 rey_tormenta_danio:{file:'bosses/rey_tormenta_danio.png',frames:4,fw:128,fh:128,fps:12,loop:false},
 rey_tormenta_muerte:{file:'bosses/rey_tormenta_muerte.png',frames:8,fw:128,fh:128,fps:8,loop:false}
};
const EFFECTS={
 fx_salto:{file:'effects/fx_salto.png',frames:6,fps:16},fx_aterrizaje:{file:'effects/fx_aterrizaje.png',frames:4,fps:14},
 fx_doble_salto:{file:'effects/fx_doble_salto.png',frames:6,fps:14},fx_recoleccion:{file:'effects/fx_recoleccion.png',frames:6,fps:14},
 fx_explosion:{file:'effects/fx_explosion.png',frames:8,fps:12},fx_danio:{file:'effects/fx_danio.png',frames:4,fps:12},
 fx_checkpoint:{file:'effects/fx_checkpoint.png',frames:8,fps:10},fx_disparo_flor:{file:'effects/fx_disparo_flor.png',frames:4,fps:14}
};
function drawSheet(name,actor,x,y,w,h,flip=false){
  const spec=ANIM[name];if(!spec)return false;const im=imageAsset(spec.file);if(!imageReady(im))return false;
  if(actor._animName!==name){actor._animName=name;actor._animStarted=t}
  const raw=Math.max(0,Math.floor((t-(actor._animStarted||0))*spec.fps));
  const frame=spec.loop?raw%spec.frames:Math.min(spec.frames-1,raw),sx=frame*spec.fw;
  c.save();if(flip){c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,sx,0,spec.fw,spec.fh,0,0,w,h)}
  else c.drawImage(im,sx,0,spec.fw,spec.fh,x,y,w,h);c.restore();return true;
}
function drawEffect(name,q,size=32){
  const spec=EFFECTS[name];if(!spec)return false;const im=imageAsset(spec.file);if(!imageReady(im))return false;
  const frame=Math.min(spec.frames-1,Math.floor(q.t*spec.fps));c.drawImage(im,frame*32,0,32,32,q.x-size/2,q.y-size/2,size,size);return true;
}
const THEME=['jardin','noche','dulces'];
const TILE_SUFFIX={G:'suelo',W:'muro',B:'destructible','?':'sorpresa',U:'usado',S:'escalon'};
function themeIndex(){return Math.floor(n/5)}
function currentTheme(){return THEME[themeIndex()]||THEME[0]}
function parallaxLayer(layer,rate,W,worldSpace=false){
  const path=`backgrounds/fondo_${currentTheme()}_${layer}.png`,im=imageAsset(path);
  if(!imageReady(im))return false;
  const off=(cam*rate)%im.width;
  if(worldSpace){for(let x=cam-off-im.width;x<cam+W+im.width;x+=im.width)c.drawImage(im,x,0,im.width,H)}
  else{for(let x=-off-im.width;x<W+im.width;x+=im.width)c.drawImage(im,x,0,im.width,H)}
  return true;
}
function preloadGameAssets(){
  Object.values(ANIM).forEach(a=>imageAsset(a.file));Object.values(EFFECTS).forEach(a=>imageAsset(a.file));
  const themes=['jardin','noche','dulces'];
  for(const theme of themes){for(const part of ['cielo','medio','frente'])imageAsset(`backgrounds/fondo_${theme}_${part}.png`);
    for(const suffix of ['suelo','muro','destructible','sorpresa','usado','escalon'])imageAsset(`tiles/tile_${theme}_${suffix}.png`);imageAsset(`tiles/tuberia_${theme}.png`)}
  ['items/corazon.png','items/hongo_crecimiento.png','items/hongo_vida_extra.png','items/flor_poder.png','items/estrella_magica.png','tiles/plataforma_nube_movil.png',
   'backgrounds/arbol_jardin.png','backgrounds/pino_noche.png','backgrounds/farol_noche.png','backgrounds/arbol_dulce.png','backgrounds/macizo_flores.png',
   'ui/ui_vida.png','ui/ui_estrella.png','ui/ui_flor.png','ui/ui_izquierda.png','ui/ui_derecha.png','ui/ui_saltar.png','ui/ui_tuberia.png'].forEach(imageAsset);
}
preloadGameAssets();
const WORLD_TEMPLATES=[
 {name:'Jardín de flores',zone:'Jardín',sky:['#5cbcf5','#d9f2ff'],hill:'#6fd06f',ground:'#a0612b',top:'#4cc94c',deco:['🌷','🌳','🌼','🍄'],len:210,gaps:[[34,2],[68,3],[104,2],[139,3],[166,3]],walls:[[25,2],[48,3],[84,2],[121,3],[153,2]],foes:[16,30,42,55,57,76,92,96,113,131,147,160,176],spikes:[90,157],bees:[62,117]},
 {name:'Noche estrellada',zone:'Noche',sky:['#0f0a33','#5b3fa8'],hill:'#2b2470',ground:'#2e2a6e',top:'#8b7cf0',deco:['🌲','🏮','🌙','✨'],len:220,gaps:[[30,3],[58,3],[88,3],[118,3],[148,3],[176,3]],walls:[[22,2],[45,3],[74,2],[104,3],[133,2],[163,3]],foes:[15,38,52,66,82,98,111,128,142,158,170,188],spikes:[36,68,94,155],bees:[50,80,125,172]},
 {name:'Castillo de dulces',zone:'Dulces',sky:['#ff9ccb','#fff0d6'],hill:'#ffc4e1',ground:'#8a1f52',top:'#ff7aa8',deco:['🍭','🧁','🍬','🍩'],len:230,gaps:[[28,3],[52,3],[78,3],[108,3],[136,3],[162,3]],walls:[[20,2],[41,3],[66,3],[94,2],[123,3],[150,3]],foes:[15,35,47,60,72,86,100,116,130,145,157,175,185],spikes:[37,88,118,170],bees:[57,104,142]}
];
function addVariantGap(candidate,width,gaps,walls,limit){
  let x=candidate;
  while(x<limit-14&&(gaps.some(([g,w])=>x<g+w+7&&x+width>g-7)||walls.some(([w])=>Math.abs(w-x)<6)))x+=13;
  if(x<limit-14)gaps.push([x,width]);
}
const LV=[];
WORLD_TEMPLATES.forEach((base,world)=>{
  const mid=x=>x>=40&&x<150;
  const baseGaps=[...base.gaps.map(v=>[...v]),...base.gaps.filter(([x])=>mid(x)).map(([x,w])=>[x+150,w])];
  const baseWalls=[...base.walls.map(v=>[...v]),...base.walls.filter(([x])=>mid(x)).map(([x,h])=>[x+150,h])];
  const baseFoes=[...base.foes,...base.foes.filter(mid).map(x=>x+150)];
  const baseSpikes=[...base.spikes,...base.spikes.filter(mid).map(x=>x+150)];
  const baseBees=[...base.bees,...base.bees.filter(mid).map(x=>x+150)];
  for(let stage=0;stage<5;stage++){
    const len=base.len+110+stage*18;
    const gaps=baseGaps.map(([x,w],i)=>[x,Math.min(4,w+(stage>=3&&i%2===1?1:0)+(stage>=4&&i%3===0?1:0))]);
    const walls=baseWalls.map(([x,h],i)=>[x,Math.min(4,h+(stage>=2&&i%3===0?1:0))]);
    if(stage>=2)addVariantGap(base.len+18,stage>=4?3:2,gaps,walls,len);
    if(stage>=4)addVariantGap(base.len+58,3,gaps,walls,len);
    const foes=[...baseFoes];
    for(let j=0;j<stage;j++)foes.push(base.len+18+j*25);
    const spikes=[...baseSpikes];
    if(stage>=2)spikes.push(base.len+34);
    if(stage>=4)spikes.push(base.len+82);
    const bees=[...baseBees];
    if(stage>=3)bees.push(base.len+54);
    LV.push({...base,name:`${base.name} · Nivel ${stage+1}`,zone:base.zone,stage:stage+1,world:world+1,
      len,gaps,walls,foes,spikes,bees,boss:stage===4?len-18:undefined});
  }
});
function readUnlockedLevel(){
  try{
    const current=Number(localStorage.getItem('nr_av_unlocked_level'));
    if(Number.isFinite(current)&&current>=1)return Math.max(1,Math.min(LV.length,Math.floor(current)));
    const legacy=Number(localStorage.getItem('nr_av_level'));
    if(Number.isFinite(legacy)&&legacy>=0)return Math.max(1,Math.min(LV.length,Math.floor(legacy)*5+1));
  }catch(e){}
  return 1;
}
let coins=0,L,map,foes,hearts,p,cam=0,n=0,lives=3,score=0,st='off',wait=0,t=0,last=0,boss,bumps=[],fx=[],shots=[],powerups=[],secretCoins=[],tubeXs=[],cloudPlatforms=[],check=false,time=400,unlockedLevel=readUnlockedLevel(),landscapeReady=false,secretUntil=0,selectedLevel=0;
const snd=f=>{try{if(window.nrSnd)window.nrSnd(f)}catch(e){}};
const key=(x,y)=>x+','+y;
function load(i,keep){
  i=Math.max(0,Math.min(LV.length-1,Math.floor(i)));n=i;L=LV[i];map={};foes=[];hearts=[];bumps=[];fx=[];shots=[];powerups=[];secretCoins=[];tubeXs=[];cloudPlatforms=[];boss=null;if(!keep)check=false;time=400;
  for(let x=0;x<L.len;x++)if(!L.gaps.some(([g,w])=>x>=g&&x<g+w))for(let y=10;y<ROWS;y++)map[key(x,y)]='G';
  L.walls.filter(([x])=>!L.gaps.some(([g,w])=>g<x+4&&g+w>x-2)).forEach(([x,h])=>{for(let y=10-h;y<10;y++){map[key(x,y)]='W';map[key(x+1,y)]='W'}});
  for(let x=9,k=0;x<L.len-35;x+=13,k++){if([...L.gaps,...L.walls.map(([w])=>[w,2])].some(([g,w])=>g<x+8&&g+w>x-3))continue;
    (k%3?'B?B':'B?B?B').split('').forEach((b,j)=>map[key(x+j,7)]=b);
    if(k%2)for(let j=0;j<3;j++){map[key(x+j+1,4)]=j===1&&k%4===1?'?':'B';hearts.push({x:(x+j+1)*T+16,y:3*T+16})}
    else for(let j=0;j<4;j++)hearts.push({x:(x+j)*T+16,y:(5-(j===1||j===2))*T+16})}
  if(!L.boss)for(let j=0;j<4;j++)for(let h=0;h<=Math.min(j,2);h++)map[key(L.len-16+j,9-h)]='S';
  const add=(x,type,y)=>(map[key(x,10)]&&!map[key(x,9)])&&foes.push({x:x*T,y,base:y,w:28,h:28,vx:type==='bee'?-60:-45,vy:0,dead:0,type});
  const clear=x=>[-2,-1,0,1,2].every(d=>map[key(x+d,10)]&&!map[key(x+d,9)])&&![-1,0,1].some(d=>map[key(x+d,7)]);
  tubeXs=[.22,.49,.78].map(r=>{const x=Math.floor(L.len*r);for(let d=0;d<20;d++){if(clear(x+d))return x+d;if(clear(x-d))return x-d}}).filter(x=>x!==undefined);
  tubeXs.forEach(x=>{map[key(x,8)]=map[key(x,9)]='T'});
  L.foes.forEach(x=>add(x,'cloud',9*T+4));L.spikes.forEach(x=>add(x,'spike',9*T+4));L.bees.forEach(x=>add(x,'bee',6*T));
  if(L.boss)boss={x:L.boss*T,y:7*T,w:64,h:64,vx:-60,vy:0,hp:5,dead:0,hurt:0,boss:true};
  cloudPlatforms=L.gaps.filter((_,i)=>i===1||i===3).map(([g,w],i)=>({x:(g+w/2)*T-38,y:7.8*T+i*5,prevY:7.8*T+i*5,baseY:7.8*T+i*5,w:76,h:14,phase:i*1.8,speed:1.35,amp:7}));
  for(const x of [Math.floor(L.len*.31),Math.floor(L.len*.72)]){if(!L.gaps.some(([g,w])=>x>=g-2&&x<=g+w+2))powerups.push({x:x*T+16,y:9*T-8,kind:'life',vy:0,life:0,hidden:true})}
  spawn(check?Math.floor(L.len/2):2);if(check)foes=foes.filter(f=>f.x>p.x+200||f.x<p.x-200);st='intro';wait=1.6;
}
function openLevelMenu(){
  st='menu';selectedLevel=0;pad.dir=0;pad.jump=false;pad.id=null;keys?.clear?.();
  ov.classList.add('menu');
}
function startLevel(levelIndex){
  if(!Number.isInteger(levelIndex)||levelIndex<0||levelIndex>=unlockedLevel||levelIndex>=LV.length)return;
  selectedLevel=levelIndex;ov.classList.remove('menu');lives=3;score=0;coins=0;check=false;pad.dir=0;pad.jump=false;
  load(levelIndex);last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}
function spawn(x){while(!map[key(x,10)]||map[key(x,9)])x++;p={x:x*T,y:8*T,w:22,h:28,vx:0,vy:0,ground:false,coyote:0,buf:0,big:false,fire:false,cool:0,inv:1.5,face:1,run:0,squash:0,airJump:true,platformId:-1,animOneShot:'',animUntil:0};cam=Math.max(0,p.x-200);ov.querySelector('.f').style.display='none'}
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
function addCoin(){if(++coins>=100){coins-=100;lives=Math.min(9,lives+1);say(p.x,p.y-20,'¡1 VIDA!')}}
function head(x,y){
  const k=key(x,y),b=map[k];
  if(b==='?'||b==='B')foes.forEach(f=>{if(!f.dead&&f.x+f.w>x*T&&f.x<(x+1)*T&&Math.abs(f.y+f.h-y*T)<8)kill(f)});bumps.push({x,y,t:0});
  if(b==='?'){map[k]='U';score+=100;snd('coin');const kind=x%7===0?'star':x%3===0?(p.big?'flower':'mushroom'):'heart';
    if(kind==='heart'){addCoin();say(x*T+16,y*T-8,'💗 +1')}else powerups.push({x:x*T+16,y:y*T-12,kind,vy:-220,life:0,dir:80});}
  else if(b==='B'&&p.big){delete map[k];score+=50;snd('boom');for(let i=0;i<4;i++)fx.push({x:x*T+16,y:y*T+16,vx:(i%2?90:-90),vy:-250+i*40,t:0,e:'🧱',effect:'fx_explosion'})}
}
function say(x,y,e){fx.push({x,y,vx:0,vy:-90,t:0,e})}
function pop(x,y,e){if(e.length>3)say(x*T+16,y*T,e);fx.push({x:x*T+16,y:y*T-6,vx:0,vy:-220,t:0,e,effect:'fx_recoleccion'})}
function grow(){if(!p.big){p.big=true;p.h=40;p.y-=12;p.squash=.3;p.animOneShot='nube_transformacion';p.animUntil=t+.68}}
function hurt(){
  if(p.inv>0||p.star>0)return;
  if(p.big){p.big=false;p.fire=false;ov.querySelector('.f').style.display='none';p.h=28;p.y+=12;p.inv=2;p.animOneShot='nube_recibir_danio';p.animUntil=t+.34;fx.push({x:p.x+p.w/2,y:p.y+p.h/2,t:0,e:'',effect:'fx_danio'});snd('lose')}else die();
}
function die(){if(st!=='play')return;st='dying';wait=1.6;p.vy=-480;p.animOneShot='nube_morir';p.animUntil=t+1;snd('lose')}
function kill(f){if(f.dead)return;f.dead=.01;f.deathAt=t;score+=200;say(f.x+14,f.y,'+200')}
const over=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const pad={dir:0,jump:false,id:null,x0:0};
function jumpPress(){
  if(st==='over'||st==='win'){openLevelMenu();return}
  if(st!=='play'||!p)return;
  pad.jump=true;
  if(p.ground||p.coyote>0){p.buf=.16;p.airJump=true}
  else if(p.airJump){p.airJump=false;p.vy=-570;p.ground=false;p.buf=0;p.animOneShot='nube_doble_salto';p.animUntil=t+.43;p.squash=.05;fx.push({x:p.x+p.w/2,y:p.y+p.h*.65,t:0,e:'',effect:'fx_doble_salto'});snd('power')}
}
function update(dt){
  if(st==='intro'){wait-=dt;if(wait<=0)st='play';return}
  if(st==='dying'){wait-=dt;p.vy+=1500*dt;p.y+=p.vy*dt;if(wait<=0){if(--lives<=0)st='over';else load(n,true)}return}
  if(st!=='play')return;
  p.held=pad.dir&&pad.dir===p.lastDir?(p.held||0)+dt:0;p.lastDir=pad.dir;p.star=(p.star||0)-dt;
  const aim=pad.dir*(p.held>.7?285:210),acc=p.ground?(pad.dir&&pad.dir*p.vx>=0?1450:1750):720;
  p.vx+=Math.max(-acc*dt,Math.min(acc*dt,aim-p.vx));
  if(pad.dir)p.face=Math.sign(pad.dir);
  p.buf-=dt;p.coyote=p.ground?.1:p.coyote-dt;p.cool-=dt;time-=dt;if(time<=0){time=0;die();return}if(p.x>L.len*T/2&&!check){check=true;pop(Math.floor(p.x/T),7,'🏮 ¡Punto guardado!');fx.push({x:p.x+p.w/2,y:p.y-20,t:0,e:'',effect:'fx_checkpoint'})}p.inv-=dt;p.squash=Math.max(0,p.squash-dt);
  if(p.buf>0&&p.coyote>0){p.vy=-640-Math.max(0,Math.abs(p.vx)-210)*.35;p.buf=0;p.coyote=0;p.ground=false;p.squash=.08;p.animOneShot='nube_salto';p.animUntil=t+.38;fx.push({x:p.x+p.w/2,y:p.y+p.h,t:0,e:'',effect:'fx_salto'});snd('pop')}
  if(!pad.jump&&p.vy<-300)p.vy=-300;
  p.vy=Math.min(760,p.vy+1450*dt);
  cloudPlatforms.forEach(pl=>{pl.prevY=pl.y;pl.y=pl.baseY+Math.sin(t*pl.speed+pl.phase)*pl.amp});
  const ridingId=p.platformId,riding=ridingId>=0?cloudPlatforms[ridingId]:null;
  const canRide=!!(riding&&p.vy>=0&&p.x+p.w>riding.x&&p.x<riding.x+riding.w);
  const previousBottom=p.y+p.h,previousVy=p.vy,was=p.ground;
  if(canRide){p.y+=riding.y-riding.prevY;p.vy=0}
  move(p,dt,head);
  let landedPlatform=-1;
  if(canRide&&p.x+p.w>riding.x&&p.x<riding.x+riding.w){
    p.y=riding.y-p.h;p.vy=0;p.ground=true;landedPlatform=ridingId;
  }else if(previousVy>=0){
    for(let i=0;i<cloudPlatforms.length;i++){
      const pl=cloudPlatforms[i];
      if(p.x+p.w>pl.x&&p.x<pl.x+pl.w&&previousBottom<=pl.prevY+5&&p.y+p.h>=pl.y){
        p.y=pl.y-p.h;p.vy=0;p.ground=true;landedPlatform=i;break;
      }
    }
  }
  p.platformId=landedPlatform;
  if(p.ground&&!was){p.squash=.16;p.airJump=true;p.animOneShot='nube_aterrizaje';p.animUntil=t+.27;fx.push({x:p.x+p.w/2,y:p.y+p.h,t:0,e:'',effect:'fx_aterrizaje'})}
  shots.forEach(q=>{q.t+=dt;q.vy+=1300*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(solid(q.x,q.y+6))q.vy=-260;if(solid(q.x+q.vx*dt,q.y-4))q.t=9;
    for(const f of boss?[...foes,boss]:foes)if(!f.dead&&q.t<2&&q.x>f.x-6&&q.x<f.x+f.w+6&&q.y>f.y-6&&q.y<f.y+f.h+6){q.t=9;f.animOneShot=f.boss?'rey_tormenta_danio':(f.type==='bee'?'enemigo_abeja_danio':f.type==='spike'?'enemigo_pinchos_danio':'enemigo_nube_danio');f.animUntil=t+.34;if(f.boss){if(f.hurt<=0){f.hurt=.5;if(--f.hp<=0){f.dead=.01;f.deathAt=t;score+=2000}}}else{f.dead=.01;f.deathAt=t;score+=200}snd('hit')}});
  shots=shots.filter(q=>q.t<2);
  p.x=Math.max(cam,p.x);p.run+=Math.abs(p.vx)*dt/18;
  if(p.y>H){die();return}
  for(const f of boss?[...foes,boss]:foes){
    if(f.dead){f.dead+=dt;continue}
    if(f.x>cam+cv.width/scale+40)continue;
    if(f.type==='bee'){f.x+=f.vx*dt;f.y=f.base+Math.sin(t*3+f.base)*40;if(Math.abs(f.x-p.x)>420)f.vx=f.x>p.x?-60:60}
    else{f.vy=Math.min(600,f.vy+1500*dt);const d=f.vx;if(move(f,dt))f.vx=-d}
    if(f.boss){f.hurt-=dt;if(f.ground&&Math.random()<dt*.9)f.vy=-520;if(f.x<(L.boss-12)*T)f.vx=Math.abs(f.vx);if(f.x>(L.boss+6)*T)f.vx=-Math.abs(f.vx)}
    if(over(p,f)){
      if(p.star>0&&!f.boss){kill(f);snd('hit');continue}
      if(f.type!=='spike'&&p.vy>60&&p.y+p.h-f.y<18+f.h*.2){p.vy=pad.jump?-500:-340;p.airJump=true;p.platformId=-1;snd('hit');
        if(f.boss){if(f.hurt<=0){f.hurt=1;if(--f.hp<=0){f.dead=.01;f.deathAt=t;score+=2000}}}else{f.dead=.01;f.deathAt=t;score+=200}}
      else if(!f.boss||f.hurt<=0)hurt();
    }
  }
  foes=foes.filter(f=>f.dead<.68&&f.y<H+50);
  hearts=hearts.filter(h=>{if(Math.abs(h.x-p.x-11)<20&&Math.abs(h.y-p.y-p.h/2)<26){score+=50;addCoin();snd('coin');return false}return true});
  secretCoins=secretCoins.filter(q=>{if(Math.abs(q.x-p.x-11)<22&&Math.abs(q.y-p.y-p.h/2)<30){score+=100;snd('coin');return false}return true});
  powerups=powerups.filter(q=>{q.life+=dt;if(!q.hidden){q.vy=Math.min(500,q.vy+900*dt);q.y+=q.vy*dt;if(solid(q.x,q.y+10)){q.y=Math.floor((q.y+10)/T)*T-10;q.vy=0}if(q.kind==='mushroom'||q.kind==='star'){const nx=q.x+q.dir*dt;if(solid(nx+Math.sign(q.dir)*12,q.y))q.dir=-q.dir;else q.x=nx;if(q.kind==='star'&&!q.vy)q.vy=-320}}
    if(Math.abs(q.x-(p.x+p.w/2))<25&&Math.abs(q.y-(p.y+p.h/2))<30){if(q.kind==='mushroom'){grow();score+=250;pop(Math.floor(q.x/T),Math.floor(q.y/T),'🍄')}else if(q.kind==='life'){lives=Math.min(9,lives+1);score+=500;pop(Math.floor(q.x/T),Math.floor(q.y/T),'💚')}else if(q.kind==='flower'){p.fire=true;ov.querySelector('.f').style.display='block';score+=250;pop(Math.floor(q.x/T),Math.floor(q.y/T),'🌸')}else if(q.kind==='star'){p.star=9;score+=500;say(p.x,p.y-10,'⭐ ¡Invencible!')}else{score+=150;pop(Math.floor(q.x/T),Math.floor(q.y/T),'💖')}snd('power');return false}return q.life<45&&q.y<H+40});
  if(st!=='play')return;
  if(p.x>(L.len-6)*T&&(!boss||boss.dead)){st='win';score+=1000+Math.ceil(time)*10;unlockedLevel=Math.max(unlockedLevel,Math.min(LV.length,n+2));try{localStorage.setItem('nr_av_unlocked_level',String(unlockedLevel))}catch(e){}snd('win')}
  if(boss&&!boss.dead)p.x=Math.min(p.x,(L.boss+8)*T);
}
let scale=1,raf=0;
let rotate=true;
function resize(){const vw=Math.max(1,innerWidth),vh=Math.max(1,innerHeight),tall=vh>vw,rot=tall&&rotate,w=rot?vh:vw,h=rot?vw:vh;
  ov.classList.toggle('rot',rot);ov.classList.toggle('portrait',tall&&!rot);
  Object.assign(ov.style,{width:w+'px',height:h+'px',right:'auto',bottom:'auto',transformOrigin:'0 0',transform:rot?'translateX('+vw+'px) rotate(90deg)':'none'});
  ov.querySelector('.r').style.display=tall?'block':'none';
  const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);scale=cv.height/(H+56)}
async function requestLandscape(){
  // Android solo deja bloquear la orientación en pantalla completa, y hay que pedirla dentro del toque.
  const el=document.documentElement;
  try{if(!document.fullscreenElement&&el.requestFullscreen)await el.requestFullscreen({navigationUI:'hide'})}catch(e){}
  try{await screen.orientation.lock('landscape')}catch(e){}
}
function unlockLandscape(){try{screen.orientation?.unlock?.();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}}
const oval=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const text=(s,x,y,size,col='#fff')=>{c.font='900 '+size+'px system-ui';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#4c1d95';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
const ball=(x,y,rx,ry,a,b)=>{const g=c.createRadialGradient(x-rx*.35,y-ry*.4,1,x,y,Math.max(rx,ry)*1.2);g.addColorStop(0,a);g.addColorStop(1,b);c.strokeStyle='#2e1065';c.lineWidth=1.6;oval(x,y,rx,ry,g);c.stroke()};
function nubeFallback(){
  if(p.inv>0&&st==='play'&&Math.floor(t*12)%2)return;
  const s=p.big?1.45:1.1,sq=p.squash,air=!p.ground,mv=Math.abs(p.vx)>20,step=!air&&mv?Math.sin(p.run*3)*6:0,a=p.fire?'#fff':'#ede9fe',b=p.fire?'#fb7185':'#8b6cf0';
  c.save();c.translate(p.x+11,p.y+p.h);c.scale(p.face*s*(1+sq),s*(1-sq+(air?.06:0)));
  ball(-6+step,air?-4:-2,6,3.5,a,b);ball(6-step,air?-1:-2,6,3.5,a,b);
  const ear=air?-.95:mv?-.25+Math.sin(p.run*3)*.12:0;
  [-6,4].forEach((x,i)=>{c.save();c.translate(x,-22);c.rotate((i?.25:-.25)+ear);ball(0,-8,4.5,11,a,b);oval(0,-8,2,7,'#fbcfe8');c.restore()});
  ball(0,air?-17:-14,13,12.5,a,b);oval(3,-9,8,6.5,'#fff');ball(-9+(air?2:-step/2),air?-18:-10,3.5,4,a,b);
  const bl=t%4<.12?.5:3.2;oval(2,-17,2.4,bl,'#2e1065');oval(9,-17,2.4,bl,'#2e1065');oval(2.8,-18.3,1,1,'#fff');oval(9.8,-18.3,1,1,'#fff');oval(10,-11.5,3,2,'#f9a8d4');
  c.restore();
}
function nube(){
  if(p.inv>0&&st==='play'&&Math.floor(t*12)%2)return;
  let state='nube_idle';
  if(st==='dying'||st==='over')state='nube_morir';
  else if(st==='win')state=n===LV.length-1?'nube_victoria':'nube_celebrar';
  else if(p.animUntil>t&&p.animOneShot)state=p.animOneShot;
  else if(!p.ground)state=p.vy<0?'nube_salto':'nube_caida';
  else if(Math.abs(p.vx)>145)state='nube_correr';
  else if(Math.abs(p.vx)>20)state='nube_caminar';
  const size=p.big?58:50,dx=p.x+(p.w-size)/2,dy=p.y+p.h-size;
  const squash=Math.max(0,p.squash||0),stretch=!p.ground&&p.vy<0;
  const sx=1+(stretch?-squash*.45:squash*.7),sy=1+(stretch?squash*.75:-squash*.5);
  oval(p.x+p.w/2,p.y+p.h+3,Math.max(7,10-Math.abs(p.y%8)*.2),3,'#1e103333');
  if(p.star>0){c.save();c.shadowColor='hsl('+(t*600%360)+',100%,60%)';c.shadowBlur=22;c.strokeStyle='hsla('+(t*600%360)+',100%,75%,.7)';c.lineWidth=2;c.beginPath();c.ellipse(p.x+p.w/2,p.y+p.h/2,22+Math.sin(t*9)*3,25+Math.cos(t*7)*3,t*.8,0,Math.PI*2);c.stroke()}
  else if(p.fire){c.save();c.shadowColor='#fb7185';c.shadowBlur=12;oval(p.x+p.w/2,p.y+p.h/2,15+Math.sin(t*8)*2,17,'#fb718522');c.restore()}
  c.save();c.translate(p.x+p.w/2,p.y+p.h);c.scale(sx,sy);
  const drawn=drawSheet(state,p,-size/2,-size,size,size,p.face<0);
  c.restore();if(!drawn)nubeFallback();
  if(p.star>0)c.restore();
}
function foeFallback(f){
  c.save();c.translate(f.x+f.w/2,f.y+f.h);const s=f.w/28;c.scale(s*(f.type==='bee'&&f.vx>0?-1:1),f.dead?s*.3:s);
  const w=Math.sin(t*12+f.x/40)*3,eyes=y=>{[-6,6].forEach(x=>{oval(x,y,4,4.5,'#fff');oval(x-1,y+1,2,2.5,'#111827')});c.strokeStyle='#111827';c.lineWidth=2.5;c.beginPath();c.moveTo(-11,y-7);c.lineTo(-2,y-3);c.moveTo(11,y-7);c.lineTo(2,y-3);c.stroke()};
  if(f.type==='spike'){c.fillStyle='#4a1d6b';for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*7-5,-14);c.lineTo(i*8,-32+Math.abs(i)*4);c.lineTo(i*7+5,-14);c.fill()}ball(0,-11,15,11,'#d8b4fe','#7e22ce');eyes(-12)}
  else if(f.type==='bee'){oval(-4,-26,7,10+w,'#e0f2fecc');oval(8,-26,7,10-w,'#e0f2fecc');ball(0,-13,15,12,'#fef08a','#f59e0b');box(2,-24,4,22,'#3f2a14');box(9,-22,4,18,'#3f2a14');c.save();c.translate(-6,0);eyes(-14);c.restore()}
  else{const k=f.boss?(f.hurt>0&&Math.floor(t*14)%2?['#fff','#f87171']:['#94a3b8','#334155']):['#f1f5f9','#64748b'];ball(-9,-11,9,9,...k);ball(9,-11,9,9,...k);ball(0,-18,12,11,...k);ball(0,-9,15,8,...k);eyes(-13);c.strokeStyle='#111827';c.beginPath();c.moveTo(-4,-4);c.quadraticCurveTo(0,-8,4,-4);c.stroke();oval(-8+w,-1,6,3.5,'#1f2937');oval(8-w,-1,6,3.5,'#1f2937');
    if(f.boss){c.fillStyle='#fbbf24';c.beginPath();c.moveTo(-9,-27);c.lineTo(-10,-37);c.lineTo(-4,-32);c.lineTo(0,-39);c.lineTo(4,-32);c.lineTo(10,-37);c.lineTo(9,-27);c.fill()}}
  c.restore();
}
function foe(f){
  let state;
  if(f.boss){state=f.dead?'rey_tormenta_muerte':f.animUntil>t&&f.animOneShot?f.animOneShot:f.hurt>0?'rey_tormenta_danio':Math.abs(f.vx)>5?'rey_tormenta_caminar':'rey_tormenta_idle';}
  else if(f.dead){state=f.type==='bee'?'enemigo_abeja_muerte':f.type==='spike'?'enemigo_pinchos_muerte':'enemigo_nube_muerte';}
  else if(f.animUntil>t&&f.animOneShot)state=f.animOneShot;
  else if(f.type==='bee')state='enemigo_abeja_volar';
  else if(f.type==='spike')state='enemigo_pinchos_idle';
  else state='enemigo_nube_caminar';
  const size=f.boss?90:42,dx=f.x+f.w/2-size/2,dy=f.y+f.h-size;
  if(!drawSheet(state,f,dx,dy,size,size,f.type==='bee'&&f.vx>0))foeFallback(f);
}
const rr=(x,y,w,h,r,col,line)=>{c.fillStyle=col;c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill();if(line){c.strokeStyle=line;c.lineWidth=1.2;c.stroke()}};
function stones(x,X,Y,h){box(X,Y,T+.5,h,L.ground);for(let r=0;r*16<h;r++){const o=(r+x)%2?0:8;[[1+o/2,13],[16+o/2,13-o/4]].forEach(([a,w])=>{rr(X+a,Y+r*16+2,w,12,5,'#ffffff1c','#00000066');box(X+a+3,Y+r*16+4,w-7,2,'#ffffff55')})}}
function tile(b,x,y,X,Y){
  if(b==='T')return;
  const theme=currentTheme()||'jardin',suffix=TILE_SUFFIX[b],tilePath=suffix?`tiles/tile_${theme}_${suffix}.png`:'';
  if(tilePath&&imageReady(imageAsset(tilePath))){const im=imageAsset(tilePath);if(b==='G'&&y>10)c.drawImage(im,0,16,64,48,X,Y,T,T);else c.drawImage(im,X,Y,T,T);return}
  if(b==='G'){stones(x,X,Y,T+.5);if(y===11)stones(x,X,H,57);if(y===10){box(X,Y,T+.5,10,L.top);for(let i=0;i<4;i++){oval(X+4+i*8,Y+10,4.5,5,L.top);box(X+3+i*8,Y+3+(i%2)*3,2,4,'#00000033')}box(X,Y,T+.5,3,'#ffffff88');if((x*5)%7===1){oval(X+20,Y-2,3,3,'#fff');oval(X+20,Y-2,1.3,1.3,'#facc15')}}return}
  if(b==='W'){const l=map[key(x-1,y)]!=='W'||map[key(x-2,y)]==='W',cap=!map[key(x,y-1)];box(X,Y,T+.5,T+.5,L.ground);box(X+(l?5:19),Y,6,T,'#ffffff44');box(X+(l?13:27),Y,2,T,'#ffffff33');box(X+(l?0:28),Y,4,T,'#00000077');for(let i=6;i<T;i+=13){oval(X+16+((i+x)%3)*4,Y+i,1.5,5,'#00000055')}
    if(cap){rr(X-(l?4:0),Y,T+4,13,3,L.top);box(X-(l?4:0),Y,T+4,3,'#ffffff88');box(X-(l?4:0),Y+11,T+4,3,'#00000055');if(l)oval(X+3,Y+15,3,6,L.top)}return}
  const col={B:'#d0682c','?':'#fbbf24',U:'#a8a29e',S:L.ground}[b];rr(X,Y,T,T,b==='B'?1:5,col,'#3b1204');box(X+2,Y+2,T-4,3,'#ffffff77');box(X+2,Y+T-5,T-4,3,'#00000055');
  if(b==='B'){for(let r=0;r<4;r++){const yy=Y+r*8;box(X,yy+7,T,1.6,'#431407');box(X,yy+1,T,1.4,'#fdba7499');for(let a=r%2?8:0;a<=T;a+=16){box(X+a-(a===T?2:0),yy,1.8,8,'#431407');box(X+a+2,yy+2,1,4,'#fdba7488')}oval(X+5+((x+r*7)%20),yy+4,1,1,'#7c2d12')}}
  else if(b==='?'){rr(X+4,Y+4,24,24,4,Math.sin(t*4)>0?'#fde047':'#f59e0b','#b45309');[6,26].forEach(i=>[6,26].forEach(j=>{oval(X+i,Y+j,2,2,'#78350f');oval(X+i-.6,Y+j-.6,.7,.7,'#fff')}));text('?',X+16,Y+24+Math.sin(t*5)*1.5,21)}
  else{rr(X+6,Y+6,20,20,3,'#ffffff22','#00000055');[7,25].forEach(i=>[7,25].forEach(j=>oval(X+i,Y+j,1.5,1.5,'#00000066')))}
}
function bush(X){[[0,8,11],[13,3,14],[28,9,10]].forEach(([a,b,r])=>ball(X+a,10*T-10+b,r,r,'#bbf7d0',L.hill));box(X-12,10*T,52,1,L.hill)}
function fence(X){for(let i=0;i<4;i++)rr(X+i*11,10*T-22,7,22,3,'#fff7ed','#9a3412');box(X-2,10*T-16,44,4,'#fed7aa')}
function drawPowerup(q){
  const bob=Math.sin(t*6+q.x*.025)*3,kind=q.kind;
  const path=kind==='life'?'items/hongo_vida_extra.png':kind==='mushroom'?'items/hongo_crecimiento.png':kind==='flower'?'items/flor_poder.png':kind==='star'?'items/estrella_magica.png':'items/corazon.png';
  const size=kind==='star'?36:34;
  c.save();c.translate(q.x,q.y+bob);
  if(kind==='star'||kind==='flower'){
    c.shadowColor=kind==='star'?'#fde047':'#fb7185';c.shadowBlur=kind==='star'?18:12;
    c.globalAlpha=.65+.25*Math.sin(t*8+q.x);
    oval(0,0,size*.47,size*.47,kind==='star'?'#fde04733':'#fb718533');c.globalAlpha=1;
  }
  if(kind==='star')c.rotate(t*1.7);
  else if(kind==='flower')c.rotate(Math.sin(t*2+q.x)*.12);
  if(!drawAsset(path,-size/2,-size/2,size,size)){
    c.font='27px system-ui';c.textAlign='center';c.textBaseline='middle';
    c.fillText(kind==='life'||kind==='mushroom'?'🍄':kind==='flower'?'🌸':kind==='star'?'⭐':'💖',0,1);
  }
  c.restore();
}
function levelGridLayout(W){
  const cols=W<560?3:5,gap=W<560?7:10,margin=18;
  const cardW=Math.min(W<560?140:148,(W-margin*2-gap*(cols-1))/cols);
  const cardH=W<560?47:62,rows=Math.ceil(LV.length/cols),totalW=cols*cardW+(cols-1)*gap;
  const totalH=rows*cardH+(rows-1)*gap;
  return {cols,gap,cardW,cardH,x0:(W-totalW)/2,y0:Math.max(70,(H+56-totalH)/2-2)};
}
function drawLevelMenu(W){
  const g=c.createLinearGradient(0,0,W,H+56);g.addColorStop(0,'#f9a8d4');g.addColorStop(.48,'#7c3aed');g.addColorStop(1,'#160b35');box(0,0,W,H+56,g);
  for(let i=0;i<34;i++){const x=(i*137+Math.sin(t+i)*12)%W,y=(i*67+Math.cos(t*.7+i)*8)%(H+20);oval(x,y,1.2+(i%3)*.5,1.2+(i%3)*.5,'#ffffff99')}
  text('LA AVENTURA DE NUBE',W/2,31,22,'#fff');text('ELEGÍ UN NIVEL DESBLOQUEADO',W/2,55,12,'#fff7fd');
  const grid=levelGridLayout(W),colors=['#ec4899','#6d5bd0','#c04a87'];
  LV.forEach((level,i)=>{
    const col=i%grid.cols,row=Math.floor(i/grid.cols),x=grid.x0+col*(grid.cardW+grid.gap),y=grid.y0+row*(grid.cardH+grid.gap);
    const open=i<unlockedLevel,selected=i===selectedLevel,themeColor=colors[Math.floor(i/5)];
    rr(x,y,grid.cardW,grid.cardH,10,open?(selected?'#fff0f8':themeColor+'ee'):'#2a2448dd',open?(selected?'#fff':'#ffffffaa'):'#756a93');
    if(open){text(String(i+1),x+grid.cardW/2,y+(grid.cardH<50?22:27),grid.cardH<50?19:24,selected?'#8b2364':'#fff');text(level.zone.toUpperCase()+' · '+level.stage,x+grid.cardW/2,y+grid.cardH-(grid.cardH<50?6:10),grid.cardH<50?7:9,selected?'#8b2364':'#fff')}
    else{text('🔒',x+grid.cardW/2,y+grid.cardH*.52,grid.cardH<50?18:23,'#d8d1e8');text(String(i+1),x+grid.cardW/2,y+grid.cardH-6,9,'#b8adc9')}
  });
  text('DESBLOQUEADOS '+unlockedLevel+'/'+LV.length,W/2,H+24,13,'#fff');
  text('Tocá un nivel disponible para jugar',W/2,H+43,10,'#fce7f3');
}
function draw(){
  const W=cv.width/scale;c.setTransform(scale,0,0,scale,0,0);c.imageSmoothingEnabled=false;
  ov.classList.toggle('menu',st==='menu');
  if(st==='menu'){drawLevelMenu(W);return}
  cam=Math.max(0,Math.min(p.x-W*.4,L.len*T-W));
  box(0,0,W,H+57,L.sky[1]);
  const hasSky=parallaxLayer('cielo',0,W);
  if(hasSky){parallaxLayer('medio',.20,W);}
  else{
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,L.sky[0]);g.addColorStop(1,L.sky[1]);box(0,0,W,H+57,g);
    if(themeIndex()===1){for(let i=0;i<36;i++){const sx=(i*137-cam*.05+9999*W)%W,sy=(i*71+t*(i%3+1)*2)%220;oval(sx,sy,1.2+(i%3)*.45,1.2+(i%3)*.45,'#ffffffcc')}oval(W-90,70,22,22,'#fef9c3');oval(W-98,63,22,22,L.sky[0])}
    for(let i=-1;i<W/220+2;i++){const x=i*220-(cam*.2)%220;oval(x+60,H-70,90,150,L.hill+'88');const y=58+(i&1)*42;[[0,0,24,13],[20,-8,20,17],[42,0,26,13]].forEach(([a,b,r,q])=>oval(x+80+a,y+b,r,q,themeIndex()===1?'#ffffff33':'#ffffffee'))}
    if(themeIndex()!==1){for(let i=-1;i<W/330+2;i++){const x=((i*330+t*10-cam*.08)%(W+360)+W+360)%(W+360)-120,y=42+(i%3)*34;c.save();c.globalAlpha=.28;oval(x,y,29,10,'#fff');oval(x-18,y+2,15,8,'#fff');oval(x+17,y+1,17,8,'#fff');c.restore()}}
    for(let i=-1;i<W/150+2;i++){const x=i*150-(cam*.5)%150;oval(x+75,H-58,80,46,L.hill);oval(x+62,H-88,3,7,'#00000033');oval(x+88,H-88,3,7,'#00000033')}
  }
  c.save();c.translate(-Math.round(cam*scale)/scale,0);
  for(let x=Math.floor(cam/T)-1;x<(cam+W)/T+1;x++){
    if(x%16===5&&map[key(x,10)]&&map[key(x+1,10)]&&!map[key(x,9)]){
      if(themeIndex()===0)drawAsset('backgrounds/arbol_jardin.png',x*T-16,10*T-80,64,80)||bush(x*T);
      else if(themeIndex()===1)drawAsset('backgrounds/pino_noche.png',x*T-12,10*T-80,56,80)||bush(x*T);
      else drawAsset('backgrounds/arbol_dulce.png',x*T-8,10*T-72,44,72)||bush(x*T);
    }
    if(themeIndex()===1&&x%23===10&&map[key(x,10)])drawAsset('backgrounds/farol_noche.png',x*T+2,10*T-56,32,56);
    if(themeIndex()===0&&x%12===8&&map[key(x,10)])drawAsset('backgrounds/macizo_flores.png',x*T-8,10*T-36,64,36);
    for(let y=0;y<ROWS;y++){const b=map[key(x,y)];if(!b)continue;const bp=bumps.find(q=>q.x===x&&q.y===y);tile(b,x,y,x*T,y*T-(bp?Math.sin(bp.t/.2*Math.PI)*9:0))}}
  // El primer plano queda detrás de los elementos jugables: nunca tapa a Nube.
  if(hasSky)parallaxLayer('frente',.62,W,true);
  tubeXs.forEach(tx=>{const X=tx*T-6,Y=8*T-4,path=`tiles/tuberia_${currentTheme()}.png`;if(!drawAsset(path,X,Y,44,2*T+4)){rr(X+6,Y+15,40,58,5,'#16a34a','#14532d');rr(X,Y+7,52,15,5,'#4ade80','#166534');box(X+14,Y+25,5,42,'#bbf7d0aa');box(X+40,Y+25,4,42,'#14532aaa')}});
  cloudPlatforms.forEach(pl=>{drawAsset('tiles/plataforma_nube_movil.png',pl.x,pl.y,pl.w,pl.h)||rr(pl.x,pl.y,pl.w,pl.h,7,'#e9d5ff','#a78bfa')});
  secretCoins.forEach(q=>{const pulse=.9+Math.sin(t*7+q.x)*.12;drawAsset('items/corazon.png',q.x-12*pulse,q.y+Math.sin(t*5+q.x)*3-12*pulse,24*pulse,24*pulse)||text('💗',q.x,q.y,16)});
  powerups.forEach(q=>{if(q.hidden&&Math.abs(q.x-p.x)>W*.8)return;drawPowerup(q)});
  hearts.forEach(h=>{const pulse=.92+Math.sin(t*5+h.x/60)*.08;if(!drawAsset('items/corazon.png',h.x-13*pulse,h.y-13*pulse,26*pulse,26*pulse)){c.font='16px system-ui';c.fillText('💗',h.x,h.y+5)}});
  c.font='30px system-ui';c.fillText('🏮',L.len*T/2,10*T-4);if(check)text('✓',L.len*T/2,9*T-14,18);
  foes.forEach(foe);if(boss&&boss.dead<1.08){foe(boss);if(!boss.dead)text('❤'.repeat(boss.hp),boss.x+32,boss.y-34,14,'#fb7185')}
  const gx=(L.len-4)*T;box(gx-10,8*T-6,84,2*T+6,'#fde68a');c.fillStyle='#e11d48';c.beginPath();c.moveTo(gx-20,8*T-6);c.lineTo(gx+32,6*T);c.lineTo(gx+84,8*T-6);c.fill();box(gx+18,9*T-4,26,T+4,'#9d174d');text('💌',gx+32,8*T+22,22);
  shots.forEach(q=>{if(!drawEffect('fx_disparo_flor',{x:q.x,y:q.y,t:t%0.28},24))drawAsset('items/corazon.png',q.x-9,q.y-9,18,18)||text('💗',q.x,q.y+6,16)});nube();fx.forEach(q=>{if(!(q.effect&&drawEffect(q.effect,q,30)))text(q.e||'✨',q.x,q.y,18)});
  c.restore();
  text('Mundo '+(Math.floor(n/5)+1)+' · Nivel '+(n+1)+'/'+LV.length+'     💗 '+score+'     💞 '+coins+'/100     Vidas '+lives+'     ⏱ '+Math.ceil(time),W/2,26,16);
  down.style.display=(st==='play'&&p&&onPipe()!==undefined)?'block':'none';
  const msg={intro:['NIVEL '+(n+1),L.name],over:['Partida terminada 💜','Tocá ▲ para volver al nivel 1'],win:[n===LV.length-1?'¡Aventura completada! 💞':'¡Nivel '+(n+1)+' superado! 💌',n===LV.length-1?'¡Terminaste los 15 niveles!':'¡Nivel '+(n+2)+' desbloqueado · Tocá ▲ para elegir']}[st];
  if(msg){box(0,0,W,H+57,'#08051dcc');rr(W*.5-190,H/2-65,380,132,20,'#30205dcc','#e9d5ff');text(msg[0],W/2,H/2-12,26);text(msg[1],W/2,H/2+23,16);if(st==='over')text('Vidas agotadas · Puntuación '+score,W/2,H/2+49,13);if(st==='win')text('Puntuación '+score,W/2,H/2+49,13)}
}
function loop(now){
  if(st==='off')return;const dt=Math.min(.033,(now-last)/1000||0);last=now;t+=dt;
  update(dt);bumps.forEach(q=>q.t+=dt);bumps=bumps.filter(q=>q.t<.2);fx.forEach(q=>{q.t+=dt;q.vy+=500*dt;q.x+=q.vx*dt;q.y+=q.vy*dt});fx=fx.filter(q=>q.t<.8);
  draw();raf=requestAnimationFrame(loop);
}
const onPipe=()=>tubeXs.find(x=>p.ground&&Math.abs(p.y+p.h-8*T)<3&&Math.abs((p.x+p.w/2)/T-x-.5)<.8);
const btn=q=>ov.querySelector(q),dp=btn('.dp');
const down=btn('.d');
function enterSecret(){if(st!=='play'||!p)return;const pipe=onPipe();if(p.ground&&Math.abs(p.vx)<120&&pipe!==undefined){let dest=Math.min(L.len-22,pipe+12);while(!map[key(dest,10)]||map[key(dest,9)])dest++;p.x=dest*T;p.y=5*T;p.vy=0;p.vx=0;score+=300;for(let j=0;j<7;j++)secretCoins.push({x:(dest+j)*T+16,y:(4+(j%2))*T+10});pop(dest,5,'✨ ¡Zona secreta!');snd('power')}}
down.addEventListener('pointerdown',e=>{e.preventDefault();enterSecret()});
const keys=new Set();
const steer=()=>{pad.dir=(keys.has('arrowright')?1:0)-(keys.has('arrowleft')?1:0)};
addEventListener('keydown',e=>{if(st==='off')return;const k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')e.preventDefault();
  if(k==='arrowdown'||k==='s')enterSecret();if((k===' '||k==='arrowup')&&!e.repeat)jumpPress();if(k==='x')shoot();if(k==='escape')close();keys.add(k);if(k==='arrowleft'||k==='arrowright')steer()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys.delete(k);if(k===' '||k==='arrowup')pad.jump=false;if(k==='arrowleft'||k==='arrowright')steer()});
const buzz=()=>{try{navigator.vibrate?.(12)}catch(e){}};
const dir=e=>{const r=dp.getBoundingClientRect(),rot=ov.classList.contains('rot'),pos=rot?e.clientY-r.top:e.clientX-r.left,d=pos<(rot?r.height:r.width)/2?-1:1;
  if(d!==pad.dir)buzz();pad.dir=d;[...dp.children].forEach((i,k)=>i.classList.toggle('on',k===(d>0?1:0)))};
const dstop=()=>{pad.dir=0;pad.id=null;[...dp.children].forEach(i=>i.classList.remove('on'))};
dp.addEventListener('pointerdown',e=>{e.preventDefault();pad.id=e.pointerId;dp.setPointerCapture(e.pointerId);dir(e)});
dp.addEventListener('pointermove',e=>{if(e.pointerId===pad.id)dir(e)});
['pointerup','pointercancel','lostpointercapture'].forEach(v=>dp.addEventListener(v,dstop));
btn('.j').addEventListener('pointerdown',e=>{e.preventDefault();btn('.j').setPointerCapture(e.pointerId);buzz();jumpPress()});
['pointerup','pointercancel','lostpointercapture'].forEach(v=>btn('.j').addEventListener(v,()=>pad.jump=false));
function shoot(){if(st!=='play'||!p.fire||p.cool>0)return;p.cool=.35;shots.push({x:p.x+11+p.face*14,y:p.y+p.h/2,vx:p.face*380,vy:0,t:0});snd('laser')}
btn('.f').addEventListener('pointerdown',e=>{e.preventDefault();shoot()});
ov.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('resize',()=>{if(st!=='off')resize()});addEventListener('orientationchange',()=>{if(st!=='off')setTimeout(resize,180)});
function close(){st='off';n=0;selectedLevel=0;ov.classList.remove('menu');cancelAnimationFrame(raf);dstop();pad.jump=false;keys.clear();unlockLandscape();ov.classList.remove('on','portrait');document.body.style.overflow=''}
btn('.x').onclick=close;btn('.r').onclick=async()=>{rotate=!rotate;if(rotate)await requestLandscape();else unlockLandscape();dstop();resize()};
cv.addEventListener('pointerdown',e=>{
  if(st!=='menu')return;e.preventDefault();
  const r=cv.getBoundingClientRect(),rotated=ov.classList.contains('rot'),logicalScale=(H+56)/Math.max(1,rotated?r.width:r.height);
  const x=rotated?(e.clientY-r.top)*logicalScale:(e.clientX-r.left)*logicalScale;
  const y=rotated?(r.right-e.clientX)*logicalScale:(e.clientY-r.top)*logicalScale;
  const grid=levelGridLayout(cv.width/scale);
  for(let i=0;i<LV.length;i++){
    const col=i%grid.cols,row=Math.floor(i/grid.cols),x0=grid.x0+col*(grid.cardW+grid.gap),y0=grid.y0+row*(grid.cardH+grid.gap);
    if(x>=x0&&x<=x0+grid.cardW&&y>=y0&&y<=y0+grid.cardH){if(i<unlockedLevel)startLevel(i);return}
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){dstop();pad.jump=false;keys.clear()}else last=performance.now()});
card.querySelector('button').onclick=async()=>{ov.classList.add('on','menu');document.body.style.overflow='hidden';resize();pad.dir=0;pad.jump=false;openLevelMenu();cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);await requestLandscape();resize()};
document.addEventListener('fullscreenchange',()=>{if(st!=='off')setTimeout(resize,250)});
})();
