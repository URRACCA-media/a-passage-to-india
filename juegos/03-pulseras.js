/* ====== 03 · BANGLES! (Whac-A-Mole selectivo) ======
   Lenú pide un color (arriba). En los nueve nichos de la pared del puesto asoman pilas de brazaletes por un momento.
   Toca solo las del color que pide Lenú. Si tocas otro color, pierdes una vida; dejar escapar uno del color bueno no castiga.
   Cada 8 a 10 segundos Lenú cambia de color (avisa parpadeando). Con el tiempo aparecen colores parecidos.
   Meta: 20 brazaletes del color correcto. 3 vidas. El Bangle Maker quedó en respaldo/03-bangle-maker.js. */
const CFG={need:20,lives:3,up:[1.5,0.75],every:[0.75,0.42],maxUp:[3,4],targetChance:0.45,change:[8,10],warn:1.5,similarFrom:8};
const BASE=[{n:'RED',c:'#d64550'},{n:'YELLOW',c:'#f2c94c'},{n:'GREEN',c:'#3aa66f'},{n:'BLUE',c:'#3b82c4'}];
const EXTRA=[{n:'PINK',c:'#f08ab0'},{n:'PURPLE',c:'#8e5bd0'},{n:'ORANGE',c:'#f08a3a'}];
const TX={wants:B.T('lenu_wants','LENÚ WANTS'),changing:B.T('changing','CHANGING…'),now:B.T('now_color','Now {color}!'),wrong:B.T('wrong_color','That\'s {got}, not {want}!'),
  cheers:B.T('cheers',['Lenú is happy!','Shiny!','More, more!','Beautiful!']),win:B.T('win','Twenty {color}-ish bangles. Lenú\'s wrist is full.'),lose:B.T('lose','Lenú wanted {color}…'),
  hintTouch:B.T('hint_touch','Tap only {color}!'),hintKeys:B.T('hint_keys','Click only {color}! (or 1–9)')};
const NX=[66,180,294],NY=[262,392,522],NW=92,NH=104;
let holes,target,hits,lives,spawnT,changeT,fx,msg,msgT,shake,t,palette;
const f=()=>B.clamp(hits/CFG.need,0,1);
function say(s,c){msg={s,c};msgT=1}
function pickTarget(){const opts=palette.filter(p=>!target||p.n!==target.n);target=B.pick(opts);changeT=B.rnd(CFG.change[0],CFG.change[1])}
function spawn(){const free=holes.filter(h=>!h.b);const up=holes.filter(h=>h.b).length;if(!free.length||up>=Math.round(B.lerp(CFG.maxUp[0],CFG.maxUp[1],f())))return;
  const h=B.pick(free);const want=Math.random()<CFG.targetChance;let col=want?target:B.pick(palette.filter(p=>p.n!==target.n));
  h.b={col,t:0,life:B.lerp(CFG.up[0],CFG.up[1],f())*B.rnd(.9,1.1),hit:false,out:0}}
