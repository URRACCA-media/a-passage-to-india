/* ====== BASE COMÚN · VERSIÓN 3 (A Passage to India) ======
   Lienzo lógico 360 × 680: barra superior de 40 px + área de juego de 360 × 640.
   Cada juego dibuja en 0..360 × 0..640. Interfaz en inglés.
   Recursos: se cargan desde la carpeta media/ (ruta relativa B.MEDIA). Nada pesado va dentro del juego.
   Dentro de la secuencia (iframe): al ganar o rendirse avisa a la página contenedora, que sigue con la historia.
   Suelto (sin contenedor): muestra sus propias pantallas de ganar y rendirse. */
(function(){
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const BAR=40,GW=360,GH=640,TW=360,TH=GH+BAR;
const B=window.B={W:GW,H:GH,ctx,cv,state:'title',time:0,keys:{},ptr:{x:0,y:0,down:false},g:null,freezeT:0,paused:false,muted:false,songIdx:0,stateT:0,
  MEDIA:(window.MEDIA_BASE||'../media/'),touch:(matchMedia&&matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// textos editables: frases.js (window.FRASES[juego][clave]) gana sobre el texto escrito en el código. B.DEF guarda los originales.
B.FR=window.FRASES||{};B.DEF={};
B.T=(key,def,grp)=>{const g=grp||window.GAME_ID||'x';(B.DEF[g]=B.DEF[g]||{})[key]=def;const o=B.FR[g];return o&&o[key]!=null?o[key]:def};
B.fmt=(s,o)=>String(s).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);
const UI={levelClear:B.T('level_clear','LEVEL CLEAR!','general'),youDidIt:B.T('you_did_it','YOU DID IT!','general'),tryAgain:B.T('try_again_title','TRY AGAIN','general'),
  gaveUp:B.T('you_gave_up','YOU GAVE UP','general'),btnRetry:B.T('button_try_again','Try again','general'),btnGive:B.T('button_give_up','I give up','general'),
  btnPlay:B.T('button_play_again','Play again','general'),startTouch:B.T('tap_to_start','TAP TO START','general'),startKeys:B.T('click_to_start','CLICK TO START','general'),
  practice:B.T('practice','PRACTICE','general'),paused:B.T('paused','PAUSED','general')};
B.clamp=clamp;B.rnd=(a,b)=>a+Math.random()*(b-a);B.pick=a=>a[Math.floor(Math.random()*a.length)];
B.rint=(a,b)=>Math.floor(B.rnd(a,b+1));B.lerp=(a,b,f)=>a+(b-a)*clamp(f,0,1);
B.say=o=>typeof o==='string'?o:(B.touch?o.touch:o.keys)||o.touch||'';   // texto según teléfono o computadora
B.SONGS=[['s1','Market Chase · ayitsmatt'],['s2','Fusion rap beat · desifreemusic'],['s3','Indian music 611803 · lnplusmusic'],['s4','Indian music 623548 · lnplusmusic'],
  ['s5','Indian boombap · onesevenbeatxs'],['s6','Aag gully ki · rahulsapkal'],['s7','Apna time aail ba · rahulsapkal'],['s8','Indian hindi · sub_clair'],['s9','Khwaab ka musafir · musiclaundry']];

/* ---------- pantalla ---------- */
function fit(){const s=Math.min(innerWidth/TW,innerHeight/TH);cv.style.width=TW*s+'px';cv.style.height=TH*s+'px';
  const q=clamp(s*(window.devicePixelRatio||1),1,3);cv.width=Math.round(TW*q);cv.height=Math.round(TH*q);B.q=q}
addEventListener('resize',fit);fit();

/* ---------- dibujo ---------- */
B.rr=(x,y,w,h,r,fill)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}};
B.circ=(x,y,r,fill)=>{ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}};
B.ell=(x,y,rx,ry,fill)=>{ctx.beginPath();ctx.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}};
B.font=(size,weight)=>(weight||'700')+' '+size+'px system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif';
B.px=size=>size+'px PS2P,monospace';
B.txt=(s,x,y,size,color,weight,align)=>{ctx.fillStyle=color||'#fff';ctx.font=B.font(size,weight);ctx.textAlign=align||'center';ctx.textBaseline='alphabetic';ctx.fillText(s,x,y)};
B.ptxt=(s,x,y,size,color,align,shadow)=>{ctx.font=B.px(size);ctx.textAlign=align||'center';ctx.textBaseline='alphabetic';if(shadow){ctx.fillStyle=shadow;ctx.fillText(s,x+2,y+2)}ctx.fillStyle=color||'#fff';ctx.fillText(s,x,y)};
B.wrap=(s,x,y,maxW,lh,size,color,weight,align)=>{ctx.font=B.font(size,weight||'600');
  const words=String(s).split(' ');let line='',yy=y;for(const w of words){const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){B.txt(line,x,yy,size,color,weight||'600',align);line=w;yy+=lh}else line=t}if(line)B.txt(line,x,yy,size,color,weight||'600',align);return yy};
