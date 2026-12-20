import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,signInAnonymously,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendPasswordResetEmail} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,collection,setDoc,addDoc,updateDoc,deleteDoc,onSnapshot,query,orderBy,increment,deleteField} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig={
  apiKey:"AIzaSyCKDebeZaObXd8TL3FKgtA4nCcqt1bP4TA",authDomain:"proyecto-app-19c19.firebaseapp.com",projectId:"proyecto-app-19c19",storageBucket:"proyecto-app-19c19.firebasestorage.app",messagingSenderId:"979251679770",appId:"1:979251679770:web:df770cddee7a0f7f2677a3"
};

const $=s=>document.querySelector(s);
const MOODS=[['💭','Pensando en ti'],['🥰','Feliz y enamorad@'],['🥺','Con ganas de verte'],['📚','Ocupad@'],['😴','Con sueño'],['🎧','Escuchando música']];
const EMOTIONS=[['😊','Feliz'],['🥰','Enamorad@'],['🥺','Te extraño'],['😌','Tranquil@'],['😴','Cansad@'],['😰','Ansios@'],['😢','Triste'],['😤','Frustrad@'],['🤒','Malit@'],['😡','Enojad@']];
let emotions=[],jarItems=[],songs=[],movies=[],moments=[],answerDays={},curTab='home',coupons=[],photos=[],places=[],placeFilter='all',quiz=[],sumOff=0;
const COLORS={rosa:'#fb7185',durazno:'#fb923c',lila:'#a78bfa',menta:'#34d399'};
const ACCENTS={
  rosa:{label:'Cereza',light:'#be123c',dark:'#fb7185',borderLight:'#fecdd3',borderDark:'#5a2a37',second:'#f472b6'},
  coral:{label:'Coral',light:'#e8504a',dark:'#ff8a80',borderLight:'#ffd6d1',borderDark:'#63302e',second:'#ffb347'},
  durazno:{label:'Durazno',light:'#ea580c',dark:'#fb923c',borderLight:'#fed7aa',borderDark:'#704329',second:'#fbbf24'},
  ambar:{label:'Ámbar',light:'#b45309',dark:'#fbbf24',borderLight:'#fde68a',borderDark:'#6b4a1a',second:'#fde047'},
  lima:{label:'Lima',light:'#4d7c0f',dark:'#a3e635',borderLight:'#d9f99d',borderDark:'#3f5a22',second:'#bef264'},
  menta:{label:'Menta',light:'#15803d',dark:'#4ade80',borderLight:'#bbf7d0',borderDark:'#28583a',second:'#86efac'},
  esmeralda:{label:'Esmeralda',light:'#047857',dark:'#34d399',borderLight:'#a7f3d0',borderDark:'#1f5a46',second:'#6ee7b7'},
  turquesa:{label:'Turquesa',light:'#0f766e',dark:'#5eead4',borderLight:'#99f6e4',borderDark:'#245b58',second:'#38bdf8'},
  cielo:{label:'Cielo',light:'#0369a1',dark:'#7dd3fc',borderLight:'#bae6fd',borderDark:'#22506b',second:'#a5f3fc'},
  azul:{label:'Azul',light:'#2563eb',dark:'#60a5fa',borderLight:'#bfdbfe',borderDark:'#294b78',second:'#38bdf8'},
  indigo:{label:'Índigo',light:'#4338ca',dark:'#818cf8',borderLight:'#c7d2fe',borderDark:'#33366b',second:'#a5b4fc'},
  violeta:{label:'Violeta',light:'#7c3aed',dark:'#a78bfa',borderLight:'#ddd6fe',borderDark:'#4c3475',second:'#c084fc'},
  orquidea:{label:'Orquídea',light:'#a21caf',dark:'#e879f9',borderLight:'#f5d0fe',borderDark:'#5a2e5c',second:'#f0abfc'},
  fucsia:{label:'Fucsia',light:'#db2777',dark:'#f472b6',borderLight:'#fbcfe8',borderDark:'#6b2c4f',second:'#fb7185'},
  noche:{label:'Medianoche',light:'#1e3a8a',dark:'#93c5fd',borderLight:'#bfdbfe',borderDark:'#344e79',second:'#818cf8'}
};

let metaLoaded=false;
let db,auth,me=null,room='',people={},meta={},activityData={},notes=[],bucket=[],filter='all',color='#fb7185',first={},firstT={},events=[],capsules=[],savedLinks=[],answers={},ansKey='',ansUnsub=null,unsubs=[],peopleLoaded=false,started=false,noteFilter='',deferredPrompt=null,pacActive=false;
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},remove(k){try{localStorage.removeItem(k)}catch(e){}}};
const clean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);
const newCode=()=>{const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<10;i++)c+=a[Math.floor(Math.random()*a.length)];return c};
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
const fmt=ms=>new Date(ms).toLocaleString('es',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function hearts(){for(let i=0;i<14;i++){const h=el('div','fh',['💖','❤️','🧡','💕'][i%4]);h.style.left=Math.random()*92+'vw';h.style.fontSize=(18+Math.random()*22)+'px';h.style.animationDelay=Math.random()*.8+'s';document.body.appendChild(h);setTimeout(()=>h.remove(),3600)}}
let typRender=null;
// El nombre local del perfil activo tiene prioridad para que la interfaz cambie al instante.
const slotName=s=>(me&&me.slot===s&&me.name)||((people[s]&&people[s].name))||(s==='p1'?'Pareja 1':'Pareja 2');
const inviteUrl=()=>((location.origin&&location.origin!=='null')?location.origin+location.pathname:location.href.split('#')[0])+'#'+room;

function requireReady(){
  if(!db||!auth||!auth.currentUser){toast('Todavía conectando con la sala...');return false}
  if(!room){toast('Primero elige o crea una sala');return false}
  if(!me||!me.slot||!me.name){toast('Primero elige tu nombre y lugar');return false}
  return true;
}

async function patchMe(obj){
  if(!requireReady())return false;
  try{await setDoc(doc(db,'rooms',room,'people',me.slot),obj,{merge:true});return true}
  catch(e){console.error(e);toast('No se pudo guardar el cambio');return false}
}

const p2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const todayKey=()=>ymd(new Date());
const midnight=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const dayDiff=(a,b)=>Math.round((a-b)/864e5);
function parseYMD(s){const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null}
function nextOccurrence(s,repeat,now=midnight()){const t=parseYMD(s);if(!t)return null;if(repeat!=='year')return t;let c=new Date(now.getFullYear(),t.getMonth(),t.getDate());if(c<now)c=new Date(now.getFullYear()+1,t.getMonth(),t.getDate());return c}
function monthiv(sd,now=midnight()){let k=Math.max(1,(now.getFullYear()-sd.getFullYear())*12+now.getMonth()-sd.getMonth());for(;;k++){const f=new Date(sd.getFullYear(),sd.getMonth()+k,1),dim=new Date(f.getFullYear(),f.getMonth()+1,0).getDate();const d=new Date(f.getFullYear(),f.getMonth(),Math.min(sd.getDate(),dim));if(d>=now)return{k,d}}}
function ago(ms){const m=Math.floor((Date.now()-ms)/6e4);if(m<1)return 'ahora';if(m<60)return 'hace '+m+' min';const h=Math.floor(m/60);if(h<24)return 'hace '+h+' h';return 'hace '+Math.floor(h/24)+' d'}
const QS=['¿Cuál es tu recuerdo favorito de nosotros?','¿Qué canción te hace pensar en mí?','¿Cuál fue nuestra mejor cita?','¿Qué te hace sentir más querid@?','¿Qué plan lindo haríamos este fin de semana?','¿Qué te gustaría agradecerme hoy?','¿Qué lugar del mundo te gustaría conocer conmigo?','¿Qué te da paz cuando estamos juntos?'];
function questionToday(now=new Date()){return QS[Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/864e5)%QS.length]}
function countText(n){return n===0?'¡Hoy! 🎉':n===1?'Mañana':n>1?'Faltan '+n+' días':'Hace '+(-n)+' días'}
function localDate(value){const raw=String(value||'').slice(0,10),m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);return m?new Date(+m[1],+m[2]-1,+m[3]):new Date(value)}
function allDates(evs,startDate,now=midnight()){
  const out=[];
  (evs||[]).forEach(e=>{const d=nextOccurrence(e.date,e.repeat,now);if(d)out.push({id:e.id,emoji:e.emoji||'📅',title:e.title||'Fecha',date:d,days:dayDiff(d,now),repeat:e.repeat==='year',ev:true})});
  if(startDate){const s0=localDate(startDate);if(!isNaN(s0)){const sd=new Date(s0.getFullYear(),s0.getMonth(),s0.getDate()),m=monthiv(sd,now),k=m.k;out.push({id:'auto'+k,emoji:k%12===0?'🎉':'💞',title:k%12===0?'Aniversario · '+(k/12)+(k===12?' año':' años'):'Mesiversario · '+k+(k===1?' mes':' meses'),date:m.d,days:dayDiff(m.d,now),repeat:false,ev:false})}}
  return out.sort((a,b)=>((a.days<0)-(b.days<0))||(a.days>=0?a.days-b.days:b.days-a.days));
}
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate([45,35,45])}catch(e){}};

function icsDownload(i){
  try{
    const dt=ymd(i.date).replace(/-/g,''),end=ymd(new Date(i.date.getTime()+864e5)).replace(/-/g,'');
    const esc=t=>String(t||'').replace(/[,;\n]/g,' ');
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Nuestro Rincon//ES','BEGIN:VEVENT','UID:'+i.id+'-'+dt+'@nuestrorincon','DTSTART;VALUE=DATE:'+dt,'DTEND;VALUE=DATE:'+end,'SUMMARY:'+esc(i.emoji+' '+i.title)];
    if(i.repeat)lines.push('RRULE:FREQ=YEARLY');
    lines.push('END:VEVENT','END:VCALENDAR');
    const a=el('a');a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar'}));
    a.download=i.title.replace(/[^\w\u00e0-\u00ff ]+/g,'').trim().slice(0,40)+'.ics';
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Descargado 📥');
  }catch(e){toast('No se pudo descargar')}
}

function renderMoods(){
  const box=$('#moods');box.textContent='';
  ['p1','p2'].forEach(s=>{
    const p=people[s]||{},r=el('div','mood');
    const online=!!(p.seen&&Date.now()-p.seen<100000),typing=!!(p.typing&&Date.now()-p.typing<6000&&!(me&&me.slot===s));
    const st=typing?'typ':online?'on':p.seen?'off':'';
    const av=el('div','av'+(st?' '+st:''));av.appendChild(el('div','e',p.emoji||(s==='p1'?'💖':'🧡')));if(p.name)av.appendChild(el('i','dot'));
    r.appendChild(av);
    if(typing&&!typRender)typRender=setTimeout(()=>{typRender=null;renderMoods()},6200);
    const t=el('div','mi');t.appendChild(el('b','',slotName(s)+(me&&me.slot===s?' (tú)':'')));
    t.appendChild(el('small','',p.name?(p.mood?p.mood+(p.moodAt?' · '+ago(p.moodAt):''):'Sin estado'):'Lugar disponible'));
    const label=typing?'escribiendo…':online?'En línea':p.seen?'Visto '+ago(p.seen):'';
    if(p.name&&label)t.appendChild(el('span','pres '+st,label));
    r.appendChild(t);box.appendChild(r);
  });
  $('#hugs').textContent=((people.p1&&people.p1.hugs)||0)+((people.p2&&people.p2.hugs)||0);
  const last=['p1','p2'].map(s=>people[s]).filter(p=>p&&p.name&&p.lastHugAt).sort((a,b)=>b.lastHugAt-a.lastHugAt)[0];
  $('#lasthug').textContent=last?'Último abrazo de '+last.name+' · '+fmt(last.lastHugAt):'';
  $('#myinfo').textContent=me?me.name+' · '+(me.slot==='p1'?'Pareja 1 💖':'Pareja 2 🧡')+' · Sala '+room:'Sin perfil activo';
}

function renderMilestone(st){
  const card=$('#milestone');if(!st||isNaN(st)){card.classList.add('hide');return}
  const start=new Date(st.getFullYear(),st.getMonth(),st.getDate()),elapsed=dayDiff(midnight(),start);
  if(elapsed<0){card.classList.add('hide');return}
  const marks=new Set();for(let n=100;n<=10000;n+=100)marks.add(n);for(let n=365;n<=10000;n+=365)marks.add(n);
  const milestones=[...marks].sort((a,b)=>a-b),reached=milestones.includes(elapsed),next=milestones.find(n=>n>elapsed);
  card.classList.remove('hide');
  $('#milestone-main').textContent=reached?'¡Hoy cumplen '+elapsed+' días juntos! 🎉':'Faltan '+(next-elapsed)+' días para '+next+' días juntos';
  $('#milestone-sub').textContent=reached?'Un nuevo recuerdo para su historia.':'Próximo hito después de los '+elapsed+' días juntos.';
}

function tickCd(){
  const card=$('#cd-card');if(!card)return;
  const c=meta.cd,t=c&&c.at?new Date(c.at):null;
  if(!t||isNaN(t)){card.classList.add('hide');return}
  card.classList.remove('hide');
  $('#cd-h').textContent=(c.title||'Cuenta regresiva');
  $('#cd-t').textContent=t.toLocaleString('es',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
  const ms=Math.max(0,t-Date.now());
  $('#cd-d').textContent=Math.floor(ms/864e5);$('#cd-hr').textContent=p2(Math.floor(ms/36e5)%24);
  $('#cd-mi').textContent=p2(Math.floor(ms/6e4)%60);$('#cd-se').textContent=p2(Math.floor(ms/1e3)%60);
  $('#cd-done').textContent=ms<=0?'¡Llegó el día! 🎉':'';
}
function tick(){
  tickCd();
  if(!meta.startDate){$('#milestone').classList.add('hide');return}
  const st=localDate(meta.startDate);if(isNaN(st)){$('#milestone').classList.add('hide');return}
  const ms=Math.max(0,Date.now()-st);
  $('#d').textContent=Math.floor(ms/864e5);$('#h').textContent=String(Math.floor(ms/36e5)%24).padStart(2,'0');
  $('#m').textContent=String(Math.floor(ms/6e4)%60).padStart(2,'0');$('#s').textContent=String(Math.floor(ms/1e3)%60).padStart(2,'0');
  $('#since').textContent='Desde el '+st.toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'});renderMilestone(st);
}

function renderNotes(){
  const box=$('#notes');box.textContent='';
  const list=notes.filter(n=>!noteFilter||(n.text||'').toLowerCase().includes(noteFilter)||(n.author||'').toLowerCase().includes(noteFilter));
  if(!list.length)box.appendChild(el('p','empty',notes.length?'Sin resultados.':'Aún no hay notas. ¡Escribe la primera!'));
  list.forEach(n=>{
    const d=el('div','note');d.style.setProperty('--c',/^#[0-9a-f]{6}$/i.test(n.color)?n.color:'#fb7185');
    if(me&&n.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=()=>deleteDoc(doc(db,'rooms',room,'notes',n.id)).catch(()=>toast('No se pudo borrar'));d.appendChild(x)}
    d.appendChild(el('div','',n.text));d.appendChild(el('small','',(n.author||'Alguien')+' · '+fmt(n.at||Date.now())));
    const rx=el('div','rx'),rs=n.reacts||{};
    ['❤️','😂','🥹','🔥'].forEach(e=>{
      const c=Object.values(rs).filter(v=>v===e).length;const b=el('button',me&&rs[me.slot]===e?'on':'',e);b.type='button';
      if(c)b.appendChild(el('span','',c));
      b.onclick=()=>{if(!requireReady())return;const cur=(n.reacts||{})[me.slot];updateDoc(doc(db,'rooms',room,'notes',n.id),{['reacts.'+me.slot]:cur===e?deleteField():e}).catch(()=>toast('No se pudo reaccionar'))};
      rx.appendChild(b);
    });
    d.appendChild(rx);box.appendChild(d);
  });
}

function renderBucket(){
  const box=$('#bucket');box.textContent='';
  document.querySelectorAll('#flt .chip').forEach(c=>{const active=c.dataset.f===filter;c.style.background=active?'var(--bd)':'var(--in)';c.setAttribute('aria-pressed',String(active))});
  const list=bucket.filter(b=>filter==='all'||(filter==='done')===!!b.done);
  if(!list.length)box.appendChild(el('p','empty','Nada por aquí todavía.'));
  list.forEach(b=>{
    const r=el('div','it'+(b.done?' d':''));const c=el('input');c.type='checkbox';c.checked=!!b.done;
    c.onchange=()=>{if(!db||!room)return;updateDoc(doc(db,'rooms',room,'bucket',b.id),{done:c.checked}).catch(()=>toast('No se pudo guardar'))};
    const x=el('button','x','✕');x.type='button';x.onclick=()=>{if(!db||!room)return;deleteDoc(doc(db,'rooms',room,'bucket',b.id)).catch(()=>toast('No se pudo borrar'))};
    r.append(c,el('span','',(b.cat||'')+' '+b.text+(({free:'🆓',low:'💵',high:'💎'})[b.cost]?' '+({free:'🆓',low:'💵',high:'💎'})[b.cost]:'')+(({short:'⚡',half:'🕒',day:'🌅'})[b.dur]?' '+({short:'⚡',half:'🕒',day:'🌅'})[b.dur]:'')),x);box.appendChild(r);
  });
}

function renderDates(){
  const list=allDates(events,meta.startDate),box=$('#dates');box.textContent='';
  list.forEach(i=>{
    const r=el('div','it'),em=el('div','',i.emoji);em.style.fontSize='26px';r.appendChild(em);
    const sp=el('span');sp.appendChild(el('b','',i.title));sp.appendChild(el('br'));
    sp.appendChild(el('small','',i.date.toLocaleDateString('es',{weekday:'short',day:'numeric',month:'long',year:'numeric'})+(i.repeat?' · cada año':'')));r.appendChild(sp);
    const acts=el('div','dact');acts.appendChild(el('div','cd'+(i.days<0?' past':''),countText(i.days)));
    const dl=el('button','','📥');dl.type='button';dl.onclick=()=>icsDownload(i);acts.appendChild(dl);
    if(i.ev){const x=el('button','','🗑');x.type='button';x.onclick=()=>{if(confirm('¿Borrar "'+i.title+'"?'))deleteDoc(doc(db,'rooms',room,'events',i.id)).catch(()=>toast('No se pudo borrar'))};acts.appendChild(x)}
    r.appendChild(acts);box.appendChild(r);
  });
  if(!list.length)box.appendChild(el('p','empty','Agrega la primera fecha ✨'));
  const nx=list.find(i=>i.days>=0),c=$('#nx');if(!nx){c.classList.add('hide');return}
  c.classList.remove('hide');$('#nx-n').textContent=nx.days===0?'🎉':nx.days;$('#nx-l').textContent=nx.days===0?'¡Es hoy!':(nx.days===1?'día para':'días para');$('#nx-t').textContent=nx.emoji+' '+nx.title;
}

function renderCapAlert(){
  const card=$('#cap-alert'),box=$('#cap-alert-list');if(!card||!box)return;
  const seen=ls.get('nr_capseen_'+room)||[],today=todayKey();
  const list=capsules.filter(c=>c.unlockDate&&c.unlockDate<=today&&!seen.includes(c.id));
  card.classList.toggle('hide',!list.length);box.textContent='';
  list.forEach(c=>{
    const n=el('div','note');n.appendChild(el('div','',c.text||''));n.appendChild(el('small','',(c.by||'Alguien')+' · se abrió hoy o antes'));
    const b=el('button','btn sm ghost','✓ Ya la leí');b.type='button';b.style.marginTop='8px';
    b.onclick=()=>{ls.set('nr_capseen_'+room,[...(ls.get('nr_capseen_'+room)||[]),c.id]);renderCapAlert()};
    n.appendChild(b);box.appendChild(n);
  });
}
function renderCapsules(){
  renderCapAlert();
  const box=$('#capsules');box.textContent='';const today=todayKey();
  const ordered=[...capsules].sort((a,b)=>String(a.unlockDate||'').localeCompare(String(b.unlockDate||'')));
  if(!ordered.length){box.appendChild(el('p','empty','Todavía no hay cápsulas. 💗'));return}
  ordered.forEach(c=>{
    const unlocked=!!c.unlockDate&&c.unlockDate<=today;const card=el('div','card');
    const head=el('div','row');head.style.justifyContent='space-between';head.appendChild(el('b','',unlocked?'💌 Cápsula abierta':'🔒 Cápsula cerrada'));
    const date=parseYMD(c.unlockDate);head.appendChild(el('span','badge',unlocked?'Disponible':'Se abre el '+(date?date.toLocaleDateString('es',{day:'numeric',month:'short',year:'numeric'}):c.unlockDate)));
    card.appendChild(head);
    if(unlocked){card.appendChild(el('p','',c.text||''));card.appendChild(el('small','',(c.by||'Alguien')))}
    else card.appendChild(el('p','','Guardada hasta la fecha elegida. 💗'));
    if(me&&c.slot===me.slot){const del=el('button','btn sm ghost','Eliminar');del.type='button';del.style.marginTop='8px';del.onclick=()=>{if(confirm('¿Eliminar esta cápsula?'))deleteDoc(doc(db,'rooms',room,'capsules',c.id)).catch(()=>toast('No se pudo eliminar'))};card.appendChild(del)}
    box.appendChild(card);
  });
}

function renderLinks(){
  const box=$('#links');box.textContent='';
  if(!savedLinks.length){box.appendChild(el('p','empty','Todavía no guardaron enlaces. ✨'));return}
  savedLinks.forEach(item=>{
    const card=el('div','album-item');let safeHref='';
    try{const parsed=new URL(String(item.url||''));if(['http:','https:'].includes(parsed.protocol))safeHref=parsed.href}catch(err){}
    const a=el(safeHref?'a':'span','',item.title||'Enlace');if(safeHref){a.href=safeHref;a.target='_blank';a.rel='noopener noreferrer'}
    card.appendChild(a);if(item.note)card.appendChild(el('p','',item.note));card.appendChild(el('small','',(item.by||'Alguien')+' · '+fmt(item.at||Date.now())));
    if(me&&item.slot===me.slot){const del=el('button','btn sm ghost','Eliminar');del.type='button';del.style.float='right';del.onclick=()=>{if(confirm('¿Eliminar este enlace?'))deleteDoc(doc(db,'rooms',room,'links',item.id)).catch(()=>toast('No se pudo eliminar'))};card.appendChild(del)}
    box.appendChild(card);
  });
}

function calcStreak(){
  const ok=k=>{const a=answerDays[k];return !!(a&&a.p1&&a.p2)};
  let d=midnight(),n=0;
  if(!ok(ymd(d)))d=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1);
  while(ok(ymd(d))){n++;d=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1)}
  return n;
}
function renderQuestion(){
  const q=$('#q-text');if(!q)return;q.textContent=questionToday();
  const oslot=me?(me.slot==='p1'?'p2':'p1'):null,mine=me&&answers[me.slot],other=oslot&&answers[oslot],on=oslot?slotName(oslot):'tu pareja';
  const inp=$('#in-q');if(document.activeElement!==inp)inp.value=mine?mine.text:'';
  $('#q-btn').textContent=mine?'Actualizar':'Guardar';
  const sk=calcStreak(),sb=$('#q-streak');
  if(sb)sb.textContent=sk?'🔥 Racha de '+sk+(sk===1?' día':' días')+' respondiendo juntos':'🔥 Respondan los dos hoy para empezar una racha';
  const box=$('#q-ans');box.textContent='';
  const show=(a,c)=>{const n=el('div','note');n.style.setProperty('--c',c);n.appendChild(el('div','',a.text));n.appendChild(el('small','',a.name||''));box.appendChild(n)};
  if(mine&&other){show(mine,'#fb7185');show(other,'#fb923c')}
  else box.appendChild(el('p','empty',other?'💌 '+on+' ya respondió. Responde para ver su respuesta.':mine?'🔒 Guardada. Falta que responda '+on+'.':'Respondan los dos para ver las respuestas juntas.'));
}

function watchAnswer(){
  if(!db||!room)return;const k=todayKey();if(ansUnsub&&k===ansKey)return;
  ansKey=k;if(ansUnsub){ansUnsub();ansUnsub=null}answers={};renderQuestion();
  ansUnsub=onSnapshot(doc(db,'rooms',room,'answers',k),s=>{answers=s.exists()?s.data():{};renderQuestion()},()=>{});
}

function refreshClock(){if(ansUnsub)watchAnswer();renderDates();renderMoods();renderCapAlert();renderSummary()}
function renderAll(){
  renderMoods();renderNotes();renderBucket();renderSongs();renderMovies();renderMoments();renderCoupons();renderPhotos();renderPlaces();renderQuiz();renderScore();renderSummary();renderDates();renderCapsules();renderLinks();renderQuestion();renderJar();renderEmotions();renderGamification();tick();
  $('#invite').textContent=room?inviteUrl():'';$('#roominfo').textContent='Sala: '+(room||'—');
  // La fecha de aniversario pertenece exclusivamente a la sala activa.
  // Si la nueva sala no tiene fecha, limpiar el campo para no mostrar la fecha
  // que quedó en pantalla al visitar previamente otra sala.
  if(document.activeElement!==$('#in-date')){
    $('#in-date').value=meta.startDate?String(meta.startDate).slice(0,10):'';
  }
}

let networkOnline=navigator.onLine;
function updateConnectionLabel(){
  const c=$('#conn');if(!c)return;
  if(!networkOnline){c.textContent='● Sin internet';c.className='badge';return}
  if(!db){c.textContent='Preparando...';c.className='badge';return}
  c.textContent=started?'● En vivo':'Conectando...';c.className=started?'badge ok':'badge';
}

function clearRoomListeners(){
  unsubs.forEach(fn=>{try{fn()}catch(e){}});unsubs=[];
  if(ansUnsub){try{ansUnsub()}catch(e){}ansUnsub=null;ansKey=''}
  people={};meta={};activityData={};metaLoaded=false;notes=[];bucket=[];events=[];capsules=[];savedLinks=[];answers={};emotions=[];jarItems=[];songs=[];movies=[];moments=[];answerDays={};coupons=[];photos=[];places=[];quiz=[];
  first={};firstT={};peopleLoaded=false;started=false;
}

function listenRoom(targetRoom){
  clearRoomListeners();if(!db||!targetRoom)return;
  const bad=()=>$('#conn').textContent=networkOnline?'Sin sincronización':'● Sin internet';
  unsubs.push(onSnapshot(collection(db,'rooms',targetRoom,'people'),{includeMetadataChanges:true},s=>{
    const nextPeople={};
    s.docs.forEach(x=>{
      const v=x.data(),old=first[x.id],oldT=firstT[x.id];
      if(started&&old!==undefined&&me&&x.id!==me.slot&&(v.hugs||0)>old){hearts();buzz();toast('🤗 '+(v.name||'Tu pareja')+' te envió un abrazo');sysNotify('🤗 '+(v.name||'Tu pareja')+' te envió un abrazo','home')}
      if(started&&oldT!==undefined&&me&&x.id!==me.slot&&(v.thinks||0)>oldT){buzz();toast('💭 '+(v.name||'Tu pareja')+' piensa en ti');sysNotify('💭 '+(v.name||'Tu pareja')+' piensa en ti','home')}
      first[x.id]=v.hugs||0;firstT[x.id]=v.thinks||0;nextPeople[x.id]=v;
    });
    people=nextPeople;peopleLoaded=true;if(!s.metadata.fromCache)started=true;
    if(me&&people[me.slot]&&people[me.slot].name&&people[me.slot].name!==me.name){
      toast('Ese lugar ahora lo ocupa '+people[me.slot].name);me=null;ls.remove('nr_me');openModal();
    }
    updateConnectionLabel();renderMoods();refreshSlots();
  },bad));
  unsubs.push(onSnapshot(doc(db,'rooms',targetRoom,'meta','main'),s=>{meta=s.exists()?s.data():{};activityData=meta;metaLoaded=true;renderAll();recordDailyActivity()},()=>{}));
  const bySlot=d=>me&&d.slot===me.slot,byName=d=>me&&d.by===me.name;
  const sN={},sB={},sE={},sL={},sJ={},sS={},sW={},sM={},sC={},sP={},sPl={},sQ={};
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'quiz'),orderBy('at','desc')),s=>{quiz=s.docs.map(x=>({...x.data(),id:x.id}));renderQuiz();notifyNew(s,sQ,'games',d=>'🧠 '+(d.by||'Tu pareja')+' te hizo una pregunta',bySlot)},()=>{}));
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'coupons'),orderBy('at','desc')),s=>{coupons=s.docs.map(x=>({...x.data(),id:x.id}));renderCoupons();notifyNew(s,sC,'bucket',d=>'🎟️ '+(d.by||'Tu pareja')+' te regaló un vale: '+d.text,bySlot)},()=>{}));
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'photos'),orderBy('at','desc')),s=>{photos=s.docs.map(x=>({...x.data(),id:x.id}));renderPhotos();notifyNew(s,sP,'mem',d=>'📸 Nueva foto de '+(d.by||'tu pareja'),bySlot)},()=>{}));
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'places'),orderBy('at','desc')),s=>{places=s.docs.map(x=>({...x.data(),id:x.id}));renderPlaces();notifyNew(s,sPl,'mem',d=>'🗺️ Nuevo lugar: '+d.name,bySlot)},()=>{}));
  unsubs.push(onSnapshot(collection(db,'rooms',targetRoom,'answers'),s=>{answerDays={};s.docs.forEach(x=>answerDays[x.id]=x.data());renderQuestion()},()=>{}));
  unsubs.push(onSnapshot(collection(db,'rooms',targetRoom,'moments'),s=>{moments=s.docs.map(x=>({...x.data(),id:x.id}));renderMoments();notifyNew(s,sM,'mem',d=>'📖 Nuevo recuerdo: '+d.title,bySlot)},()=>{}));
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'notes'),orderBy('at','desc')),s=>{notes=s.docs.map(x=>({...x.data(),id:x.id}));renderNotes();notifyNew(s,sN,'notes',d=>'💌 Nueva nota de '+(d.author||'tu pareja'),bySlot)},()=>{}));
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'bucket'),orderBy('at','desc')),s=>{bucket=s.docs.map(x=>({...x.data(),id:x.id}));renderBucket();notifyNew(s,sB,'bucket',d=>'✨ Nuevo plan: '+d.text,byName)},()=>{}));
  unsubs.push(onSnapshot(collection(db,'rooms',targetRoom,'events'),s=>{events=s.docs.map(x=>({...x.data(),id:x.id}));renderDates();notifyNew(s,sE,'dates',d=>'📅 Nueva fecha: '+d.title,byName)},()=>{}));
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'movies'),orderBy('at','desc')),s=>{movies=s.docs.map(x=>({...x.data(),id:x.id}));renderMovies();notifyNew(s,sW,'bucket',d=>'🎬 Para ver juntos: '+d.title,bySlot)},()=>{}));
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'songs'),orderBy('at','desc')),s=>{songs=s.docs.map(x=>({...x.data(),id:x.id}));renderSongs();notifyNew(s,sS,'bucket',d=>'🎵 Nueva canción: '+d.title,bySlot)},()=>{}));
  unsubs.push(onSnapshot(collection(db,'rooms',targetRoom,'capsules'),s=>{capsules=s.docs.map(x=>({...x.data(),id:x.id}));renderCapsules()},()=>{}));
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'links'),orderBy('at','desc')),s=>{savedLinks=s.docs.map(x=>({...x.data(),id:x.id}));renderLinks();notifyNew(s,sL,'notes',d=>'🔗 Nuevo enlace: '+(d.title||''),bySlot)},()=>{}));
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'jar'),orderBy('at','asc')),s=>{jarItems=s.docs.map(x=>({...x.data(),id:x.id}));renderJar();notifyNew(s,sJ,'notes',d=>'🫙 Nueva razón en el frasco',bySlot)},()=>{}));
  unsubs.push(onSnapshot(query(collection(db,'rooms',targetRoom,'emotions'),orderBy('at','asc')),s=>{emotions=s.docs.map(x=>({...x.data(),id:x.id}));renderEmotions()},()=>{}));
  watchAnswer();
}

