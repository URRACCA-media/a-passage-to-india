/* ====== 02 · DHOL-Y MOLY! · dos tambores, puro ritmo ======
   Suena el dhol-tasha de Pune (s10), que acelera solo de ~108 a ~129 pulsos por minuto.
   Solo dos tambores: BOOM (izquierda, grave) y TAK (derecha, agudo).
   Cada ronda es un ritmo de un compás. Los músicos lo tocan; en el compás siguiente lo repites.
   No hay que memorizar: la partitura de abajo muestra siempre qué tambor y cuándo. Lo difícil es caer a tiempo.
   Una ronda vale si fallas como mucho un golpe (en las de 4 o más golpes). 8 ritmos, cada uno más rico. 5 vidas. */
const CFG={lives:5,perfect:0.08,window:0.22,songVol:0.55,introBars:2};
// ritmos: [corchea 0..7, tambor 0 = BOOM, 1 = TAK]
const RITMOS=[[[0,0]],[[0,0],[4,1]],[[0,0],[2,1],[4,0]],[[0,0],[2,1],[4,0],[6,1]],[[0,0],[1,0],[4,1]],
  [[0,0],[2,1],[3,1],[4,0],[6,1]],[[0,0],[1,0],[2,1],[4,0],[5,0],[6,1]],[[0,0],[2,1],[3,0],[4,1],[6,0],[7,1]]];
const PADS=[{x:96,y:380,r:82,c:'#d64550',name:'BOOM',s:'dhol_boom'},{x:264,y:380,r:82,c:'#3b82c4',name:'TAK',s:'dhol_tak'}];
const TX={cheers:B.T('cheers',['Nice!','The band loves you!','Dhol-y moly!','Yes!']),perfect:B.T('perfect_round','PERFECT!'),again:B.T('again','Again!'),
  win:B.T('win','The band lets you through.'),winPerfect:B.T('win_perfect','Perfect rhythm. The band adopts you.'),lose:B.T('lose','The drums won this time.'),songEnded:B.T('lose_song_ended','The song ended before you made it.')};
let beats=null,song=null,bufs={},loading=false,src=null,t0=0,started=false;
let round,lives,flash,marks,msg,msgT,phr,judged,perfects;
function ctx(){return B.audio()}
function load(){if(loading)return;loading=true;const a=ctx();if(!a){loading=false;return}
  const get=u=>fetch(u).then(r=>r.arrayBuffer()).then(ab=>new Promise((res,rej)=>a.decodeAudioData(ab,res,rej)));
  fetch(B.MEDIA+'musica/s10_pulsos.json').then(r=>r.json()).then(j=>{beats=j.beats});
  get(B.MEDIA+'musica/s10.mp3').then(b=>song=b);
  PADS.forEach(p=>get(B.MEDIA+'sfx/'+p.s+'.mp3').then(b=>bufs[p.s]=b))}
function play(buf,when,vol){const a=ctx();if(!a||!buf||B.muted)return;try{const s=a.createBufferSource(),g=a.createGain();s.buffer=buf;g.gain.value=vol;s.connect(g);g.connect(B.outNode());s.start(when||0)}catch(e){}}
function stopSong(){if(src){try{src.stop()}catch(e){}src=null}started=false}
const now=()=>ctx().currentTime-t0;
const lat=()=>{const a=ctx();return Math.min(.25,(a.outputLatency||0)+(a.baseLatency||0))};
function slotT(bar,j){const b=bar*4+Math.floor(j/2),t=beats[b],nx=beats[b+1]||t+.5;return t+(j%2)*(nx-t)/2}
function schedule(call){phr={call,resp:call+1,end:call+2,notes:RITMOS[round].map(([j,pad],i)=>({j,pad,i,ct:slotT(call,j),t:slotT(call+1,j),hit:null}))};judged=false;
  for(const n of phr.notes){play(bufs[PADS[n.pad].s],t0+n.ct,1);setTimeout(()=>{flash[n.pad]=.22},Math.max(0,(n.ct-now())*1000))}}
