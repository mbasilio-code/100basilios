/* ---------- Partículas y escenas en la tele ---------- */
let bits=[],raf=0,pt0=0;const cv=$('fx'),cx=cv.getContext('2d'),PAL=['#ff5fae','#3db4f2','#95d64e','#ffdc4a','#ffffff'],calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
function emit(n,f){if(calm())return;const W=cv.clientWidth,H=cv.clientHeight;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const z=H/768;for(let i=0;i<n;i++)if(!TV||i%3===0)bits.push({k:'conf',x:W/2,y:H/2,vx:0,vy:0,g:0,s:9,r:rnd(0,6),w:rnd(-.1,.1),c:pick(PAL),a:0,l:240,dr:1,...f(W,H,z,i)});if(bits.length>900)bits.splice(0,bits.length-900);if(!raf){pt0=performance.now();raf=requestAnimationFrame(fall)}}
function fall(now){const dt=Math.min(3,(now-pt0)/16.7)||1,W=cv.width,H=cv.height;pt0=now;cx.clearRect(0,0,W,H);bits=bits.filter(b=>b.a<b.l&&b.y<H+40);
 for(const b of bits){b.a+=dt;if(b.a<0)continue;b.vy+=b.g*dt;const d=b.dr**dt;b.vx*=d;b.vy*=d;b.x+=b.vx*dt+(b.k==='snow'||b.k==='conf'?Math.sin(b.a/22+b.r)*.7*dt:0);b.y+=b.vy*dt;b.r+=b.w*dt;
  if(b.k==='dulce'&&b.y>H-b.s&&b.vy>0){b.y=H-b.s;b.vy*=-.42;b.vx*=.7;b.w*=.6}
  cx.globalAlpha=Math.min(1,(b.l-b.a)/25);cx.fillStyle=cx.strokeStyle=b.c;
  if(b.k==='rain'){cx.lineWidth=4;cx.beginPath();cx.moveTo(b.x,b.y);cx.lineTo(b.x-b.vx*2,b.y-b.vy*1.6);cx.stroke();continue}
  if(b.k==='snow'){cx.beginPath();cx.arc(b.x,b.y,b.s,0,7);cx.fill();continue}
  if(b.k==='chispa'){cx.lineWidth=b.s;cx.lineCap='round';cx.beginPath();cx.moveTo(b.x,b.y);cx.lineTo(b.x-b.vx*3,b.y-b.vy*3);cx.stroke();continue}
  cx.save();cx.translate(b.x,b.y);cx.rotate(b.r);const s=b.s;
  if(b.k==='dulce'){cx.beginPath();cx.moveTo(-s*1.9,-s*.7);cx.lineTo(-s*.7,0);cx.lineTo(-s*1.9,s*.7);cx.moveTo(s*1.9,-s*.7);cx.lineTo(s*.7,0);cx.lineTo(s*1.9,s*.7);cx.fill();cx.beginPath();cx.ellipse(0,0,s,s*.78,0,0,7);cx.fill();cx.fillStyle='#ffffffb0';cx.beginPath();cx.ellipse(-s*.25,-s*.25,s*.35,s*.18,-.5,0,7);cx.fill()}
  else if(b.k==='estrella'){cx.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,m=i%2?s*.32:s;cx.lineTo(Math.cos(q)*m,Math.sin(q)*m)}cx.fill()}
  else{cx.scale(1,Math.cos(b.a/9+b.r));cx.fillRect(-s/2,-s*.33,s,s*.66)}
  cx.restore()}
 cx.globalAlpha=1;raf=bits.length?requestAnimationFrame(fall):(cx.clearRect(0,0,W,H),0)}