function slotTaken(s){const p=people[s];if(!p||!p.name)return false;if(me&&me.slot===s&&p.name===me.name)return false;return true}
function refreshSlots(){
  if($('#modal').classList.contains('hide'))return;let allTaken=true;
  document.querySelectorAll('input[name=slot]').forEach(r=>{
    const taken=slotTaken(r.value),l=r.closest('label');r.disabled=taken;l.classList.toggle('off',taken);
    l.querySelector('small').textContent=taken?'Ocupado por '+people[r.value].name:'Libre';if(!taken)allTaken=false;
  });
  const checked=document.querySelector('input[name=slot]:checked');
  if(!checked||checked.disabled){const free=document.querySelector('input[name=slot]:not(:disabled)');if(free)free.checked=true}
  $('#go').disabled=allTaken;
  $('#slot-hint').textContent=allTaken?'Ambos lugares están ocupados. Crea o entra a otra sala.':'Cada persona elige un lugar distinto.';
}
function openModal(presetRoom){
  document.body.classList.add('lock');const candidate=clean(presetRoom||$('#in-room').value||room||newCode())||newCode();
  $('#in-room').value=candidate;$('#in-name').value=me?me.name:'';
  if(me&&document.querySelector('input[name=slot][value='+me.slot+']'))document.querySelector('input[name=slot][value='+me.slot+']').checked=true;
  $('#modal').classList.remove('hide');refreshSlots();setTimeout(()=>$('#in-name').focus(),80);
}
$('#gen-room').onclick=()=>{const code=newCode();$('#in-room').value=code;if(db&&code!==room){room=code;ls.set('nr_room',room);try{history.replaceState(null,'','#'+room)}catch(e){}listenRoom(room);renderAll()}refreshSlots()};
$('#in-room').oninput=()=>{const code=clean($('#in-room').value);$('#in-room').value=code;if(code.length>=4&&code!==room&&db){room=code;ls.set('nr_room',room);try{history.replaceState(null,'','#'+room)}catch(e){}listenRoom(room);renderAll()}refreshSlots()};
$('#in-name').oninput=refreshSlots;
$('#go').onclick=async()=>{
  const n=$('#in-name').value.trim(),chosenRoom=clean($('#in-room').value)||newCode();
  if(!n)return toast('Escribe tu nombre o apodo');if(!db||!auth||!auth.currentUser)return toast('Espera a que conecte...');
  if(chosenRoom!==room){room=chosenRoom;ls.set('nr_room',room);try{history.replaceState(null,'','#'+room)}catch(e){}listenRoom(room)}
  const radio=document.querySelector('input[name=slot]:checked:not(:disabled)')||document.querySelector('input[name=slot]:not(:disabled)');
  if(!radio)return toast('No hay lugares libres en esta sala');
  const prevSlot=me&&me.slot;me={name:n,slot:radio.value};ls.set('nr_me',me);
  // Actualización optimista: evita que el render use el nombre anterior mientras Firebase confirma el cambio.
  people[me.slot]={...(people[me.slot]||{}),name:n,slot:me.slot};
  $('#modal').classList.add('hide');document.body.classList.remove('lock');renderAll();
  const saved=await patchMe({name:n,slot:me.slot,joinedAt:Date.now()});
  if(saved&&prevSlot&&prevSlot!==me.slot){try{await deleteDoc(doc(db,'rooms',room,'people',prevSlot))}catch(e){console.error(e);toast('El perfil se actualizó, pero no se pudo liberar el lugar anterior')}}
};
$('#edit-me').onclick=()=>openModal(room);

// ---- Bienvenida: inicio de sesión + crear/unirse a sala ----
let invited='';const wel=$('#welcome');
function welStep(n){wel.classList.remove('hide');document.body.classList.add('lock');$('#w1').classList.toggle('hide',n!==1);$('#w2').classList.toggle('hide',n!==2);
  if(n===2&&invited&&!$('#w-code').value){$('#w-code').value=invited;$('#w-hint').textContent='Te invitaron a una sala 💌 Toca "Unirme con código"'}}
function authErr(e){const c=(e&&e.code)||'';if(c==='auth/popup-closed-by-user'||c==='auth/cancelled-popup-request')return;
  const m={'auth/operation-not-allowed':'Ese método aún no está activado en Firebase','auth/unauthorized-domain':'Falta autorizar este dominio en Firebase','auth/email-already-in-use':'Ese correo ya tiene cuenta: toca "Entrar"','auth/invalid-credential':'Correo o contraseña incorrectos','auth/weak-password':'La contraseña necesita 6 o más caracteres','auth/invalid-email':'Correo no válido','auth/network-request-failed':'Sin conexión','auth/invalid-phone-number':'Número no válido','auth/invalid-verification-code':'Código incorrecto','auth/code-expired':'El código venció, pide otro','auth/too-many-requests':'Demasiados intentos, espera un rato','auth/billing-not-enabled':'El SMS necesita el plan Blaze en Firebase'};
  toast(m[c]||'No se pudo iniciar sesión')}
const popLogin=P=>async()=>{if(!auth)return toast('Conectando...');try{await signInWithPopup(auth,new P())}catch(e){authErr(e)}};
$('#w-google').onclick=popLogin(GoogleAuthProvider);
const mailGo=create=>async()=>{if(!auth)return toast('Conectando...');const m=$('#w-mail').value.trim(),p=$('#w-pass').value;if(!m||!p)return toast('Escribe tu correo y contraseña');
  try{await(create?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,m,p)}catch(e){authErr(e)}};
$('#w-in').onclick=mailGo(false);$('#w-new').onclick=mailGo(true);
$('#w-reset').onclick=async()=>{const m=$('#w-mail').value.trim();if(!m)return toast('Escribe tu correo arriba');try{await sendPasswordResetEmail(auth,m);toast('Te enviamos un correo para cambiarla')}catch(e){authErr(e)}};
function startRoom(code){
  // Cambiar de sala descarta inmediatamente cualquier dato visible de la sala anterior.
  clearRoomListeners();
  room=clean(code)||newCode();
  meta={};people={};notes=[];bucket=[];events=[];capsules=[];savedLinks=[];answers={};
  $('#in-date').value='';
  ls.set('nr_room',room);
  try{history.replaceState(null,'','#'+room)}catch(e){}
  listenRoom(room);renderAll();wel.classList.add('hide');openModal(room);
}
$('#w-create').onclick=()=>startRoom(newCode());
$('#w-join').onclick=()=>{const c=clean($('#w-code').value);if(c.length<8)return toast('El código tiene entre 8 y 12 letras y números');startRoom(c)};

function setBadge(t,n){
  const b=document.querySelector('nav button[data-t="'+t+'"]');if(!b)return;
  let bd=b.querySelector('.nbadge');
  if(!n){if(bd)bd.remove();return}
  if(!bd){bd=el('span','nbadge');b.appendChild(bd)}
  bd.textContent=n>9?'9+':String(n);
}
const badgeN={};
function notifyNew(s,st,tab,msg,mine){
  if(!st.ready){if(!s.metadata.fromCache)st.ready=true;return}
  s.docChanges().forEach(ch=>{
    if(ch.type!=='added'||ch.doc.metadata.hasPendingWrites)return;
    const d=ch.doc.data();if(!me||mine(d))return;
    if(curTab===tab&&document.visibilityState==='visible')return;
    toast(msg(d));sysNotify(msg(d),tab);buzz();badgeN[tab]=(badgeN[tab]||0)+1;setBadge(tab,badgeN[tab]);
  });
}
function goTab(t){
  curTab=t;badgeN[t]=0;setBadge(t,0);
  document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x.dataset.t===t));
  try{const ob=document.querySelector('nav button.on');ob&&ob.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}
  document.querySelectorAll('.sc').forEach(x=>x.classList.toggle('on',x.id==='s-'+t));
  $('main').scrollTop=0;
  pacActive=(t==='games')&&$('#gp-pacman').classList.contains('on')&&document.visibilityState==='visible';
  if(pacActive&&window.resizePac)window.resizePac();
  if(t==='games')GAME_MUSIC.start();else GAME_MUSIC.stop();
  dispatchEvent(new Event('gamepanelchange'));
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>goTab(b.dataset.t));
$('#nx').onclick=()=>goTab('dates');$('#nx').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goTab('dates')}};

// Selector de sub-juegos
document.querySelectorAll('.game-tab').forEach(btn=>{
  btn.onclick=()=>{
    const g=btn.dataset.g;
    document.querySelectorAll('.game-tab').forEach(b=>b.classList.toggle('on',b===btn));
    document.querySelectorAll('.game-panel').forEach(p=>p.classList.toggle('on',p.id==='gp-'+g));
    pacActive=(g==='pacman')&&$('#s-games').classList.contains('on')&&document.visibilityState==='visible';
    if(pacActive&&window.resizePac)window.resizePac();
    if(GAME_MUSIC.on)GAME_MUSIC.start();
    dispatchEvent(new Event('gamepanelchange'));
    awardAchievement('first');
  };
});

MOODS.forEach(([e,t])=>{const c=el('span','chip',e+' '+t);c.onclick=()=>patchMe({emoji:e,mood:t,moodAt:Date.now()}).then(ok=>ok&&toast('Estado actualizado ✓'));$('#chips').appendChild(c)});
$('#f-mood').onsubmit=e=>{e.preventDefault();const v=$('#in-mood').value.trim();if(!v)return;$('#in-mood').value='';patchMe({emoji:'💬',mood:v,moodAt:Date.now()})};
$('#hug').onclick=()=>{if(!requireReady())return;hearts();patchMe({hugs:increment(1),lastHugAt:Date.now(),name:me.name}).then(ok=>ok&&toast('Abrazo enviado 🤗'))};
$('#think').onclick=()=>{if(!requireReady())return;patchMe({thinks:increment(1),lastThinkAt:Date.now(),name:me.name}).then(ok=>ok&&toast('💭 Aviso enviado'))};
$('#f-q').onsubmit=async e=>{e.preventDefault();if(!requireReady())return;const t=$('#in-q').value.trim();if(!t)return toast('Escribe una respuesta');try{await setDoc(doc(db,'rooms',room,'answers',ansKey||todayKey()),{[me.slot]:{text:t,name:me.name,at:Date.now()}},{merge:true});toast('Respuesta guardada ♥')}catch(err){toast('No se pudo guardar')}};
$('#f-ev').onsubmit=async e=>{e.preventDefault();if(!db||!room)return toast('Conectando...');const t=$('#in-evt').value.trim(),d=$('#in-evd').value;if(!t)return toast('Ponle un nombre');if(!d)return toast('Elige una fecha');try{await addDoc(collection(db,'rooms',room,'events'),{title:t,date:d,emoji:$('#in-eve').value,repeat:$('#in-evr').checked?'year':'none',by:me?me.name:'',at:Date.now()});$('#in-evt').value='';$('#in-evd').value='';$('#in-evr').checked=false;toast('Fecha guardada ✓')}catch(err){toast('No se pudo guardar')}};
const capMin=new Date();capMin.setDate(capMin.getDate()+1);$('#cap-date').min=ymd(capMin);
$('#f-cap').onsubmit=async e=>{e.preventDefault();if(!requireReady())return;const text=$('#cap-text').value.trim(),unlockDate=$('#cap-date').value;if(!text)return toast('Escribe el mensaje');if(!unlockDate||unlockDate<=todayKey())return toast('Elige una fecha futura');try{await addDoc(collection(db,'rooms',room,'capsules'),{text,unlockDate,by:me.name,slot:me.slot,createdAt:Date.now()});$('#cap-text').value='';$('#cap-date').value='';toast('Cápsula guardada 🕰️')}catch(err){toast('No se pudo guardar')}};
$('#f-cd').onsubmit=async e=>{e.preventDefault();if(!db||!room)return toast('Conectando...');const t=$('#cd-title').value.trim(),w=$('#cd-when').value;if(!t)return toast('Ponle un nombre');if(!w)return toast('Elige fecha y hora');try{await setDoc(doc(db,'rooms',room,'meta','main'),{cd:{title:t,at:w,by:me?me.name:''}},{merge:true});$('#cd-title').value='';$('#cd-when').value='';toast('Cuenta regresiva lista ✈️')}catch(err){toast('No se pudo guardar')}};
$('#cd-clear').onclick=async()=>{if(!db||!room)return toast('Conectando...');if(!meta.cd)return toast('No hay cuenta regresiva');try{await setDoc(doc(db,'rooms',room,'meta','main'),{cd:deleteField()},{merge:true});toast('Cuenta regresiva quitada')}catch(err){toast('No se pudo quitar')}};
$('#save-date').onclick=async()=>{if(!db||!room)return toast('Conectando...');const v=$('#in-date').value;if(!v)return toast('Elige una fecha');try{await setDoc(doc(db,'rooms',room,'meta','main'),{startDate:v},{merge:true});toast('Fecha guardada ♥')}catch(err){toast('No se pudo guardar')}};
$('#copy').onclick=async()=>{try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(inviteUrl());toast('Enlace copiado ✓')}else toast('Enlace: '+inviteUrl())}catch(e){toast('No se pudo copiar')}};
$('#share').onclick=async()=>{if(navigator.share){try{await navigator.share({text:'Entra a nuestro rincón ♥ '+inviteUrl()})}catch(e){}}else $('#copy').click()};
Object.entries(COLORS).forEach(([n,c])=>{const i=el('i');i.style.setProperty('--c',c);i.title=n;if(c===color)i.className='on';i.onclick=()=>{color=c;document.querySelectorAll('#cols i').forEach(x=>x.classList.toggle('on',x===i))};$('#cols').appendChild(i)});
$('#f-note').onsubmit=async e=>{e.preventDefault();if(!requireReady())return;const t=$('#in-note').value.trim();if(!t)return toast('Escribe una nota');try{await addDoc(collection(db,'rooms',room,'notes'),{text:t,author:me.name,slot:me.slot,color,at:Date.now()});$('#in-note').value='';toast('Nota publicada ♥')}catch(err){toast('No se pudo publicar')}};
$('#f-link').onsubmit=async e=>{e.preventDefault();if(!requireReady())return;const title=$('#link-title').value.trim(),raw=$('#link-url').value.trim(),note=$('#link-note').value.trim();let parsed;try{parsed=new URL(raw)}catch(err){return toast('Enlace no válido')}if(!['http:','https:'].includes(parsed.protocol))return toast('Solo enlaces http o https');try{await addDoc(collection(db,'rooms',room,'links'),{title,url:parsed.href,note,by:me.name,slot:me.slot,at:Date.now()});$('#link-title').value='';$('#link-url').value='';$('#link-note').value='';toast('Enlace guardado 🔗')}catch(err){toast('No se pudo guardar')}};
$('#f-b').onsubmit=async e=>{e.preventDefault();if(!db||!room)return toast('Conectando...');const t=$('#in-b').value.trim();if(!t)return toast('Escribe un plan');try{await addDoc(collection(db,'rooms',room,'bucket'),{text:t,cat:$('#cat').value.split(' ')[0],cost:$('#cost').value,dur:$('#dur').value,done:false,by:me?me.name:'',at:Date.now()});$('#in-b').value='';toast('Plan guardado ✓')}catch(err){toast('No se pudo guardar')}};
document.querySelectorAll('#flt .chip').forEach(c=>{c.onclick=()=>{filter=c.dataset.f;renderBucket()}});
$('#random-plan').onclick=()=>{
  const cat=$('#rl-cat').value,cost=$('#rl-cost').value,dur=$('#rl-dur').value,res=$('#random-result'),btn=$('#random-plan');
  const pool=bucket.filter(b=>!b.done&&(cat==='all'||b.cat===cat)&&(cost==='all'||b.cost===cost)&&(dur==='all'||b.dur===dur));
  res.classList.remove('hide');
  if(!pool.length){res.textContent=bucket.some(b=>!b.done)?'No hay planes pendientes con ese filtro.':'No hay planes pendientes.';return}
  btn.disabled=true;let n=0;const pick=()=>pool[Math.floor(Math.random()*pool.length)];
  const iv=setInterval(()=>{
    n++;
    if(n<12){res.textContent='🎲 '+pick().text;SND.play('tick')}
    else{clearInterval(iv);const w=pick();res.textContent='✨ '+(w.cat||'')+' '+w.text;btn.disabled=false;hearts();SND.play('win')}
  },110);
};

/* === EFECTOS DE PARTÍCULAS === */
function burstAt(elm,emos=['💗','✨','💖'],n=8){
  if(!elm)return;const r=elm.getBoundingClientRect();
  if(!r.width&&!r.height)return;
  const cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<n;i++){
    const p=el('span','fx-p',emos[i%emos.length]);p.style.left=cx+'px';p.style.top=cy+'px';
    const a=Math.random()*Math.PI*2,d=30+Math.random()*60;
    p.style.setProperty('--dx',Math.cos(a)*d+'px');p.style.setProperty('--dy',Math.sin(a)*d+'px');
    document.body.appendChild(p);setTimeout(()=>p.remove(),900);
  }
}
/* === SONIDO (sintetizado, sin archivos) === */
const SND={
  on:ls.get('nr_sound')!==false,
  ac:null,
  get(){
    try{
      if(!this.ac)this.ac=new(window.AudioContext||window.webkitAudioContext)();
      if(this.ac.state==='suspended')this.ac.resume();
      return this.ac;
    }catch(e){return null}
  },
  out(c){if(!this.m){const k=c.createDynamicsCompressor();k.threshold.value=-20;k.ratio.value=6;const g=c.createGain();g.gain.value=.9;g.connect(k);k.connect(c.destination);this.m=g}return this.m},
  rumble(dur=.6,vol=.3){
    if(!this.on)return;const c=this.get();if(!c)return;
    const len=Math.floor(c.sampleRate*dur),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);
    const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
    s.buffer=buf;fl.type='lowpass';fl.frequency.setValueAtTime(1600,c.currentTime);fl.frequency.exponentialRampToValueAtTime(70,c.currentTime+dur);
    g.gain.value=vol;s.connect(fl);fl.connect(g);g.connect(this.out(c));s.start();
  },
  tone(f,dur=.15,type='sine',vol=.18,when=0,endF=null){
    if(!this.on)return;const c=this.get();if(!c)return;
    const t=c.currentTime+when,o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);
    if(endF)o.frequency.exponentialRampToValueAtTime(endF,t+dur);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(this.out(c));o.start(t);o.stop(t+dur+.03);
  },
  noise(dur=.2,vol=.12,when=0,hp=800){
    if(!this.on)return;const c=this.get();if(!c)return;
    const len=Math.floor(c.sampleRate*dur),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
    const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
    s.buffer=buf;f.type='highpass';f.frequency.value=hp;g.gain.value=vol;
    s.connect(f);f.connect(g);g.connect(this.out(c));s.start(c.currentTime+when);
  },
  play(name){
    const P={
      click:()=>this.tone(1200,.04,'triangle',.07,0,800),
      flip:()=>this.tone(520,.08,'triangle',.14,0,780),
      place:()=>this.tone(560,.06,'sine',.1),
      match:()=>{[660,880,1175,1568].forEach((f,i)=>{this.tone(f,.16,'sine',.14,i*.06);this.tone(f*2,.08,'sine',.04,i*.06)})},
      miss:()=>this.tone(220,.18,'sawtooth',.08,0,140),
      err:()=>this.tone(180,.12,'square',.08),
      early:()=>this.tone(160,.25,'square',.1,0,100),
      win:()=>{[523,659,784,1047,1319].forEach((f,i)=>{this.tone(f,.26,'triangle',.16,i*.09);this.tone(f/2,.26,'sine',.08,i*.09)})},
      lose:()=>{this.tone(330,.25,'sawtooth',.12,0,110);this.tone(196,.4,'sawtooth',.1,.22,82);this.rumble(.4,.12)},
      tick:()=>this.tone(1000,.03,'square',.04),
      chomp:(i)=>this.tone(i?300:200,.07,'triangle',.12),
      power:()=>{[330,415,523,659,831].forEach((f,i)=>this.tone(f,.12,'square',.07,i*.05));this.tone(165,.4,'sine',.15,0,330)},
      eatGhost:()=>[400,600,800,1000].forEach((f,i)=>this.tone(f,.08,'square',.1,i*.04)),
      die:()=>this.tone(700,.9,'triangle',.18,0,70),
      coin:()=>{this.tone(988,.08,'square',.1);this.tone(1319,.25,'square',.1,.08)},
      move:()=>this.tone(300,.05,'triangle',.08,0,260),
      merge:(v=1)=>this.tone(440+Math.min(v,11)*60,.12,'triangle',.15),
      boom:()=>{this.rumble(.8,.45);this.tone(95,.45,'sine',.32,0,34)},
      hit:()=>this.tone(600,.06,'square',.1,0,400),
      brick:(n=1)=>{const q=[523,587,659,784,880,1047,1175,1319][n%8];this.tone(q,.1,'triangle',.14);this.tone(q*2,.06,'sine',.05,.01)},
      laser:()=>{this.tone(1200,.11,'sawtooth',.05,0,260);this.tone(2400,.05,'square',.02,0,900)},
      pop:()=>this.tone(420,.09,'sine',.16,0,900),
      swoosh:()=>this.noise(.12,.06,0,1800),
      levelup:()=>{[392,523,659,784,1047,1319].forEach((q,i)=>this.tone(q,.2,'triangle',.16,i*.075));this.tone(196,.6,'sine',.16)},
      wall:()=>this.tone(250,.03,'square',.05),
      ready:()=>{this.tone(880,.12,'sine',.18);this.tone(1320,.18,'sine',.16,.1)}
    };
    const f=P[name];
    if(f)try{f(arguments[1])}catch(e){}
  },
  set(v){this.on=!!v;ls.set('nr_sound',this.on)}
};
function syncSoundBtns(){document.querySelectorAll('.snd-btn').forEach(b=>{b.textContent=SND.on?'🔊 Sonido':'🔇 Silencio';b.classList.toggle('ghost',!SND.on)})}
function toggleSound(){SND.set(!SND.on);syncSoundBtns();if(SND.on)SND.play('coin');toast(SND.on?'Sonido activado 🔊':'Sonido apagado 🔇')}
document.querySelectorAll('.snd-btn').forEach(b=>b.onclick=toggleSound);
syncSoundBtns();
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#s-games .btn,#s-games .chip,#s-games .game-tab,#s-games .emo-btn,#s-games .ms-cell,#s-games .ttt-cell'))SND.play('click')},true);

const gSize=(cv,W,H,pad,max)=>{
  return Math.max(220,Math.min(max||360,(cv.parentElement.getBoundingClientRect().width||320)-pad));
};
/* Canvas en pantalla completa: ocupa TODO el espacio libre (el alto lógico se adapta al alto de la pantalla) */
function gFit(cv,W,H0,pad,max){
  const p=cv.closest('.game-panel'),wrap=cv.parentElement;
  if(p&&p.classList.contains('gfs')&&wrap){
    const bw=wrap.clientWidth,bh=wrap.clientHeight;
    if(bw>40&&bh>40){
      let s=bw/W,Hl=bh/s;
      if(Hl<H0){s=bh/H0;Hl=H0}
      Hl=Math.min(Hl,H0*2.3);
      return {size:W*s,H:Hl,cssH:Hl*s};
    }
  }
  const size=gSize(cv,W,H0,pad,max);
  return {size,H:H0,cssH:H0*size/W};
}
/* Barra superior propia: título + música + Salir (nunca se superpone con el marcador) */
function ensureBar(p){
  let bar=p.querySelector(':scope>.gfs-bar');if(bar)return bar;
  bar=el('div','gfs-bar');
  const h2=p.querySelector('.game-title h2'),ttl=el('b','gfs-ttl',h2?h2.textContent:'');
  const mus=el('button','btn sm ghost gfs-mus','🎵');mus.type='button';mus.setAttribute('aria-label','Música');
  mus.onclick=()=>{try{GAME_MUSIC.toggle()}catch(e){}syncBarMusic()};
  const ex=el('button','btn sm gfs-exit','✕ Salir');ex.type='button';ex.setAttribute('aria-label','Salir de pantalla completa');ex.onclick=()=>setGFS(p,false);
  bar.append(ttl,mus,ex);p.insertBefore(bar,p.firstChild);
  syncBarMusic();
  return bar;
}
function syncBarMusic(){
  let on=false;try{on=!!GAME_MUSIC.on}catch(e){}
  document.querySelectorAll('.gfs-mus').forEach(b=>{b.textContent=on?'🎵':'🔇';b.classList.toggle('ghost',!on)});
}
/* Juegos sin canvas: se agrandan (o se achican) para llenar la pantalla sin cortarse */
let fitBusy=false;
function fitDom(p){
  const card=p.querySelector(':scope>.card'),inner=card&&card.querySelector(':scope>.gfs-inner');if(!inner)return;
  fitBusy=true;
  inner.style.cssText='';
  const land=innerWidth>innerHeight&&innerHeight<520;
  p.classList.toggle('gfs-land',land&&p.classList.contains('gfs'));
  if(!p.classList.contains('gfs')||land){fitBusy=false;return}
  const cs=getComputedStyle(card),aw=card.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),
        ah=card.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  if(aw<60||ah<60){fitBusy=false;return}
  inner.style.alignSelf='flex-start';inner.style.transformOrigin='top left';
  const test=z=>{
    inner.style.width=(aw/z)+'px';inner.style.transform='none';
    const nh=inner.offsetHeight,nw=inner.scrollWidth;
    return {ok:nh*z<=ah+1&&nw*z<=aw+1,nh};
  };
  const zMax=Math.min(2.2,Math.max(1,aw/250));
  let lo=.5,hi=zMax;
  if(test(1).ok)lo=1;else hi=1;
  if(lo===1&&test(zMax).ok)lo=zMax;
  else for(let i=0;i<9;i++){const mid=(lo+hi)/2;if(test(mid).ok)lo=mid;else hi=mid}
  const z=lo,nh=test(z).nh;
  inner.style.width=(aw/z)+'px';inner.style.transform='scale('+z+')';
  inner.style.marginTop=Math.max(0,(ah-nh*z)/2)+'px';
  inner.style.marginBottom=((z-1)*nh)+'px';
  inner._nh=inner.offsetHeight;
  setTimeout(()=>{fitBusy=false},60);
}
const fitRO=window.ResizeObserver?new ResizeObserver(es=>{
  if(fitBusy)return;
  es.forEach(e=>{const inner=e.target,p=inner.closest('.game-panel');
    if(p&&p.classList.contains('gfs')&&Math.abs(inner.offsetHeight-(inner._nh||0))>2)requestAnimationFrame(()=>fitDom(p))})
}):null;
function syncGameFullscreen(){document.body.classList.toggle('gfs-on',!!document.querySelector('.game-panel.gfs'))}
let gfsPushed=false;
function setGFS(p,on){
  if(!p)return;
  if(on){
    document.querySelectorAll('.game-panel.gfs').forEach(x=>{if(x!==p)x.classList.remove('gfs')});
    p.classList.add('gfs');ensureBar(p);syncGameFullscreen();
    /* Pantalla completa solo visual (CSS): sin la API del navegador, para que Android no muestre su aviso */
    if(!gfsPushed){try{history.pushState({gfs:1},'');gfsPushed=true}catch(e){}}
  }else{
    p.classList.remove('gfs');syncGameFullscreen();fitDom(p);
    if(gfsPushed){gfsPushed=false;try{history.back()}catch(e){}}
  }
  fitDom(p);
  [40,160,420,900].forEach(ms=>setTimeout(()=>{fitDom(p);dispatchEvent(new Event('gfs'))},ms));
}
['memotest','secuencia','ttt','reflejos','buscaminas','g2048','snake','brk','flappy','inv','pong','tetris','sopa','ahorcado','wordle','quiz'].forEach(g=>{
  const p=$('#gp-'+g),card=p&&p.querySelector('.card');if(!card)return;
  const b=el('button','btn sm ghost gfs-btn','⛶ Pantalla completa');b.type='button';b.setAttribute('aria-label','Abrir pantalla completa');
  b.onclick=()=>setGFS(p,true);p.insertBefore(b,p.firstChild);
  if(p.querySelector('.fl-wrap,.brk-wrap,.snake-wrap'))p.classList.add('gfs-cv');
  const inner=card.querySelector(':scope>.gfs-inner');
  if(inner&&fitRO)fitRO.observe(inner);else p.classList.add('gfs-scroll');
});
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement)document.querySelectorAll('.game-panel.gfs').forEach(p=>setGFS(p,false));
  else dispatchEvent(new Event('gfs'));
});
addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.game-panel.gfs').forEach(p=>setGFS(p,false))});
addEventListener('popstate',()=>{if(gfsPushed){gfsPushed=false;document.querySelectorAll('.game-panel.gfs').forEach(p=>setGFS(p,false))}});
addEventListener('resize',()=>{const p=document.querySelector('.game-panel.gfs');if(p){fitDom(p);dispatchEvent(new Event('gfs'))}});
addEventListener('orientationchange',()=>setTimeout(()=>dispatchEvent(new Event('resize')),250));
const isActive=g=>$('#s-games').classList.contains('on')&&$('#gp-'+g).classList.contains('on')&&document.visibilityState==='visible';
const LOVE_MSGS=['Eres la mejor parte de mis días 💗','Contigo hasta el último de mis días 🌙','Tu sonrisa es mi lugar favorito 😊','Gracias por existir y elegirme 💞','Cada día contigo es un regalo 🎁','Si me pierdo, busco tu abrazo 🤗','Eres mi canción favorita 🎶','Hoy y siempre, tuyo/a 💖','Nadie me hace reír como tú 😂','Mi lugar seguro eres tú 🏡','Quiero conocer el mundo contigo 🌎','Eres mi hogar sin paredes 🌷','Me enamoro de ti otra vez cada mañana ☀️','Tu voz es mi calma favorita 🎧','Hasta las estrellas se ponen celosas 🌟','Gracias por cuidarme tanto 🫶','Eres mi plan favorito, siempre 📅','Contigo, hasta lo simple es especial ✨','Cada beso tuyo sabe a casa 💋','Te elegiría en cada vida 💫','Eres mi lugar en el mundo 🌍','Mi corazón ya tiene tu nombre 💘'];
$('#surprise-btn').onclick=()=>{
  const m=LOVE_MSGS[Math.floor(Math.random()*LOVE_MSGS.length)],t=$('#surprise-text');
  t.textContent=m;t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop');
  hearts();SND.play('coin');
};

