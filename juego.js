/* En una Smart TV: menos partículas, eco más corto y más margen para la música */
const TV=/Tizen|SMART-?TV|SmartTV|Web0S|NetCast|HbbTV/i.test(navigator.userAgent);
if(!CSS.supports('width','min(1px,2px)')){const u=()=>document.documentElement.style.setProperty('--u',Math.min(innerWidth/100,innerHeight*.0175)+'px');u();addEventListener('resize',u)}
const $=i=>document.getElementById(i), h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PTS=[10,8,6,4,2], ME=Math.random().toString(36).slice(2,8);
const spr=(t,c='spr')=>`<svg class="${c}" aria-hidden="true"><use href="#s${t}"/></svg>`;

/* ---------- Contenido (editable desde el panel) ---------- */
const RP=20, CONTENT={v:5,rev:0,by:'',n:4,teams:[...BASE_EQ],usadas:[],...armar(0)};
const VIEJAS=["¿Qué pasa siempre en la cena de Navidad?", "¿Qué hace la abuela en cuanto llegas a su casa?", "¿Qué le piden las niñas a Santa?", "Algo que dicen los papás y nunca cumplen", "¿Qué se te olvida cuando sales de viaje?", "Un animal que da miedo", "Pretexto para no lavar los platos", "¿Qué aparece debajo del sillón?", "¿Qué le pones a los hot cakes?", "Propósito de Año Nuevo que nadie cumple"], VIEJOS_EQ=['Los Abuelos','Familia Azul','Familia Verde','Familia Amarilla'];
/* equipos en juego: 2, 3 o 4 */
const NT=()=>Math.max(2,Math.min(4,C.n||4)), EQ=()=>C.teams.slice(0,NT()), IX=()=>[0,1,2,3].slice(0,NT()), PJ=()=>S.scores.slice(0,NT()), todos=x=>!!RETOS[x.k]?.todos;
const di=(a,n)=>a[Math.abs(n|0)%a.length];

/* ---------- Estado ---------- */
const FRESH=()=>({rev:0,by:'',view:'lobby',idx:-1,phase:'intro',scores:[0,0,0,0],before:[0,0,0,0],open:[0,0,0,0,0],late:[0,0,0,0,0],strikes:0,turn:-1,out:[],pool:0,won:null,k:0,shown:0,order:[0,1,2,3],qi:0,qa:[],t:{id:0,dur:20,left:20,on:0},st:-1,tried:[],bo:0,bs:1,sg:0,song:0,auto:0,mon:1,mvol:.7,think:20,mute:0,vol:.75,fx:null});
/* contenido guardado con la versión anterior: se respeta lo editado y se agrega lo nuevo */
const mig=c=>{if(c.v===5)return c;const o=JSON.parse(JSON.stringify(c)),d=JSON.parse(JSON.stringify(CONTENT));d.rev=o.rev;d.by=o.by;
 d.teams=d.teams.map((n,i)=>o.teams[i]&&!VIEJOS_EQ.includes(o.teams[i])?o.teams[i]:n);
 const mias=o.show.filter(x=>x.t==='r'&&!VIEJAS.includes(x.q));for(const m of mias.slice(0,10)){const j=d.show.findIndex(x=>x.t==='r'&&!x.mia&&!!x.kids===!!m.kids);if(j>=0)d.show[j]={...m,mia:1}}return d};
