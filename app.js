/* ====== A PASSAGE TO INDIA · reproductor de la historia ======
   Portada → SECUENCIA (tarjetas, videos y juegos). Los textos y el orden están en textos.js. */
(function(){
const F=document.getElementById('frame');
function fit(){const s=Math.min(innerWidth/360,innerHeight/680);F.style.transform='scale('+s+')'}addEventListener('resize',fit);fit();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=(matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window);

/* ---------- fondo: atardecer, Charminar y rejilla ---------- */
const cv=document.getElementById('bg'),g=cv.getContext('2d');
const stars=Array.from({length:60},()=>({x:Math.random()*360,y:Math.random()*300,p:Math.random()*6}));let T=0;
function charminar(cx,base,s,col){g.fillStyle=col;const tower=x=>{g.fillRect(x-7*s,base-170*s,14*s,170*s);for(let k=0;k<3;k++)g.fillRect(x-10*s,base-(60+k*45)*s,20*s,5*s);g.beginPath();g.arc(x,base-172*s,9*s,Math.PI,0);g.fill();g.fillRect(x-1*s,base-192*s,2*s,12*s)};
  tower(cx-52*s);tower(cx+52*s);g.fillRect(cx-52*s,base-110*s,104*s,110*s);g.fillStyle='#0a0618';g.beginPath();g.moveTo(cx-24*s,base);g.lineTo(cx-24*s,base-50*s);g.quadraticCurveTo(cx,base-86*s,cx+24*s,base-50*s);g.lineTo(cx+24*s,base);g.fill();g.fillStyle=col;g.fillRect(cx-56*s,base-118*s,112*s,8*s)}
function bg(dt){T+=dt;const hz=430;let gr=g.createLinearGradient(0,0,0,hz);gr.addColorStop(0,'#0a0618');gr.addColorStop(.55,'#3a0f5a');gr.addColorStop(.85,'#c2266f');gr.addColorStop(1,'#ff8a3d');g.fillStyle=gr;g.fillRect(0,0,360,hz);
  for(const s of stars){g.globalAlpha=.35+.65*Math.abs(Math.sin(T*1.3+s.p));g.fillStyle='#fff';g.fillRect(s.x,s.y,1.6,1.6)}g.globalAlpha=1;
  const sy=hz-6;g.save();g.beginPath();g.arc(180,sy,88,Math.PI,0);g.clip();gr=g.createLinearGradient(0,sy-88,0,sy);gr.addColorStop(0,'#ffe14d');gr.addColorStop(1,'#ff2d6f');g.fillStyle=gr;g.fillRect(90,sy-88,180,88);
  g.fillStyle='#c2266f';for(let k=0;k<6;k++){const y=sy-30+k*6-((T*8)%6);g.fillRect(90,y,180,1.5+k*.6)}g.restore();charminar(180,hz,.62,'#1a0830');
  g.fillStyle='#0a0618';g.fillRect(0,hz,360,680-hz);g.strokeStyle='rgba(255,79,216,.75)';g.lineWidth=1.2;for(let i=-12;i<=12;i++){g.beginPath();g.moveTo(180+i*8,hz);g.lineTo(180+i*70,680);g.stroke()}
  const sp=(T*.6)%1;for(let k=0;k<12;k++){const f=Math.pow((k+sp)/12,2.2),y=hz+f*(680-hz);g.globalAlpha=Math.min(1,f*3);g.beginPath();g.moveTo(0,y);g.lineTo(360,y);g.stroke()}g.globalAlpha=1}
let lastBg=performance.now();function loop(n){const dt=Math.min(.05,(n-lastBg)/1000);lastBg=n;if(!document.hidden&&screen!=='game'&&screen!=='video')bg(reduce?0:dt);requestAnimationFrame(loop)}requestAnimationFrame(loop);

/* ---------- sonido mínimo (tics de la ruleta y de la máquina de escribir) ---------- */
let ac=null;function tick(f,d,v){if(!ac)return;try{const o=ac.createOscillator(),gn=ac.createGain(),t=ac.currentTime;o.type='square';o.frequency.value=f;gn.gain.setValueAtTime(v||.05,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn);gn.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}

/* ---------- música: un solo reproductor para toda la historia; los juegos le piden su canción ---------- */
const mus=new Audio();mus.loop=true;mus.preload='auto';mus.setAttribute('playsinline','');let musId=null,unlocked=false,musMuted=false,duckTo=null;
try{musMuted=localStorage.getItem('passage_mute')==='1'}catch(e){}mus.muted=musMuted;
function music(id){musId=id;if(!id){mus.pause();return}const src='media/musica/'+id+'.mp3';if(!mus.src.endsWith(src))mus.src=src;try{mus.volume=.6}catch(e){}if(!unlocked)return;const p=mus.play();if(p&&p.catch)p.catch(()=>{})}
function unlock(){if(unlocked)return;unlocked=true;if(musId){const p=mus.play();if(p&&p.catch)p.catch(()=>{})}}
function storyMusic(){music(HISTORIA_SONG)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)mus.pause();else if(musId&&unlocked)mus.play().catch(()=>{})});
/* ---------- rótulo de pantalla (para las notas de revisión) ---------- */
const tagEl=document.getElementById('tag');function tag(s){tagEl.textContent=VERSION+' · '+s}

/* ---------- ruleta de dificultad ---------- */
const LV=['EASY','MEDIUM','HARD','EXPERT MODE'],reel=document.getElementById('reel'),slot=document.getElementById('slot'),warn=document.getElementById('warn');const ROW=52,CYCLES=5;
for(let c=0;c<CYCLES+1;c++)for(const l of LV){const d=document.createElement('div');d.textContent=l;reel.appendChild(d)}
const rows=[...reel.children],target=CYCLES*4-1;let spin=null;
function spinIt(){slot.classList.remove('stop');warn.classList.remove('on');rows.forEach(r=>r.classList.remove('hit'));spin={t:0,dur:reduce?.01:3.4,last:-1}}
function stepSpin(dt){if(!spin)return;spin.t+=dt;const k=Math.min(1,spin.t/spin.dur),e=1-Math.pow(1-k,3.2),p=e*target;reel.style.transform='translateY('+(-p*ROW)+'px)';
  const idx=Math.floor(p+.5);if(idx!==spin.last){spin.last=idx;tick(520+(idx%4)*90,.04)}
  if(k>=1){spin=null;document.getElementById('start').classList.add('on');document.getElementById('dev').classList.add('on');rows[target].classList.add('hit');slot.classList.add('stop');warn.classList.add('on');tick(110,.5,.09);setTimeout(()=>tick(90,.6,.09),180);setTimeout(()=>{if(screen==='cover')spinIt()},4200)}}
let lt=performance.now();(function sl(n){const dt=Math.min(.05,(n-lt)/1000);lt=n;stepSpin(dt);requestAnimationFrame(sl)})(performance.now());

/* ---------- pantallas ---------- */
const S={ending:document.getElementById('ending'),finale:document.getElementById('finale'),cover:document.getElementById('cover'),cards:document.getElementById('cards'),vid:document.getElementById('vid'),levels:document.getElementById('levels')};
const video=document.getElementById('video'),vplay=document.getElementById('vplay'),vskip=document.getElementById('vskip'),gf=document.getElementById('gameFrame');
let screen='cover',step=-1,pages=[],pi=0,tw=null,surr=0,card=null;
function show(name){if(name!=='ending')document.body.classList.remove('black');for(const k in S)S[k].classList.toggle('on',k===name);if(menuBtn)menuBtn.style.display=(name==='cards'||name==='vid')?'block':'none';gf.style.display=name==='game'?'block':'none';screen=name==='vid'?'video':name}
const NEXT={shot:'TAP TO CONTINUE',center:'TAP TO CONTINUE',story:'TAP TO CONTINUE',level:'TAP TO CONTINUE',win:'TAP TO CONTINUE',photo:'TAP TO CONTINUE',shame:'TAP TO CONTINUE',videocard:'TAP TO CONTINUE',versus:'TAP TO FIGHT'};
try{surr=+sessionStorage.getItem('passage_surr')||0}catch(e){}
function save(){try{localStorage.setItem('passage_step',step)}catch(e){}}
// orden en que se consiguen los regalos: Matteo, Lenú, Juan, María, Juliette. Los recién ganados se iluminan.
const GIFT_ORDER=[0,1,2,3,4];
function prevGifts(){for(let k=step-1;k>=0;k--){const s=SECUENCIA[k];if(s.card&&TARJETAS[s.card]&&TARJETAS[s.card].gifts!=null)return TARJETAS[s.card].gifts}return 0}
function giftsHTML(n){const p=prevGifts();return '<div class="gifts"><div class="gt px">GIFTS</div><div class="row">'+GIFT_NAMES.map((nm,j)=>{const i=GIFT_ORDER.indexOf(j);return '<div class="g'+(i<n?' ok':'')+(i<n&&i>=p&&pi===0?' new':'')+'"><div class="b">'+(i<n?'✓':'GIFT<br>'+(i+1))+'</div><div class="n">'+nm+'</div></div>'}).join('')+'</div></div>'}
function media(c){if(c.kind==='shot'&&c.photo)return '<div class="shotbox"><img src="media/fotos/'+c.photo+'" alt=""></div>';
  if(c.anim==='car')return '<canvas class="anim" width="600" height="250"></canvas>';
  if(c.kind==='versus'&&c.photo)return '<div class="zoom"><img src="media/fotos/'+c.photo+'" style="transform-origin:'+(c.pos||'50% 30%')+'" alt=""><div class="vs">VS.</div></div>';
  if(c.kind==='videocard'&&c.video)return '<div class="vbox"><video playsinline webkit-playsinline loop preload="auto" poster="media/video/'+c.video+'.jpg" src="media/video/'+c.video+'.mp4"></video></div>';
  if(c.photo)return '<div class="ph" style="background-image:url(media/fotos/'+c.photo+');'+(c.pos?'background-position:'+c.pos+';':'')+(c.photoH?'height:'+c.photoH+'px;':'')+(c.zoom?'background-size:'+c.zoom+'% auto;':'')+'"></div>';return ''}
function bodyStyle(c){const e=estiloTexto(c);return 'font-family:'+e.family.replace(/"/g,"'")+';font-size:'+e.size+'px;line-height:'+e.lh+(c.align?';text-align:'+c.align:'')+(c.valign==='centro'?';display:flex;flex-direction:column;justify-content:center':'')}
function titleStyle(c){return (c.titleSize?'font-size:'+c.titleSize+'px;':'')+(c.titleAlign?'text-align:'+c.titleAlign:'')}
function cardShell(c,withBody){return '<div class="card '+c.kind+'"><div class="kicker px">'+(c.kicker||'')+'</div><h2 style="'+titleStyle(c)+'">'+(c.title||'')+'</h2>'+media(c)+
  '<div class="body" style="'+bodyStyle(c)+'"></div>'+(c.gifts!=null?giftsHTML(c.gifts):'')+'<div class="pg px"></div></div>'}
// Las páginas vienen marcadas en tarjetas.md. Si una no cabe en la pantalla, se parte en dos (y el rótulo lo avisa con «+»).
let overflowed=false;
function paginate(c){S.cards.innerHTML=cardShell(c);const body=S.cards.querySelector('.body');const out=[];overflowed=false;
  for(const pg of (c.pages||[c.body||[]])){let cur=[];for(const p of pg){cur.push(p);body.innerHTML=cur.map(x=>'<p>'+x+'</p>').join('');if(body.scrollHeight>body.clientHeight+2&&cur.length>1){cur.pop();out.push(cur);cur=[p];overflowed=true}}out.push(cur)}
  return out}
function nextLabel(c){const n=SECUENCIA[step+1],s=(c.kind!=='shame'&&c.kind!=='versus'&&n&&n.game)?'TAP TO PLAY':(NEXT[c.kind]||'TAP TO CONTINUE');return touch?s:s.replace('TAP','CLICK')}
function renderCard(){const c=card;show('cards');if(!pages.length)pages=paginate(c);const last=pi>=pages.length-1;
  S.cards.innerHTML=cardShell(c)+'<div class="next px">'+(last?nextLabel(c):(touch?'TAP ▼':'CLICK ▼'))+'</div>';
  if(pages.length>1)S.cards.querySelector('.pg').textContent=(pi+1)+'/'+pages.length;typewrite(S.cards.querySelector('.body'),pages[pi]);
  tag((c.id||c.kind)+' '+(pi+1)+'/'+pages.length+(overflowed?' +':''));
  const an=S.cards.querySelector('canvas.anim');if(an)carAnim(an);
  const v=S.cards.querySelector('.vbox video');if(v){music(null);v.muted=false;const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(()=>{})})}else storyMusic()}
function typewrite(el,paras){const html=paras.map(x=>'<p>'+x+'</p>').join('');if(reduce){el.innerHTML=html;tw=null;return}
  const tmp=document.createElement('div');tmp.innerHTML=html;const nodes=[];(function walk(n){for(const k of [...n.childNodes]){if(k.nodeType===3){nodes.push({node:k,text:k.textContent});k.textContent=''}else walk(k)}})(tmp);
  el.innerHTML='';el.appendChild(tmp);const curEl=document.createElement('span');curEl.className='cur';let ni=0,chi=0;const t={done:false,finish(){for(const n of nodes)n.node.textContent=n.text;curEl.remove();this.done=true}};tw=t;
  (function stp(){if(t.done||tw!==t)return;for(let k=0;k<3&&ni<nodes.length;k++){const n=nodes[ni];chi++;n.node.textContent=n.text.slice(0,chi);if(chi>=n.text.length){ni++;chi=0}}
    if(ni<nodes.length){const n=nodes[Math.min(ni,nodes.length-1)];n.node.parentNode&&n.node.parentNode.insertBefore(curEl,n.node.nextSibling);if(ac&&Math.random()<.3)tick(900+Math.random()*200,.012,.012);setTimeout(stp,22)}else{curEl.remove();t.done=true}})()}
function openCard(c,id){card=Object.assign({id},c);pages=[];pi=0;renderCard()}

/* ---------- avanzar por la secuencia ---------- */
function goStep(i){step=i;save();pages=[];pi=0;stopVideo();
  if(i<0||i>=SECUENCIA.length){goCover();return}
  const s=SECUENCIA[i];
  if(s.card){openCard(TARJETAS[s.card],s.card);preload(i+1);return}
  if(s.video){playVideo(s.video);preload(i+1);return}
  if(s.finale){showFinale();return}
  if(s.ending){showEnding();return}
  if(s.game){openGame(s.game);return}}
function next(){goStep(step+1)}
function preload(i){const s=SECUENCIA[i];if(!s)return;if(s.video){video.preload='auto';video.poster='media/video/'+s.video+'.jpg';video.src='media/video/'+s.video+'.mp4';video.load()}
  if(s.card&&TARJETAS[s.card]&&TARJETAS[s.card].photo){const im=new Image();im.src='media/fotos/'+TARJETAS[s.card].photo}}
function playVideo(name){show('vid');music(null);tag('video '+name);if(!video.src.endsWith('/media/video/'+name+'.mp4')){video.poster='media/video/'+name+'.jpg';video.src='media/video/'+name+'.mp4'}try{video.currentTime=0}catch(e){}vplay.style.display='none';
  const p=video.play();if(p&&p.catch)p.catch(()=>{vplay.style.display='block'})}
function stopVideo(){try{video.pause()}catch(e){}}
video.addEventListener('ended',()=>{if(screen==='video')next()});
vplay.addEventListener('click',e=>{e.stopPropagation();vplay.style.display='none';video.play().catch(()=>{vplay.style.display='block'})});
vskip.addEventListener('click',e=>{e.stopPropagation();next()});
function openGame(name){show('game');music(null);tag('game '+name.slice(0,2));gf.src='juegos/'+name+'.html?v='+(window.SELLO||'')}
gf.addEventListener('load',()=>{try{gf.contentWindow.postMessage({type:'mute',on:musMuted},'*');if(screen==='game')gf.contentWindow.focus()}catch(e){}});
/* ---------- botón ◀ MENU en tarjetas y videos (dos toques: el primero pregunta) ---------- */
const menuBtn=document.getElementById('menuBtn');let menuArmT=null;
function menuTap(){if(menuArmT){clearTimeout(menuArmT);menuArmT=null;menuBtn.textContent='◀ MENU';menuBtn.classList.remove('arm');stopVideo();goCover();return}
  menuBtn.textContent='SURE?';menuBtn.classList.add('arm');menuArmT=setTimeout(()=>{menuArmT=null;menuBtn.textContent='◀ MENU';menuBtn.classList.remove('arm')},2500)}
addEventListener('message',e=>{const d=e.data||{};if(e.source!==gf.contentWindow)return;
  if(d.type==='music'){music(d.id||null);return}
  if(d.type==='menu'){gf.src='about:blank';goCover();return}
  if(d.type==='mute'){musMuted=!!d.on;mus.muted=musMuted;try{localStorage.setItem('passage_mute',musMuted?'1':'0')}catch(_){}return}
  if(d.type==='duck'){try{mus.volume=.6*d.level}catch(_){}clearTimeout(duckTo);duckTo=setTimeout(()=>{try{mus.volume=.6}catch(_){}},(d.secs||1)*1000);return}
  if(d.type==='gameEnd'&&d.result==='win'){gf.src='about:blank';next()}
  if(d.type==='gameEnd'&&d.result==='surrender'){surr++;try{sessionStorage.setItem('passage_surr',surr)}catch(_){}gf.src='about:blank';
    const last=d.game==='08';openCard({kind:'shame',kicker:'YOU GAVE UP',title:last?SHAME_ULTIMO:SHAME_TITULO,pages:[last?[]:[SHAME_SUB]]},'shame');card.after='next'}});
let coined=false;
function insertCoin(){coined=true;const c=document.getElementById('coin');c.textContent='10 RUPEES ✓';c.classList.add('paid');tick(1200,.08,.08);setTimeout(()=>tick(1600,.12,.08),90);spinIt()}
/* ---------- animación del bonus: un auto (el Uber de Sangeeth) va de noche hacia el aeropuerto ---------- */
let carRaf=0,carT0=0;
function carAnim(cv){cancelAnimationFrame(carRaf);const g=cv.getContext('2d'),W=600,H=250,hz=150;if(!carT0)carT0=performance.now();
  const lights=Array.from({length:22},(_,i)=>({x:(i*97)%W,y:hz-6-((i*37)%26),c:['#ffd47a','#ff7a9a','#8ad0ff'][i%3]}));
  function fr(n){if(!cv.isConnected)return;const t=reduce?2:(n-carT0)/1000;
    let gr=g.createLinearGradient(0,0,0,hz);gr.addColorStop(0,'#0a0618');gr.addColorStop(.6,'#3a0f5a');gr.addColorStop(1,'#c2266f');g.fillStyle=gr;g.fillRect(0,0,W,hz);
    for(let i=0;i<30;i++){g.globalAlpha=.3+.7*Math.abs(Math.sin(t*1.2+i));g.fillStyle='#fff';g.fillRect((i*131)%W,(i*53)%(hz-40),2,2)}g.globalAlpha=1;
    // torre de control y avión que despega
    g.fillStyle='#1a0830';g.fillRect(470,hz-58,12,58);g.fillRect(458,hz-70,36,14);g.fillStyle='#7ff6ff';g.fillRect(462,hz-66,28,6);
    const pk=(t*.18)%1,px=360+pk*280,py=hz-14-pk*pk*120;g.save();g.translate(px,py);g.rotate(-.18-pk*.25);g.fillStyle='#e9e6ff';
    g.beginPath();g.ellipse(0,0,26,5,0,0,7);g.fill();g.fillRect(-6,-14,8,28);g.fillRect(-24,-8,5,9);g.restore();
    if(Math.floor(t*3)%2){g.fillStyle='#ff3b3b';g.fillRect(px+22,py-4,3,3)}
    for(const l of lights){g.fillStyle=l.c;g.fillRect(l.x,l.y,3,3)}
    // suelo con rejilla y carretera en perspectiva
    g.fillStyle='#0a0618';g.fillRect(0,hz,W,H-hz);g.strokeStyle='rgba(255,79,216,.7)';g.lineWidth=1.2;
    for(let i=-10;i<=10;i++){g.beginPath();g.moveTo(W/2+i*10,hz);g.lineTo(W/2+i*90,H);g.stroke()}
    const sp=(t*.8)%1;for(let k=0;k<8;k++){const f=Math.pow((k+sp)/8,2),y=hz+f*(H-hz);g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
    g.fillStyle='#1d1430';g.beginPath();g.moveTo(W/2-8,hz);g.lineTo(W/2+8,hz);g.lineTo(W/2+150,H);g.lineTo(W/2-150,H);g.fill();
    g.fillStyle='#ffe14d';for(let k=0;k<6;k++){const f=Math.pow(((k+sp*1.6)%6)/6,2),y=hz+f*(H-hz),w=1+f*6,h=2+f*14;g.fillRect(W/2-w/2,y,w,h)}
    // el auto, de espaldas, con un leve rebote
    const cx=W/2,cy=H-44+Math.sin(t*14)*1.5;g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(cx,cy+30,58,8,0,0,7);g.fill();
    g.fillStyle='#16161c';g.beginPath();g.roundRect(cx-54,cy-6,108,34,9);g.fill();g.beginPath();g.roundRect(cx-38,cy-30,76,28,10);g.fill();
    g.fillStyle='#2a3550';g.beginPath();g.roundRect(cx-32,cy-25,64,18,6);g.fill();
    g.fillStyle='#ff2d4f';g.fillRect(cx-50,cy+2,20,7);g.fillRect(cx+30,cy+2,20,7);g.fillStyle='rgba(255,45,79,.35)';g.fillRect(cx-56,cy-2,32,15);g.fillRect(cx+24,cy-2,32,15);
    g.fillStyle='#e9e6ff';g.fillRect(cx-14,cy+12,28,8);g.fillStyle='#16161c';g.font='bold 7px system-ui';g.textAlign='center';g.fillText('UBER',cx,cy+19);
    g.fillStyle='#0a0a0e';g.fillRect(cx-50,cy+24,18,9);g.fillRect(cx+32,cy+24,18,9);
    if(!reduce)carRaf=requestAnimationFrame(fr)}
  carRaf=requestAnimationFrame(fr)}

/* ---------- triunfo final: fuegos artificiales, los cinco regalos y tus números ---------- */
let finT=0,fwRaf=0;
function showFinale(){show('finale');tag('finale');finT=performance.now();storyMusic();
  S.finale.querySelector('.row').innerHTML=GIFT_NAMES.map((n,i)=>'<div class="gift" style="animation-delay:'+(1+i*.2)+'s"><b>✓</b><i>'+n+'</i></div>').join('');
  S.finale.querySelector('.stats').innerHTML='TIMES YOU GAVE UP: <span>'+surr+'</span><br>'+(surr===0?'NO SHAME AT ALL!':surr<3?'A LITTLE SHAME':'PLENTY OF SHAME')+'<br><br>'+(touch?'TAP':'CLICK')+' FOR THE CREDITS';
  const cv=S.finale.querySelector('.fw'),g=cv.getContext('2d');let parts=[],last=performance.now(),nextB=0;cancelAnimationFrame(fwRaf);
  (function fw(n){const dt=Math.min(.05,(n-last)/1000);last=n;g.clearRect(0,0,360,680);
    if(!reduce&&(n-finT)<20000&&n>nextB){nextB=n+B_RAND(350,750);const x=B_RAND(40,320),y=B_RAND(80,320),col=['#ffe14d','#ff4fd8','#7ff6ff','#7be08a','#ff8a3d'][Math.floor(Math.random()*5)];
      for(let k=0;k<36;k++){const a=k/36*6.283,v=B_RAND(60,150);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:1.2,c:col})}tick(200+Math.random()*200,.15,.04)}
    for(const p of parts){p.t-=dt;p.vy+=60*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=Math.max(0,p.t);g.fillStyle=p.c;g.fillRect(p.x,p.y,3,3)}g.globalAlpha=1;parts=parts.filter(p=>p.t>0);
    if(screen==='finale')fwRaf=requestAnimationFrame(fw)})(last)}