function heart(c,cx,cy,s){
  c.beginPath();c.moveTo(cx,cy+s*.9);
  c.bezierCurveTo(cx-s*1.5,cy-s*.1,cx-s*.6,cy-s*1.3,cx,cy-s*.45);
  c.bezierCurveTo(cx+s*.6,cy-s*1.3,cx+s*1.5,cy-s*.1,cx,cy+s*.9);
  c.fill();
}
function rrPath(c,x,y,w,h,r){
  c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);
  c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();
}

/* === 1. MEMOTEST 3D === */
const MEMORY_SYMBOLS=['💖','🎧','🌙','🐻','🍓','⭐','🧸','🌷','🦋','🍭','🎈','🌈','🌟','🍀','🎂','🦄'];
const MEM_LEVELS={facil:{pairs:6,cols:4,label:'Fácil'},normal:{pairs:8,cols:4,label:'Normal'},dificil:{pairs:12,cols:4,label:'Difícil'},experto:{pairs:16,cols:4,label:'Experto'}};
let memLevel=ls.get('nr_mem_level')||'normal';
let memoryCards=[],memoryOpen=[],memoryMatched=new Set(),memoryMoves=0,memoryLocked=false,memoryRound=0,memT0=0,memTimer=null,memDone=false;
function renderMemBest(){const b=ls.get('nr_mem_best_'+memLevel);$('#memory-best').textContent=b?b+' mov.':'—'}
function startMemoryGame(){
  const L=MEM_LEVELS[memLevel];
  clearInterval(memTimer);memTimer=null;memT0=0;memDone=false;memoryRound++;
  memoryCards=[...MEMORY_SYMBOLS.slice(0,L.pairs),...MEMORY_SYMBOLS.slice(0,L.pairs)].sort(()=>Math.random()-.5);
  memoryOpen=[];memoryMatched=new Set();memoryMoves=0;memoryLocked=false;
  $('#memory-moves').textContent='0';$('#memory-pairs').textContent='0/'+L.pairs;$('#memory-time').textContent='0 s';
  $('#memory-status').textContent='Toca dos cartas para encontrar una pareja.';
  const board=$('#memory-board');board.textContent='';
  board.style.gridTemplateColumns='repeat('+L.cols+',minmax(0,1fr))';
  board.style.maxWidth=(L.cols*92)+'px';
  memoryCards.forEach((symbol,i)=>{
    const btn=el('button','mem-card');btn.type='button';btn.dataset.i=i;
    btn.append(el('span','mem-face mem-front','?'),el('span','mem-face mem-back',symbol));
    btn.addEventListener('click',()=>flipMem(i,btn));board.appendChild(btn);
  });
  document.querySelectorAll('.mem-level').forEach(b=>b.classList.toggle('on',b.dataset.l===memLevel));
  renderMemBest();
}
function flipMem(i,btn){
  if(memoryLocked||memDone||memoryOpen.includes(i)||memoryMatched.has(i))return;
  if(!memT0){memT0=Date.now();memTimer=setInterval(()=>$('#memory-time').textContent=Math.floor((Date.now()-memT0)/1000)+' s',250)}
  SND.play('flip');
  btn.classList.add('open');memoryOpen.push(i);
  if(memoryOpen.length<2)return;
  memoryMoves++;$('#memory-moves').textContent=String(memoryMoves);
  const [a,b]=memoryOpen,cards=$('#memory-board').children;
  if(memoryCards[a]===memoryCards[b]){
    memoryMatched.add(a);memoryMatched.add(b);cards[a].classList.add('matched');cards[b].classList.add('matched');memoryOpen=[];
    const total=MEM_LEVELS[memLevel].pairs,pairs=memoryMatched.size/2;
    $('#memory-pairs').textContent=pairs+'/'+total;
    SND.play('match');buzz();
    burstAt(cards[a],['💖','✨']);burstAt(cards[b],['💖','✨']);
    if(pairs===total){
      memDone=true;clearInterval(memTimer);
      const secs=Math.floor((Date.now()-memT0)/1000),key='nr_mem_best_'+memLevel,prev=ls.get(key);
      if(!prev||memoryMoves<prev)ls.set(key,memoryMoves);
      $('#memory-status').textContent='¡Completado en '+memoryMoves+' movimientos y '+secs+' s! 🏆'+(!prev||memoryMoves<prev?' ¡Nuevo récord!':'');
      SND.play('win');hearts();renderMemBest();
    }else $('#memory-status').textContent='¡Pareja encontrada! 💗';
  }else{
    memoryLocked=true;SND.play('miss');$('#memory-status').textContent='No coinciden.';const r=memoryRound;
    setTimeout(()=>{if(r!==memoryRound)return;cards[a].classList.remove('open');cards[b].classList.remove('open');memoryOpen=[];memoryLocked=false;$('#memory-status').textContent='Sigan buscando ✨'},720);
  }
}
$('#memory-reset').addEventListener('click',startMemoryGame);
document.querySelectorAll('.mem-level').forEach(b=>b.onclick=()=>{memLevel=b.dataset.l;ls.set('nr_mem_level',memLevel);startMemoryGame()});
startMemoryGame();

/* === 2. SOPA DE LETRAS === */
const WS_POOL=['CARINO','ABRAZO','MUSICA','VIAJAR','SONRISA','SUEÑO','CAFECITO','PLAYA','ESTRELLA','VERANO','RISAS','MAGIA','CINE','CALMA','LUNA','TIEMPO','HISTORIA','FLORES','DULCE','ABRIL','BESOS','JUNTOS','FELIZ','AMOR','TERNURA','SERENATA','CORAZON','PASEO','MIRADA','CANCION','ALEGRIA','ROMANCE','JARDIN','BAILE','MANTA','LLUVIA','OCEANO','REGALO','SECRETO','CHISPA','SIESTA','HELADO','PICNIC','RECUERDO','ILUSION','SUSPIRO','TANGO','GALAXIA','ESTRELLAS','CHOCOLATE','MARIPOSA','CARAMELO','MERIENDA','TERRAZA','ABRAZOS','SONRIENTE','PAPELITO','TORMENTA','SEMILLA','CARTAS','PANDA','PIZZA','CHISTE','CANELA','DULZURA','RECREO','PASTEL','MANTEL','RISUEÑO','CORAZONES','SOLECITO','GUITARRA','BAILARINA','PELICULA','SUSURRO','LIMONADA','CASITA','ABRIGO','REGALOS','SORPRESA','COSQUILLAS','TRANQUILO','CONSTELA','PLANETA','ARCOIRIS','FIESTA','ALEGRE','TESORO','LUNITA','JARDINES','PRIMAVERA','AMISTAD','ESPERANZA','CUENTOS','MAGNOLIA','SUEÑOS','ABRAZADO'];
const WS_SIZE=10;
let wsLevel=ls.get('nr_ws_level')||1,wsGrid=[],wsWords=[],wsFound=new Set(),wsStart=null,wsWordCells={},wsT0=0,wsTimer=null,wsHints=0;
const wsNorm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
function placeWS(words){
  const grid=Array.from({length:WS_SIZE},()=>Array(WS_SIZE).fill(''));
  const cellsByWord={};
  const dirs=[[0,1],[1,0],[1,1],[-1,1]];
  for(const word of words){
    let placed=false;
    for(let tries=0;tries<300&&!placed;tries++){
      const [dr,dc]=dirs[Math.floor(Math.random()*dirs.length)];
      const r0=Math.floor(Math.random()*WS_SIZE),c0=Math.floor(Math.random()*WS_SIZE);
      const rEnd=r0+dr*(word.length-1),cEnd=c0+dc*(word.length-1);
      if(rEnd<0||rEnd>=WS_SIZE||cEnd<0||cEnd>=WS_SIZE)continue;
      let ok=true;const coords=[];
      for(let k=0;k<word.length;k++){
        const r=r0+dr*k,c=c0+dc*k;
        if(grid[r][c]&&grid[r][c]!==word[k]){ok=false;break}
        coords.push(r+','+c);
      }
      if(!ok)continue;
      for(let k=0;k<word.length;k++)grid[r0+dr*k][c0+dc*k]=word[k];
      cellsByWord[word]=coords;placed=true;
    }
    if(!placed)return null;
  }
  const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for(let r=0;r<WS_SIZE;r++)for(let c=0;c<WS_SIZE;c++)if(!grid[r][c])grid[r][c]=abc[Math.floor(Math.random()*abc.length)];
  return {grid,cellsByWord};
}
function wsStopTimer(){clearInterval(wsTimer);wsTimer=null}
function wsStartTimer(){if(!wsT0){wsT0=Date.now();wsTimer=setInterval(()=>$('#ws-time').textContent=Math.floor((Date.now()-wsT0)/1000)+' s',250)}}
function buildWS(){
  let res=null,words=[];
  const want=Math.min(12,6+(wsLevel-1)*2);
  for(let n=want;n>=4&&!res;n-=2){
    for(let attempt=0;attempt<60&&!res;attempt++){
      words=[...WS_POOL].sort(()=>Math.random()-.5).slice(0,n).map(wsNorm);
      res=placeWS(words);
    }
  }
  if(!res){words=['AMOR','LUNA','BESOS','CALMA'].map(wsNorm);res=placeWS(words)}
  wsStopTimer();wsT0=0;wsHints=0;
  wsWords=words;wsGrid=res.grid;wsWordCells=res.cellsByWord;wsFound=new Set();wsStart=null;
  $('#ws-time').textContent='0 s';$('#ws-level').textContent=String(wsLevel);$('#ws-status').textContent='Toca la primera y la última letra de una palabra.';
  renderWS();
}
function renderWS(){
  const wb=$('#ws-words');wb.textContent='';
  wsWords.forEach(w=>wb.appendChild(el('span','ws-word'+(wsFound.has(w)?' found':''),w)));
  $('#ws-count').textContent=wsFound.size+'/'+wsWords.length;
  const gb=$('#ws-grid');gb.textContent='';
  for(let r=0;r<WS_SIZE;r++)for(let c=0;c<WS_SIZE;c++){
    const btn=el('button','ws-cell',wsGrid[r][c]);btn.type='button';btn.dataset.r=r;btn.dataset.c=c;
    const key=r+','+c;
    for(const w of wsFound)if(wsWordCells[w]&&wsWordCells[w].includes(key))btn.classList.add('found');
    if(wsStart&&wsStart.r===r&&wsStart.c===c)btn.classList.add('sel');
    btn.addEventListener('click',()=>clickWS(r,c));gb.appendChild(btn);
  }
}
function clickWS(r,c){
  wsStartTimer();
  if(!wsStart){wsStart={r,c};SND.play('click');renderWS();$('#ws-status').textContent='Ahora toca la última letra de la palabra.';return}
  const dr=r-wsStart.r,dc=c-wsStart.c,steps=Math.max(Math.abs(dr),Math.abs(dc));
  if(steps===0){wsStart=null;renderWS();return}
  if(dr!==0&&dc!==0&&Math.abs(dr)!==Math.abs(dc)){wsStart={r,c};SND.play('click');renderWS();return}
  const sr=dr/steps,sc=dc/steps;let text='';
  for(let k=0;k<=steps;k++)text+=wsGrid[wsStart.r+sr*k][wsStart.c+sc*k];
  const rev=text.split('').reverse().join('');
  const match=wsWords.find(w=>wsWordCells[w]&&!wsFound.has(w)&&(w===text||w===rev));
  wsStart=null;
  if(match){
    wsFound.add(match);SND.play('coin');buzz();
    burstAt([...document.querySelectorAll('.ws-word')].find(x=>x.textContent===match),['✨','💗','⭐'],10);
    if(wsFound.size===wsWords.length){
      wsStopTimer();wsLevel++;ls.set('nr_ws_level',wsLevel);SND.play('win');hearts();burstAt(document.querySelector('#ws-grid'),['🎉','✨','💗'],16);
      $('#ws-status').textContent='¡Encontraron todas las palabras en '+$('#ws-time').textContent+'! 🏆';
    }else $('#ws-status').textContent='¡Bien! Encontraste '+match+' 🎉';
  }else{SND.play('err');$('#ws-status').textContent='No es una palabra de la lista. Intenta de nuevo.'}
  renderWS();
}
function wsHint(){
  const rem=wsWords.filter(w=>!wsFound.has(w));if(!rem.length)return;
  const w=rem[Math.floor(Math.random()*rem.length)];
  const [r,c]=wsWordCells[w][0].split(',').map(Number);
  const btn=document.querySelector('.ws-cell[data-r="'+r+'"][data-c="'+c+'"]');
  if(btn){btn.classList.add('hint');setTimeout(()=>btn.classList.remove('hint'),1800)}
  wsHints++;SND.play('tick');
  $('#ws-status').textContent='💡 Una palabra empieza donde brilla la letra.';
}
$('#ws-reset').addEventListener('click',buildWS);
$('#ws-hint').addEventListener('click',wsHint);
buildWS();

/* === 3. AHORCADO === */
const HANG_WORDS=[
['ATARDECER','Momento del día'],
['AVENTURA','Salir de la rutina'],
['MELODIA','Algo musical'],
['CHOCOLATE','Un dulce clásico'],
['CONFIANZA','Base de una buena relación'],
['RECUERDO','Algo que guardas en la mente'],
['UNIVERSO','Estrellas y galaxias'],
['CAMINATA','Plan sencillo al aire libre'],
['GIRASOL','Flor que mira al sol'],
['SONRISA','Lo que regalas sin querer'],
['ABRAZO','Gesto de cariño'],
['PALOMITAS','Acompañan las películas'],
['CARIÑO','Lo que sientes por alguien'],
['MARIPOSAS','Lo que sientes en el estómago'],
['LUNAPARK','Diversión con juegos y luces'],
['PASEO','Caminar sin prisa'],
['TERNURA','Dulzura en el trato'],
['SERENATA','Canción para alguien especial'],
['HELADERIA','Lugar de postres fríos'],
['ESTRELLA','Brilla en el cielo de noche'],
['PLAYA','Arena y olas'],
['CUMPLEAÑOS','Día de celebrar a alguien'],
['VIAJE','Conocer lugares nuevos'],
['GALLETA','Dulce para acompañar el café'],
['SECRETO','Algo que se guarda'],
['JARDIN','Lugar con flores y plantas'],
['CANCION','Letra y melodía'],
['SIESTA','Dormir un ratito a mitad del día'],
['TANGO','Baile de pasión'],
['MIRADA','Dice más que mil palabras'],
['ILUSION','Ganas de algo bonito que va a llegar'],
['REGALO','Algo envuelto con cariño'],
['BESITOS','Muestra de cariño pequeña'],
['FELICIDAD','Lo que se siente al estar juntos'],
['PARAGUAS','Para cuando llueve'],
['ARCOIRIS','Aparece después de la lluvia'],
['GUITARRA','Instrumento de cuerdas'],
['SORPRESA','Algo inesperado y lindo'],
['COSQUILLAS','Te hacen reír sin querer'],
['CONSTELACION','Figuras de estrellas en el cielo'],
['TRANQUILO','Estar en paz'],
['PELICULA','Se ve en el cine'],
['BAILARINA','Gira con la música'],
['MERIENDA','Comida de la tarde'],
['CASITA','Hogar pequeño'],
['LIMONADA','Bebida fresca de verano'],
['CARAMELO','Dulce pegajoso'],
['PLANETA','Gira alrededor del sol'],
['SUSURRO','Hablar bajito'],
['ABRIGO','Te cuida del frío'],
['FIESTA','Celebración con amigos'],
['RECREO','Descanso del colegio'],
['PASTEL','Torta con crema'],
['MANTEL','Cubre la mesa'],
['TERRAZA','Espacio al aire libre'],
['SEMILLA','Se planta para crecer'],
['TORMENTA','Lluvia con truenos'],
['PIZZA','Redonda y con queso'],
['PANDA','Oso blanco y negro'],
['CANELA','Especia dulce de color marrón'],
['MAGNOLIA','Flor grande y perfumada'],
['ESPERANZA','Lo que te mantiene de pie'],
['CUENTOS','Historias para dormir'],
['PRIMAVERA','Temporada de flores']
];
let hangLevel=ls.get('nr_hang_level')||1,hangWord='',hangHint='',hangGood=new Set(),hangBad=new Set(),hangOver=false,hangHinted=false,hangStreak=ls.get('nr_hang_streak')||0;
function startHang(){
  const lo=hangLevel<=1?4:hangLevel===2?6:8,hi=hangLevel<=1?6:hangLevel===2?8:12;
  const pool=HANG_WORDS.filter(([w])=>w.length>=lo&&w.length<=hi);
  const src2=pool.length?pool:HANG_WORDS;
  const [w,h]=src2[Math.floor(Math.random()*src2.length)];
  hangWord=w;hangHint=h;hangGood=new Set();hangBad=new Set();hangOver=false;hangHinted=false;
  renderHang();
}
function hangLetter(){
  if(hangOver||hangHinted)return;
  const missing=[...new Set(hangWord)].filter(ch=>!hangGood.has(ch));
  if(!missing.length)return;
  hangGood.add(missing[Math.floor(Math.random()*missing.length)]);hangHinted=true;
  SND.play('tick');renderHang();
}
function renderHang(){
  $('#hang-hint').textContent='Pista: '+hangHint;$('#hang-level').textContent=String(hangLevel);
  $('#hang-streak').textContent=String(hangStreak);
  $('#hang-letter-btn').disabled=hangHinted||hangOver;
  document.querySelectorAll('.hang-svg .part').forEach(p=>p.classList.toggle('show',Number(p.dataset.p)<=hangBad.size));
  const wb=$('#hang-word');wb.textContent='';
  let allOk=true;
  for(const ch of hangWord){
    const show=hangGood.has(ch)||hangOver;
    if(!hangGood.has(ch))allOk=false;
    wb.appendChild(el('span','hang-letter'+(show?' ok':''),show?ch:''));
  }
  const st=$('#hang-status');
  if(allOk&&!hangOver){hangOver=true;hangStreak++;hangLevel++;ls.set('nr_hang_level',hangLevel);ls.set('nr_hang_streak',hangStreak);st.textContent='¡Adivinaron la palabra! 🏆';SND.play('win');buzz();hearts()}
  else if(!hangOver&&hangBad.size>=6){hangOver=true;hangStreak=0;ls.set('nr_hang_streak',0);st.textContent='Era: '+hangWord+' · ¡Prueba otra!';SND.play('lose')}
  else if(hangOver){st.textContent=allOk?'¡Adivinaron la palabra! 🏆':'Era: '+hangWord+' · ¡Prueba otra!'}
  else st.textContent='Errores: '+hangBad.size+' / 6';
  $('#hang-streak').textContent=String(hangStreak);
  const kb=$('#hang-kb');kb.textContent='';
  for(const ch of 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'){
    const b=el('button','hang-key',ch);b.type='button';
    if(hangGood.has(ch)){b.classList.add('hit');b.disabled=true}
    else if(hangBad.has(ch)){b.classList.add('miss');b.disabled=true}
    else if(hangOver)b.disabled=true;
    b.onclick=()=>{
      if(hangWord.includes(ch)){hangGood.add(ch);SND.play('place')}
      else{hangBad.add(ch);SND.play('err')}
      renderHang();
    };
    kb.appendChild(b);
  }
}
$('#hang-reset').addEventListener('click',startHang);
$('#hang-letter-btn').addEventListener('click',hangLetter);
startHang();

/* === 4. SECUENCIA MENTAL === */
const SEQ_TONES=[523.25,659.25,783.99,987.77];
let seq=[],seqInput=[],seqBest=ls.get('nr_seq_best')||0,seqPlaying=false,seqTimer=null;
$('#seq-best').textContent=String(seqBest);
const flashBtn=(i,d)=>new Promise(res=>{
  const b=document.querySelector('.seq-btn[data-i="'+i+'"]');b.classList.add('lit');SND.play('tick');
  SND.tone(SEQ_TONES[i],d/1000*.9,'sine',.25);
  setTimeout(()=>{b.classList.remove('lit');setTimeout(res,160)},d);
});
async function playSeq(){
  seqPlaying=true;$('#seq-status').textContent='Observa con atención...';
  const d=Math.max(260,460-seq.length*12);
  for(const i of seq)await flashBtn(i,d);
  seqPlaying=false;seqInput=[];$('#seq-status').textContent='Tu turno: repite la secuencia.';
}
function nextSeqRound(){
  seq.push(Math.floor(Math.random()*4));$('#seq-level').textContent=String(seq.length);
  if(seq.length-1>seqBest){seqBest=seq.length-1;ls.set('nr_seq_best',seqBest);$('#seq-best').textContent=String(seqBest)}
  playSeq();
}
$('#seq-start').onclick=()=>{
  if(seqPlaying)return;clearTimeout(seqTimer);
  seq=[];seqInput=[];$('#seq-level').textContent='0';nextSeqRound();
};
document.querySelectorAll('.seq-btn').forEach(b=>{
  b.onclick=()=>{
    if(seqPlaying||!seq.length)return;
    const i=Number(b.dataset.i);
    SND.tone(SEQ_TONES[i],.22,'sine',.25);b.classList.add('lit');setTimeout(()=>b.classList.remove('lit'),180);
    if(i!==seq[seqInput.length]){
      SND.play('lose');
      $('#seq-status').textContent='Ups, te equivocaste en el nivel '+seq.length+'. ¡Inténtalo de nuevo!';
      seq=[];seqInput=[];$('#seq-level').textContent='0';return;
    }
    seqInput.push(i);
    if(seqInput.length===seq.length){buzz();SND.play('match');burstAt(document.querySelector('.seq-grid'),['✨','🎵'],10);seqTimer=setTimeout(nextSeqRound,600)}
  };
});