let S=FRESH(), C=JSON.parse(JSON.stringify(CONTENT)), role='', tab='jugar', link='', hist=[], edit=-1, lastFx=0;
const item=()=>C.show[S.idx]||{t:'',a:[]}, copy=o=>JSON.parse(JSON.stringify(o));
const num=i=>C.show.slice(0,i+1).filter(x=>x.t==='r'&&!x.off).length, tot=()=>C.show.filter(x=>x.t==='r'&&!x.off).length;
const nextIdx=i=>{for(let j=i+1;j<C.show.length;j++)if(!C.show[j].off)return j;return -1};
const label=i=>{const x=C.show[i];return x?x.t==='r'?'Ronda '+num(i):x.name:'Podio'};
const fx=(n,a)=>S.fx={id:Date.now()+Math.random(),n,a};
const stop=()=>{S.t={...S.t,on:0,id:S.t.id+1,left:S.t.dur}};
const start=(dur,left=dur,wait=0)=>{S.t={id:S.t.id+1,dur,left,on:1,wait}};
const nextSt=()=>IX().slice(1).map(k=>(S.turn+k)%NT()).find(t=>!S.tried.includes(t))??-1;
const auto=()=>{if(S.auto&&S.phase==='play')start(S.think,S.think,2.5)};
const go=i=>{Object.assign(S,{view:'show',idx:i,phase:'intro',before:[...S.scores],open:[0,0,0,0,0],late:[0,0,0,0,0],strikes:0,turn:-1,out:[],st:-1,tried:[],pool:0,won:null,k:0,shown:0,qi:0,qa:[]});stop();fx('intro')};
const give=(t,p)=>{S.scores[t]+=p;S.won={t,p};fx('win',t)};
const quickEnd=()=>{const p=S.qa.reduce((a,x)=>a+x.p,0)*2;stop();S.phase='res';give(S.order[S.k],p)};
let pausaEn=0,sonando=0;const BR=15000;
const A={
 lobby(){S.view='lobby';stop()}, rules(){S.view='rules';stop();fx('intro')},
 go(i){go(+i)}, begin(){const n=nextIdx(-1);go(n)},
 duel(){S.phase='duel';fx('flip')},
 buzz(t){t=+t;if(t>=NT()||S.phase!=='duel'||S.turn>=0||S.out.includes(t))return false;S.turn=t;fx('buzz',t)},
 open(i){i=+i;const x=item();if(x.t!=='r'||S.view!=='show'||S.open[i]||S.phase==='intro'||S.phase==='duel'&&S.turn<0)return false;S.open[i]=1;stop();
  if(S.phase==='done'){S.late[i]=1;fx('flip');return}
  S.pool+=PTS[i]*x.m;fx('ding',i);if(S.phase==='duel')S.phase='play';
  if(S.phase==='steal')A.award(S.st);else if(S.phase==='play'){if(S.open.every(Boolean))A.award(S.turn);else auto()}},
 strike(){stop();if(S.phase==='duel'){if(S.turn<0)return false;S.out.push(S.turn);S.turn=-1;if(S.out.length>=NT())S.out=[];fx('strike',1)}
  else if(S.phase==='play'){S.strikes++;fx('strike',S.strikes);if(S.strikes>2){S.phase='steal';S.tried=[];S.st=nextSt()}else auto()}
  else if(S.phase==='steal'){S.tried.push(S.st);S.st=nextSt();if(S.st<0)A.award(S.turn);else fx('strike',1)}else return false},
 pick(t){t=+t;if(S.phase!=='steal'||t===S.turn||S.tried.includes(t))return false;S.st=t},
 award(t){stop();S.phase='done';give(+t,S.pool)},
 rest(){let i=4;while(i>=0&&S.open[i])i--;if(i<0)return false;return A.open(i)},
 race(){stop();S.view='race';fx('race')},
 next(){const n=nextIdx(S.idx);n<0?A.podium():go(n)},
 clock(d){const x=item();start(+d||S.think,undefined,S.view==='show'&&x.t==='m'&&!todos(x)?3:0)}, pause(){S.t={id:S.t.id+1,dur:S.t.dur,left:Math.max(0,left()),on:S.t.on?0:1,wait:0}}, unclock(){stop()},
 mini(){S.phase='item';S.k=0;S.won=null;S.shown=0;fx('flip')},
 hit(t){stop();S.shown=1;give(+t,RP)},
 show(){stop();S.shown=1;fx('flip')},
 mnext(){const x=item();stop();S.won=null;S.shown=0;if(++S.k>=(todos(x)?x.items.length:NT()))A.race();else fx('flip')},
 quick(){S.order=IX().sort((a,b)=>S.scores[a]-S.scores[b]);S.k=0;S.phase='ready';S.qi=0;S.qa=[];S.won=null;fx('flip')},
 qrun(){S.phase='run';S.qi=0;S.qa=[];start(item().sec,undefined,3)},
 q(v){v=+v;if(S.phase!=='run')return false;const q=C.quick[S.k][S.qi];S.qa.push(v<0?{a:'—',p:0}:{a:q[1][v],p:PTS[v]});fx(v<0?'bad':'ding');if(++S.qi>4)quickEnd()},
 qend(){quickEnd()},
 qnext(){if(++S.k>=NT()){A.podium();return}S.phase='ready';S.qi=0;S.qa=[];S.won=null;fx('flip')},
 podium(){stop();S.view='podium';S.k=NT()===2?1:0;fx('roll')},
 pod(){S.k++;fx(S.k>3?'champ':'ding');if(S.k===3)fx('roll')},
 pausa(){if(S.view==='break'){S.view=S.back||'lobby';S.bo+=1+Math.floor((Date.now()-(pausaEn||Date.now()))/BR)}else{S.back=S.view;S.view='break';pausaEn=Date.now();stop()}},
 norm(){if(S.view!=='show')return false;go(S.idx);S.fx=null},
 joke(){S.bo++}, song(v){S.song=v===undefined||v===''?(sonando+1)%CANCIONES.length:+v;S.sg++;sonando=S.song}, mon(){S.mon=S.mon===0?1:0}, mvol(v){S.mvol=+v}, auto(){S.auto=S.auto?0:1},
 pts(v){const[t,d]=v.split(',').map(Number);S.scores[t]=Math.max(0,S.scores[t]+d)},
 sound(n){fx('amb',n)}, mute(){S.mute=S.mute?0:1}, vol(v){S.vol=+v}, think(v){S.think=+v},
 reset(){const{rev,mute,vol,mvol,mon,think,auto,sg,song}=S;S={...FRESH(),rev,mute,vol,mvol,mon,think,auto,sg,song,bs:1+Math.random()*1e6|0}}
};
function act(n,v){
 if(n==='undo'){const p=hist.pop();if(!p)return;const r=S.rev;S={...p,rev:r,fx:null,mute:S.mute,vol:S.vol,mvol:S.mvol,mon:S.mon,sg:S.sg,song:S.song};S.t={...S.t,on:0,id:Date.now()}}
 else{const p=copy(S);if(A[n](v)===false)return;if(!['sound','mute','vol','think','mvol','mon','song','joke','auto'].includes(n)){hist.push(p);if(hist.length>40)hist.shift()}}
 S.rev++;S.by=ME;push('s');render()
}
/* El siguiente paso lógico: un solo botón grande para el conductor */
function main(){
 const x=item();
 if(S.view==='break')return['Volver al juego','pausa'];
 if(S.view==='lobby')return['Explicar cómo se juega','rules'];
 if(S.view==='rules')return S.idx<0?['Empezar la ronda 1','begin']:['Volver a los puntos','race'];
 if(S.view==='podium')return S.k>3?null:[[NT()===3?'Mostrar el tercer lugar':'Mostrar cuarto y tercero','Mostrar el segundo lugar','¡Redoble! Y el campeón es…','¡Revelar al campeón!'][S.k],'pod'];
 if(S.view==='race'){const n=nextIdx(S.idx);return['Sigue: '+(n<0?'el podio final':label(n)),'next']}
 if(x.t==='r'){
  if(S.phase==='intro')return['Mostrar la pregunta','duel'];
  if(S.phase==='play')return S.t.on?null:['Dar '+S.think+' segundos','clock',S.think];
  if(S.phase==='steal')return S.t.on?null:['Dar '+S.think+' segundos','clock',S.think];
  if(S.phase==='done')return S.open.every(Boolean)?['Ver cómo vamos','race']:['Destapar las que faltaron','rest'];
  return null}
 if(x.t==='m'){
  if(S.phase==='intro')return['Empezar el reto','mini'];
  if(S.won||S.shown)return[S.k+1<(todos(x)?x.items.length:NT())?(x.k==='emoji'?'Siguiente película':x.k==='dedo'?'El siguiente acusado':'Turno de '+C.teams[S.k+1]):'Ver cómo vamos','mnext'];
  return S.t.on||x.k==='dedo'?null:['Arrancar '+x.sec+' segundos','clock',x.sec]}
 if(x.t==='q'){
  if(S.phase==='intro')return['Ver quién va primero','quick'];
  if(S.phase==='ready')return['¡Arrancar '+x.sec+' segundos!','qrun'];
  if(S.phase==='run')return left()<=0?['Se acabó el tiempo: sumar puntos','qend']:null;
  return[S.k+1<NT()?'Turno de '+C.teams[S.order[S.k+1]]:'Ir al podio','qnext']}
 return null}
