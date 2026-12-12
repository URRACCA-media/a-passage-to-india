/* ====== 07 · EL TUK-TUK (estilo Kaboom) · v2: arrastre relativo, marcas de caída, letreros al perder un regalo
   TEXTOS PROVISIONALES: letreros de tristeza.
   Vas de vuelta al hotel en tuk-tuk con los cinco regalos en el asiento. Cada bache los lanza por los aires.
   Arrastra el dedo de lado a lado (o usa las flechas) y atrápalos con los brazos antes de que caigan fuera del tuk-tuk.
   Un aviso del conductor te da una fracción de segundo antes de cada bache.
   Aguanta todos los baches (BUMPS) perdiendo menos de MAXLOST regalos. */
const CFG={
  bumps:16,
  doubleFrom:7,         // desde este bache, a veces salen volando dos regalos
  doubleChance:0.5, doubleGap:0.45,
  spread:1.35,          // cuánto se alejan los aterrizajes (más alto = más difícil; 1 = siempre alcanzable)
  lives:3,              // con cada regalo que se cae pierdes una vida (el regalo vuelve al asiento)
  intervalStart:2.1, intervalEnd:1.25,
  gravity:1100, vy:-470,
  armW:84,              // ancho de tus brazos
  armSpeed:470,
  warn:0.5,
  readTime:2.6          // segundos para leer el letrero cuando se cae un regalo
};
const SEATY=548,CATCHY=574,GROUND=626;
const GIFTS=[
  {n:'Dhol',who:'Matteo',col:'#3b2a22',sx:48},{n:'Bangles',who:'Lenú',col:'#d64550',sx:116},{n:'Dream catcher',who:'Juan',col:'#3aa66f',sx:184},
  {n:'Dream catcher',who:'María',col:'#f2b441',sx:252},{n:'Blanket',who:'Juliette',col:'#6c7ae0',sx:318}];   // en el orden en que se consiguieron
const TRISTE=B.T('sad_signs',{Matteo:['How sad would Matteo be…','Matteo will never drum again.','Matteo\'s rock career: over before it began.'],
  'Lenú':['How sad would Lenú be…','Lenú\'s wrists will be naked forever.','Lenú will tell the whole school about this.'],
  Juliette:['How sad would Juliette be…','Juliette will freeze. Literally.','Juliette\'s feet will never be warm again.'],
  Juan:['How sad would Juan be…','Juan\'s nightmares are on you now.','Juan will dream of tuk-tuks. Forever.'],
  'María':['How sad would María be…','María will dream of nothing. Ever.','María will remember this. In her dreams.']});
const TX={fell:B.T('gift_fell','A gift fell! You lose a life.'),win:B.T('win','All five gifts made it to the hotel!'),lose:B.T('lose','You got to the hotel with broken hearts.')};
let lives=3,closeT=0;
let sign='',dragS=null;
let items,arms,targetX,lost,bumpsDone,nextBump,warnT,queue,t,shake,roadOff,msg,msgT,caught,driverBob;
const frac=()=>B.clamp(bumpsDone/CFG.bumps,0,1);

function launch(it){
  // Aterriza cerca del aterrizaje del regalo anterior para que sea alcanzable
  const T=2*Math.abs(CFG.vy)/CFG.gravity;
  // el aterrizaje siempre queda al alcance de unos brazos que se mueven a armSpeed
  let tx;
  const dtL=Math.max(.05,t-lastLaunchT);
  const reach=CFG.armSpeed*CFG.spread*dtL+CFG.armW*0.5;
  if(lastLand!==null)tx=B.clamp(lastLand+B.rnd(-reach,reach),30,B.W-30);else tx=B.rnd(60,B.W-60);
  lastLand=tx;lastLaunchT=t;
  it.air=true;it.t=0;it.x0=it.sx;it.vx=(tx-it.sx)/T;it.y=SEATY;it.x=it.sx;it.land=tx;it.vy=CFG.vy;
}
let lastLand=null,lastLaunchT=0;

