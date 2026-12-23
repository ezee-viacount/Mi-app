import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,signInAnonymously,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,linkWithPopup,linkWithRedirect,getRedirectResult,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendPasswordResetEmail} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,collection,setDoc,addDoc,updateDoc,deleteDoc,onSnapshot,query,orderBy,increment,deleteField,getDoc,serverTimestamp,arrayUnion} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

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
function nrConfirm(msg){return new Promise(res=>{
  const bg=el('div','nr-dlg'),box=el('div','nr-box'),row=el('div','nr-btns'),no=el('button','btn ghost','Cancelar'),si=el('button','btn',/borr|elimin|quit/i.test(msg)?'Sí, borrar':'Sí');
  box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');no.type=si.type='button';
  const end=v=>{bg.remove();res(v)};no.onclick=()=>end(false);si.onclick=()=>end(true);bg.onclick=e=>{if(e.target===bg)end(false)};
  row.append(no,si);box.append(el('div','nr-ico','💔'),el('p','',msg),row);bg.appendChild(box);document.body.appendChild(bg);no.focus();
})}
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
    if(me&&n.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=async()=>{if(await nrConfirm('¿Borrar esta nota?'))deleteDoc(doc(db,'rooms',room,'notes',n.id)).catch(()=>toast('No se pudo borrar'))};d.appendChild(x)}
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
    if(i.ev){const x=el('button','','🗑');x.type='button';x.onclick=async()=>{if(await nrConfirm('¿Borrar "'+i.title+'"?'))deleteDoc(doc(db,'rooms',room,'events',i.id)).catch(()=>toast('No se pudo borrar'))};acts.appendChild(x)}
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
    if(me&&c.slot===me.slot){const del=el('button','btn sm ghost','Eliminar');del.type='button';del.style.marginTop='8px';del.onclick=async()=>{if(await nrConfirm('¿Eliminar esta cápsula?'))deleteDoc(doc(db,'rooms',room,'capsules',c.id)).catch(()=>toast('No se pudo eliminar'))};card.appendChild(del)}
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
    if(me&&item.slot===me.slot){const del=el('button','btn sm ghost','Eliminar');del.type='button';del.style.float='right';del.onclick=async()=>{if(await nrConfirm('¿Eliminar este enlace?'))deleteDoc(doc(db,'rooms',room,'links',item.id)).catch(()=>toast('No se pudo eliminar'))};card.appendChild(del)}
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