function say(){
 const x=item(),T=t=>`<b>${h(C.teams[t])}</b>`,p=(k)=>`<i>Carrilla: “${di(PICA[k],S.idx*3+S.strikes+S.out.length+PJ().reduce((a,b)=>a+b,0))}”</i>`;
 if(S.view==='break')return'Chistes, misiones y brindis corren solitos en la tele. Regresa cuando ya tengan bebida en la mano.';
 if(S.view==='lobby')return'Elige cuántos equipos juegan y ponles nombre. Repartan a las niñas: que haya al menos una por equipo.';
 if(S.view==='rules')return'Lee los cuatro pasos en voz alta, con voz de concurso.';
 if(S.view==='podium')return S.k>3?(PJ().filter(v=>v===Math.max(...PJ())).length>1?'¡Empate! Hagan un duelo rápido y súmale 2 puntos a quien gane, en <b>Puntos</b>.':'¡Foto con los campeones! Y los demás, a recoger la mesa.'):'Haz suspenso antes de cada botón. Que sufran tantito.';
 if(S.view==='race')return'Di quién va ganando y pide un aplauso.'+p('race');
 if(x.t==='r')return{
  intro:x.kids?'Les toca a las niñas. Pasa <b>una por equipo</b>; si a un equipo le falta, que adopte a una.':'Pasa <b>uno por equipo</b> al frente. Que no sea el mismo de siempre.',
  duel:S.turn<0?'Lee la pregunta fuerte. Toca al equipo que <b>levantó la mano primero</b>, o pon este celular en la mesa como botonera.'+p('duelo'):`Contesta ${T(S.turn)}. ¿Está en la lista? Tócala y su equipo sigue. ¿No está? <b>Falló</b>.`,
  play:S.t.on&&left()<=0?`Se acabó el tiempo de ${T(S.turn)}. Acepta la respuesta o marca la X.`:`Contesta ${T(S.turn)}, uno por uno y sin soplar. Si está, tócala. Si no, marca la X.`+(S.strikes?p('error'):''),
  steal:`¡A robar! ${T(S.st)} se pone de acuerdo y da <b>una sola respuesta</b>. Si está, tócala y se lleva todo. Si no, <b>Falló</b> y va el siguiente.`+p('robo'),
  done:S.won?`${S.won.p} puntos para ${T(S.won.t)}. ¡Aplauso!`+p('bien'):''}[S.phase];
 if(x.t==='m'){if(S.phase==='intro')return h(x.rule);const it=h(x.items[S.k]);
  return x.k==='emoji'?`Es <b>${it}</b>. Toca al primer equipo que la grite.`:x.k==='dedo'?`Lee: “¿Quién es más probable que <b>${it}</b>?” Cuenta hasta tres y que todos señalen. Toca al equipo del más señalado.`:x.k==='traba'?`Pasa uno de ${T(S.k)}. Lo dice <b>tres veces</b> sin trabarse.`:`Pasa uno de ${T(S.k)}. Enséñale en secreto: <b>${it}</b>`}
 if(x.t==='q')return{intro:'Pasan <b>dos por equipo</b>. Empieza el que va en último lugar. Todo vale doble.',ready:`Pasan dos de ${T(S.order[S.k])}. Se turnan para contestar 5 preguntas.`,run:'Lee rápido y toca la respuesta que más se parezca.',res:'¡Aplauso! Aunque haya estado feo.'}[S.phase];
 return''}

/* ---------- Sincronización: misma compu, sala en vivo y base de datos ---------- */
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
let bc=null,tvOn=0;try{bc=new BroadcastChannel('basilios')}catch{}
const newer=(a,b)=>a&&typeof a.rev==='number'&&(a.rev>b.rev||a.rev===b.rev&&a.by>b.by);
const valid=o=>o&&Array.isArray(o.scores)&&o.scores.length===4&&Array.isArray(o.open)&&o.t;
const validC=o=>o&&Array.isArray(o.show)&&Array.isArray(o.teams)&&Array.isArray(o.quick);
function take(k,o,quiet){
 if(k==='s'&&valid(o)&&newer(o,S)){S={...FRESH(),...copy(o)};if(quiet&&S.fx)lastFx=S.fx.id;store('bas-s',S);render()}
 if(k==='c'&&validC(o)&&newer(o,C)){C=mig(copy(o));store('bas-c',C);render()}}
function push(k){const o=copy(k==='s'?S:C);store('bas-'+k,o);bc?.postMessage({k,o});mandar(k,o)}
bc&&(bc.onmessage=e=>{const m=e.data||{};if(m.k==='hola'){bc.postMessage({k:'s',o:copy(S)});bc.postMessage({k:'c',o:copy(C)});if(role==='tv')bc.postMessage({k:'tv'})}else if(m.k==='tv'){tvOn=1;pill()}else take(m.k,m.o)});
function pill(){const e=document.querySelector('.pn .dot');if(!e)return;const ok=role==='tv'?conectado():tvOn||teleViva();e.classList.toggle('ok',!!ok);
 const t=role==='tv'?(ok?'Lista para el celular':'Sin internet: usa este panel'):ok?'Tele conectada':conectado()?'Abre el juego en la tele':'Conectando…';if(e.textContent!==t)e.textContent=t}

/* ---------- Reloj local ---------- */
let T0={id:-1,at:0};
const since=()=>{if(T0.id!==S.t.id)T0={id:S.t.id,at:performance.now()};return(performance.now()-T0.at)/1000-(S.t.wait||0)};
function waiting(){return S.t.on?Math.max(0,-since()):0}
function left(){const t=S.t,e=since();return t.on?Math.max(0,Math.min(t.left,t.left-e)):t.left}

