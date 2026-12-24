/* ---------- Sonido grabado: instrumentos reales mezclados en archivos ----------
   Si la tele no pudiera abrirlos, el juego usa los sonidos sintéticos de audio.js. */
const DUR={"son_noche": 116.7, "son_campanitas": 92.696, "son_cafe": 118.545, "son_salon": 96.727, "son_sobremesa": 121.209, "son_cajita": 107.257, "mus_tension": 18.46154}, PENSAR=[10,20,30,40,45], VER='6';
const CANTOS=['noche','campanitas','cafe','salon','sobremesa','cajita'], NC=CANTOS.length;
const EFE={ding:'acierto',flip:'voltear',bad:'errorx',strike:'errorx',buzz:'turno',intro:'ronda',race:'carrera',win:'ganan',champ:'campeon',roll:'redoble',gong:'tiempo',cuenta:'cuenta',ya:'ya'};
/* cuánto baja la música mientras suena cada efecto: [segundos, nivel] */
const BAJA={acierto:[.7,.6],voltear:[.2,.8],errorx:[.9,.25],turno:[1.1,.3],ronda:[1.6,.3],carrera:[1.7,.6],ganan:[2.8,.25],campeon:[7.5,.12],redoble:[3.6,.08],tiempo:[1.8,.2],cuenta:[.5,.5],ya:[.8,.4],aplausos:[3.4,.3],taran:[2.4,.1],fanfarria:[3.6,.08],campanas:[4.8,.1],nevada:[4.8,.25],pinata:[4.6,.12],trombon:[3.2,.06],grillos:[4.6,0]};
const guardado={};let mg2,sg2,dg,fallo=0,pk=null,cur=null,canto=0,posC=0,sgV=-1,ambS=null;
const cargar=n=>guardado[n]||(guardado[n]=fetch(`audio/${n}.mp3?v=${VER}`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>new Promise((y,x)=>ac.decodeAudioData(b,y,x))).catch(e=>{delete guardado[n];throw e}));
function audio(){
 audioSint();if(mg2)return;
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-5;lim.ratio.value=12;lim.knee.value=6;lim.attack.value=.003;lim.release.value=.15;lim.connect(ac.destination);
 mg2=gain(0,lim);sg2=gain(0,lim);dg=gain(1,mg2);level();
 cargar('ef_voltear').catch(()=>cargar('ef_voltear')).catch(()=>{fallo=1;pk=null});
 (async()=>{for(const n of[...Object.values(EFE),...AMB.map(z=>z[0])].map(x=>'ef_'+x).concat('mus_tension','pensar_20','pensar_45','pensar_30','pensar_40','pensar_10'))try{await cargar(n)}catch{}})()}
function nivel(){if(!mg2)return;const t=ac.currentTime,m=S.mute?0:1;mg2.gain.setTargetAtTime(m*(S.mon===0?0:(S.mvol??.7)**1.5*1.55),t,.08);sg2.gain.setTargetAtTime(m*(S.vol??.75)**1.5*1.5,t,.04)}
function fuente(b,t,off,g){const s=ac.createBufferSource();s.buffer=b;s.connect(g);s.start(t,off);return s}
function parar(){if(!cur)return;const t=ac.currentTime,c=cur;cur=null;if(c.w==='carol')posC=Math.max(0,t-c.t0);c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,c.w==='think'?.05:.16);c.s.forEach(s=>{try{s.stop(t+1)}catch{}})}
async function tocar(w,k){
 const mio=()=>pk===k;try{
  if(w==='think'){const f=PENSAR.find(d=>d>=left()-.05)||45,b=await cargar('pensar_'+f);if(!mio())return;const g=gain(1,dg),t=ac.currentTime+.02;cur={w,g,s:[fuente(b,t,Math.max(0,f-left()+.02),g)],t0:t,sig:1e9};return}
  const n=w==='carol'?'son_'+CANTOS[canto]:'mus_tension';if(w==='carol'&&posC>DUR[n]-8)posC=0;
  const b=await cargar(n);if(!mio())return;const g=gain(0,dg),t=ac.currentTime+.03,off=w==='carol'?posC:0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(w==='carol'?fondo():1,t+(off?1.4:.5));
  const e=gain(1,g);cur={w,g,n,e,s:[fuente(b,t,off,e)],t0:t-off,sig:t-off+DUR[n]};if(w==='carol')limpiaCantos()}
 catch{if(mio())setTimeout(()=>{if(mio())pk=null},2500)}}