B.bubble=(s,x,y,opts={})=>{const size=opts.size||12;ctx.font=B.font(size,'800');const w=Math.min(opts.maxW||220,ctx.measureText(s).width)+18,h=size+12;
  const bx=clamp(x-w/2,4,GW-w-4),by=y-h-8,tx=clamp(x,bx+10,bx+w-10);ctx.globalAlpha=opts.alpha==null?1:opts.alpha;
  B.rr(bx,by,w,h,9,opts.bg||'rgba(255,255,255,.96)');ctx.beginPath();ctx.moveTo(tx-5,by+h);ctx.lineTo(tx+5,by+h);ctx.lineTo(tx,by+h+7);ctx.fill();
  B.txt(s,bx+w/2,by+h-7,size,opts.color||'#222','800');ctx.globalAlpha=1};
// tipografía arcade (para títulos dentro del juego)
try{const ff=new FontFace('PS2P','url('+B.MEDIA+'fuente/PressStart2P-Regular.ttf)');ff.load().then(f=>document.fonts.add(f)).catch(()=>{})}catch(e){}

/* ---------- imágenes ---------- */
B.img={};for(const k of ['cabeza_abierta','cabeza_cerrada','mueca','triunfo','vendedor']){const im=new Image();im.src=B.MEDIA+'caras/'+k+'.webp';B.img[k]=im}
const okImg=im=>im&&im.complete&&im.naturalWidth>0;
B.sticker=(name,x,y,h,opts={})=>{const im=B.img[name];if(!okImg(im)){B.ell(x,y,h*.38,h*.5,'#f0c8a0');return}
  const w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.translate(x,y);if(opts.rot)ctx.rotate(opts.rot);if(opts.flip)ctx.scale(-1,1);
  if(opts.shadow!==false){ctx.globalAlpha=.25;B.ell(2,h*.08,w*.48,h*.5,'#000');ctx.globalAlpha=1}ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore()};
let blinkT=2.5,blinking=0;
B.head=(x,y,h,opts={})=>B.sticker(opts.face||(blinking>0?'cabeza_cerrada':'cabeza_abierta'),x,y,h,opts);
B.body=(x,y,s,opts={})=>{const col=opts.shirt||'#23252e',pants=opts.pants||'#cfc7b3',step=opts.step||0;
  B.rr(x-7*s,y+18*s,6*s,(16+step*3)*s,3*s,pants);B.rr(x+1*s,y+18*s,6*s,(16-step*3)*s,3*s,pants);
  B.rr(x-11*s,y-2*s,22*s,24*s,7*s,col);B.rr(x-14*s,y+2*s,5*s,16*s,3*s,col);B.rr(x+9*s,y+2*s,5*s,16*s,3*s,col)};

const inFrame=window.parent&&window.parent!==window;
/* ---------- sonido ---------- */
let ac=null,master=null,musicGain=null,sfxGain=null,musicSrc=null,musicBuf={},duckT=0,duckLv=1,curSong=-1;
function unlockAudio(){const a=audio();if(!a||a._unlocked)return;try{const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0);a._unlocked=true}catch(e){}}
['touchend','pointerup','click','keydown'].forEach(ev=>addEventListener(ev,unlockAudio,{passive:true}));
function audio(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);
    musicGain=ac.createGain();musicGain.gain.value=.55;musicGain.connect(master);sfxGain=ac.createGain();sfxGain.gain.value=.9;sfxGain.connect(master)}catch(e){}}
  if(ac&&ac.state==='suspended')ac.resume();return ac}