const B_RAND=(a,b)=>a+Math.random()*(b-a);
/* ---------- final: www.URRACCA.com en negro; a los 2,5 s aparece «← back», que lleva a la portada ---------- */
let endTo=0,fading=false,musGain=null;
// baja la música de a poco (en el iPhone el volumen del <audio> no se puede cambiar: se pasa por un nodo de ganancia)
function fadeMusic(secs){if(ac&&!musGain){try{const src=ac.createMediaElementSource(mus);musGain=ac.createGain();src.connect(musGain);musGain.connect(ac.destination)}catch(e){}}
  if(musGain){const t=ac.currentTime;musGain.gain.cancelScheduledValues(t);musGain.gain.setValueAtTime(musGain.gain.value,t);musGain.gain.linearRampToValueAtTime(0.0001,t+secs)}
  else{const v0=mus.volume,t0=performance.now();const iv=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/(secs*1000));try{mus.volume=v0*(1-k)}catch(e){}if(k>=1)clearInterval(iv)},50)}}
function restoreMusic(){if(musGain){const t=ac.currentTime;musGain.gain.cancelScheduledValues(t);musGain.gain.setValueAtTime(1,t)}try{mus.volume=.6}catch(e){}}
function showEnding(){if(fading)return;fading=true;const fb=document.getElementById('fadeBlack');fb.classList.add('on');fadeMusic(2.6);
  setTimeout(()=>{fading=false;showEnd2();requestAnimationFrame(()=>fb.classList.remove('on'))},2600)}