function listenRoomRaw(targetRoom){
  clearRoomListeners();if(!db||!targetRoom)return;
  const bad=()=>$('#conn').textContent=networkOnline?'Sin sincronización':'● Sin internet';
  unsubs.push(onSnapshot(collection(db,'rooms',targetRoom,'people'),{includeMetadataChanges:true},s=>{
    const nextPeople={};
    s.docs.forEach(x=>{
      const v=x.data(),old=first[x.id],oldT=firstT[x.id];
      if(started&&old!==undefined&&me&&x.id!==me.slot&&(v.hugs||0)>old&&notiPref('home')){hearts();buzz();toast('🤗 '+(v.name||'Tu pareja')+' te envió un abrazo');sysNotify('🤗 '+(v.name||'Tu pareja')+' te envió un abrazo','home')}
      if(started&&oldT!==undefined&&me&&x.id!==me.slot&&(v.thinks||0)>oldT&&notiPref('home')){buzz();toast('💭 '+(v.name||'Tu pareja')+' piensa en ti');sysNotify('💭 '+(v.name||'Tu pareja')+' piensa en ti','home')}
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
  $('#modal').classList.add('hide');document.body.classList.remove('lock');document.documentElement.classList.remove('nr-gate','nr-boot');renderAll();
  const saved=await patchMe({name:n,slot:me.slot,joinedAt:Date.now()});
  if(saved&&prevSlot&&prevSlot!==me.slot){try{await deleteDoc(doc(db,'rooms',room,'people',prevSlot))}catch(e){console.error(e);toast('El perfil se actualizó, pero no se pudo liberar el lugar anterior')}}
};
$('#edit-me').onclick=()=>openModal(room);

// ---- Bienvenida: inicio de sesión + crear/unirse a sala ----
let invited='';const wel=$('#welcome');
function welStep(n){document.documentElement.classList.add('nr-gate');wel.classList.remove('hide');document.body.classList.add('lock');$('#w1').classList.toggle('hide',n!==1);$('#w2').classList.toggle('hide',n!==2);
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


/* === ACCESO A LA SALA: solo sus dos integrantes (la protección real está en las reglas de Firestore) === */
let memberTok=0,memberList=[];
async function ensureMember(code){
  const u=auth&&auth.currentUser;if(!db||!u)return 'offline';
  const ref=doc(db,'rooms',code),mine='nr_mem_'+code;
  try{
    const s=await getDoc(ref);
    if(!s.exists()){await setDoc(ref,{members:[u.uid],createdAt:serverTimestamp(),v:1});memberList=[u.uid];ls.set(mine,u.uid);return 'ok'}
    const m=Array.isArray(s.data().members)?s.data().members:[];memberList=m;
    if(m.includes(u.uid)){ls.set(mine,u.uid);return 'ok'}
    if(m.length<2){await updateDoc(ref,{members:arrayUnion(u.uid)});memberList=[...m,u.uid];ls.set(mine,u.uid);return 'ok'}
    return 'full';
  }catch(e){
    if(e&&e.code==='permission-denied'){
      try{await updateDoc(ref,{members:arrayUnion(u.uid)});memberList=[u.uid];ls.set(mine,u.uid);return 'ok'}
      catch(e2){return (e2&&e2.code==='permission-denied')?'full':'offline'}
    }
    return ls.get(mine)===u.uid?'ok':'offline';
  }
}
function roomBlocked(){
  clearRoomListeners();renderAll();$('#conn').textContent='🔒 Sin acceso';
  try{welStep(2);$('#w-hint').textContent='No tienes acceso a esa sala: ya tiene sus dos integrantes (o falta publicar las reglas nuevas de Firestore). Crea una sala nueva o usa otro código.'}catch(e){}
  toast('🔒 No tienes acceso a esa sala');
}
function watchMembers(code,tok){
  try{unsubs.push(onSnapshot(doc(db,'rooms',code),s=>{
    if(tok!==memberTok||!s.exists())return;
    const m=Array.isArray(s.data().members)?s.data().members:[];memberList=m;const u=auth&&auth.currentUser;
    if(u&&m.length&&!m.includes(u.uid)){roomBlocked();return}
    refreshAcct();
  },()=>{}))}catch(e){}
}
async function listenRoom(targetRoom){
  const tok=++memberTok;clearRoomListeners();if(!db||!targetRoom)return;
  const r=await ensureMember(targetRoom);
  if(tok!==memberTok||targetRoom!==room)return;
  if(r==='ok'){listenRoomRaw(targetRoom);watchMembers(targetRoom,tok)}
  else if(r==='full')roomBlocked();
  else $('#conn').textContent=networkOnline?'Sin sincronización':'● Sin internet';
  refreshAcct();
}
function refreshAcct(){
  const i=$('#acct-info');if(!i)return;const u=auth&&auth.currentUser;
  if(!u){i.textContent='Sin sesión iniciada.';return}
  const prov=u.providerData.map(p=>p.providerId);
  i.textContent=u.isAnonymous?'Tu sesión no tiene cuenta: si borras los datos del navegador o cambias de teléfono, perderás el acceso a tu sala. Vincúlala con Google para no perderla.':'Sesión protegida con '+(prov.includes('google.com')?'Google':'correo')+(u.email?' ('+u.email+')':'')+'.';
  $('#acct-google').classList.toggle('hide',!u.isAnonymous);
  $('#acct-members').textContent=memberList.length?'Integrantes autorizados de la sala: '+memberList.length+' de 2.':'';
}
function googleLinkError(e){
  const c=e&&e.code||'error-desconocido';
  console.error('Error al vincular Google:',e);
  if(c==='auth/popup-closed-by-user'||c==='auth/cancelled-popup-request')return;
  if(c==='auth/unauthorized-domain'){
    const host=location.hostname||'(dominio no disponible)';
    const msg='Firebase bloqueó el inicio de sesión porque este dominio no está autorizado.\n\n1. Abre Firebase Console.\n2. Entra en Authentication → Settings → Authorized domains.\n3. Pulsa Add domain y agrega el dominio exacto.\n4. Vuelve a Nuestro Rincón e inténtalo otra vez.\n\nProyecto: proyecto-app-19c19\nConfiguración: https://console.firebase.google.com/project/proyecto-app-19c19/authentication/settings';
    toast('Falta autorizar el dominio: '+host);
    setTimeout(()=>{
      try{prompt('Copia este dominio y agrégalo en Firebase → Authentication → Settings → Authorized domains:',host)}catch(_e){}
      try{alert(msg)}catch(_e){}
    },80);
    return;
  }
  const m={
    'auth/credential-already-in-use':'Esa cuenta de Google ya está vinculada a otro acceso. No cambié tu sala ni tus datos.',
    'auth/provider-already-linked':'Esta sesión ya está vinculada con Google.',
    'auth/operation-not-allowed':'Activa el proveedor Google en Firebase Authentication.',
    'auth/auth-domain-config-required':'Revisa el authDomain de la configuración de Firebase.',
    'auth/popup-blocked':'El navegador bloqueó la ventana. Se intentará vincular mediante redirección.',
    'auth/operation-not-supported-in-this-environment':'Abre la app desde un dominio HTTPS para vincular Google.',
    'auth/web-storage-unsupported':'El navegador bloqueó el almacenamiento necesario para iniciar sesión.',
    'auth/network-request-failed':'No hay conexión. Comprueba internet y vuelve a intentarlo.',
    'auth/too-many-requests':'Firebase limitó temporalmente los intentos. Prueba más tarde.'
  };
  toast(m[c]||('No se pudo vincular la cuenta ('+c+'). Revisa la configuración de Firebase.'));
}
$('#acct-google').onclick=async()=>{
  const u=auth&&auth.currentUser;if(!u)return;
  const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
  const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  try{
    if(mobile){await linkWithRedirect(u,provider);return}
    await linkWithPopup(u,provider);
    toast('Cuenta vinculada con Google ✅');refreshAcct();
  }catch(e){
    if(e&&e.code==='auth/popup-blocked'){
      try{await linkWithRedirect(u,provider);return}catch(er){googleLinkError(er);return}
    }
    googleLinkError(e);
  }
};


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
    const d=ch.doc.data();if(!me||mine(d)||!notiPref(tab))return;
    if(curTab===tab&&document.visibilityState==='visible')return;
    toast(msg(d));sysNotify(msg(d),tab);buzz();badgeN[tab]=(badgeN[tab]||0)+1;setBadge(tab,badgeN[tab]);
  });
}
function goTab(t){
  curTab=t;badgeN[t]=0;setBadge(t,0);
  document.querySelectorAll('nav button').forEach(x=>{x.classList.toggle('on',x.dataset.t===t);x.setAttribute('aria-current',x.dataset.t===t?'page':'false')});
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
['memotest','secuencia','ttt','reflejos','buscaminas','g2048','snake','brk','flappy','inv','pong','tetris','pacman','sopa','ahorcado','wordle','quiz'].forEach(g=>{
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

/* === 5. COMECORAZONES (laberinto clásico largo, túneles, cuenta regresiva y menús) === */
(()=>{
  const panel=$('#gp-pacman'),stage=$('#pac-stage'),cv=$('#pac-canvas');if(!cv||!stage||!panel)return;
  const c=cv.getContext('2d'),mz=document.createElement('canvas');
  const BASE=['############################','#............##............#','#.####.#####.##.#####.####.#','#o####.#####.##.#####.####o#','#.####.#####.##.#####.####.#',
    '#..........................#','#.####.##.########.##.####.#','#.####.##.########.##.####.#','#......##....##....##......#','######.##### ## #####.######',
    '     #.##### ## #####.#     ','     #.##          ##.#     ','     #.## ###--### ##.#     ','######.## #      # ##.######','      .   #      #   .      ',
    '######.## #      # ##.######','     #.## ######## ##.#     ','     #.##          ##.#     ','     #.## ######## ##.#     ','######.## ######## ##.######',
    '#............##............#','#.####.#####.##.#####.####.#','#.####.#####.##.#####.####.#','#o..##.......  .......##..o#','###.##.##.########.##.##.###',
    '###.##.##.########.##.##.###','#......##....##....##......#','#.##########.##.##########.#','#.##########.##.##########.#','#..........................#','############################'];
  /* se alarga el laberinto original: pilares más altos y dos bandas de pasillos extra */
  const R=BASE.slice();R.splice(29,0,R[28],R[28]);R.splice(27,0,R[24],R[25],R[26]);R.splice(9,0,R[5],R[6],R[7],R[8]);R.splice(5,0,R[4],R[4]);
  const rows=R.length,cols=28,G0=R.map(r=>[...r]);
  let D0=0;G0.forEach((r,y)=>{if(r[13]==='-')D0=y});
  for(let y=D0+1;y<=D0+3;y++)for(let x=11;x<=16;x++)G0[y][x]='h';
  const DIRL=[[0,-1],[-1,0],[0,1],[1,0]];
  const wx=x=>x<0?x+cols:x>=cols?x-cols:x;
  {const seen=new Set(['13,'+(D0-1)]),q=[[13,D0-1]];
   for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of DIRL){const nx=wx(x+dx),ny=y+dy;if(ny<0||ny>=rows)continue;const k=G0[ny][nx];
     if((k==='.'||k==='o'||k===' ')&&!seen.has(nx+','+ny)){seen.add(nx+','+ny);q.push([nx,ny])}}}
   G0.forEach((r,y)=>r.forEach((k,x)=>{if(k===' '&&!seen.has(x+','+y))G0[y][x]='v'}))}
  let G=G0.map(r=>r.slice());
  const ch=(x,y)=>y<0||y>=rows?'#':G[y][wx(x)];
  const okP=(x,y)=>{const k=ch(x,y);return k==='.'||k==='o'||k===' '};
  const okG=(x,y,h)=>{const k=ch(x,y);return k==='.'||k==='o'||k===' '||(h&&(k==='-'||k==='h'))};
  function bfs(tx,ty){const d=Array.from({length:rows},()=>Array(cols).fill(1e9)),q=[[tx,ty]];d[ty][tx]=0;
    for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of DIRL){const nx=wx(x+dx),ny=y+dy;if(ny<0||ny>=rows)continue;if(okG(nx,ny,true)&&d[ny][nx]>d[y][x]+1){d[ny][nx]=d[y][x]+1;q.push([nx,ny])}}}return d}
  const DEX=bfs(13,D0-1),DHM=bfs(13,D0+2);
  const STARTS=[];G0.forEach((r,y)=>r.forEach((k,x)=>{if((k==='.'||k==='o'||k===' ')&&DEX[y][x]>=20&&DEX[y][x]<1e9&&y!==D0+2)STARTS.push([x,y])}));
  if(!STARTS.length)STARTS.push([13,rows-3]);
  const GH=[{n:'Blinky',col:'#ff2d2d',cor:[cols-3,-3]},{n:'Pinky',col:'#ffb8ff',cor:[2,-3]},{n:'Inky',col:'#2de2ff',cor:[cols-1,rows+2]},{n:'Clyde',col:'#ffb347',cor:[0,rows+2]}];
  const FR=[['🍒',100],['🍓',300],['🍊',500],['🍎',700],['🍇',1000],['🔔',2000],['🔑',5000]];
  const WAVES=[7,20,7,20,5,20,5,1e9];
  const pSp=()=>Math.min(6.6,5.6+level*.08),gSp=()=>Math.min(6.2,4.9+level*.2),fSp=()=>Math.min(4.2,3.1+level*.07),frT=()=>Math.max(1.5,7-level*.75);
  let T=12,dpr=1,P,want=null,lastDir=[-1,0],ghosts=[],score=0,lives=3,level=1,best=ls.get('nr_pac_best')||0,st='menu',readyT=0,rb=9,dieT=0,winT=0,freeze=0,
      frightT=0,mult=1,modeT=0,wave=0,fruit=null,eaten=0,left=0,t=0,mouth=0,waka=0,pops=[],btns=[],last=0,wasActive=false,extra=false,newRec=false,sw=null;
  const isFS=()=>panel.classList.contains('gfs');
  const OFF=()=>T*2.4,CH=()=>(rows+4.2)*T;
  function newMaze(){G=G0.map(r=>r.slice());left=0;G.forEach(r=>r.forEach(k=>{if(k==='.'||k==='o')left++}));eaten=0;fruit=null}
  function addScore(n){score+=n;if(score>best){best=score;newRec=true;ls.set('nr_pac_best',best)}if(!extra&&score>=10000){extra=true;lives++;SND.play('levelup')}}
  function placeActors(){
    const s=STARTS[Math.floor(Math.random()*STARTS.length)];P={x:s[0],y:s[1],dx:0,dy:0,p:0};
    const free=DIRL.filter(([dx,dy])=>okP(P.x+dx,P.y+dy));want=free.length?free[Math.floor(Math.random()*free.length)]:null;if(want)lastDir=want;
    const f=Math.max(.45,1-level*.07),rel=[0,.7,3.6,6.6].map(v=>v*f);
    ghosts=GH.map((g,i)=>{const o={...g,k:i,f:false,rev:false,dx:0,dy:0,p:0,rel:rel[i],state:'house',x:[13,13,11,16][i],y:D0+2};
      if(i===0){o.state='normal';o.y=D0-1;o.dx=-1}return o});
    frightT=0;mult=1;modeT=0;wave=0;pops=[];freeze=0;
  }
  function startReady(){st='ready';readyT=3.6;rb=9;SND.play('swoosh')}
  function startGame(){score=0;lives=3;level=1;extra=false;newRec=false;newMaze();placeActors();if(!isFS())setGFS(panel,true);startReady()}
  function nextLevel(){level++;newMaze();placeActors();startReady()}
  function toMenu(){st='menu';if(isFS())setGFS(panel,false)}
  /* ---- movimiento ---- */
  function adv(e,d,arrive){
    let guard=0;
    while(d>0&&guard++<8){
      if(!e.dx&&!e.dy){arrive(e);if(!e.dx&&!e.dy)return;continue}
      const need=1-e.p;if(d<need){e.p+=d;return}
      d-=need;e.x=wx(e.x+e.dx);e.y+=e.dy;e.p=0;arrive(e);
    }
  }
  function eatAt(x,y){
    const k=G[y][x];if(k!=='.'&&k!=='o')return;G[y][x]=' ';left--;eaten++;
    if(k==='o'){addScore(50);SND.play('power');frightT=frT();mult=1;ghosts.forEach(g=>{if(g.state==='normal'||g.state==='leaving'){g.f=true;if(g.state==='normal')g.rev=true}})}
    else{addScore(10);waka^=1;SND.tone(waka?240:190,.05,'square',.045)}
    if((eaten===70||eaten===170)&&!fruit)fruit={t:9.5};
    if(left<=0){st='win';winT=0;SND.tone(400,.4,'triangle',.1,0,900)}
  }
  function pacArrive(e){
    eatAt(e.x,e.y);
    if(want&&okP(e.x+want[0],e.y+want[1])){e.dx=want[0];e.dy=want[1];lastDir=want}
    else if(!(e.dx||e.dy)||!okP(e.x+e.dx,e.y+e.dy)){e.dx=0;e.dy=0}
  }
  function assist(){
    if(!want||!(P.dx||P.dy))return;
    if(want[0]===-P.dx&&want[1]===-P.dy&&P.p>0){P.x=wx(P.x+P.dx);P.y+=P.dy;P.p=1-P.p;P.dx=-P.dx;P.dy=-P.dy;lastDir=want}
    else if(want[0]*P.dx+want[1]*P.dy===0&&P.p>0&&P.p<=.4&&okP(P.x+want[0],P.y+want[1])){P.p=0;P.dx=want[0];P.dy=want[1];lastDir=want}
  }
  function target(g){
    if(scatter())return g.cor;
    const d=(P.dx||P.dy)?[P.dx,P.dy]:lastDir;
    if(g.k===0)return [P.x,P.y];
    if(g.k===1)return [P.x+d[0]*4,P.y+d[1]*4];
    if(g.k===2){const b=ghosts[0],tx=P.x+d[0]*2,ty=P.y+d[1]*2;return [b.x+(tx-b.x)*2,b.y+(ty-b.y)*2]}
    return ((g.x-P.x)**2+(g.y-P.y)**2>64)?[P.x,P.y]:g.cor;
  }
  const scatter=()=>wave%2===0;
  function stepMap(g,D){
    let best=null,bd=1e9;
    for(const [dx,dy] of DIRL){const nx=wx(g.x+dx),ny=g.y+dy;if(ny<0||ny>=rows||!okG(nx,ny,true))continue;if(D[ny][nx]<bd){bd=D[ny][nx];best=[dx,dy]}}
    if(best){g.dx=best[0];g.dy=best[1]}
  }
  function gArrive(g){
    if(g.state==='leaving'){
      if(DEX[g.y][g.x]===0){g.state='normal';g.dx=Math.random()<.5?-1:1;g.dy=0;return}
      stepMap(g,DEX);return}
    if(g.state==='eyes'){
      if(DHM[g.y][g.x]===0){g.state='leaving';g.f=false;stepMap(g,DEX);return}
      stepMap(g,DHM);return}
    if(g.rev){g.rev=false;if(g.dx||g.dy){const rx=-g.dx,ry=-g.dy;if(okG(g.x+rx,g.y+ry,false)){g.dx=rx;g.dy=ry;return}}}
    const opts=DIRL.filter(([dx,dy])=>!(dx===-g.dx&&dy===-g.dy&&(g.dx||g.dy))&&okG(g.x+dx,g.y+dy,false));
    if(!opts.length){g.dx=-g.dx||1;g.dy=-g.dy;return}
    let b=opts[0];
    if(g.f)b=opts[Math.floor(Math.random()*opts.length)];
    else{const tg=target(g);let bd=1e9;for(const o of opts){const d=(g.x+o[0]-tg[0])**2+(g.y+o[1]-tg[1])**2;if(d<bd){bd=d;b=o}}}
    g.dx=b[0];g.dy=b[1];
  }
  const inTunnel=g=>g.y===D0+2&&(g.x<6||g.x>cols-7);
  const gpos=g=>[g.x+g.dx*g.p,g.y+g.dy*g.p];
  function die(){st='dying';dieT=0;SND.tone(520,1.1,'sawtooth',.1,0,70);buzz()}
  function update(dt){
    t+=dt;pops.forEach(p=>p.t+=dt);pops=pops.filter(p=>p.t<1);
    if(st==='ready'){
      readyT-=dt;const n=Math.ceil(readyT-.6);
      if(n>0&&n<=3&&n!==rb){rb=n;SND.tone(500+(3-n)*120,.12,'square',.08)}
      else if(readyT<=.6&&rb!==0){rb=0;SND.tone(1040,.25,'square',.09)}
      if(readyT<=0)st='play';return}
    if(st==='dying'){dieT+=dt;if(dieT>1.7){lives--;if(lives>0){placeActors();startReady()}else{st='over';SND.play('lose');if(window.nrCheck)window.nrCheck()}}return}
    if(st==='win'){winT+=dt;if(winT>1.7){st='winmenu';SND.play('win');if(window.nrCheck)window.nrCheck()}return}
    if(st!=='play')return;
    if(freeze>0){freeze-=dt;return}
    if(frightT>0){frightT-=dt;if(frightT<=0){ghosts.forEach(g=>g.f=false);mult=1}}
    else{modeT+=dt;if(modeT>=WAVES[Math.min(wave,WAVES.length-1)]*Math.max(.5,1-level*.05)){modeT=0;wave++;ghosts.forEach(g=>{if(g.state==='normal')g.rev=true})}}
    assist();const sp=pSp()*(frightT>0?1.1:1);adv(P,sp*dt,pacArrive);mouth+=sp*dt*1.7;
    if(st!=='play')return;
    for(const g of ghosts){
      if(g.state==='house'){g.rel-=dt;if(g.rel<=0)g.state='leaving';continue}
      const s=g.state==='eyes'?15:g.f?fSp():(inTunnel(g)?3.6:gSp());adv(g,s*dt,gArrive);
    }
    const [px,py]=gpos(P);
    for(const g of ghosts){
      if(g.state==='house'||g.state==='eyes')continue;
      const [gx,gy]=gpos(g);let dx=Math.abs(gx-px);dx=Math.min(dx,cols-dx);
      if(dx*dx+(gy-py)**2<.36){
        if(g.f){addScore(200*mult);pops.push({x:gx,y:gy,txt:String(200*mult),t:0});mult*=2;g.state='eyes';g.f=false;freeze=.35;SND.tone(320,.16,'square',.1,0,1000);break}
        else{die();return}
      }
    }
    if(fruit){fruit.t-=dt;if(fruit.t<=0)fruit=null;else if(P.y===D0+5&&(P.x===13||P.x===14)&&P.p<.5){const f=FR[Math.min(level-1,FR.length-1)];addScore(f[1]);pops.push({x:13.5,y:D0+5,txt:String(f[1]),t:0});fruit=null;SND.play('coin')}}
  }
  /* ---- dibujo ---- */
  function buildMaze(){
    mz.width=cv.width;mz.height=cv.height;const m=mz.getContext('2d');m.setTransform(dpr,0,0,dpr,0,0);const oy=OFF();
    const bg=m.createLinearGradient(0,0,0,CH());bg.addColorStop(0,'#070b2c');bg.addColorStop(.52,'#10154a');bg.addColorStop(1,'#080d30');m.fillStyle=bg;m.fillRect(0,0,cols*T,CH());
    m.fillStyle='rgba(92,115,255,.035)';for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if((x+y)%2===0)m.fillRect(x*T,oy+y*T,T,T);
    const wall=m.createLinearGradient(0,oy,0,oy+T);wall.addColorStop(0,'#3549cf');wall.addColorStop(.48,'#2635a3');wall.addColorStop(1,'#172268');
    G0.forEach((r,y)=>r.forEach((k,x)=>{if(k!=='#')return;const px=x*T+T*.07,py=oy+y*T+T*.07,sz=T*.86;
      rrPath(m,px,py,sz,sz,T*.2);m.fillStyle=wall;m.shadowColor='#536dff';m.shadowBlur=T*.32;m.fill();m.shadowBlur=0;
      m.strokeStyle='rgba(166,190,255,.55)';m.lineWidth=Math.max(.7,T*.045);m.stroke();
      m.strokeStyle='rgba(5,10,45,.6)';m.lineWidth=Math.max(.7,T*.035);m.beginPath();m.moveTo(px+T*.2,py+sz-T*.12);m.lineTo(px+sz-T*.2,py+sz-T*.12);m.stroke();
    }));
    m.lineWidth=Math.max(1.7,T*.12);m.lineCap='round';m.strokeStyle='#7185ff';m.shadowColor='#536dff';m.shadowBlur=T*.55;
    const w=(x,y)=>y<0||y>=rows||x<0||x>=cols||G0[y][x]==='#';m.beginPath();
    G0.forEach((r,y)=>r.forEach((k,x)=>{if(k!=='#')return;const X=x*T,Y=oy+y*T;
      if(!w(x,y-1)){m.moveTo(X,Y);m.lineTo(X+T,Y)}if(!w(x,y+1)){m.moveTo(X,Y+T);m.lineTo(X+T,Y+T)}
      if(!w(x-1,y)){m.moveTo(X,Y);m.lineTo(X,Y+T)}if(!w(x+1,y)){m.moveTo(X+T,Y);m.lineTo(X+T,Y+T)}}));
    m.stroke();m.strokeStyle='#ffb8ff';m.shadowColor='#ffb8ff';m.lineWidth=Math.max(2,T*.2);m.beginPath();m.moveTo(13*T,oy+D0*T+T/2);m.lineTo(15*T,oy+D0*T+T/2);m.stroke();
  }
  function resize(){
    let aw,ah;const stg=getComputedStyle(stage),px=(parseFloat(stg.paddingLeft)||0)+(parseFloat(stg.paddingRight)||0),py=(parseFloat(stg.paddingTop)||0)+(parseFloat(stg.paddingBottom)||0);
    if(isFS()){aw=Math.max(1,stage.clientWidth-px);ah=Math.max(1,stage.clientHeight-py)}
    else{aw=Math.max(1,stage.clientWidth-px);ah=Math.max(380,innerHeight*.74-py)}
    if(aw<50||ah<50){aw=Math.max(1,innerWidth-px);ah=Math.max(1,innerHeight*.8-py)}
    T=Math.max(6,Math.min(aw/cols,ah/(rows+4.2)));dpr=Math.min(window.devicePixelRatio||1,2.5);
    cv.width=Math.round(cols*T*dpr);cv.height=Math.round(CH()*dpr);cv.style.width=(cols*T)+'px';cv.style.height=CH()+'px';buildMaze();
  }
  const XY=(x,y)=>[x*T+T/2,OFF()+y*T+T/2];
  function drawPac(x,y,dir,m,sc){
    const [cx,cy]=XY(x,y),r=T*.47*sc,a=Math.atan2(dir[1],dir[0]);
    const skin=c.createRadialGradient(cx-r*.35,cy-r*.42,r*.04,cx,cy,r*1.18);skin.addColorStop(0,'#fff9a6');skin.addColorStop(.42,'#ffe600');skin.addColorStop(1,'#ffad00');
    c.save();c.fillStyle=skin;c.shadowColor='#ffe600';c.shadowBlur=T*.45;
    c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,r,a+m,a+Math.PI*2-m);c.closePath();c.fill();c.shadowBlur=0;
    const ex=cx+Math.cos(a-Math.PI/2)*r*.38+Math.cos(a)*r*.12,ey=cy+Math.sin(a-Math.PI/2)*r*.38+Math.sin(a)*r*.12;
    c.fillStyle='#342400';c.beginPath();c.arc(ex,ey,Math.max(1.1,T*.075),0,Math.PI*2);c.fill();
    c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(ex-T*.025,ey-T*.025,Math.max(.5,T*.025),0,Math.PI*2);c.fill();c.restore();
  }
  function drawGhost(g,x,y){
    const [cx,cy]=XY(x,y),r=T*.47,fl=g.f&&frightT<2&&Math.floor(t*6)%2===0;
    if(g.state!=='eyes'){
      c.save();c.shadowColor=g.f?'#5577ff':g.col;c.shadowBlur=T*.28;
      const body=c.createLinearGradient(cx,cy-r,cx,cy+r);body.addColorStop(0,g.f?(fl?'#fff':'#8298ff'):g.col);body.addColorStop(.65,g.f?'#283fd0':g.col);body.addColorStop(1,'#11194e');
      c.fillStyle=body;c.beginPath();c.arc(cx,cy-r*.1,r,Math.PI,0);c.lineTo(cx+r,cy+r*.95);
      for(let i=1;i<=6;i++)c.lineTo(cx+r-i*(r/3),cy+r*.95-(i%2?r*.3:0));c.closePath();c.fill();
      c.shadowBlur=0;c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=Math.max(.7,T*.045);c.stroke();
      c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.ellipse(cx-r*.33,cy-r*.48,r*.2,r*.11,-.4,0,Math.PI*2);c.fill();c.restore();
    }
    if(g.f&&g.state!=='eyes'){c.fillStyle=fl?'#f33':'#ffd1d1';[-1,1].forEach(s=>{c.beginPath();c.arc(cx+s*r*.35,cy-r*.2,r*.13,0,7);c.fill()});
      c.strokeStyle=c.fillStyle;c.lineWidth=T*.08;c.beginPath();for(let i=0;i<=4;i++)c.lineTo(cx-r*.6+i*r*.3,cy+r*.45+(i%2?-r*.12:0));c.stroke();return}
    const d=(g.dx||g.dy)?[g.dx,g.dy]:[0,1];
    [-1,1].forEach(s=>{const ex=cx+s*r*.38,ey=cy-r*.2;c.fillStyle='#fff';c.beginPath();c.ellipse(ex,ey,r*.27,r*.36,0,0,7);c.fill();c.fillStyle='#1b3cff';c.beginPath();c.arc(ex+d[0]*r*.13,ey+d[1]*r*.16,r*.15,0,7);c.fill()});
  }
  function dot(x,y,rad,col){const [cx,cy]=XY(x,y);c.save();c.shadowColor=col;c.shadowBlur=rad*2.7;c.fillStyle=col;c.beginPath();c.arc(cx,cy,rad,0,Math.PI*2);c.fill();c.restore()}
  function drawFruit(x,y){
    const [cx,cy]=XY(x,y),r=T*.24;
    c.save();c.lineCap='round';c.strokeStyle='#86efac';c.lineWidth=Math.max(1.2,T*.075);c.beginPath();c.moveTo(cx-r*.25,cy-r*.1);c.quadraticCurveTo(cx-r*.1,cy-r*1.25,cx+r*.5,cy-r*1.4);c.stroke();
    c.fillStyle='#4ade80';c.beginPath();c.ellipse(cx+r*.55,cy-r*1.25,r*.38,r*.17,-.5,0,Math.PI*2);c.fill();
    const cg=c.createRadialGradient(cx-r*.35,cy-r*.45,r*.05,cx,cy,r*1.5);cg.addColorStop(0,'#ff9aa9');cg.addColorStop(.35,'#fb315f');cg.addColorStop(1,'#9f1239');c.fillStyle=cg;c.shadowColor='#fb315f';c.shadowBlur=T*.28;
    c.beginPath();c.arc(cx-r*.42,cy+r*.12,r,0,Math.PI*2);c.arc(cx+r*.48,cy+r*.2,r,0,Math.PI*2);c.fill();c.shadowBlur=0;
    c.fillStyle='rgba(255,255,255,.78)';c.beginPath();c.arc(cx-r*.68,cy-r*.08,r*.22,0,Math.PI*2);c.arc(cx+r*.22,cy,r*.2,0,Math.PI*2);c.fill();c.restore();
  }
  function withWrap(x,fn){fn(x);if(x<0)fn(x+cols);else if(x>cols-1)fn(x-cols)}
  function drawHud(){
    const W=cols*T;c.save();c.fillStyle='#fff';c.textAlign='left';c.font='700 '+T*.7+'px "Courier New",monospace';c.fillText('PUNTOS',T*.6,T*.95);
    c.font='900 '+T*1.0+'px "Courier New",monospace';c.fillStyle='#ffe600';c.fillText(String(score),T*.6,T*2.0);
    c.textAlign='center';c.fillStyle='#fff';c.font='700 '+T*.7+'px "Courier New",monospace';c.fillText('RÉCORD',W*.5,T*.95);c.font='900 '+T*1.0+'px "Courier New",monospace';c.fillText(String(Math.max(best,score)),W*.5,T*2.0);
    c.textAlign='right';c.font='700 '+T*.7+'px "Courier New",monospace';c.fillText('NIVEL '+level,W-T*3.4,T*.95);
    c.fillStyle='rgba(255,255,255,.9)';c.fillRect(W-T*2.4,T*.5,T*.55,T*1.5);c.fillRect(W-T*1.5,T*.5,T*.55,T*1.5);
    const by=OFF()+rows*T+T*.72;for(let i=0;i<Math.max(0,lives-(st==='play'||st==='ready'||st==='dying'?1:0));i++){const cx=T*1.5+i*T*1.8;c.fillStyle='#ffe600';c.beginPath();c.moveTo(cx,by);c.arc(cx,by,T*.6,.7,Math.PI*2-.7);c.closePath();c.fill()}
    c.textAlign='right';c.font=T*1.05+'px system-ui';c.fillStyle='#fff';for(let i=0;i<Math.min(level,5);i++)c.fillText(FR[Math.min(i+Math.max(0,level-5),FR.length-1)][0],W-T*.5-i*T*1.6,by+T*.56);
    c.restore();
  }
  function btn(label,y,main,act){const W=cols*T,w=W*.74,h=T*3,x=(W-w)/2;
    const g=c.createLinearGradient(0,y,0,y+h);if(main){g.addColorStop(0,'#ffe600');g.addColorStop(1,'#ffb300')}else{g.addColorStop(0,'#4655d8');g.addColorStop(1,'#2a2f8f')}
    c.fillStyle=g;rrPath(c,x,y,w,h,h*.3);c.fill();c.fillStyle=main?'#1a1200':'#fff';c.font='900 '+T*1.25+'px "Courier New",monospace';c.textAlign='center';c.fillText(label,W/2,y+h*.65);
    btns.push({x,y,w,h,act})}
  function menu(title,col,lines,bs){
    const W=cols*T,H=CH();c.fillStyle='rgba(0,0,14,.84)';c.fillRect(0,0,W,H);btns=[];
    c.textAlign='center';c.fillStyle=col;c.shadowColor=col;c.shadowBlur=T;c.font='900 '+T*2.4+'px "Courier New",monospace';
    let y=H*.16;title.split('\n').forEach(l=>{c.fillText(l,W/2,y);y+=T*2.8});c.shadowBlur=0;
    c.fillStyle='#fff';c.font='700 '+T*1.1+'px "Courier New",monospace';y+=T*.6;lines.forEach(l=>{c.fillText(l,W/2,y);y+=T*1.7});
    y=Math.max(y+T,H*.58);bs.forEach(b=>{btn(b[0],y,b[1],b[2]);y+=T*3.8});
  }
  function drawMenus(){
    const W=cols*T;btns=[];
    if(st==='menu'){
      menu('COME\nCORAZONES','#ffe600',['Desliza el dedo para moverte','Récord: '+best],[['▶ JUGAR',true,startGame]]);
      const y=OFF()+rows*T*.40,cols4=['#ff2d2d','#ffb8ff','#2de2ff','#ffb347'],x0=((t*5)%(cols+10))-4;
      drawPac(x0+.0,(y-OFF())/T,[1,0],.2+Math.abs(Math.sin(t*9))*.6,1.3);
      cols4.forEach((col,i)=>drawGhost({col,f:false,state:'normal',dx:1,dy:0},x0-2.3-i*2,(y-OFF())/T));
    }
    else if(st==='paused')menu('PAUSA','#7dd3fc',['Tu partida te espera'],[['▶ CONTINUAR',true,()=>{if(!isFS())setGFS(panel,true);startReady()}],['SALIR AL MENÚ',false,toMenu]]);
    else if(st==='over')menu('FIN DEL\nJUEGO','#ff5a5a',['Puntos: '+score,newRec?'¡NUEVO RÉCORD!':'Récord: '+best],[['↻ JUGAR OTRA VEZ',true,startGame],['SALIR',false,toMenu]]);
    else if(st==='winmenu')menu('¡NIVEL\nCOMPLETADO!','#4ade80',['Puntos: '+score,'Siguiente: nivel '+(level+1)],[['▶ SIGUIENTE NIVEL',true,nextLevel],['SALIR',false,toMenu]]);
  }
  function draw(){
    c.setTransform(dpr,0,0,dpr,0,0);const W=cols*T,H=CH();c.fillStyle='#000';c.fillRect(0,0,W,H);
    drawHud();
    if(st==='win'&&Math.floor(winT*5)%2===0){c.globalAlpha=.35;c.drawImage(mz,0,0,W,H);c.globalAlpha=1;c.save();c.filter='brightness(3)';c.drawImage(mz,0,0,W,H);c.restore()}
    else c.drawImage(mz,0,0,W,H);
    const blink=Math.floor(t*3)%2===0;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const k=G[y][x];if(k==='.')dot(x,y,T*.13,'#ffd1a0');else if(k==='o'&&blink)dot(x,y,T*.34,'#ffe3c0')}
    if(fruit){
      const [fx,fy]=XY(13.5,D0+5),fr=FR[Math.min(level-1,FR.length-1)][0];
      if(fr==='🍒')drawFruit(13.5,D0+5);
      else{c.save();c.font=T*1.45+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ff8cae';c.shadowBlur=T*.35;c.fillText(fr,fx,fy);c.restore()}
    }
    if(P&&st!=='menu'){
      if(st!=='dying'){const [px,py]=gpos(P);const dir=(P.dx||P.dy)?[P.dx,P.dy]:lastDir,m=(st==='ready')?.5:.05+Math.abs(Math.sin(mouth))*.65;
        if(st!=='over'&&st!=='winmenu')withWrap(px,x=>drawPac(x,py,dir,m,1))}
      else{const k=Math.min(1,dieT/1.3);if(k<1)drawPac(P.x+P.dx*P.p,P.y+P.dy*P.p,[0,-1],.05+k*Math.PI*.95,1)}
      if(st!=='dying'||dieT<.4)ghosts.forEach(g=>{if(st==='over'||st==='winmenu'||st==='win')return;const [gx,gy]=gpos(g),bob=g.state==='house'?Math.sin(t*8+g.k)*.12:0;withWrap(gx,x=>drawGhost(g,x,gy+bob))});
    }
    c.textAlign='center';c.font='900 '+T*.9+'px "Courier New",monospace';pops.forEach(p=>{const [x,y]=XY(p.x,p.y);c.fillStyle='#2de2ff';c.fillText(p.txt,x,y-p.t*T*2)});
    if(st==='ready'){
      const [rx,ry]=XY(13.5,D0+5);c.fillStyle='#ffe600';c.textAlign='center';c.font='900 '+T*1.3+'px "Courier New",monospace';c.fillText('¡LISTO!',rx,ry+T*.45);
      const n=Math.ceil(readyT-.6),txt=n>0?String(n):'¡YA!',[cx,cy]=XY(13.5,rows*.38);
      c.save();c.globalAlpha=.9;c.fillStyle='#ffe600';c.shadowColor='#ffe600';c.shadowBlur=T*1.5;c.font='900 '+T*(n>0?7:4.6)+'px "Courier New",monospace';c.fillText(txt,cx,cy+T*2);c.restore();
    }
    if(st!=='play'&&st!=='ready'&&st!=='dying'&&st!=='win')drawMenus();else btns=[];
  }
  /* ---- entrada: deslizar el dedo, teclado y botones del menú ---- */
  const toL=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*(cols*T)/r.width,(e.clientY-r.top)*CH()/r.height]};
  const setWant=d=>{want=d};
  cv.addEventListener('pointerdown',e=>{
    e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}
    const [x,y]=toL(e);
    if(st!=='play'&&st!=='ready'&&st!=='dying'&&st!=='win'){for(const b of btns)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){SND.play('click');b.act();return}return}
    if(y<OFF()&&x>cols*T-T*3.2&&(st==='play'||st==='ready')){st='paused';return}
    sw={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  cv.addEventListener('pointermove',e=>{
    if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))>16){setWant(Math.abs(dx)>Math.abs(dy)?[dx>0?1:-1,0]:[0,dy>0?1:-1]);sw.x=e.clientX;sw.y=e.clientY}
  });
  const endSw=e=>{if(sw&&e.pointerId===sw.id)sw=null};cv.addEventListener('pointerup',endSw);cv.addEventListener('pointercancel',endSw);
  const KD={ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowDown:[0,1],s:[0,1],S:[0,1],ArrowRight:[1,0],d:[1,0],D:[1,0]};
  addEventListener('keydown',e=>{
    if(!pacActive)return;
    if(KD[e.key]){setWant(KD[e.key]);e.preventDefault()}
    else if(e.key==='Enter'||e.key===' '){if(btns[0]){btns[0].act();e.preventDefault()}}
    else if(e.key==='p'||e.key==='P'){if(st==='play')st='paused'}
  });
  window.resizePac=resize;
  addEventListener('gfs',()=>{if(pacActive)resize()});
  addEventListener('resize',()=>{if(pacActive)resize()});
  function loop(now){
    const dt=Math.min(.05,(now-last)/1000||.016);last=now;
    if(pacActive){
      if(!wasActive)resize();
      if((st==='play'||st==='ready')&&!isFS()){st='paused'}
      update(dt);draw();
    }else if(st==='play'||st==='ready')st='paused';
    wasActive=pacActive;
    if(pacActive)requestAnimationFrame(loop);else setTimeout(()=>requestAnimationFrame(loop),250);
  }
  newMaze();placeActors();resize();requestAnimationFrame(loop);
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
    if(queue.length>=2)return;
    queue.push({x:dx,y:dy});
  }
  function interval(){return Math.max(78,158-(level-1)*10-snake.length*.65)}
  function die(){st='over';SND.play('lose');burstAt(cv,['💔','✨'],10);if(score>best){best=score;ls.set('nr_snake_best',best)}hud()}
  function step(){
    prevS=snake.map(p=>({x:p.x,y:p.y}));
    if(queue.length){const next=queue.shift();if(next.x+dir.x!==0||next.y+dir.y!==0)dir=next;}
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
    e.preventDefault();if(st==='ready'||st==='over')start();turn(k[0],k[1]);
  });
  let t0=null;
  cv.addEventListener('touchstart',e=>{const t=e.touches[0];t0=[t.clientX,t.clientY]},{passive:true});
  cv.addEventListener('touchend',e=>{
    if(!t0)return;const t=e.changedTouches[0],dx=t.clientX-t0[0],dy=t.clientY-t0[1];t0=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<20){if(st==='ready'||st==='over')start();return}
    if(st==='ready'||st==='over')start();
    if(Math.abs(dx)>Math.abs(dy))turn(dx>0?1:-1,0);else turn(0,dy>0?1:-1);
  });
  const DPAD={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  document.querySelectorAll('.snake-pad button').forEach(b=>b.addEventListener('pointerdown',e=>{
    e.preventDefault();const m=DPAD[b.dataset.d];if(st==='ready'||st==='over')start();turn(m[0],m[1]);
  }));
  $('#snake-start').onclick=()=>{if(st!=='play')start()};
  $('#snake-pause').onclick=()=>{if(st==='play')st='paused';else if(st==='paused')st='play';hud()};
  window.resizeSnake=resize;
  function loop(now){
    const dt=Math.min(50,now-last||16);last=now;t+=dt/1000;
    const active=isActive('snake');
    if(active&&!wasActive)resize();
    if(!active&&st==='play'){st='paused';acc=0;hud()}
    if(st==='play'){
      acc+=dt;const tickMs=interval();
      if(acc>=tickMs){acc-=tickMs;step();if(st!=='play')acc=0}
    }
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
      mL=false,mR=false,ebT=1,shake=0,flash=0,vx=0,src=new Set();
  const PW_T={triple:['🔱','Triple',5,'#fde047'],rapid:['⚡','Ráfaga',6,'#fb923c'],pierce:['☄️','Perforante',6,'#f472b6'],shield:['🛡️','Escudo',8,'#38bdf8'],freeze:['❄️','Hielo',4,'#a5f3fc'],bomb:['💣','Bomba',0,'#f87171'],life:['💗','Vida',0,'#fb7185']};
  let drops=[],pw={},banner=0;
  function drop(x,y,ch){if(Math.random()>ch||drops.length>1)return;const k=Math.random()<.04?'life':Object.keys(PW_T)[Math.floor(Math.random()*6)];drops.push({x,y,k})}
  function take(k){const [e,n,d]=PW_T[k];toast(e+' '+n);SND.play('coin');
    if(k==='life')lives=Math.min(5,lives+1);
    else if(k==='bomb'){al.filter(a=>a.alive).sort((a,b)=>b.y-a.y).slice(0,6).forEach(a=>{a.alive=false;score+=ROWPTS[a.r];explode(a.x,a.y,'#fb923c',10)});ebul=[];shake=.3}
    else pw[k]=d}
  const setHold=(k,v)=>{v?src.add(k):src.delete(k);hold=src.size>0};
  for(let i=0;i<70;i++)stars.push({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*.9,tw:Math.random()*6});
  function hud(){
    $('#inv-score').textContent=String(score);$('#inv-best').textContent=String(best);
    $('#inv-lives').textContent='💗'.repeat(Math.max(0,lives));$('#inv-wave').textContent=String(wave);
    $('#inv-state').textContent={ready:'Pulsa Jugar',play:'Jugando',paused:'Pausado',over:'Fin'}[st];
    $('#inv-pause').textContent=st==='paused'?'▶ Seguir':'Ⅱ Pausar';
  }
  function makeWave(){
    banner=1.8;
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
  function reset(){score=0;lives=3;wave=1;ship.x=W/2;bul=[];ebul=[];parts=[];rings=[];ufo=null;ufoT=12;fireT=0;drops=[];pw={};src.clear();hold=false;mL=false;mR=false;vx=0;makeWave();makeShields();st='ready';hud()}
  function start(){if(st==='over')reset();st='play';hud()}
  function explode(x,y,col,n){
    for(let i=0;i<Math.min(n,Math.max(0,120-parts.length));i++)parts.push({x,y,vx:(Math.random()-.5)*190,vy:(Math.random()-.5)*190,t:0,life:.45+Math.random()*.45,col});
    rings.push({x,y,r:2,t:0,life:.35,col});
  }
  function shoot(){
    if(st!=='play'||bul.length>=8||fireT>0)return;
    fireT=pw.rapid>0?.16:Math.max(.38,.46-wave*.006);
    const y=H-72;
    const p=pw.pierce>0;if(pw.triple>0)bul.push({x:ship.x-10,y,p},{x:ship.x,y,p},{x:ship.x+10,y,p});else bul.push({x:ship.x,y,p});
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
    vx+=(mv*260-vx)*Math.min(1,dt*13);ship.x+=vx*dt;
    ship.x=Math.max(22,Math.min(W-22,ship.x));
    if(parts.length<110&&Math.random()<dt*30)parts.push({x:ship.x+(Math.random()-.5)*6,y:H-22,vx:(Math.random()-.5)*20-vx*.05,vy:60+Math.random()*70,t:0,life:.34,col:Math.random()<.5?'#fb923c':'#fde047'});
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
        if(b.p&&Math.abs(b.x-a.x)<12&&Math.abs(b.y-a.y)<10){a.hp=1}
        if(Math.abs(b.x-a.x)<12&&Math.abs(b.y-a.y)<10){
          hit=true;a.hp--;
          if(a.hp<=0){a.alive=false;score+=ROWPTS[a.r]*(a.max>1?2:1);drop(a.x,a.y,.09);explode(a.x,a.y,ROWC[a.r],12);SND.play('boom')}
          else{explode(a.x,a.y,'#ffffff',5);SND.play('hit')}
          break;
        }
      }
      if(!hit&&ufo&&Math.abs(b.x-ufo.x)<18&&Math.abs(b.y-ufo.y)<10){hit=true;score+=100;drop(ufo.x,ufo.y,1);explode(ufo.x,ufo.y,'#fde047',18);ufo=null;SND.play('coin')}
      if(!hit)for(const sh of shields){if(sh.hp>0&&Math.abs(b.x-sh.x)<6&&Math.abs(b.y-sh.y)<6){sh.hp--;hit=true;break}}
      b.dead=hit&&!(b.p&&!(boss&&Math.abs(b.x-boss.x)<34&&Math.abs(b.y-boss.y)<16));
    }
    bul=bul.filter(b=>!b.dead);
    stepT+=pw.freeze>0?0:dt;
    for(const k in pw)pw[k]=Math.max(0,pw[k]-dt);banner-=dt;
    drops.forEach(d=>{d.y+=95*dt;if(Math.abs(d.x-ship.x)<22&&Math.abs(d.y-(H-40))<22){d.got=true;take(d.k)}});drops=drops.filter(d=>!d.got&&d.y<H+15);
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
    ebT-=pw.freeze>0?0:dt;
    if(ebT<=0){
      ebT=Math.max(.4,1.2-wave*.12);
      const cols={};al.forEach(a=>{if(!a.alive)return;const k=Math.round(a.x);if(!cols[k]||a.y>cols[k].y)cols[k]=a});
      const list=Object.values(cols);
      if(list.length){const sh=list[Math.floor(Math.random()*list.length)];ebul.push({x:sh.x,y:sh.y+10})}
    }
    for(const b of ebul){
      if(Math.abs(b.x-ship.x)<16&&Math.abs(b.y-(H-40))<14){b.dead=true;if(pw.shield>0){explode(b.x,b.y,'#38bdf8',6);continue}hitShip();if(st!=='play')return;continue}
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
    c.save();c.translate(x,y);c.shadowColor=col;c.shadowBlur=tank?15:9;
    c.strokeStyle=col;c.lineWidth=2.2;c.lineCap='round';
    const leg=f?[-1,1]:[1,-1];
    c.beginPath();c.moveTo(-7,6);c.lineTo(-10,10+leg[0]);c.moveTo(7,6);c.lineTo(10,10+leg[1]);c.stroke();
    const g=c.createLinearGradient(0,-9,0,9);g.addColorStop(0,'#fff');g.addColorStop(.2,col);g.addColorStop(1,tank?'#4338ca':'#312e81');
    c.fillStyle=g;c.beginPath();c.moveTo(-13,-2);c.quadraticCurveTo(-15,-9,-7,-9);c.lineTo(-4,-11);c.lineTo(0,-8);c.lineTo(4,-11);c.lineTo(7,-9);c.quadraticCurveTo(15,-9,13,-2);c.lineTo(10,7);c.quadraticCurveTo(0,10,-10,7);c.closePath();c.fill();
    c.shadowBlur=0;c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1;c.stroke();
    c.fillStyle='#fff';c.beginPath();c.ellipse(-5,-1,3,4,0,0,Math.PI*2);c.ellipse(5,-1,3,4,0,0,Math.PI*2);c.fill();
    c.fillStyle='#111827';c.beginPath();c.arc(-5,-1,1.5,0,Math.PI*2);c.arc(5,-1,1.5,0,Math.PI*2);c.fill();
    c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(-9,7);c.lineTo(-11,10+leg[1]);c.moveTo(9,7);c.lineTo(11,10+leg[0]);c.stroke();
    if(tank){c.strokeStyle='#fde68a';c.lineWidth=1.5;c.beginPath();c.arc(0,-2,14,Math.PI,Math.PI*2);c.stroke();c.fillStyle='#fde68a';c.fillRect(-2,-16,4,2)}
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
    c.save();c.shadowColor='#38bdf8';c.shadowBlur=7;
    const glass=c.createLinearGradient(-4,-20,4,-8);glass.addColorStop(0,'#e0f2fe');glass.addColorStop(.45,'#38bdf8');glass.addColorStop(1,'#1d4ed8');
    c.fillStyle=glass;c.beginPath();c.ellipse(0,-13,4.2,6,0,0,Math.PI*2);c.fill();
    c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1;c.stroke();c.restore();
    c.save();c.shadowColor='#fb7185';c.shadowBlur=10;c.fillStyle='#fb7185';heart(c,0,-5,4.2);c.restore();
    c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(-3,-9,1.4,0,Math.PI*2);c.fill();
    if(flash>0){c.fillStyle='rgba(253,224,71,'+(flash*8).toFixed(2)+')';c.beginPath();c.arc(0,-30,8,0,Math.PI*2);c.fill()}
    c.restore();
  }
  function draw(){
    c.save();
    if(shake>0)c.translate((Math.random()-.5)*8*shake,(Math.random()-.5)*8*shake);
    const g=c.createLinearGradient(0,0,0,H);const TH=[['#0f0c29','#302b63','#a78bfa'],['#03121f','#0e4a63','#22d3ee'],['#1f0a1c','#6b1d4f','#f472b6'],['#06150f','#14532d','#4ade80'],['#1c0d05','#7c2d12','#fb923c']][(wave-1)%5];g.addColorStop(0,TH[0]);g.addColorStop(.7,TH[1]);g.addColorStop(1,TH[0]);
    c.fillStyle=g;c.fillRect(-10,-10,W+20,H+20);
    const neb=c.createRadialGradient(W*.75,H*.3,5,W*.75,H*.3,170);neb.addColorStop(0,TH[2]+'55');neb.addColorStop(1,TH[2]+'00');c.fillStyle=neb;c.fillRect(0,0,W,H);
    const pl=c.createRadialGradient(36,H*.56,4,50,H*.58,44);pl.addColorStop(0,TH[2]);pl.addColorStop(1,TH[0]);c.globalAlpha=.55;c.fillStyle=pl;c.beginPath();c.arc(50,H*.58,34,0,7);c.fill();c.strokeStyle=TH[2];c.lineWidth=3;c.beginPath();c.ellipse(50,H*.58,52,11,-.35,0,7);c.stroke();c.globalAlpha=1;
    stars.forEach(sr=>{const a=.4+.6*Math.abs(Math.sin(t*1.5+sr.tw));c.fillStyle='rgba(255,255,255,'+(a*sr.z).toFixed(2)+')';c.fillRect(sr.x,(sr.y+t*20*sr.z)%H,sr.z*2,sr.z*2)});
    shields.forEach(sh=>{if(sh.hp<=0)return;c.fillStyle=['','#f87171','#fbbf24','#34d399'][sh.hp];rrPath(c,sh.x-4,sh.y-4,8,8,2);c.fill()});
    const f=Math.floor(t*2)%2;
    al.forEach(a=>{if(a.alive)drawAlien(a.x,a.y,ROWC[a.r],f,a.max>1)});
    if(boss)drawBoss();
    if(ufo){c.save();c.fillStyle='#fde047';c.shadowColor='#fde047';c.shadowBlur=12;c.beginPath();c.ellipse(ufo.x,ufo.y,14,6,0,0,Math.PI*2);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(ufo.x,ufo.y-3,6,4,0,0,Math.PI*2);c.fill();c.restore()}
    c.fillStyle='#fde047';c.shadowColor='#fde047';c.shadowBlur=6;bul.forEach(b=>c.fillRect(b.x-1.5,b.y-8,3,12));c.shadowBlur=0;
    ebul.forEach(b=>{c.fillStyle=b.boss?'#f472b6':'#fb7185';c.shadowColor=c.fillStyle;c.shadowBlur=6;c.beginPath();c.arc(b.x,b.y,b.boss?4:3,0,Math.PI*2);c.fill();c.shadowBlur=0});
    drawRocket(ship.x,H-40);
    if(pw.shield>0){c.strokeStyle='#38bdf8';c.lineWidth=2.5;c.beginPath();c.arc(ship.x,H-44,28,0,7);c.stroke()}
    c.textAlign='center';c.textBaseline='middle';
    drops.forEach(d=>{const col=PW_T[d.k][3];c.fillStyle=col+'44';c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(d.x,d.y,12+Math.sin(t*8),0,7);c.fill();c.stroke();c.fillStyle='#fff';c.font='14px system-ui';c.fillText(PW_T[d.k][0],d.x,d.y+1)});
    Object.keys(pw).filter(k=>pw[k]>0).forEach((k,i)=>{const [e,n,d,col]=PW_T[k],y=12+i*15;c.fillStyle='#fff';c.font='12px system-ui';c.fillText(e,14,y);c.fillStyle=col;c.fillRect(26,y-3,60*pw[k]/d,6)});
    if(banner>0&&st==='play'){c.globalAlpha=Math.min(1,banner);c.fillStyle='#fff';c.font='900 30px system-ui';c.fillText('Oleada '+wave,W/2,H*.62);c.globalAlpha=1}
    c.textBaseline='alphabetic';
    rings.forEach(r=>{c.globalAlpha=Math.max(0,1-r.t/r.life);c.strokeStyle=r.col;c.lineWidth=2;c.beginPath();c.arc(r.x,r.y,r.r,0,Math.PI*2);c.stroke()});c.globalAlpha=1;
    parts.forEach(p=>{c.globalAlpha=Math.max(0,1-p.t/p.life);c.fillStyle=p.col;c.fillRect(p.x,p.y,3,3)});c.globalAlpha=1;
    c.restore();
    if(st!=='play'){
      c.fillStyle='rgba(10,8,30,.45)';c.fillRect(0,0,W,H);
      c.fillStyle='#fff';c.font='800 30px system-ui';c.textAlign='center';
      c.fillText({ready:'Pulsa Jugar',paused:'Pausado',over:'¡Fin! 💔'}[st],W/2,H/2);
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
  // El tablero es solo visual: la nave se controla exclusivamente con los tres botones.
  cv.addEventListener('pointerdown',e=>e.preventDefault());
  const startFromControl=()=>{
    if(st==='ready'||st==='over')start();
    else if(st==='paused'){st='play';hud()}
  };
  document.querySelectorAll('#gp-inv .inv-pad button').forEach(b=>{
    const d=b.dataset.d;
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}
      startFromControl();
      if(d==='l')mL=true;
      else if(d==='r')mR=true;
      else{setHold('btn',true);shoot()}
    });
    const off=()=>{
      if(d==='l')mL=false;
      else if(d==='r')mR=false;
      else setHold('btn',false);
    };
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,off));
    b.addEventListener('click',e=>{
      if(e.detail!==0)return;
      startFromControl();
      if(d==='l'){ship.x=Math.max(22,ship.x-24);vx=0}
      else if(d==='r'){ship.x=Math.min(W-22,ship.x+24);vx=0}
      else{setHold('btn',true);shoot();setTimeout(()=>setHold('btn',false),180)}
    });
  });
  addEventListener('blur',()=>{mL=false;mR=false;setHold('btn',false);src.clear();hold=false});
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
  let rally=0;
  function newErr(){const miss=Math.random()<Math.max(.03,.1-ps*.012);aiErr=(Math.random()<.5?-1:1)*(miss?PW*.72:Math.random()*PW*.38)}
  function predict(){const span=W-BR*2,time=Math.max(0,(ball.y-BR-(ai.y+PH))/-ball.vy);let x=((ball.x-BR+ball.vx*time)%(span*2)+span*2)%(span*2);return BR+(x>span?span*2-x:x)}
  function serve(towardPlayer){
    ball={x:W/2,y:H/2,vx:(Math.random()*2-1)*120,vy:(towardPlayer?1:-1)*220};
    trail=[];rally=0;newErr();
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
    const target=(ball.vy<0?predict()+aiErr:W/2)-PW/2;
    const aiSpeed=Math.max(300,Math.abs(ball.vx)*1.2+120)+ps*14;
    ai.x+=Math.max(-aiSpeed*dt,Math.min(aiSpeed*dt,target-ai.x));
    ai.x=Math.max(0,Math.min(W-PW,ai.x));
    ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
    trail.push({x:ball.x,y:ball.y,t:0});trail.forEach(p=>p.t+=dt);trail=trail.filter(p=>p.t<.25);
    if(ball.x<BR){ball.x=BR;ball.vx=Math.abs(ball.vx);SND.play('wall')}
    if(ball.x>W-BR){ball.x=W-BR;ball.vx=-Math.abs(ball.vx);SND.play('wall')}
    if(ball.vy>0&&ball.y+BR>=me.y&&ball.y+BR<=me.y+PH+22&&ball.x>me.x-BR&&ball.x<me.x+PW+BR){
      const off=(ball.x-(me.x+PW/2))/(PW/2),sp=Math.min(520,Math.hypot(ball.vx,ball.vy)*1.05);
      ball.vx=off*sp*.75;ball.vy=-Math.sqrt(Math.max(1,sp*sp-ball.vx*ball.vx));
      ball.y=me.y-BR;rally++;newErr();SND.play('hit');burst(ball.x,ball.y,'#a78bfa',6);
    }
    if(ball.vy<0&&ball.y-BR<=ai.y+PH&&ball.y-BR>=ai.y-22&&ball.x>ai.x-BR&&ball.x<ai.x+PW+BR){
      const off=(ball.x-(ai.x+PW/2))/(PW/2),sp=Math.min(520,Math.hypot(ball.vx,ball.vy)*1.05);
      ball.vx=off*sp*.75;ball.vy=Math.sqrt(Math.max(1,sp*sp-ball.vx*ball.vx));
      ball.y=ai.y+PH+BR;rally++;SND.play('hit');burst(ball.x,ball.y,'#fb7185',6);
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
    c.strokeStyle='rgba(244,114,182,.3)';c.beginPath();c.arc(W/2,H/2,48,0,7);c.stroke();
    const pad=(p,a,b)=>{c.save();const g=c.createLinearGradient(p.x,0,p.x+PW,0);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,a);c.fillStyle=g;c.shadowColor=a;c.shadowBlur=18;rrPath(c,p.x,p.y,PW,PH,5);c.fill();c.shadowBlur=0;c.fillStyle='rgba(255,255,255,.75)';c.fillRect(p.x+8,p.y+2,PW-16,2);c.restore()};
    pad(ai,'#f43f5e','#fda4af');pad(me,'#7c3aed','#67e8f9');
    const hot=rally>=10?'#fb7185':rally>=5?'#fbbf24':'#67e8f9';
    trail.forEach(p=>{const k=Math.max(0,1-p.t/.25);c.globalAlpha=k*.45;c.fillStyle=hot;c.beginPath();c.arc(p.x,p.y,BR*k,0,7);c.fill()});c.globalAlpha=1;
    c.save();c.fillStyle='#fff';c.shadowColor=hot;c.shadowBlur=20;heart(c,ball.x,ball.y,BR*1.15);c.restore();
    if(rally>2){c.fillStyle=hot;c.font='800 14px system-ui';c.textAlign='right';c.fillText('🔥 '+rally,W-14,H/2-8)}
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
    if(me&&m.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=async()=>{if(await nrConfirm('¿Borrar este recuerdo?'))deleteDoc(doc(db,'rooms',room,'moments',m.id)).catch(()=>toast('No se pudo borrar'))};it.appendChild(x)}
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
    if(me&&c.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=async()=>{if(await nrConfirm('¿Borrar este vale?'))deleteDoc(doc(db,'rooms',room,'coupons',c.id)).catch(()=>toast('No se pudo borrar'))};r.appendChild(x)}
    box.appendChild(r);
  });
}
$('#f-cpn').onsubmit=async e=>{
  e.preventDefault();if(!requireReady())return;
  const text=$('#cpn-text').value.trim();if(!text)return toast('Escribe qué regalas');
  try{await addDoc(collection(db,'rooms',room,'coupons'),{text,emoji:$('#cpn-emo').value,used:false,by:me.name,slot:me.slot,at:Date.now()});$('#cpn-text').value='';hearts();toast('Vale regalado 🎟️')}
  catch(err){toast('No se pudo guardar')}
};

