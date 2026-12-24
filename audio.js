/* ---------- Música y efectos: todo se sintetiza aquí, sin archivos ---------- */
let ac,mast,mus,sfx,mg,sg,tg,nz,clapB;
const TG={carol:.5,vamp:.7,think:1.9,tense:1.6}; /* nivela las cuatro músicas entre sí */
const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g};
function audioSint(ctx){
 if(ac&&!ctx){ac.resume();return}
 const AC=window.AudioContext||window.webkitAudioContext;if(ctx)ac=ctx;else try{ac=new AC(TV?{sampleRate:32000}:{})}catch{ac=new AC()}const sr=ac.sampleRate;
 const c=ac.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.attack.value=.004;c.release.value=.2;
 mast=gain(1,c);const lim=ac.createDynamicsCompressor();lim.threshold.value=-4;lim.ratio.value=20;lim.knee.value=2;lim.attack.value=.001;lim.release.value=.09;c.connect(lim).connect(gain(.86,ac.destination));
 mg=gain(1,mast);sg=gain(1,mast);tg=gain(1,mg);mus=gain(.8,tg);sfx=gain(1,sg);
 const ir=ac.createBuffer(2,sr*(TV?.8:2),sr);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let y=0;for(let i=0;i<d.length;i++){const x=i/sr,a=.5*Math.exp(-x*1.2)+.12;y+=a*((Math.random()*2-1)*Math.exp(-x*3.4)-y);d[i]=y}}
 const rv=ac.createConvolver();rv.buffer=ir;rv.connect(gain(.9,mast));tg.connect(gain(.14,rv));sfx.connect(gain(.34,rv));
 nz=ac.createBuffer(1,sr*2,sr);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 clapB=crowd(4.6,TV?45:85,sr);level();if(!ctx)setInterval(sched,50)}
/* Aplauso: 85 personas, cada una con su ritmo, tono y lugar en la sala */
function crowd(D,n,sr){
 const b=ac.createBuffer(2,D*sr,sr),L=b.getChannelData(0),Rr=b.getChannelData(1);
 for(let p=0;p<n;p++){const rate=3.6+Math.random()*2.2,pan=Math.random(),amp=.25+Math.random()**2*.9,f=750+Math.random()*1500,w=2*Math.PI*f/sr,q=.955+Math.random()*.02,c1=2*q*Math.cos(w),c2=q*q,stopAt=D*(.55+Math.random()*.42);
  for(let t=Math.random()*.55;t<stopAt;t+=1/rate*(.9+Math.random()*.2)){const e=amp*Math.min(1,.3+t/.6)*(t>D*.6?Math.max(0,1-(t-D*.6)/(D*.4)):1)*(.75+Math.random()*.25),i0=t*sr|0,len=Math.min(sr*.035|0,L.length-i0);let y1=0,y2=0;
   for(let i=0;i<len;i++){const x=i<sr*.004?(Math.random()*2-1)*(1-i/(sr*.004)):(Math.random()*2-1)*.12*Math.exp(-i/(sr*.007)),y=x+c1*y1-c2*y2;y2=y1;y1=y;const o=y*e*.2;L[i0+i]+=o*(1-pan*.75);Rr[i0+i]+=o*(.25+pan*.75)}}}
 let m=0;for(let i=0;i<L.length;i++)m=Math.max(m,Math.abs(L[i]),Math.abs(Rr[i]));for(let i=0;i<L.length;i++){L[i]*=.95/m;Rr[i]*=.95/m}return b}
