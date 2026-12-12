/* ====== 08 · EMPACAR LA MALETA (v2: ensayo de controles, música) (rompecabezas estilo IQ) ======
   Vuelves al hotel y hay que cerrar la maleta. Ya tiene puesta tu ropa (piezas grises fijas).
   Tienes que colocar los 5 regalos y tu chaqueta en los huecos que quedan, sin que sobre ni falte nada.
   Cada regalo es una pieza distinta (se puede girar y voltear). Solo hay UNA manera de que todo encaje.
   Sin tiempo. Si te atascas mucho, aparece el botón «Sentarme encima» (cierra a la fuerza, con humor).
   Control: arrastra las piezas al tablero · toca una pieza para girarla · botón Voltear para espejarla. */
const PUZ={"W":6,"H":5,"fixed":[{"name":"zapatos","cells":[[5,2],[4,3],[5,3]]},{"name":"cargador","cells":[[1,4],[2,4]]}],"solution":[{"gift":"atrapaJuan","cells":[[0,0],[1,0],[2,0],[1,1]]},{"gift":"chaqueta","cells":[[3,0],[4,0],[5,0],[4,1],[5,1]]},{"gift":"cobija","cells":[[0,1],[0,2],[0,3],[0,4]]},{"gift":"brazaletes","cells":[[2,1],[3,1],[3,2],[4,2]]},{"gift":"atrapaMaria","cells":[[1,2],[2,2],[1,3],[2,3]]},{"gift":"tambor","cells":[[3,3],[3,4],[4,4],[5,4]]}]};
const CFG={ sitAfter:90 };           // segundos hasta que aparece «Sentarme encima»
const CELL=52,OX=24,OY=84,TC=24;      // celda del tablero, origen del tablero, celda en la bandeja
const GIFTS={
  tambor:{n:'Dhol (Matteo)',col:'#6b4a38',shape:[[0,0],[0,1],[0,2],[1,2]]},
  cobija:{n:'Blanket (Juliette)',col:'#6c7ae0',shape:[[0,0],[1,0],[2,0],[3,0]]},
  brazaletes:{n:'Bangles (Lenú)',col:'#d64550',shape:[[1,0],[2,0],[0,1],[1,1]]},
  atrapaJuan:{n:'Dream catcher (Juan)',col:'#3aa66f',shape:[[0,0],[1,0],[2,0],[1,1]]},
  atrapaMaria:{n:'Dream catcher (María)',col:'#f2b441',shape:[[0,0],[1,0],[0,1],[1,1]]},
  chaqueta:{n:'Your leather jacket',col:'#5a5f73',shape:[[0,0],[1,0],[2,0],[0,1],[1,1]]}};
const FIXCOL={zapatos:'#7a5a3a',cargador:'#3f6a6a'};
const TX={noFitRot:B.T('no_fit_rotated','Doesn\'t fit rotated'),noFitFlip:B.T('no_fit_flipped','Doesn\'t fit flipped'),sit:B.T('sit_button','CAN\'T CLOSE IT? SIT ON IT!'),
  win:B.T('win','Everything fits. Suitcase closed.'),winSat:B.T('win_sat','You sat on it until it closed. The gifts survived (mostly).')};
const SLOTS=[[62,468],[180,468],[298,468],[62,548],[180,548],[298,548]];
const norm=c=>{const mx=Math.min(...c.map(p=>p[0])),my=Math.min(...c.map(p=>p[1]));return c.map(p=>[p[0]-mx,p[1]-my])};
const rotC=c=>norm(c.map(([x,y])=>[-y,x])),flipC=c=>norm(c.map(([x,y])=>[-x,y]));
let pieces,grid,drag,sel,t,msg,msgT,done,moves,sat;