/* === 5. COMECORAZONES (laberinto grande, pantalla completa, niveles) === */
(()=>{
  const stage=$('#pac-stage'),canvas=$('#pac-canvas');if(!canvas||!stage)return;
  const ctx=canvas.getContext('2d');
  const MAZE=['#####################','#.#o......#.........#','#.###.###.#.#.#######','#...#...#...#.......#','###.#.#.#####.#####.#','#o#.#.#.............#','#.#.#.#.#.#.#####.#.#','#.#.....#.. #.......#','#.#########.#.#####.#','#...........#.......#','#.#.#.###.#.###.#.#.#','#...#.....#..o#...#.#','#.#.#####.#########.#','#......o#...........#','#####################'];
  const cols=MAZE[0].length,rows=MAZE.length;
  const PSTART=[11,7];
  const GHOSTS0=[[11,9,'up','#fb7185','chase'],[9,7,'left','#60a5fa','ambush'],[9,3,'right','#c084fc','random'],[13,9,'down','#fb923c','chase']];
  const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},OPP={up:'down',down:'up',left:'right',right:'left'};
  const walk=(x,y)=>y>=0&&y<rows&&x>=0&&x<cols&&MAZE[y][x]!=='#';
  const near=(a,b)=>Math.abs(a-b)<1e-6;
  const key=(x,y)=>x+','+y;
  const FRUITS=[['🍒',100],['🍓',300],['🍊',500],['🍎',700],['🍇',1000]];
  const isStar=(x,y)=>(x*5+y*3)%7===0;
  let fruit=null,dotsEaten=0;
  let tile=30,dpr=1,player,ghosts=[],dots=new Set(),power=new Set(),score=0,lives=3,level=1,
      best=ls.get('nr_pac_best')||0,state='ready',stateT=0,mouth=0,last=0,frightT=0,mult=1,chompFlip=0,pops=[],ph=null;
  const speeds=()=>{const L=level-1;return{p:Math.min(4.2,3.0+.12*L),g:Math.min(3.3,2.4+.1*L),f:Math.min(2.0,1.5+.07*L)}};
  const isFS=()=>!!document.fullscreenElement||stage.classList.contains('fake-fs');
  function placeAll(){
    player={x:PSTART[0],y:PSTART[1],dir:'left',want:'left',moving:false};
    ghosts=GHOSTS0.map(([x,y,dir,color,beh])=>({x,y,hx:x,hy:y,dir,color,beh,mode:'chase',moving:false}));
  }
  function buildLevel(){
    dots=new Set();power=new Set();fruit=null;dotsEaten=0;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const c=MAZE[y][x];
      if(c==='.'||c==='o'){dots.add(key(x,y));if(c==='o')power.add(key(x,y))}
    }
    dots.delete(key(PSTART[0],PSTART[1]));
    placeAll();frightT=0;mult=1;pops=[];
  }
  function addPop(x,y,txt){pops.push({x,y,txt,t:0})}
  function syncHUD(){
    $('#pac-score').textContent=String(score);
    $('#pac-lives').textContent='💗'.repeat(Math.max(0,lives));
    $('#pac-level').textContent=String(level);
    $('#pac-best').textContent=String(best);
    $('#pac-state').textContent={ready:'Listo',play:'Jugando',paused:'Pausado',dying:'¡Ay!',levelup:'¡Nivel completo!',over:'Fin'}[state]||'';
    $('#pac-pause').textContent=state==='paused'?'▶ Seguir':'Ⅱ Pausar';
  }
  function pacDecide(e,cx,cy){
    if(e.want&&e.want!==e.dir){const [wx,wy]=DIRS[e.want];if(walk(cx+wx,cy+wy))e.dir=e.want}
  }
  function ghostDecide(g,cx,cy){
    const rev=OPP[g.dir];
    const opts=Object.keys(DIRS).filter(d=>d!==rev&&walk(cx+DIRS[d][0],cy+DIRS[d][1]));
    if(!opts.length){g.dir=rev;return}
    if(opts.length===1){g.dir=opts[0];return}
    if(g.mode==='fright'||(g.beh==='random'&&Math.random()<.5)){g.dir=opts[Math.floor(Math.random()*opts.length)];return}
    let tx=player.x,ty=player.y;
    if(g.mode==='eyes'){tx=g.hx;ty=g.hy}
    else if(g.beh==='ambush'){tx=player.x+DIRS[player.dir][0]*4;ty=player.y+DIRS[player.dir][1]*4}
    const d2=d=>{const nx=cx+DIRS[d][0],ny=cy+DIRS[d][1];return (nx-tx)*(nx-tx)+(ny-ty)*(ny-ty)};
    opts.sort((a,b)=>d2(a)-d2(b));
    g.dir=opts[0];
  }
  function advance(e,speed,dt,decide,isPlayer){
    let dist=speed*dt/1000,guard=0;
    while(dist>1e-9&&guard++<60){
      const cx=Math.round(e.x),cy=Math.round(e.y);
      if(near(e.x,cx)&&near(e.y,cy)){
        decide(e,cx,cy);
        const [dx,dy]=DIRS[e.dir];
        if(!walk(cx+dx,cy+dy)){e.moving=false;return}
      }
      e.moving=true;
      const [dx,dy]=DIRS[e.dir],horiz=dx!==0;
      const target=horiz?(dx>0?Math.floor(e.x+1e-9)+1:Math.ceil(e.x-1e-9)-1):(dy>0?Math.floor(e.y+1e-9)+1:Math.ceil(e.y-1e-9)-1);
      const cur=horiz?e.x:e.y,remain=Math.abs(target-cur),step=Math.min(dist,remain);
      if(step===remain){
        if(horiz)e.x=target;else e.y=target;
        if(isPlayer)eat(Math.round(e.x),Math.round(e.y));
      }else{
        if(horiz)e.x=cur+dx*step;else e.y=cur+dy*step;
      }
      dist-=step;
    }
  }
  function eat(x,y){
    if(fruit&&fruit.x===x&&fruit.y===y){score+=fruit.pts;addPop(x,y,'+'+fruit.pts);SND.play('coin');fruit=null;syncHUD()}
    const k=key(x,y);if(!dots.has(k))return;
    dots.delete(k);dotsEaten++;
    if(power.has(k)){
      power.delete(k);score+=50;frightT=Math.max(2500,7000-level*800);mult=1;
      ghosts.forEach(g=>{if(g.mode!=='eyes'){g.mode='fright';g.dir=OPP[g.dir]}});
      SND.play('power');
    }else{
      score+=isStar(x,y)?20:10;chompFlip^=1;SND.play('chomp',chompFlip);
    }
    if(dotsEaten===40||dotsEaten===110){const f=FRUITS[(level-1)%FRUITS.length];fruit={x:9,y:11,t:9000,pts:f[1],emo:f[0]}}
    if(score>best){best=score;ls.set('nr_pac_best',best)}
    syncHUD();
    if(!dots.size){state='levelup';stateT=0;SND.play('win');hearts()}
  }
  function die(){
    state='dying';stateT=0;SND.play('die');
    if(score>best){best=score;ls.set('nr_pac_best',best)}
  }
  function update(dt){
    const sp=speeds();
    advance(player,sp.p,dt,pacDecide,true);
    if(frightT>0){frightT-=dt;if(frightT<=0){frightT=0;ghosts.forEach(g=>{if(g.mode==='fright')g.mode='chase'})}}
    ghosts.forEach(g=>{
      const s=g.mode==='eyes'?5.5:g.mode==='fright'?sp.f:sp.g;
      advance(g,s,dt,ghostDecide,false);
      if(g.mode==='eyes'&&Math.abs(g.x-g.hx)<.15&&Math.abs(g.y-g.hy)<.15){g.mode='chase';g.x=g.hx;g.y=g.hy}
    });
    for(const g of ghosts){
      if(Math.hypot(g.x-player.x,g.y-player.y)<.6){
        if(g.mode==='fright'){
          const val=200*mult;score+=val;mult*=2;g.mode='eyes';addPop(g.x,g.y,'+'+val);SND.play('eatGhost');syncHUD();
        }else if(g.mode!=='eyes'){die();return}
      }
    }
  }
  function tick(dt){
    mouth+=dt*.012;
    if(state==='play')update(dt);
    else if(state==='dying'){
      stateT+=dt;
      if(stateT>1400){
        lives--;syncHUD();
        if(lives<=0){state='over';SND.play('lose')}
        else{placeAll();frightT=0;state='play'}
      }
    }else if(state==='levelup'){
      stateT+=dt;
      if(stateT>1800){level++;buildLevel();state='play';syncHUD()}
    }
    if(fruit){fruit.t-=dt;if(fruit.t<=0)fruit=null}
    pops.forEach(p=>p.t+=dt);pops=pops.filter(p=>p.t<800);
  }
  function star(cx,cy,r){
    ctx.beginPath();
    for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)}
    ctx.closePath();ctx.fill();
  }
  function ghostDraw(g){
    const x=g.x*tile+tile/2,y=g.y*tile+tile/2,r=tile*.4;
    if(g.mode==='eyes'){
      const [dx,dy]=DIRS[g.dir]||[0,0];
      [-1,1].forEach(s=>{
        const ex=x+s*r*.4,ey=y-r*.15;
        ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex,ey,r*.3,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#2563eb';ctx.beginPath();ctx.arc(ex+dx*r*.14,ey+dy*r*.14,r*.15,0,Math.PI*2);ctx.fill();
      });
      return;
    }
    const scared=g.mode==='fright';
    const flash=scared&&frightT<2000&&Math.floor(frightT/200)%2===0;
    const color=scared?(flash?'#f8fafc':'#2563eb'):g.color;
    const bot=y+r*.85;
    ctx.save();ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=tile*.4;
    ctx.beginPath();ctx.arc(x,y-r*.1,r,Math.PI,0);ctx.lineTo(x+r,bot);
    const w=(2*r)/3;
    for(let i=0;i<3;i++)ctx.quadraticCurveTo(x+r-w*(i+.5),bot+(i%2?-r*.32:r*.32),x+r-w*(i+1),bot);
    ctx.closePath();ctx.fill();ctx.restore();
    if(scared){
      ctx.fillStyle='#fde68a';
      [-1,1].forEach(s=>{ctx.beginPath();ctx.arc(x+s*r*.38,y-r*.2,r*.12,0,Math.PI*2);ctx.fill()});
      ctx.strokeStyle='#fde68a';ctx.lineWidth=Math.max(1.5,tile*.06);ctx.beginPath();
      for(let i=0;i<=4;i++){const xx=x-r*.5+i*r*.25,yy=y+r*.35+(i%2?-r*.1:r*.1);if(i)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy)}
      ctx.stroke();
      return;
    }
    const [dx,dy]=DIRS[g.dir]||[0,0];
    ctx.fillStyle='#fff';[-1,1].forEach(s=>{ctx.beginPath();ctx.arc(x+s*r*.38,y-r*.2,r*.26,0,Math.PI*2);ctx.fill()});
    ctx.fillStyle='#1e1b38';[-1,1].forEach(s=>{ctx.beginPath();ctx.arc(x+s*r*.38+dx*r*.1,y-r*.2+dy*r*.1,r*.13,0,Math.PI*2);ctx.fill()});
  }
  function draw(){
    const W=cols*tile,H=rows*tile;
    ctx.clearRect(0,0,W,H);
    const wallC='hsl('+((230+level*30)%360)+',60%,34%)';
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#17123f');bg.addColorStop(1,'#0b0920');
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(!walk(x,y)){ctx.fillStyle=wallC;ctx.fillRect(x*tile,y*tile,tile,tile)}
    ctx.strokeStyle='#8c9bff';ctx.lineWidth=Math.max(2,tile*.1);ctx.lineCap='round';ctx.beginPath();
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(!walk(x,y)){
      const X=x*tile,Y=y*tile;
      if(walk(x,y-1)){ctx.moveTo(X,Y);ctx.lineTo(X+tile,Y)}
      if(walk(x,y+1)){ctx.moveTo(X,Y+tile);ctx.lineTo(X+tile,Y+tile)}
      if(walk(x-1,y)){ctx.moveTo(X,Y);ctx.lineTo(X,Y+tile)}
      if(walk(x+1,y)){ctx.moveTo(X+tile,Y);ctx.lineTo(X+tile,Y+tile)}
    }
    ctx.stroke();
    const pulse=1+.12*Math.sin(mouth*2.2);
    ctx.fillStyle='#fb7185';
    for(const k of dots){
      if(power.has(k))continue;
      const [x,y]=k.split(',').map(Number);
      if(isStar(x,y)){
        ctx.save();ctx.fillStyle='#fde047';ctx.shadowColor='#fde047';ctx.shadowBlur=tile*.4;
        star(x*tile+tile/2,y*tile+tile/2,tile*(.15+.025*Math.sin(mouth*2+x)));ctx.restore();
      }else heart(ctx,x*tile+tile/2,y*tile+tile/2+tile*.04,tile*.16);
    }
    for(const k of power){
      const [x,y]=k.split(',').map(Number);
      if(!dots.has(k))continue;
      ctx.save();ctx.fillStyle='#fb7185';ctx.shadowColor='#fb7185';ctx.shadowBlur=tile*.6;
      heart(ctx,x*tile+tile/2,y*tile+tile/2+tile*.04,tile*.3*pulse);ctx.restore();
    }
    if(fruit){
      const fx=fruit.x*tile+tile/2,fy=fruit.y*tile+tile/2+Math.sin(mouth*3)*tile*.08;
      ctx.save();ctx.font=Math.round(tile*.8)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.shadowColor='#fde047';ctx.shadowBlur=tile*.5;ctx.fillText(fruit.emo,fx,fy);ctx.restore();
    }
    ghosts.forEach(ghostDraw);
    const px=player.x*tile+tile/2,py=player.y*tile+tile/2,r=tile*.42;
    const ang={right:0,left:Math.PI,up:-Math.PI/2,down:Math.PI/2}[player.dir]||0;
    let open=player.moving?(.2+Math.abs(Math.sin(mouth))*.45):.12;
    if(state==='dying'){open=Math.min(Math.PI*.98,stateT/1400*Math.PI)}
    if(state!=='dying'||stateT<1400){
      ctx.save();ctx.fillStyle='#ffd84d';ctx.shadowColor='#ffd84d';ctx.shadowBlur=tile*.35;
      ctx.beginPath();ctx.moveTo(px,py);ctx.arc(px,py,r,ang+open,ang+Math.PI*2-open);ctx.closePath();ctx.fill();ctx.restore();
    }
    ctx.font='700 '+Math.round(tile*.42)+'px system-ui';ctx.textAlign='center';
    pops.forEach(p=>{
      ctx.globalAlpha=Math.max(0,1-p.t/800);ctx.fillStyle='#fde047';
      ctx.fillText(p.txt,p.x*tile+tile/2,p.y*tile+tile/2-p.t/800*tile*.8);
    });
    ctx.globalAlpha=1;
    const msg={ready:'¡Toca Jugar!',paused:'Pausado',over:'¡Fin del juego! 💔',levelup:'¡Nivel '+(level+1)+'!'}[state];
    if(msg){
      ctx.fillStyle='rgba(10,8,30,.55)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#fff';ctx.font='700 '+Math.round(tile*.7)+'px system-ui';ctx.textAlign='center';
      ctx.fillText(msg,W/2,H/2);
      if(state==='over'){ctx.font='600 '+Math.round(tile*.4)+'px system-ui';ctx.fillText('Puntos: '+score,W/2,H/2+tile*.9)}
    }
  }
  function resize(){
    const fs=isFS(),portrait=window.innerHeight>window.innerWidth,rot=fs&&portrait;
    stage.classList.toggle('rot',rot);
    if(rot){stage.style.width=window.innerHeight+'px';stage.style.height=window.innerWidth+'px'}
    else{stage.style.width='';stage.style.height=''}
    stage.classList.toggle('land',fs);
    const VW=rot?window.innerHeight:window.innerWidth,VH=rot?window.innerWidth:window.innerHeight;
    const sw=stage.getBoundingClientRect().width||360;
    let maxW,maxH;
    if(fs){maxW=VW-300;maxH=VH-70}
    else{maxW=Math.min(sw-12,780);maxH=Infinity}
    maxW=Math.max(220,maxW);maxH=Math.max(160,maxH);
    const w=Math.max(220,Math.min(maxW,maxH*cols/rows));
    tile=w/cols;const h=tile*rows;
    dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=Math.round(w)+'px';canvas.style.height=Math.round(h)+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  function fakeOn(){ph=document.createComment('pac-stage');stage.before(ph);document.body.appendChild(stage);stage.classList.add('fake-fs')}
  function fakeOff(){stage.classList.remove('fake-fs');if(ph){ph.replaceWith(stage);ph=null}}
  function syncFS(){const b=$('#pac-fs');if(b)b.textContent=isFS()?'✕ Salir de pantalla completa':'⛶ Pantalla completa'}
  function lockLandscape(on){
    try{
      const o=screen.orientation;if(!o)return;
      if(on&&o.lock)o.lock('landscape').catch(()=>{});
      else if(!on&&o.unlock)o.unlock();
    }catch(e){}
  }
  let pacPushed=false;
  function toggleFS(){
    if(stage.classList.contains('fake-fs')){
      fakeOff();lockLandscape(false);
      if(pacPushed){pacPushed=false;try{history.back()}catch(e){}}
      resize();syncFS();return;
    }
    fakeOn();lockLandscape(true);
    if(!pacPushed){try{history.pushState({pac:1},'');pacPushed=true}catch(e){}}
    setTimeout(()=>{resize();syncFS()},80);
  }
  addEventListener('popstate',()=>{if(pacPushed){pacPushed=false;if(stage.classList.contains('fake-fs')){fakeOff();lockLandscape(false);resize();syncFS()}}});
  function reset(){
    score=0;lives=3;level=1;state='ready';
    buildLevel();syncHUD();draw();
  }
  function startGame(){
    if(state==='ready'||state==='over')reset();
    state='play';stateT=0;syncHUD();
  }
  function togglePause(){
    if(state==='play')state='paused';else if(state==='paused')state='play';
    syncHUD();
  }
  const DIRKEYS={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right'};
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&stage.classList.contains('fake-fs')){fakeOff();resize();syncFS();return}
    if(!pacActive)return;
    const d=DIRKEYS[e.key];
    if(d){e.preventDefault();if(player)player.want=d;if(state==='ready'||state==='over')startGame()}
    else if(e.key===' '||e.key==='p'||e.key==='P'){e.preventDefault();if(state==='ready'||state==='over')startGame();else togglePause()}
  });
  let tx0=null,ty0=null;
  canvas.addEventListener('touchstart',e=>{const t=e.touches[0];tx0=t.clientX;ty0=t.clientY},{passive:true});
  canvas.addEventListener('touchend',e=>{
    if(tx0===null)return;
    const t=e.changedTouches[0],dx=t.clientX-tx0,dy=t.clientY-ty0;tx0=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<24){if(state==='ready'||state==='over')startGame();return}
    if(player)player.want=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
    if(state==='ready'||state==='over')startGame();
  });
  document.querySelectorAll('#pac-stage .pac-controls button').forEach(b=>b.addEventListener('pointerdown',e=>{
    e.preventDefault();if(player)player.want=b.dataset.dir;if(state==='ready'||state==='over')startGame();
  }));
  $('#pac-start').addEventListener('click',startGame);
  $('#pac-pause').addEventListener('click',togglePause);
  $('#pac-fs').addEventListener('click',toggleFS);
  document.addEventListener('fullscreenchange',()=>{resize();syncFS()});
  window.resizePac=resize;
  addEventListener('resize',()=>{if(pacActive)resize()});
  let wasActive=false;
  function loop(t){
    const dt=Math.min(50,t-last||16);last=t;
    if(pacActive){
      if(!wasActive){resize()}
      if(state==='play'&&!pacActive)state='paused';
      tick(dt);draw();
    }
    wasActive=pacActive;
    if(pacActive)requestAnimationFrame(loop);else setTimeout(()=>requestAnimationFrame(loop),250);
  }
  reset();resize();requestAnimationFrame(loop);
})();

/* === 6. TRES EN RAYA (dos jugadores o contra la IA) === */
const TT_WINS=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const TT_MARK={X:'💗',O:'🧡'};
let ttB=Array(9).fill(''),ttTurn='X',ttDone=false,ttVsAI=ls.get('nr_tt_ai')!==false,ttScore={X:0,O:0,E:0},ttLine=null,ttAIBusy=false;
function ttWin(b){for(const w of TT_WINS)if(b[w[0]]&&b[w[0]]===b[w[1]]&&b[w[0]]===b[w[2]])return w;return null}
function ttMM(b,turn,depth){
  const w=ttWin(b);
  if(w)return b[w[0]]==='O'?10-depth:depth-10;
  if(b.every(Boolean))return 0;
  let best=turn==='O'?-Infinity:Infinity;
  for(let i=0;i<9;i++)if(!b[i]){
    b[i]=turn;const s=ttMM(b,turn==='O'?'X':'O',depth+1);b[i]='';
    best=turn==='O'?Math.max(best,s):Math.min(best,s);
  }
  return best;
}
function ttAI(){
  const empties=[];for(let i=0;i<9;i++)if(!ttB[i])empties.push(i);
  if(!empties.length)return -1;
  if(ttDiff==='facil')return empties[Math.floor(Math.random()*empties.length)];
  if(ttDiff==='normal'&&Math.random()<.45)return empties[Math.floor(Math.random()*empties.length)];
  let best=-Infinity,mv=-1;
  for(const i of empties){ttB[i]='O';const s=ttMM(ttB,'X',1);ttB[i]='';if(s>best){best=s;mv=i}}
  return mv;
}
function ttRender(){
  const board=$('#ttt-board');board.textContent='';
  ttB.forEach((v,i)=>{
    const b=el('button','ttt-cell',v?TT_MARK[v]:'');b.type='button';
    if(ttLine&&ttLine.includes(i))b.classList.add('win');
    b.disabled=!!v||ttDone||ttAIBusy||(ttVsAI&&ttTurn==='O');
    b.onclick=()=>ttPlay(i);board.appendChild(b);
  });
  const st=$('#ttt-status');
  if(ttDone){
    st.textContent=ttLine?('¡Ganó '+TT_MARK[ttB[ttLine[0]]]+(ttVsAI?(ttB[ttLine[0]]==='X'?' tú! 🎉':' la IA 🤖'):'! 🎉')):'¡Empate! 🤝';
  }else if(ttVsAI)st.textContent=ttTurn==='X'?'Tu turno 💗':'La IA piensa... 🧡';
  else st.textContent='Turno de '+TT_MARK[ttTurn];
  $('#ttt-score').textContent='💗 '+ttScore.X+'  ·  Empates '+ttScore.E+'  ·  '+ttScore.O+' 🧡';
  $('#tt-mode-ai').classList.toggle('on',ttVsAI);$('#tt-mode-2').classList.toggle('on',!ttVsAI);
}
function ttPlay(i){
  if(ttDone||ttB[i]||ttAIBusy)return;
  ttB[i]=ttTurn;SND.play('place');
  const w=ttWin(ttB);
  if(w){ttDone=true;ttLine=w;ttScore[ttTurn]++;SND.play('win');hearts();if(!ttVsAI)scoreAdd(ttTurn==='X'?'p1':'p2');ttRender();return}
  if(ttB.every(Boolean)){ttDone=true;ttScore.E++;SND.play('tick');ttRender();return}
  ttTurn=ttTurn==='X'?'O':'X';
  if(ttVsAI&&ttTurn==='O'){
    ttAIBusy=true;ttRender();
    setTimeout(()=>{ttAIBusy=false;if(ttDone)return;ttPlay(ttAI())},450);
    return;
  }
  ttRender();
}
function ttReset(){ttB=Array(9).fill('');ttTurn='X';ttDone=false;ttLine=null;ttAIBusy=false;ttRender()}
$('#ttt-reset').addEventListener('click',ttReset);
$('#tt-mode-ai').addEventListener('click',()=>{ttVsAI=true;ls.set('nr_tt_ai',true);ttScore={X:0,O:0,E:0};ttReset()});
$('#tt-mode-2').addEventListener('click',()=>{ttVsAI=false;ls.set('nr_tt_ai',false);ttScore={X:0,O:0,E:0};ttReset()});
ttRender();

/* === 7. REFLEJOS (niveles y señales falsas) === */
const rZone=$('#reaction-zone'),rStart=$('#reaction-start'),rStatus=$('#reaction-status');
let rxTimer=null,rxDecoy=null,rxReady=false,rxArmed=false,rxT0=0,rxBest=ls.get('nr_react_best')||0,rxSession=[],rxRounds=0;
const rxLevel=()=>Math.floor(rxRounds/5)+1;
function rxShow(){
  $('#react-best').textContent=rxBest?rxBest+' ms':'—';
  $('#react-avg').textContent=rxSession.length?Math.round(rxSession.reduce((a,b)=>a+b,0)/rxSession.length)+' ms':'—';
  $('#react-level').textContent=String(rxLevel());
}
function rxSet(cls,icon,msg){rZone.className='reaction-zone'+(cls?' '+cls:'');rZone.textContent=icon;rStatus.textContent=msg}
function rxRate(ms){return ms<200?'¡Rapidísimo!':ms<260?'¡Muy bien!':ms<350?'Buen tiempo':'Sigue practicando'}
rStart.onclick=()=>{
  clearTimeout(rxTimer);clearTimeout(rxDecoy);
  rxArmed=true;rxReady=false;rStart.disabled=true;
  const lv=rxLevel();
  const minD=Math.max(700,2200-(lv-1)*260),rangeD=Math.max(900,2600-(lv-1)*220);
  rxSet('','⏳','Espera la señal verde...');
  if(lv>=2&&Math.random()<Math.min(.6,.2+lv*.07)){
    rxDecoy=setTimeout(()=>{
      if(!rxArmed||rxReady)return;
      rZone.className='reaction-zone decoy';rZone.textContent='🟥';
      rStatus.textContent='¡Ojo! Es una señal falsa, espera el verde';
      rxDecoy=setTimeout(()=>{if(!rxArmed||rxReady)return;rxSet('','⏳','Espera la señal verde...');rxDecoy=null},800);
    },minD*.4);
  }
  rxTimer=setTimeout(()=>{
    if(!rxArmed)return;
    rxReady=true;rxT0=performance.now();
    rxSet('ready','💚','¡AHORA!');SND.play('ready');burstAt(rZone,['✨','💚'],10);
  },minD+Math.random()*rangeD);
};
rZone.onclick=()=>{
  if(!rxArmed)return;
  if(!rxReady){
    clearTimeout(rxTimer);clearTimeout(rxDecoy);rxArmed=false;
    rxSet('early','😅','¡Te adelantaste!');SND.play('early');rStart.disabled=false;return;
  }
  const ms=Math.round(performance.now()-rxT0);
  rxArmed=false;rxReady=false;rxRounds++;rxSession.push(ms);if(rxSession.length>10)rxSession.shift();
  if(!rxBest||ms<rxBest){rxBest=ms;ls.set('nr_react_best',ms)}
  rxSet('','⚡',rxRate(ms)+' · '+ms+' ms');SND.play('hit');buzz();burstAt(rZone,['⚡','💚','✨'],10);
  rxShow();rStart.disabled=false;
};
rxShow();

/* === 8. BUSCAMINAS === */
const MS_LEVELS={facil:{n:8,m:10,label:'Fácil'},normal:{n:9,m:12,label:'Normal'},dificil:{n:12,m:28,label:'Difícil'},experto:{n:14,m:40,label:'Experto'}};
let msLevel=ls.get('nr_ms_level')||'normal',msN=9,msMine=[],msNum=[],msOpen=[],msFlag=[],msOver=false,msWon=false,msFlagMode=false,msT0=0,msTimer=null,msPlaced=false,msBoom=-1;
function msNbrs(i){
  const n=msN,r=Math.floor(i/n),c=i%n,out=[];
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;
    if(rr>=0&&rr<n&&cc>=0&&cc<n)out.push(rr*n+cc);
  }
  return out;
}
function msReset(){
  const L=MS_LEVELS[msLevel],total=msN*msN;
  msN=L.n;msMine=Array(msN*msN).fill(false);msNum=Array(msN*msN).fill(0);msOpen=Array(msN*msN).fill(false);msFlag=Array(msN*msN).fill(false);
  msOver=false;msWon=false;msPlaced=false;msBoom=-1;clearInterval(msTimer);msTimer=null;msT0=0;
  $('#ms-time').textContent='0 s';
  $('#ms-status').textContent='Toca una casilla para empezar. La primera siempre es segura.';
  msRender();
  document.querySelectorAll('.ms-level').forEach(b=>b.classList.toggle('on',b.dataset.l===msLevel));
}
function msPlace(first){
  const L=MS_LEVELS[msLevel],total=msN*msN,safe=new Set([first,...msNbrs(first)]);
  let placed=0,guard=0;
  while(placed<L.m&&guard++<10000){
    const i=Math.floor(Math.random()*total);
    if(msMine[i]||safe.has(i))continue;
    msMine[i]=true;placed++;
  }
  for(let i=0;i<total;i++)msNum[i]=msMine[i]?-1:msNbrs(i).filter(j=>msMine[j]).length;
  msPlaced=true;
}
function msRevealAll(){for(let i=0;i<msN*msN;i++)if(msMine[i])msOpen[i]=true}
function msReveal(i){
  if(msOver||msOpen[i]||msFlag[i])return;
  if(!msPlaced)msPlace(i);
  if(!msT0){msT0=Date.now();msTimer=setInterval(()=>$('#ms-time').textContent=Math.floor((Date.now()-msT0)/1000)+' s',250)}
  if(msMine[i]){
    msBoom=i;msOver=true;msRevealAll();clearInterval(msTimer);
    $('#ms-status').textContent='¡Boom! 💥 Prueba otra vez.';
    SND.play('boom');msRender();return;
  }
  const stack=[i];
  while(stack.length){
    const j=stack.pop();
    if(msOpen[j]||msFlag[j])continue;
    msOpen[j]=true;
    if(msNum[j]===0)msNbrs(j).forEach(k=>{if(!msOpen[k])stack.push(k)});
  }
  SND.play('flip');
  const safeTotal=msN*msN-MS_LEVELS[msLevel].m;
  if(msOpen.filter((v,k)=>v&&!msMine[k]).length===safeTotal){
    msOver=true;msWon=true;clearInterval(msTimer);
    msMine.forEach((m,k)=>{if(m)msFlag[k]=true});
    $('#ms-status').textContent='¡Ganaste en '+$('#ms-time').textContent+'! 🏆';
    SND.play('win');hearts();
  }
  msRender();
}
function msTap(i){
  if(msOver)return;
  if(msFlagMode){if(msOpen[i])return;msFlag[i]=!msFlag[i];SND.play('place');msRender();return}
  msReveal(i);
}
function msRender(){
  const g=$('#ms-grid');g.textContent='';
  g.style.gridTemplateColumns='repeat('+msN+',minmax(0,1fr))';
  for(let i=0;i<msN*msN;i++){
    const b=el('button','ms-cell');b.type='button';
    if(msOpen[i]){
      b.classList.add('open');
      if(msMine[i]){b.classList.add('mine');b.textContent='💣'}
      else if(msNum[i]>0){b.textContent=String(msNum[i]);b.classList.add('n'+msNum[i])}
    }else if(msFlag[i]){b.classList.add('flag');b.textContent='🚩'}
    if(i===msBoom)b.classList.add('boom');
    b.onclick=()=>msTap(i);
    b.oncontextmenu=e=>{e.preventDefault();if(!msOver&&!msOpen[i]){msFlag[i]=!msFlag[i];SND.play('place');msRender()}};
    g.appendChild(b);
  }
  const flags=msFlag.filter(Boolean).length;
  $('#ms-mines').textContent=String(MS_LEVELS[msLevel].m-flags);
  $('#ms-flagbtn').classList.toggle('on',msFlagMode);
  $('#ms-flagbtn').textContent=msFlagMode?'🚩 Marcando':'🚩 Marcar';
}
document.querySelectorAll('.ms-level').forEach(b=>b.onclick=()=>{msLevel=b.dataset.l;ls.set('nr_ms_level',msLevel);msReset()});
$('#ms-flagbtn').onclick=()=>{msFlagMode=!msFlagMode;msRender()};
$('#ms-reset').onclick=msReset;
msReset();