B.audio=audio;B.outNode=()=>{audio();return sfxGain};
const bufCache={},bufLoading={};
function loadBuf(url){if(bufCache[url])return Promise.resolve(bufCache[url]);if(bufLoading[url])return bufLoading[url];const a=audio();if(!a)return Promise.reject();
  bufLoading[url]=fetch(url).then(r=>r.arrayBuffer()).then(ab=>new Promise((res,rej)=>a.decodeAudioData(ab,res,rej))).then(b=>{bufCache[url]=b;return b});return bufLoading[url]}
B.sfx=(name,vol,rate)=>{if(B.muted)return;const a=audio();if(!a)return;loadBuf(B.MEDIA+'sfx/'+name+'.mp3').then(buf=>{try{const s=a.createBufferSource(),g=a.createGain();s.buffer=buf;s.playbackRate.value=rate||1;g.gain.value=vol==null?1:vol;s.connect(g);g.connect(sfxGain);s.start()}catch(e){}}).catch(()=>{})};
B.beep=(f,d,type,vol,slide,when)=>{if(B.muted)return;const a=audio();if(!a)return;try{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+(when||0);o.type=type||'sine';o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+d);g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(sfxGain);o.start(t);o.stop(t+d+.02)}catch(e){}};
B.noise=(d,vol,f,q,when)=>{if(B.muted)return;const a=audio();if(!a)return;try{const t=a.currentTime+(when||0),n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;
  const s=a.createBufferSource(),g=a.createGain(),fl=a.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f||1200;fl.Q.value=q||1;s.buffer=b;g.gain.setValueAtTime(vol||.15,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(sfxGain);s.start(t)}catch(e){}};
B.vibrate=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
B.musicTime=()=>musicSrc&&ac?ac.currentTime-musicSrc._t0:0;
const toParent=m=>{try{window.parent.postMessage(m,'*')}catch(e){}};
B.playSong=function(i){if(i<0)return;i=((i%B.SONGS.length)+B.SONGS.length)%B.SONGS.length;B.songIdx=i;
  if(inFrame){curSong=i;musicSrc={stop(){}, _t0:0, remote:true};toParent({type:'music',id:B.SONGS[i][0]});return}
  const a=audio();if(!a)return;stopSong();curSong=i;
  loadBuf(B.MEDIA+'musica/'+B.SONGS[i][0]+'.mp3').then(buf=>{if(curSong!==i)return;try{const s=a.createBufferSource();s.buffer=buf;s.loop=true;s.connect(musicGain);s._t0=a.currentTime+.05;s.start(s._t0);musicSrc=s}catch(e){}}).catch(()=>{})};
function stopSong(){if(musicSrc){if(musicSrc.remote)toParent({type:'music',id:null});else try{musicSrc.stop()}catch(e){}musicSrc=null}}
B.stopSong=stopSong;B.duck=(level,secs)=>{duckLv=level;duckT=secs;if(inFrame)toParent({type:'duck',level,secs})};
function updMusic(dt){if(!musicGain)return;if(duckT>0){duckT-=dt;if(duckT<=0)duckLv=1}musicGain.gain.value+=((B.muted?0:.55*duckLv)-musicGain.gain.value)*Math.min(1,dt*6)}
function hasSong(){return B.g&&B.g.song}

/* ---------- comunicación con la secuencia ---------- */
B.inFrame=inFrame;
addEventListener('message',e=>{const d=e.data||{};if(d.type==='surrenderPhrase'){B.surrenderN=d.n;B.surrenderText=d.text}if(d.type==='mute'){B.muted=!!d.on}});
B.report=function(result){try{if(inFrame)window.parent.postMessage({type:'gameEnd',result,game:B.g&&B.g.id},'*')}catch(e){}if(window.__onEnd)window.__onEnd(result)};

/* ---------- rendirse ---------- */
const SHAME=['Shame on you','Shame on you','Shame on you','Shame on you','Shame on you','Shame on you','Shame on you','Put@ quien lea esto'];
let localSurr=0;try{localSurr=+localStorage.getItem('passage_rendiciones')||0}catch(e){}
function surrender(){localSurr++;try{localStorage.setItem('passage_rendiciones',localSurr)}catch(e){}
  B.surrenderN=localSurr;B.surrenderText=window.GAME_ID==='08'?'Put@ quien lea esto':'Shame on you';stopSong();B.sfx('mal',.6);
  if(inFrame){B.state='done';B.report('surrender');return}
  B.state='surrender';B.stateT=0}
B.surrender=surrender;

/* ---------- entrada ---------- */
const SW=22;let down=null;
function pos(e){const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*TW,y:(e.clientY-r.top)/r.height*TH-BAR}}
const BTN={menu:{x:6,w:78},skip:{x:GW-196,w:70},help:{x:GW-118,w:34},music:{x:GW-80,w:34},mute:{x:GW-42,w:34}};let skipArm=0,menuArm=0;
function barTap(x){
  if(inFrame&&x<BTN.menu.x+BTN.menu.w){if(menuArm>0){menuArm=0;stopSong();toParent({type:'menu'})}else menuArm=2.5;return true}
  if(x>=BTN.skip.x&&x<BTN.skip.x+BTN.skip.w){if(B.state==='done')return true;if(skipArm>0){skipArm=0;surrender()}else skipArm=2.5;return true}
  if(x>=BTN.mute.x){B.muted=!B.muted;if(inFrame)toParent({type:'mute',on:B.muted});if(!B.muted&&!musicSrc&&hasSong()&&B.state==='play')B.playSong(B.songIdx);return true}
  if(x>=BTN.music.x&&x<BTN.music.x+BTN.music.w){if(hasSong()){B.playSong(B.songIdx+1);toast('♪ '+B.SONGS[B.songIdx][1])}else toast('No music in this level');return true}
  if(x>=BTN.help.x&&x<BTN.help.x+BTN.help.w){if(B.state==='play'&&B.g.tutorial&&B.g.tutorial.length){B.paused=true;startTutorial(true)}return true}
  return false}