function showEnd2(){document.body.classList.add('black');show('ending');tag('ending');music(null);restoreMusic();const b=S.ending.querySelector('.back');b.classList.remove('on');clearTimeout(endTo);
  S.ending.classList.remove('lit');requestAnimationFrame(()=>requestAnimationFrame(()=>S.ending.classList.add('lit')));endTo=setTimeout(()=>b.classList.add('on'),2500)}
function goCover(){step=-1;show('cover');if(coined)spinIt();updContinue();tag('cover');if(unlocked)storyMusic()}
function updContinue(){let s=-1;try{s=+localStorage.getItem('passage_step')}catch(e){}document.getElementById('bContinue').style.display=s>0&&s<SECUENCIA.length?'inline-block':'none'}

/* ---------- toques ---------- */
F.addEventListener('click',e=>{if(e.target.id==='menuBtn'){e.stopPropagation();menuTap();return}if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(_){}}if(!unlocked){unlock();if(!musId)storyMusic()}
  // portada: solo el botón START empieza (un toque sin querer en otro lado no se salta el inicio)
  if(screen==='cover'){if(!coined){insertCoin();return}if(e.target.id==='bLevels'){levels();return}if(e.target.id==='bContinue'){let s=0;try{s=+localStorage.getItem('passage_step')}catch(_){}goStep(s);return}if(e.target.id==='start'&&e.target.classList.contains('on'))goStep(0);return}
  if(screen==='ending'){if(e.target.classList.contains('back')&&e.target.classList.contains('on'))goCover();return}
  if(screen==='finale'){if(performance.now()-finT>1500)next();return}
  if(screen==='cards'){if(tw&&!tw.done){tw.finish();return}if(pi<pages.length-1){pi++;renderCard();return}if(card&&card.kind==='shame'){next();return}next();return}
  if(screen==='levels'){const t=e.target.closest('[data-i]');if(t){goStep(+t.dataset.i);return}if(e.target.id==='lvBack'){goCover();return}
    return}});