/* === FOTOS: subidas desde el teléfono (se reducen y se guardan en Firestore, gratis) o por enlace === */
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
const PH_MAX_CHARS=700000;
const dataUrlOk=(u,max)=>typeof u==='string'&&u.length<=max&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u);
function phSay(m,bad){const s=$('#photo-status');if(!s)return;s.textContent=m;s.classList.toggle('err',!!bad)}
async function compressImage(file,maxSide,q){
  const url=URL.createObjectURL(file),img=new Image();
  try{
    img.src=url;await img.decode();
    const sc=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*sc)),h=Math.max(1,Math.round(img.naturalHeight*sc));
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,w,h);c.drawImage(img,0,0,w,h);
    return {url:cv.toDataURL('image/jpeg',q),w,h};
  }finally{URL.revokeObjectURL(url)}
}
async function dataUrlBlob(u){const r=await fetch(u);return r.blob()}
async function downloadPhoto(p,u){try{const b=await dataUrlBlob(u),a=el('a');a.href=URL.createObjectURL(b);a.download='nuestro-rincon-foto-'+p.id+'.jpg';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}catch(e){toast('No se pudo descargar')}}
async function sharePhoto(p,u){
  try{
    const b=await dataUrlBlob(u),f=new File([b],'foto-'+p.id+'.jpg',{type:'image/jpeg'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Nuestro Rincón'});return}
  }catch(e){if(e&&e.name==='AbortError')return}
  downloadPhoto(p,u);
}
async function delPhoto(p){
  if(!await nrConfirm('¿Quitar esta foto? Se borra también del tamaño completo.'))return Promise.resolve(false);
  const jobs=[deleteDoc(doc(db,'rooms',room,'photos',p.id))];if(p.thumb)jobs.push(deleteDoc(doc(db,'rooms',room,'pdata',p.id)));
  return Promise.all(jobs).then(()=>true).catch(()=>{toast('No se pudo borrar');return false});
}
function openPhoto(p){
  const prev=document.activeElement,ov=el('div','pv');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',p.caption||'Foto');
  const img=el('img');img.alt=p.caption||'Foto';img.src=p.thumb;img.className='pv-img loading';
  const bar=el('div','pv-bar'),close=el('button','btn sm','✕ Cerrar');close.type='button';
  const share=el('button','btn sm ghost','↗ Compartir'),dl=el('button','btn sm ghost','⬇ Guardar');share.type=dl.type='button';
  let full=null;const shut=()=>{ov.remove();document.removeEventListener('keydown',esc);try{prev&&prev.focus()}catch(e){}};
  const esc=e=>{if(e.key==='Escape')shut()};document.addEventListener('keydown',esc);
  close.onclick=shut;ov.onclick=e=>{if(e.target===ov)shut()};
  share.onclick=()=>sharePhoto(p,full||p.thumb);dl.onclick=()=>downloadPhoto(p,full||p.thumb);
  bar.append(close,share,dl);
  if(me&&p.slot===me.slot){const del=el('button','btn sm ghost','🗑 Borrar');del.type='button';del.onclick=async()=>{if(await delPhoto(p))shut()};bar.appendChild(del)}
  const cap=el('div','pv-cap',(p.caption?p.caption+' · ':'')+(p.by||'Alguien')+' · '+fmt(p.at||Date.now()));
  ov.append(img,cap,bar);document.body.appendChild(ov);close.focus();
  getDoc(doc(db,'rooms',room,'pdata',p.id)).then(s=>{const d=s.exists()?s.data().d:'';if(dataUrlOk(d,PH_MAX_CHARS)){full=d;img.src=d}img.classList.remove('loading')}).catch(()=>{img.classList.remove('loading');toast('No se pudo cargar el tamaño completo')});
}
function renderPhotos(){
  const box=$('#photos');if(!box)return;box.textContent='';
  if(!photos.length){box.appendChild(el('p','empty','Todavía no hay fotos. 📸'));return}
  const g=el('div','ph-grid');
  photos.forEach(p=>{
    const c=el('div','ph'),pc=el('div','pc');
    if(p.thumb){
      if(!dataUrlOk(p.thumb,60000))return;
      const b=el('button','pl-btn');b.type='button';b.setAttribute('aria-label','Abrir foto'+(p.caption?': '+p.caption:''));
      const img=el('img');img.loading='lazy';img.alt=p.caption||'Foto';img.src=p.thumb;b.appendChild(img);b.onclick=()=>openPhoto(p);c.appendChild(b);
    }else{
      const href=safeUrl(p.url);if(!href)return;
      const a=el('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';
      const img=el('img');img.loading='lazy';img.referrerPolicy='no-referrer';img.alt=p.caption||'Foto';img.src=imgSrc(href);
      img.onerror=()=>{a.textContent='🖼️ Abrir foto';a.className='pl'};
      a.appendChild(img);c.appendChild(a);
    }
    if(me&&p.slot===me.slot){const x=el('button','x','✕');x.type='button';x.setAttribute('aria-label','Quitar foto');x.onclick=()=>delPhoto(p);pc.appendChild(x)}
    if(p.caption)pc.appendChild(el('div','',p.caption));
    pc.appendChild(el('small','',(p.by||'Alguien')+' · '+fmt(p.at||Date.now())));
    c.appendChild(pc);g.appendChild(c);
  });
  box.appendChild(g);
}
$('#photo-pick').onclick=()=>{if(requireReady())$('#photo-file').click()};
$('#photo-file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f||!requireReady())return;
  if(!/^image\/(jpeg|png|webp)$/.test(f.type))return phSay('Formato no permitido. Usa una foto JPG, PNG o WebP.',true);
  if(f.size>25*1024*1024)return phSay('La foto pesa más de 25 MB. Elige una más liviana.',true);
  const btn=$('#photo-pick');btn.disabled=true;phSay('Preparando la foto…');
  try{
    let q=.72,side=1280,full;
    for(let i=0;i<5;i++){full=await compressImage(f,side,q);if(full.url.length<=PH_MAX_CHARS)break;q-=.08;side=Math.round(side*.85)}
    if(full.url.length>PH_MAX_CHARS)throw new Error('big');
    let th=await compressImage(f,240,.6);if(th.url.length>60000)th=await compressImage(f,160,.5);
    if(th.url.length>60000)throw new Error('thumb');
    const id=doc(collection(db,'rooms',room,'photos')).id;
    phSay('Guardando en su sala…');
    await setDoc(doc(db,'rooms',room,'pdata',id),{d:full.url,at:Date.now()});
    try{await setDoc(doc(db,'rooms',room,'photos',id),{thumb:th.url,w:full.w,h:full.h,caption:$('#photo-cap').value.trim().slice(0,80),by:me.name,slot:me.slot,at:Date.now()})}
    catch(err){deleteDoc(doc(db,'rooms',room,'pdata',id)).catch(()=>{});throw err}
    $('#photo-cap').value='';phSay('Foto guardada ✔ ('+Math.round(full.url.length*.75/1024)+' KB)');toast('Foto guardada 📸');
  }catch(err){phSay(err&&err.message==='big'?'No se pudo reducir lo suficiente esa foto.':'No se pudo guardar la foto. Revisa tu conexión e inténtalo otra vez.',true)}
  finally{btn.disabled=false}
};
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
    if(me&&p.slot===me.slot){const x=el('button','','🗑');x.type='button';x.onclick=async()=>{if(await nrConfirm('¿Borrar "'+p.name+'"?'))deleteDoc(doc(db,'rooms',room,'places',p.id)).catch(()=>toast('No se pudo borrar'))};acts.appendChild(x)}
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
  if(!db||!room)return toast('Conectando...');if(!await nrConfirm('¿Reiniciar el marcador?'))return;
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
    if(own){const x=el('button','x','✕');x.type='button';x.onclick=async()=>{if(await nrConfirm('¿Borrar esta pregunta?'))deleteDoc(doc(db,'rooms',room,'quiz',q.id)).catch(()=>toast('No se pudo borrar'))};c.insertBefore(x,c.firstChild)}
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

/* === BLOQUEO CON PIN / HUELLA (solo en este dispositivo) ===
   Importante: el PIN es un candado de la pantalla de ESTE teléfono. La protección real de los datos
   está en las reglas de Firestore (solo los dos integrantes de la sala pueden leerlos). */
/*PIN-BEGIN*/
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
const PIN_IT=150000;
const b64e=u=>btoa(String.fromCharCode(...new Uint8Array(u))),b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pinKey(pin,salt,it){
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode('nr2:'+pin),'PBKDF2',false,['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:it},k,256));
}
async function pinMake(pin){const salt=crypto.getRandomValues(new Uint8Array(16));return {v:2,len:pin.length,it:PIN_IT,salt:b64e(salt),h:b64e(await pinKey(pin,salt,PIN_IT))}}
async function pinCheck(pin){
  const rec=ls.get('nr_pin2');
  if(rec&&rec.v===2){
    const h=await pinKey(pin,b64d(rec.salt),rec.it),exp=b64d(rec.h);let d=h.length^exp.length;
    for(let i=0;i<exp.length;i++)d|=h[i]^exp[i];return d===0;
  }
  const old=ls.get('nr_pin');
  if(old&&(await pinHash(pin))===old){ls.set('nr_pin2',await pinMake(pin));ls.remove('nr_pin');return true}
  return false;
}
const hasPin=()=>!!(ls.get('nr_pin2')||ls.get('nr_pin'));
const pinLen=()=>{const r=ls.get('nr_pin2');return r&&r.len?r.len:4};
function pinWait(){const f=ls.get('nr_pinfail')||{n:0,until:0};return Math.max(0,(f.until||0)-Date.now())}
function pinFail(){const f=ls.get('nr_pinfail')||{n:0,until:0};f.n=(f.n||0)+1;if(f.n>=5)f.until=Date.now()+Math.min(900000,15000*Math.pow(2,f.n-5));ls.set('nr_pinfail',f)}
const pinFine=()=>ls.remove('nr_pinfail');
/*PIN-END*/
let pinBuf='',lockHiddenAt=0,pinBusy=false;
const bioOK=()=>!!(window.PublicKeyCredential&&navigator.credentials&&window.isSecureContext);
function renderPinDots(){
  const box=$('#pin-dots'),n=pinLen();
  while(box.children.length<n)box.appendChild(el('i'));while(box.children.length>n)box.lastChild.remove();
  [...box.children].forEach((d,i)=>d.classList.toggle('on',i<pinBuf.length));
}
function lockShow(){
  if(!hasPin())return;
  pinBuf='';renderPinDots();$('#lock-msg').textContent='Ingresa tu PIN';
  $('#bio-go').classList.toggle('hide',!(ls.get('nr_bio')&&bioOK()));
  document.documentElement.classList.add('locked');
}
function lockHide(){document.documentElement.classList.remove('locked');pinBuf='';renderPinDots()}
async function pinPress(k){
  if(pinBusy)return;
  const w=pinWait();if(w>0){$('#lock-msg').textContent='Demasiados intentos. Espera '+Math.ceil(w/1000)+' s';return}
  if(k==='del'){pinBuf=pinBuf.slice(0,-1);renderPinDots();return}
  if(pinBuf.length>=pinLen())return;
  pinBuf+=k;renderPinDots();
  if(pinBuf.length<pinLen())return;
  pinBusy=true;
  let ok=false;try{ok=await pinCheck(pinBuf)}catch(e){}
  pinBusy=false;
  if(ok){pinFine();lockHide();return}
  pinFail();
  const l=$('#lock');l.classList.remove('shake');void l.offsetWidth;l.classList.add('shake');buzz();
  const w2=pinWait();$('#lock-msg').textContent=w2>0?'Demasiados intentos. Espera '+Math.ceil(w2/1000)+' s':'PIN incorrecto, intenta otra vez';pinBuf='';renderPinDots();
}
(()=>{
  const pad=$('#pin-pad');
  ['1','2','3','4','5','6','7','8','9','','0','del'].forEach(k=>{
    if(k===''){pad.appendChild(el('span'));return}
    const b=el('button','',k==='del'?'⌫':k);b.type='button';b.setAttribute('aria-label',k==='del'?'Borrar último número':'Número '+k);b.onclick=()=>pinPress(k);pad.appendChild(b);
  });
})();
function renderLockCard(){
  const on=hasPin(),bio=!!ls.get('nr_bio');
  $('#lock-info').textContent=on?('Esta app pide PIN al abrirla'+(bio?' y permite huella o rostro':'')+'. Se bloquea sola si la dejas más de 30 segundos. Es un candado de este teléfono: tus datos están protegidos además por tu cuenta y por las reglas de la sala.'):'Pon un PIN de 4 a 6 números para que nadie más abra la app en este dispositivo.';
  $('#pin-set').textContent=on?'Cambiar PIN':'Crear PIN';
  ['#pin-now','#pin-off'].forEach(s=>$(s).classList.toggle('hide',!on));
  $('#bio-on').classList.toggle('hide',!on||!bioOK());
  $('#bio-on').textContent=bio?'👆 Desactivar huella':'👆 Activar huella / rostro';
}
async function askPin(msg){
  const w=pinWait();if(w>0){toast('Demasiados intentos. Espera '+Math.ceil(w/1000)+' s');return false}
  const p=prompt(msg);if(p===null)return false;
  let ok=false;try{ok=await pinCheck(p)}catch(e){}
  if(!ok){pinFail();toast('PIN incorrecto')}else pinFine();
  return ok;
}
$('#pin-set').onclick=async()=>{
  if(hasPin()&&!(await askPin('PIN actual')))return;
  const a=prompt('Elige un PIN de 4 a 6 números');if(a===null)return;
  if(!/^\d{4,6}$/.test(a))return toast('Debe tener entre 4 y 6 números');
  const b=prompt('Repite el PIN');if(b!==a)return toast('No coinciden');
  try{ls.set('nr_pin2',await pinMake(a));ls.remove('nr_pin');pinFine();toast('PIN guardado 🔒');renderLockCard()}
  catch(e){toast('Este navegador no permite guardar el PIN de forma segura')}
};
$('#pin-off').onclick=async()=>{if(!(await askPin('PIN actual')))return;ls.remove('nr_pin');ls.remove('nr_pin2');ls.remove('nr_bio');lockHide();toast('PIN quitado');renderLockCard()};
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
    lockHide();
  }catch(e){$('#lock-msg').textContent='No se pudo verificar. Usa tu PIN.'}
};
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden')lockHiddenAt=Date.now();
  else if(hasPin()&&lockHiddenAt&&Date.now()-lockHiddenAt>30000)lockShow();
});
renderLockCard();
if(hasPin())lockShow();