let toastT=0,toastS='';function toast(s){toastS=s;toastT=2.2}B.toast=toast;
const downs=new Map();let lastEndTap=0;
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{window.focus()}catch(_){}audio();const p=pos(e);if(p.y<0){barTap(p.x);return}
  if(B.state==='clear'){if(B.stateT>.5)finishClear();return}
  if(endScreen()){if(B.stateT>.4){lastEndTap=performance.now();endTap(p.x,p.y)}return}
  B.ptr={x:p.x,y:p.y,down:true};downs.set(e.pointerId,{x:p.x,y:p.y,lx:p.x,ly:p.y,t:performance.now(),sw:false,maxDx:0});try{cv.setPointerCapture(e.pointerId)}catch(_){}route('onDown',p.x,p.y)});
cv.addEventListener('pointermove',e=>{const p=pos(e);B.ptr.x=p.x;B.ptr.y=p.y;const down=downs.get(e.pointerId);if(!down)return;down.lx=p.x;down.ly=p.y;const dx=p.x-down.x,dy=p.y-down.y;down.maxDx=Math.max(down.maxDx,Math.abs(dx));
  if(!down.sw&&Math.max(Math.abs(dx),Math.abs(dy))>SW){down.sw=true;const d=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');route('onSwipe',d,down.x,down.y)}route('onMove',p.x,p.y,dx,dy)});
function up(e){const down=downs.get(e.pointerId);if(!down)return;downs.delete(e.pointerId);
  // en pointercancel las coordenadas pueden venir vacías: usamos la última posición conocida
  const p=e.type==='pointercancel'?{x:down.lx,y:down.ly}:pos(e);B.ptr.down=downs.size>0;const dt=performance.now()-down.t;
  if(!down.sw&&dt<600&&Math.hypot(p.x-down.x,p.y-down.y)<SW)route('onTap',p.x,p.y);if(down.maxDx>55)route('onDragDone',down.maxDx);route('onUp',p.x,p.y);
  if(B.paused&&B.state==='play'&&!tut)B.paused=false}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
// respaldo: si el iPhone se come el pointerdown, el clic también sirve en las pantallas finales
cv.addEventListener('click',e=>{if(!endScreen()||performance.now()-lastEndTap<700||B.stateT<=.4)return;const p=pos(e);if(p.y<0)return;lastEndTap=performance.now();endTap(p.x,p.y)});
function endScreen(){return B.state==='win'||B.state==='lose'||B.state==='surrender'}addEventListener('contextmenu',e=>e.preventDefault());
const KS={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'up',w:'up',arrowdown:'down',s:'down'};
function keyDown(key,repeat){const k=key.toLowerCase();B.keys[k]=true;audio();
  if(repeat&&!(B.g&&B.g.keyRepeat))return;if(KS[k])route('onSwipe',KS[k]);if(k===' '||k==='enter')route('onTap',GW/2,GH/2,true);route('onKey',k)}
addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();keyDown(e.key,e.repeat)});
addEventListener('keyup',e=>{B.keys[e.key.toLowerCase()]=false});
// en la historia, la página principal nos reenvía las teclas si el foco quedó afuera del juego
addEventListener('message',e=>{const d=e.data||{};if(d.type==='key'){if(d.down)keyDown(d.key,d.repeat);else B.keys[String(d.key).toLowerCase()]=false}});
try{window.focus()}catch(e){}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&B.state==='play')B.paused=true;if(ac){if(document.hidden)ac.suspend();else ac.resume()}});