/* === 9. 2048 === */
const G2C=['#f5e6c8','#f7d7a1','#f7b26b','#f58e5c','#f26d4d','#eedb76','#ecc84f','#e7b93a','#e3a92a','#ffd56b','#f9a8d4','#f472b6','#c084fc','#818cf8','#60a5fa'];
let g2Target=ls.get('nr_2048_target')||2048,g2=[],g2Score=0,g2Best=ls.get('nr_2048_best')||0,g2Won=false,g2Over=false,g2Last=null;
function g2Reset(){g2=Array.from({length:4},()=>Array(4).fill(0));g2Score=0;g2Won=false;g2Over=false;g2Last=null;g2Add();g2Add();g2Render()}
function g2Add(){
  const e=[];
  for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(!g2[r][c])e.push([r,c]);
  if(!e.length)return false;
  const [r,c]=e[Math.floor(Math.random()*e.length)];
  g2[r][c]=Math.random()<.9?2:4;g2Last=[r,c];return true;
}
function g2Pos(k,j,dir){return dir==='left'?[k,j]:dir==='right'?[k,3-j]:dir==='up'?[j,k]:[3-j,k]}
function g2Slide(vals){
  const f=vals.filter(Boolean),out=[];let gain=0,top=0;
  for(let i=0;i<f.length;i++){
    if(f[i]&&f[i]===f[i+1]){const v=f[i]*2;out.push(v);gain+=v;top=Math.max(top,v);i++}
    else out.push(f[i]);
  }
  while(out.length<4)out.push(0);
  return {out,gain,top};
}
function g2CanMove(){
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){
    const v=g2[r][c];if(!v)return true;
    if(c<3&&g2[r][c+1]===v)return true;
    if(r<3&&g2[r+1][c]===v)return true;
  }
  return false;
}
function g2Move(dir){
  if(g2Over)return;
  let moved=false,gain=0,top=0;
  for(let k=0;k<4;k++){
    const pos=[0,1,2,3].map(j=>g2Pos(k,j,dir));
    const res=g2Slide(pos.map(([r,c])=>g2[r][c]));
    res.out.forEach((v,j)=>{const [r,c]=pos[j];if(g2[r][c]!==v)moved=true;g2[r][c]=v});
    gain+=res.gain;top=Math.max(top,res.top);
  }
  if(!moved){SND.play('err');return}
  g2Score+=gain;
  if(g2Score>g2Best){g2Best=g2Score;ls.set('nr_2048_best',g2Best)}
  g2Add();
  if(top)SND.play('merge',Math.log2(top));else SND.play('move');
  if(top>=32)burstAt($('#g2-board'),['✨','🌸','💖'],top>=256?14:8);
  if(!g2Won&&g2.flat().includes(g2Target)){g2Won=true;SND.play('win');hearts();toast('¡Llegaste a '+g2Target+'! 🎉')}
  if(!g2CanMove()){g2Over=true;SND.play('lose')}
  g2Render();
}
function g2Render(){
  const b=$('#g2-board');b.textContent='';
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){
    const v=g2[r][c],t=el('div','g2-tile'+(v?'':' empty'));
    if(v){
      t.textContent=String(v);
      t.style.setProperty('--tc',G2C[Math.min(G2C.length-1,Math.log2(v)-1)]);
      t.style.fontSize=v>=1024?'15px':v>=128?'21px':'27px';
      if(g2Last&&g2Last[0]===r&&g2Last[1]===c)t.classList.add('new');
    }
    b.appendChild(t);
  }
  $('#g2-score').textContent=String(g2Score);
  $('#g2-best').textContent=String(g2Best);
  $('#g2-msg').textContent=g2Over?'Fin del juego 💔 Toca Nuevo':g2Won?'¡Llegaste a 2048! Sigue si quieres':'Une los números iguales';
  $('#g2-msg').classList.toggle('over',g2Over);
}
const G2KEYS={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',A:'left',D:'right',W:'up',S:'down'};
addEventListener('keydown',e=>{const d=G2KEYS[e.key];if(d&&isActive('g2048')){e.preventDefault();g2Move(d)}});
let g2t=null;
const g2Board=$('#g2-board');
g2Board.addEventListener('touchstart',e=>{const t=e.touches[0];g2t=[t.clientX,t.clientY]},{passive:true});
g2Board.addEventListener('touchend',e=>{
  if(!g2t)return;
  const t=e.changedTouches[0],dx=t.clientX-g2t[0],dy=t.clientY-g2t[1];g2t=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;
  g2Move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
});
document.querySelectorAll('.g2-pad button').forEach(b=>b.onclick=()=>g2Move(b.dataset.d));
$('#g2-reset').onclick=g2Reset;
g2Reset();

/* === 10. SERPIENTE (niveles y rocas) === */
(()=>{
  const cv=$('#snake-canvas');if(!cv)return;const c=cv.getContext('2d');
  const N=20;let NY=20,cell=20,dpr=1,snake=[],dir={x:1,y:0},queue=[],food=null,obs=[],score=0,eaten=0,level=1,
      best=ls.get('nr_snake_best')||0,st='ready',acc=0,last=0,wasActive=false,t=0,stars=[],prevS=[];
  for(let i=0;i<36;i++)stars.push({x:Math.random()*N,y:Math.random()*64,a:Math.random()*6});
  const rnd=()=>Math.floor(Math.random()*N),rndY=()=>Math.floor(Math.random()*NY);
  const taken=(x,y)=>snake.some(p=>p.x===x&&p.y===y)||obs.some(p=>p.x===x&&p.y===y)||(food&&food.x===x&&food.y===y);
  function spawnFood(){let p,g=0;do{p={x:rnd(),y:rndY()};g++}while(taken(p.x,p.y)&&g<3000);return p}
  function addObstacles(){
    const n=2+level;
    for(let i=0;i<n;i++){
      let p,g=0;
      do{p={x:rnd(),y:rndY()};g++}while((taken(p.x,p.y)||(Math.abs(p.x-10)<=3&&Math.abs(p.y-(NY>>1))<=3))&&g<3000);
      if(g<3000)obs.push(p);
    }
  }
  function hud(){
    $('#snake-score').textContent=String(score);$('#snake-best').textContent=String(best);$('#snake-level').textContent=String(level);
    $('#snake-state').textContent={ready:'Listo',play:'Jugando',paused:'Pausado',over:'Fin'}[st];
    $('#snake-pause').textContent=st==='paused'?'▶ Seguir':'Ⅱ Pausar';
  }
  function reset(){prevS=[];snake=[{x:10,y:NY>>1},{x:9,y:NY>>1},{x:8,y:NY>>1}];dir={x:1,y:0};queue=[];score=0;eaten=0;level=1;obs=[];food=null;food=spawnFood();st='ready';hud()}
  function turn(dx,dy){
    const l=queue.length?queue[queue.length-1]:dir;
    if(l.x+dx===0&&l.y+dy===0)return;
    if(l.x===dx&&l.y===dy)return;
    if(queue.length>=3)return;
    queue.push({x:dx,y:dy});
    // El giro responde rápido: acerca el siguiente paso sin saltarse la validación de la cola.
    if(st==='play')acc=Math.max(acc,interval()-32);
  }
  function interval(){return Math.max(78,158-(level-1)*10-snake.length*.65)}
  function die(){st='over';SND.play('lose');burstAt(cv,['💔','✨'],10);if(score>best){best=score;ls.set('nr_snake_best',best)}hud()}
  function step(){
    prevS=snake.map(p=>({x:p.x,y:p.y}));
    if(queue.length)dir=queue.shift();
    const h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
    if(h.x<0||h.y<0||h.x>=N||h.y>=NY||snake.some((p,i)=>i<snake.length-1&&p.x===h.x&&p.y===h.y)||obs.some(o=>o.x===h.x&&o.y===h.y)){die();return}
    snake.unshift(h);
    if(food&&h.x===food.x&&h.y===food.y){
      score+=10*level;eaten++;SND.play('coin');burstAt(cv,['💗','✨'],8);
      if(eaten%5===0){level++;SND.play('win');toast('¡Nivel '+level+'! Cuidado con las rocas 🪨');addObstacles()}
      food=spawnFood();
      if(score>best){best=score;ls.set('nr_snake_best',best)}
    }else snake.pop();
    hud();
  }
  function start(){if(st==='over')reset();st='play';acc=0;hud()}
  addEventListener('gfs',()=>{if(cv.offsetParent)resize()});
  function resize(){
    const wrap=cv.parentElement,p=cv.closest('.game-panel');
    if(p&&p.classList.contains('gfs')&&wrap.clientWidth>40&&wrap.clientHeight>40){
      const bw=wrap.clientWidth,bh=wrap.clientHeight,ny=Math.max(14,Math.min(64,Math.floor(bh/(bw/N))));
      if(ny!==NY&&(st==='ready'||st==='over')){NY=ny;reset()}
      cell=Math.min(bw/N,bh/NY);
    }else{
      if(NY!==20){NY=20;reset()}
      cell=gSize(cv,1,1,16,520)/N;
    }
    dpr=Math.min(window.devicePixelRatio||1,2);
    const cw=N*cell,ch=NY*cell;
    cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);
    cv.style.width=Math.round(cw)+'px';cv.style.height=Math.round(ch)+'px';
    c.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function draw(){
    const W=N*cell,HH=NY*cell;
    const g=c.createLinearGradient(0,0,W,HH);g.addColorStop(0,'#102b3b');g.addColorStop(.48,'#102039');g.addColorStop(1,'#160f35');
    c.fillStyle=g;c.fillRect(0,0,W,HH);
    const glow=c.createRadialGradient(W*.52,HH*.45,cell,W*.52,HH*.45,HH*.8);glow.addColorStop(0,'rgba(35,190,145,.12)');glow.addColorStop(1,'rgba(8,12,30,0)');c.fillStyle=glow;c.fillRect(0,0,W,HH);
    stars.forEach(p=>{p.a+=.035;const a=.22+.38*Math.abs(Math.sin(p.a));c.fillStyle='rgba(160,255,220,'+a.toFixed(2)+')';c.beginPath();c.arc(p.x*cell,p.y*cell,Math.max(1,cell*.035),0,Math.PI*2);c.fill()});
    c.strokeStyle='rgba(110,231,183,.055)';c.lineWidth=1;
    for(let i=0;i<=N;i++){c.beginPath();c.moveTo(i*cell,0);c.lineTo(i*cell,HH);c.stroke()}
    for(let i=0;i<=NY;i++){c.beginPath();c.moveTo(0,i*cell);c.lineTo(W,i*cell);c.stroke()}
    obs.forEach(o=>{
      const x=o.x*cell,y=o.y*cell;
      const rg=c.createLinearGradient(x,y,x+cell,y+cell);rg.addColorStop(0,'#94a3b8');rg.addColorStop(1,'#475569');
      c.fillStyle=rg;rrPath(c,x+1,y+1,cell-2,cell-2,cell*.4);c.fill();
      c.fillStyle='rgba(255,255,255,.25)';c.fillRect(x+4,y+3,cell*.35,2);
    });
    if(food){
      const pulse=1+.12*Math.sin(t*6);
      const fx=food.x*cell+cell/2,fy=food.y*cell+cell/2;
      c.save();c.translate(fx,fy);c.scale(pulse,pulse);
      c.shadowColor='#fb4b55';c.shadowBlur=cell*.65;
      const ag=c.createRadialGradient(-cell*.12,-cell*.16,1,0,0,cell*.43);
      ag.addColorStop(0,'#ffb1a4');ag.addColorStop(.42,'#ff4d59');ag.addColorStop(1,'#b91c35');
      c.fillStyle=ag;c.beginPath();c.moveTo(0,-cell*.12);c.bezierCurveTo(-cell*.48,-cell*.5,-cell*.58,cell*.2,-cell*.18,cell*.38);c.quadraticCurveTo(0,cell*.48,cell*.18,cell*.38);c.bezierCurveTo(cell*.58,cell*.2,cell*.48,-cell*.5,0,-cell*.12);c.fill();
      c.shadowBlur=0;c.strokeStyle='#7c4a24';c.lineWidth=Math.max(1.5,cell*.07);c.beginPath();c.moveTo(0,-cell*.25);c.lineTo(cell*.04,-cell*.48);c.stroke();
      c.fillStyle='#65d58a';c.beginPath();c.ellipse(cell*.17,-cell*.39,cell*.18,cell*.085,-.55,0,Math.PI*2);c.fill();
      c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-cell*.2,-cell*.12,cell*.055,cell*.12,-.4,0,Math.PI*2);c.fill();c.restore();
    }
    const fr=st==='play'&&prevS.length?Math.min(1,acc/interval()):1;
    const at=(p,i)=>{const q=prevS[Math.min(i,prevS.length-1)]||p;return{x:q.x+(p.x-q.x)*fr,y:q.y+(p.y-q.y)*fr}};
    snake.forEach((s0,i)=>{
      const p=at(s0,i),x=p.x*cell,y=p.y*cell,k=i/Math.max(1,snake.length-1);
      const shade= Math.max(34,58-k*18);
      const body=c.createLinearGradient(x,y,x+cell,y+cell);body.addColorStop(0,i===0?'#b8ff9c':'hsl(145,68%,'+(shade+12)+'%)');body.addColorStop(1,i===0?'#39c978':'hsl(158,72%,'+shade+'%)');
      c.save();c.shadowColor=i===0?'#74f0a0':'rgba(35,220,135,.5)';c.shadowBlur=cell*.24;
      c.fillStyle=body;rrPath(c,x+1.2,y+1.2,cell-2.4,cell-2.4,cell*.38);c.fill();c.restore();
      c.strokeStyle='rgba(5,55,40,.28)';c.lineWidth=1;c.stroke();
      if(i>0){c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.arc(x+cell*.34,y+cell*.3,cell*.07,0,Math.PI*2);c.fill()}
    });
    const h=at(snake[0],0);
    const cx=h.x*cell+cell/2,cy=h.y*cell+cell/2,px=-dir.y,py=dir.x;
    // Ojos orientados hacia delante y una pequeña lengua para que se lea como serpiente.
    c.fillStyle='#f8fafc';[-1,1].forEach(sg=>{c.beginPath();c.arc(cx+dir.x*cell*.19+px*sg*cell*.19,cy+dir.y*cell*.19+py*sg*cell*.19,cell*.105,0,Math.PI*2);c.fill()});
    c.fillStyle='#10251c';[-1,1].forEach(sg=>{c.beginPath();c.arc(cx+dir.x*cell*.23+px*sg*cell*.19,cy+dir.y*cell*.23+py*sg*cell*.19,cell*.052,0,Math.PI*2);c.fill()});
    c.strokeStyle='#fb7185';c.lineWidth=Math.max(1.4,cell*.07);c.beginPath();c.moveTo(cx+dir.x*cell*.42,cy+dir.y*cell*.42);c.lineTo(cx+dir.x*cell*.62+px*cell*.07,cy+dir.y*cell*.62+py*cell*.07);c.moveTo(cx+dir.x*cell*.62,cy+dir.y*cell*.62);c.lineTo(cx+dir.x*cell*.7-px*cell*.06,cy+dir.y*cell*.7-py*cell*.06);c.stroke();
    if(st!=='play'){
      c.fillStyle='rgba(10,8,30,.5)';c.fillRect(0,0,W,HH);
      c.fillStyle='#fff';c.font='700 '+Math.round(cell*1.1)+'px system-ui';c.textAlign='center';
      c.fillText({ready:'¡Toca Jugar!',paused:'Pausado',over:'¡Fin! 💔'}[st],W/2,HH/2);
    }
  }
  const KEYS={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],W:[0,-1],S:[0,1],A:[-1,0],D:[1,0]};
  addEventListener('keydown',e=>{
    const k=KEYS[e.key];if(!k||!isActive('snake'))return;
    e.preventDefault();turn(k[0],k[1]);if(st==='ready'||st==='over')start();
  });
  let t0=null;
  cv.addEventListener('touchstart',e=>{const t=e.touches[0];t0=[t.clientX,t.clientY]},{passive:true});
  cv.addEventListener('touchend',e=>{
    if(!t0)return;const t=e.changedTouches[0],dx=t.clientX-t0[0],dy=t.clientY-t0[1];t0=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<20){if(st==='ready'||st==='over')start();return}
    if(Math.abs(dx)>Math.abs(dy))turn(dx>0?1:-1,0);else turn(0,dy>0?1:-1);
    if(st==='ready'||st==='over')start();
  });
  const DPAD={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  document.querySelectorAll('.snake-pad button').forEach(b=>b.addEventListener('pointerdown',e=>{
    e.preventDefault();const m=DPAD[b.dataset.d];turn(m[0],m[1]);if(st==='ready'||st==='over')start();
  }));
  $('#snake-start').onclick=()=>{if(st!=='play')start()};
  $('#snake-pause').onclick=()=>{if(st==='play')st='paused';else if(st==='paused')st='play';hud()};
  window.resizeSnake=resize;
  function loop(now){
    const dt=Math.min(50,now-last||16);last=now;t+=dt/1000;
    const active=isActive('snake');
    if(active&&!wasActive)resize();
    if(!active&&st==='play'){st='paused';hud()}
    if(st==='play'){acc+=dt;if(acc>=interval()){acc=0;step()}}
    if(active)draw();
    wasActive=active;
    if(active)requestAnimationFrame(loop);else setTimeout(()=>requestAnimationFrame(loop),250);
  }
  reset();resize();requestAnimationFrame(loop);
})();

/* === 11. ROMPELADRILLOS === */
(()=>{
  const cv=$('#brk-canvas');if(!cv)return;const c=cv.getContext('2d');
  const W=360,H0=560,COLS=12,PAD=6,GAP=3,BH=15,TOP=62;
  const LV=[
    ['111111111111','111111111111','122222222221','122222222221','111111111111','01P1111111P0','001111111100','000111111000'],
    ['011100001110','111110011111','122211112221','122222222221','12222P222221','011222222110','001122221100','000112211000','000011110000','000001100000'],
    ['X1111111111X','122222222221','1X11B11B11X1','133333333331','1X11111111X1','122P2222P221','111111111111','0X00000000X0'],
    ['000001100000','000011110000','000122221000','001222222100','01223PP32210','122233333221','X1111111111X','X0000000000X'],
    ['B1B1B1B1B1B1','212121212121','1B1B1B1B1B1B','222222222222','X0X0X0X0X0X0','1P1111111P11','333333333333'],
    ['3333XXXX3333','3PP22222P223','X1B11111B11X','222222222222','X11B1221B11X','133333333331','1111PPPP1111']
  ];
  const ROWC=['#fb7185','#fb923c','#fde047','#4ade80','#38bdf8','#a78bfa','#f472b6','#2dd4bf'];
  const KD={W:['#fde047','A'],M:['#60a5fa','M'],S:['#4ade80','S'],L:['#fb7185','♥']};
  let H=H0,bricks=[],balls=[],caps=[],pts=[],trail=[],pad={x:0,w:68,h:9,y:H-30},lives=3,score=0,level=0,combo=0,wide=0,slow=0,
      best=ls.get('nr_brk_best')||0,st='ready',last=0,wasActive=false,keys={l:false,r:false},sc=1,dpr=1,t=0,shake=0;
  const stars=Array.from({length:50},()=>({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*.7}));
  const bw=(W-PAD*2-(COLS-1)*GAP)/COLS;
  function loadLevel(n){
    const p=LV[n%LV.length],extra=Math.floor(n/LV.length);bricks=[];
    p.forEach((row,r)=>[...row].forEach((ch,k)=>{
      if(ch==='0')return;
      let hp=ch==='X'?99:(ch>='1'&&ch<='3'?+ch:1);if(extra&&hp<3&&(r+k)%3===0)hp++;
      bricks.push({x:PAD+k*(bw+GAP),y:TOP+r*(BH+GAP),w:bw,h:BH,hp,max:hp,t:(ch==='X'||ch==='B'||ch==='P')?ch:'n',row:r});
    }));
    pad={x:W/2-34,w:68,h:9,y:H-30};wide=0;slow=0;caps=[];combo=0;trail=[];
    balls=[{x:W/2,y:pad.y-6,vx:0,vy:0,r:5,att:true}];
  }
  const speed=()=>Math.min(430,205+level*18);
  function reset(){lives=3;score=0;level=0;st='ready';loadLevel(0);hud()}
  function hud(){
    $('#brk-score').textContent=String(score);$('#brk-lives').textContent='💗'.repeat(Math.max(0,lives));
    $('#brk-level').textContent=String(level+1);$('#brk-best').textContent=String(best);
    $('#brk-state').textContent={ready:'Toca para lanzar',play:'Jugando',paused:'Pausado',over:'Fin'}[st];
    $('#brk-pause').textContent=st==='paused'?'▶ Seguir':'Ⅱ Pausar';
  }
  function launch(){const b=balls.find(x=>x.att);if(!b)return;const s=speed(),a=Math.random()*.6-.3;b.vx=Math.sin(a)*s;b.vy=-Math.cos(a)*s;b.att=false;SND.play('swoosh')}
  function start(){if(st==='over')reset();st='play';hud();launch()}
  function burst(x,y,col,n){for(let i=0;i<n;i++)pts.push({x,y,vx:(Math.random()-.5)*170,vy:(Math.random()-.5)*170,t:0,life:.4+Math.random()*.4,col})}
  function kill(i){
    const b=bricks[i];bricks.splice(i,1);combo++;
    score+=b.max*10+Math.min(combo,10)*2;if(score>best){best=score;ls.set('nr_brk_best',best)}
    const cx=b.x+b.w/2,cy=b.y+b.h/2;burst(cx,cy,ROWC[b.row%ROWC.length],8);SND.play('brick',combo);
    if(b.t==='P'||Math.random()<.07)caps.push({x:cx,y:b.y,k:'WMSL'[Math.floor(Math.random()*4)]});
    if(b.t==='B'){
      shake=.3;SND.play('boom');burst(cx,cy,'#fb923c',26);
      bricks.filter(o=>o.t!=='X'&&Math.hypot(o.x-b.x,o.y-b.y)<48).forEach(o=>{const j=bricks.indexOf(o);if(j>=0)kill(j)});
    }
    hud();
  }
  function apply(k){
    SND.play('power');
    if(k==='W')wide=12;else if(k==='S')slow=10;else if(k==='L')lives=Math.min(5,lives+1);
    else if(k==='M'){const b=balls.find(x=>!x.att);if(b)[-.5,.5].forEach(a=>{const co=Math.cos(a),si=Math.sin(a);balls.push({x:b.x,y:b.y,vx:b.vx*co-b.vy*si,vy:b.vx*si+b.vy*co,r:5,att:false})})}
    hud();
  }
  function update(dt){
    t+=dt;wide=Math.max(0,wide-dt);slow=Math.max(0,slow-dt);shake=Math.max(0,shake-dt);
    const cx=pad.x+pad.w/2;pad.w=wide>0?108:68;pad.x=cx-pad.w/2;
    if(keys.l)pad.x-=440*dt;if(keys.r)pad.x+=440*dt;
    pad.x=Math.max(0,Math.min(W-pad.w,pad.x));
    const fz=slow>0?.65:1;
    for(const b of balls){
      if(b.att){b.x=pad.x+pad.w/2;b.y=pad.y-b.r-1;continue}
      trail.push({x:b.x,y:b.y,t:0});
      const steps=Math.ceil(Math.hypot(b.vx,b.vy)*fz*dt/3)||1,sdt=dt/steps*fz;
      for(let q=0;q<steps;q++){
        b.x+=b.vx*sdt;b.y+=b.vy*sdt;
        if(b.x-b.r<0){b.x=b.r;b.vx=Math.abs(b.vx);SND.play('wall')}
        if(b.x+b.r>W){b.x=W-b.r;b.vx=-Math.abs(b.vx);SND.play('wall')}
        if(b.y-b.r<0){b.y=b.r;b.vy=Math.abs(b.vy);SND.play('wall')}
        if(b.vy>0&&b.y+b.r>=pad.y&&b.y-b.r<=pad.y+pad.h&&b.x>=pad.x-b.r&&b.x<=pad.x+pad.w+b.r){
          const u=Math.max(-1,Math.min(1,(b.x-(pad.x+pad.w/2))/(pad.w/2))),sp=speed();
          b.vx=u*sp*.9;b.vy=-Math.sqrt(Math.max(1,sp*sp-b.vx*b.vx));b.y=pad.y-b.r;combo=0;SND.play('hit');
        }
        for(let i=0;i<bricks.length;i++){
          const k=bricks[i];
          if(b.x+b.r<k.x||b.x-b.r>k.x+k.w||b.y+b.r<k.y||b.y-b.r>k.y+k.h)continue;
          const ox=Math.min(b.x+b.r-k.x,k.x+k.w-(b.x-b.r)),oy=Math.min(b.y+b.r-k.y,k.y+k.h-(b.y-b.r));
          if(ox<oy)b.vx=-b.vx;else b.vy=-b.vy;
          if(k.t==='X'){SND.play('wall');burst(b.x,b.y,'#cbd5e1',3)}
          else{k.hp--;if(k.hp<=0)kill(i);else{score+=5;SND.play('hit');hud()}}
          break;
        }
      }
    }
    balls=balls.filter(b=>b.y-b.r<=H);
    if(!balls.length){
      lives--;SND.play('lose');buzz();combo=0;wide=0;slow=0;caps=[];
      if(lives<=0){st='over';hud();return}
      balls=[{x:pad.x+pad.w/2,y:pad.y-6,vx:0,vy:0,r:5,att:true}];st='ready';hud();
    }
    caps.forEach(p=>{p.y+=140*dt;if(p.y>pad.y-6&&p.y<pad.y+pad.h+12&&p.x>pad.x-8&&p.x<pad.x+pad.w+8){p.dead=true;apply(p.k)}});
    caps=caps.filter(p=>!p.dead&&p.y<H+20);
    pts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt});pts=pts.filter(p=>p.t<p.life);
    trail.forEach(p=>p.t+=dt);trail=trail.filter(p=>p.t<.25);
    if(!bricks.some(k=>k.t!=='X')){level++;SND.play('levelup');hearts();loadLevel(level);st='ready';hud()}
  }
  function drawBrick(b){
    c.save();
    if(b.t==='X'){
      const g=c.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,'#e2e8f0');g.addColorStop(1,'#64748b');
      c.fillStyle=g;rrPath(c,b.x,b.y,b.w,b.h,3);c.fill();c.fillStyle='#334155';c.fillRect(b.x+3,b.y+b.h/2-1,2,2);c.fillRect(b.x+b.w-5,b.y+b.h/2-1,2,2);
    }else{
      const col=b.t==='B'?'#475569':ROWC[b.row%ROWC.length];c.shadowColor=col;c.shadowBlur=6;
      const g=c.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,'#fff');g.addColorStop(.3,col);g.addColorStop(1,col);
      c.fillStyle=g;rrPath(c,b.x,b.y,b.w,b.h,4);c.fill();c.shadowBlur=0;
      if(b.max>1){c.strokeStyle='rgba(255,255,255,'+(.2+.2*b.hp)+')';c.lineWidth=b.hp;rrPath(c,b.x+1,b.y+1,b.w-2,b.h-2,3);c.stroke()}
      if(b.max>1&&b.hp<b.max){c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1;c.beginPath();c.moveTo(b.x+b.w*.3,b.y);c.lineTo(b.x+b.w*.45,b.y+b.h*.5);c.lineTo(b.x+b.w*.35,b.y+b.h);c.stroke()}
      if(b.t==='B'||b.t==='P'){c.fillStyle='#fff';c.font='700 11px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(b.t==='B'?'💣':'★',b.x+b.w/2,b.y+b.h/2+1)}
    }
    c.restore();
  }
  function draw(){
    c.save();if(shake>0)c.translate((Math.random()-.5)*10*shake,(Math.random()-.5)*10*shake);
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1d1450');g.addColorStop(.6,'#0f0b2e');g.addColorStop(1,'#07051a');
    c.fillStyle=g;c.fillRect(-12,-12,W+24,H+24);
    stars.forEach(s=>{c.fillStyle='rgba(255,255,255,'+((.25+.5*Math.abs(Math.sin(t+s.x)))*s.z).toFixed(2)+')';c.fillRect(s.x,s.y,s.z*2,s.z*2)});
    bricks.forEach(drawBrick);
    caps.forEach(p=>{const d=KD[p.k];c.save();c.fillStyle=d[0];c.shadowColor=d[0];c.shadowBlur=10;rrPath(c,p.x-12,p.y-8,24,16,8);c.fill();c.shadowBlur=0;c.fillStyle='#1e1b38';c.font='800 12px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(d[1],p.x,p.y+1);c.restore()});
    c.save();const pg=c.createLinearGradient(0,pad.y,0,pad.y+pad.h);pg.addColorStop(0,'#ddd6fe');pg.addColorStop(1,'#7c3aed');
    c.fillStyle=pg;c.shadowColor=wide>0?'#fde047':'#a78bfa';c.shadowBlur=16;rrPath(c,pad.x,pad.y,pad.w,pad.h,5);c.fill();c.restore();
    trail.forEach(p=>{c.globalAlpha=Math.max(0,.35-p.t*1.4);c.fillStyle='#c4b5fd';c.beginPath();c.arc(p.x,p.y,4,0,7);c.fill()});c.globalAlpha=1;
    balls.forEach(b=>{c.save();c.fillStyle='#fff';c.shadowColor=slow>0?'#4ade80':'#fff';c.shadowBlur=14;c.beginPath();c.arc(b.x,b.y,b.r,0,Math.PI*2);c.fill();c.restore()});
    pts.forEach(p=>{c.globalAlpha=Math.max(0,1-p.t/p.life);c.fillStyle=p.col;c.fillRect(p.x,p.y,3,3)});c.globalAlpha=1;
    c.fillStyle='rgba(255,255,255,.85)';c.font='700 12px system-ui';c.textAlign='left';c.textBaseline='alphabetic';
    const tags=(wide>0?'↔ '+Math.ceil(wide)+'s  ':'')+(slow>0?'🐢 '+Math.ceil(slow)+'s':'');if(tags)c.fillText(tags,8,H-8);
    if(combo>=3){c.textAlign='right';c.fillStyle='#fde047';c.fillText('Combo x'+combo,W-8,H-8)}
    c.restore();
    if(st!=='play'){
      c.fillStyle='rgba(10,8,30,.5)';c.fillRect(0,0,W,H);
      c.fillStyle='#fff';c.font='700 24px system-ui';c.textAlign='center';
      c.fillText({ready:'¡Toca para lanzar!',paused:'Pausado',over:'¡Fin! 💔'}[st]+(st==='ready'&&!balls.some(b=>b.att)?'':''),W/2,H/2);
      c.font='600 15px system-ui';
      if(st==='ready')c.fillText('Nivel '+(level+1),W/2,H/2+28);
      if(st==='over')c.fillText('Puntos: '+score,W/2,H/2+30);
    }
  }
  addEventListener('gfs',()=>{if(cv.offsetParent)resize()});
  function resize(){
    const f=gFit(cv,W,H0,16,400),oldH=H;H=f.H;
    sc=f.size/W;dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=Math.round(f.size*dpr);cv.height=Math.round(f.cssH*dpr);
    cv.style.width=Math.round(f.size)+'px';cv.style.height=Math.round(f.cssH)+'px';
    if(H!==oldH){pad.y=H-30;balls.forEach(b=>{if(b.att)b.y=pad.y-6});stars.forEach(s2=>{s2.y=Math.random()*H})}
    c.setTransform(dpr*sc,0,0,dpr*sc,0,0);draw();
  }
  const toX=x=>{const r=cv.getBoundingClientRect();return (x-r.left)*W/r.width};
  const mv=e=>{pad.x=Math.max(0,Math.min(W-pad.w,toX(e.clientX)-pad.w/2))};
  cv.addEventListener('pointermove',mv);
  cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}mv(e);
    if(st==='ready'||st==='over')start();else if(st==='paused'){st='play';hud()}else launch()});
  const KL={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r'};
  addEventListener('keydown',e=>{
    if(!isActive('brk'))return;const k=KL[e.key];
    if(k){keys[k]=true;e.preventDefault()}
    if(e.key===' '){e.preventDefault();if(st==='ready'||st==='over')start();else if(st==='play')launch()}
  });
  addEventListener('keyup',e=>{const k=KL[e.key];if(k)keys[k]=false});
  $('#brk-start').onclick=()=>{if(st==='over'||st==='ready')start();else if(st==='play')launch()};
  $('#brk-pause').onclick=()=>{if(st==='play')st='paused';else if(st==='paused')st='play';hud()};
  window.resizeBrk=resize;
  function loop(now){
    const dt=Math.min(.05,(now-last)/1000||.016);last=now;
    const active=isActive('brk');
    if(active&&!wasActive)resize();
    if(!active&&st==='play'){st='paused';hud()}
    if(st==='play')update(dt);
    if(active)draw();
    wasActive=active;
    if(active)requestAnimationFrame(loop);else setTimeout(()=>requestAnimationFrame(loop),250);
  }
  reset();resize();requestAnimationFrame(loop);
})();

/* === 12. CORAZÓN VOLADOR === */
(()=>{
  const cv=$('#fl-canvas');if(!cv)return;const c=cv.getContext('2d');
  const W=320,H0=480,BX=72,R=15,PW=56;
  let H=H0,GAP=140,SPEED=140,flLevel=1;
  let s=1,dpr=1,bird,pipes=[],clouds=[],parts=[],score=0,best=ls.get('nr_fl_best')||0,st='ready',last=0,wasActive=false,t=0;
  function hud(){
    $('#fl-score').textContent=String(score);$('#fl-level').textContent=String(flLevel);$('#fl-best').textContent=String(best);
    $('#fl-state').textContent={ready:'Toca para volar',play:'Jugando',paused:'Pausado',over:'¡Fin! Toca para reintentar'}[st];
    $('#fl-pause').textContent=st==='paused'?'▶ Seguir':'Ⅱ Pausar';
  }
  function burst(x,y,n){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*120,vy:(Math.random()-.8)*140,t:0,life:.6+Math.random()*.4})}
  function reset(){
    bird={y:H*.45,v:0,rot:0};pipes=[];parts=[];score=0;st='ready';flLevel=1;SPEED=140;GAP=140;
    clouds=Array.from({length:7},(_,i)=>({x:i*60+Math.random()*40,y:30+Math.random()*180,k:.6+Math.random()*.8}));
    hud();
  }
  function flap(){
    if(st==='over')reset();
    if(st==='ready'){st='play';hud()}
    if(st==='play'){bird.v=-340;SND.play('move');burst(BX,bird.y,4)}
  }
  function die(){
    st='over';SND.play('lose');buzz();
    if(score>best){best=score;ls.set('nr_fl_best',best)}
    burst(BX,bird.y,14);hud();
  }
  function update(dt){
    bird.v+=1100*dt;bird.y+=bird.v*dt;bird.rot=Math.max(-.5,Math.min(1.3,bird.v/420));
    if(!pipes.length||pipes[pipes.length-1].x<W-170){
      const gy=70+Math.random()*(H-GAP-140);pipes.push({x:W+20,gy,passed:false});
    }
    pipes.forEach(p=>{
      p.x-=SPEED*dt;
      if(!p.passed&&p.x+PW<BX){
        p.passed=true;score++;flLevel=Math.floor(score/10)+1;SPEED=140+(flLevel-1)*12;GAP=Math.max(112,140-(flLevel-1)*5);SND.play('coin');burst(BX,bird.y,6);
        if(score>best){best=score;ls.set('nr_fl_best',best)}
        hud();
      }
    });
    pipes=pipes.filter(p=>p.x>-PW-20);
    clouds.forEach(cl=>{cl.x-=cl.k*22*dt;if(cl.x<-60){cl.x=W+40;cl.y=30+Math.random()*180}});
    parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt});
    parts=parts.filter(p=>p.t<p.life);
    if(bird.y+R>H-40||bird.y-R<0){die();return}
    for(const p of pipes){
      if(BX+R-4>p.x&&BX-R+4<p.x+PW&&(bird.y-R+4<p.gy||bird.y+R-4>p.gy+GAP)){die();return}
    }
  }
  function draw(){
    c.clearRect(0,0,W,H);
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#7dd3fc');g.addColorStop(.6,'#c4b5fd');g.addColorStop(1,'#fbcfe8');
    c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,255,255,.85)';
    clouds.forEach(cl=>{
      c.beginPath();
      c.arc(cl.x,cl.y,18*cl.k,0,Math.PI*2);c.arc(cl.x+22*cl.k,cl.y-8*cl.k,22*cl.k,0,Math.PI*2);c.arc(cl.x+46*cl.k,cl.y,16*cl.k,0,Math.PI*2);
      c.fill();
    });
    pipes.forEach(p=>{
      const top=p.gy,bot=p.gy+GAP;
      const grad=c.createLinearGradient(p.x,0,p.x+PW,0);grad.addColorStop(0,'#f472b6');grad.addColorStop(1,'#db2777');
      c.fillStyle=grad;
      rrPath(c,p.x,-10,PW,top+10,10);c.fill();
      rrPath(c,p.x,bot,PW,H-bot,10);c.fill();
      c.fillStyle='rgba(255,255,255,.35)';c.fillRect(p.x+6,0,6,top);c.fillRect(p.x+6,bot,6,H-bot);
      c.fillStyle='#be185d';c.fillRect(p.x-5,top-22,PW+10,18);c.fillRect(p.x-5,bot+4,PW+10,18);
    });
    c.fillStyle='#86efac';c.fillRect(0,H-40,W,40);
    c.fillStyle='#4ade80';for(let x=-((t*90)%24);x<W;x+=24)c.fillRect(x,H-40,12,6);
    parts.forEach(p=>{c.globalAlpha=Math.max(0,1-p.t/p.life);c.fillStyle='#fb7185';heart(c,p.x,p.y,4)});
    c.globalAlpha=1;
    c.save();c.translate(BX,bird.y);c.rotate(bird.rot);
    c.fillStyle='#fb7185';c.shadowColor='#fb7185';c.shadowBlur=18;heart(c,0,4,R*.9);c.shadowBlur=0;
    c.fillStyle='#fff';c.beginPath();c.arc(-5,-2,4,0,Math.PI*2);c.arc(6,-2,4,0,Math.PI*2);c.fill();
    c.fillStyle='#1e1b38';c.beginPath();c.arc(-4,-1,2,0,Math.PI*2);c.arc(7,-1,2,0,Math.PI*2);c.fill();
    c.restore();
    if(st!=='play'){
      c.fillStyle='rgba(20,10,40,.35)';c.fillRect(0,0,W,H);
      c.fillStyle='#fff';c.font='800 32px system-ui';c.textAlign='center';
      c.fillText({ready:'¡Toca para volar!',paused:'Pausado',over:'¡Fin! 💔'}[st],W/2,H/2);
      if(st==='over'){c.font='700 20px system-ui';c.fillText('Puntos: '+score,W/2,H/2+34)}
    }else{
      c.fillStyle='#fff';c.font='800 44px system-ui';c.textAlign='center';c.fillText(String(score),W/2,70);
    }
  }
  addEventListener('gfs',()=>{if(cv.offsetParent)resize()});
  function resize(){
    const f=gFit(cv,W,H0,20,360);H=f.H;
    s=f.size/W;dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=Math.round(f.size*dpr);cv.height=Math.round(f.cssH*dpr);
    cv.style.width=Math.round(f.size)+'px';cv.style.height=Math.round(f.cssH)+'px';
    c.setTransform(dpr*s,0,0,dpr*s,0,0);draw();
  }
  function loop(now){
    const dt=Math.min(.05,(now-last)/1000||.016);last=now;t+=dt;
    const active=isActive('flappy');
    if(active&&!wasActive)resize();
    if(!active&&st==='play'){st='paused';hud()}
    if(st==='play')update(dt);
    else if(st==='ready'&&bird)bird.y=H*.45+Math.sin(t*3)*8;
    if(active)draw();
    wasActive=active;
    if(active)requestAnimationFrame(loop);else setTimeout(()=>requestAnimationFrame(loop),250);
  }
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(isActive('flappy'))flap()});
  addEventListener('keydown',e=>{if((e.key===' '||e.key==='ArrowUp')&&isActive('flappy')){e.preventDefault();flap()}});
  $('#fl-start').onclick=()=>{if(st!=='play')flap()};
  $('#fl-pause').onclick=()=>{if(st==='play')st='paused';else if(st==='paused')st='play';hud()};
  reset();resize();requestAnimationFrame(loop);
})();