B.init({
  id:'07',kicker:'LEVEL 7',title:'CATCH ME IF YOU CAN!',short:'7 · CATCH ME IF YOU CAN!',song:'s7',
  goal:{touch:'Every bump sends a gift flying. Drag your arms under it and catch it!',keys:'Every bump sends a gift flying. Move your arms with the arrow keys and catch it!'},
  tutorial:[{g:'drag',text:{touch:'Drag your finger left and right to move your arms',keys:'Hold the left or right arrow to move your arms'}}],
  keyRepeat:true,
  reset(){
    items=GIFTS.map((g,i)=>({...g,i,air:false,gone:false,x:g.sx,y:SEATY,sx:g.sx,rot:0}));
    arms=B.W/2;targetX=arms;lost=0;lives=CFG.lives;bumpsDone=0;nextBump=1.4;warnT=0;queue=[];t=0;shake=0;roadOff=0;msg='';msgT=0;caught=0;driverBob=0;lastLand=null;lastLaunchT=0;
  },
  onDown(x){dragS={x,a:targetX}},
  onMove(x){if(B.ptr.down&&dragS)targetX=dragS.a+(x-dragS.x)*1.3},
  onUp(){dragS=null},
  update(dt){
    t+=dt;if(shake>0)shake-=dt;if(closeT>0)closeT-=dt;if(msgT>0)msgT-=dt;roadOff+=dt*260;driverBob+=dt;
    // teclado
    const k=B.keys;if(k['arrowleft']||k['a'])targetX-=420*dt;if(k['arrowright']||k['d'])targetX+=420*dt;
    targetX=B.clamp(targetX,CFG.armW/2-20,B.W-CFG.armW/2+20);
    const d=targetX-arms;arms+=Math.sign(d)*Math.min(Math.abs(d),CFG.armSpeed*dt);
    // baches
    nextBump-=dt;
    if(nextBump<=0&&bumpsDone<CFG.bumps){
      nextBump=CFG.intervalStart+(CFG.intervalEnd-CFG.intervalStart)*frac();nextBump*=B.rnd(.9,1.12);
      warnT=CFG.warn;
      const free=items.filter(i=>!i.air&&!i.gone);
      if(free.length){const a=B.pick(free);queue.push({it:a,at:t+CFG.warn});
        const rest=free.filter(i=>i!==a);if(bumpsDone>=CFG.doubleFrom&&rest.length&&Math.random()<CFG.doubleChance)queue.push({it:B.pick(rest),at:t+CFG.warn+CFG.doubleGap})}
      bumpsDone++;
    }
    if(warnT>0){warnT-=dt;if(warnT<=0){shake=.35;B.sfx('golpe',.6,.7);B.vibrate(30)}}
    for(let q=queue.length-1;q>=0;q--)if(t>=queue[q].at){launch(queue[q].it);queue.splice(q,1)}
    // regalos en el aire
    for(const it of items){
      if(!it.air)continue;
      it.t+=dt;it.vy+=CFG.gravity*dt;it.y+=it.vy*dt;it.x+=it.vx*dt;it.rot+=dt*3;
      if(it.vy>0&&it.y>=CATCHY&&it.y<=CATCHY+30&&Math.abs(it.x-arms)<CFG.armW/2+8){ // atrapado
        it.air=false;it.y=SEATY;it.x=it.sx;caught++;closeT=.25;B.sfx('toque',.6,1+it.i*.08);
      }else if(it.y>GROUND){ // se cae
        it.air=false;it.y=SEATY;it.x=it.sx;lives--;shake=.4;B.sfx('caida',.8);B.sfx('mal',.5);B.vibrate(80);sign=B.pick(TRISTE[it.who]);B.freeze(CFG.readTime);B.duck(.3,CFG.readTime);if(lives<=0){B.lose(TX.lose);return}
      }
      if(it.x<-30||it.x>B.W+30){it.air=false;it.y=SEATY;it.x=it.sx;lives--;shake=.4;B.sfx('caida',.8);B.sfx('mal',.5);B.vibrate(80);sign=B.pick(TRISTE[it.who]);B.freeze(CFG.readTime);B.duck(.3,CFG.readTime);if(lives<=0){B.lose(TX.lose);return}}
    }
    if(bumpsDone>=CFG.bumps&&queue.length===0&&!items.some(i=>i.air)&&warnT<=0)B.win(TX.win);
  },
  draw(){
    const c=B.ctx;
    c.save();if(shake>0)c.translate(B.rnd(-5,5),B.rnd(-5,5));
    // calle (vista desde atrás, de noche)
    c.fillStyle='#10131c';c.fillRect(0,0,B.W,B.H);
    const hy=190;
    const g=c.createLinearGradient(0,0,0,hy);g.addColorStop(0,'#1c1f3a');g.addColorStop(1,'#3a2f4a');c.fillStyle=g;c.fillRect(0,0,B.W,hy);
    // luces de la ciudad
    for(let i=0;i<16;i++){const x=(i*61)%B.W;B.circ(x,hy-8-((i*37)%40),2+(i%3),['#ffd47a','#ff7a9a','#8ad0ff'][i%3])}
    c.fillStyle='#262a36';c.fillRect(0,hy,B.W,B.H-hy);
    // líneas de la calzada en perspectiva
    c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=3;
    for(let k=0;k<7;k++){const f=((k*50+roadOff)%350)/350,y=hy+f*f*(380-hy+120);const w=4+f*26;c.beginPath();c.moveTo(B.W/2-w/2,y);c.lineTo(B.W/2+w/2,y+6+f*14);c.stroke()}
    for(const s of [-1,1]){c.beginPath();c.moveTo(B.W/2+s*14,hy);c.lineTo(B.W/2+s*230,420);c.stroke()}
    // conductor
    {const x=B.W/2,y=300+Math.sin(driverBob*9)*2;B.rr(x-34,y-10,68,92,14,'#d8d3b8');B.circ(x,y-26,22,'#a9714b');B.ell(x,y-38,22,10,'#222');B.rr(x-50,y+14,22,50,8,'#d8d3b8');B.rr(x+28,y+14,22,50,8,'#d8d3b8')}
    // parabrisas / estructura del tuk-tuk
    B.rr(18,200,6,380,3,'#c8a44a');B.rr(B.W-24,200,6,380,3,'#c8a44a');B.rr(0,196,B.W,34,10,'#1a1a1a');B.rr(0,228,B.W,6,3,'#c8a44a');
    // asiento
    B.rr(14,SEATY+30,B.W-28,64,12,'#b3322e');B.rr(14,SEATY+30,B.W-28,12,6,'#cc4b45');
    B.rr(0,SEATY+86,B.W,60,0,'#1f1f23');
    // regalos
    for(const it of items){if(!it.air||it.gone)continue;const T=(-it.vy+Math.sqrt(it.vy*it.vy+2*CFG.gravity*Math.max(0,CATCHY-it.y)))/CFG.gravity,lx=it.x+it.vx*T;
      c.globalAlpha=.35+.5*Math.min(1,it.t);B.ell(lx,CATCHY+8,18,6,it.col);c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.ellipse(lx,CATCHY+8,18,6,0,0,7);c.stroke();c.globalAlpha=1}
    for(const it of items){if(it.gone)continue;drawGift(it);if(!it.air)B.txt(it.who,it.sx,SEATY+26,10,'#ffe8d0','800')}
    // aviso
    if(warnT>0){const a=.6+.4*Math.sin(B.time*30);c.globalAlpha=a;B.ptxt('BUMP!',B.W/2,110,26,'#ffd84a','center','#000');c.globalAlpha=1}
    // brazos (cesta)
    {const x=arms,y=CATCHY,cl=closeT>0?Math.sin(closeT/.25*Math.PI):0;B.head(x,y+44,46,{face:B.freezeT>0?'mueca':undefined});
      c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x,y+14,CFG.armW/2,7,0,0,7);c.fill();
      glove(x-CFG.armW/2+10,y+4,1,cl);glove(x+CFG.armW/2-10,y+4,-1,cl)}
    for(const it of items)if(!it.gone&&!it.air){B.txt(it.who,it.sx,SEATY+26,10,'#ffe8d0','800')}
    c.restore();
    // HUD
    B.rr(16,16,B.W-32,8,4,'#1c1f2a');B.rr(16,16,(B.W-32)*(bumpsDone/CFG.bumps),8,4,'#7be08a');
    B.txt('Bumps '+bumpsDone+' / '+CFG.bumps,16,44,13,'#cfd6e8','700','left');
    for(let i=0;i<CFG.lives;i++){if(i<lives)B.head(B.W-20-i*22,40,20,{shadow:false});else B.ell(B.W-20-i*22,40,7,9,'#333')}

    if(B.freezeT>0){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,B.W,B.H);B.rr(24,230,B.W-48,130,18,'#2a1418');c.strokeStyle='#ff9a8a';c.lineWidth=3;c.beginPath();c.roundRect(24,230,B.W-48,130,18);c.stroke();
      B.wrap(sign,B.W/2,282,B.W-80,32,24,'#fff','900');B.txt(TX.fell,B.W/2,345,13,'#ff9a8a','800')}
  }
});
// guante blanco de caricatura, palma hacia arriba. side 1 = mano izquierda, -1 = derecha. close 0..1
function glove(x,y,side,close){const c=B.ctx,W='#fff',SH='#d9dbe3',OUT='#111',SL='#2f3a55';
  const shape=(path,fill)=>{c.beginPath();path();c.fillStyle=fill;c.fill();c.lineWidth=2.5;c.strokeStyle=OUT;c.stroke()};
  c.save();c.translate(x,y);c.scale(side*.62,.62);
  c.save();c.rotate(.28);shape(()=>c.roundRect(-14,26,28,60,10),SL);shape(()=>{c.moveTo(-19,30);c.lineTo(19,30);c.lineTo(14,14);c.lineTo(-14,14);c.closePath()},W);
  c.lineWidth=1.6;c.beginPath();c.moveTo(-15,20);c.lineTo(15,20);c.moveTo(-17,25);c.lineTo(17,25);c.stroke();c.restore();
  const fl=[22,27,27,23].map(l=>l*(1-close*.5)),fx=[-12,-4,5,13],fa=[-.16,-.05,.05,.16];
  for(let i=3;i>=0;i--){c.save();c.translate(fx[i],-10);c.rotate(fa[i]*(1-close)+close*(i<2?.25:-.25));shape(()=>c.roundRect(-5.5,-fl[i],11,fl[i]+8,5.5),W);c.restore()}
  shape(()=>c.ellipse(0,0,21,17,0,0,Math.PI*2),W);c.beginPath();c.ellipse(1,2,13,10,0,0,Math.PI*2);c.fillStyle=SH;c.fill();
  c.save();c.translate(-19,2);c.rotate(-1.05+close*.7);shape(()=>c.roundRect(-6,-20,12,24,6),W);c.restore();c.restore()}
