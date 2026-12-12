/* ====== 04 · CRUZAR LA CALLE (v2: 5 vidas, ensayo de controles, tu cabeza) (estilo Frogger / Crossy Road) ======
   Hay 8 carriles de tráfico indio: motos rápidas, tuk-tuks, coches, buses lentos y alguna vaca parada.
   Control: toque = avanzar una fila; deslizar izquierda/derecha = moverse de lado; deslizar abajo = retroceder.
   En la mediana (a mitad) puedes respirar. Te atropellan → vuelves a la última zona segura (3 vidas).
   Los vehículos están dibujados como juguetes (colores primarios, plástico). */
const TX={backMedian:B.T('back_to_median','Back to the median'),backSidewalk:B.T('back_to_sidewalk','Back to the sidewalk'),
  win:B.T('win','The other side! Not a single cow on top of you.'),lose:B.T('lose','You got run over. By a toy, but still.')};
const CFG={
  lives:3,
  speedBase:62, speedPerLane:7,        // velocidad del tráfico (px/s), crece hacia la meta
  gapMin:1.25, gapMax:3.1,             // segundos entre vehículos (mismo carril)
  hop:0.11
};
const COLS=8,CS=45,ROWS=11,OY=58;
const SAFE=[0,5,10];
const TOY=['#e63946','#f4a261','#2a9d8f','#e9c46a','#4aa3e0','#9b5de5'];
let lanes,pl,lives,inv,shake,msg,msgT,t,deaths;

function laneRowY(r){return OY+(ROWS-1-r)*CS}
function mkLanes(){
  lanes=[];
  for(let r=0;r<ROWS;r++){
    if(SAFE.includes(r)){lanes.push({safe:true,r,veh:[]});continue}
    const k=r<5?r-1:r-2; // 0..7
    const dir=(r%2)?1:-1;
    const sp=(CFG.speedBase+CFG.speedPerLane*k)*B.rnd(.9,1.12)*(Math.random()<.2?1.25:1);
    lanes.push({safe:false,r,dir,sp,veh:[],timer:B.rnd(0,1),k});
  }
  for(let i=0;i<14*30;i++)for(const L of lanes)if(!L.safe)updLane(L,1/30);
}
function kind(L){
  const x=Math.random();
  if(x<.08&&L.k>1)return {t:'vaca',w:50,sp:.1};
  if(x<.28)return {t:'moto',w:30,sp:1.45};
  if(x<.55)return {t:'tuk',w:44,sp:1};
  if(x<.85)return {t:'coche',w:54,sp:1.1};
  return {t:'bus',w:100,sp:.7};
}
function updLane(L,dt){
  for(const v of L.veh)v.x+=L.dir*L.sp*v.sp*dt;
  L.veh=L.veh.filter(v=>v.x>-140&&v.x<B.W+140);
  L.timer-=dt;
  if(L.timer<=0){
    const k=kind(L);
    if(k.t==='vaca'){ // la vaca se planta en medio del carril y casi no se mueve
      if(L.veh.every(v=>Math.abs(v.x-B.W/2)>110)||true){
        const x=B.rnd(60,B.W-60);
        if(L.veh.every(v=>Math.abs(v.x-x)>120)&&!L.veh.some(v=>v.t==='vaca'))L.veh.push({t:'vaca',w:50,sp:.1,x,col:'#f3efe6',seed:Math.random()});
      }
      L.timer=B.rnd(.5,1.2);return;
    }
    const startX=L.dir>0?-k.w:B.W+k.w;
    if(!L.veh.some(v=>Math.abs(v.x-startX)<k.w+v.w/2+30))
      L.veh.push({t:k.t,w:k.w,sp:k.sp,x:startX,col:B.pick(TOY),seed:Math.random()});
    L.timer=B.rnd(CFG.gapMin,CFG.gapMax)*(CFG.speedBase+30)/(L.sp*k.sp+30);
  }
}
function px(){return pl.c*CS+CS/2}
function hitTest(){
  const row=pl.hopT>CFG.hop/2?pl.r:pl.pr;const L=lanes[row];if(!L||L.safe)return false;
  const x=pl.hopT>0?pl.c*CS+CS/2:px();
  for(const v of L.veh){if(Math.abs(v.x-x)<v.w/2+9)return true}
  return false;
}
function die(){
  lives--;shake=.35;B.noise(.3,.3,500);B.beep(140,.35,'sawtooth',.12,60);B.vibrate(120);
  if(lives<=0){B.lose(TX.lose);return}
  const back=pl.r>=5?5:0;msg=back===5?TX.backMedian:TX.backSidewalk;msgT=1.2;
  pl.r=back;pl.pr=back;pl.hopT=0;inv=1.2;
}
function move(dc,dr){
  if(pl.hopT>0)return;
  const nc=B.clamp(pl.c+dc,0,COLS-1),nr=B.clamp(pl.r+dr,0,ROWS-1);
  if(nc===pl.c&&nr===pl.r)return;
  pl.pr=pl.r;pl.pc=pl.c;pl.c=nc;pl.r=nr;pl.hopT=CFG.hop;B.beep(dr>0?480:380,.05,'square',.05);
}