/* === 13. ADIVINA LA PALABRA === */
(()=>{
  const WORDS=['BESOS','BRISA','CALMA','LUNAS','MIRAR','PLAYA','RISAS','VERSO','JUNTO','FELIZ','DULCE','NUBES','SONAR','MARES','CIELO','VIAJE','AMIGA','CANTO','RUMBO','LLAMA','FUEGO','ROSAS','TRIGO','AMADO','ABRIL','BRAZO','MUNDO','CARTA','SUAVE','FRESA','PERRO','GATOS','NIDOS','SELVA','LIBRO','PIANO','MANGO','ROJOS','VERDE','PANDA','PIZZA','PLUMA','ARENA','ROSAL','TARDE','NOCHE','LUCES','SUEÑO','BAILE','CANTA','DANZA','SALTO','PRADO','VALOR','ALMAS','MARCO','PERLA','NIÑOS','BOLSA','TIGRE','ZORRO','OSITO','UNICO'];
  const LEN=5,KEYROWS=['QWERTYUIOP','ASDFGHJKLÑ','ZXCVBNM'],RANK={a:1,p:2,c:3};
  let ROWS=6,wdLevel=ls.get('nr_wd_level')||1;
  let target='',guesses=[],cur='',over=false,keyState={},streak=ls.get('nr_wd_streak')||0,fresh=-1;
  function score(g,t){
    const res=Array(LEN).fill('a'),cnt={};
    for(let i=0;i<LEN;i++){if(g[i]===t[i])res[i]='c';else cnt[t[i]]=(cnt[t[i]]||0)+1}
    for(let i=0;i<LEN;i++){if(res[i]!=='c'&&cnt[g[i]]>0){res[i]='p';cnt[g[i]]--}}
    return res;
  }
  function buildKb(){
    const kb=$('#wd-kb');kb.textContent='';
    KEYROWS.forEach((row,ri)=>{
      const r=el('div');
      if(ri===2){const b=el('button','wd-key wide','⌫');b.type='button';b.onclick=()=>key('BACK');r.appendChild(b)}
      [...row].forEach(ch=>{const b=el('button','wd-key',ch);b.type='button';b.dataset.k=ch;b.onclick=()=>key(ch);r.appendChild(b)});
      if(ri===2){const b=el('button','wd-key wide','ENTER');b.type='button';b.onclick=()=>key('ENTER');r.appendChild(b)}
      kb.appendChild(r);
    });
  }
  function render(){
    const board=$('#wd-board');board.textContent='';
    for(let r=0;r<ROWS;r++){
      const row=el('div','wd-row');
      for(let i=0;i<LEN;i++){
        const t=el('div','wd-tile');
        if(r<guesses.length){
          t.textContent=guesses[r].w[i];t.classList.add(guesses[r].res[i]);
          if(r===fresh){t.classList.add('reveal');t.style.animationDelay=(i*.15)+'s'}
        }else if(r===guesses.length&&!over){
          const ch=cur[i]||'';t.textContent=ch;if(ch)t.classList.add('typed');
        }
        row.appendChild(t);
      }
      board.appendChild(row);
    }
    document.querySelectorAll('#wd-kb .wd-key[data-k]').forEach(b=>{
      b.classList.remove('c','p','a');const s=keyState[b.dataset.k];if(s)b.classList.add(s);
    });
    $('#wd-streak').textContent=String(streak);
  }
  function submit(){
    if(over)return;
    if(cur.length<LEN){
      SND.play('err');
      const row=document.querySelectorAll('.wd-row')[guesses.length];
      if(row){row.classList.remove('shake');void row.offsetWidth;row.classList.add('shake')}
      toast('Faltan letras');return;
    }
    const res=score(cur,target);
    guesses.push({w:cur,res});fresh=guesses.length-1;
    res.forEach((r,i)=>{const k=cur[i];if(!keyState[k]||RANK[r]>RANK[keyState[k]])keyState[k]=r});
    const won=res.every(x=>x==='c');
    cur='';
    if(won){
      over=true;streak++;wdLevel++;ls.set('nr_wd_level',wdLevel);ls.set('nr_wd_streak',streak);SND.play('win');hearts();
      $('#wd-msg').textContent='¡Excelente! Lo lograste 🎉';
    }else if(guesses.length>=ROWS){
      over=true;streak=0;ls.set('nr_wd_streak',0);SND.play('lose');
      $('#wd-msg').textContent='Era '+target+' 💔';
    }else{SND.play('flip');$('#wd-msg').textContent=''}
    render();fresh=-1;
  }
  function key(k){
    if(over)return;
    if(k==='BACK'){cur=cur.slice(0,-1);SND.play('click');return render()}
    if(k==='ENTER')return submit();
    if(cur.length<LEN){cur+=k;SND.play('tick')}
    render();
  }
  function newGame(){
    target=WORDS[Math.floor(Math.random()*WORDS.length)];
    ROWS=wdLevel>=3?5:6;$('#wd-level').textContent=String(wdLevel);
    guesses=[];cur='';over=false;keyState={};fresh=-1;
    $('#wd-msg').textContent='Adivina la palabra de 5 letras 💗'+(wdLevel>=3?' · modo difícil: 5 intentos':'');
    render();
  }
  addEventListener('keydown',e=>{
    if(!isActive('wordle'))return;
    const k=e.key.toUpperCase();
    if(e.key==='Backspace'){e.preventDefault();key('BACK')}
    else if(e.key==='Enter'){e.preventDefault();key('ENTER')}
    else if(/^[A-ZÑ]$/.test(k))key(k);
  });
  buildKb();$('#wd-new').onclick=newGame;newGame();
})();

/* === FONDO ANIMADO Y ZOOM BLOQUEADO === */
(()=>{
  const bg=el('div','bg-hearts');const em=['💗','💖','🌸','✨','💕'];
  for(let i=0;i<16;i++){
    const s=el('span','',em[i%em.length]);
    s.style.left=(Math.random()*100)+'%';s.style.fontSize=(12+Math.random()*16)+'px';
    s.style.animationDuration=(14+Math.random()*16)+'s';s.style.animationDelay=(-Math.random()*20)+'s';
    bg.appendChild(s);
  }
  document.body.prepend(bg);
  try{if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}catch(e){}
  ['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
  document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
})();

/* === 14. INVASORES (cohete, niveles y nave jefe) === */
(()=>{
  const cv=$('#inv-canvas');if(!cv)return;const c=cv.getContext('2d');
  const W=320,H0=480,COLS=8,ROWS=5;
  const ROWC=['#f472b6','#c084fc','#60a5fa','#34d399','#fbbf24'],ROWPTS=[30,20,20,10,10];
  let H=H0,s=1,dpr=1,ship={x:W/2},bul=[],ebul=[],al=[],dir=1,stepT=0,stepInt=.75,shields=[],parts=[],rings=[],stars=[],ufo=null,ufoT=12,
      boss=null,score=0,lives=3,wave=1,best=ls.get('nr_inv_best')||0,st='ready',last=0,t=0,wasActive=false,fireT=0,hold=false,
      mL=false,mR=false,ebT=1,shake=0,flash=0,vx=0,tx=null,src=new Set();
  const setHold=(k,v)=>{v?src.add(k):src.delete(k);hold=src.size>0};
  for(let i=0;i<70;i++)stars.push({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*.9,tw:Math.random()*6});
  function hud(){
    $('#inv-score').textContent=String(score);$('#inv-best').textContent=String(best);
    $('#inv-lives').textContent='💗'.repeat(Math.max(0,lives));$('#inv-wave').textContent=String(wave);
    $('#inv-state').textContent={ready:'Toca para jugar',play:'Jugando',paused:'Pausado',over:'Fin'}[st];
    $('#inv-pause').textContent=st==='paused'?'▶ Seguir':'Ⅱ Pausar';
  }
  function makeWave(){
    al=[];
    for(let r=0;r<ROWS;r++)for(let k=0;k<COLS;k++){
      const tank=wave>=2&&r===0;
      al.push({x:40+k*30,y:80+r*28,r,alive:true,hp:tank?2:1,max:tank?2:1});
    }
    dir=1;stepT=0;stepInt=Math.max(.14,.75-wave*.06);
    boss=(wave%5===0)?{x:W/2,y:58,hp:10+wave*2,max:10+wave*2,dir:1,ft:0}:null;
    if(boss)toast('⚠️ ¡Nave jefe!');
  }
  function makeShields(){
    shields=[];
    for(let i=0;i<4;i++){
      const x0=36+i*70;
      for(let r=0;r<3;r++)for(let k=0;k<5;k++){
        if(r===2&&(k===1||k===2||k===3))continue;
        shields.push({x:x0+k*9,y:H-140+r*9,hp:3});
      }
    }
  }
  function reset(){score=0;lives=3;wave=1;ship.x=W/2;bul=[];ebul=[];parts=[];rings=[];ufo=null;ufoT=12;makeWave();makeShields();st='ready';hud()}
  function start(){if(st==='over')reset();st='play';hud()}
  function explode(x,y,col,n){
    for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*190,vy:(Math.random()-.5)*190,t:0,life:.45+Math.random()*.45,col});
    rings.push({x,y,r:2,t:0,life:.35,col});
  }
  function shoot(){
    if(st!=='play'||bul.length>=8||fireT>0)return;
    fireT=Math.max(.38,.46-wave*.006);
    const y=H-72;
    if(wave>=3)bul.push({x:ship.x-8,y},{x:ship.x,y},{x:ship.x+8,y});else bul.push({x:ship.x,y});
    flash=.1;SND.play('laser');
  }
  function die(){
    st='over';SND.play('lose');buzz();shake=.3;
    if(score>best){best=score;ls.set('nr_inv_best',best)}
    hud();
  }
  function hitShip(){
    lives--;shake=.25;explode(ship.x,H-40,'#fb7185',20);SND.play('lose');ebul=[];
    if(lives<=0)die();
    hud();
  }
  function update(dt){
    const mv=(mL?-1:0)+(mR?1:0);
    if(tx!==null){const d=tx-ship.x;vx=Math.max(-420,Math.min(420,d*14));ship.x+=vx*dt}
    else{vx+=(mv*240-vx)*Math.min(1,dt*12);ship.x+=vx*dt}
    ship.x=Math.max(22,Math.min(W-22,ship.x));
    if(Math.random()<dt*45)parts.push({x:ship.x+(Math.random()-.5)*6,y:H-22,vx:(Math.random()-.5)*20-vx*.05,vy:60+Math.random()*70,t:0,life:.4,col:Math.random()<.5?'#fb923c':'#fde047'});
    fireT-=dt;flash=Math.max(0,flash-dt);shake=Math.max(0,shake-dt);
    if(hold)shoot();
    if(boss){
      boss.ft+=dt;boss.x+=boss.dir*(60+wave*4)*dt;
      if(boss.x<50||boss.x>W-50)boss.dir*=-1;
      if(Math.random()<dt*(.5+wave*.05))ebul.push({x:boss.x,y:boss.y+18,boss:true,vx:(Math.random()-.5)*70});
    }
    bul.forEach(b=>b.y-=460*dt);bul=bul.filter(b=>b.y>-10);
    ebul.forEach(b=>{b.y+=(b.boss?190:170+wave*10)*dt;if(b.vx)b.x+=b.vx*dt});
    ebul=ebul.filter(b=>b.y<H+10&&b.x>-10&&b.x<W+10);
    for(const b of bul){
      let hit=false;
      if(boss&&Math.abs(b.x-boss.x)<34&&Math.abs(b.y-boss.y)<16){
        hit=true;boss.hp--;explode(b.x,b.y,'#fde047',5);SND.play('hit');
        if(boss.hp<=0){score+=500;explode(boss.x,boss.y,'#fde047',40);SND.play('boom');shake=.4;boss=null;toast('¡Nave jefe destruida! +500')}
      }
      if(!hit)for(const a of al){
        if(!a.alive)continue;
        if(Math.abs(b.x-a.x)<12&&Math.abs(b.y-a.y)<10){
          hit=true;a.hp--;
          if(a.hp<=0){a.alive=false;score+=ROWPTS[a.r]*(a.max>1?2:1);explode(a.x,a.y,ROWC[a.r],12);SND.play('boom')}
          else{explode(a.x,a.y,'#ffffff',5);SND.play('hit')}
          break;
        }
      }
      if(!hit&&ufo&&Math.abs(b.x-ufo.x)<18&&Math.abs(b.y-ufo.y)<10){hit=true;score+=100;explode(ufo.x,ufo.y,'#fde047',18);ufo=null;SND.play('coin')}
      if(!hit)for(const sh of shields){if(sh.hp>0&&Math.abs(b.x-sh.x)<6&&Math.abs(b.y-sh.y)<6){sh.hp--;hit=true;break}}
      b.dead=hit;
    }
    bul=bul.filter(b=>!b.dead);
    stepT+=dt;
    if(stepT>=stepInt){
      stepT=0;
      const alive=al.filter(a=>a.alive);
      if(alive.length){
        const step=8*dir;let edge=false;
        for(const a of alive)if(a.x+step<14||a.x+step>W-14)edge=true;
        if(edge){dir=-dir;alive.forEach(a=>a.y+=14)}else alive.forEach(a=>a.x+=step);
        SND.tone(160+(alive.length%4)*40,.05,'square',.035);
        if(alive.some(a=>a.y>H-150)){die();return}
      }
    }
    ebT-=dt;
    if(ebT<=0){
      ebT=Math.max(.4,1.2-wave*.12);
      const cols={};al.forEach(a=>{if(!a.alive)return;const k=Math.round(a.x);if(!cols[k]||a.y>cols[k].y)cols[k]=a});
      const list=Object.values(cols);
      if(list.length){const sh=list[Math.floor(Math.random()*list.length)];ebul.push({x:sh.x,y:sh.y+10})}
    }
    for(const b of ebul){
      if(Math.abs(b.x-ship.x)<16&&Math.abs(b.y-(H-40))<14){b.dead=true;hitShip();if(st!=='play')return;continue}
      for(const sh of shields){if(sh.hp>0&&Math.abs(b.x-sh.x)<6&&Math.abs(b.y-sh.y)<6){sh.hp--;b.dead=true;break}}
    }
    ebul=ebul.filter(b=>!b.dead);
    ufoT-=dt;if(!ufo&&ufoT<=0){ufo={x:-20,y:44,v:90};ufoT=16+Math.random()*12}
    if(ufo){ufo.x+=ufo.v*dt;if(ufo.x>W+30)ufo=null}
    parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt});parts=parts.filter(p=>p.t<p.life);
    rings.forEach(r=>{r.t+=dt;r.r+=180*dt});rings=rings.filter(r=>r.t<r.life);
    if(!al.some(a=>a.alive)&&!boss){wave++;score+=50;SND.play('win');makeWave();bul=[];ebul=[];toast('¡Oleada '+wave+'!')}
    hud();
  }
  function drawAlien(x,y,col,f,tank){
    c.save();c.fillStyle=col;c.shadowColor=col;c.shadowBlur=8;
    rrPath(c,x-11,y-8,22,16,6);c.fill();
    if(tank){c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke()}
    c.fillStyle='#1e1b38';c.fillRect(x-6,y-3,4,4);c.fillRect(x+2,y-3,4,4);
    c.fillStyle=col;[-10,-4,4,10].forEach((lx,i)=>{const len=f?(i%2?6:4):(i%2?4:6);c.fillRect(x+lx-1,y+8,2,len)});
    c.restore();
  }
  function drawBoss(){
    const b=boss;
    c.save();c.shadowColor='#f472b6';c.shadowBlur=20;
    const g=c.createRadialGradient(b.x,b.y-4,4,b.x,b.y,30);g.addColorStop(0,'#fde68a');g.addColorStop(1,'#db2777');
    c.fillStyle=g;c.beginPath();c.ellipse(b.x,b.y,30,12,0,0,Math.PI*2);c.fill();
    c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(b.x,b.y-7,14,9,0,Math.PI,0);c.fill();
    c.fillStyle='#fde047';[-14,0,14].forEach((lx,i)=>{c.beginPath();c.arc(b.x+lx,b.y+10+(i%2)*2,2.5,0,Math.PI*2);c.fill()});
    c.restore();
    c.fillStyle='rgba(0,0,0,.45)';c.fillRect(b.x-30,b.y-24,60,5);
    c.fillStyle='#f472b6';c.fillRect(b.x-30,b.y-24,Math.max(0,60*(b.hp/b.max)),5);
  }
  function drawRocket(x,y){
    const moving=mL||mR||hold;
    const flick=Math.sin(t*40)*3+(moving?7:2);
    c.save();c.translate(x,y);c.rotate(Math.max(-.28,Math.min(.28,vx/850)));
    const fg=c.createLinearGradient(0,8,0,8+26+flick);
    fg.addColorStop(0,'#fffbeb');fg.addColorStop(.35,'#fde047');fg.addColorStop(.7,'#fb923c');fg.addColorStop(1,'rgba(239,68,68,0)');
    c.fillStyle=fg;c.beginPath();c.moveTo(-6,10);c.quadraticCurveTo(0,30+flick,6,10);c.closePath();c.fill();
    c.fillStyle='rgba(253,224,71,.5)';c.beginPath();c.moveTo(-3,10);c.quadraticCurveTo(0,20+flick*.6,3,10);c.closePath();c.fill();
    const bg=c.createLinearGradient(-12,0,12,0);
    bg.addColorStop(0,'#94a3b8');bg.addColorStop(.5,'#f8fafc');bg.addColorStop(1,'#64748b');
    c.fillStyle=bg;c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(11,-12,11,8);c.lineTo(-11,8);c.quadraticCurveTo(-11,-12,0,-26);c.fill();
    c.fillStyle='#fb7185';c.beginPath();c.moveTo(-11,2);c.lineTo(-21,15);c.lineTo(-11,12);c.closePath();c.fill();
    c.beginPath();c.moveTo(11,2);c.lineTo(21,15);c.lineTo(11,12);c.closePath();c.fill();
    c.fillStyle='#fb7185';c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(5,-20,6,-17);c.lineTo(-6,-17);c.quadraticCurveTo(-5,-20,0,-26);c.fill();
    c.fillStyle='#334155';c.fillRect(-6,8,12,4);
    c.save();c.shadowColor='#fb7185';c.shadowBlur=10;c.fillStyle='#fb7185';heart(c,0,-6,5);c.restore();
    c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(-3,-9,1.6,0,Math.PI*2);c.fill();
    if(flash>0){c.fillStyle='rgba(253,224,71,'+(flash*8).toFixed(2)+')';c.beginPath();c.arc(0,-30,8,0,Math.PI*2);c.fill()}
    c.restore();
  }
  function draw(){
    c.save();
    if(shake>0)c.translate((Math.random()-.5)*8*shake,(Math.random()-.5)*8*shake);
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0f0c29');g.addColorStop(.6,'#302b63');g.addColorStop(1,'#1b1640');
    c.fillStyle=g;c.fillRect(-10,-10,W+20,H+20);
    stars.forEach(sr=>{const a=.4+.6*Math.abs(Math.sin(t*1.5+sr.tw));c.fillStyle='rgba(255,255,255,'+(a*sr.z).toFixed(2)+')';c.fillRect(sr.x,(sr.y+t*20*sr.z)%H,sr.z*2,sr.z*2)});
    shields.forEach(sh=>{if(sh.hp<=0)return;c.fillStyle=['','#f87171','#fbbf24','#34d399'][sh.hp];rrPath(c,sh.x-4,sh.y-4,8,8,2);c.fill()});
    const f=Math.floor(t*2)%2;
    al.forEach(a=>{if(a.alive)drawAlien(a.x,a.y,ROWC[a.r],f,a.max>1)});
    if(boss)drawBoss();
    if(ufo){c.save();c.fillStyle='#fde047';c.shadowColor='#fde047';c.shadowBlur=12;c.beginPath();c.ellipse(ufo.x,ufo.y,14,6,0,0,Math.PI*2);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(ufo.x,ufo.y-3,6,4,0,0,Math.PI*2);c.fill();c.restore()}
    c.fillStyle='#fde047';c.shadowColor='#fde047';c.shadowBlur=6;bul.forEach(b=>c.fillRect(b.x-1.5,b.y-8,3,12));c.shadowBlur=0;
    ebul.forEach(b=>{c.fillStyle=b.boss?'#f472b6':'#fb7185';c.shadowColor=c.fillStyle;c.shadowBlur=6;c.beginPath();c.arc(b.x,b.y,b.boss?4:3,0,Math.PI*2);c.fill();c.shadowBlur=0});
    drawRocket(ship.x,H-40);
    rings.forEach(r=>{c.globalAlpha=Math.max(0,1-r.t/r.life);c.strokeStyle=r.col;c.lineWidth=2;c.beginPath();c.arc(r.x,r.y,r.r,0,Math.PI*2);c.stroke()});c.globalAlpha=1;
    parts.forEach(p=>{c.globalAlpha=Math.max(0,1-p.t/p.life);c.fillStyle=p.col;c.fillRect(p.x,p.y,3,3)});c.globalAlpha=1;
    c.restore();
    if(st!=='play'){
      c.fillStyle='rgba(10,8,30,.45)';c.fillRect(0,0,W,H);
      c.fillStyle='#fff';c.font='800 30px system-ui';c.textAlign='center';
      c.fillText({ready:'¡Toca para jugar!',paused:'Pausado',over:'¡Fin! 💔'}[st],W/2,H/2);
      if(st==='over'){c.font='700 18px system-ui';c.fillText('Puntos: '+score,W/2,H/2+34)}
    }
  }
  addEventListener('gfs',()=>{if(cv.offsetParent)resize()});
  function resize(){
    const f=gFit(cv,W,H0,20,360),oldH=H;H=f.H;
    s=f.size/W;dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=Math.round(f.size*dpr);cv.height=Math.round(f.cssH*dpr);
    cv.style.width=Math.round(f.size)+'px';cv.style.height=Math.round(f.cssH)+'px';
    if(H!==oldH){shields.forEach(q=>{q.y+=H-oldH});stars.forEach(q=>{q.y=Math.random()*H})}
    c.setTransform(dpr*s,0,0,dpr*s,0,0);draw();
  }
  const toX=cx=>{const r=cv.getBoundingClientRect();return (cx-r.left)*W/r.width};
  let dr=null;
  cv.addEventListener('pointerdown',e=>{
    e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}
    if(st==='ready'||st==='over'){start();return}
    if(st==='paused'){st='play';hud();return}
    dr={id:e.pointerId,sx:toX(e.clientX),ox:ship.x};
  });
  cv.addEventListener('pointermove',e=>{if(dr&&e.pointerId===dr.id&&st==='play')tx=Math.max(22,Math.min(W-22,dr.ox+toX(e.clientX)-dr.sx))});
  const endDrag=e=>{if(dr&&e.pointerId===dr.id){dr=null;tx=null}};
  cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
  document.querySelectorAll('#gp-inv .inv-pad button').forEach(b=>{
    const d=b.dataset.d;
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}
      if(st==='ready'||st==='over')start();
      if(d==='l')mL=true;else if(d==='r')mR=true;else{setHold('btn',true);shoot()}
    });
    const off=()=>{if(d==='l')mL=false;else if(d==='r')mR=false;else setHold('btn',false)};
    ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,off));
  });
  addEventListener('keydown',e=>{
    if(!isActive('inv'))return;const k=e.key.toLowerCase();
    if(k==='arrowleft'||k==='a'){mL=true;e.preventDefault()}
    else if(k==='arrowright'||k==='d'){mR=true;e.preventDefault()}
    else if(k===' '||k==='arrowup'||k==='w'){e.preventDefault();if(st==='ready'||st==='over')start();setHold('key',true);shoot()}
    else if(k==='p')$('#inv-pause').click();
  });
  addEventListener('keyup',e=>{const k=e.key.toLowerCase();
    if(k==='arrowleft'||k==='a')mL=false;if(k==='arrowright'||k==='d')mR=false;
    if(k===' '||k==='arrowup'||k==='w')setHold('key',false)});
  $('#inv-start').onclick=()=>{if(st!=='play')start()};
  $('#inv-pause').onclick=()=>{if(st==='play')st='paused';else if(st==='paused')st='play';hud()};
  function loop(now){
    const dt=Math.min(.05,(now-last)/1000||.016);last=now;t+=dt;
    const active=isActive('inv');
    if(active&&!wasActive)resize();
    if(!active&&st==='play'){st='paused';hud()}
    if(st==='play')update(dt);
    if(active)draw();
    wasActive=active;
    if(active)requestAnimationFrame(loop);else setTimeout(()=>requestAnimationFrame(loop),250);
  }
  reset();resize();requestAnimationFrame(loop);
})();

/* === 15. PONG DEL CORAZÓN === */
(()=>{
  const cv=$('#pong-canvas');if(!cv)return;const c=cv.getContext('2d');
  const W=320,H0=480,PW=74,PH=10,BR=7;
  let H=H0,me,ai,ball,ps=0,as=0,st='ready',parts=[],trail=[],shake=0,last=0,t=0,wasActive=false,mL=false,mR=false,
      best=ls.get('nr_pong_best')||0,s=1,dpr=1,aiErr=10;
  function serve(towardPlayer){
    ball={x:W/2,y:H/2,vx:(Math.random()*2-1)*120,vy:(towardPlayer?1:-1)*220};
    trail=[];aiErr=8+Math.random()*16;
  }
  function hud(){
    $('#pong-me').textContent=String(ps);$('#pong-ai').textContent=String(as);$('#pong-best').textContent=String(best);
    $('#pong-state').textContent={ready:'Toca para sacar',play:'Jugando',paused:'Pausado',over:ps>as?'¡Ganaste! 🏆':'La IA ganó 🤖'}[st];
    $('#pong-pause').textContent=st==='paused'?'▶ Seguir':'Ⅱ Pausar';
  }
  function reset(){ps=0;as=0;me={x:W/2-PW/2,y:H-30};ai={x:W/2-PW/2,y:24};serve(true);st='ready';hud()}
  function start(){if(st==='over')reset();st='play';hud()}
  function burst(x,y,col,n){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*170,vy:(Math.random()-.5)*170,t:0,life:.5+Math.random()*.4,col})}
  function point(who){
    if(who==='me'){ps++;SND.play('coin')}else{as++;SND.play('lose');shake=.3}
    burst(ball.x,ball.y,who==='me'?'#34d399':'#fb7185',18);
    if(ps>=7||as>=7){
      st='over';if(ps>as&&ps>best){best=ps;ls.set('nr_pong_best',best)}
      hud();return;
    }
    serve(who==='ai');hud();
  }
  function update(dt){
    me.x+=((mL?-1:0)+(mR?1:0))*300*dt;me.x=Math.max(0,Math.min(W-PW,me.x));
    const target=ball.x-PW/2+Math.sin(t*2)*aiErr;
    const aiSpeed=150+as*16+ps*2;
    ai.x+=Math.max(-aiSpeed*dt,Math.min(aiSpeed*dt,target-ai.x));
    ai.x=Math.max(0,Math.min(W-PW,ai.x));
    ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
    trail.push({x:ball.x,y:ball.y,t:0});trail.forEach(p=>p.t+=dt);trail=trail.filter(p=>p.t<.25);
    if(ball.x<BR){ball.x=BR;ball.vx=Math.abs(ball.vx);SND.play('wall')}
    if(ball.x>W-BR){ball.x=W-BR;ball.vx=-Math.abs(ball.vx);SND.play('wall')}
    if(ball.vy>0&&ball.y+BR>=me.y&&ball.y+BR<=me.y+PH+10&&ball.x>me.x-BR&&ball.x<me.x+PW+BR){
      const off=(ball.x-(me.x+PW/2))/(PW/2),sp=Math.min(520,Math.hypot(ball.vx,ball.vy)*1.05);
      ball.vx=off*sp*.75;ball.vy=-Math.sqrt(Math.max(1,sp*sp-ball.vx*ball.vx));
      ball.y=me.y-BR;SND.play('hit');burst(ball.x,ball.y,'#a78bfa',6);
    }
    if(ball.vy<0&&ball.y-BR<=ai.y+PH&&ball.y-BR>=ai.y-10&&ball.x>ai.x-BR&&ball.x<ai.x+PW+BR){
      const off=(ball.x-(ai.x+PW/2))/(PW/2),sp=Math.min(520,Math.hypot(ball.vx,ball.vy)*1.05);
      ball.vx=off*sp*.75;ball.vy=Math.sqrt(Math.max(1,sp*sp-ball.vx*ball.vx));
      ball.y=ai.y+PH+BR;SND.play('hit');burst(ball.x,ball.y,'#fb7185',6);
    }
    parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt});parts=parts.filter(p=>p.t<p.life);
    shake=Math.max(0,shake-dt);
    if(ball.y>H+20){point('ai');return}
    if(ball.y<-20){point('me');return}
  }
  function draw(){
    c.save();
    if(shake>0)c.translate((Math.random()-.5)*8*shake,(Math.random()-.5)*8*shake);
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1e1b4b');g.addColorStop(1,'#0b0920');
    c.fillStyle=g;c.fillRect(-10,-10,W+20,H+20);
    c.strokeStyle='rgba(167,139,250,.18)';c.lineWidth=2;c.strokeRect(6,6,W-12,H-12);
    c.setLineDash([10,10]);c.strokeStyle='rgba(255,255,255,.25)';c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();c.setLineDash([]);
    c.font='800 90px system-ui';c.textAlign='center';c.fillStyle='rgba(255,255,255,.06)';
    c.fillText(String(as),W/2,H/2-30);c.fillText(String(ps),W/2,H/2+100);
    c.save();c.fillStyle='#fb7185';c.shadowColor='#fb7185';c.shadowBlur=14;rrPath(c,ai.x,ai.y,PW,PH,5);c.fill();c.restore();
    c.save();c.fillStyle='#a78bfa';c.shadowColor='#a78bfa';c.shadowBlur=14;rrPath(c,me.x,me.y,PW,PH,5);c.fill();c.restore();
    trail.forEach(p=>{c.globalAlpha=Math.max(0,1-p.t/.25)*.5;c.fillStyle='#fde047';c.beginPath();c.arc(p.x,p.y,BR*.8,0,Math.PI*2);c.fill()});c.globalAlpha=1;
    c.save();c.fillStyle='#fff';c.shadowColor='#fff';c.shadowBlur=14;c.beginPath();c.arc(ball.x,ball.y,BR,0,Math.PI*2);c.fill();c.restore();
    parts.forEach(p=>{c.globalAlpha=Math.max(0,1-p.t/p.life);c.fillStyle=p.col;c.fillRect(p.x,p.y,3,3)});c.globalAlpha=1;
    c.restore();
    if(st!=='play'){
      c.fillStyle='rgba(10,8,30,.5)';c.fillRect(0,0,W,H);
      c.fillStyle='#fff';c.font='800 28px system-ui';c.textAlign='center';
      c.fillText({ready:'¡Toca para sacar!',paused:'Pausado',over:ps>as?'¡Ganaste! 🏆':'La IA ganó 🤖'}[st],W/2,H/2);
      c.font='600 16px system-ui';c.fillText('Tú '+ps+' · IA '+as,W/2,H/2+30);
    }
  }
  addEventListener('gfs',()=>{if(cv.offsetParent)resize()});
  function resize(){
    const f=gFit(cv,W,H0,20,360);H=f.H;
    s=f.size/W;dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=Math.round(f.size*dpr);cv.height=Math.round(f.cssH*dpr);
    cv.style.width=Math.round(f.size)+'px';cv.style.height=Math.round(f.cssH)+'px';
    if(me)me.y=H-30;
    c.setTransform(dpr*s,0,0,dpr*s,0,0);draw();
  }
  const toX=cx=>{const r=cv.getBoundingClientRect();return (cx-r.left)*W/r.width};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(st==='ready'||st==='over')start();me.x=toX(e.clientX)-PW/2;});
  cv.addEventListener('pointermove',e=>{if(e.buttons&&st!=='over')me.x=toX(e.clientX)-PW/2});
  document.querySelectorAll('#gp-pong .pong-pad button').forEach(b=>{
    b.addEventListener('pointerdown',e=>{e.preventDefault();if(st==='ready'||st==='over')start();if(b.dataset.d==='l')mL=true;else mR=true});
  });
  addEventListener('pointerup',()=>{mL=false;mR=false});
  addEventListener('pointercancel',()=>{mL=false;mR=false});
  addEventListener('keydown',e=>{
    if(!isActive('pong'))return;
    if(e.key==='ArrowLeft'){mL=true;e.preventDefault()}
    else if(e.key==='ArrowRight'){mR=true;e.preventDefault()}
  });
  addEventListener('keyup',e=>{if(e.key==='ArrowLeft')mL=false;if(e.key==='ArrowRight')mR=false});
  $('#pong-start').onclick=()=>{if(st!=='play')start()};
  $('#pong-pause').onclick=()=>{if(st==='play')st='paused';else if(st==='paused')st='play';hud()};
  function loop(now){
    const dt=Math.min(.05,(now-last)/1000||.016);last=now;t+=dt;
    const active=isActive('pong');
    if(active&&!wasActive)resize();
    if(!active&&st==='play'){st='paused';hud()}
    if(st==='play')update(dt);
    if(active)draw();
    wasActive=active;
    if(active)requestAnimationFrame(loop);else setTimeout(()=>requestAnimationFrame(loop),250);
  }
  reset();resize();requestAnimationFrame(loop);
})();