/* ---------- Pantalla de la tele ---------- */
let html='';
const set=(el,s)=>{if(el._h!==s){el._h=s;el.innerHTML=s}};
function count(el,to){const a=+el.dataset.n||0;el.dataset.n=to;clearInterval(el._i);if(a===to||calm()){el.textContent=to;return}const t0=performance.now();el._i=setInterval(()=>{const q=Math.min(1,(performance.now()-t0)/900);el.textContent=Math.round(a+(to-a)*q*(2-q));if(q===1)clearInterval(el._i)},40)}
function strip(){const mx=Math.max(...PJ()),x=item(),cur=S.view==='show'?(x.t==='r'?S.phase==='steal'?S.st:S.phase!=='done'?S.turn:-1:x.t==='m'&&S.phase==='item'&&!todos(x)?S.k:x.t==='q'&&S.phase!=='intro'?S.order[S.k]:-1):-1,e=$('strip');
 e.hidden=/podium|race|lobby|rules/.test(S.view);
 e.style.setProperty('--n',NT());e.style.setProperty('--nf',[0,0,3.6,2.8,2.05][NT()]);set(e,EQ().map((n,t)=>`<div class="t${t}"><svg class="cr"><use href="#crown"/></svg>${spr(t,'')}<b data-n="${S.scores[t]}">${S.scores[t]}</b><span>${h(n)}</span></div>`).join('').replace(/(<b data-n=")\d+(">)\d+/g,'$10$20'));
 [...e.children].forEach((d,t)=>{d.classList.toggle('turn',cur===t);d.firstElementChild.style.display=mx>0&&S.scores[t]===mx?'':'none';const b=d.querySelector('b');if(+b.dataset.n!==S.scores[t])count(b,S.scores[t])})}
function lead(){const P=PJ(),mx=Math.max(...P),mn=Math.min(...P),w=IX().filter(t=>P[t]===mx),z=IX().filter(t=>P[t]===mn),r=[...P].sort((a,b)=>b-a),d=r[0]-r[1],sd=S.idx+mx;
 if(!mx)return['Todos en cero: nadie ha hecho el ridículo… todavía','',''];
 const cola=z.length===1&&mn<mx?C.teams[z[0]]+': '+di(COLA,sd):'';
 if(w.length>1)return['¡Empate en primer lugar!',w.map(t=>C.teams[t]).join(' y ')+' no se sueltan',cola];
 return['Primer lugar: '+C.teams[w[0]],d<=6?`Con solo ${d} ${d===1?'punto':'puntos'} de ventaja. ¡Se sienten los nervios!`:d>70?`Con ${d} puntos de ventaja. ¡Que alguien los detenga!`:`Con ${d} puntos de ventaja`,cola]}
/* orden de la pausa: dos chistes y una de participar, sin repetir hasta terminar la lista */
let listaP=[],semP=null;
function pausaLista(){if(semP===S.bs)return listaP;semP=S.bs;const z=azar(S.bs||1),c=mezcla(CHISTES,z).map(x=>['Chiste para la mesa',...x]),o=mezcla([...MISIONES.map(x=>['Misión relámpago',x,'']),...CARRILLA.map(x=>['Pase de lista',x,'']),...BRINDIS.map(x=>['¡Arriba los vasos!',x,''])],z);listaP=[];while(c.length||o.length){if(c.length)listaP.push(c.pop());if(o.length)listaP.push(o.pop())}return listaP}
let bAt=0,bId='';
function extras(){const x=item(),r=S.view==='show'&&x.t==='r'&&S.phase!=='intro',fiesta=S.view!=='show'||S.phase==='intro';$('chip').hidden=!r;if(r)set($('chip'),`Ronda ${num(S.idx)} de ${tot()}${x.m>1?` · <em>vale ${['','','doble','triple'][x.m]}</em>`:''}`);
 $('flk').hidden=!fiesta;$('lights').hidden=!fiesta||S.view==='podium';
 const k=[S.view,S.idx,S.phase==='intro',S.phase==='ready'||x.t==='m'&&S.k].join();if(extras.k!==k){if(extras.k){const w=$('wipe');w.classList.remove('go');void w.offsetWidth;w.classList.add('go');clearTimeout(extras.t);extras.t=setTimeout(()=>w.classList.remove('go'),950)}extras.k=k}}