const level=()=>{if(!ac)return;nivel();const t=ac.currentTime;mast.gain.setTargetAtTime(S.mute?0:1,t,.04);mg.gain.setTargetAtTime(S.mon===0?0:(S.mvol??.7)**1.5*1.4,t,.08);sg.gain.setTargetAtTime((S.vol??.7)**1.5*1.4,t,.04)};
const hz=m=>440*2**((m-69)/12);
/* o: nota base con envolvente, filtro, paneo y vibrato */
function osc(m,t,d,o={}){const{ty='triangle',v=.3,bus=mus,to,a=.005,lp,lp1,det=0,pan=0,vib=0,sus=0,rel=.09,q=.7}=o;
 const s=ac.createOscillator(),g=ac.createGain();s.type=ty;s.detune.value=det;s.frequency.setValueAtTime(hz(m),t);if(to!=null)s.frequency.exponentialRampToValueAtTime(hz(to),t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);let end=t+d;
 if(sus){g.gain.setTargetAtTime(v*sus,t+a,.07);g.gain.setTargetAtTime(0,t+d,rel/3);end=t+d+rel*2}else g.gain.exponentialRampToValueAtTime(.0004,t+Math.max(d,a+.02));
 if(vib){const l=ac.createOscillator(),lg=gain(vib);l.frequency.value=5.6;l.connect(lg).connect(s.detune);l.start(t);l.stop(end)}
 let n=s;if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=q;f.frequency.setValueAtTime(lp,t);if(lp1){f.frequency.exponentialRampToValueAtTime(lp1,t+Math.min(.09,d/2));f.frequency.setTargetAtTime(lp1*.55,t+Math.min(.09,d/2),.2)}n.connect(f);n=f}
 n.connect(g);let z=g;if(pan){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);z=p}z.connect(bus);s.start(t);s.stop(end+.02)}
function noise(t,d,f,v,o={}){const{bus=mus,q=1,ty='bandpass',to,pan=0,a=.001}=o,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz;s.loop=true;b.type=ty;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+Math.max(d,a+.01));s.connect(b).connect(g);let z=g;if(pan){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);z=p}z.connect(bus);s.start(t,Math.random());s.stop(t+d+.03)}
/* Instrumentos */
const I={
 mar(m,t,v=.3,bus=mus,pan=0){osc(m,t,.55,{ty:'sine',v,bus,pan});osc(m+24,t,.13,{ty:'sine',v:v*.32,bus,pan});osc(m+12,t,.25,{v:v*.12,bus,pan});noise(t,.012,2600,v*.35,{bus,pan})},
 acc(m,t,d,v=.05,pan=0){for(const x of[-7,7])osc(m,t,d,{ty:'sawtooth',v,det:x,lp:2300,sus:.85,a:.03,vib:7,pan});osc(m+12,t,d,{ty:'square',v:v*.22,lp:2600,sus:.8,a:.03,pan})},
 bass(m,t,d,v=.45){osc(m,t,d,{v,lp:900,sus:.6,a:.008,rel:.06});osc(m,t,d,{ty:'sine',v:v*.6,sus:.7,rel:.06})},
 brass(m,t,d,v=.12,bus=sfx,pan=0,o={}){for(const x of[-9,0,8])osc(m,t,d,{ty:'sawtooth',v,det:x,lp:500,lp1:3400,q:1.2,sus:.8,a:.022,bus,pan,vib:d>.4?9:0,rel:.14,...o})},
 bell(m,t,d,v=.2,bus=sfx,pan=0){[[0,1,1],[12,.6,.75],[15.86,.3,.6],[19.02,.35,.5],[24,.28,.4],[31.1,.14,.25],[-12,.35,1.1]].forEach(([k,a,l])=>osc(m+k,t,d*l,{ty:'sine',v:v*a,bus,pan,a:.002,det:Math.random()*6-3}))},
 kick(t,v=.7,bus=mus){osc(52,t,.2,{ty:'sine',v,to:29,bus,a:.002});noise(t,.012,1800,v*.25,{bus})},
 conga(m,t,v=.25,pan=.25){osc(m+3,t,.17,{ty:'sine',v,to:m,pan,a:.002});noise(t,.02,1500,v*.3,{pan})},
 snare(t,v=.2,bus=mus,pan=0){noise(t,.12,2400,v,{bus,pan,q:.6});osc(55,t,.07,{v:v*.7,to:48,bus,pan})},
 hat(t,v=.06,d=.035,pan=-.2){noise(t,d,8500,v,{ty:'highpass',q:.7,pan})},
 guira(t,d,v=.09){noise(t,d,5200,v,{q:1.4,pan:-.3,a:d>.08?.05:.004})},
 crash(t,d=1.8,v=.35,bus=sfx){noise(t,d,5200,v,{ty:'highpass',bus,q:.4});noise(t,d*.6,9000,v*.6,{bus,q:.5});[91.3,96.7,101.2,104.9].forEach(m=>osc(m,t,d*.5,{ty:'square',v:v*.03,bus}))},
 timp(m,t,v=.6,bus=sfx){osc(m+2,t,.8,{ty:'sine',v,to:m,bus,a:.003});osc(m+7,t,.35,{ty:'sine',v:v*.3,bus});noise(t,.04,300,v*.5,{bus})},
 jing(t,v=.1,bus=mus,pan=.2){for(const m of[103,106.4,110.7,113.3])osc(m,t,.09+Math.random()*.05,{ty:'sine',v:v*.5,bus,pan});noise(t,.06,9000,v*.6,{bus,pan,q:2})}};