/* === COPIA DE SEGURIDAD: exportar y restaurar con validación === */
/*BK-BEGIN*/
const BK_COLS=['notes','bucket','events','capsules','links','jar','emotions','songs','movies','moments','coupons','photos','places','quiz'];
const BK_ID=/^[A-Za-z0-9_-]{1,40}$/,BK_KEY=/^[A-Za-z0-9_ .\-áéíóúüñÁÉÍÓÚÜÑ]{1,60}$/,BK_THUMB=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
function bkClean(v,depth){
  if(v===null||typeof v==='boolean')return v;
  if(typeof v==='number')return isFinite(v)?v:0;
  if(typeof v==='string')return v.slice(0,5000);
  if(depth>2)return undefined;
  if(Array.isArray(v))return v.slice(0,200).map(x=>bkClean(x,depth+1)).filter(x=>x!==undefined);
  if(typeof v==='object'){
    const r={};let n=0;
    for(const k of Object.keys(v)){if(n>=40)break;if(!BK_KEY.test(k)||k.startsWith('__'))continue;const c=bkClean(v[k],depth+1);if(c!==undefined){r[k]=c;n++}}
    return r;
  }
  return undefined;
}
function bkValidate(obj,existing,safe){
  const out={items:[],pdata:[],dup:0,bad:0,errors:[],total:0};
  if(!obj||typeof obj!=='object'||Array.isArray(obj)||obj.app!=='Nuestro Rincón'){out.errors.push('El archivo no es una copia de Nuestro Rincón.');return out}
  if(Number(obj.version||1)>2){out.errors.push('Esta copia es de una versión más nueva de la app.');return out}
  for(const col of BK_COLS){
    const arr=obj[col];if(arr===undefined||arr===null)continue;
    if(!Array.isArray(arr)){out.errors.push('«'+col+'» no tiene el formato correcto.');continue}
    if(arr.length>2000){out.errors.push('«'+col+'» tiene demasiados elementos (máximo 2000).');continue}
    for(const it of arr){
      out.total++;
      if(!it||typeof it!=='object'||Array.isArray(it)||!BK_ID.test(String(it.id||''))){out.bad++;continue}
      const id=String(it.id);
      if(existing[col]&&existing[col].has(id)){out.dup++;continue}
      const rest={};for(const k of Object.keys(it))if(k!=='id'&&k!=='thumb')rest[k]=it[k];
      const rawThumb=it.thumb;
      const d=bkClean(rest,0);
      if(!d||!Object.keys(d).length){out.bad++;continue}
      let ok=true;
      for(const k of ['url','link']){if(typeof d[k]==='string'&&d[k]!==''){const u=safe(d[k]);if(u)d[k]=u;else ok=false}}
      if(d.slot!==undefined&&d.slot!=='p1'&&d.slot!=='p2')delete d.slot;
      if(col==='photos'&&rawThumb!==undefined){
        if(typeof rawThumb==='string'&&rawThumb.length<=60000&&BK_THUMB.test(rawThumb))d.thumb=rawThumb;else ok=false;
      }
      if(col==='photos'&&!d.thumb&&!d.url)ok=false;
      if(!ok||Object.keys(d).length>40){out.bad++;continue}
      out.items.push({col,id,data:d});
    }
  }
  if(Array.isArray(obj.pdata)){
    for(const p of obj.pdata.slice(0,300)){
      if(p&&BK_ID.test(String(p.id||''))&&typeof p.d==='string'&&p.d.length<=700000&&BK_THUMB.test(p.d))out.pdata.push({id:String(p.id),d:p.d,at:Number(p.at)||Date.now()});else out.bad++;
    }
  }
  return out;
}
/*BK-END*/
async function roomHash(){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('nr-room:'+room));return [...new Uint8Array(b)].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return ''}}
function bkSay(m,bad){const s=$('#backup-status');if(!s)return;s.textContent=m;s.classList.toggle('err',!!bad)}
const bkKeys=()=>({notes,bucket,events,capsules,links:savedLinks,jar:jarItems,emotions,songs,movies,moments,coupons,photos,places,quiz});
$('#backup').onclick=async()=>{
  if(!room||!me)return bkSay('Primero entra a una sala.',true);
  try{
    let pd=null;
    if(photos.some(p=>p.thumb)&&await nrConfirm('¿Incluir las fotos subidas en tamaño completo?\n\nEl archivo puede pesar varios MB.')){
      bkSay('Reuniendo las fotos…');pd=[];
      for(const p of photos.filter(p=>p.thumb)){try{const s=await getDoc(doc(db,'rooms',room,'pdata',p.id));if(s.exists()&&s.data().d)pd.push({id:p.id,d:s.data().d,at:s.data().at||0})}catch(e){}}
    }
    const keys=bkKeys(),counts={};let total=0;Object.keys(keys).forEach(k=>{counts[k]=keys[k].length;total+=keys[k].length});
    const data={app:'Nuestro Rincón',version:2,exportedAt:new Date().toISOString(),roomHash:await roomHash(),counts,people,meta:{startDate:meta.startDate||null,cd:meta.cd||null},...keys,answers:answerDays};
    if(pd)data.pdata=pd;
    const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.download='nuestro-rincon-'+todayKey()+'.json';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    bkSay('Copia descargada: '+total+' elementos'+(pd?' y '+pd.length+' fotos completas':'')+'.');toast('Copia descargada 💾');
  }catch(e){bkSay('No se pudo crear la copia.',true)}
};
$('#restore').onclick=()=>{if(!room||!me)return bkSay('Primero entra a una sala.',true);$('#restore-file').click()};
$('#restore-file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  if(!/\.json$/i.test(f.name)&&f.type!=='application/json')return bkSay('Elige un archivo .json descargado desde esta app.',true);
  if(f.size>30*1024*1024)return bkSay('El archivo pesa más de 30 MB.',true);
  let obj;try{obj=JSON.parse(await f.text())}catch(err){return bkSay('El archivo está dañado o no es una copia válida.',true)}
  const existing={};const cur=bkKeys();BK_COLS.forEach(c=>{existing[c]=new Set((cur[c]||[]).map(x=>x.id))});
  const r=bkValidate(obj,existing,safeUrl);
  if(r.errors.length&&!r.items.length)return bkSay(r.errors.join(' '),true);
  if(obj.roomHash&&obj.roomHash!==await roomHash()&&!await nrConfirm('Esta copia parece ser de OTRA sala.\n\n¿Agregar su contenido a esta sala de todas formas?'))return bkSay('Restauración cancelada.');
  if(!r.items.length&&!r.pdata.length)return bkSay('No hay nada nuevo para restaurar ('+r.dup+' ya existían, '+r.bad+' descartados).');
  if(!await nrConfirm('Se agregarán '+r.items.length+' elementos nuevos'+(r.pdata.length?' y '+r.pdata.length+' fotos completas':'')+'.\n'+r.dup+' ya existen y se omiten · '+r.bad+' no son válidos y se descartan.\n\nNo se borra ni se modifica nada de lo que ya tienen. ¿Restaurar?'))return bkSay('Restauración cancelada.');
  bkSay('Restaurando…');let okN=0,fail=0;
  const jobs=r.items.map(x=>()=>setDoc(doc(db,'rooms',room,x.col,x.id),x.data));
  r.pdata.forEach(p=>jobs.push(()=>setDoc(doc(db,'rooms',room,'pdata',p.id),{d:p.d,at:p.at})));
  for(let i=0;i<jobs.length;i+=15){const res=await Promise.allSettled(jobs.slice(i,i+15).map(j=>j()));res.forEach(x=>x.status==='fulfilled'?okN++:fail++)}
  bkSay('Restauración lista: '+okN+' agregados'+(fail?', '+fail+' con error':'')+', '+r.dup+' ya existían, '+r.bad+' descartados. (Los perfiles y la racha no se restauran.)',fail>0);
  toast(fail?'Restauración con errores':'Restauración completada ✅');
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
    if(me&&sg.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=async()=>{if(await nrConfirm('¿Quitar esta canción?'))deleteDoc(doc(db,'rooms',room,'songs',sg.id)).catch(()=>toast('No se pudo borrar'))};r.appendChild(x)}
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
    if(me&&mv.slot===me.slot){const x=el('button','x','✕');x.type='button';x.onclick=async()=>{if(await nrConfirm('¿Quitar de la lista?'))deleteDoc(doc(db,'rooms',room,'movies',mv.id)).catch(()=>toast('No se pudo borrar'))};r.appendChild(x)}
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
const installBtn=$('#install');
const isAppInstalled=()=>!!(navigator.standalone===true||(window.matchMedia&&(
  window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches
)));
function refreshInstallButton(){
  if(!installBtn)return;
  const installed=isAppInstalled();
  // Se mantiene habilitado para que, si ya está instalada, el toque dé una respuesta.
  installBtn.disabled=false;
  installBtn.classList.toggle('is-installed',installed);
  installBtn.textContent=installed?'Ya está instalada ✓':'Instalar Nuestro Rincón';
  installBtn.setAttribute('aria-label',installed?'Nuestro Rincón ya está instalado':'Instalar Nuestro Rincón');
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;refreshInstallButton()});
addEventListener('appinstalled',()=>{deferredPrompt=null;refreshInstallButton();toast('¡Nuestro Rincón quedó instalado! 📲')});
if(installBtn){
  refreshInstallButton();
  installBtn.onclick=async()=>{
    if(isAppInstalled()){toast('Ya estás usando Nuestro Rincón como app instalada ✅');return}
    if(deferredPrompt){
      const promptEvent=deferredPrompt;deferredPrompt=null;
      try{
        await promptEvent.prompt();
        const choice=await promptEvent.userChoice;
        if(choice&&choice.outcome==='accepted')toast('Instalación iniciada 📲');
        else toast('La instalación se canceló');
      }catch(e){console.warn('No se pudo abrir la instalación PWA:',e);toast('No se pudo abrir la instalación. Usa el menú del navegador.')}
      refreshInstallButton();return;
    }
    const ua=navigator.userAgent||'';
    let help;
    if(/iPhone|iPad|iPod/i.test(ua))help='Para instalarla en iPhone/iPad: abre esta página en Safari, toca Compartir y elige “Añadir a pantalla de inicio”.';
    else if(/Android/i.test(ua))help='Para instalarla: abre esta página en Chrome, toca ⋮ y elige “Instalar aplicación” o “Añadir a pantalla de inicio”.';
    else help='Para instalarla: abre el menú de tu navegador y elige “Instalar Nuestro Rincón” o “Instalar página como aplicación”.';
    alert(help+'\n\nSi ya la instalaste, abre el icono de Nuestro Rincón desde la pantalla de inicio. Si no aparece la opción de instalar, comprueba que la página esté publicada con HTTPS y recarga después de actualizarla.');
  };
}