function stage(){
 const st=$('stage'),x=item();
 if(S.view==='lobby')return set(st,`<div class="lob"><div><div class="logo"><span>100</span><span>Basilios</span><span>dijeron</span></div>${code?`<div class="qr">${qr()}<div><b class="f">Conductor:</b><br>escanea con tu celular<br>Código: <b class="f" style="color:var(--c3)">${code.slice(0,5)} ${code.slice(5)}</b></div></div>`:''}</div><div class="cast">${EQ().map((n,t)=>`<div>${spr(t)}${h(n)}</div>`).join('')}</div></div>`);
 if(S.view==='rules')return set(st,`<div><h1>¿Cómo se juega?</h1><div class="steps">${[['hand','El duelo','Pasa uno por equipo. La mano más rápida contesta.'],['tab','Todos juntos','Quien gana el duelo juega: su equipo completo busca las 5 respuestas.'],['xxx','¡A robar!','A las tres X, los demás equipos pueden quedarse con esos puntos.'],['crown','La gloria','Gana quien sume más. Ojo: la final vale doble y puede cambiarlo todo.']].map((s,t)=>`<div class="t${t}" style="color:var(--ink)"><svg aria-hidden="true" ${s[0]==='tab'?'viewBox="0 0 120 90"':s[0]==='xxx'?'viewBox="0 0 150 60"':''} style="color:var(--ink)">${s[0]==='tab'?[0,1,2,3,4].map(i=>`<rect x="6" y="${4+i*17}" width="108" height="14" rx="4" fill="${i<2?'#fff':'#5d0a4d'}"/><rect x="${i<2?92:52}" y="${4+i*17}" width="${i<2?22:16}" height="14" rx="4" fill="${i<2?'#95d64e':'#ffdc4a'}"/>`).join(''):s[0]==='xxx'?[0,50,100].map(x=>`<path transform="translate(${x} 5) scale(.5)" d="M20 6 50 34 80 6 94 20 66 50 94 80 80 94 50 66 20 94 6 80 34 50 6 20z" fill="#f0273d" stroke="#fff" stroke-width="7"/>`).join(''):`<use href="#${s[0]}"/>`}</svg><b>${s[1]}</b>${s[2]}</div>`).join('')}</div></div>`);
 if(S.view==='race'){const mx=Math.max(80,...S.scores),w=v=>11+v/mx*41,k=`race${S.rev}`;
  if(st._k===k)return;st._k=k;st._h='';st.innerHTML=`<div class="race"><h2>${h(lead()[0])}</h2><p style="margin:0;color:var(--c3);min-height:1.2em">${h(lead()[1])}</p>${EQ().map((n,t)=>`<div class="lane t${t}"><div class="bar" style="width:${w(S.before[t])}%" data-w="${w(S.scores[t])}">${spr(t)}</div><div class="nm">${h(n)}</div><div class="pt">${S.scores[t]>S.before[t]?`<small>+${S.scores[t]-S.before[t]}</small>`:''}${S.scores[t]}</div></div>`).join('')}<p class="cola">${h(lead()[2])}</p></div>`;
  setTimeout(()=>st.querySelectorAll('.bar').forEach(b=>b.style.width=b.dataset.w+'%'),500);return}
 if(S.view==='break'){const L=pausaLista();if(bId!==''+S.bo){bId=''+S.bo;bAt=Date.now()}const el=Date.now()-bAt,j=L[(S.bo+Math.floor(el/BR))%L.length],late=el%BR>5600;return set(st,`<div><div class="tag">${j[0]}</div><h1 style="margin:.5em 0 .3em;font-size:calc(var(--u)*${Math.max(4.8,Math.min(8,172/j[1].length)).toFixed(1)})">${h(j[1])}</h1><h2 style="min-height:2.1em;color:var(--c3)">${late?h(j[2]):''}</h2><div style="display:flex;justify-content:center;gap:4%">${IX().map(t=>spr(t)).join('')}</div></div>`)}
 if(S.view==='podium'){const o=IX().sort((a,b)=>S.scores[b]-S.scores[a]),mx=S.scores[o[0]],ti=o.filter(t=>S.scores[t]===mx),pos=[3,1,0,2].filter(p=>p<NT()),H=[15,11,8,5],on=p=>S.k>3||p>=2&&S.k>0||p===1&&S.k>1;
  st._k='';const win=ti.map(t=>C.teams[t]).join(' y ');return set(st,`<div><h1 style="font-size:calc(var(--u)*${S.k>3?Math.max(3.4,Math.min(8,160/(win.length+15))).toFixed(1):7})">${S.k>3?(ti.length>1?'¡Empate! '+ti.map(t=>h(C.teams[t])).join(' y '):'¡Campeones: '+h(C.teams[o[0]])+'!'):S.k===3?'Y el campeón es…':'El podio de la gloria'}</h1>${S.k>3?`<p style="margin:0">${ti.length>1?'Esto se arregla con un duelo':'Los demás: a recoger la mesa, con cariño'}</p>`:''}<div class="pod">${pos.map(p=>{const t=o[p];return`<div class="t${t}${on(p)?' on':''}">${p===0?'<svg class="cr"><use href="#crown"/></svg>':''}${spr(t)}${on(p)?h(C.teams[t]):''}<div class="blk" style="height:calc(var(--u)*${H[p]})">${on(p)?S.scores[t]:''}</div></div>`}).join('')}</div></div>`)}
 st._k='';
 if(x.t==='r'){
  if(S.phase==='intro'){const n=num(S.idx),nk=C.show.slice(0,S.idx).filter(y=>y.t==='r'&&y.kids&&!y.off).length,ti=x.kids?di(TITNINAS,nk):n===tot()?TITULOS[9]:di(TITULOS.slice(0,9),n-1);
   return set(st,`<div><span class="tag">Ronda ${n} de ${tot()}</span><h1 style="font-size:calc(var(--u)*${Math.max(7,Math.min(11,190/ti.length)).toFixed(1)});margin:.25em 0">${h(ti)}</h1><p>${h(x.kids?di(SUBNINAS,nk):di(SUBTODOS,n-1))}</p>${x.m>1?`<p style="color:var(--c3);margin:0">${['','','Aquí todo vale doble','Aquí todo vale ¡TRIPLE!'][x.m]}</p>`:''}<div style="display:flex;justify-content:center;gap:5%;margin-top:2%">${IX().map(t=>spr(t)).join('')}</div></div>`)}
  const id='bd'+S.idx+x.q;if(st._h!==id){st.innerHTML=`<div class="bd"><h2 style="font-size:calc(var(--u)*${Math.max(3.2,Math.min(4.8,168/x.q.length)).toFixed(2)})">${h(x.q)}</h2><div class="tiles">${x.a.map((a,i)=>`<div class="tile"><div class="a"><i>${i+1}</i></div><div class="b"><span></span><b></b></div></div>`).join('')}</div><div class="row"></div></div>`;st._h=id}
  st.querySelectorAll('.tile').forEach((e,i)=>{if(S.open[i]){e.querySelector('span').textContent=(x.ic?.[i]?x.ic[i]+' ':'')+x.a[i];e.querySelector('b').textContent=PTS[i]*x.m}e.classList.toggle('open',!!S.open[i]);e.classList.toggle('late',!!S.late[i])});
  const who=t=>`<span class="who t${t}">${spr(t,'')}${h(C.teams[t])}</span>`;
  set(st.querySelector('.row'),{duel:S.turn<0?'<span class="tag">¡Duelo! Gana la mano más rápida</span>':'<span class="pool">Contesta</span>'+who(S.turn),
   play:who(S.turn)+`<span class="xs">${[0,1,2].map(i=>`<i class="${i<S.strikes?'on':''}">X</i>`).join('')}</span><span class="pool">${S.pool} puntos en juego</span>`,
   steal:S.st<0?'':'<span class="tag" style="background:var(--red);color:#fff">¡A robar!</span>'+who(S.st)+`<span class="pool">va por ${S.pool} puntos</span>`,
   done:S.won?who(S.won.t)+`<span class="pool">+${S.won.p} puntos</span>`:''}[S.phase]||'');return}
 if(x.t==='m'){
  if(S.phase==='intro')return set(st,`<div><span class="tag">Reto sorpresa</span><h1 style="margin:.3em 0">${h(x.name)}</h1><p>${h(x.rule)}</p></div>`);
  const t=S.k,it=x.items[S.k]||'',big=(q,c='')=>`<h1 style="margin:.6em 0 .2em;font-size:calc(var(--u)*${Math.max(4.6,Math.min(7.5,190/q.length)).toFixed(1)})${c}">${h(q)}</h1>`,
   pie={emoji:S.shown?it:'¿Qué película es? ¡Griten!',dedo:S.shown?'¡Quedó clarísimo!':'A la cuenta de tres… ¡señalen!',mimica:S.shown?it:'Ni una palabra. Ni un ruidito',tararea:S.shown?it:'Boquita cerrada: puro “mmm, mmm”',traba:S.shown?(S.won?'¡Qué lengua, señores!':'¡Se le trabó!'):'Tres veces y sin equivocarse'}[x.k]||'';
  return set(st,`<div><span class="tag">${h(x.name)}</span>${x.k==='emoji'?`<div class="emo">${h(x.emo?.[S.k])}</div>`:x.k==='dedo'?big(`¿Quién es más probable que ${it}?`):x.k==='traba'?`<div style="margin:2% 0 0">${spr(t)}</div><p style="margin:0">Va ${h(C.teams[t])}</p>${big(it)}`:`<div style="margin:3% 0 0">${spr(t)}</div><h1>${h(C.teams[t])}</h1>`}<h2 style="min-height:1.2em;margin-top:.4em;color:var(--c3)">${h(pie)}</h2></div>`)}
 if(x.t==='q'){
  if(S.phase==='intro')return set(st,`<div><span class="tag">La gran final · vale doble</span><h1 style="margin:.3em 0">Dinero rápido</h1><p>Dos por equipo, 5 preguntas, ${x.sec} segundos. Empieza el último lugar: ¡de aquí salen los milagros!</p></div>`);
  const t=S.order[S.k],q=C.quick[S.k],sum=S.qa.reduce((a,v)=>a+v.p,0);
  if(S.phase==='ready')return set(st,`<div>${spr(t)}<h1>${h(C.teams[t])}</h1><p>Pasan dos valientes. ¿Listos?</p></div>`);
  return set(st,`<div><h2>${S.phase==='res'?`${sum} × 2 = ${sum*2} puntos`:h(q[S.qi]?.[0])}</h2><div class="qk">${q.map((v,i)=>{const r=S.qa[i];return`<div class="${r?r.p?'ok':'no':''}"><span>${r?h(r.a):i+1}</span><span>${r?r.p:''}</span></div>`}).join('')}</div></div>`)}
}
/* ---------- Panel del conductor ---------- */
const B=(txt,a,v='',c='',d=0)=>`<button class="${c}" data-a="${a}" data-v="${h(v)}"${d?' disabled':''}>${txt}</button>`;
function panel(onTv){
 const x=item(),m=main(),tm=(skip=-1,a='award')=>EQ().map((n,t)=>t===skip?'':B(h(n),a,t,'team t'+t)).join('');
 const hide=s=>onTv?'Respuesta oculta':h(s);let b='';
 if(tab==='jugar'){
  const title=S.view==='show'?label(S.idx)+(x.t==='r'?` de ${tot()}${x.m>1?' · vale ×'+x.m:''}`:''):{lobby:'Bienvenida',rules:'Reglas',race:'Cómo vamos',break:'Pausa',podium:'Podio'}[S.view];
  b+=`<h2>${h(title)}</h2>${x.t==='r'&&S.view==='show'?`<h3>${h(x.q)}</h3>`:''}<p class="say">${onTv&&x.t==='m'&&S.phase==='item'?'La respuesta secreta está en el celular del conductor.':say()}</p>`;
  if(S.view==='show'&&x.t==='r'&&S.phase!=='intro'){
   if(S.phase==='duel'&&S.turn<0)b+=`<div class="g2">${EQ().map((n,t)=>B(h(n),'buzz',t,'team t'+t,S.out.includes(t))).join('')}</div>${onTv?'':'<button data-l="bz">Usar este celular como botonera</button>'}`;
   b+=`<div class="an">${x.a.map((a,i)=>S.phase==='steal'&&S.open[i]?'':B(`<span>${i+1}. ${S.open[i]?h(a):hide(a)}</span><span>${PTS[i]*x.m}</span>`,'open',i,S.open[i]?'op':'',S.open[i]||S.phase==='duel'&&S.turn<0)).join('')}</div>`;
   if(S.phase==='steal')b+=`<h3>¿Quién intenta robar?</h3><div class="g3">${EQ().map((n,t)=>t===S.turn?'':B(h(n),'pick',t,'team t'+t+(t===S.st?' now':''),S.tried.includes(t))).join('')}</div>`}
  if(S.view==='show'&&x.t==='m'&&S.phase==='item'&&!S.won&&!S.shown)b+=todos(x)?`<div class="g2">${tm(-1,'hit')}</div>${B(x.k==='dedo'?'Empate de dedos: nadie gana':'Nadie supo: mostrar respuesta','show')}`:`<div class="g2">${B(x.k==='traba'?'¡Lo logró! +20':'¡Adivinaron! +20','hit',S.k,'team t'+S.k)}${B(x.k==='traba'?'Se le trabó':'No adivinaron','show')}</div>`;
  if(S.view==='show'&&(x.t==='r'&&(S.phase==='intro'||S.phase==='duel')&&!S.open.some(Boolean)||x.t==='m'&&S.phase==='item'&&!S.won&&!S.shown&&!S.t.on))b+=`<button data-l="otra">${x.t==='r'?'Cambiar esta pregunta':'Cambiar por otro'}</button>`;
  if(S.view==='show'&&x.t==='q'&&S.phase==='run'&&S.qi<5){const q=C.quick[S.k][S.qi];b+=`<h3>${S.qi+1}. ${h(q[0])}</h3><div class="an">${q[1].map((a,i)=>B(`<span>${hide(a)}</span><span>${PTS[i]}</span>`,'q',i)).join('')}</div>${B('Otra respuesta o paso: 0 puntos','q',-1)}`}
  if(S.view==='lobby')b+=equipos();
  b+='<div class="bar">';
  if(S.t.on&&S.phase!=='run')b+=`<div class="ck"><span class="f" data-clock></span>${B('Pausa','pause')}${B('Quitar reloj','unclock')}</div>`;
  b+='<div class="duo">';
  if(S.view==='show'&&x.t==='r'&&(S.phase==='duel'&&S.turn>=0||S.phase==='play'||S.phase==='steal'))b+=B(S.phase==='play'?`X  Error ${S.strikes+1} de 3`:'X  Falló','strike','','bad');
  if(m)b+=B(h(m[0]),m[1],m[2]??'','main');
  b+='</div></div>';
  b+=`<h3>Ambiente</h3><div class="amb">${AMB.map((z,i)=>B(z[1],'sound',z[0],'k'+i%4)).join('')}</div><div class="g3 sec">${B(S.view==='break'?'Seguir jugando':'Pausa con chistes','pausa')}${S.view==='break'?B('Siguiente','joke'):B('Otra canción','song')}${B(S.mon===0?'Poner música':'Quitar música','mon')}</div>${B(S.mute?'Activar todo el sonido':'Silenciar todo','mute')}<h3>Música de fondo</h3><div class="g2">${CANCIONES.map((n,i)=>B(h(n),'song',i,i===sonando?'sel':'')).join('')}</div>`}
 if(tab==='programa')b+=`<h2>Ir a cualquier parte</h2><div class="li">${B('Bienvenida','lobby','',S.view==='lobby'?'on':'')}${B('Cómo se juega','rules','',S.view==='rules'?'on':'')}${B('Cómo vamos (puntos)','race','',S.view==='race'?'on':'')}${C.show.map((x,i)=>`<div>${B(`<span>${x.off?h(x.t==='r'?x.q:x.name):h(label(i))+(x.t==='r'?': '+h(x.q):'')}</span><span>${x.t==='r'?(x.kids?'Niñas ':'')+'×'+x.m:x.t==='q'?'Final':'Reto'}</span>`,'go',i,S.view==='show'&&S.idx===i?'on':x.off?'off':'')}<button data-l="off" data-v="${i}">${x.off?'Poner':'Saltar'}</button></div>`).join('')}${B('Podio final','podium','',S.view==='podium'?'on':'')}</div><p style="margin:0">¿Poco tiempo? Toca Saltar en lo que quieras quitar. ¿Más fiesta? Toca Poner en Lengua de trapo.</p><button data-l="baraja">${armed===2?'Toca otra vez: cambian todas las preguntas':'Barajar: poner preguntas y retos nuevos'}</button>`;
 if(tab==='puntos')b+=`<h2>Ajustar puntos</h2>${EQ().map((n,t)=>`<div class="pts"><span>${h(n)}: <b>${S.scores[t]}</b></span>${[-10,-2,2,10].map(d=>B((d>0?'+':'−')+Math.abs(d),'pts',t+','+d)).join('')}</div>`).join('')}<h3>Tiempo para pensar</h3><div class="g3">${[10,20,30].map(s=>B(s+' segundos','think',s,S.think===s?'sel':'')).join('')}</div>${B(S.auto?'Reloj automático: encendido':'Reloj automático: apagado','auto','',S.auto?'sel':'')}<p style="margin:0">Encendido, el reloj arranca solo en cada turno.</p><h3>Volumen de la música</h3><input type="range" id="mvol" min="0" max="1" step=".05" value="${S.mvol}" aria-label="Volumen de la música"><h3>Volumen de los efectos</h3><input type="range" id="vol" min="0" max="1" step=".05" value="${S.vol}" aria-label="Volumen de los efectos"><h3>Partida nueva</h3><button data-l="reset">${armed===1?'Toca otra vez: puntos en cero y preguntas nuevas':'Empezar otra partida'}</button><p style="margin:0">Borra los puntos y pone preguntas que no han salido.</p>`;
 if(tab==='editar')b+=editor();
 return `<div class="pn"><div class="top"><span class="dot">…</span>${B('Deshacer','undo','','',!hist.length)}</div><div class="sc" style="--n:${NT()}">${EQ().map((n,t)=>`<div class="t${t}"><b>${S.scores[t]}</b>${h(n)}</div>`).join('')}</div><nav>${[['jugar','Jugar'],['programa','Programa'],['puntos','Puntos'],['editar','Editar']].map(z=>`<button data-l="tab" data-v="${z[0]}" class="${tab===z[0]?'on':''}">${z[1]}</button>`).join('')}</nav>${b}</div>`}