const clap=(t,v=.7)=>{const s=ac.createBufferSource(),g=gain(v,sfx);s.buffer=clapB;s.playbackRate.value=.96+Math.random()*.08;s.connect(g);s.start(t)};
/* Un "¡uuuh!" de público: diente de sierra con dos formantes de vocal */
function woo(t,d,m,pan,v=.1){const s=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner(),l=ac.createOscillator(),lg=gain(22);s.type='sawtooth';const f=hz(m);s.frequency.setValueAtTime(f*.75,t);s.frequency.exponentialRampToValueAtTime(f*1.25,t+d*.35);s.frequency.exponentialRampToValueAtTime(f*.85,t+d);l.frequency.value=5+Math.random()*2;l.connect(lg).connect(s.detune);
 for(const[fq,q,a]of[[480,5,1],[1050,8,.55],[2500,9,.12]]){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=fq*(.92+Math.random()*.16);b.Q.value=q;s.connect(b).connect(gain(a,g))}
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.12);g.gain.setValueAtTime(v,t+d*.5);g.gain.linearRampToValueAtTime(.0001,t+d);p.pan.value=pan;g.connect(p).connect(sfx);for(const x of[s,l]){x.start(t);x.stop(t+d)}}
const whistle=(t,v=.05,pan=.4)=>{osc(93,t,.22,{ty:'sine',v,to:101,bus:sfx,pan,a:.03});osc(94,t+.27,.5,{ty:'sine',v:v*1.2,to:87,bus:sfx,pan,a:.05})};
const cheer=(t,v=1)=>{clap(t,.75*v);[57,60,62,64,67,69,72,74].forEach((m,i)=>woo(t+.1+Math.random()*.5,1.1+Math.random()*.9,m,i/3.5-1,.17*v));whistle(t+.5,.05*v);whistle(t+1.5,.035*v,-.5)};

/* Villancicos tradicionales de dominio público: [nota, duración en octavos] */
const N={c:60,d:62,e:64,f:65,F:66,g:67,a:69,b:71,C:72,D:74,G:55,A:57,B:59};
const tune=s=>{let p=0;const m={};for(const w of s.trim().split(/\s+/)){m[p*2]=[N[w[0]],+w.slice(1)];p+=+w.slice(1)}return{m,len:p*2}};
const JB='e2 e2 e4 e2 e2 e4 e2 g2 c3 d1 e8 f2 f2 f3 f1 f2 e2 e2 e1 e1 ', GW='c2 c2 c2 d2 c2 c2 G4 A2 G2 A2 B2 c4 c4 ', DH='g3 f1 e2 d2 c2 d2 e2 c2 d1 e1 f1 d1 e3 d1 c2 B2 c4 ';
const CAR=[
 {...tune(JB+'e2 d2 d2 e2 d4 g4 '+JB+'g2 g2 f2 d2 c8'),ch:'CCCCFCGGCCCCFCGC'},
 {...tune(DH+DH+'d3 e1 f2 d2 e3 f1 g2 d2 e1 F1 g2 a1 b1 C2 b2 a2 g4 g3 f1 e2 d2 c2 d2 e2 c2 a1 a1 a1 a1 g3 f1 e2 d2 c4'),ch:'CCGCCCGCGCCGCCFC'},
 {...tune('C4 b3 a1 g6 f2 e4 d4 c6 g2 a6 a2 b6 b2 C6 C2 C2 b2 a2 g2 g3 f1 e2 C2 C2 b2 a2 g2 g3 f1 e2 e2 e2 e2 e2 e1 f1 g6 f1 e1 d2 d2 d2 d1 e1 f6 e1 d1 c2 C4 a2 g3 f1 e2 f2 e4 d4 c8'),ch:'CCGCFGCCCCCCCGGCCGC'},
 {...tune(GW+GW+'g2 f2 e2 d2 e2 d2 c4 A2 G2 A2 B2 c4 c4 G2 G2 A2 B2 c2 c2 d4 g2 f2 e2 d2 c4 f4 c8'),ch:'CCFCCCFCCCFCGCCFC'}];
