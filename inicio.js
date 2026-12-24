/* ---------- Dibujar ---------- */
function render(){
 if(!role)return;if(ac)level();
 const p=role==='tv'?$('side'):$('ctl');if(role==='tv'){strip();extras();stage()}
 if(!(document.activeElement?.dataset?.e&&p.contains(document.activeElement))&&document.activeElement?.type!=='range'&&!(role==='tv'&&p.hidden))set(p,panel(role==='tv'));
 pill();buzzer();tick();
 if(S.fx&&S.fx.id!==lastFx){lastFx=S.fx.id;if(role==='tv')effect(S.fx)}}
let gong=-1,wasRun=1,cntN=0;
function tick(){
 const l=left(),c=$('clock'),on=S.t.on;
 if(role==='tv'){const wt=waiting(),q=wt>0&&S.t.wait>=3?Math.ceil(wt):0;if(q!==cntN){cntN=q;$('cnt').hidden=!q;if(q){$('cnt').innerHTML=`<span>${q}</span>`;snd('cuenta')}else if(on)snd('ya')}
  c.hidden=!on||wt>0;if(on){c.firstElementChild.textContent=Math.ceil(l);c.style.setProperty('--p',l/S.t.dur*100+'%');c.classList.toggle('hot',l<=5&&l>0);
   if(l<=0&&gong!==S.t.id){gong=S.t.id;snd('gong');over('<div class="ban t3">¡Tiempo!</div>',1900)}}
  if(S.view==='break')stage()}
 document.querySelectorAll('[data-clock]').forEach(e=>e.textContent=on?waiting()>0?'¿Listos?':Math.ceil(l):'');
 const r=on&&l<=0;if(r!==wasRun){wasRun=r;if(r)render()}}
setInterval(()=>role&&tick(),120);
$('lights').innerHTML=Array.from({length:18},(_,i)=>`<i style="--b:var(--c${i%4})"></i>`).join('');
$('flk').innerHTML=Array.from({length:TV?8:20},(_,i)=>`<i style="left:${(i*5.3+3)%100}%;--s:calc(var(--u)*${.4+(i*7%5)*.16});--d:${8+i*3%7}s;--w:-${i*1.7%14}s"></i>`).join('');
$('papel').innerHTML=Array.from({length:12},(_,i)=>`<svg viewBox="0 0 80 60" preserveAspectRatio="none"><path fill-rule="evenodd" fill="${['#ff5fae','#ffdc4a','#3db4f2','#95d64e'][i%4]}" d="M2 0H78V44L70.500 54 63 44 55 54 47.500 44 40 54 32 44 24.500 54 17 44 9.500 54 2 44zM40 9 44 18 53 18 46 24 49 33 40 27.500 31 33 34 24 27 18 36 18zM12 10 18 18 12 26 6 18zM68 10 74 18 68 26 62 18zM12 32 16 37 12 42 8 37zM68 32 72 37 68 42 64 37z"/><path d="M0 0H80V3H0z" fill="#fff"/></svg>`).join('');
function enter(r){role=r;$('pick').hidden=true;$('tv').hidden=r!=='tv';$('ctl').hidden=r==='tv';if(S.fx)lastFx=S.fx.id;
 store('bas-role',r);if(r==='tv'){audio();bc?.postMessage({k:'tv'});}
 const wake=()=>navigator.wakeLock?.request('screen').catch(()=>{});wake();document.addEventListener('visibilitychange',()=>document.hidden||wake());
 if(r==='tv')usar(limpia(store('bas-code')).length===10?store('bas-code'):nuevo()).then(render);render()}
$('goTv').onclick=()=>enter('tv');$('goCtl').onclick=()=>{const c=limpia(store('bas-code'));if(c.length===10&&store('bas-role')==='ctl'){usar(c);enter('ctl');return}$('cod').hidden=false;$('pista').hidden=true;$('codigo').focus()};
$('cod').addEventListener('submit',e=>{e.preventDefault();const c=limpia($('codigo').value);$('codErr').hidden=c.length===10;if(c.length===10){usar(c);enter('ctl')}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&code&&!conectado())usar(code)});addEventListener('online',()=>{if(code&&!conectado())usar(code)});
$('bFull').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{$('bFull').textContent='Presiona F11'})};
$('bSide').onclick=()=>{$('side').hidden=!$('side').hidden;render()};
document.addEventListener('pointerdown',()=>{if(role==='tv')audio()});
let idl;const awake=()=>{$('tv').classList.remove('idle');clearTimeout(idl);idl=setTimeout(()=>$('tv').classList.toggle('idle',$('side').hidden),3000)};let mx=-9,my=-9;
/* la tele repite avisos del cursor aunque no se mueva: solo cuenta un movimiento real */
document.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-mx,e.clientY-my)<6)return;mx=e.clientX;my=e.clientY;awake()});awake();
const llena=()=>$('tvb').classList.toggle('llena',!!document.fullscreenElement);document.addEventListener('fullscreenchange',llena);
$('tvb').addEventListener('click',e=>{const b=e.target.closest('button');if(b)b.blur();awake()});
const boot=d=>{const s=d?.S||store('bas-s'),c=d?.C||store('bas-c');if(valid(s))S={...FRESH(),...s};if(validC(c))C=mig(c);if(S.fx)lastFx=S.fx.id;
 if(store('bas-role')==='tv')$('goTv').firstChild.textContent='Volver a la tele';
 bc?.postMessage({k:'hola'});const m=/^#control-(\w{10})$/.exec(location.hash);if(m){usar(m[1]);enter('ctl')}};
boot();
if(location.search==='?dbg')window.G={get S(){return S},get C(){return C},act,main,A,left,TRK,CAR,snd,SFX,SHOW,effect,trkSet(n){song=n},async rec(kind,name,d){const ctx=new OfflineAudioContext(2,d*44100,44100);audio(ctx);if(kind==='sfx')SFX[name](.05);else if(kind==='snd')snd(name);else{tg.gain.value=TG[name];let t=.05,i=0;while(t<d)t+=TRK[name](i++,t)}const b=await ctx.startRendering(),L=b.getChannelData(0),Q=b.getChannelData(1),o=new Int16Array(L.length*2);for(let i=0;i<L.length;i++){o[i*2]=Math.max(-1,Math.min(1,L[i]))*32767;o[i*2+1]=Math.max(-1,Math.min(1,Q[i]))*32767}const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));ac=null;return btoa(s)}};