function bbox(c){return {w:Math.max(...c.map(p=>p[0]))+1,h:Math.max(...c.map(p=>p[1]))+1}}
function buildGrid(){
  grid=Array.from({length:PUZ.H},()=>Array(PUZ.W).fill(null));
  PUZ.fixed.forEach(f=>f.cells.forEach(([x,y])=>grid[y][x]={fixed:f.name}));
  pieces.forEach(p=>{if(p.at)p.cells.forEach(([dx,dy])=>{grid[p.at[1]+dy][p.at[0]+dx]={p}})});
}
function canPlace(p,gx,gy,cells){
  return (cells||p.cells).every(([dx,dy])=>{const x=gx+dx,y=gy+dy;if(x<0||y<0||x>=PUZ.W||y>=PUZ.H)return false;const g=grid[y][x];return !g||(g.p===p)});
}
function unplace(p){if(p.at){p.cells.forEach(([dx,dy])=>{grid[p.at[1]+dy][p.at[0]+dx]=null});p.at=null}}
function place(p,gx,gy){p.at=[gx,gy];p.cells.forEach(([dx,dy])=>{grid[gy+dy][gx+dx]={p}})}
function pieceRect(p){ // posición en pantalla y tamaño de celda de una pieza
  const bb=bbox(p.cells);
  if(drag&&drag.p===p){const cs=CELL;return {x:drag.x-bb.w*cs/2,y:drag.y-bb.h*cs/2-46,cs}}
  if(p.at)return {x:OX+p.at[0]*CELL,y:OY+p.at[1]*CELL,cs:CELL};
  const s=SLOTS[p.slot];return {x:s[0]-bb.w*TC/2,y:s[1]-bb.h*TC/2,cs:TC};
}
function hitPiece(x,y){
  for(let i=pieces.length-1;i>=0;i--){const p=pieces[i];const r=pieceRect(p);
    const pad=p.at?0:6;
    for(const [dx,dy] of p.cells){const cx=r.x+dx*r.cs,cy=r.y+dy*r.cs;if(x>=cx-pad&&x<=cx+r.cs+pad&&y>=cy-pad&&y<=cy+r.cs+pad)return p}}
  return null;
}
const BTN={rot:{x:22,y:588,w:100,h:38,s:'↻ Rotate'},flip:{x:132,y:588,w:100,h:38,s:'⇋ Flip'},clear:{x:242,y:588,w:96,h:38,s:'Clear'}};
function inR(x,y,r){return x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h}
function rotateSel(){
  if(!sel)return;const p=sel;
  const nc=rotC(p.cells);
  if(p.at){ // girar sobre el sitio (si cabe, probando pequeños desplazamientos)
    const old=p.at;unplace(p);
    for(const [ox,oy] of [[0,0],[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-2,0],[2,0]]){if(canPlace(p,old[0]+ox,old[1]+oy,nc)){p.cells=nc;place(p,old[0]+ox,old[1]+oy);B.beep(420,.05,'square',.05);return}}
    place(p,old[0],old[1]);say(TX.noFitRot);B.beep(120,.1,'square',.06);
  }else{p.cells=nc;B.beep(420,.05,'square',.05)}
}
function flipSel(){
  if(!sel)return;const p=sel;const nc=flipC(p.cells);
  if(p.at){const old=p.at;unplace(p);for(const [ox,oy] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]){if(canPlace(p,old[0]+ox,old[1]+oy,nc)){p.cells=nc;place(p,old[0]+ox,old[1]+oy);B.beep(520,.05,'square',.05);return}}place(p,old[0],old[1]);say(TX.noFitFlip)}
  else{p.cells=nc;B.beep(520,.05,'square',.05)}
}
function say(s){msg=s;msgT=1.4}
function checkDone(){
  if(pieces.every(p=>p.at)){done=.7;B.beep(660,.15,'triangle');}
}