$('#leave').onclick=async()=>{
  if(!await nrConfirm('¿Salir de esta sala?\nSe liberará tu lugar en la sala y se borrarán tus datos locales de esta sala.'))return;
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
  {id:'first',e:'🎮',name:'Primera partida',desc:'Jugar cualquier juego'},
  {id:'pet',e:'🐣',name:'Nació Nube',desc:'3 días de racha juntos'},
  {id:'s7',e:'🌟',name:'Una semana juntos',desc:'7 días de racha',cond:c=>c.n>=7},
  {id:'s14',e:'👑',name:'Dos semanas',desc:'14 días de racha',cond:c=>c.n>=14},
  {id:'s30',e:'🏆',name:'Un mes entero',desc:'30 días de racha',cond:c=>c.n>=30},
  {id:'tetris1k',e:'🧩',name:'Mil puntos',desc:'1.000 puntos en Tetris',cond:c=>c.tb>=1000},
  {id:'t5k',e:'🧱',name:'Constructor',desc:'5.000 puntos en Tetris',cond:c=>c.tb>=5000},
  {id:'t20k',e:'🌀',name:'Maestro del bloque',desc:'20.000 puntos en Tetris',cond:c=>c.tb>=20000},
  {id:'t80k',e:'💀',name:'Superviviente',desc:'80.000 puntos en Tetris',cond:c=>c.tb>=80000},
  {id:'tetris10',e:'📏',name:'10 líneas',desc:'10 líneas en Tetris',cond:c=>c.tl>=10},
  {id:'l100',e:'📐',name:'Cien líneas',desc:'100 líneas en Tetris',cond:c=>c.tl>=100},
  {id:'pac1',e:'💗',name:'Comecorazones',desc:'1.000 puntos en Comecorazones',cond:c=>c.pb>=1000},
  {id:'pac5',e:'👻',name:'Cazafantasmas',desc:'5.000 puntos en Comecorazones',cond:c=>c.pb>=5000},
  {id:'b1',e:'🧱',name:'Rompe todo',desc:'1.000 puntos en Rompeladrillos',cond:c=>c.bb>=1000},
  {id:'i1',e:'👾',name:'Defensor',desc:'1.500 puntos en Invasores',cond:c=>c.ib>=1500},
  {id:'note1',e:'💌',name:'Primera nota',desc:'Publicar una nota',cond:c=>c.notes>=1},
  {id:'note10',e:'📚',name:'Cartero',desc:'10 notas',cond:c=>c.notes>=10},
  {id:'jar5',e:'🫙',name:'Frasco lleno',desc:'5 razones en el frasco',cond:c=>c.jar>=5},
  {id:'photo1',e:'📸',name:'Primera foto',desc:'Guardar una foto',cond:c=>c.photos>=1},
  {id:'pet20',e:'🫶',name:'Mimos',desc:'Acariciar a Nube 20 veces',cond:c=>c.taps>=20}
];
function unlockedAchievements(){const s=new Set(ls.get('nr_achievements')||[]);Object.keys((meta&&meta.ach)||{}).forEach(k=>s.add(k));return [...s]}
function pushAch(o){if(db&&room&&auth&&auth.currentUser){meta.ach={...(meta.ach||{}),...o};setDoc(doc(db,'rooms',room,'meta','main'),{ach:o},{merge:true}).catch(()=>{})}}
function awardAchievement(id){
  if(unlockedAchievements().includes(id))return;
  const l=ls.get('nr_achievements')||[];l.push(id);ls.set('nr_achievements',l);pushAch({[id]:Date.now()});
  const item=ACHIEVEMENTS.find(x=>x.id===id);renderGamification();
  if(item){toast('🏅 Logro desbloqueado: '+item.name);try{SND.play('levelup')}catch(e){}}
}
let achBusy=false;
function achCtx(){return{n:sharedStreak(),notes:notes.length,jar:typeof jarItems!=='undefined'?jarItems.length:0,photos:typeof photos!=='undefined'?photos.length:0,
  tb:Number(ls.get('nr_tetris_best')||0),tl:Number(ls.get('nr_tet_lines')||0),pb:Number(ls.get('nr_pac_best')||0),bb:Number(ls.get('nr_brk_best')||0),ib:Number(ls.get('nr_inv_best')||0),taps:Number(ls.get('nr_pet_taps')||0)}}