const SCL=[0,2,4,5,7,9,11], third=m=>{let k=SCL.indexOf(m%12),o=Math.floor(m/12);if(k<0)return m-4;k-=2;if(k<0){k+=7;o--}return o*12+SCL[k]};
const RT={C:48,F:53,G:55,Am:45,Dm:50,E:52},TR={C:[60,64,67],F:[60,65,69],G:[59,62,67],Am:[60,64,69],Dm:[62,65,69],E:[59,64,68]};
let trk='',st=0,nt=0,song=0,lastSg=-1;
const wanted=()=>{const x=item();if(role!=='tv')return'';if(S.t.on)return waiting()>0||left()<=0?'':'think';if(S.view==='show'){if(x.t==='r'&&(S.phase==='duel'||S.phase==='steal'))return'tense';if(x.t==='r'&&S.phase==='play'||x.t==='m'&&S.phase==='item')return'vamp';if(x.t==='q'&&S.phase==='ready')return'tense'}if(S.view==='podium'&&S.k===3)return'tense';return'carol'};
function schedSint(){
 if(ac?.state!=='running')return;const w=wanted(),g=S.sg||0;if(w!==trk||w==='carol'&&g!==lastSg&&lastSg>=0){trk=w;st=0;nt=ac.currentTime+.08;tg.gain.setTargetAtTime(TG[w]||1,ac.currentTime,.03);if(w==='carol')song=(song+1)%CAR.length}
 lastSg=g;if(!trk)return;if(nt<ac.currentTime-.3)nt=ac.currentTime+.05;
 while(nt<ac.currentTime+(TV?.4:.2)){nt+=TRK[trk](st++,nt)}}