B.init({
  id:'08',kicker:'LEVEL 8',title:'PACK IT UP!',short:'8 · PACK IT UP!',song:'s8',
  goal:{touch:'Fit the five gifts and your jacket into the suitcase. Drag the pieces; tap one to rotate it, FLIP to mirror it.',keys:'Fit the five gifts and your jacket into the suitcase. Drag the pieces; click one to rotate it, FLIP to mirror it.'},
  tutorial:[{g:'drag',text:{touch:'Drag the pieces into the suitcase',keys:'Drag the pieces into the suitcase with the mouse'}},{g:'tap',text:{touch:'Tap a piece to rotate it. FLIP mirrors it',keys:'Click a piece to rotate it. FLIP mirrors it'}}],
  reset(){
    pieces=Object.keys(GIFTS).map((k,i)=>({k,cells:norm(GIFTS[k].shape),at:null,slot:i}));
    // empezar con orientaciones al azar para que no sea evidente
    pieces.forEach(p=>{const r=B.rint(0,3);for(let i=0;i<r;i++)p.cells=rotC(p.cells);if(Math.random()<.5)p.cells=flipC(p.cells)});
    buildGrid();drag=null;sel=null;t=0;msg='';msgT=0;done=0;moves=0;sat=false;
  },
  onDown(x,y){
    if(done>0)return;
    if(inR(x,y,BTN.rot)){rotateSel();return}
    if(inR(x,y,BTN.flip)){flipSel();return}
    if(inR(x,y,BTN.clear)){pieces.forEach(p=>unplace(p));B.beep(300,.1,'triangle',.08);return}
    if(t>CFG.sitAfter&&inR(x,y,SITR())){sat=true;done=.9;msg='';B.beep(200,.3,'sawtooth',.08,90);return}
    const p=hitPiece(x,y);
    if(p){sel=p;const r=pieceRect(p);const old=p.at?p.at.slice():null;
      drag={p,x,y,sx:x,sy:y,moved:false,old,slot:p.slot,wasOnBoard:!!p.at};
      // al levantarla del tablero, la quitamos de la cuadrícula
      if(p.at){unplace(p)}
    }
  },
  onMove(x,y){if(drag){drag.x=x;drag.y=y;if(Math.hypot(x-drag.sx,y-drag.sy)>9)drag.moved=true}},
  onUp(x,y){
    if(!drag)return;const d=drag;drag=null;const p=d.p;
    if(!d.moved){ // toque: girar
      if(d.old)place(p,d.old[0],d.old[1]);
      rotateSel();return;
    }
    const bb=bbox(p.cells),cs=CELL;
    const tlx=d.x-bb.w*cs/2,tly=d.y-bb.h*cs/2-46;
    const gx=Math.round((tlx-OX)/cs),gy=Math.round((tly-OY)/cs);
    if(canPlace(p,gx,gy)){place(p,gx,gy);moves++;B.beep(300,.06,'triangle',.1);checkDone()}
    else{ // no cabe: vuelve a la bandeja
      if(d.wasOnBoard||gy<5){B.beep(130,.1,'square',.06)}
      p.at=null;
    }
  },
  update(dt){t+=dt;if(msgT>0)msgT-=dt;
    if(done>0){done-=dt;if(done<=0){B.win(sat?TX.winSat:TX.win)}}},
  draw(){
    const c=B.ctx;
    c.fillStyle='#17181f';c.fillRect(0,0,B.W,B.H);
    B.txt('ROOM 8017',B.W/2,34,20,'#e9dcc2','800');
    B.txt('Close the suitcase: every gift inside',B.W/2,58,13,'#8a8fa0','600');
    // maleta
    B.rr(OX-14,OY-14,PUZ.W*CELL+28,PUZ.H*CELL+28,16,'#2a2e3b');B.rr(OX-8,OY-8,PUZ.W*CELL+16,PUZ.H*CELL+16,12,'#1d2029');
    for(let y=0;y<PUZ.H;y++)for(let x=0;x<PUZ.W;x++){B.rr(OX+x*CELL+2,OY+y*CELL+2,CELL-4,CELL-4,6,'#242836')}
    // piezas fijas
    for(const f of PUZ.fixed){drawCells(f.cells.map(([x,y])=>[x,y]),OX,OY,CELL,FIXCOL[f.name],true);
      const mid=f.cells[Math.floor(f.cells.length/2)];B.txt(({zapatos:'shoes',cargador:'charger'})[f.name]||f.name,OX+mid[0]*CELL+CELL/2,OY+mid[1]*CELL+CELL/2+4,9,'rgba(255,255,255,.45)','700')}
    // vista previa de la caída
    if(drag&&drag.moved){const p=drag.p,bb=bbox(p.cells);const tlx=drag.x-bb.w*CELL/2,tly=drag.y-bb.h*CELL/2-46;
      const gx=Math.round((tlx-OX)/CELL),gy=Math.round((tly-OY)/CELL);
      const ok=canPlace(p,gx,gy);
      c.globalAlpha=.45;drawCells(p.cells,OX+gx*CELL,OY+gy*CELL,CELL,ok?'#7be08a':'#d64550',false);c.globalAlpha=1}
    // bandeja
    B.rr(14,400,B.W-28,184,14,'#1d2029');B.txt(sel?GIFTS[sel.k].n:'Gifts',B.W/2,418,12,sel?'#f2c94c':'#7d8296','800');
    // piezas
    for(const p of pieces){if(drag&&drag.p===p)continue;const r=pieceRect(p);drawPiece(p,r,false)}
    if(drag){drawPiece(drag.p,pieceRect(drag.p),true)}
    // botones
    for(const k of ['rot','flip','clear']){const b=BTN[k];B.rr(b.x,b.y,b.w,b.h,10,sel||k==='clear'?'#2f3445':'#23262f');B.txt(b.s,b.x+b.w/2,b.y+25,15,sel||k==='clear'?'#e9dcc2':'#666','700')}
    if(t>CFG.sitAfter){const r=SITR(),k=.5+.5*Math.sin(B.time*4); // botón de rendirse: «siéntate encima»
      c.save();c.shadowColor='rgba(255,90,90,'+(.35+.4*k)+')';c.shadowBlur=14;B.rr(r.x,r.y,r.w,r.h,10,'#c0392b');c.restore();
      c.strokeStyle='#ffe14d';c.lineWidth=2;c.beginPath();c.roundRect(r.x+1,r.y+1,r.w-2,r.h-2,9);c.stroke();
      B.ptxt(TX.sit,r.x+r.w/2,r.y+21,8,'#fff','center','#5a0000')}
    // nombre de la pieza seleccionada
    if(msgT>0)B.txt(msg,B.W/2,B.H-8,13,'#ffb08a','700');
    if(done>0&&!sat){c.fillStyle='rgba(120,230,150,.16)';c.fillRect(0,0,B.W,B.H)}
  }
});
function SITR(){return {x:30,y:364,w:300,h:32}}
function drawCells(cells,ox,oy,cs,col,fixed){
  const c=B.ctx;
  for(const [x,y] of cells){B.rr(ox+x*cs+2,oy+y*cs+2,cs-4,cs-4,Math.max(3,cs*.14),col)}
  // unir celdas vecinas
  const set=new Set(cells.map(p=>p[0]+','+p[1]));
  c.fillStyle=col;
  for(const [x,y] of cells){if(set.has((x+1)+','+y))c.fillRect(ox+x*cs+cs-5,oy+y*cs+3,10,cs-6);if(set.has(x+','+(y+1)))c.fillRect(ox+x*cs+3,oy+y*cs+cs-5,cs-6,10);if(set.has((x+1)+','+y)&&set.has(x+','+(y+1))&&set.has((x+1)+','+(y+1)))c.fillRect(ox+(x+1)*cs-5,oy+(y+1)*cs-5,10,10)}
}
function drawPiece(p,r,lifted){
  const c=B.ctx,col=GIFTS[p.k].col;
  if(lifted){c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=14;c.shadowOffsetY=8}
  drawCells(p.cells,r.x,r.y,r.cs,col,false);
  // detalle por regalo (marca para reconocerlo)
  const cs=r.cs;const first=p.cells[0];
  if(p.k==='cobija'){for(const [x,y] of p.cells){B.rr(r.x+x*cs+cs*.2,r.y+y*cs+cs*.42,cs*.6,cs*.16,2,'rgba(255,255,255,.35)')}}
  if(p.k==='tambor'){for(const [x,y] of p.cells){B.circ(r.x+x*cs+cs/2,r.y+y*cs+cs/2,cs*.12,'rgba(255,255,255,.4)')}}
  if(p.k==='brazaletes'){for(const [x,y] of p.cells){B.ell(r.x+x*cs+cs/2,r.y+y*cs+cs/2,cs*.3,cs*.16,'rgba(255,255,255,.35)')}}
  if(p.k==='atrapaJuan'||p.k==='atrapaMaria'){for(const [x,y] of p.cells){B.circ(r.x+x*cs+cs/2,r.y+y*cs+cs/2,cs*.2,'rgba(0,0,0,.28)');B.circ(r.x+x*cs+cs/2,r.y+y*cs+cs/2,cs*.09,'rgba(255,255,255,.55)')}}
  if(sel===p&&!lifted){B.ctx.strokeStyle='#f2c94c';B.ctx.lineWidth=2;for(const [x,y] of p.cells){B.rr(r.x+x*cs+1,r.y+y*cs+1,cs-2,cs-2,6);B.ctx.stroke()}}
  if(lifted)c.restore();
}
window.__G={get pieces(){return pieces},PUZ,GIFTS,place,unplace,buildGrid,canPlace,get t(){return t},get grid(){return grid},setT(v){t=v},get done(){return done},norm,rotC,flipC,SLOTS,CELL,OX,OY,TC,pieceRect,BTN};