/* mientras un equipo juega, la canción sigue pero más bajita */
const fondo=()=>wanted()==='vamp'?.55:1;
let fv=1;
/* en memoria solo queda el villancico que suena y el que sigue */
function limpiaCantos(){const s=CANTOS[(canto+1)%NC];CANTOS.forEach((c,i)=>{if(i!==canto&&(TV||c!==s))delete guardado['son_'+c]});if(!TV)setTimeout(()=>cargar('son_'+s).catch(()=>{}),4000)}
function sched(){
 if(ac?.state!=='running')return;if(fallo){schedSint();return}
 const w0=wanted(),w=w0==='vamp'?'carol':w0,sg=S.sg||0;
 /* la canción la elige el conductor; al terminar, sigue la próxima de la lista */
 if(sgV<0){canto=(S.song||0)%NC;sgV=sg;avisaCanto()}else if(sg!==sgV){sgV=sg;canto=(S.song||0)%NC;posC=0;avisaCanto();if(w==='carol'){parar();posC=0;pk=null}}
 const k=w==='think'?'think'+S.t.id:w;if(k!==pk){parar();pk=k;if(w)tocar(w,k);return}
 if(TV&&cur&&cur.w==='carol'&&cur.sig<ac.currentTime+25)cargar('son_'+CANTOS[(canto+1)%NC]).catch(()=>{});
 if(cur&&cur.w==='carol'){const v=fondo();if(v!==fv){fv=v;const t=ac.currentTime;cur.g.gain.cancelScheduledValues(t);cur.g.gain.setTargetAtTime(v,t,.5)}}
 if(cur&&cur.sig<ac.currentTime+.35){const t=cur.sig;
  if(w==='carol'){canto=(canto+1)%NC;avisaCanto();posC=0;cur=null;pk='sig';setTimeout(()=>{if(pk==='sig')pk=null},Math.max(0,(t-ac.currentTime)*1000+250));return}
  const c=cur;c.sig+=DUR[c.n];cargar(c.n).then(b=>{if(cur===c){const T=Math.max(t,ac.currentTime),x=gain(0,c.g);x.gain.setValueAtTime(0,T);x.gain.linearRampToValueAtTime(1,T+.11);if(c.e){c.e.gain.setValueAtTime(1,T);c.e.gain.linearRampToValueAtTime(0,T+.11)}c.e=x;c.s=[c.s[c.s.length-1],fuente(b,T,0,x)]}})}}
function snd(n,a){
 if(!ac||role!=='tv')return;if(fallo){sndSint(n,a);return}
 const e=n==='amb'?a:EFE[n];if(!e||!BAJA[e])return;const t0=performance.now();
 cargar('ef_'+e).then(b=>{if(performance.now()-t0>700)return;const t=ac.currentTime+.01,[d,v]=BAJA[e],g=gain(1,sg2),s=fuente(b,t,0,g);
  if(n==='amb'){if(ambS){ambS.g.gain.setTargetAtTime(0,t,.08);try{ambS.s.stop(t+.6)}catch{}}ambS={g,s}}
  dg.gain.cancelScheduledValues(t);dg.gain.setTargetAtTime(v,t,.05);dg.gain.setTargetAtTime(1,t+d,.4)}).catch(()=>{})}

/* le cuenta al celular qué canción suena */
function avisaCanto(){sonando=canto;if(typeof mandar==='function')mandar('h',{de:ME,rol:'tv',son:canto});if(role==='tv'&&!$('side').hidden)render()}