function checkAchievements(){
  if(!metaLoaded||achBusy)return;achBusy=true;
  try{
    const local=ls.get('nr_achievements')||[],miss={};local.forEach(id=>{if(!(meta.ach||{})[id])miss[id]=Date.now()});if(Object.keys(miss).length)pushAch(miss);
    const have=new Set(unlockedAchievements()),ctx=achCtx();ACHIEVEMENTS.forEach(a=>{if(a.cond&&!have.has(a.id)&&a.cond(ctx))awardAchievement(a.id)});
  }finally{achBusy=false}
}
window.nrCheck=checkAchievements;setInterval(checkAchievements,8000);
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
  card.dataset.state=unlocked?'unlocked':'locked';card.dataset.days=String(Math.min(count,2));
  $('#shared-streak').textContent=String(count);
  $('#sk-unit').textContent=count===1?'día':'días';
  const left=Math.max(0,3-count);
  $('#sk-pill-ico').innerHTML=unlocked?SK_CHECK:SK_LOCK;
  $('#sk-pill-txt').textContent=unlocked?'¡Racha activa!':(left===1?'Falta 1 día':'Faltan '+left+' días');
  const both=d1&&d2;
  $('#streak-message').textContent=unlocked
    ?(both?'¡Hoy entraron los dos! Nube está feliz 💜':'Entren los dos hoy para que Nube siga contenta.')
    :count===2?'¡Un día más y nace tu mascota! 🥚'
    :count===1?'Primer día juntos ✨ Mañana vuelvan a entrar los dos.'
    :hadPet?'Nube está triste porque se cortó la racha 💔 Vuelvan a entrar juntos 3 días para alegrarla.'
    :'Los dos tienen que entrar cada día para sumar la racha.';
  const today=$('#sk-today');
  if(today){today.textContent='';[['p1',d1],['p2',d2]].forEach(([s,ok])=>{const c=el('span','sk-chip'+(ok?' done':''),(ok?'✅ ':'⏳ ')+slotName(s));today.appendChild(c)})}
  card.querySelector('#sk-flame').setAttribute('aria-label',unlocked?'Nube, tu mascota, está feliz':hadPet?'Nube, tu mascota, está triste':'Un huevo misterioso, aún bloqueado');
  card.dataset.pet=(unlocked||hadPet)?'1':'0';card.dataset.mood=unlocked?'happy':'sad';card.dataset.stage=String(count>=30?3:count>=14?2:count>=7?1:0);card.dataset.night=(new Date().getHours()>=22||new Date().getHours()<7)?'1':'0';
  if(unlocked){awardAchievement('pet');if(!ls.get('nr_flame_hatched_'+room)&&room&&activityData.p1Days){ls.set('nr_flame_hatched_'+room,true);setTimeout(flameCelebrate,350)}}
  const box=$('#achievement-list');if(box){box.textContent='';const a=unlockedAchievements(),n=ACHIEVEMENTS.filter(x=>a.includes(x.id)).length;
    box.appendChild(el('div','medal-head','🏅 MEDALLAS · '+n+'/'+ACHIEVEMENTS.length));
    ACHIEVEMENTS.forEach(x=>{const got=a.includes(x.id),b=el('button','medal'+(got?'':' locked'),got?x.e:'🔒');b.type='button';b.setAttribute('aria-label',got?x.name:'Medalla bloqueada');
      b.onclick=()=>toast(got?x.e+' '+x.name+': '+x.desc:'🔒 '+x.desc);box.appendChild(b)})}
}
function flameCelebrate(){
  const f=$('#sk-flame');if(!f)return;
  f.classList.remove('pop','tap','shake');void f.offsetWidth;f.classList.add('pop');
  try{burstAt(f,['💜','✨','🐣','⭐'],14);SND.play('win');hearts()}catch(e){}
  toast('🐣 ¡Nació Nube, tu mascota de la racha!');
  setTimeout(()=>f.classList.remove('pop'),1200);
}
(()=>{
  const f=$('#sk-flame');if(!f)return;
  const MSG=['¡Nube los quiere mucho! 💜','Nube salta de felicidad cuando entran juntos 🐰','Un día más juntos y Nube crece ✨','¡Qué lindo verlos entrar juntos! 🥰','Nube dice: ¡no se olviden de entrar mañana! 🌙'];
  const tap=()=>{
    const unlocked=$('#streak-card').dataset.state==='unlocked';
    f.classList.remove('pop','tap','shake');void f.offsetWidth;f.classList.add(unlocked?'tap':'shake');
    if(unlocked){ls.set('nr_pet_taps',(Number(ls.get('nr_pet_taps')||0)+1));if(window.nrCheck)window.nrCheck()}
    if(unlocked){try{burstAt(f,['💜','✨','💗'],8);SND.play('pop')}catch(e){}toast(MSG[Math.floor(Math.random()*MSG.length)])}
    else toast('Algo está por nacer… se abre con 3 días seguidos de los dos 🔒');
    setTimeout(()=>f.classList.remove('tap','shake'),600);
  };
  f.onclick=tap;f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap()}};
})();
let activitySending=false;
async function recordDailyActivity(){
  if(activitySending||!metaLoaded||!db||!room||!me||!me.slot||!auth||!auth.currentUser)return;
  const key=me.slot+'Days',days=Array.isArray(activityData[key])?activityData[key].slice():[];if(days.includes(todayKey()))return;
  activitySending=true;days.push(todayKey());while(days.length>400)days.shift();
  try{await setDoc(doc(db,'rooms',room,'meta','main'),{[key]:days},{merge:true})}catch(e){console.warn('No se pudo actualizar la racha',e);if(e&&e.code==='permission-denied'&&!window._clockWarn){window._clockWarn=1;toast('⏰ La fecha de tu teléfono parece incorrecta: la racha no se actualizó')}}finally{activitySending=false}
}