let armed=0;
function equipos(){return`<h3>¿Cuántos equipos juegan?</h3><div class="g3">${[2,3,4].map(n=>`<button data-l="nt" data-v="${n}" class="${NT()===n?'sel':''}">${n} equipos</button>`).join('')}</div><h3>Nombres de los equipos</h3>${EQ().map((n,t)=>`<div class="eq t${t}">${spr(t,'')}<input id="tm${t}" data-e="team,${t}" value="${h(n)}" maxlength="24" aria-label="Nombre del equipo ${t+1}"></div>`).join('')}<button data-l="apodos">Sugerir nombres chistosos</button>`}
function editor(){
 const F=(id,e,v,l,n=40)=>`<label>${l}<input id="${id}" data-e="${e}" value="${h(v)}" maxlength="${n}"></label>`,fin=`<button class="main" data-l="ed" data-v="-1">Listo</button>`;
 if(edit==='-1'||edit===-1)return`<h2>Editar</h2>${equipos()}<h3>Rondas y retos</h3><div class="li">${C.show.map((x,i)=>x.t==='q'?'':`<button data-l="ed" data-v="${i}"><span>${h(x.t==='r'?x.q:'Reto: '+x.name)}</span><span>Editar</span></button>`).join('')}<button data-l="add">Agregar una ronda</button></div><h3>Preguntas de la final</h3><div class="li">${C.quick.map((q,i)=>`<button data-l="ed" data-v="q${i}"><span>Juego ${i+1}: ${h(q[0][0])}…</span><span>Editar</span></button>`).join('')}</div>`;
 if(String(edit)[0]==='q'){const n=+edit[1];return`<h2>Final, juego ${n+1}</h2>${C.quick[n].map((q,j)=>`<div class="ed">${F('qq'+j,`qq,${n},${j}`,q[0],'Pregunta '+(j+1),70)}${q[1].map((a,k)=>F(`qa${j}_${k}`,`qa,${n},${j},${k}`,a,PTS[k]+' puntos')).join('')}</div>`).join('')}${fin}`}
 const i=+edit,x=C.show[i];if(!x){edit=-1;return editor()}
 if(x.t==='m')return`<h2>${h(x.name)}</h2><div class="ed">${x.items.map((a,j)=>x.k==='emoji'?`<div class="g2">${F('me'+j,`me,${i},${j}`,x.emo[j],'Emojis',24)}${F('mi'+j,`mi,${i},${j}`,a,'Película')}</div>`:F('mi'+j,`mi,${i},${j}`,a,x.k==='dedo'?'¿Quién es más probable que…?':'Para el equipo '+(j+1),70)).join('')}</div>${fin}`;
 return`<h2>Editar ronda</h2><div class="ed">${F('eq','q,'+i,x.q,'Pregunta',90)}${x.a.map((a,j)=>F('ea'+j,`a,${i},${j}`,a,`Respuesta ${j+1} (${PTS[j]} puntos)`)).join('')}<label>Vale<select id="em" data-e="m,${i}">${[1,2,3].map(v=>`<option value="${v}"${x.m===v?' selected':''}>${['','Normal','Doble','Triple'][v]}</option>`).join('')}</select></label><label>Contestan<select id="ek" data-e="kids,${i}"><option value="0">Todos</option><option value="1"${x.kids?' selected':''}>Solo las niñas</option></select></label></div>${fin}<button data-l="del" data-v="${i}">Borrar esta ronda</button>`}