function drawGift(it){
  const c=B.ctx,x=it.x,y=it.y;
  c.save();c.translate(x,y);if(it.air)c.rotate(Math.sin(it.rot)*0.4);
  if(it.air)B.ell(0,(GROUND-y)*0+0,0,0,'#000');
  if(it.n==='Dhol'){B.rr(-13,-24,26,36,8,'#2b1d17');B.ell(0,-24,13,5,'#f1eadb');B.ell(0,12,13,5,'#f1eadb');c.strokeStyle='#d64550';c.lineWidth=2;c.beginPath();c.moveTo(-13,-16);c.lineTo(13,8);c.moveTo(13,-16);c.lineTo(-13,8);c.stroke()}
  else if(it.n==='Bangles'){for(let k=0;k<4;k++)B.rr(-14,-20+k*8,28,6,3,['#d64550','#f2b441','#3aa66f','#6c7ae0'][k])}
  else if(it.n==='Blanket'){B.rr(-17,-14,34,28,5,'#6c7ae0');B.rr(-17,-14,34,7,3,'#8e9af0');B.rr(-3,-14,6,28,0,'#f2c94c')}
  else{B.circ(0,-8,13,it.col);B.circ(0,-8,8,'#222');c.strokeStyle='#f1eadb';c.lineWidth=2;c.beginPath();c.arc(0,-8,8,0,7);c.stroke();
    c.strokeStyle='#f1eadb';c.beginPath();c.moveTo(-6,-8);c.lineTo(6,-8);c.moveTo(0,-14);c.lineTo(0,-2);c.stroke();
    c.strokeStyle=it.col;c.lineWidth=3;c.beginPath();c.moveTo(-6,5);c.lineTo(-8,18);c.moveTo(0,5);c.lineTo(0,20);c.moveTo(6,5);c.lineTo(8,18);c.stroke()}
  c.restore();
}
window.__G={get items(){return items},get arms(){return arms},setTarget(x){targetX=x},CFG,get lost(){return lost},get bumps(){return bumpsDone},get caught(){return caught},get warnT(){return warnT}};