/* Música ambiental generada localmente, sin archivos externos. */
const GAME_MUSIC={on:ls.get('nr_music')!==false,timer:null,index:0,dark:0,note(f,dur,vol,when=0){const c=SND.get();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+when;o.type='sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.18);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.04)},play(){
  if(!this.on||!$('#s-games').classList.contains('on'))return;const c=SND.get();if(!c)return;clearTimeout(this.timer);
  const gp=document.querySelector('.game-panel.on'),id=gp?gp.id:'',h=[...id].reduce((a,x)=>a+x.charCodeAt(0),0),roots=[220,247,262,294,330,349],root=roots[h%roots.length],dark=this.dark||0;
  const sc=dark>=2?[0,2,3,7,8,12,14]:[0,2,4,7,9,12,14],PRG=[[0,2,4],[5,0,2],[3,5,0],[4,6,1]],i=this.index++,chord=PRG[Math.floor(i/6)%4],deg=chord[i%3],oct=(i%6>=3?2:1)/(dark>=3?2:1);
  const f=root*oct*Math.pow(2,sc[deg]/12);this.note(f,1.3,.018);this.note(f*2,.7,.005,.04);
  if(i%6===0)chord.forEach(d=>this.note(root*.5*Math.pow(2,sc[d]/12),3,.011));
  if(dark>=3)this.note(f*1.013,1.3,.009);
  this.timer=setTimeout(()=>this.play(),[1500,1300,1100][h%3]+(dark>=2?250:0));
},start(){clearTimeout(this.timer);this.timer=null;if(this.on)this.play()},stop(){clearTimeout(this.timer);this.timer=null},toggle(){this.on=!this.on;ls.set('nr_music',this.on);const b=$('#music-toggle');if(b)b.textContent=this.on?'🎵 Música: activada':'🎵 Música: apagada';if(this.on)this.start();else this.stop()}};
$('#music-toggle').textContent=GAME_MUSIC.on?'🎵 Música: activada':'🎵 Música: apagada';
$('#music-toggle').onclick=()=>{GAME_MUSIC.toggle();toast(GAME_MUSIC.on?'Música activada 🎵':'Música apagada 🔇')};