/* === CONTROLES DE NIVEL Y DIFICULTAD === */
let ttDiff=ls.get('nr_tt_diff')||'dificil';
function ttMarkDiff(){document.querySelectorAll('.tt-d').forEach(b=>b.classList.toggle('on',b.dataset.d===ttDiff))}
document.querySelectorAll('.tt-d').forEach(b=>b.onclick=()=>{ttDiff=b.dataset.d;ls.set('nr_tt_diff',ttDiff);ttMarkDiff();ttScore={X:0,O:0,E:0};ttReset()});
ttMarkDiff();
function g2MarkT(){document.querySelectorAll('.g2-t').forEach(b=>b.classList.toggle('on',+b.dataset.t===g2Target))}
document.querySelectorAll('.g2-t').forEach(b=>b.onclick=()=>{g2Target=+b.dataset.t;ls.set('nr_2048_target',g2Target);g2MarkT();g2Reset()});
g2MarkT();

/* === LÍNEA DE TIEMPO === */
function renderMoments(){
  const box=$('#moments');if(!box)return;box.textContent='';
  if(!moments.length){box.appendChild(el('p','empty','Todavía no hay recuerdos. Guarden el primero. 📖'));return}
  const list=[...moments].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  const tl=el('div','tl');
  list.forEach(m=>{
    const it=el('div','tl-i');it.dataset.e=m.emoji||'💞';
    if(me&&m.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=()=>{if(confirm('¿Borrar este recuerdo?'))deleteDoc(doc(db,'rooms',room,'moments',m.id)).catch(()=>toast('No se pudo borrar'))};it.appendChild(x)}
    it.appendChild(el('b','',m.title||'Recuerdo'));
    const d=parseYMD(m.date);
    it.appendChild(el('small','',(d?d.toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'}):'')+(d?' · '+countText(dayDiff(d,midnight())):'')+' · '+(m.by||'')));
    if(m.note)it.appendChild(el('p','',m.note));
    tl.appendChild(it);
  });
  box.appendChild(tl);
}
$('#f-mom').onsubmit=async e=>{
  e.preventDefault();if(!requireReady())return;
  const title=$('#mom-title').value.trim(),date=$('#mom-date').value,note=$('#mom-note').value.trim();
  if(!title)return toast('Ponle un título');if(!date)return toast('Elige la fecha');
  try{
    await addDoc(collection(db,'rooms',room,'moments'),{title,date,note,emoji:$('#mom-emo').value,by:me.name,slot:me.slot,at:Date.now()});
    $('#mom-title').value='';$('#mom-note').value='';$('#mom-date').value='';hearts();toast('Recuerdo guardado 📖');
  }catch(err){toast('No se pudo guardar')}
};

/* === VALES === */
function renderCoupons(){
  const box=$('#coupons');if(!box)return;box.textContent='';
  if(!coupons.length){box.appendChild(el('p','empty','Todavía no hay vales. 🎟️'));return}
  coupons.forEach(c=>{
    const r=el('div','it cpn'+(c.used?' d':''));r.appendChild(el('div','',c.emoji||'🎟️')).style.fontSize='26px';
    const sp=el('span');sp.appendChild(el('b','',c.text||'Vale'));sp.appendChild(el('br'));
    sp.appendChild(el('small','','De '+(c.by||'alguien')+(c.used?' · canjeado '+ago(c.usedAt||Date.now()):'')));r.appendChild(sp);
    if(!c.used&&me&&c.slot!==me.slot){
      const b=el('button','btn sm','Canjear');b.type='button';
      b.onclick=()=>{if(!requireReady())return;updateDoc(doc(db,'rooms',room,'coupons',c.id),{used:true,usedAt:Date.now(),usedBy:me.name}).then(()=>{hearts();toast('¡Vale canjeado! 🎉')}).catch(()=>toast('No se pudo canjear'))};
      r.appendChild(b);
    }else if(!c.used&&me&&c.slot===me.slot)r.appendChild(el('small','','Esperando'));
    if(me&&c.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=()=>{if(confirm('¿Borrar este vale?'))deleteDoc(doc(db,'rooms',room,'coupons',c.id)).catch(()=>toast('No se pudo borrar'))};r.appendChild(x)}
    box.appendChild(r);
  });
}
$('#f-cpn').onsubmit=async e=>{
  e.preventDefault();if(!requireReady())return;
  const text=$('#cpn-text').value.trim();if(!text)return toast('Escribe qué regalas');
  try{await addDoc(collection(db,'rooms',room,'coupons'),{text,emoji:$('#cpn-emo').value,used:false,by:me.name,slot:me.slot,at:Date.now()});$('#cpn-text').value='';hearts();toast('Vale regalado 🎟️')}
  catch(err){toast('No se pudo guardar')}
};

/* === FOTOS (por enlace) === */
function safeUrl(u){try{const p=new URL(String(u||''));return ['http:','https:'].includes(p.protocol)?p.href:''}catch(e){return ''}}
function imgSrc(href){
  try{
    const u=new URL(href),h=u.hostname.replace(/^www\./,'');
    if(h==='drive.google.com'||h==='docs.google.com'){
      const m=u.pathname.match(/\/d\/([\w-]+)/),id=m?m[1]:u.searchParams.get('id');
      if(id)return 'https://drive.google.com/thumbnail?id='+id+'&sz=w1000';
    }
    if(h==='dropbox.com'){u.searchParams.delete('dl');u.searchParams.set('raw','1');return u.href}
    if(h==='imgur.com'){const m=u.pathname.match(/^\/([A-Za-z0-9]{5,8})$/);if(m)return 'https://i.imgur.com/'+m[1]+'.jpg'}
  }catch(e){}
  return href;
}
function renderPhotos(){
  const box=$('#photos');if(!box)return;box.textContent='';
  if(!photos.length){box.appendChild(el('p','empty','Todavía no hay fotos. 📸'));return}
  const g=el('div','ph-grid');
  photos.forEach(p=>{
    const href=safeUrl(p.url);if(!href)return;
    const c=el('div','ph'),a=el('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';
    const img=el('img');img.loading='lazy';img.referrerPolicy='no-referrer';img.alt=p.caption||'Foto';img.src=imgSrc(href);
    img.onerror=()=>{a.textContent='🖼️ Abrir foto';a.className='pl'};
    a.appendChild(img);c.appendChild(a);
    const pc=el('div','pc');
    if(me&&p.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=()=>{if(confirm('¿Quitar esta foto?'))deleteDoc(doc(db,'rooms',room,'photos',p.id)).catch(()=>toast('No se pudo borrar'))};pc.appendChild(x)}
    if(p.caption)pc.appendChild(el('div','',p.caption));
    pc.appendChild(el('small','',(p.by||'Alguien')+' · '+fmt(p.at||Date.now())));
    c.appendChild(pc);g.appendChild(c);
  });
  box.appendChild(g);
}
$('#f-photo').onsubmit=async e=>{
  e.preventDefault();if(!requireReady())return;
  const url=safeUrl($('#photo-url').value.trim());if(!url)return toast('Enlace no válido (http o https)');
  try{await addDoc(collection(db,'rooms',room,'photos'),{url,caption:$('#photo-cap').value.trim(),by:me.name,slot:me.slot,at:Date.now()});$('#photo-url').value='';$('#photo-cap').value='';toast('Foto guardada 📸')}
  catch(err){toast('No se pudo guardar')}
};

/* === MAPA DE LUGARES === */
function renderPlaces(){
  const box=$('#places');if(!box)return;box.textContent='';
  document.querySelectorAll('#place-flt .chip').forEach(c=>c.classList.toggle('on',c.dataset.f===placeFilter));
  const list=places.filter(p=>placeFilter==='all'||(placeFilter==='done')===!!p.visited);
  if(!list.length){box.appendChild(el('p','empty','Nada por aquí todavía. 🗺️'));return}
  list.forEach(p=>{
    const r=el('div','it');r.appendChild(el('div','',p.visited?'✅':'⭐')).style.fontSize='24px';
    const sp=el('span');sp.appendChild(el('b','',p.name||'Lugar'));
    if(p.note){sp.appendChild(el('br'));sp.appendChild(el('small','',p.note))}
    r.appendChild(sp);
    const acts=el('div','dact');
    const mp=el('button','','🗺️');mp.type='button';mp.title='Ver mapa';
    mp.onclick=()=>{const f=$('#map-frame');f.src='https://www.google.com/maps?q='+encodeURIComponent(p.name||'')+'&output=embed';f.classList.remove('hide');f.scrollIntoView({behavior:'smooth',block:'center'})};
    acts.appendChild(mp);
    const lk=el('a','','📍');lk.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.name||'');lk.target='_blank';lk.rel='noopener noreferrer';lk.title='Abrir en Google Maps';lk.style.cssText='text-decoration:none;border:1px solid var(--bd);background:var(--card);border-radius:8px;font-size:14px;padding:2px 6px;text-align:center';acts.appendChild(lk);
    const tg=el('button','',p.visited?'↩️':'✔️');tg.type='button';tg.title=p.visited?'Volver a "quiero ir"':'Marcar como visitado';
    tg.onclick=()=>{if(!requireReady())return;updateDoc(doc(db,'rooms',room,'places',p.id),{visited:!p.visited}).catch(()=>toast('No se pudo guardar'))};acts.appendChild(tg);
    if(me&&p.slot===me.slot){const x=el('button','','🗑');x.type='button';x.onclick=()=>{if(confirm('¿Borrar "'+p.name+'"?'))deleteDoc(doc(db,'rooms',room,'places',p.id)).catch(()=>toast('No se pudo borrar'))};acts.appendChild(x)}
    r.appendChild(acts);box.appendChild(r);
  });
}
$('#f-place').onsubmit=async e=>{
  e.preventDefault();if(!requireReady())return;
  const name=$('#place-name').value.trim();if(!name)return toast('Escribe el lugar');
  try{await addDoc(collection(db,'rooms',room,'places'),{name,note:$('#place-note').value.trim(),visited:$('#place-st').value==='done',by:me.name,slot:me.slot,at:Date.now()});$('#place-name').value='';$('#place-note').value='';toast('Lugar agregado 🗺️')}
  catch(err){toast('No se pudo guardar')}
};
document.querySelectorAll('#place-flt .chip').forEach(c=>c.onclick=()=>{placeFilter=c.dataset.f;renderPlaces()});
document.querySelectorAll('.mem-tab').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.mem-tab').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.mem-panel').forEach(p=>p.classList.toggle('on',p.id==='mp-'+b.dataset.m));
});

/* === RESUMEN DEL MES === */
function renderSummary(){
  const g=$('#sum-grid');if(!g)return;g.textContent='';
  const now=new Date(),base=new Date(now.getFullYear(),now.getMonth()+sumOff,1),y=base.getFullYear(),m=base.getMonth();
  const a=base.getTime(),b=new Date(y,m+1,1).getTime(),pre=y+'-'+p2(m+1);
  const cnt=arr=>arr.filter(x=>x&&x.at>=a&&x.at<b).length;
  const days=Object.keys(answerDays).filter(k=>k.startsWith(pre)&&answerDays[k]&&answerDays[k].p1&&answerDays[k].p2).length;
  const mom=moments.filter(x=>String(x.date||'').startsWith(pre)).length;
  const tiles=[['💌','Notas',cnt(notes)],['📖','Recuerdos',mom],['📸','Fotos',cnt(photos)],['🎵','Canciones',cnt(songs)],['🎬','Para ver juntos',cnt(movies)],['🫙','Razones en el frasco',cnt(jarItems)],['💗','Emociones',cnt(emotions)],['🎟️','Vales',cnt(coupons)],['🗺️','Lugares',cnt(places)],['🔥','Días de pregunta juntos',days],['🔗','Enlaces',cnt(savedLinks)]];
  let total=0;
  tiles.forEach(([e,l,n])=>{total+=n;const t=el('div','sum-t');t.appendChild(el('b','',e+' '+n));t.appendChild(el('span','',l));g.appendChild(t)});
  const title=base.toLocaleDateString('es',{month:'long',year:'numeric'});
  $('#sum-title').textContent=title.charAt(0).toUpperCase()+title.slice(1);
  $('#sum-next').disabled=sumOff>=0;
  $('#sum-msg').textContent=total?'En este mes compartieron '+total+(total===1?' cosa':' cosas')+' juntos 💗':'Todavía no hay nada en este mes.';
}
$('#sum-prev').onclick=()=>{sumOff--;renderSummary()};
$('#sum-next').onclick=()=>{if(sumOff<0){sumOff++;renderSummary()}};

/* === MARCADOR DE LA PAREJA === */
function renderScore(){
  const sc=meta.score||{};
  $('#sc-p1').textContent=String(sc.p1||0);$('#sc-p2').textContent=String(sc.p2||0);
  $('#sc-n1').textContent=slotName('p1');$('#sc-n2').textContent=slotName('p2');
  $('#sc-add1').textContent='+1 '+slotName('p1');$('#sc-add2').textContent='+1 '+slotName('p2');
}
async function scoreAdd(slot){
  if(!db||!room||!auth||!auth.currentUser)return toast('Conectando...');
  try{await setDoc(doc(db,'rooms',room,'meta','main'),{score:{[slot]:increment(1)}},{merge:true})}catch(e){toast('No se pudo guardar el marcador')}
}
$('#sc-add1').onclick=()=>scoreAdd('p1');
$('#sc-add2').onclick=()=>scoreAdd('p2');
$('#sc-reset').onclick=async()=>{
  if(!db||!room)return toast('Conectando...');if(!confirm('¿Reiniciar el marcador?'))return;
  try{await setDoc(doc(db,'rooms',room,'meta','main'),{score:{p1:0,p2:0}},{merge:true})}catch(e){toast('No se pudo reiniciar')}
};

/* === ¿CUÁNTO ME CONOCES? === */
function qzHash(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return h}
function qzOpts(q){return [q.a,q.w1,q.w2].map((t,i)=>({t,k:qzHash(String(q.id||'')+i)})).sort((x,y)=>x.k-y.k).map(x=>x.t)}
function renderQuiz(){
  const box=$('#qz-list');if(!box)return;box.textContent='';
  const mine=me?quiz.filter(q=>q.slot===me.slot):[],forMe=me?quiz.filter(q=>q.slot!==me.slot):[];
  const ans=a=>a.filter(q=>q.picked!=null);
  $('#qz-mine').textContent=ans(forMe).filter(q=>q.ok).length+'/'+ans(forMe).length;
  $('#qz-other').textContent=ans(mine).filter(q=>q.ok).length+'/'+ans(mine).length;
  if(!quiz.length){box.appendChild(el('p','empty','Todavía no hay preguntas. Escribe la primera. 🧠'));return}
  quiz.forEach(q=>{
    const c=el('div','album-item');
    const own=me&&q.slot===me.slot;
    c.appendChild(el('b','',(own?'Tu pregunta: ':(q.by||'Tu pareja')+' pregunta: ')+q.q));
    if(q.picked==null&&!own){
      qzOpts(q).forEach(t=>{
        const b=el('button','btn sm ghost qz-opt',t);b.type='button';
        b.onclick=()=>{
          if(!requireReady())return;const ok=t===q.a;
          updateDoc(doc(db,'rooms',room,'quiz',q.id),{picked:t,ok,answeredAt:Date.now(),answeredBy:me.name})
            .then(()=>{if(ok){SND.play('win');hearts();toast('¡Acertaste! 💗')}else{SND.play('lose');toast('Era: '+q.a)}})
            .catch(()=>toast('No se pudo guardar'));
        };
        c.appendChild(b);
      });
    }else if(q.picked==null){
      c.appendChild(el('p','','⏳ Esperando que responda tu pareja.'));
    }else{
      c.appendChild(el('p','',q.ok?'✅ Acertó: '+q.a:'❌ Eligió «'+q.picked+'». Era: '+q.a));
    }
    if(own){const x=el('button','x','✕');x.type='button';x.onclick=()=>{if(confirm('¿Borrar esta pregunta?'))deleteDoc(doc(db,'rooms',room,'quiz',q.id)).catch(()=>toast('No se pudo borrar'))};c.insertBefore(x,c.firstChild)}
    box.appendChild(c);
  });
}
$('#f-qz').onsubmit=async e=>{
  e.preventDefault();if(!requireReady())return;
  const q=$('#qz-q').value.trim(),a=$('#qz-a').value.trim(),w1=$('#qz-w1').value.trim(),w2=$('#qz-w2').value.trim();
  if(!q||!a||!w1||!w2)return toast('Completa todos los campos');
  const set=new Set([a,w1,w2].map(x=>x.toLowerCase()));if(set.size<3)return toast('Las 3 opciones deben ser distintas');
  try{await addDoc(collection(db,'rooms',room,'quiz'),{q,a,w1,w2,by:me.name,slot:me.slot,at:Date.now()});['#qz-q','#qz-a','#qz-w1','#qz-w2'].forEach(s=>$(s).value='');toast('Pregunta enviada 🧠')}
  catch(err){toast('No se pudo guardar')}
};

/* === BLOQUEO CON PIN / HUELLA (solo en este dispositivo) === */
async function pinHash(p){
  const s='nr:'+p;
  try{
    if(window.crypto&&crypto.subtle){
      const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
    }
  }catch(e){}
  let h=5381;for(const c of s)h=((h<<5)+h+c.charCodeAt(0))|0;return 'f'+h;
}
const hasPin=()=>!!ls.get('nr_pin');
let pinBuf='',lockHiddenAt=0,pinBusy=false;
const bioOK=()=>!!(window.PublicKeyCredential&&navigator.credentials&&window.isSecureContext);
function renderPinDots(){document.querySelectorAll('#pin-dots i').forEach((d,i)=>d.classList.toggle('on',i<pinBuf.length))}
function lockShow(){
  if(!hasPin())return;
  pinBuf='';renderPinDots();$('#lock-msg').textContent='Ingresa tu PIN';
  $('#bio-go').classList.toggle('hide',!(ls.get('nr_bio')&&bioOK()));
  document.documentElement.classList.add('locked');
}
/* === PANTALLA DE CARGA (al abrir y al desbloquear) === */
const splashEl=$('#splash');let splashTok=0;
function splashShow(msg){
  splashTok++;if(!splashEl)return;
  $('#sp-sub').textContent=msg||'Cargando…';
  splashEl.classList.remove('out');document.documentElement.classList.add('splashing');
}
function splashHide(delay=0){
  const tok=++splashTok;
  setTimeout(()=>{
    if(tok!==splashTok||!splashEl)return;
    splashEl.classList.add('out');
    const a=$('#app');if(a){a.classList.remove('app-in');void a.offsetWidth;a.classList.add('app-in');setTimeout(()=>a.classList.remove('app-in'),900)}
    setTimeout(()=>{if(tok!==splashTok)return;document.documentElement.classList.remove('splashing');splashEl.classList.remove('out')},520);
  },delay);
}
function lockHide(anim){
  if(anim){
    splashShow('Abriendo tu rincón…');
    requestAnimationFrame(()=>{document.documentElement.classList.remove('locked');pinBuf='';renderPinDots();splashHide(1100)});
    return;
  }
  document.documentElement.classList.remove('locked');pinBuf='';renderPinDots();
}
async function pinPress(k){
  if(pinBusy)return;
  if(k==='del'){pinBuf=pinBuf.slice(0,-1);renderPinDots();return}
  if(pinBuf.length>=4)return;
  pinBuf+=k;renderPinDots();
  if(pinBuf.length<4)return;
  pinBusy=true;
  const ok=(await pinHash(pinBuf))===ls.get('nr_pin');
  pinBusy=false;
  if(ok){lockHide(true);return}
  const l=$('#lock');l.classList.remove('shake');void l.offsetWidth;l.classList.add('shake');buzz();
  $('#lock-msg').textContent='PIN incorrecto, intenta otra vez';pinBuf='';renderPinDots();
}
(()=>{
  const pad=$('#pin-pad');
  ['1','2','3','4','5','6','7','8','9','','0','del'].forEach(k=>{
    if(k===''){pad.appendChild(el('span'));return}
    const b=el('button','',k==='del'?'⌫':k);b.type='button';b.onclick=()=>pinPress(k);pad.appendChild(b);
  });
})();
function renderLockCard(){
  const on=hasPin(),bio=!!ls.get('nr_bio');
  $('#lock-info').textContent=on?('Esta app pide PIN al abrirla'+(bio?' y permite huella o rostro':'')+'. Se bloquea sola si la dejas más de 30 segundos. Solo vale en este dispositivo.'):'Pon un PIN de 4 números para que nadie más abra la app en este dispositivo.';
  $('#pin-set').textContent=on?'Cambiar PIN':'Crear PIN';
  ['#pin-now','#pin-off'].forEach(s=>$(s).classList.toggle('hide',!on));
  $('#bio-on').classList.toggle('hide',!on||!bioOK());
  $('#bio-on').textContent=bio?'👆 Desactivar huella':'👆 Activar huella / rostro';
}
async function askPin(msg){const p=prompt(msg);if(p===null)return false;const ok=(await pinHash(p))===ls.get('nr_pin');if(!ok)toast('PIN incorrecto');return ok}
$('#pin-set').onclick=async()=>{
  if(hasPin()&&!(await askPin('PIN actual')))return;
  const a=prompt('Elige un PIN de 4 números');if(a===null)return;
  if(!/^\d{4}$/.test(a))return toast('Debe tener 4 números');
  const b=prompt('Repite el PIN');if(b!==a)return toast('No coinciden');
  ls.set('nr_pin',await pinHash(a));toast('PIN guardado 🔒');renderLockCard();
};
$('#pin-off').onclick=async()=>{if(!(await askPin('PIN actual')))return;ls.remove('nr_pin');ls.remove('nr_bio');lockHide();toast('PIN quitado');renderLockCard()};
$('#pin-now').onclick=()=>lockShow();
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
$('#bio-on').onclick=async()=>{
  if(ls.get('nr_bio')){ls.remove('nr_bio');renderLockCard();return toast('Huella desactivada')}
  try{
    const cred=await navigator.credentials.create({publicKey:{
      challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'Nuestro Rincón'},
      user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'nuestro-rincon',displayName:'Nuestro Rincón'},
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
      authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000}});
    ls.set('nr_bio',b64(cred.rawId));renderLockCard();toast('Huella o rostro activado 👆');
  }catch(e){toast('No se pudo activar en este dispositivo')}
};
$('#bio-go').onclick=async()=>{
  try{
    await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials:[{type:'public-key',id:unb64(ls.get('nr_bio'))}],userVerification:'required',timeout:60000}});
    lockHide(true);
  }catch(e){$('#lock-msg').textContent='No se pudo verificar. Usa tu PIN.'}
};
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden')lockHiddenAt=Date.now();
  else if(hasPin()&&lockHiddenAt&&Date.now()-lockHiddenAt>30000)lockShow();
});
renderLockCard();
if(hasPin())lockShow();

/* === COPIA DE SEGURIDAD === */
$('#backup').onclick=()=>{
  try{
    const data={app:'Nuestro Rincón',exportedAt:new Date().toISOString(),room,meta,people,notes,bucket,events,capsules,links:savedLinks,jar:jarItems,emotions,songs,movies,moments,coupons,photos,places,quiz,answers:answerDays};
    const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.download='nuestro-rincon-'+todayKey()+'.json';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Copia descargada 💾');
  }catch(e){toast('No se pudo descargar')}
};

/* === PLAYLIST COMPARTIDA === */
function renderSongs(){
  const box=$('#songs');if(!box)return;box.textContent='';
  if(!songs.length){box.appendChild(el('p','empty','Todavía no hay canciones. 🎶'));return}
  songs.forEach(sg=>{
    const r=el('div','song');r.appendChild(el('div','si','🎵'));
    const m=el('div','sm');let href='';
    try{const p=new URL(String(sg.url||''));if(['http:','https:'].includes(p.protocol))href=p.href}catch(e){}
    if(!href)href='https://www.youtube.com/results?search_query='+encodeURIComponent((sg.title||'')+' '+(sg.artist||''));
    const a=el('a','',sg.title||'Canción');a.href=href;a.target='_blank';a.rel='noopener noreferrer';m.appendChild(a);
    m.appendChild(el('small','',(sg.artist?sg.artist+' · ':'')+'de '+(sg.by||'alguien')));
    r.appendChild(m);
    if(me&&sg.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=()=>{if(confirm('¿Quitar esta canción?'))deleteDoc(doc(db,'rooms',room,'songs',sg.id)).catch(()=>toast('No se pudo borrar'))};r.appendChild(x)}
    box.appendChild(r);
  });
}
$('#f-song').onsubmit=async e=>{
  e.preventDefault();if(!requireReady())return;
  const title=$('#song-title').value.trim(),artist=$('#song-artist').value.trim(),raw=$('#song-url').value.trim();
  if(!title)return toast('Escribe el nombre de la canción');
  let url='';
  if(raw){try{const p=new URL(raw);if(!['http:','https:'].includes(p.protocol))return toast('Solo enlaces http o https');url=p.href}catch(err){return toast('Enlace no válido')}}
  try{
    await addDoc(collection(db,'rooms',room,'songs'),{title,artist,url,by:me.name,slot:me.slot,at:Date.now()});
    $('#song-title').value='';$('#song-artist').value='';$('#song-url').value='';toast('Canción agregada 🎶');
  }catch(err){toast('No se pudo guardar')}
};
$('#song-rand').onclick=()=>{
  if(!songs.length)return toast('Agreguen una canción primero');
  const sg=songs[Math.floor(Math.random()*songs.length)];
  toast('🎲 '+sg.title+(sg.artist?' · '+sg.artist:''));hearts();
};

/* === PARA VER JUNTOS (películas y series) === */
function renderMovies(){
  const box=$('#movies');if(!box)return;box.textContent='';
  if(!movies.length){box.appendChild(el('p','empty','Todavía no hay nada en la lista. 🍿'));return}
  const list=[...movies].sort((a,b)=>(a.done?1:0)-(b.done?1:0));
  list.forEach(mv=>{
    const r=el('div','song mv'+(mv.done?' done':''));r.appendChild(el('div','si',mv.kind==='serie'?'📺':'🎬'));
    const m=el('div','sm');m.appendChild(el('b','',mv.title||'Sin título'));
    m.appendChild(el('small','',(mv.kind==='serie'?'Serie':'Película')+' · de '+(mv.by||'alguien')));
    if(mv.done){
      const h=el('div','mv-h');
      for(let i=1;i<=5;i++){const b=el('button',(mv.rating||0)>=i?'on':'',(mv.rating||0)>=i?'💗':'🤍');b.type='button';b.setAttribute('aria-label',i+' de 5');
        b.onclick=()=>updateDoc(doc(db,'rooms',room,'movies',mv.id),{rating:i}).catch(()=>toast('No se pudo guardar'));h.appendChild(b)}
      m.appendChild(h);
    }
    r.appendChild(m);
    const st=el('button','mv-st',mv.done?'↩︎ Por ver':'✓ Vista');st.type='button';
    st.onclick=()=>{if(!requireReady())return;updateDoc(doc(db,'rooms',room,'movies',mv.id),{done:!mv.done,rating:mv.done?0:(mv.rating||0)}).then(()=>{if(!mv.done){hearts();toast('¡Otra para el recuerdo! 💞')}}).catch(()=>toast('No se pudo guardar'))};
    r.appendChild(st);
    if(me&&mv.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=()=>{if(confirm('¿Quitar de la lista?'))deleteDoc(doc(db,'rooms',room,'movies',mv.id)).catch(()=>toast('No se pudo borrar'))};r.appendChild(x)}
    box.appendChild(r);
  });
}
$('#f-movie').onsubmit=async e=>{
  e.preventDefault();if(!requireReady())return;
  const title=$('#mv-title').value.trim();if(!title)return toast('Escribe el título');
  try{
    await addDoc(collection(db,'rooms',room,'movies'),{title,kind:$('#mv-kind').value,done:false,rating:0,by:me.name,slot:me.slot,at:Date.now()});
    $('#mv-title').value='';toast('Agregada a la lista 🍿');
  }catch(err){toast('No se pudo guardar')}
};
$('#mv-rand').onclick=()=>{
  const p=movies.filter(x=>!x.done);if(!p.length)return toast('No hay nada pendiente en la lista');
  const mv=p[Math.floor(Math.random()*p.length)];toast('🎲 Hoy toca: '+mv.title);hearts();
};

