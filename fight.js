const c=document.getElementById('c'),x=c.getContext('2d'),W=640,H=360,DUR=80;
x.scale(2,2);
let T=0,t0=0,started=false,lastT=0,AC=null,dest=null,rec=null,chunks=[];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=u=>1-Math.pow(1-clamp(u),3),
rnd=i=>{const s=Math.sin(i*127.1)*43758.5;return s-Math.floor(s)};
const SK='#c58b63',FONT='Impact,Anton,"Arial Black",sans-serif';

/* ---------- áudio (sintetizado) ---------- */
function sfx(f,d=.15,type='square',v=.12,slide=0){if(!AC)return;const n=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,n);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(AC.destination);g.connect(dest);o.start(n);o.stop(n+d)}
const cues=[];
const cue=(t,...a)=>cues.push([t,a]);
for(let i=0;i<8;i++){cue(10+i*1,900,.1,'sawtooth',.08,-600)}                 // raios
for(let i=0;i<10;i++){cue(21+i*.8,60,.35,'sine',.5)}                         // tambor
for(let k=0;k<6;k++){cue(28+k*2+.7,140,.25,'square',.25,-90)}                // socos
for(let i=0;i<18;i++){cue(44+i*.5,i%2?220:180,.18,'triangle',.4,-80)}        // tung tung
cue(43,300,.6,'sawtooth',.2,-250);cue(56,80,3,'sawtooth',.18,40);cue(64.8,70,.7,'square',.4,-40);cue(66,300,1,'sawtooth',.15,-250);
/* ---------- helpers de desenho ---------- */
function rr(a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r);x.fill();x.strokeStyle='#000';x.lineWidth=2.5;x.stroke()}
function bg(c1,c2,dots){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,W,H);
 if(dots){x.fillStyle='rgba(0,0,0,.10)';for(let i=0;i<W;i+=12)for(let j=0;j<H;j+=12){x.beginPath();x.arc(i+(j/12%2)*6,j,2.4*j/H,0,7);x.fill()}}}