/* ---------- ensayo de controles (sin mano: anillos y flechas) ---------- */
// g.tutorial: [{g:'tap'|'left'|'right'|'up'|'down'|'drag'|'tapAt', text:'…' o {touch:'…',keys:'…'}, x,y,r}]
let tut=null;
function startTutorial(fromHelp){const steps=(B.g.tutorial||[]).slice();if(!steps.length){beginPlay();return}tut={steps,i:0,t:0,done:0,fromHelp};B.state='tutorial';B.stateT=0}
function tutInput(kind,a,b){const st=tut.steps[tut.i];if(!st||tut.done>0)return;let ok=false;
  if(st.g==='tap'&&kind==='onTap')ok=true;
  if(st.g==='tapAt'&&kind==='onTap'&&(Math.hypot(a-st.x,b-st.y)<(st.r||40)||(arguments[3]===true)))ok=true;
  if(['left','right','up','down'].includes(st.g)&&kind==='onSwipe'&&a===st.g)ok=true;
  if(st.g==='drag'&&(kind==='onDragDone'||(kind==='onKey'&&(a==='arrowleft'||a==='arrowright'))))ok=true;
  if(ok){tut.done=.5;B.sfx('bien',.6)}}
function updTutorial(dt){tut.t+=dt;if(tut.done>0){tut.done-=dt;if(tut.done<=0){tut.i++;tut.t=0;if(tut.i>=tut.steps.length){if(tut.fromHelp){tut=null;B.state='play';B.paused=false}else beginPlay()}}}}
function beginPlay(){tut=null;B.state='play';B.stateT=0;B.paused=false;if(hasSong()&&(!musicSrc||curSong<0))B.playSong(B.songIdx);if(B.g.onStart)B.g.onStart()}
function arrow(x1,y1,x2,y2,col){ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  const a=Math.atan2(y2-y1,x2-x1);ctx.beginPath();ctx.moveTo(x2+Math.cos(a)*14,y2+Math.sin(a)*14);ctx.lineTo(x2+Math.cos(a+2.4)*22,y2+Math.sin(a+2.4)*22);ctx.lineTo(x2+Math.cos(a-2.4)*22,y2+Math.sin(a-2.4)*22);ctx.fill()}
B.rings=(x,y,t,col)=>{for(let k=0;k<3;k++){const f=((t*1.1+k/3)%1);ctx.globalAlpha=(1-f)*.9;ctx.strokeStyle=col||'#ffd84a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,14+f*46,0,7);ctx.stroke()}ctx.globalAlpha=1;B.circ(x,y,10,col||'#ffd84a')};
function drawTutorial(){const st=tut.steps[tut.i];ctx.fillStyle='rgba(8,8,14,.72)';ctx.fillRect(0,0,GW,GH);
  B.ptxt(UI.practice+' '+(tut.i+1)+'/'+tut.steps.length,GW/2,74,10,'#7ff6ff');
  if(!st)return;B.wrap(B.say(st.text),GW/2,124,GW-50,30,23,'#fff','800');
  const cx=st.g==='tapAt'?st.x:GW/2,cy=st.g==='tapAt'?st.y:400,k=(tut.t%1.3)/1.3,L=120,col='#ffd84a';
  if(st.g==='tap'||st.g==='tapAt')B.rings(cx,cy,tut.t,col);
  else if(st.g==='drag'){const o=Math.sin(tut.t*3)*70;arrow(cx-30,cy,cx-110,cy,col);arrow(cx+30,cy,cx+110,cy,col);B.circ(cx+o,cy+60,14,col)}
  else{const d={left:[1,0],right:[-1,0],up:[0,1],down:[0,-1]}[st.g],sx=cx+d[0]*L/2,sy=cy+d[1]*L/2,ex=cx-d[0]*L/2,ey=cy-d[1]*L/2;
    ctx.globalAlpha=.35;arrow(sx,sy,ex,ey,col);ctx.globalAlpha=1;const px=sx+(ex-sx)*k,py=sy+(ey-sy)*k;B.circ(px,py,13,col);ctx.globalAlpha=.4;B.circ(px,py,22,col);ctx.globalAlpha=1}
  if(tut.done>0){B.circ(GW/2,250,40,'#3aa66f');B.txt('✓',GW/2,266,46,'#fff','900')}}

/* ---------- ciclo ---------- */
B.begin=function(){audio();B.g.reset();startTutorial(false)};
// al ganar: transición «LEVEL CLEAR!» de unos 2 s (destello, confeti, tu cara de triunfo y el regalo que sale volando). Un toque la salta.
let confetti=[];
B.win=function(msg){if(B.state!=='play')return;B.msg=msg||'';B.sfx('campana',.7);stopSong();B.state='clear';B.stateT=0;B.vibrate(40);
  confetti=Array.from({length:70},()=>({x:B.rnd(0,GW),y:B.rnd(-GH*.6,-10),vy:B.rnd(140,320),vx:B.rnd(-40,40),r:B.rnd(0,6),vr:B.rnd(-8,8),c:B.pick(['#ffe14d','#ff4fd8','#7ff6ff','#7be08a','#ff8a3d'])}))};
function finishClear(){if(B.state!=='clear')return;if(inFrame){B.state='done';B.report('win');return}B.state='win';B.stateT=0}
function drawClear(dt){const t=B.stateT;for(const p of confetti){p.y+=p.vy*dt;p.x+=p.vx*dt;p.r+=p.vr*dt}
  if(t<.25){ctx.fillStyle='rgba(255,255,255,'+(1-t/.25)*.85+')';ctx.fillRect(0,0,GW,GH)}
  ctx.fillStyle='rgba(8,6,24,'+Math.min(.72,t*1.4)+')';ctx.fillRect(0,0,GW,GH);
  for(const p of confetti){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.fillRect(-4,-2,8,4);ctx.restore()}
  const k=Math.min(1,t/.35),sc=k<1?.4+.6*k+Math.sin(k*Math.PI)*.25:1;ctx.save();ctx.translate(GW/2,230);ctx.scale(sc,sc);B.ptxt(UI.levelClear,0,0,20,'#ffe14d','center','#ff2d6f');ctx.restore();
  const pr=B.g.prize;if(pr&&t>.6){const f=Math.min(1,(t-.6)/1.3),e=f*f,x=GW/2+f*150,y=470-e*470;ctx.globalAlpha=Math.min(1,(1-f)*3); // el regalo sale volando hacia arriba, al costado de tu cara
    B.rr(x-22,y-22,44,36,6,'#d64550');ctx.fillStyle='#ffe14d';ctx.fillRect(x-4,y-22,8,36);ctx.fillRect(x-22,y-8,44,7);ctx.globalAlpha=1;
    B.txt(pr,GW/2,520,18,'#fff','900')}
  if(t>.3)B.sticker('triunfo',GW/2,350,150,{rot:Math.sin(B.time*3)*.06});
  if(t>.8&&Math.floor(B.time*2)%2)B.ptxt(B.touch?'TAP':'CLICK',GW/2,GH-40,9,'#cfc6ff');
  if(t>2.4)finishClear()}
B.lose=function(msg){if(B.state!=='play')return;B.state='lose';B.stateT=0;B.msg=msg||'';B.duck(.35,99);B.sfx('mal',.7);B.report('lose')};
B.freeze=t=>{B.freezeT=Math.max(B.freezeT,t)};
function route(name,...a){const g=B.g;if(!g)return;if(B.state==='clear'){if(name==='onTap'&&a[2]===true&&B.stateT>.5)finishClear();return}
  if(B.state==='tutorial'){tutInput(name,...a);return}
  if(B.state==='title'){if(name==='onTap'||name==='onSwipe')B.begin();return}
  if(endScreen()){if(name==='onTap'&&a[2]===true&&B.stateT>.5)endTap(a[0],a[1],a[2]);return}
  if(B.state!=='play'||B.paused||B.freezeT>0)return;if(g[name])g[name](...a)}
const BT={retry:{x:40,y:470,w:280,h:56},give:{x:40,y:540,w:280,h:46}};
const inR=(x,y,r)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
function restart(){B.duck(1,0);B.g.reset();B.state='play';B.stateT=0;if(hasSong()&&!musicSrc)B.playSong(B.songIdx);if(B.g.onStart)B.g.onStart()}
function endTap(x,y,viaKey){if(B.state==='lose'){if(viaKey||inR(x,y,BT.retry)){restart();return}if(inR(x,y,BT.give)){surrender();return}return}
  if(viaKey||inR(x,y,BT.retry))restart()}
function textosDelJuego(g){if(g.title)g.title=B.T('title',g.title);if(g.prize)g.prize=B.T('prize',g.prize);
  if(g.goal)g.goal=B.T('goal',g.goal);if(g.tutorial&&g.tutorial.length){const tx=B.T('tutorial',g.tutorial.map(s=>s.text));g.tutorial.forEach((s,i)=>{if(tx[i]!=null)s.text=tx[i]})}}
B.init=function(g){textosDelJuego(g);B.g=g;const k=B.SONGS.findIndex(s=>s[0]===g.song);B.songIdx=k>=0?k:-1;if(g.reset)g.reset();let last=performance.now();
  B.step=function(dt){B._dt=dt;B.time+=dt;B.stateT+=dt;if(skipArm>0)skipArm-=dt;if(menuArm>0)menuArm-=dt;if(toastT>0)toastT-=dt;updMusic(dt);blinkT-=dt;if(blinkT<=0){blinking=.13;blinkT=B.rnd(2.2,4.5)}if(blinking>0)blinking-=dt;
    if(B.state==='tutorial')updTutorial(dt);if(B.state==='play'&&!B.paused){if(B.freezeT>0)B.freezeT-=dt;else g.update(dt)}};
  function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(!B.manual)B.step(dt);B.render();requestAnimationFrame(loop)}
  B.render=function(){ctx.setTransform(B.q,0,0,B.q,0,0);ctx.clearRect(0,0,TW,TH);drawBar();ctx.save();ctx.translate(0,BAR);ctx.beginPath();ctx.rect(0,0,GW,GH);ctx.clip();g.draw();
    if(B.state==='title')drawTitle();else if(B.state==='tutorial')drawTutorial();else if(B.state==='clear')drawClear(B._dt||0);else if(B.state==='win'||B.state==='lose'||B.state==='surrender')drawEnd();else if(B.state==='done'){ctx.fillStyle='rgba(8,8,14,.6)';ctx.fillRect(0,0,GW,GH)}
    else if(B.paused&&B.state==='play'){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,GW,GH);B.ptxt(UI.paused,GW/2,300,18,'#fff');B.txt(B.touch?'Tap to continue':'Click to continue',GW/2,340,15,'#9ad','700')}
    if(toastT>0){ctx.globalAlpha=Math.min(1,toastT*2);B.rr(30,GH-70,GW-60,34,12,'rgba(0,0,0,.8)');B.txt(toastS,GW/2,GH-47,13,'#ffd84a','700');ctx.globalAlpha=1}ctx.restore()};
  requestAnimationFrame(loop)};