const TRK={
 /* Villancico en cumbia: primera vuelta marimba, segunda acordeón a dos voces con campanitas */
 carol(s,t){const g=CAR[song],p=s%g.len,two=s>=g.len,sp=60/102/4,ch=g.ch[Math.floor(p/16)%g.ch.length],k=s%16,q=s%8,R0=RT[ch]-12,n=g.m[p];
  if(n){const[m,l]=n,d=Math.max(.12,l*sp*2*.92);if(two){I.acc(m+12,t,d,.085,.1);I.acc(third(m)+12,t,d,.05,-.25);if(l>1)I.mar(m+12,t,.1,mus,.3)}else{I.mar(m+12,t,.42,mus,.1);if(!TV)I.mar(third(m)+12,t,.17,mus,-.3);if(l>=4)I.mar(m+12,t+sp*4,.1,mus,.3)}}
  if(k===0||k===8)I.bass(R0,t,sp*3.4,.26);if(k===4||k===12)I.bass(R0+7,t,sp*1.7,.22);if(k===6||k===14)I.bass(R0+12,t,sp*1.7,.2);
  if(q===0)I.guira(t,sp*3.2);if(q===4||q===6)I.guira(t,sp*1.1,.08);
  if(k===0||k===8)I.kick(t,.5);if(k===4||k===12)I.snare(t,.07);
  if(k===4||k===12)TR[ch].forEach((m,i)=>I.acc(m,t,sp*1.3,.018,i*.2-.2));
  if([3,6,11].includes(k))I.conga(k===6?62:57,t,.17);if(k===14)I.conga(66,t,.13);
  if(two&&s%4===0)I.jing(t,.045);
  if(p%64===60&&two)[0,1,2,3].forEach(i=>I.snare(t+i*sp,.05+i*.02));
  if(s===g.len*2-1){song=(song+1)%CAR.length;st=0}
  return sp},
 /* Pensar: arranca discreto; cada tercio suma capas, sube de tono y de velocidad */
 think(s,t){const f=Math.min(1,1-left()/S.t.dur),L=f>.75?3:f>.4?2:1,up=L===3?2:L===2?1:0,sp=60/(112+f*56)/4,b=Math.floor(s/16)%4,ch=['Am','F','Dm','E'][b],k=s%16,tr=TR[ch],R0=RT[ch]-12+up;
  if([0,3,6,8,11,14].includes(k))osc(R0+(k===6||k===14?12:0),t,sp*2,{ty:'sawtooth',v:.14,lp:500+f*900,sus:.5,q:2});
  if(s%2===0)I.mar(tr[[0,1,2,1,0,2,1,2][(s/2)%8]]+12+up,t,.17,mus,s%4?.35:-.35);
  if(s%4===0){osc(s%8?88:93,t,.045,{ty:'square',v:.045,lp:4000});I.kick(t,L>1?.55:.32)}
  if(L>1){I.hat(t,s%4===2?.07:.035);if(k===4||k===12)I.snare(t,.16)}
  if(L>2){if(s%4===2)I.snare(t,.07,mus,.3);if(k===0)I.acc(tr[2]+12+up,t,sp*7,.035);if(k===8)I.acc(tr[1]+12+up,t,sp*7,.035)}
  if(k===0)tr.forEach((m,i)=>osc(m+up,t,sp*15,{ty:'sawtooth',v:.018,lp:900+f*1400,sus:.8,a:.12,pan:i*.5-.5}));return sp},
 vamp(s,t){const b=Math.floor(s/16)%8,ch=['C','Am','F','G','C','Am','Dm','G'][b],k=s%16,tr=TR[ch],sp=60/100/4;
  if(k===0)I.bass(RT[ch]-12,t,sp*3);if(k===8)I.bass(RT[ch]-5,t,sp*2,.35);if(k===11)I.bass(RT[ch]-12,t,sp*1.5,.3);
  if([2,5,8,10,13].includes(k))I.mar(tr[(k+b)%3]+12,t,.13,mus,k%2?.3:-.3);if(k===0&&b%2===0)I.mar(tr[2]+24,t,.07);
  if(s%4===2)I.hat(t,.04);if(k===4||k===12)osc(76,t,.03,{ty:'square',v:.03});if([6,7,14].includes(k))I.conga(k===7?62:57,t,.13);return sp},
 tense(s,t){const k=s%16,b=Math.floor(s/32)%4,r=[45,46,43,44][b],sp=60/122/4;if(k===0||k===3)I.kick(t,k?.45:.7);if(s%2===0)osc(r-12,t,sp*1.6,{ty:'sawtooth',v:.17,lp:420+Math.sin(s/16)*160,sus:.5,q:3});
  if(s%4===0)osc(k%8?76:77,t,.08,{v:.06,pan:k%8?.4:-.4});if(s%2)I.hat(t,.03,.02);if(k===12)I.mar(r+36,t,.11);if(k===0)[0,7,12].forEach((m,i)=>osc(r+m,t,sp*15,{ty:'sawtooth',v:.018,lp:1000,sus:.8,a:.2,pan:i*.5-.5}));return sp}};