function barAt(t){let k=0;while(k*4+4<beats.length&&beats[k*4+4]<=t)k++;return k}
function say(s,c){msg={s,c};msgT=1.3}
B.init({
  prize:'A dhol for Matteo!',id:'02',kicker:'LEVEL 2',title:'DHOL-Y MOLY!',short:'2 · DHOL-Y MOLY!',song:null,
  goal:{touch:'Two drums, pure rhythm. The band plays a beat, then you play it back. Follow the score at the bottom!',keys:'Two drums, pure rhythm. The band plays a beat, then you play it back with ← and →. Follow the score!'},
  tutorial:[],
  reset(){stopSong();round=0;lives=CFG.lives;flash=[0,0];marks=[];msg=null;msgT=0;phr=null;judged=false;perfects=0;load()},
  onStart(){load()},
  onDown(x,y){press(x<B.W/2?0:1)},                          // media pantalla para cada tambor: no hace falta apuntar
  onKey(k){if(k==='arrowleft'||k==='a'||k==='1')press(0);if(k==='arrowright'||k==='d'||k==='2')press(1)},
  update(dt){for(let i=0;i<2;i++)if(flash[i]>0)flash[i]-=dt;if(msgT>0)msgT-=dt;for(const m of marks)m.t-=dt;marks=marks.filter(m=>m.t>0);
    if(!started){if(beats&&song&&bufs.dhol_boom&&bufs.dhol_tak){const a=ctx();src=a.createBufferSource();src.buffer=song;const g=a.createGain();g.gain.value=B.muted?0:CFG.songVol;src.connect(g);g.connect(B.outNode());
        t0=a.currentTime+.1;src.start(t0);started=true;schedule(CFG.introBars)}return}
    const t=now();if((phr.end+4)*4>=beats.length){stopSong();B.lose(TX.songEnded);return}
    for(const n of phr.notes)if(!n.hit&&t-lat()>n.t+CFG.window){n.hit='miss';marks.push({s:'MISS',c:'#ff6b6b',t:.8,j:n.j})}
    if(!judged&&t>=beats[phr.end*4]-.05){judged=true;const n=phr.notes.length,good=phr.notes.filter(z=>z.hit==='perfect'||z.hit==='good').length;
      const ok=good>=(n>=4?n-1:n);
      if(ok){round++;if(round>=RITMOS.length){stopSong();B.win(perfects>=20?TX.winPerfect:TX.win);return}
        say(good===n&&phr.notes.every(z=>z.hit==='perfect')?TX.perfect:TX.cheers[round%TX.cheers.length],'#2f9e5a');B.sfx('bien',.4)}
      else{lives--;B.vibrate(50);if(lives<=0){stopSong();B.lose(TX.lose);return}say(TX.again,'#a3242a')}
      schedule(phr.end)}},
  draw(){if(started&&B.state!=='play'&&!B.paused)stopSong();
    const c=B.ctx;const g=c.createLinearGradient(0,0,0,B.H);g.addColorStop(0,'#f4d9a0');g.addColorStop(.35,'#e9b872');g.addColorStop(1,'#5a3a22');c.fillStyle=g;c.fillRect(0,0,B.W,B.H);
    c.fillStyle='#e5e0d4';c.fillRect(0,0,B.W,26);for(let x=0;x<B.W;x+=30)B.ell(x+15,26,15,8,'#e5e0d4');
    const t=started?now():0,bar=started?barAt(t):-1,inCall=phr&&bar===phr.call,inResp=phr&&bar===phr.resp;
    let beatK=0;if(started&&beats){let i=0;while(i<beats.length-1&&beats[i+1]<=t)i++;beatK=Math.max(0,1-(t-beats[i])/.18)}
    if(B.state==='play'){B.ptxt('BEAT '+Math.min(round+1,RITMOS.length)+'/'+RITMOS.length,B.W/2,56,11,'#3a2415');
      B.txt(!started?'Tuning the drums…':inCall?'Listen…':inResp?'YOUR TURN!':'Get ready…',B.W/2,86,20,inResp?'#a3242a':'#4a2e18','900')}
    for(let k=0;k<2;k++){const X=B.W/2+(k?70:-70),Y=158-beatK*5;
      B.rr(X-24,Y-4,48,62,14,'#f2c94c');B.rr(X-24,Y+14,48,6,2,'#c0392b');B.rr(X-24,Y+30,48,4,2,'#c0392b');B.circ(X,Y-22,16,'#8d5a3b');B.ell(X,Y-36,18,9,'#e8872e');B.circ(X+10,Y-38,5,'#e8872e');
      B.circ(X-5,Y-22,1.8,'#111');B.circ(X+5,Y-22,1.8,'#111');c.strokeStyle='#3a1f14';c.lineWidth=1.5;c.beginPath();c.arc(X,Y-17,4,.15*Math.PI,.85*Math.PI);c.stroke();
      c.save();c.translate(X,Y+48);c.rotate((k?-.15:.15)+(inCall?Math.sin(B.time*20)*.08:0));B.rr(-28,-12,56,24,10,'#3b2a22');B.ell(-28,0,6,12,'#f1eadb');B.ell(28,0,6,12,'#f1eadb');c.restore()}
    B.head(B.W/2,222+(inResp?-beatK*4:0),44);
    PADS.forEach((p,i)=>{const on=flash[i]>0,sq=on?.93:1-beatK*.025;c.save();c.translate(p.x,p.y);c.scale(sq,sq);
      B.ell(0,10,p.r,p.r*.92,'rgba(0,0,0,.28)');B.circ(0,0,p.r,p.c);B.circ(0,0,p.r-13,on?'#fff8e2':'#efe3c6');if(on){c.globalAlpha=.5;B.circ(0,0,p.r+10,p.c);c.globalAlpha=1}
      B.ptxt(p.name,0,6,12,'rgba(60,40,20,.6)');c.restore()});
    // partitura: dos filas (BOOM arriba, TAK abajo) y dos compases (BAND | YOU), con cursor
    if(started&&phr&&B.state==='play'){const y0=520,x0=18,w=B.W-36,half=w/2,cw=half/8,ry=[y0-11,y0+13];
      B.rr(x0-6,y0-40,w+12,74,10,'rgba(0,0,0,.42)');B.ptxt('BAND',x0+half/2,y0-27,7,inCall?'#ffe14d':'#c9b89a');B.ptxt('YOU',x0+half+half/2,y0-27,7,inResp?'#ffe14d':'#c9b89a');
      c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x0+half-1,y0-20,2,46);
      for(let k=0;k<16;k++){c.fillStyle=k%2===0?'rgba(255,255,255,.22)':'rgba(255,255,255,.08)';c.fillRect(x0+k*cw+cw/2-.5,y0-20,1,46)}
      const cur=phr.notes.find(z=>!z.hit);
      for(const side of [0,1])for(const n of phr.notes){const x=x0+(side*8+n.j)*cw+cw/2,y=ry[n.pad],col=PADS[n.pad].c;
        if(side===0){if(t>=n.ct-.02)B.rr(x-7,y-7,14,14,4,col);else{c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.roundRect(x-6,y-6,12,12,4);c.stroke()}}
        else{if(n.hit==='perfect'||n.hit==='good')B.rr(x-7,y-7,14,14,4,col);else if(n.hit)B.txt('✕',x,y+5,13,'#ff6b6b','900');
          else{c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.roundRect(x-6,y-6,12,12,4);c.stroke();
            if(n===cur){const d=n.t-t;if(d<.8&&d>-.25){const k2=B.clamp(d/.8,0,1);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(x,y,9+k2*16,0,7);c.stroke()}}}}}
      const kb=inCall?0:inResp?1:-1;if(kb>=0){const s0=slotT(phr.call+kb,0),s1=beats[(phr.call+kb+1)*4],f=B.clamp((t-s0)/(s1-s0),0,1);c.fillStyle='#fff';c.fillRect(x0+kb*half+f*half-1.5,y0-20,3,46)}
      if(inResp&&cur&&cur.t-t<.45&&cur.t-t>-.1){const p=PADS[cur.pad];B.rings(p.x,p.y,B.time,'#ffffff')}
      for(const m of marks){const x=x0+(8+m.j)*cw+cw/2;c.globalAlpha=Math.min(1,m.t*2);B.ptxt(m.s,Math.min(B.W-40,Math.max(40,x)),y0-50-(.8-m.t)*20,7,m.c,'center','#000');c.globalAlpha=1}}
    if(B.state==='play'){let hs='';for(let i=0;i<CFG.lives;i++)hs+=i<lives?'♥':'·';B.txt(hs,B.W/2,590,16,'#ffd0c8','900')}
    if(msgT>0&&msg&&msg.s)B.txt(msg.s,B.W/2,620,16,msg.c==='#2f9e5a'?'#bff5c9':'#ffd0c8','900')}
});
function press(i){flash[i]=.16;play(bufs[PADS[i].s],0,1);if(!started||!phr)return;
  const t=now()-lat();let best=null,bd=9;for(const n of phr.notes){if(n.hit)continue;const d=Math.abs(t-n.t);if(d<bd){bd=d;best=n}}
  if(!best||bd>CFG.window)return;                            // fuera de tiempo: solo suena
  if(best.pad===i){best.hit=bd<=CFG.perfect?'perfect':'good';if(best.hit==='perfect')perfects++;marks.push({s:best.hit==='perfect'?'PERFECT':'GOOD',c:best.hit==='perfect'?'#ffe14d':'#7be08a',t:.8,j:best.j})}
  else{best.hit='wrong';marks.push({s:'WRONG',c:'#ff6b6b',t:.8,j:best.j});B.vibrate(40)}}
window.__G={CFG,press,get phr(){return phr},get started(){return started},get seq(){return RITMOS.slice(0,round+1)},get lives(){return lives},now:()=>started?now():0,lat};