/* preguntas nuevas del banco, dejando para el final las que ya salieron */
const vistas=()=>[...new Set([...(C.usadas||[]),...C.show.flatMap(x=>x.t==='r'?[x.q]:x.items||[]),...C.quick.flat().map(q=>q[0])])];
function barajar(){setC(()=>{const us=vistas(),off=C.show.filter(x=>x.off).map(x=>x.k).filter(Boolean),n=armar(1+Math.random()*1e6|0,us);n.show.forEach(x=>{if(x.k)x.off=off.includes(x.k)?1:0});C.usadas=us.length>190?[]:us;C.show=n.show;C.quick=n.quick})}
function otra(){const x=item(),us=vistas(),sd=1+Math.random()*1e6|0;setC(()=>{C.usadas=us;if(x.t==='r'){const n=toma(x.kids?NINAS:TODOS,1,sd,us)[0];Object.assign(x,ronda(n,x.m,x.kids));if(!n[2])delete x.ic}else{const n=reto(x.k,sd,us);x.items[S.k]=n.items[0];if(x.emo)x.emo[S.k]=n.emo[0]}});if(x.t==='r'&&S.phase==='duel'&&(S.turn>=0||S.out.length)){S.turn=-1;S.out=[];S.rev++;S.by=ME;push('s')}}
const setC=f=>{f();C.rev++;C.by=ME;push('c')};
document.addEventListener('input',e=>{const d=e.target.dataset?.e;if(e.target.type==='range'){act(e.target.id,e.target.value);return}if(!d)return;const[k,i,j,n]=d.split(','),v=e.target.value;
 clearTimeout(setC.t);const f=()=>{if(k==='team')C.teams[i]=v.trim()||BASE_EQ[i];else if(k==='a'){C.show[i].a[j]=v;if(C.show[i].ic)C.show[i].ic[j]=''}else if(k==='mi')C.show[i].items[j]=v;else if(k==='me')C.show[i].emo[j]=v;else if(k==='qq')C.quick[i][j][0]=v;else if(k==='qa')C.quick[i][j][1][n]=v;else if(k==='q')C.show[i].q=v;else C.show[i][k]=+v};f();setC.t=setTimeout(()=>setC(()=>{}),350);if(role==='tv'){stage();strip()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{a,v,l}=b.dataset;
 if(a){armed=0;if(tab==='programa'&&a!=='sound')tab='jugar';act(a,v);return}
 if(!l)return;
 if(l==='tab'){tab=v;edit=-1;armed=0}
 if(l==='ed')edit=v[0]==='q'?v:+v;
 if(l==='off')setC(()=>{const x=C.show[v];x.off=x.off?0:1});
 if(l==='add'){setC(()=>{const n=C.show.findIndex(x=>x.t==='q');edit=n<0?C.show.length:n;C.show.splice(edit,0,ronda(['Escribe tu pregunta',['Respuesta 1','Respuesta 2','Respuesta 3','Respuesta 4','Respuesta 5']],1,0))})}
 if(l==='del'){const i=+v;edit=-1;setC(()=>C.show.splice(i,1));if(S.idx>=i&&S.idx>0){S.idx--;S.rev++;S.by=ME;push('s')}}
 if(l==='nt'&&+v!==NT()){hist=[];setC(()=>C.n=+v);act('norm')}
 if(l==='apodos')setC(()=>{const a=mezcla(APODOS.filter(x=>!C.teams.includes(x)),Math.random);IX().forEach(t=>C.teams[t]=a[t])});
 if(l==='otra')otra();
 if(l==='baraja'){if(armed===2){armed=0;hist=[];barajar();act('norm')}else armed=2}
 if(l==='reset'){if(armed===1){armed=0;hist=[];barajar();act('reset');tab='jugar'}else armed=1}
 if(l==='bz')bz=1;if(l==='bzout')bz=0;
 if(!/reset|baraja/.test(l))armed=0;render();if(!/reset|baraja|nt|apodos|otra/.test(l))(role==='tv'?$('side'):window).scrollTo(0,0)});
let bz=0;
function buzzer(){const e=$('bz');if(bz&&!(S.view==='show'&&item().t==='r'&&S.phase==='duel'))bz=0;e.hidden=!bz;if(!bz)return;
 e.className='n'+NT();set(e,EQ().map((n,t)=>`<button class="t${t}${NT()===2&&t<1||NT()>2&&t<2?' up':''}${S.turn===t?' won':''}" data-b="${t}"${S.turn>=0||S.out.includes(t)?' disabled':''}>${spr(t,'')}${h(n)}</button>`).join('')+`<button class="out" data-l="bzout">${S.turn>=0?'Ver respuestas':'Cerrar'}</button>`)}
$('bz').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-b]');if(b&&!b.disabled){navigator.vibrate?.(80);act('buzz',b.dataset.b)}});
document.addEventListener('keydown',e=>{if(!role||/INPUT|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.repeat)return;const k=e.key.toLowerCase(),t='afjl'.slice(0,NT()).indexOf(k);
 if((k===' '||k==='enter')&&e.target.tagName!=='BUTTON'){const m=main();if(m){e.preventDefault();act(m[1],m[2])}}
 else if(k>='1'&&k<='5')act('open',k-1);else if(k==='x'){if(S.view==='show'&&item().t==='r'&&/duel|play|steal/.test(S.phase))act('strike')}else if(k==='z')act('undo');else if(k==='m')act('mute');else if(k==='p')act('pausa');else if(t>=0)act('buzz',t)});