/* Efectos del juego */
const duck=(t,d,v=.1)=>{const g=mus.gain;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.04);g.setTargetAtTime(.8,t+d,.35)};
const zoom=(t,d,v=.25)=>noise(t,d,500,v,{bus:sfx,to:5500,a:d*.7,q:.8});
function sndSint(n,a){if(!ac||role!=='tv')return;const t=ac.currentTime+.03,o=(m,d,l,x={})=>osc(m,t+d,l,{bus:sfx,...x});
 if(n==='amb'){SFX[a]?.(t);return}
 if(/strike|win|champ|buzz/.test(n))duck(t,{champ:4,win:2.4}[n]||1.1);
 if(n==='ding'){I.bell(84,t,1.1,.2);I.bell(88,t+.08,1.1,.18);I.bell(91,t+.16,1.6,.22);I.jing(t+.16,.12,sfx)}
 if(n==='flip'){zoom(t,.16,.12);I.mar(72,t+.08,.22,sfx);I.mar(79,t+.15,.24,sfx)}
 if(n==='bad'||n==='strike'){for(const m of[45,45.4,51])o(m,0,.62,{ty:'sawtooth',v:.16,lp:1700,sus:.95,rel:.05});o(33,0,.62,{ty:'square',v:.13,lp:600,sus:.9});I.kick(t,.8,sfx)}
 if(n==='buzz'){I.brass(79,t,.12,.09);I.brass(84,t+.13,.5,.1);I.brass(76,t+.13,.5,.06);I.crash(t+.13,.7,.14)}
 if(n==='intro'){zoom(t,.4,.16);[60,64,67,72].forEach((m,i)=>I.brass(m,t+.2+i*.09,.12,.07));[60,67,72,76].forEach((m,i)=>I.brass(m,t+.58,.7,.06,sfx,i*.4-.6));I.crash(t+.58,1.3,.2);I.timp(36,t+.58,.5)}
 if(n==='race')[72,74,76,77,79,81,83,84].forEach((m,i)=>I.mar(m,t+.4+i*.1,.2,sfx,i/4-.9));
 if(n==='win'){[72,76,79].forEach((m,i)=>I.brass(m,t+i*.11,.1,.08));[60,67,72,76,84].forEach((m,i)=>I.brass(m,t+.35,.85,.055,sfx,i*.35-.7));I.crash(t+.35,1.5,.24);I.timp(36,t+.35,.6);cheer(t+.5,.8)}
 if(n==='champ'){SFX.fanfarria(t);cheer(t+2.4,1);clap(t+5.2,.6)}
 if(n==='roll')SFX.redoble(t);
 if(n==='gong'){[31,38,43.4,50.7].forEach((m,i)=>o(m,0,2.2-i*.3,{ty:'sine',v:.4/(i+1)}));[0,.16,.32].forEach(d=>I.bell(79,t+d,.3,.13))}
 if(n==='cuenta')I.bell(72,t,.35,.4),o(48,0,.15,{ty:'sine',v:.35});if(n==='ya'){I.brass(72,t,.4,.1);I.brass(79,t,.4,.1);I.crash(t,.8,.2)}}