addEventListener('keyup',e=>{if(screen==='game'){try{gf.contentWindow.postMessage({type:'key',key:e.key,down:false},'*')}catch(_){}}});
addEventListener('keydown',e=>{if(screen==='game'){if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();try{gf.contentWindow.postMessage({type:'key',key:e.key,down:true,repeat:e.repeat},'*')}catch(_){}return}if(e.key===' '||e.key==='Enter'||e.key==='ArrowRight'){e.preventDefault();if(screen==='cover'){if(!coined)F.click();else document.getElementById('start').click();return}F.click()}});
function levels(){show('levels');tag('level select');const lst=S.levels.querySelector('.lst');lst.innerHTML='';SECUENCIA.forEach((s,i)=>{if(s.card&&TARJETAS[s.card].kind!=='level'&&s.card!=='intro'&&s.card!=='final'&&s.card!=='creditos')return;if(s.video||s.game||s.finale||s.ending)return;
  const c=TARJETAS[s.card];const d=document.createElement('div');d.dataset.i=i;d.textContent=(c.kicker||'')+' · '+c.title;lst.appendChild(d)})}
updContinue();tag('cover');music(HISTORIA_SONG);
window.__APP={goStep,get step(){return step},get screen(){return screen},next,finish(){tw&&tw.finish()},get musId(){return musId},get musPaused(){return mus.paused},get musSrc(){return mus.src}};
})();