B.init({
  id:'04',kicker:'LEVEL 4',title:'MOSES AND THE RED SEA',short:'4 · MOSES & THE RED SEA',song:'s6',
  goal:{touch:'Just cross. Tap or swipe up to step forward, swipe sideways to dodge.',keys:'Just cross. Use the arrow keys: ↑ forward, ← → sideways, ↓ back.'},
  tutorial:[{g:'up',text:{touch:'Swipe up (or tap) to step forward',keys:'Press ↑ to step forward'}},{g:'left',text:{touch:'Swipe left to dodge',keys:'Press ← to dodge'}},{g:'right',text:{touch:'Swipe right',keys:'Press →'}},{g:'down',text:{touch:'Swipe down to step back',keys:'Press ↓ to step back'}}],
  keyRepeat:false,
  reset(){mkLanes();pl={c:3,r:0,pr:0,pc:3,hopT:0};lives=CFG.lives;inv=0;shake=0;msg='';msgT=0;t=0;deaths=0},
  onTap(x,y,viaKey){move(0,1)},
  onSwipe(d){if(d==='left')move(-1,0);else if(d==='right')move(1,0);else if(d==='down')move(0,-1);else if(d==='up')move(0,1)},
  update(dt){
    t+=dt;if(shake>0)shake-=dt;if(msgT>0)msgT-=dt;if(inv>0)inv-=dt;
    for(const L of lanes)if(!L.safe)updLane(L,dt);
    if(pl.hopT>0){pl.hopT-=dt;if(pl.hopT<=0){pl.hopT=0;pl.pr=pl.r}}
    if(inv<=0&&hitTest()){die();return}
    if(pl.r===ROWS-1&&pl.hopT<=0){B.win(TX.win)}
  },
  draw(){
    const c=B.ctx;
    c.save();if(shake>0)c.translate(B.rnd(-4,4),B.rnd(-4,4));
    c.fillStyle='#14141a';c.fillRect(0,0,B.W,B.H);
    // filas
    for(let r=0;r<ROWS;r++){
      const y=laneRowY(r),L=lanes[r];
      if(L.safe){
        c.fillStyle=r===10?'#6f8f5a':r===5?'#8a7f6a':'#7d7569';c.fillRect(0,y,B.W,CS);
        for(let x=0;x<B.W;x+=CS){c.fillStyle='rgba(0,0,0,.08)';c.fillRect(x,y,1,CS)}
        if(r===10)B.txt('BEGUM BAZAAR',B.W/2,y+29,16,'#eaf5dd','800');
        if(r===5)B.txt('median',B.W/2,y+27,12,'rgba(255,255,255,.35)','600');
      }else{
        c.fillStyle=r%2?'#2c2d34':'#2a2b31';c.fillRect(0,y,B.W,CS);
        c.fillStyle='rgba(255,255,255,.14)';for(let x=((r*37)%40)-40;x<B.W;x+=40)c.fillRect(x,y+CS-2,22,2);
      }
    }
    // vehículos
    for(const L of lanes){if(L.safe)continue;const y=laneRowY(L.r);for(const v of L.veh)toy(v,y,L.dir)}
    // jugador
    {const y0=laneRowY(pl.pr),y1=laneRowY(pl.r);const k=pl.hopT>0?1-pl.hopT/CFG.hop:1;
      const cx=(pl.hopT>0?(pl.pc+(pl.c-pl.pc)*k):pl.c)*CS+CS/2,cy=y0+(y1-y0)*k+CS/2-(pl.hopT>0?Math.sin(k*Math.PI)*10:0);
      if(!(inv>0&&Math.floor(B.time*14)%2)){
        B.ell(cx,cy+18,12,4,'rgba(0,0,0,.35)');B.body(cx,cy-2,.62,{step:pl.hopT>0?1:0});B.head(cx,cy-10,26,{face:inv>0.6?'mueca':undefined});}
    }
    c.restore();
    B.ptxt('JUST CROSS',B.W/2,30,12,'#f2c94c');
    for(let i=0;i<CFG.lives;i++){if(i<lives)B.head(20+i*20,44,18,{shadow:false});else B.ell(20+i*20,44,6,8,'#3a342f')}
    if(msgT>0)B.txt(msg,B.W/2,B.H-26,16,'#ffd9a0','800');
    else B.txt(B.touch?'▲ tap or swipe up · ◀ ▶ swipe · ▼ swipe down':'↑ forward · ← → sideways · ↓ back',B.W/2,B.H-26,12,'#9a9','800');
  }
});
function toy(v,y,dir){
  const c=B.ctx,x=v.x,w=v.w,cy=y+CS/2;
  c.save();c.translate(x,cy);c.scale(dir<0?-1:1,1);
  B.ell(0,16,w/2,4,'rgba(0,0,0,.3)');
  if(v.t==='vaca'){
    B.rr(-22,-12,44,22,8,'#f3efe6');B.rr(-12,-8,10,8,4,'#4a3a30');B.rr(4,-2,9,7,3,'#4a3a30');
    B.rr(16,-18,16,15,6,'#f3efe6');B.rr(26,-8,6,6,3,'#e6b8a2');B.circ(24,-12,1.6,'#222');
    c.strokeStyle='#ddd';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(20,-18);c.lineTo(18,-24);c.moveTo(28,-18);c.lineTo(30,-24);c.stroke();
    [-14,-6,8,16].forEach(px=>B.rr(px,8,4,9,2,'#e6dfd0'));
    c.strokeStyle='#f3efe6';c.lineWidth=2;c.beginPath();c.moveTo(-22,-6);c.quadraticCurveTo(-30,0,-27,10);c.stroke();
  }else if(v.t==='moto'){
    B.rr(-13,-4,26,9,4,v.col);B.rr(2,-12,5,10,2,'#444');B.circ(-9,11,6,'#222');B.circ(9,11,6,'#222');B.circ(-9,11,2.5,'#bbb');B.circ(9,11,2.5,'#bbb');
    B.rr(-7,-16,9,13,3,'#f4a261');B.circ(-3,-19,5,'#e0b48a');
  }else if(v.t==='tuk'){
    B.rr(-21,-6,42,18,7,v.col);B.rr(-20,-16,36,9,4,'#1d1d1d');B.rr(-17,-7,3,6,1,'#f2c94c');B.rr(2,-5,11,7,2,'rgba(190,235,255,.85)');
    B.circ(-12,13,6,'#222');B.circ(12,13,6,'#222');B.circ(-12,13,2.4,'#ccc');B.circ(12,13,2.4,'#ccc');
  }else if(v.t==='coche'){
    B.rr(-26,-4,52,18,8,v.col);B.rr(-14,-14,28,13,6,v.col);B.rr(-10,-12,20,9,4,'rgba(190,235,255,.85)');
    B.circ(-14,14,7,'#222');B.circ(14,14,7,'#222');B.circ(-14,14,3,'#ccc');B.circ(14,14,3,'#ccc');B.rr(22,0,4,5,2,'#fff6c0');
  }else{ // bus
    B.rr(-50,-14,100,28,8,v.col);B.rr(-50,2,100,5,0,'#f2c94c');
    for(let k=-40;k<28;k+=16)B.rr(k,-10,12,10,3,'rgba(190,235,255,.85)');B.rr(34,-10,12,12,3,'rgba(190,235,255,.85)');
    B.circ(-30,15,7,'#222');B.circ(30,15,7,'#222');B.circ(-30,15,3,'#ccc');B.circ(30,15,3,'#ccc');
  }
  c.restore();
}
window.__G={move,get pl(){return pl},get lanes(){return lanes},get lives(){return lives},CFG,CS,COLS,ROWS,get inv(){return inv}};