const confetti=n=>emit(n,(W,H,z)=>({x:rnd(0,W),y:-rnd(10,H*.7),vy:rnd(2,5.5)*z,s:rnd(7,15)*z,l:420}));
const cannon=()=>{for(const q of[0,1])emit(70,(W,H,z)=>({x:q?W:0,y:H*.85,vx:(q?-1:1)*rnd(7,22)*z,vy:-rnd(12,25)*z,g:.42*z,dr:.985,s:rnd(8,16)*z,l:260}))};
const boom=(fx_,fy)=>{const c=pick(PAL);emit(70,(W,H,z,i)=>{const q=i/70*6.283,v=rnd(5,10)*z;return{k:'chispa',x:W*fx_,y:H*fy,vx:Math.cos(q)*v,vy:Math.sin(q)*v,g:.09*z,dr:.962,s:rnd(2,4.5)*z,c:i%4?c:'#fff',l:rnd(45,80)}})};
let later=[];const at=(ms,f)=>later.push(setTimeout(f,ms));
let ot;const over=(s,ms)=>{clearTimeout(ot);later.forEach(clearTimeout);later=[];$('over').innerHTML=s;ot=setTimeout(()=>$('over').innerHTML='',ms)};
const use=(i,c='',st='')=>`<svg class="${c}"${st?` style="${st}"`:''} aria-hidden="true"><use href="#${i}"/></svg>`;
const SHOW={
 aplausos(){over(`<div class="es claps">${[0,1,2,3,4].map(i=>`<div style="--i:${i};color:var(--c${i%4})">${use('hand','l')}${use('hand','r')}</div>`).join('')}</div>`,4300);confetti(70);at(900,()=>confetti(60))},
 redoble(){over(`<div class="es dark"><i class="spot a"></i><i class="spot b"></i><div class="drum">${use('drum')}<i class="stk a"></i><i class="stk b"></i></div></div>`,3500);at(2520,()=>{$('over').firstElementChild?.classList.add('hit');cannon()})},
 campanas(){over(`<div class="es bells">${use('cbell','a')}${use('cbell','b')}</div>`,5400);for(let i=0;i<9;i++)at(i*550,()=>emit(16,(W,H,z)=>({k:'estrella',x:(i%2?.86:.14)*W+rnd(-90,90)*z,y:H*rnd(.3,.45),vx:rnd(-2.5,2.5)*z,vy:rnd(-1,3)*z,g:.05*z,s:rnd(6,17)*z,c:pick(['#ffdc4a','#fff','#ffeb9b']),l:rnd(50,100)})))},
 fanfarria(){over(`<div class="es fan">${use('trump','a')}${use('trump','b')}<b>¡Bravo!</b></div>`,4400);[[.25,.3],[.75,.25],[.5,.18],[.15,.45],[.85,.42],[.5,.35]].forEach((p,i)=>at(1700+i*330,()=>boom(...p)));at(1700,cannon)},
 trombon(){over(`<div class="es sad">${use('cloud')}<b>¡Ay, nooo!</b></div>`,3900);for(let i=0;i<30;i++)at(250+i*100,()=>emit(5,(W,H,z)=>({k:'rain',x:W*rnd(.34,.68),y:H*.42,vx:-1.2*z,vy:rnd(9,13)*z,c:'#8fd0f7',s:2,l:80})))},
 taran(){over(`<div class="es rays"><i></i><b>¡Tarán!</b></div>`,2900);at(520,()=>emit(60,(W,H,z,i)=>{const q=i/60*6.283,v=rnd(6,15)*z;return{k:'estrella',vx:Math.cos(q)*v,vy:Math.sin(q)*v,dr:.97,s:rnd(8,20)*z,l:95}}))},
 grillos(){over(`<div class="es night"><i class="moon"></i>${use('grillo')}<b>cri… cri…</b></div>`,4900)},
 nevada(){over(`<div class="es sled">${use('trineo')}</div>`,5600);for(let i=0;i<26;i++)at(i*190,()=>emit(9,(W,H,z)=>({k:'snow',x:rnd(-60,W+60),y:-10,vx:rnd(-.8,1)*z,vy:rnd(2,5)*z,s:rnd(2.5,7.5)*z,c:'#fff',l:420})))},
 pinata(){over(`<div class="es pin"><div class="rope">${use('pinata')}</div><i class="palo"></i><b>¡Dale, dale, dale!</b></div>`,5600);at(1900,()=>{$('over').firstElementChild?.classList.add('rota');emit(130,(W,H,z)=>({k:'dulce',x:W*.5+rnd(-50,50)*z,y:H*.38,vx:rnd(-12,12)*z,vy:rnd(-13,3)*z,g:.42*z,s:rnd(8,15)*z,w:rnd(-.2,.2),c:pick(['#ff5fae','#3db4f2','#95d64e','#ffdc4a','#f0273d','#ff9d3c']),l:rnd(150,230)}));confetti(60)})}};
const AMB=[['aplausos','Aplausos'],['redoble','Redoble'],['taran','¡Tarán!'],['fanfarria','Fanfarria'],['campanas','Campanas'],['nevada','Nevada'],['pinata','Piñata'],['trombon','Trombón triste'],['grillos','Grillos']];
const XX='<svg viewBox="0 0 100 100"><path d="M20 6 50 34 80 6 94 20 66 50 94 80 80 94 50 66 20 94 6 80 34 50 6 20z" fill="#f0273d" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>';
function effect(f){
 const n=f.n,a=f.a;snd(n,a);
 if(n==='amb')SHOW[a]?.();
 if(n==='strike'){over(`<div class="big">${XX.repeat(Math.min(3,a||1))}</div>`,1500);const s=$('stage');s.classList.remove('shake');void s.offsetWidth;s.classList.add('shake')}
 if(n==='ding')emit(26,(W,H,z)=>({k:'estrella',x:W*rnd(.25,.75),y:H*(.23+(+a||0)*.095),vx:rnd(-4,4)*z,vy:rnd(-4,2)*z,g:.1*z,s:rnd(6,14)*z,c:pick(['#ffdc4a','#fff']),l:rnd(35,65)}));
 if(n==='buzz')over(`<div class="ban t${+a}">${spr(+a)}¡${h(C.teams[a])}!</div>`,1900);
 if(n==='win'){over(`<div class="ban t${+a}">${spr(+a)}+${S.won?.p??0} puntos</div>`,2100);if(S.won?.p)cannon();confetti(50)}
 if(n==='champ'){confetti(260);for(let i=0;i<14;i++)at(1500+i*420,()=>boom(rnd(.1,.9),rnd(.12,.45)));at(1700,cannon);at(3600,cannon)}}