function rays(col,cx,cy,inner,n=46){x.strokeStyle=col;const f=Math.floor(T*14);for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i+f)*.15;x.lineWidth=1+rnd(i*3+f)*4;x.beginPath();x.moveTo(cx+Math.cos(a)*(inner+rnd(i+f)*60),cy+Math.sin(a)*(inner+rnd(i+f)*60));x.lineTo(cx+Math.cos(a)*900,cy+Math.sin(a)*900);x.stroke()}}
function big(s,px,py,size,col,rot=0,sc=1){x.save();x.translate(px,py);x.rotate(rot);x.scale(sc,sc);x.font=`900 ${size}px ${FONT}`;x.textAlign='center';x.lineJoin='round';x.lineWidth=size/4;x.strokeStyle='#000';x.strokeText(s,0,0);x.fillStyle=col;x.fillText(s,0,0);x.restore()}
function pop(s,px,py,size,col,st,dur,rot=0){if(T<st||T>st+dur)return;big(s,px,py,size,col,rot,1+(1-clamp((T-st)/.25))*1.6)}
function sub(s){x.fillStyle='rgba(0,0,0,.75)';x.fillRect(0,H-54,W,54);x.fillStyle='#fff';x.font='700 15px system-ui,sans-serif';x.textAlign='center';s.split('|').forEach((l,i)=>x.fillText(l,W/2,H-30+i*19-(s.includes('|')?10:0)))}
function flash(at,d){const u=(T-at)/d;if(u>0&&u<1){x.fillStyle=`rgba(255,255,255,${1-u})`;x.fillRect(0,0,W,H)}}
function beam(x1,y1,x2,y2,w=9){x.save();x.shadowColor='#ffe45e';x.shadowBlur=20;x.lineCap='round';x.strokeStyle='#ffd400';x.lineWidth=w;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.strokeStyle='#fffbe0';x.lineWidth=w/3;x.stroke();x.restore()}
function aura(px,py,r){const g=x.createRadialGradient(px,py,5,px,py,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}

/* ---------- personagens ---------- */
function gato(px,py,s,o={}){const g=o.g5;x.save();x.translate(px,py);x.rotate(o.rot||0);x.scale(s,s);
 const arm=(sx,sy,fx,fy,fr)=>{x.lineCap='round';x.strokeStyle='#000';x.lineWidth=17;x.beginPath();x.moveTo(sx,sy);x.lineTo(fx,fy);x.stroke();x.strokeStyle=g?'#f4f4f4':'#6b4a3a';x.lineWidth=13;x.stroke();x.strokeStyle=SK;x.lineWidth=11;x.beginPath();x.moveTo(sx+(fx-sx)*.4,sy+(fy-sy)*.4);x.lineTo(fx,fy);x.stroke();x.fillStyle=SK;x.beginPath();x.arc(fx,fy,fr,0,7);x.fill();x.strokeStyle='#000';x.lineWidth=2.5;x.stroke()};
 x.fillStyle='#222845';rr(-22,-52,17,52,6);rr(5,-52,17,52,6);
 arm(-26,-114,...(o.f2||[-42,-70,11]));
 x.fillStyle=g?'#f4f4f4':'#6b4a3a';rr(-30,-134,60,88,14);
 arm(26,-114,...(o.f1||[42,-70,11]));
 if(g){x.fillStyle='#fff';[[-30,-132],[-12,-138],[12,-138],[30,-132],[-38,-122],[38,-122]].forEach(p=>{x.beginPath();x.arc(p[0],p[1],11,0,7);x.fill();x.stroke()})}
 x.fillStyle=SK;x.beginPath();x.arc(0,-168,31,0,7);x.fill();x.lineWidth=2.5;x.stroke();
 x.fillStyle=g?'#fff':'#3a2a22';x.beginPath();const n=g?13:9;
 for(let i=0;i<=n;i++){const a=Math.PI+i/n*Math.PI,r=i%2?(g?56:44):34;x.lineTo(Math.cos(a)*r,-168+Math.sin(a)*r*(g?1.2:1))}
 x.closePath();x.fill();x.stroke();
 x.strokeStyle='#000';x.lineWidth=9;x.beginPath();x.arc(0,-168,37,Math.PI*1.05,Math.PI*1.95);x.stroke();x.strokeStyle='#eee';x.lineWidth=5;x.stroke();
 x.fillStyle='#eee';rr(-43,-178,13,26,5);rr(30,-178,13,26,5);
 x.fillStyle='#fff';[-11,11].forEach(e=>{x.beginPath();x.ellipse(e,-166,8,o.laugh?4:9,0,0,7);x.fill();x.lineWidth=2;x.stroke()});
 if(!o.laugh){x.fillStyle='#000';[-11,11].forEach(e=>{x.beginPath();x.arc(e+(o.look||0),-166,3.6,0,7);x.fill()})}
 x.lineWidth=3;x.beginPath();x.moveTo(-20,-182+(o.brow||0));x.lineTo(-4,-178);x.moveTo(20,-182+(o.brow||0));x.lineTo(4,-178);x.stroke();
 if(o.laugh){x.fillStyle='#5a0f1f';x.beginPath();x.moveTo(-17,-152);x.quadraticCurveTo(0,-118,17,-152);x.closePath();x.fill();x.stroke();x.fillStyle='#fff';x.fillRect(-12,-152,24,5)}
 else{x.beginPath();x.moveTo(-9,-148);x.quadraticCurveTo(0,-143,9,-149);x.stroke()}
 x.fillStyle='#3a2a22';x.beginPath();x.arc(10,-145,1.6,0,7);x.fill();
 x.restore()}

function claude(px,py,s,o={}){x.save();x.translate(px,py);x.rotate(o.rot||0);x.scale(s,s);
 const Y='#f0c929',O='#D97757';
 x.fillStyle=Y;rr(-22,-52,17,52,6);rr(5,-52,17,52,6);
 const arm=(sx,sy,fx,fy)=>{x.lineCap='round';x.strokeStyle='#000';x.lineWidth=17;x.beginPath();x.moveTo(sx,sy);x.lineTo(fx,fy);x.stroke();x.strokeStyle=Y;x.lineWidth=13;x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(fx,fy,9,0,7);x.fill();x.strokeStyle='#000';x.lineWidth=2.5;x.stroke()};
 arm(-26,-114,...(o.arm||[-50,-120]));arm(26,-114,42,-70);
 x.fillStyle=Y;rr(-30,-134,60,88,10);
 x.strokeStyle='#a9840c';x.lineWidth=2;[-20,-8,8,20].forEach(a=>{x.beginPath();x.moveTo(a,-130);x.lineTo(a,-50);x.stroke()});
 x.fillStyle='#fff';x.beginPath();x.arc(0,-98,13,0,7);x.fill();x.strokeStyle='#000';x.lineWidth=2.5;x.stroke();
 x.fillStyle=O;x.beginPath();for(let i=0;i<16;i++){const a=i/8*Math.PI,r=i%2?4:11;x.lineTo(Math.cos(a)*r,-98+Math.sin(a)*r)}x.closePath();x.fill();
 if(o.glow){x.shadowColor=o.glow===2?'#ff3b3b':'#ffe45e';x.shadowBlur=32}
 x.fillStyle=O;x.beginPath();const sp=Math.sin(T*2)*.08;
 for(let i=0;i<28;i++){const a=i/14*Math.PI+sp,r=i%2?30:(o.glow===2?64:52);x.lineTo(Math.cos(a)*r,-170+Math.sin(a)*r)}
 x.closePath();x.fill();x.strokeStyle='#000';x.lineWidth=2.5;x.stroke();x.shadowBlur=0;
 x.fillStyle='#111';rr(-26,-180,52,18,7);x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(-18,-176);x.lineTo(-8,-176);x.stroke();
 if(o.dead){x.strokeStyle='#ff4d4d';x.lineWidth=3;[-13,13].forEach(e=>{x.beginPath();x.moveTo(e-6,-177);x.lineTo(e+6,-165);x.moveTo(e+6,-177);x.lineTo(e-6,-165);x.stroke()})}
 x.strokeStyle='#000';x.lineWidth=3;x.beginPath();x.moveTo(-9,-150);x.quadraticCurveTo(o.dead?0:4,o.dead?-156:-143,10,o.dead?-148:-153);x.stroke();
 x.restore()}

function tung(px,py,s,o={}){x.save();x.translate(px,py);x.rotate(o.rot||0);x.scale(s,s);
 x.lineCap='round';x.strokeStyle='#000';x.lineWidth=7;[[-12,-12],[12,12]].forEach(l=>{x.beginPath();x.moveTo(l[0],-60);x.lineTo(l[1]*1.5,0);x.stroke()});
 x.beginPath();x.moveTo(-30,-120);x.lineTo(-52,-90);x.stroke();
 x.fillStyle='#b9824a';rr(-32,-200,64,142,18);
 x.strokeStyle='#7a5128';x.lineWidth=2;[-170,-140,-110,-80].forEach(y=>{x.beginPath();x.ellipse(0,y,18,6,0,0,6.3);x.stroke()});
 x.strokeStyle='#000';x.lineWidth=7;x.beginPath();x.moveTo(30,-120);x.lineTo(54,-132);x.stroke();
 x.save();x.translate(54,-132);x.rotate(o.sw||-.9);x.fillStyle='#e0aa62';rr(-6,-95,12,95,5);x.restore();
 x.fillStyle='#fff';[-12,12].forEach(e=>{x.beginPath();x.arc(e,-150,11,0,7);x.fill();x.lineWidth=2.5;x.strokeStyle='#000';x.stroke();x.fillStyle='#000';x.beginPath();x.arc(e+2,-150,4,0,7);x.fill();x.fillStyle='#fff'});
 x.fillStyle='#4a1010';x.beginPath();x.ellipse(0,-118,14,9,0,0,7);x.fill();x.stroke();x.fillStyle='#fff';x.fillRect(-9,-126,18,4);
 x.strokeStyle='#000';x.lineWidth=7;x.beginPath();x.arc(0,-168,38,Math.PI*1.05,Math.PI*1.95);x.stroke();x.strokeStyle='#eee';x.lineWidth=4;x.stroke();
 x.fillStyle='#eee';rr(-44,-182,13,26,5);rr(31,-182,13,26,5);
 x.restore()}

/* ---------- cenas ---------- */
function draw(){
 x.save();x.clearRect(0,0,W,H);
 const G=[170,292],C=[470,292],S=.85,fl=Math.sin(T*3)*6;
 if(T<4){
  bg('#05030a','#24103f');rays('rgba(255,255,255,.3)',W/2,170,90);
  const u=ease(T/.8);big('EL GATO',W/2-(1-u)*500,130,72,'#fff',-.05);big('VS',W/2,195,48,'#ff3b3b');big('CLAUDE',W/2+(1-u)*500,265,72,'#D97757',.05);
  if(T>1.8)big('GEAR 5  vs  KIZARU',W/2,320,26,'#ffd400');pop('TOP 1 GLOBAL',W/2,60,34,'#fff',2.4,1.6)
 }else if(T<10){
  bg('#ff9a5c','#6b2a6e',true);big('GO GO GO GO',W/2+Math.sin(T*30)*2,60,34,'#fff',-.03);
  gato(G[0],G[1]+Math.sin(T*4)*3,S,{brow:2});claude(C[0],C[1]-24+fl,S,{glow:1});
  sub(T<7?'CLAUDE: Você é só um erro, El Hero.|Eu sou a luz mais rápida do mundo.':'EL GATO: Erro é o seu limite de mensagens,|Kizaru de IA!');
 }else if(T<20){
  bg('#1a1040','#ff6fb5',true);
  const i=Math.floor((T-10)*2.6),px=[500,400,560,450][i%4],py=[280,200,230,170][i%4],dg=Math.sin(T*9)*40,hit=T>18,u=hit?clamp((T-18)/1.8):0;
  claude(px,py,S,{glow:1});
  if(!hit){for(let j=0;j<3;j++)if(rnd(Math.floor(T*9)+j)>.35)beam(px-30,py-100,G[0]+dg+(j-1)*30,G[1]-90+j*18-18);
   gato(G[0]+dg,G[1]-Math.abs(Math.sin(T*6))*45,S,{brow:4,look:3})}
  else gato(G[0]-u*40,G[1]+u*10,S,{rot:-u*1.5,brow:5});
  pop('PIKA PIKA!',W/2,80,44,'#ffe45e',10.4,1.6,-.08);pop('LASER!!',W/2,130,48,'#fff',14,1.2,.07);pop('BOOM!!',W/2,140,70,'#ff3b3b',18,1.6,-.1);
  sub(T<14?'CLAUDE: Pika pika no mi! Você nem me acerta,|nem o carro te obedece!':T<18?'EL GATO: MANO, O CARRO SAIU|DIRIGINDO SOZINHO!!':'(o El Gato caiu... será que acabou?)');
  flash(18,.5)
 }else if(T<28){
  bg('#000','#150a22');const u=clamp((T-23)/3),g5=T>26;
  if(T>=21&&T<26){for(let r=0;r<4;r++){const k=((T*1.2+r/4)%1);x.strokeStyle=`rgba(255,255,255,${1-k})`;x.lineWidth=4;x.beginPath();x.arc(W/2,200,k*300,0,7);x.stroke()};big(T%1<.5?'DUM':'DUM DUM',W/2,80,60,'#fff')}
  if(g5){aura(G[0],200,260);rays('rgba(255,255,255,.7)',G[0],200,60,30)}
  claude(C[0],C[1]-20+fl,S,{glow:1});
  gato(G[0],G[1]+(1-ease(u))*30,S,{rot:-1.5*(1-ease(u)),g5,laugh:g5&&T>26.5,f1:g5?[48,-150,13]:0});
  pop('HAHAHAHA!',W/2,90,60,'#fff',26.1,1.8,-.05);pop('NIKA!',W/2,160,70,'#ffd400',26.1,1.8,.05);flash(25.9,.6);
  sub(T<23?'CLAUDE: Fim de jogo. Free Fire acabou.':T<26?'(o coração toca como tambor da libertação)':'EL GATO: Ahahaha! Agora ficou DIVERTIDO!|Libera o Gear 5, Top 1 Global!');
 }else if(T<40){
  bg('#7fd3ff','#f2fbff',true);rays('rgba(255,255,255,.95)',W/2,190,90);aura(G[0],200,220);
  const k=Math.floor((T-28)/2),u=((T-28)%2)/2,p=u<.2?ease(u/.2):u<.45?1:clamp(1-(u-.45)/.2),dx=(C[0]-G[0])/S,kb=p*30+k*4;
  x.save();if(p>.9)x.translate(rnd(Math.floor(T*30))*6-3,rnd(Math.floor(T*30)+9)*6-3);
  claude(C[0]+kb,C[1]-20+fl-p*8,S,{rot:p*.25});
  gato(G[0],G[1],S,{g5:1,laugh:1,f1:[26+(dx-56)*p,-120,14+10*p],f2:[-42,-80+Math.sin(T*8)*5,12]});x.restore();
  if(p>.9)big(['DON!','BAM!','BOING!','DING DONG!','PAN!','POW!'][k%6],W/2,110+k%3*25,60,'#ff3b3b',k%2?.1:-.1);
  pop('SKILL ISSUE',W/2,60,38,'#ffd400',34,1.4,-.06);pop('429!',W/2,70,48,'#ff4d4d',32,1,.08);
  sub(['CLAUDE: Impossível... meus feixes de luz!','EL GATO: Gum Gum... Headshot 83 83 83!','CLAUDE: Erro 429: pancada demais|por minuto.','CLAUDE: Como modelo de IA, não posso|apanhar assim...','EL GATO: Isso é pelo bug do carro!','CLAUDE: Calma, eu só queria ajudar...'][k]);
 }else if(T<52){
  bg(T<43?'#ffe9a8':'#2a1a0a',T<43?'#ff9a5c':'#7a4a22',true);
  const tg=T>=43.3;
  if(T<43){gato(G[0],G[1],S,{g5:1,laugh:1});claude(C[0],C[1]-10+fl,S,{brow:1})}
  else{ const u=(T-43.3)*2,sw=-.9+Math.sin(T*12)*.9,hitk=Math.max(0,Math.sin(T*6.28)); 
   tung(G[0]+(tg?clamp(u)*150:0),G[1],1,{sw});
   x.save();if(hitk>.7)x.translate(rnd(Math.floor(T*30))*5,0);claude(C[0]+hitk*14+(T-43)*4,C[1]-10+fl,S,{rot:hitk*.2,glow:T>50?1:0});x.restore();
   big(T%1<.5?'TUNG':'TUNG TUNG',W/2,70,46,'#ffd400',-.04);
   if(T>=47)big('03:00 DA MANHÃ',W/2,125,30,'#fff',.03)}
  pop('SAHUR!!',W/2,170,80,'#ff3b3b',43.3,1.5,-.08);flash(43,.5);
  sub(T<43?'CLAUDE: Espera... esse sorriso, esse cabelo...|você é igual ao Tung Tung Tung Sahur!':T<47?'EL GATO: TUNG TUNG TUNG TUNG|TUNG TUNG TUNG TUNG SAHUR!':T<50?'CLAUDE: Isso não consta no meu treinamento...|SAHUR?! São 3 da manhã!':'CLAUDE: Ok, chega. Ativando modo Opus.');
 }else if(T<64){
  bg('#200000','#ff2b2b',true);const cx=300+Math.sin(T*10)*8+clamp((T-59)/5)*150;
  x.save();x.translate(0,0);aura(C[0],200,250);x.restore();
  claude(C[0]+Math.sin(T*40)*2,C[1]-24,S*1.1,{glow:2,arm:[-60,-130]});gato(G[0],G[1],S,{g5:1,laugh:1,f1:[60,-125,16]});
  beam(C[0]-50,C[1]-120,cx,C[1]-110,26);
  x.lineCap='round';x.strokeStyle='#000';x.lineWidth=36;x.beginPath();x.moveTo(G[0]+30,G[1]-110);x.lineTo(cx,C[1]-110);x.stroke();x.strokeStyle=SK;x.lineWidth=30;x.stroke();
  x.fillStyle='#fff';x.beginPath();x.arc(cx,C[1]-110,26+Math.sin(T*30)*6,0,7);x.fill();
  pop('OPUS MODE!!',W/2,70,54,'#ffd400',52,2,-.05);pop('1M DE CONTEXTO!',W/2,130,34,'#fff',54,1.6,.04);
  sub(T<55?'CLAUDE: Modo Opus ativado! Contexto|de 1 MILHÃO de tokens!':T<59?'EL GATO: Contexto?! Eu tenho é AURA!':'EL GATO: Aperta o gatilho, mano!|83... 83... 83!');
 }else if(T<72){
  const u=T-64,p=ease(u/1.4);bg(u<1.4?'#bdf':'#ffe6a8',u<1.4?'#fff':'#ff5c5c',true);rays('rgba(255,255,255,.8)',W/2,180,100,30);
  const fx=G[0]+30+(C[0]-G[0])*p,k=clamp((u-1.4)/6);
  if(u<1.4){claude(C[0],C[1]-24,S,{glow:2});gato(G[0],G[1],S,{g5:1,laugh:1,f1:[60,-125,16]});
   x.lineCap='round';x.strokeStyle='#000';x.lineWidth=34;x.beginPath();x.moveTo(G[0]+30,G[1]-110);x.lineTo(fx,C[1]-110);x.stroke();x.strokeStyle=SK;x.lineWidth=28;x.stroke();
   x.fillStyle=SK;x.beginPath();x.arc(fx,C[1]-110,28+p*50,0,7);x.fill();x.lineWidth=4;x.stroke()}
  else{claude(C[0]+k*k*330,C[1]-24-k*190+k*k*150,S*(1-k*.3),{dead:1,rot:k*7});gato(G[0],G[1],S,{g5:1,laugh:1,f1:[48,-160,14]})}
  pop('GUM GUM BAZOOKA!',W/2,80,52,'#fff',64,1.4,-.05);pop('K.O.!',W/2,140,90,'#ffd400',65.4,2,-.07);pop('ERRO 500',W/2,200,56,'#ff2b2b',67,2.5,.05);pop('CLAUDE.EXE',W/2,245,30,'#fff',67.4,2,-.05);
  sub(u<1.4?'EL GATO: GUM GUM...|BAZOOKAAAAA!':u<5?'CLAUDE: ...desculpe, não consegui|completar essa tarefa.':'EL GATO: GG EZ.|Top 1 Global não é de graça!');
  flash(65.4,.7)
 }else{
  bg('#000','#1a1030');rays('rgba(255,255,255,.12)',W/2,180,90,24);
  big('FIM',W/2,140,110,'#fff',-.04);big('CLAUDE PERDEU',W/2,200,40,'#D97757');big('EL HERO DEU ERRO',W/2,245,34,'#ffd400');
  gato(W/2+190,G[1]+30,.7,{g5:1,laugh:1,f1:[48,-160,14]});tung(W/2-200,G[1]+30,.7,{sw:-.6});
 }
 x.restore();
 if(!started){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,0,W,H);big('TOQUE EM ▶ ASSISTIR',W/2,H/2+10,40,'#ffd400')}
}
/* ---------- controle ---------- */
function start(rcd){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();dest=AC.createMediaStreamDestination()}if(AC.state==='suspended')AC.resume();
 started=true;t0=performance.now();T=0;lastT=-1;
 if(rcd&&window.MediaRecorder){chunks=[];const s=new MediaStream([...c.captureStream(30).getTracks(),...dest.stream.getAudioTracks()]);rec=new MediaRecorder(s,{mimeType:MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')?'video/webm;codecs=vp9,opus':'video/webm',videoBitsPerSecond:8e6});
  rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  rec.onstop=()=>{const a=document.createElement('a');a.className='dl';a.textContent='⬇ Baixar vídeo';a.download='el-gato-vs-claude.webm';a.href=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));document.querySelector('.bar').appendChild(a);document.getElementById('st').textContent='Vídeo pronto!'};
  rec.start();document.getElementById('st').textContent='Gravando... (80s)'}}
function loop(now){requestAnimationFrame(loop);
 if(started){T=Math.min(DUR,(now-t0)/1000);cues.forEach(q=>{if(lastT<q[0]&&q[0]<=T)sfx(...q[1])});lastT=T;
  if(T>=DUR&&rec&&rec.state==='recording'){rec.stop();rec=null}}
 try{draw()}catch(e){x.setTransform(2,0,0,2,0,0);x.fillStyle='#300';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='14px sans-serif';x.textAlign='left';(String(e)+' T='+T.toFixed(1)).match(/.{1,70}/g).forEach((l,i)=>x.fillText(l,10,40+i*18))}}
document.getElementById('play').onclick=()=>start(false);
document.getElementById('rec').onclick=()=>start(true);
c.onclick=()=>{if(!started||T>=DUR)start(false)};
requestAnimationFrame(loop);
