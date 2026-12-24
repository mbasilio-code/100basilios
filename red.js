/* ---------- Conexión tele-celular: mensajes cifrados por servidores MQTT públicos ---------- */
/* La tele crea un código; el celular lo recibe en el QR. Sin el código nadie puede leer ni mandar nada. */
const BROKERS=/[?&]dbg/.test(location.search)?['ws://localhost:9001']:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789', limpia=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10);
const nuevo=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>ABC[b%ABC.length]).join('');
const enc=new TextEncoder(),dec=new TextDecoder(),socks=[];
let code='',key=null,topic='',vista=0;
const cat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const str=s=>{const b=enc.encode(s);return cat([b.length>>8,b.length&255],b)};
const pkt=(t,b)=>{const l=[];let n=b.length;do{let d=n%128;n=n>>7;l.push(n?d|128:d)}while(n);return cat([t],l,b)};
async function usar(c){
 code=limpia(c);const H=s=>crypto.subtle.digest('SHA-256',enc.encode(s));
 key=await crypto.subtle.importKey('raw',await H('clave:'+code),'AES-GCM',false,['encrypt','decrypt']);
 topic='basilios/'+Array.from(new Uint8Array(await H('sala:'+code)).slice(0,12),b=>b.toString(16).padStart(2,'0')).join('')+'/';
 store('bas-code',code);socks.splice(0).forEach(s=>{s.fin=1;s.ws&&s.ws.close()});BROKERS.forEach(abrir)}
function abrir(url){
 const s={url,ok:0,fin:0,buf:new Uint8Array(0)};socks.push(s);let wait=1500,ping;
 const go=()=>{if(s.fin)return;let ws;try{ws=new WebSocket(url,'mqtt')}catch{return}s.ws=ws;ws.binaryType='arraybuffer';s.buf=new Uint8Array(0);
  ws.onopen=()=>ws.send(pkt(16,cat(str('MQTT'),[4,2,0,40],str('bas'+Math.random().toString(36).slice(2,14)))));
  ws.onmessage=e=>{s.buf=cat(s.buf,new Uint8Array(e.data));leer(s)};
  ws.onclose=()=>{s.ok=0;clearInterval(ping);pill();if(!s.fin){setTimeout(go,wait);wait=Math.min(15000,wait*1.6)}};ws.onerror=()=>{};
  s.listo=()=>{s.ok=1;wait=1500;ws.send(pkt(130,cat([0,1],str(topic+'+'),[0])));clearInterval(ping);ping=setInterval(()=>ws.readyState===1&&ws.send(new Uint8Array([192,0])),25000);
   mandar('h',{de:ME,rol:role,son:sonando});if(role==='tv'){mandar('s',S,[s]);mandar('c',C,[s])}pill()}};go()}
function leer(s){for(;;){const b=s.buf;if(b.length<2)return;let i=1,n=0,m=1,d;do{if(i>=b.length)return;d=b[i++];n+=(d&127)*m;m*=128}while(d&128);if(b.length<i+n)return;
 const t=b[0]>>4,p=b.subarray(i,i+n);s.buf=b.slice(i+n);if(t===2&&p[1]===0)s.listo();if(t===3){const l=p[0]<<8|p[1];recibir(dec.decode(p.subarray(2,2+l)),p.slice(2+l))}}}
async function recibir(t,b){
 if(!t.startsWith(topic)||b.length<29)return;let o;try{o=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},key,b.subarray(12))))}catch{return}
 const k=t.slice(topic.length);if(k==='s'||k==='c'){take(k,o,k==='s'&&!recibir.ya);if(k==='s')recibir.ya=1;return}
 if(k==='h'&&o.de!==ME){if(o.rol==='tv'){vista=Date.now();if(Number.isInteger(o.son)&&o.son!==sonando){sonando=o.son;render()}pill()}else if(role==='tv'){mandar('s',S);mandar('c',C);mandar('h',{de:ME,rol:'tv',son:sonando})}}}
async function mandar(k,o,a=socks){if(!key)return;const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(o))));
 const m=pkt(k==='h'?48:49,cat(str(topic+k),iv,ct));for(const s of a)if(s.ok&&s.ws.readyState===1)s.ws.send(m)}
setInterval(()=>{if(role==='tv')mandar('h',{de:ME,rol:'tv',son:sonando});pill()},4000);
const conectado=()=>socks.some(s=>s.ok), teleViva=()=>Date.now()-vista<11000;
const qr=()=>{const q=qrcode(0,'M');q.addData(location.origin+location.pathname+(/dbg/.test(location.search)?'?dbg':'')+'#control-'+code);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+3} ${y+3}h1v1h-1z`;return`<svg viewBox="0 0 ${n+6} ${n+6}" shape-rendering="crispEdges"><path d="${d}" fill="#3b0633"/></svg>`};