B.init({
  prize:'Bangles for Lenú!',id:'03',kicker:'LEVEL 3',title:'BANGLES!',short:'3 · BANGLES!',song:'s9',
  goal:{touch:'Lenú wants bangles of ONE color. Tap only that color! Wrong color = you lose a life.',keys:'Lenú wants bangles of ONE color. Click only that color (or press 1 to 9)! Wrong color = you lose a life.'},
  tutorial:[],
  reset(){holes=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)holes.push({x:NX[c],y:NY[r],i:r*3+c,b:null});palette=BASE.slice();target=null;pickTarget();
    hits=0;lives=CFG.lives;spawnT=.6;fx=[];msg=null;msgT=0;shake=0;t=0},
  onDown(x,y){for(const h of holes){if(Math.abs(x-h.x)<NW/2+4&&Math.abs(y-h.y)<NH/2+4){whack(h);return}}},
  onKey(k){const n=+k;if(n>=1&&n<=9){const h=holes[[6,7,8,3,4,5,0,1,2][n-1]];whack(h)}},
  update(dt){t+=dt;if(msgT>0)msgT-=dt;if(shake>0)shake-=dt;
    if(hits>=CFG.similarFrom&&palette.length===BASE.length)palette=BASE.concat(EXTRA);
    changeT-=dt;if(changeT<=0){pickTarget();B.sfx('campana',.35,1.4);say(B.fmt(TX.now,{color:target.n}),'#ffe14d')}
    spawnT-=dt;if(spawnT<=0){spawn();spawnT=B.lerp(CFG.every[0],CFG.every[1],f())*B.rnd(.8,1.2)}
    for(const h of holes){const b=h.b;if(!b)continue;b.t+=dt;if(b.hit||b.t>b.life){b.out+=dt*5;if(b.out>=1)h.b=null}}
    for(const p of fx){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt}fx=fx.filter(p=>p.t>0)},
  draw(){const c=B.ctx;c.save();if(shake>0)c.translate(B.rnd(-5,5),B.rnd(-4,4));
    // pared del puesto
    const g=c.createLinearGradient(0,0,0,B.H);g.addColorStop(0,'#5a1838');g.addColorStop(1,'#2a0a1c');c.fillStyle=g;c.fillRect(0,0,B.W,B.H);
    for(let i=0;i<12;i++){c.fillStyle='rgba(255,220,180,.04)';c.fillRect(0,170+i*40,B.W,2)}
    // lo que pide Lenú
    const warn=changeT<CFG.warn,blink=warn&&Math.floor(t*8)%2;
    B.rr(16,14,B.W-32,138,14,'#1d0a14');c.strokeStyle=blink?'#fff':target.c;c.lineWidth=4;c.beginPath();c.roundRect(16,14,B.W-32,138,14);c.stroke();
    B.ptxt(TX.wants,36,44,10,'#ffd0e0','left');
    if(!blink){drawStack(B.W/2-62,98,target.c,1.1);B.ptxt(target.n,B.W/2+44,104,target.n.length>5?12:15,target.c,'center','#000')}
    else B.ptxt(TX.changing,B.W/2,104,13,'#fff');
    B.rr(36,128,B.W-72,10,5,'rgba(255,255,255,.12)');B.rr(36,128,(B.W-72)*f(),10,5,'#7be08a');
    B.txt(hits+' / '+CFG.need,B.W-40,124,12,'#cfe','800','right');
    for(let i=0;i<CFG.lives;i++){const hx=B.W-40-i*22;if(i<lives)B.head(hx,40,20,{shadow:false});else B.ell(hx,40,7,9,'#333')}
    // nichos
    for(const h of holes){const x=h.x,y=h.y;B.rr(x-NW/2-5,y-NH/2-5,NW+10,NH+10,16,'#7a3a2a');B.rr(x-NW/2,y-NH/2,NW,NH,14,'#140409');
      c.save();c.beginPath();c.roundRect(x-NW/2,y-NH/2,NW,NH,14);c.clip();
      const b=h.b;if(b){const rise=Math.min(1,b.t*7)*(1-b.out),yy=y+17+(1-rise)*(NH+10);drawStack(x,yy,b.col.c,1)}
      c.restore();B.rr(x-NW/2-5,y+NH/2-6,NW+10,12,4,'#a0583e')}
    for(const p of fx){c.globalAlpha=Math.min(1,p.t*2);B.circ(p.x,p.y,4,p.c);c.globalAlpha=1}
    c.restore();
    if(msgT>0&&msg){c.globalAlpha=Math.min(1,msgT*3);B.rr(40,166,B.W-80,36,12,'rgba(0,0,0,.65)');B.txt(msg.s,B.W/2,191,18,msg.c,'900');c.globalAlpha=1}
    B.txt(B.fmt(B.touch?TX.hintTouch:TX.hintKeys,{color:target.n}),B.W/2,B.H-14,15,'#fff','800')}
});
// una pila de cuatro brazaletes vista de frente
function drawStack(x,y,col,s){const c=B.ctx;c.save();c.translate(x,y);c.scale(s,s);
  for(let k=0;k<4;k++){const yy=-k*11;c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=9;c.beginPath();c.ellipse(0,yy+2,30,9,0,0,7);c.stroke();
    c.strokeStyle=col;c.lineWidth=8;c.beginPath();c.ellipse(0,yy,30,9,0,0,7);c.stroke();
    c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.beginPath();c.ellipse(0,yy-2,26,6,0,Math.PI*1.1,Math.PI*1.7);c.stroke();
    for(let d=0;d<5;d++){const a=Math.PI*(.15+d*.17);B.circ(Math.cos(a)*30,yy+Math.sin(a)*9,1.8,'#fff6b0')}}
  c.restore()}
function whack(h){const b=h.b;if(!b||b.hit||b.out>0||b.t<.08)return;b.hit=true;
  if(b.col.n===target.n){hits++;B.sfx('vidrio1',.6,1+hits*.02);for(let i=0;i<10;i++)fx.push({x:h.x,y:h.y,vx:B.rnd(-120,120),vy:B.rnd(-260,-60),t:.6,c:i%2?b.col.c:'#fff6b0'});
    if(hits%5===0)say(TX.cheers[hits/5%TX.cheers.length],'#7be08a');
    if(hits>=CFG.need){B.win(B.fmt(TX.win,{color:target.n.toLowerCase()}));return}}
  else{lives--;shake=.3;B.sfx('mal',.6);B.vibrate(70);say(B.fmt(TX.wrong,{got:b.col.n,want:target.n}),'#ff8a7a');if(lives<=0){B.lose(B.fmt(TX.lose,{color:target.n}));return}}}
window.__G={CFG,get holes(){return holes},get target(){return target},get hits(){return hits},get lives(){return lives},whack};