/* Efectos de Ambiente */
const SFX={
 aplausos(t){duck(t,3.8,.12);cheer(t,1)},
 redoble(t){duck(t,3.6,.04);const n=74;for(let i=0;i<n;i++){const f=i/n,x=t+i*.0335+(Math.random()-.5)*.006;noise(x,.05,1900+f*900,.05+f*f*.3,{bus:sfx,pan:i%2?.18:-.18,q:.5});osc(55,x,.04,{v:.03+f*.09,to:50,bus:sfx})}const e=t+n*.0335+.04;I.crash(e,2.4,.45);I.kick(e,1,sfx);I.timp(36,e,.7);I.snare(e,.4,sfx)},
 campanas(t){duck(t,4.6,.06);[[67,0,-.6],[64,.55,.6],[65,1.1,-.6],[60,1.65,.6],[60,2.5,-.6],[65,3.05,.6],[67,3.6,-.6],[72,4.15,0]].forEach(([m,d,p])=>{I.bell(m+12,t+d,2.2,.22,sfx,p);noise(t+d,.02,3500,.08,{bus:sfx,pan:p})});for(let i=0;i<20;i++)I.jing(t+i*.2625,.05+(i%2?0:.04),sfx,Math.sin(i))},
 fanfarria(t){duck(t,3.4,.05);const h=[[0,[55,60,64,67],.13],[.17,[55,60,64,67],.1],[.34,[55,60,64,67],.1],[.51,[55,60,64,72],.42],[1.02,[57,60,65,69],.28],[1.36,[59,62,67,74],.28],[1.7,[60,64,67,76],1.5]];h.forEach(([d,c,l])=>{c.forEach((m,i)=>I.brass(m,t+d,l,.062,sfx,i*.5-.75));I.brass(c[3]+12>84?c[3]:c[3]+12,t+d,l,.03)});[0,.51,1.02,1.36,1.7,1.87,2.04,2.21].forEach((d,i)=>I.timp(i===5||i===7?31:36,t+d,.45));I.crash(t+.51,.9,.18);I.crash(t+1.7,2.4,.32);[1.75,2.2,2.6].forEach((d,i)=>{noise(t+d,.5,180,.5,{bus:sfx,q:.6,pan:i-1});noise(t+d+.1,.7,6500,.09,{bus:sfx,pan:i-1,q:.4})})},
 trombon(t){duck(t,3.2,.04);[[58,0,.42],[57,.48,.42],[56,.96,.42]].forEach(([m,d,l])=>I.brass(m,t+d,l,.12,sfx,0,{lp:350,lp1:1500,q:3,vib:14}));for(const x of[-8,0,8])osc(55,t+1.46,1.5,{ty:'sawtooth',v:.13,det:x,lp:1500,lp1:900,q:4,sus:.8,a:.03,vib:60,to:51.5,bus:sfx,rel:.3});[46,45,44].forEach((m,i)=>osc(m-12,t+i*.48,.35,{v:.3,sus:.6,bus:sfx}));osc(31,t+1.46,1.4,{v:.32,sus:.6,bus:sfx});I.kick(t+3.1,.7,sfx);I.crash(t+3.1,.5,.1)},
 taran(t){duck(t,2.4,.05);for(let i=0;i<18;i++)I.mar([60,62,64,67,69][i%5]+12*Math.floor(i/5),t+i*.028,.1+i*.007,sfx,i/9-1);zoom(t,.5,.2);[48,60,64,67,72,76].forEach((m,i)=>I.brass(m,t+.52,1.35,.06,sfx,i*.35-.9));I.crash(t+.52,2.2,.36);I.timp(36,t+.52,.8);for(let i=0;i<9;i++)I.bell(96+[0,4,7,12][i%4],t+.7+i*.09,.5,.045,sfx,Math.sin(i*2))},
 grillos(t){duck(t,4.6,.0001);const c=(d,m,p,v)=>{for(let j=0;j<4;j++)osc(m,t+d+j*.047,.036,{ty:'sine',v:v*2.2,bus:sfx,pan:p,a:.008})};[0,.75,1.5,2.6,3.35,4.1].forEach(d=>c(d+.35,107.5,-.5,.16));[.4,1.25,2.2,3.1,3.9].forEach(d=>c(d+.4,109.2,.6,.09));noise(t,4.6,500,.012,{bus:sfx,q:.4,a:1});osc(48,t+3,.9,{ty:'sine',v:.05,to:45,bus:sfx})},
 nevada(t){duck(t,5,.3);for(let i=0;i<26;i++)I.jing(t+i*.19,.13*(i%2?.55:1)*Math.min(1,(26-i)/7),sfx,i/13-1);[84,88,91,96,95,91,88,84,86,89,93,98,96].forEach((m,i)=>I.bell(m,t+.2+i*.3,1.3,.12,sfx,Math.sin(i)*.7));noise(t,5,700,.09,{bus:sfx,to:1500,a:2,q:.7})},
 pinata(t){duck(t,5,.05);[.45,1.15,1.85].forEach((d,i)=>{noise(t+d-.22,.22,400,.2,{bus:sfx,to:2600,a:.17,pan:i%2?.5:-.5});osc(50,t+d,.16,{ty:'sine',v:.7,to:32,bus:sfx,a:.002});noise(t+d,.07,900,.6,{bus:sfx,q:.6});if(i<2)woo(t+d+.05,.45,64+i*3,i-.5,.12)});const b=t+1.9;noise(b,.35,1400,.6,{bus:sfx,q:.4});I.crash(b,1.4,.25);for(let i=0;i<60;i++){const x=b+.25+Math.random()**.7*2.2;noise(x,.018,2200+Math.random()*3800,.16,{bus:sfx,q:5,pan:Math.random()*2-1});if(i%4===0)osc(92+Math.random()*14,x,.05,{ty:'sine',v:.05,bus:sfx,pan:Math.random()*2-1})}[72,76,79,84].forEach((m,i)=>I.brass(m,b+.15-t+t+i*.1,i>2?.8:.1,.08));cheer(b+.35,1)}};