/* === 16. TETRIS (clásico, infinito, con temas por puntaje) === */
(()=>{
  const cv=$('#tet-canvas');if(!cv)return;const c=cv.getContext('2d');
  const buf=document.createElement('canvas'),b=buf.getContext('2d');
  const C=28,BW=10,BH=20,OX=8,OY=8,W=400,H=576,PX=302;
  const PC={I:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1],[0,0,0]],S:[[0,1,1],[1,1,0],[0,0,0]],Z:[[1,1,0],[0,1,1],[0,0,0]],J:[[1,0,0],[1,1,1],[0,0,0]],L:[[0,0,1],[1,1,1],[0,0,0]]};
  const TD=[
    {bg:['#f1f5ff','#d9e2f4'],tx:'#1e293b',glow:0,pc:{I:'#06b6d4',O:'#eab308',T:'#a855f7',S:'#22c55e',Z:'#ef4444',J:'#3b82f6',L:'#f97316'}},
    {bg:['#0e1330','#04060f'],tx:'#e2e8f0',glow:10,pc:{I:'#22d3ee',O:'#facc15',T:'#c084fc',S:'#4ade80',Z:'#fb7185',J:'#60a5fa',L:'#fb923c'}},
    {bg:['#12002b','#020008'],tx:'#00ffe1',glow:12,pc:{I:'#00ffe1',O:'#fff200',T:'#ff2bd6',S:'#35ff6e',Z:'#ff3030',J:'#4d6bff',L:'#ff9a00'}},
    {bg:['#2a0505','#000000'],tx:'#c0a090',glow:4,pc:{I:'#a89f94',O:'#7a1414',T:'#4d1230',S:'#46562e',Z:'#c01010',J:'#2c2c40',L:'#8a5520'}},
    {bg:['#05050c','#000000'],tx:'#f8fafc',glow:16,pc:{I:'#f8fafc',O:'#e2e8f0',T:'#cbd5e1',S:'#e0f2fe',Z:'#fecaca',J:'#c7d2fe',L:'#fde68a'}}
  ];
  const TH=[0,6000,18000,40000,80000];
  const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const mixc=(a,z,t)=>{const A=hx(a),Z=hx(z);return 'rgb('+A.map((v,i)=>Math.round(v+(Z[i]-v)*t)).join(',')+')'};
  let grid,cur,hold=null,holdUsed=false,queue=[],bag=[],score=0,lines=0,level=1,best=Number(ls.get('nr_tetris_best')||0),st='ready',last=0,wasActive=false,
      gT=0,lockT=0,resets=0,soft=false,clr=null,combo=-1,b2b=false,parts=[],shake=0,t=0,thC=0,thP=0,tb=1,trans=0,gl=0,eyes=[],flash=0,sc=1,dpr=1,msg=null;
  const rnd=()=>{if(!bag.length)bag=[...'IOTSZJL'].sort(()=>Math.random()-.5);return bag.pop()};
  const mk=k=>{const m=PC[k].map(r=>r.slice());return{k,m,x:Math.floor((BW-m[0].length)/2),y:k==='I'?-1:0}};
  const rotCW=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse()),rotCCW=m=>m[0].map((_,i)=>m.map(r=>r[r.length-1-i]));
  function fits(m,x,y){for(let r=0;r<m.length;r++)for(let q=0;q<m[r].length;q++)if(m[r][q]){const nx=x+q,ny=y+r;if(nx<0||nx>=BW||ny>=BH)return false;if(ny>=0&&grid[ny][nx])return false}return true}
  const grounded=()=>!fits(cur.m,cur.x,cur.y+1);
  function hud(){
    $('#tet-score').textContent=String(score);$('#tet-level').textContent=String(level);$('#tet-lines').textContent=String(lines);$('#tet-best').textContent=String(Math.max(best,score));
    $('#tet-state').textContent={ready:'Pulsa Jugar',play:'Jugando',paused:'Pausado',over:'Fin'}[st];$('#tet-pause').textContent=st==='paused'?'▶ Seguir':'Ⅱ Pausar';
  }
  function save(){if(score>best){best=score;ls.set('nr_tetris_best',best)}}
  function over(){st='over';save();ls.set('nr_tet_lines',(ls.get('nr_tet_lines')||0)+lines);lines=lines;SND.play('lose');buzz();shake=.4;hud();if(window.nrCheck)window.nrCheck()}
  function spawn(){cur=mk(queue.shift());while(queue.length<4)queue.push(rnd());holdUsed=false;gT=0;lockT=0;resets=0;if(!fits(cur.m,cur.x,cur.y))over()}
  function reset(){grid=Array.from({length:BH},()=>Array(BW).fill(0));bag=[];queue=[];while(queue.length<4)queue.push(rnd());hold=null;score=0;lines=0;level=1;combo=-1;b2b=false;parts=[];clr=null;eyes=[];thC=0;thP=0;tb=1;trans=0;flash=0;st='ready';GAME_MUSIC.dark=0;spawn();hud()}
  function start(){if(st==='over')reset();st='play';hud();try{awardAchievement('first')}catch(e){}}
  const touched=()=>{if(grounded()){lockT=0;resets++}};
  function move(d){if(st!=='play'||clr)return false;if(fits(cur.m,cur.x+d,cur.y)){cur.x+=d;touched();SND.tone(300,.03,'triangle',.05);return true}return false}
  function rotate(d){
    if(st!=='play'||clr||cur.k==='O')return;const nm=d>0?rotCW(cur.m):rotCCW(cur.m);
    for(const [kx,ky] of [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[-1,-1],[1,-1]])if(fits(nm,cur.x+kx,cur.y+ky)){cur.m=nm;cur.x+=kx;cur.y+=ky;touched();SND.play('place');return}
  }
  function holdPiece(){
    if(st!=='play'||holdUsed||clr)return;const k=cur.k;
    if(hold){cur=mk(hold);hold=k}else{hold=k;cur=mk(queue.shift());while(queue.length<4)queue.push(rnd())}
    holdUsed=true;gT=0;lockT=0;resets=0;SND.play('pop');if(!fits(cur.m,cur.x,cur.y))over();
  }
  function hardDrop(){
    if(st!=='play'||clr)return;let n=0;while(fits(cur.m,cur.x,cur.y+1)){cur.y++;n++}
    score+=n*2;shake=.14;SND.tone(130,.12,'sine',.22,0,45);SND.noise(.08,.1,0,900);lock();
  }
  function burst(x,y,col,n,sp=140){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*sp,vy:(Math.random()-.7)*sp,t:0,life:.45+Math.random()*.5,col})}
  function lock(){
    let out=false;
    cur.m.forEach((row,r)=>row.forEach((v,q)=>{if(!v)return;const y=cur.y+r,x=cur.x+q;if(y<0){out=true;return}grid[y][x]=cur.k;burst(OX+x*C+C/2,OY+y*C+C/2,TD[thC].pc[cur.k],2,70)}));
    if(out){over();return}
    SND.play('wall');
    const rows=[];for(let y=0;y<BH;y++)if(grid[y].every(v=>v))rows.push(y);
    if(rows.length){clr={rows,t:0};rows.forEach(y=>{for(let x=0;x<BW;x++)burst(OX+x*C+C/2,OY+y*C+C/2,TD[thC].pc[grid[y][x]],1,220)});SND.play(rows.length===4?'levelup':'match');if(rows.length===4)shake=.3}
    else{combo=-1;spawn()}
  }
  function finishClear(){
    const n=clr.rows.length;[...clr.rows].sort((a,z)=>a-z).forEach(r=>{grid.splice(r,1);grid.unshift(Array(BW).fill(0))});
    combo++;let pts=[0,100,300,500,800][n]*level;if(n===4){if(b2b)pts=Math.round(pts*1.5);b2b=true}else b2b=false;
    if(combo>0)pts+=50*combo*level;score+=pts;lines+=n;level=Math.floor(lines/10)+1;
    msg={txt:(n===4?'¡TETRIS! ':'')+'+'+pts,t:0};clr=null;save();spawn();hud();
  }
  function themeCheck(){
    let i=0;TH.forEach((v,k)=>{if(score>=v)i=k});
    if(i>thC){thP=thC;thC=i;tb=0;trans=1;flash=1;shake=.7;GAME_MUSIC.dark=i;SND.rumble(1.8,.45);SND.tone(60,1.8,'sawtooth',.12,0,560)}
  }
  function update(dt){
    t+=dt;shake=Math.max(0,shake-dt);flash=Math.max(0,flash-dt*1.2);if(tb<1)tb=Math.min(1,tb+dt/2.6);trans=Math.max(0,trans-dt/2.6);
    const g0=[0,0,.3,.1,.07][thC];gl=Math.max(trans,g0*(.4+.6*Math.random()*(Math.random()<.1?2.5:1)));
    parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt});parts=parts.filter(p=>p.t<p.life);
    if(msg){msg.t+=dt;if(msg.t>1.1)msg=null}
    eyes.forEach(e=>e.t+=dt);eyes=eyes.filter(e=>e.t<e.life);
    if(thC===3&&Math.random()<dt*.6&&eyes.length<3)eyes.push({x:OX+14+Math.random()*(BW*C-40),y:OY+Math.random()*BH*C*.8,t:0,life:2+Math.random()*2});
    if(clr){clr.t+=dt;if(clr.t>=.38)finishClear();return}
    gT+=dt;const gi=soft?.035:Math.max(.045,.8*Math.pow(.89,level-1));
    while(gT>=gi){gT-=gi;if(fits(cur.m,cur.x,cur.y+1)){cur.y++;if(soft)score++;lockT=0}else{gT=0;break}}
    if(grounded()){lockT+=dt;if(lockT>.5||resets>14)lock()}else lockT=0;
    themeCheck();hud();
  }
  const pcol=k=>mixc(TD[thP].pc[k],TD[thC].pc[k],tb);
  function cell(x,y,s,k,al,sty,seed){
    const col=pcol(k),gw=TD[tb<.5?thP:thC].glow;b.save();b.globalAlpha=al;
    if(sty===0){b.fillStyle=col;rrPath(b,x+1,y+1,s-2,s-2,4);b.fill();b.fillStyle='rgba(255,255,255,.4)';b.fillRect(x+4,y+3,s-8,3);b.fillStyle='rgba(0,0,0,.16)';b.fillRect(x+3,y+s-6,s-6,3)}
    else if(sty===4){b.shadowColor=col;b.shadowBlur=gw*(.6+.4*Math.sin(t*3+seed));b.strokeStyle=col;b.lineWidth=2;rrPath(b,x+2,y+2,s-4,s-4,5);b.stroke();b.fillStyle='rgba(255,255,255,.07)';b.fill()}
    else{
      b.shadowColor=col;b.shadowBlur=sty===3?2:gw;b.fillStyle=col;rrPath(b,x+1,y+1,s-2,s-2,sty===3?2:4);b.fill();b.shadowBlur=0;
      if(sty===1||sty===2){b.fillStyle='rgba(255,255,255,.28)';b.fillRect(x+4,y+3,s-8,3)}
      if(sty===2){b.globalCompositeOperation='lighter';b.globalAlpha=al*.45;b.fillStyle='#ff0040';b.fillRect(x-1.5,y+2,s-2,s-4);b.fillStyle='#00e5ff';b.fillRect(x+2.5,y+2,s-2,s-4)}
      if(sty===3){b.fillStyle='rgba(0,0,0,.4)';b.fillRect(x+3,y+3,s-6,s-6);b.strokeStyle='rgba(0,0,0,.75)';b.lineWidth=1.4;b.beginPath();b.moveTo(x+s*.2,y);b.lineTo(x+s*.45,y+s*.5);b.lineTo(x+s*.3,y+s);b.stroke();
        if(seed%5===0){b.fillStyle='#8a0303';b.fillRect(x+s*.55,y+1,3,s*.5+(seed%3)*4);b.beginPath();b.arc(x+s*.55+1.5,y+s*.5+(seed%3)*4+1,2.5,0,7);b.fill()}}
    }
    b.restore();
  }
  function mini(k,x0,y0,al){
    const m=PC[k];let r0=9,r1=-1,c0=9,c1=-1;m.forEach((row,r)=>row.forEach((v,q)=>{if(v){r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,q);c1=Math.max(c1,q)}}));
    const s=14,w=(c1-c0+1)*s,h=(r1-r0+1)*s,sx=x0+(90-w)/2,sy=y0+(64-h)/2,sty=tb<.5?thP:thC;
    m.forEach((row,r)=>row.forEach((v,q)=>{if(v)cell(sx+(q-c0)*s,sy+(r-r0)*s,s,k,al,sty,r+q)}));
  }
  function draw(){
    const A=TD[thP],B=TD[thC],sty=tb<.5?thP:thC;
    b.setTransform(dpr*sc,0,0,dpr*sc,0,0);b.save();
    if(shake>0)b.translate((Math.random()-.5)*10*shake,(Math.random()-.5)*10*shake);
    const g=b.createLinearGradient(0,0,0,H);g.addColorStop(0,mixc(A.bg[0],B.bg[0],tb));g.addColorStop(1,mixc(A.bg[1],B.bg[1],tb));b.fillStyle=g;b.fillRect(-12,-12,W+24,H+24);
    const tx=B.tx;b.fillStyle='rgba(128,128,128,.1)';rrPath(b,PX-4,4,94,H-8,10);b.fill();
    b.strokeStyle=tx;b.globalAlpha=.35;b.lineWidth=2;rrPath(b,OX-2,OY-2,BW*C+4,BH*C+4,6);b.stroke();b.globalAlpha=.09;b.lineWidth=1;
    for(let i=1;i<BW;i++){b.beginPath();b.moveTo(OX+i*C,OY);b.lineTo(OX+i*C,OY+BH*C);b.stroke()}
    for(let i=1;i<BH;i++){b.beginPath();b.moveTo(OX,OY+i*C);b.lineTo(OX+BW*C,OY+i*C);b.stroke()}
    b.globalAlpha=1;
    const jit=trans>0?trans*2.5:0;
    for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const v=grid[y][x];if(!v)continue;
      cell(OX+x*C+(jit?(Math.random()-.5)*jit:0),OY+y*C+(jit?(Math.random()-.5)*jit:0),C,v,1,sty,x*7+y*3)}
    if(clr){const a=Math.sin(clr.t/.38*Math.PI*3)*.5+.5;b.fillStyle='rgba(255,255,255,'+(.85*a).toFixed(2)+')';clr.rows.forEach(y=>b.fillRect(OX,OY+y*C,BW*C,C))}
    if(cur&&st!=='over'&&!clr){
      let gy=cur.y;while(fits(cur.m,cur.x,gy+1))gy++;
      cur.m.forEach((row,r)=>row.forEach((v,q)=>{if(v&&gy+r>=0)cell(OX+(cur.x+q)*C,OY+(gy+r)*C,C,cur.k,.2,sty,0)}));
      cur.m.forEach((row,r)=>row.forEach((v,q)=>{if(v&&cur.y+r>=0)cell(OX+(cur.x+q)*C,OY+(cur.y+r)*C,C,cur.k,1,sty,q+r)}));
    }
    b.fillStyle=tx;b.font='700 11px system-ui';b.textAlign='center';b.globalAlpha=.7;
    b.fillText('GUARDAR',PX+45,20);b.fillText('SIGUIENTE',PX+45,112);b.globalAlpha=1;
    if(hold)mini(hold,PX,26,holdUsed?.35:1);
    queue.slice(0,3).forEach((k,i)=>mini(k,PX,118+i*72,1));
    parts.forEach(p=>{b.globalAlpha=Math.max(0,1-p.t/p.life);b.fillStyle=p.col;b.fillRect(p.x,p.y,3,3)});b.globalAlpha=1;
    eyes.forEach(e=>{const a=Math.sin(e.t/e.life*Math.PI);b.save();b.globalAlpha=a*.9;b.shadowColor='#f00';b.shadowBlur=10;b.fillStyle='#d00';[0,16].forEach(o=>{b.beginPath();b.ellipse(e.x+o,e.y,4.5,2.4,0,0,7);b.fill()});b.fillStyle='#000';[0,16].forEach(o=>{b.beginPath();b.arc(e.x+o,e.y,1.3,0,7);b.fill()});b.restore()});
    if(thC>=2){b.fillStyle='rgba(0,0,0,.14)';for(let y=0;y<H;y+=3)b.fillRect(0,y,W,1)}
    if(thC===3||(trans>0&&thC===3)){const pu=.5+.2*Math.sin(t*2.2),vg=b.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(40,0,0,'+pu.toFixed(2)+')');b.fillStyle=vg;b.fillRect(0,0,W,H);
      if(Math.random()<.015){b.fillStyle='rgba(0,0,0,.45)';b.fillRect(0,0,W,H)}}
    if(flash>0){b.fillStyle='rgba(255,255,255,'+(flash*.75).toFixed(2)+')';b.fillRect(0,0,W,H)}
    if(msg){b.globalAlpha=Math.max(0,1-msg.t/1.1);b.fillStyle=tx;b.font='800 22px system-ui';b.textAlign='center';b.fillText(msg.txt,OX+BW*C/2,OY+BH*C*.32-msg.t*30);b.globalAlpha=1}
    if(st!=='play'){b.fillStyle='rgba(8,8,24,.55)';b.fillRect(OX,OY,BW*C,BH*C);b.fillStyle='#fff';b.font='800 26px system-ui';b.textAlign='center';
      b.fillText({ready:'Pulsa Jugar',paused:'Pausado',over:'Fin del juego'}[st],OX+BW*C/2,OY+BH*C/2);
      if(st==='over'){b.font='600 16px system-ui';b.fillText('Puntos: '+score,OX+BW*C/2,OY+BH*C/2+30)}}
    b.restore();
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.drawImage(buf,0,0);
    if(gl>.03){
      const n=1+Math.floor(gl*5);
      for(let i=0;i<n;i++){const sy=Math.random()*cv.height,sh=8+Math.random()*cv.height*.07*(gl+.3),dx=(Math.random()-.5)*46*gl*dpr;c.drawImage(buf,0,sy,cv.width,sh,dx,sy,cv.width,sh)}
      if(gl>.25){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.3;c.drawImage(buf,-4*gl*dpr,0);c.drawImage(buf,4*gl*dpr,1);c.restore()}
    }
  }
  const panel=$('#gp-tetris');
  function fit(){const wrap=cv.parentElement;if(panel.classList.contains('gfs')&&wrap&&wrap.clientWidth>40&&wrap.clientHeight>40)return Math.min(wrap.clientWidth,wrap.clientHeight*W/H);return gSize(cv,W,H,16,420)}
  addEventListener('gfs',()=>{if(cv.offsetParent)resize()});
  function resize(){
    const size=fit();sc=size/W;dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=buf.width=Math.round(size*dpr);cv.height=buf.height=Math.round(H*sc*dpr);
    cv.style.width=Math.round(size)+'px';cv.style.height=Math.round(H*sc)+'px';draw();
  }
  // Controles por botones: el tablero no responde a toques ni deslizamientos.
  const tetControls=document.querySelectorAll('#gp-tetris .tetris-controls button');
  tetControls.forEach(b=>{
    const a=b.dataset.tet;let repeat=null;
    const act=()=>{
      if(st==='ready'||st==='over')start();
      if(st!=='play')return;
      if(a==='left')move(-1);
      else if(a==='right')move(1);
      else if(a==='rotate')rotate(1);
      else if(a==='down')soft=true;
      else if(a==='drop')hardDrop();
    };
    const stop=()=>{if(repeat){clearInterval(repeat);repeat=null}if(a==='down')soft=false};
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}
      act();
      if(a==='left'||a==='right')repeat=setInterval(act,125);
    });
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,stop));
    b.addEventListener('click',e=>{
      if(e.detail!==0)return;
      act();if(a==='down'){soft=true;setTimeout(()=>{soft=false},180)}
    });
  });
  addEventListener('blur',()=>{soft=false});
  $('#tet-start').onclick=()=>{if(st!=='play')start()};
  $('#tet-hold').onclick=holdPiece;
  $('#tet-pause').onclick=()=>{if(st==='play')st='paused';else if(st==='paused')st='play';hud()};
  function loop(now){
    const dt=Math.min(.05,(now-last)/1000||.016);last=now;
    const active=isActive('tetris');
    if(active&&!wasActive)resize();
    if(!active&&st==='play'){st='paused';hud()}
    if(st==='play')update(dt);else if(st!=='ready'){t+=dt;tb=Math.min(1,tb+dt/2.6)}
    if(active)draw();
    wasActive=active;
    if(active)requestAnimationFrame(loop);else setTimeout(()=>requestAnimationFrame(loop),250);
  }
  reset();resize();requestAnimationFrame(loop);
})();


/* === ACCESIBILIDAD: nombres para lectores de pantalla === */
(()=>{
  const fix=root=>{
    root.querySelectorAll('button,[role=button]').forEach(b=>{
      if(b.getAttribute('aria-label'))return;const t=(b.textContent||'').trim();
      if(t==='✕'||t==='×')b.setAttribute('aria-label','Quitar');else if(!t)b.setAttribute('aria-label',b.title||'Botón');
    });
    root.querySelectorAll('input:not([type=hidden]):not([aria-label]),select:not([aria-label]),textarea:not([aria-label])').forEach(i=>{
      if((i.labels&&i.labels.length)||i.closest('label'))return;const p=i.placeholder||i.title;if(p)i.setAttribute('aria-label',p);
    });
  };
  let tmr=0;const again=()=>{clearTimeout(tmr);tmr=setTimeout(()=>fix(document.body),400)};
  const t=$('#toast');if(t){t.setAttribute('role','status');t.setAttribute('aria-live','polite')}
  const nav=document.querySelector('nav');if(nav)nav.setAttribute('aria-label','Secciones');
  const m=document.querySelector('main');if(m&&!m.id)m.id='contenido';
  fix(document.body);try{new MutationObserver(again).observe(document.body,{childList:true,subtree:true})}catch(e){}
})();

/* === AVISOS DEL TELÉFONO (sin servidor: funcionan con la app abierta o en segundo plano) === */
const NOTI={ok(){return 'Notification' in window&&Notification.permission==='granted'&&ls.get('nr_notif')!==false}};
const notiPref=t=>{const p=ls.get('nr_noti_tabs')||{};return p[t]!==false};
const notiQuiet=()=>{if(!ls.get('nr_noti_quiet'))return false;const h=new Date().getHours();return h>=23||h<8};
const notiSeen=new Map();
function notiDup(body){const now=Date.now();for(const [k,t] of notiSeen)if(now-t>8000)notiSeen.delete(k);if(notiSeen.has(body))return true;notiSeen.set(body,now);return false}
function sysNotify(body,tab){
  if(document.visibilityState==='visible'||!NOTI.ok()||!notiPref(tab||'home')||notiQuiet()||notiDup(body))return;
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
function renderNotiTypes(){
  const box=$('#noti-types');if(!box)return;box.textContent='';
  const prefs=ls.get('nr_noti_tabs')||{};
  [...document.querySelectorAll('nav button[data-t]')].filter(b=>b.dataset.t!=='set').forEach(b=>{
    const t=b.dataset.t,lab=el('label','chk'),inp=el('input');inp.type='checkbox';inp.checked=prefs[t]!==false;
    inp.onchange=()=>{const p=ls.get('nr_noti_tabs')||{};p[t]=inp.checked;ls.set('nr_noti_tabs',p)};
    lab.append(inp,el('span','',' '+b.textContent.trim()));box.appendChild(lab);
  });
  const q=el('label','chk'),qi=el('input');qi.type='checkbox';qi.checked=!!ls.get('nr_noti_quiet');qi.onchange=()=>ls.set('nr_noti_quiet',qi.checked);
  q.append(qi,el('span','',' No molestar de 23:00 a 08:00'));box.appendChild(q);
}
$('#noti-btn').onclick=async()=>{
  if(NOTI.ok()){ls.set('nr_notif',false);renderNoti();return toast('Avisos desactivados')}
  let p=Notification.permission;
  if(p!=='granted'){try{p=await Notification.requestPermission()}catch(e){}}
  if(p==='granted'){ls.set('nr_notif',true);toast('Avisos activados 🔔')}
  renderNoti();
};
renderNoti();renderNotiTypes();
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

me=ls.get('nr_me');invited=clean(location.hash);const savedRoom=clean(ls.get('nr_room'));room=invited||savedRoom||newCode();
if(me&&invited&&savedRoom&&invited!==savedRoom){const other=invited;room=savedRoom;invited='';setTimeout(async()=>{if(await nrConfirm('Este enlace es de otra sala. ¿Querés cambiar de sala?')){room=other;ls.set('nr_room',room);try{history.replaceState(null,'','#'+room)}catch(e){}listenRoom(room);renderAll()}},0)}
ls.set('nr_room',room);try{history.replaceState(null,'','#'+room)}catch(e){}
renderAll();if(!me)welStep(1);

(async()=>{
  try{
    const app=initializeApp(firebaseConfig);
    try{db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})})}
    catch(e){const {getFirestore}=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js');db=getFirestore(app)}
    auth=getAuth(app);
    getRedirectResult(auth).then(result=>{
      if(result&&result.user){toast('Cuenta vinculada con Google ✅');refreshAcct()}
    }).catch(googleLinkError);
    onAuthStateChanged(auth,user=>{
      if(user){
        document.documentElement.classList.remove('nr-boot');
        // No abrir automáticamente una sala recibida por enlace antes de que
        // la persona elija unirse. Así puede crear una sala propia sin cargar
        // ni mostrar datos de la sala que venía en el enlace.
        if(me){wel.classList.add('hide');document.body.classList.remove('lock');document.documentElement.classList.remove('nr-gate');listenRoom(room)}
        updateConnectionLabel();setTimeout(beat,1500);
        if(!me)welStep(2);
      }
      else if(!me)welStep(1);
      else if(navigator.onLine){document.documentElement.classList.remove('nr-boot');clearRoomListeners();welStep(1);toast('Tu sesión se cerró: volvé a entrar con tu cuenta')}
      else{document.documentElement.classList.remove('nr-boot');$('#conn').textContent='Sin internet'}
    });
  }catch(e){document.documentElement.classList.remove('nr-boot');$('#conn').textContent='Error de conexión';console.error(e)}
})();
window.nrSnd=k=>{try{SND.play(k)}catch(e){}};