function speaker(x,y,off){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x-9,y-4);ctx.lineTo(x-4,y-4);ctx.lineTo(x+2,y-9);ctx.lineTo(x+2,y+9);ctx.lineTo(x-4,y+4);ctx.lineTo(x-9,y+4);ctx.fill();
  ctx.strokeStyle=off?'#ff6b6b':'#fff';ctx.lineWidth=2;ctx.beginPath();if(off){ctx.moveTo(x+5,y-5);ctx.lineTo(x+11,y+5);ctx.moveTo(x+11,y-5);ctx.lineTo(x+5,y+5)}else{ctx.arc(x+3,y,5,-.9,.9);ctx.moveTo(x+6,y-8);ctx.arc(x+3,y,9,-.9,.9)}ctx.stroke()}
function drawBar(){ctx.fillStyle='#0d0e14';ctx.fillRect(0,0,GW,BAR);if(inFrame){const r=BTN.menu,on=menuArm>0;B.rr(r.x,6,r.w,28,9,on?'#8a2a2a':'#2a2e3f');B.ptxt(on?'SURE?':'◀ MENU',r.x+r.w/2,25,8,on?'#fff':'#7ff6ff')}
  else B.ptxt('LEVEL '+(+B.g.id||''),12,26,9,'#ffe14d','left');
  {const r=BTN.skip,on=skipArm>0;B.rr(r.x,6,r.w,28,9,on?'#8a2a2a':'#2a2e3f');B.ptxt(on?'SURE?':'SKIP ›',r.x+r.w/2,25,8,on?'#fff':'#ffb0a0')}
  const b=(r,s,on)=>{B.rr(r.x,6,r.w,28,9,on?'#2a2e3f':'#1b1d27');B.txt(s,r.x+r.w/2,26,15,on?'#fff':'#667','800')};
  b(BTN.help,'?',B.state==='play'&&B.g.tutorial&&B.g.tutorial.length);b(BTN.music,'♪',!!hasSong());b(BTN.mute,'',true);speaker(BTN.mute.x+BTN.mute.w/2,20,B.muted)}