/* === FRASCO DE RAZONES === */
function renderJar(){
  const svg=$('#jar');if(!svg)return;svg.textContent='';
  const NS='http://www.w3.org/2000/svg';
  const add=(tag,attrs,txt)=>{const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(txt!=null)n.textContent=txt;svg.appendChild(n);return n};
  add('rect',{x:62,y:6,width:76,height:20,rx:7,fill:'#d6a86b'});
  add('rect',{x:44,y:24,width:112,height:196,rx:34,fill:'rgba(255,255,255,.28)',stroke:'#d9a3b3','stroke-width':3});
  add('rect',{x:52,y:38,width:96,height:176,rx:26,fill:'rgba(251,113,133,.06)'});
  jarItems.slice(0,60).forEach((it,i)=>{
    const col=i%6,row=Math.floor(i/6);
    const x=58+col*17+(i%3)*2,y=202-row*16-(i%2)*2;
    add('text',{x,y,'font-size':18,'text-anchor':'middle'},['💗','💖','🧡','💕','❤️'][i%5]);
  });
  add('path',{d:'M62 58 Q58 120 66 188',stroke:'rgba(255,255,255,.85)','stroke-width':6,'stroke-linecap':'round',fill:'none'});
  $('#jar-n').textContent=String(jarItems.length);
  const box=$('#jar-list');if(!box)return;box.textContent='';
  if(!jarItems.length)box.appendChild(el('p','empty','Aún no hay razones en el frasco. ✨'));
  jarItems.slice(-5).reverse().forEach(it=>{
    const r=el('div','it');r.appendChild(el('span','',it.text||''));
    r.appendChild(el('small','',(it.by||'Alguien')+' · '+fmt(it.at||Date.now())));box.appendChild(r);
  });
}
$('#f-jar').onsubmit=async e=>{
  e.preventDefault();if(!requireReady())return;
  const t=$('#in-jar').value.trim();if(!t)return toast('Escribe una razón');
  try{
    await addDoc(collection(db,'rooms',room,'jar'),{text:t,by:me.name,slot:me.slot,at:Date.now()});
    $('#in-jar').value='';hearts();toast('Un corazón cayó al frasco 💗');
  }catch(err){toast('No se pudo guardar')}
};

/* === EMOCIONES === */
function renderEmotions(){
  const g=$('#emo-grid');if(!g)return;g.textContent='';
  EMOTIONS.forEach(([e,t])=>{
    const b=el('button','emo-btn');b.type='button';
    b.append(el('span','emo-e',e),el('span','emo-t',t));
    b.onclick=()=>sendEmotion(e,t);g.appendChild(b);
  });
  const box=$('#emo-list');if(!box)return;box.textContent='';
  const live=emotions.filter(x=>Date.now()-(x.at||Date.now())<EMO_TTL);cleanEmotions(live);
  if(!live.length){box.appendChild(el('p','empty','Todavía no comparten emociones. 💗'));return}
  live.slice(-EMO_SHOW).reverse().forEach(x=>{
    const r=el('div','it');r.appendChild(el('div','emo-e-small',x.emoji||'💗'));
    if(me&&x.slot===me.slot){const d=el('button','x','✕');d.type='button';d.setAttribute('aria-label','Borrar');d.onclick=()=>deleteDoc(doc(db,'rooms',room,'emotions',x.id)).catch(()=>toast('No se pudo borrar'));r.appendChild(d)}
    const sp=el('span','',(x.by||'Alguien')+' · '+(x.label||''));
    if(x.note)sp.appendChild(el('small','',' — '+x.note));
    sp.appendChild(el('small','',' · '+fmt(x.at||Date.now())));
    r.insertBefore(sp,r.querySelector('.x'));box.appendChild(r);
  });
  box.appendChild(el('p','empty','Se ven las últimas '+EMO_SHOW+' y se borran solas a las 24 h.'));
}
const EMO_TTL=24*36e5,EMO_SHOW=5,EMO_KEEP=20;let emoCleaning=false;
function cleanEmotions(live){
  if(emoCleaning||!db||!room||!auth||!auth.currentUser)return;
  const keep=new Set(live.slice(-EMO_KEEP).map(x=>x.id)),old=emotions.filter(x=>!keep.has(x.id)).slice(0,25);
  if(!old.length)return;emoCleaning=true;
  Promise.allSettled(old.map(x=>deleteDoc(doc(db,'rooms',room,'emotions',x.id)))).finally(()=>{emoCleaning=false});
}
async function sendEmotion(e,t){
  if(!requireReady())return;
  const note=$('#in-emo').value.trim();
  try{
    await addDoc(collection(db,'rooms',room,'emotions'),{emoji:e,label:t,note,by:me.name,slot:me.slot,at:Date.now()});
    $('#in-emo').value='';
    await patchMe({emoji:e,mood:t,moodAt:Date.now()});
    toast(e+' compartido');
  }catch(err){toast('No se pudo guardar')}
}

const DAILY_CHALLENGES=[
  ['🎵','Dedíquense una canción','Elijan una canción y cuenten por qué les recuerda al otro.'],
  ['📸','Una foto distinta','Saquen una foto de algo cotidiano para recordar.'],
  ['💬','Un detalle agradecido','Díganse algo pequeño que hayan valorado hoy.'],
  ['🍿','Cita improvisada','Elijan algo para ver y compartir juntos.']
];
let dailyIndex=Math.floor(Date.now()/86400000)%DAILY_CHALLENGES.length;
function showDailyChallenge(){const item=DAILY_CHALLENGES[dailyIndex];$('#daily-title').textContent=item[1];$('#daily-text').textContent=item[2];$('.daily-icon').textContent=item[0]}
$('#daily-new').addEventListener('click',()=>{dailyIndex=(dailyIndex+1)%DAILY_CHALLENGES.length;showDailyChallenge()});
showDailyChallenge();

const curTheme=()=>document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
const syncTheme=()=>$('#theme').textContent=curTheme()==='dark'?'☀️':'🌙';
if(ls.get('nr_theme'))document.documentElement.dataset.theme=ls.get('nr_theme');
syncTheme();
function applyAccent(key){
  const palette=ACCENTS[key]||ACCENTS.rosa,dark=curTheme()==='dark',root=document.documentElement;
  root.style.setProperty('--ro',dark?palette.dark:palette.light);
  root.style.setProperty('--bd',dark?palette.borderDark:palette.borderLight);
  root.style.setProperty('--accent2',palette.second);
  root.style.setProperty('--ring',dark?palette.dark+'44':palette.light+'33');
  ls.set('nr_accent',key);
  document.querySelectorAll('.accent-choice').forEach(b=>b.classList.toggle('active',b.dataset.accent===key));
}
function renderAccentOptions(){
  const box=$('#accent-options');box.textContent='';
  Object.entries(ACCENTS).forEach(([key,palette])=>{
    const b=el('button','accent-choice');b.type='button';b.dataset.accent=key;b.append(el('span','swatch'),el('span','',palette.label));
    b.querySelector('.swatch').style.setProperty('--swatch','linear-gradient(135deg,'+palette.light+','+palette.second+')');
    b.onclick=()=>{applyAccent(key);toast('Color actualizado 🎨')};box.appendChild(b);
  });
  applyAccent(ls.get('nr_accent')||'rosa');
}
$('#theme').onclick=()=>{const nx=curTheme()==='dark'?'light':'dark';document.documentElement.dataset.theme=nx;ls.set('nr_theme',nx);syncTheme();applyAccent(ls.get('nr_accent')||'rosa')};
renderAccentOptions();

$('#in-ns').oninput=e=>{noteFilter=e.target.value.trim().toLowerCase();renderNotes()};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e});
$('#install').onclick=async()=>{if(!deferredPrompt)return toast('Usa el menú del navegador → "Añadir a pantalla de inicio"');deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(e){}deferredPrompt=null};

$('#leave').onclick=async()=>{
  if(!confirm('¿Salir de esta sala?\nSe liberará tu lugar en la sala y se borrarán tus datos locales de esta sala.'))return;
  if(db&&room&&me&&me.slot){try{await deleteDoc(doc(db,'rooms',room,'people',me.slot))}catch(e){}}
  clearRoomListeners();me=null;ls.remove('nr_me');ls.remove('nr_room');
  const freshCode=newCode();room=freshCode;ls.set('nr_room',room);
  try{history.replaceState(null,'','#'+room)}catch(e){}
  listenRoom(room);renderAll();welStep(2);
};

function beat(){
  if(document.visibilityState!=='visible'||!navigator.onLine||!db||!auth||!auth.currentUser||!room||!me||!me.slot||!me.name)return;
  setDoc(doc(db,'rooms',room,'people',me.slot),{seen:Date.now()},{merge:true}).catch(()=>{});
  recordDailyActivity();
}
setInterval(beat,60000);



/* === RACHA COMPARTIDA, MASCOTA Y LOGROS === */
const ACHIEVEMENTS=[
  {id:'first',name:'Primera partida'},
  {id:'tetris1k',name:'Mil puntos'},
  {id:'tetris10',name:'10 líneas'},
  {id:'pet',name:'Mascota desbloqueada'}
];
function unlockedAchievements(){return ls.get('nr_achievements')||[]}
function awardAchievement(id){const a=unlockedAchievements();if(a.includes(id))return;a.push(id);ls.set('nr_achievements',a);renderGamification();const item=ACHIEVEMENTS.find(x=>x.id===id);if(item)toast('🏅 Logro desbloqueado: '+item.name)}
function sharedStreak(){
  const a=Array.isArray(activityData.p1Days)?activityData.p1Days:[],b=Array.isArray(activityData.p2Days)?activityData.p2Days:[];
  const common=new Set(a.filter(d=>b.includes(d)));let n=0,d=new Date();
  if(!common.has(todayKey()))d.setDate(d.getDate()-1);
  while(common.has(ymd(d))&&n<365){n++;d.setDate(d.getDate()-1)}
  return n;
}
const SK_LOCK='<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z"/></svg>';
const SK_CHECK='<svg viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.5l5 5 10-11"/></svg>';
function renderGamification(){
  const card=$('#streak-card');if(!card)return;
  const count=sharedStreak(),unlocked=count>=3,t=todayKey();
  const d1=Array.isArray(activityData.p1Days)&&activityData.p1Days.includes(t),d2=Array.isArray(activityData.p2Days)&&activityData.p2Days.includes(t);
  const hadPet=unlockedAchievements().includes('pet');
  card.dataset.state=unlocked?'unlocked':'locked';
  $('#shared-streak').textContent=String(count);
  $('#sk-unit').textContent=count===1?'día':'días';
  const left=Math.max(0,3-count);
  $('#sk-pill-ico').innerHTML=unlocked?SK_CHECK:SK_LOCK;
  $('#sk-pill-txt').textContent=unlocked?'¡Racha activa!':(left===1?'Falta 1 día':'Faltan '+left+' días');
  const both=d1&&d2;
  $('#streak-message').textContent=unlocked
    ?(both?'¡Hoy entraron los dos! Tu llama está feliz 🔥':'Entren los dos hoy para mantener viva la llama.')
    :count===2?'¡Un día más y se despierta la llama!'
    :count===1?'Primer día juntos ✨ Mañana vuelvan a entrar los dos.'
    :hadPet?'La racha se cortó 💔 Vuelvan a entrar juntos 3 días para despertar a la llama.'
    :'Los dos tienen que entrar cada día para sumar la racha.';
  const today=$('#sk-today');
  if(today){today.textContent='';[['p1',d1],['p2',d2]].forEach(([s,ok])=>{const c=el('span','sk-chip'+(ok?' done':''),(ok?'✅ ':'⏳ ')+slotName(s));today.appendChild(c)})}
  card.querySelector('#sk-flame').setAttribute('aria-label',unlocked?'Tu llama de la racha, despierta':'Tu llama de la racha, bloqueada');
  if(unlocked){awardAchievement('pet');if(!ls.get('nr_flame_hatched_'+room)&&room&&activityData.p1Days){ls.set('nr_flame_hatched_'+room,true);setTimeout(flameCelebrate,350)}}
  const box=$('#achievement-list');if(box){box.textContent='';const a=unlockedAchievements();const got=ACHIEVEMENTS.filter(x=>a.includes(x.id));if(!got.length)box.appendChild(el('span','achievement-empty','Los logros aparecerán mientras juegan.'));got.forEach(x=>box.appendChild(el('span','achievement','🏅 '+x.name)))}
}
function flameCelebrate(){
  const f=$('#sk-flame');if(!f)return;
  f.classList.remove('pop','tap','shake');void f.offsetWidth;f.classList.add('pop');
  try{burstAt(f,['🔥','✨','💖','⭐'],14);SND.play('win');hearts()}catch(e){}
  toast('🔥 ¡Se despertó tu llama de la racha!');
  setTimeout(()=>f.classList.remove('pop'),1200);
}
(()=>{
  const f=$('#sk-flame');if(!f)return;
  const MSG=['¡Mantengan la racha, la llama los quiere! 🔥','Tu llama está calentita gracias a los dos 💗','Un día más juntos y brilla más ✨','¡Qué lindo verlos entrar juntos! 🥰'];
  const tap=()=>{
    const unlocked=$('#streak-card').dataset.state==='unlocked';
    f.classList.remove('pop','tap','shake');void f.offsetWidth;f.classList.add(unlocked?'tap':'shake');
    if(unlocked){try{burstAt(f,['💗','✨','🔥'],8);SND.play('coin')}catch(e){}toast(MSG[Math.floor(Math.random()*MSG.length)])}
    else toast('Se desbloquea con 3 días seguidos de los dos 🔒');
    setTimeout(()=>f.classList.remove('tap','shake'),600);
  };
  f.onclick=tap;f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap()}};
})();
let activitySending=false;
async function recordDailyActivity(){
  if(activitySending||!metaLoaded||!db||!room||!me||!me.slot||!auth||!auth.currentUser)return;
  const key=me.slot+'Days',days=Array.isArray(activityData[key])?activityData[key].slice():[];if(days.includes(todayKey()))return;
  activitySending=true;days.push(todayKey());while(days.length>90)days.shift();
  try{await setDoc(doc(db,'rooms',room,'meta','main'),{[key]:days},{merge:true})}catch(e){console.warn('No se pudo actualizar la racha',e)}finally{activitySending=false}
}

/* Música ambiental generada localmente, sin archivos externos. */
const GAME_MUSIC={on:ls.get('nr_music')===true,timer:null,index:0,note(f,dur,vol,when=0){const c=SND.get();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+when;o.type='sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.18);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.04)},play(){if(!this.on||!$('#s-games').classList.contains('on'))return;const c=SND.get();if(!c)return;clearTimeout(this.timer);const notes=[261.63,329.63,392,493.88,392,329.63,293.66,349.23,440,523.25,440,349.23];const f=notes[this.index++%notes.length];this.note(f,1.3,.018);this.note(f*2,.7,.005,.04);this.timer=setTimeout(()=>this.play(),1400)},start(){clearTimeout(this.timer);this.timer=null;if(this.on)this.play()},stop(){clearTimeout(this.timer);this.timer=null},toggle(){this.on=!this.on;ls.set('nr_music',this.on);const b=$('#music-toggle');if(b)b.textContent=this.on?'🎵 Música: activada':'🎵 Música: apagada';if(this.on)this.start();else this.stop()}};
$('#music-toggle').textContent=GAME_MUSIC.on?'🎵 Música: activada':'🎵 Música: apagada';
$('#music-toggle').onclick=()=>{GAME_MUSIC.toggle();toast(GAME_MUSIC.on?'Música activada 🎵':'Música apagada 🔇')};

/* === TETRIS CLÁSICO: infinito, siete piezas, dificultad progresiva === */
(()=>{
  const canvas=$('#tetris-canvas'),nextCanvas=$('#tetris-next');if(!canvas||!nextCanvas)return;
  const ctx=canvas.getContext('2d'),nctx=nextCanvas.getContext('2d');
  const COLS=10,ROWS=20,SHAPES={
    I:[[1,1,1,1]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1]],S:[[0,1,1],[1,1,0]],Z:[[1,1,0],[0,1,1]],J:[[1,0,0],[1,1,1]],L:[[0,0,1],[1,1,1]]
  };
  const THEMES=[
    {at:0,name:'CLÁSICO',colors:['#62d6ff','#ffd45c','#b78aff','#53e0ae','#ff729e','#6d91ff','#ff9d5c'],bg:'#090d1b',edge:'#5268a8',fx:'clean'},
    {at:900,name:'NEÓN OSCURO',colors:['#176b8a','#8a6414','#573c91','#176b50','#8b3155','#304b9b','#965126'],bg:'#080b16',edge:'#33436d',fx:'dark'},
    {at:2600,name:'GLITCH',colors:['#00f0ff','#ff2bd6','#b8ff00','#ff3d3d','#8d5bff','#00ff9c','#ff9b26'],bg:'#080612',edge:'#d946ef',fx:'glitch'},
    {at:5600,name:'NOCHE',colors:['#a3a3a3','#6b7280','#8b5cf6','#4b5563','#be123c','#334155','#9f1239'],bg:'#08070c',edge:'#7f1d1d',fx:'horror'}
  ];
  let board,bag=[],piece,next,score=0,lines=0,level=1,best=Number(ls.get('nr_tetris_best')||0),state='ready',last=0,acc=0,cell=24,raf=0,fxTime=0;
  const clone=m=>m.map(r=>r.slice());
  const mixColor=(a,b,k)=>{const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
  const theme=()=>{let i=0;for(let n=0;n<THEMES.length;n++)if(score>=THEMES[n].at)i=n;const t=THEMES[i];if(i===0)return t;const prev=THEMES[i-1],fade=Math.min(1,Math.max(0,(score-t.at)/260));return{...t,colors:t.colors.map((v,n)=>mixColor(prev.colors[n],v,fade)),bg:mixColor(prev.bg,t.bg,fade),edge:mixColor(prev.edge,t.edge,fade)}};
  const shuffleBag=()=>{bag=Object.keys(SHAPES);for(let i=bag.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[bag[i],bag[k]]=[bag[k],bag[i]]}};
  const makePiece=()=>{if(!bag.length)shuffleBag();const type=bag.pop();return{type,m:clone(SHAPES[type]),x:Math.floor((COLS-SHAPES[type][0].length)/2),y:0}};
  const collides=(p,dx=0,dy=0,m=p.m)=>m.some((row,y)=>row.some((v,x)=>v&&(p.x+x+dx<0||p.x+x+dx>=COLS||p.y+y+dy>=ROWS||(p.y+y+dy>=0&&board[p.y+y+dy][p.x+x+dx]))));
  const rotate=m=>m[0].map((_,x)=>m.map(row=>row[x]).reverse());
  function resize(){
    const p=$('#gp-tetris'),fs=p.classList.contains('gfs'),lay=canvas.closest('.tetris-layout'),sideEl=lay.querySelector('.tetris-side');
    if(fs&&lay.clientHeight>80&&lay.clientWidth>80){
      const aw=lay.clientWidth-sideEl.offsetWidth-lay.clientWidth*.025-16,ah=lay.clientHeight-16;
      cell=Math.max(8,Math.floor(Math.min(aw/COLS,ah/ROWS)));
    }else{
      const side=98,maxW=Math.max(120,Math.min(520,innerWidth-54-side)),maxH=Math.min(660,innerHeight*.62);
      cell=Math.max(12,Math.floor(Math.min(maxW/COLS,maxH/ROWS)));
    }
    const w=cell*COLS,h=cell*ROWS,dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  function hud(){
    $('#tet-score').textContent=score.toLocaleString('es-AR');$('#tet-lines').textContent=String(lines);$('#tet-level').textContent=String(level);$('#tet-best').textContent=best.toLocaleString('es-AR');
    $('#tet-theme').textContent=theme().name;
    $('#tet-status').textContent=state==='play'?'Jugando':state==='paused'?'Pausado':state==='over'?'Fin de la partida':'Pulsa Jugar para empezar.';
    $('#tet-pause').textContent=state==='paused'?'▶ Seguir':'Ⅱ Pausar';
  }
  function drawCell(c,x,y,size,color,fx){
    c.save();c.fillStyle=color;c.shadowColor=color;c.shadowBlur=fx==='horror'?2:Math.max(2,size*.28);
    const pad=Math.max(1,size*.055),r=Math.max(2,size*.16);
    rrPath(c,x+pad,y+pad,size-pad*2,size-pad*2,r);c.fill();c.shadowBlur=0;
    c.fillStyle='rgba(255,255,255,.2)';rrPath(c,x+pad*1.8,y+pad*1.8,size-pad*3.6,Math.max(2,size*.13),r*.55);c.fill();
    if(fx==='glitch'&&Math.random()<.12){c.fillStyle='#fff';c.fillRect(x+Math.random()*size,y+Math.random()*size,Math.max(1,size*.16),Math.max(1,size*.08))}
    if(fx==='horror'){c.strokeStyle='rgba(190,24,93,.5)';c.lineWidth=1;c.strokeRect(x+pad*2,y+pad*2,size-pad*4,size-pad*4)}
    c.restore();
  }
  function draw(){
    const t=theme(),w=COLS*cell,h=ROWS*cell;ctx.clearRect(0,0,w,h);ctx.fillStyle=t.bg;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='rgba(148,163,184,.10)';ctx.lineWidth=1;
    for(let x=0;x<=COLS;x++){ctx.beginPath();ctx.moveTo(x*cell+.5,0);ctx.lineTo(x*cell+.5,h);ctx.stroke()}
    for(let y=0;y<=ROWS;y++){ctx.beginPath();ctx.moveTo(0,y*cell+.5);ctx.lineTo(w,y*cell+.5);ctx.stroke()}
    board.forEach((row,y)=>row.forEach((v,x)=>{if(v)drawCell(ctx,x*cell,y*cell,cell,t.colors[v-1],t.fx)}));
    if(piece){let gy=piece.y;while(!collides(piece,0,gy-piece.y+1))gy++;
      piece.m.forEach((row,y)=>row.forEach((v,x)=>{if(v){ctx.globalAlpha=.2;drawCell(ctx,(piece.x+x)*cell,(gy+y)*cell,cell,t.colors[Object.keys(SHAPES).indexOf(piece.type)],t.fx);ctx.globalAlpha=1}}));
      const color=t.colors[Object.keys(SHAPES).indexOf(piece.type)];piece.m.forEach((row,y)=>row.forEach((v,x)=>{if(v&&piece.y+y>=0)drawCell(ctx,(piece.x+x)*cell,(piece.y+y)*cell,cell,color,t.fx)}));
    }
    if(t.fx==='glitch'&&state==='play'&&Math.random()<.07){ctx.fillStyle='rgba(255,0,180,.12)';ctx.fillRect(0,Math.random()*h,w,Math.max(1,cell*.18))}
    nctx.clearRect(0,0,120,100);nctx.fillStyle=t.bg;nctx.fillRect(0,0,120,100);
    if(next){const m=next.m,s=Math.min(23,68/Math.max(m.length,m[0].length)),ox=(120-m[0].length*s)/2,oy=(100-m.length*s)/2;const col=t.colors[Object.keys(SHAPES).indexOf(next.type)];m.forEach((r,y)=>r.forEach((v,x)=>{if(v)drawCell(nctx,ox+x*s,oy+y*s,s,col,t.fx)}))}
  }
  function spawn(){piece=next||makePiece();piece.x=Math.floor((COLS-piece.m[0].length)/2);piece.y=0;next=makePiece();if(collides(piece)){state='over';if(score>best){best=score;ls.set('nr_tetris_best',best)}SND.play('lose');hud()}drawNext();}
  function drawNext(){draw()}
  function lock(){piece.m.forEach((r,y)=>r.forEach((v,x)=>{if(v&&piece.y+y>=0)board[piece.y+y][piece.x+x]=Object.keys(SHAPES).indexOf(piece.type)+1}));
    let cleared=0;for(let y=ROWS-1;y>=0;y--)if(board[y].every(Boolean)){board.splice(y,1);board.unshift(Array(COLS).fill(0));cleared++;y++}
    if(cleared){const pts=[0,100,300,500,800][cleared]||800+Math.max(0,cleared-4)*300;score+=pts*level;lines+=cleared;level=1+Math.floor(lines/10);SND.play('levelup');if(lines>=10)awardAchievement('tetris10')}
    if(score>best){best=score;ls.set('nr_tetris_best',best)}if(score>=1000)awardAchievement('tetris1k');spawn();hud();
  }
  function move(dx,dy){if(state!=='play'||!piece)return false;if(!collides(piece,dx,dy)){piece.x+=dx;piece.y+=dy;draw();return true}return false}
  function rotatePiece(){if(state!=='play'||!piece)return;const m=rotate(piece.m);for(const kick of [0,-1,1,-2,2])if(!collides(piece,kick,0,m)){piece.m=m;piece.x+=kick;draw();SND.play('move');return}}
  function hardDrop(){if(state!=='play'||!piece)return;let n=0;while(!collides(piece,0,1)){piece.y++;n++}score+=n*2;lock()}
  function softDrop(){if(move(0,1)){score++;if(score>best){best=score;ls.set('nr_tetris_best',best)}hud()}else lock()}
  function reset(start=false){board=Array.from({length:ROWS},()=>Array(COLS).fill(0));bag=[];score=0;lines=0;level=1;state=start?'play':'ready';next=makePiece();spawn();acc=0;hud();draw()}
  function step(dt){if(state!=='play')return;acc+=dt;const speed=Math.max(75,850-(level-1)*65);while(acc>=speed){acc-=speed;if(!move(0,1)){lock();break}}}
  function tetrisActive(){return $('#s-games').classList.contains('on')&&$('#gp-tetris').classList.contains('on')&&document.visibilityState==='visible'}
  function loop(now){
    if(!tetrisActive()){raf=0;last=0;return}
    const dt=Math.min(50,now-(last||now));last=now;
    if(state==='play'){step(dt);draw()}
    raf=requestAnimationFrame(loop);
  }
  function startLoop(){if(!raf&&tetrisActive()){last=0;raf=requestAnimationFrame(loop)}}
  function act(a){if(a==='left')move(-1,0);else if(a==='right')move(1,0);else if(a==='down')softDrop();else if(a==='rotate')rotatePiece();else if(a==='drop')hardDrop()}
  document.querySelectorAll('[data-tet]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();act(b.dataset.tet)})});
  $('#tet-start').onclick=()=>{if(state==='over')reset(true);else if(state==='ready')state='play';else if(state==='paused')state='play';awardAchievement('first');hud();startLoop()};
  $('#tet-pause').onclick=()=>{if(state==='play')state='paused';else if(state==='paused')state='play';hud();startLoop()};
  $('#tet-reset').onclick=()=>reset(false);
  addEventListener('keydown',e=>{if(!$('#s-games').classList.contains('on')||!$('#gp-tetris').classList.contains('on'))return;const map={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'rotate',' ':'drop'};if(map[e.key]){e.preventDefault();act(map[e.key])}else if(e.key.toLowerCase()==='p'){state=state==='play'?'paused':'play';hud()}});
  addEventListener('gfs',()=>{if($('#gp-tetris').classList.contains('on'))resize();startLoop()});
  addEventListener('gamepanelchange',startLoop);
  addEventListener('resize',()=>{if($('#gp-tetris').classList.contains('on'))resize()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play'){state='paused';hud()}else startLoop()});
  reset(false);resize();startLoop();
})();

/* === AVISOS DEL TELÉFONO (sin servidor: funcionan con la app abierta o en segundo plano) === */
const NOTI={ok(){return 'Notification' in window&&Notification.permission==='granted'&&ls.get('nr_notif')!==false}};
function sysNotify(body,tab){
  if(document.visibilityState==='visible'||!NOTI.ok())return;
  const title='Nuestro Rincón',opt={body,icon:'icon-192.png',badge:'icon-192.png',tag:'nr-'+(tab||'x'),renotify:true,data:{tab:tab||''}};
  const fallback=()=>{try{new Notification(title,opt)}catch(e){}};
  try{
    if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(r=>r?r.showNotification(title,opt):fallback()).catch(fallback);
    else fallback();
  }catch(e){}
}
function renderNoti(){
  const b=$('#noti-btn');if(!b)return;
  if(!('Notification' in window)){b.textContent='No disponible en este navegador';b.disabled=true;return}
  if(Notification.permission==='denied'){b.textContent='🔕 Bloqueados en el navegador';b.disabled=true;return}
  b.textContent=NOTI.ok()?'🔔 Activados · tocar para desactivar':'🔔 Activar avisos';
}
$('#noti-btn').onclick=async()=>{
  if(NOTI.ok()){ls.set('nr_notif',false);renderNoti();return toast('Avisos desactivados')}
  let p=Notification.permission;
  if(p!=='granted'){try{p=await Notification.requestPermission()}catch(e){}}
  if(p==='granted'){ls.set('nr_notif',true);toast('Avisos activados 🔔')}
  renderNoti();
};
renderNoti();
try{if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='goTab'&&e.data.tab)goTab(e.data.tab)})}catch(e){}

/* === ESCRIBIENDO... === */
let typAt=0;
function typingOk(){return document.visibilityState==='visible'&&navigator.onLine&&db&&auth&&auth.currentUser&&room&&me&&me.slot&&me.name}
function sendTyping(){
  if(!typingOk())return;
  const now=Date.now();if(now-typAt<3000)return;typAt=now;
  setDoc(doc(db,'rooms',room,'people',me.slot),{typing:now},{merge:true}).catch(()=>{});
}
function stopTyping(){
  if(!typAt)return;typAt=0;
  if(typingOk())setDoc(doc(db,'rooms',room,'people',me.slot),{typing:0},{merge:true}).catch(()=>{});
}
['#in-note','#in-q','#in-jar'].forEach(s=>{
  const i=$(s);if(!i)return;
  i.addEventListener('input',()=>{if(i.value.trim())sendTyping();else stopTyping()});
  i.addEventListener('blur',stopTyping);
  if(i.form)i.form.addEventListener('submit',stopTyping);
});

document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'){beat();refreshClock();pacActive=$('#s-games').classList.contains('on')&&$('#gp-pacman').classList.contains('on')}
  else pacActive=false;
});
addEventListener('online',()=>{networkOnline=true;updateConnectionLabel()});
addEventListener('offline',()=>{networkOnline=false;updateConnectionLabel();toast('Sin internet 📥')});
setInterval(tick,1000);setInterval(refreshClock,60000);

invited=clean(location.hash);room=clean(location.hash)||clean(ls.get('nr_room'))||newCode();
ls.set('nr_room',room);try{history.replaceState(null,'','#'+room)}catch(e){}
me=ls.get('nr_me');renderAll();if(!me)welStep(1);

(async()=>{
  try{
    const app=initializeApp(firebaseConfig);
    try{db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})})}
    catch(e){const {getFirestore}=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js');db=getFirestore(app)}
    auth=getAuth(app);
    onAuthStateChanged(auth,user=>{
      if(user){
        // No abrir automáticamente una sala recibida por enlace antes de que
        // la persona elija unirse. Así puede crear una sala propia sin cargar
        // ni mostrar datos de la sala que venía en el enlace.
        if(me)listenRoom(room);
        updateConnectionLabel();setTimeout(beat,1500);
        if(!me)welStep(2);
      }
      else if(!me)welStep(1);
      else if(navigator.onLine){signInAnonymously(auth).catch(()=>$('#conn').textContent='Sin conexión')}
      else{$('#conn').textContent='Sin internet'}
    });
  }catch(e){$('#conn').textContent='Error de conexión';console.error(e)}
})();

/* Al abrir la app: pantalla de carga breve (mínimo ~1,5 s desde que se abrió) */
splashHide(Math.max(0,1500-performance.now()));