function drawTitle(){const g=B.g;ctx.fillStyle='rgba(8,6,24,.88)';ctx.fillRect(0,0,GW,GH);
  B.ptxt(g.kicker||'',GW/2,150,10,'#ff4fd8');ctx.save();B.ptxt(g.title||'',GW/2,200,g.title&&g.title.length>16?12:16,'#ffe14d','center','#5a1bd6');ctx.restore();
  if(g.goal){B.wrap(B.say(g.goal),GW/2,262,GW-60,26,18,'#fff','700')}
  if(g.titleArt)g.titleArt();
  const p=Math.floor(B.time*2)%2;if(p)B.ptxt(B.touch?UI.startTouch:UI.startKeys,GW/2,GH-90,11,'#fff')}
function drawEnd(){ctx.fillStyle='rgba(8,6,24,.88)';ctx.fillRect(0,0,GW,GH);const s=B.state;
  if(s==='win'){B.sticker('triunfo',GW/2,170,170,{rot:Math.sin(B.time*2)*.05});B.ptxt(UI.youDidIt,GW/2,300,16,'#7be08a','center','#0a2a12');B.wrap(B.msg,GW/2,338,GW-60,24,17,'#e9f2ff','600');btn(BT.retry,UI.btnPlay,'#2f3a55')}
  else if(s==='lose'){B.sticker('mueca',GW/2,160,160,{rot:Math.sin(B.time*9)*.04});B.ptxt(UI.tryAgain,GW/2,290,16,'#ff6b6b','center','#3a0a0a');B.wrap(B.msg,GW/2,326,GW-60,24,17,'#e9f2ff','600');
    btn(BT.retry,UI.btnRetry,'#2f6a45');btn(BT.give,UI.btnGive,'#4a2a2a','#ffb0a0',16)}
  else{B.sticker('mueca',GW/2,150,130,{rot:-.12});B.ptxt(UI.gaveUp,GW/2,262,10,'#ff9a8a');B.wrap(B.surrenderText||'Shame on you',GW/2,320,GW-50,34,28,'#ff3b3b','900');btn(BT.retry,UI.btnPlay,'#2f3a55')}}
function btn(r,s,bg,col,size){B.rr(r.x,r.y,r.w,r.h,14,bg);B.txt(s,r.x+r.w/2,r.y+r.h/2+7,size||20,col||'#fff','800')}
})();
