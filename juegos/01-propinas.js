/* ====== 01 · LAS PROPINAS (Pac-Man al revés) · v3.1 ======
   Los pasillos empiezan vacíos: en cada casilla marcada que pisas DEJAS una propina (una moneda).
   Para salir del Sheraton hay que dejar propina en todas y llegar al lobby.
   Los empleados, amabilísimos, te persiguen para servirte y halagarte. Si te atrapan, te piden perdón (y pierdes una vida).
   Los carteles «No molestar» los ahuyentan un rato: entonces puedes atraparlos tú («¡Gracias por comerme!»).
   TEXTOS PROVISIONALES: HALAGOS, DISCULPAS. */
const CFG={playerSpeed:5.3,ghostSpeed:3.7,frightSpeed:2.6,frightTime:7,releaseDelays:[1,3.5,7],lives:4,scatterTime:5,chaseTime:16};
const HALAGOS=B.T('staff_compliments',['Nice hair!','So elegant!','Chai?','More chai?','Lovely smile!','Welcome!','Your bags?','Nice shoes!','Towel swan?','Such style!','So honored!','Selfie?']);
const DISCULPAS=B.T('staff_apologies',['Forgive me!','My sincerest apologies!','My fault, my most grievous fault!']);
const MAZE=[
"#######X#######",
"#.............#",
"#.#.#.#.#.#.#.#",
"#...#.#...#...#",
"#.###.#.#.###.#",
"#.#...#.....#.#",
"#.#.###.###.#.#",
"#.#.........#.#",
"#.###.#.#.###.#",
"#...#.#...#...#",
"#.#.#.#.#.#.#.#",
"#.#.#.....#.#.#",
"#.#.###.###.#.#",
"#.............#",
"###############"];
const TX={eaten:B.T('staff_eaten','Thank you for eating me!'),lobbyOpen:B.T('lobby_open','The lobby is open!'),dnd:B.T('do_not_disturb','DO NOT DISTURB'),
  win:B.T('win','You made it out: clear conscience, empty pockets.'),lose:B.T('lose','So much kindness. No way out.')};
const COLS=15,ROWS=15,TS=24,OX=0,OY=96;
const wall=(x,y)=>x<0||y<0||x>=COLS||y>=ROWS||MAZE[y][x]==='#';
const START={x:7,y:13},EXIT={x:7,y:0};
const PELLETS=[[1,1],[13,1],[1,13],[13,13]];
const HOME=[[7,7],[5,7],[9,7]],CORNER=[[13,1],[1,1],[13,13]];
// empleados variados (dibujados): uniforme, piel, pelo
const STAFF=[{u:'#1f3a6b',s:'#a9714b',hair:'#111',tie:'#d64550',kind:'traje'},{u:'#9b6fc8',s:'#c98f63',hair:'#1a1410',kind:'sari'},
             {u:'#f1eadb',s:'#8d5a3b',hair:'#222',tie:'#2f9e8f',kind:'chef'},{u:'#7a1f2e',s:'#e0b48a',hair:'#3a2a1f',tie:'#f2c94c',kind:'chaleco'}];
const DIRS=[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
const NAME={left:{x:-1,y:0},right:{x:1,y:0},up:{x:0,y:-1},down:{x:0,y:1}};
let P,GH,coins,placed,pellets,lives,frightT,modeT,scatter,score,caughtT,bubbles,total,openFx,flashT;
const ent=(x,y)=>({tx:x,ty:y,dx:0,dy:0,prog:0});
const pos=e=>({x:e.tx+e.dx*e.prog,y:e.ty+e.dy*e.prog});
const free=(x,y)=>!wall(x,y);
function resetLevel(){P=ent(START.x,START.y);P.want=null;
  GH=HOME.map((h,i)=>({e:ent(h[0],h[1]),home:h,i,wait:CFG.releaseDelays[i],fright:false,out:false,say:B.pick(HALAGOS),sayT:B.rnd(0,2),st:STAFF[i]}));
  frightT=0;modeT=0;scatter=true;caughtT=0;}
function resetGame(){coins=new Set();for(let y=1;y<ROWS;y+=2)for(let x=1;x<COLS;x+=2)if(MAZE[y][x]==='.')coins.add(x+','+y);
  coins.delete(START.x+','+START.y);placed=new Set([START.x+','+START.y]);pellets=new Set(PELLETS.map(p=>p[0]+','+p[1]));PELLETS.forEach(p=>coins.delete(p[0]+','+p[1]));
  total=coins.size;lives=CFG.lives;score=0;bubbles=[];openFx=0;flashT=0;resetLevel()}
function moveEnt(e,speed,dt,choose){let left=speed*dt;
  while(left>0){if(e.dx===0&&e.dy===0){const d=choose(e);if(!d)return;e.dx=d.x;e.dy=d.y;e.prog=0;if(!free(e.tx+e.dx,e.ty+e.dy)){e.dx=e.dy=0;return}}
    const need=1-e.prog;if(left<need){e.prog+=left;return}left-=need;e.tx+=e.dx;e.ty+=e.dy;e.prog=0;
    const d=choose(e);if(d&&free(e.tx+d.x,e.ty+d.y)){e.dx=d.x;e.dy=d.y}else{e.dx=e.dy=0;return}}}
function playerChoose(e){const w=P.want;if(w&&free(e.tx+w.x,e.ty+w.y))return w;if((e.dx||e.dy)&&free(e.tx+e.dx,e.ty+e.dy))return {x:e.dx,y:e.dy};return null}
function tryReverse(){const w=P.want;if(!w||!(P.dx||P.dy))return;if(w.x===-P.dx&&w.y===-P.dy&&P.prog>0){P.tx+=P.dx;P.ty+=P.dy;P.dx=-P.dx;P.dy=-P.dy;P.prog=1-P.prog}}
function target(g){const p=pos(P),px=Math.round(p.x),py=Math.round(p.y);
  if(scatter&&frightT<=0)return {x:CORNER[g.i][0],y:CORNER[g.i][1]};
  if(g.i===0)return {x:px,y:py};
  if(g.i===1){const d=(P.dx||P.dy)?{x:P.dx,y:P.dy}:{x:0,y:-1};return {x:px+d.x*4,y:py+d.y*4}}
  if(g.i===2){const gp=pos(g.e);return Math.hypot(gp.x-px,gp.y-py)>6?{x:px,y:py}:{x:CORNER[2][0],y:CORNER[2][1]}}
  return {x:EXIT.x,y:2}; // la cuarta vigila la salida
}
const ghostChoose=g=>e=>{const opts=DIRS.filter(d=>free(e.tx+d.x,e.ty+d.y)&&!(d.x===-e.dx&&d.y===-e.dy&&(e.dx||e.dy)));
  if(!opts.length)return DIRS.find(d=>free(e.tx+d.x,e.ty+d.y));if(g.fright)return B.pick(opts);
  const t=target(g);let best=opts[0],bd=1e9;for(const d of opts){const dist=(e.tx+d.x-t.x)**2+(e.ty+d.y-t.y)**2;if(dist<bd){bd=dist;best=d}}return best};
function bub(s,x,y,t,big){bubbles.push({s,x,y,t,T:t,big})}

B.init({
  id:'01',kicker:'LEVEL 1',title:'MAY I HELP YOU?',short:'1 · MAY I HELP YOU?',song:'s3',
  goal:'Leave a tip on every spot of the floor, then slip out through the lobby.',
  tutorial:[{g:'up',text:{touch:'Swipe up to walk',keys:'Press ↑ to walk'}},{g:'left',text:{touch:'Swipe left',keys:'Press ←'}},{g:'right',text:{touch:'Swipe right',keys:'Press →'}},{g:'down',text:{touch:'Swipe down',keys:'Press ↓'}}],
  keyRepeat:false,
  reset(){resetGame()},
  onSwipe(d){const v=NAME[d];if(v){P.want=v;tryReverse()}},
  update(dt){
    for(const b of bubbles)b.t-=dt;bubbles=bubbles.filter(b=>b.t>0);if(openFx>0)openFx-=dt;if(flashT>0)flashT-=dt;
    if(caughtT>0){caughtT-=dt;if(caughtT<=0){if(lives<=0)B.lose(TX.lose);else resetLevel()}return}
    modeT+=dt;if(scatter&&modeT>CFG.scatterTime){scatter=false;modeT=0}else if(!scatter&&modeT>CFG.chaseTime){scatter=true;modeT=0}
    if(frightT>0){frightT-=dt;if(frightT<=0)GH.forEach(g=>g.fright=false)}
    moveEnt(P,CFG.playerSpeed,dt,playerChoose);
    const pp=pos(P),px=Math.round(pp.x),py=Math.round(pp.y),k=px+','+py,near=Math.hypot(pp.x-px,pp.y-py)<.45;
    if(near&&coins.has(k)){coins.delete(k);placed.add(k);score++;B.sfx('moneda',.35,1+Math.random()*.2);if(coins.size===0){openFx=2;B.sfx('campana',.6);bub(TX.lobbyOpen,EXIT.x,2,2,true)}}
    if(near&&pellets.has(k)){pellets.delete(k);frightT=CFG.frightTime;GH.forEach(g=>{if(g.out)g.fright=true});B.sfx('toque',.7);bub(TX.dnd,px,py,1.2,true)}
    if(coins.size===0&&px===EXIT.x&&py===EXIT.y&&near){B.win(TX.win);return}
    for(const g of GH){
      g.sayT-=dt;if(g.sayT<=0){g.say=B.pick(HALAGOS);g.sayT=B.rnd(2.8,4)}
      if(!g.out){g.wait-=dt;if(g.wait<=0){g.out=true;g.e=ent(g.home[0],g.home[1]);g.fright=frightT>0}continue}
      moveEnt(g.e,g.fright?CFG.frightSpeed:CFG.ghostSpeed,dt,ghostChoose(g));
      const gp=pos(g.e);
      if(Math.hypot(gp.x-pp.x,gp.y-pp.y)<.62){
        if(g.fright){g.out=false;g.wait=2.5;g.fright=false;B.sfx('golpe',.5,1.4);bub(TX.eaten,gp.x,gp.y,1.4,true)}
        else{lives--;caughtT=1.5;flashT=.4;B.sfx('golpe',.7);B.vibrate(80);bub(B.pick(DISCULPAS),pp.x,pp.y,1.5,true);break}
      }
    }
  },
  draw(){
    const c=B.ctx;c.fillStyle='#1a1512';c.fillRect(0,0,B.W,B.H);
    // HUD
    B.ptxt('ROOM 8017 → LOBBY',B.W/2,30,10,'#e8d9b0');
    const left=coins.size;B.rr(16,46,B.W-32,12,6,'#2a221d');B.rr(16,46,(B.W-32)*(1-left/total),12,6,left?'#d1a850':'#7be08a');
    B.txt(left?'Tips to leave: '+left:'Every tip left! Run to the lobby!',16,80,13,left?'#d1a850':'#7be08a','800','left');
    for(let i=0;i<CFG.lives;i++)B.head(B.W-18-i*20,74,18,{shadow:false,face:i<lives?'cabeza_abierta':'cabeza_cerrada'});
    if(lives<CFG.lives)for(let i=lives;i<CFG.lives;i++){c.globalAlpha=.6;B.ell(B.W-18-i*20,74,8,10,'#1a1512');c.globalAlpha=1}
    // laberinto: pasillos alfombrados del hotel
    for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const X=OX+x*TS,Y=OY+y*TS;
      if(MAZE[y][x]==='#'){B.rr(X+1,Y+1,TS-2,TS-2,5,'#4a3a2e');B.rr(X+3,Y+3,TS-6,3,2,'#6b5442')}
      else{c.fillStyle=(x+y)%2?'#7a2433':'#722030';c.fillRect(X,Y,TS,TS);c.fillStyle='rgba(242,201,76,.10)';c.fillRect(X+TS/2-1,Y,2,TS)}}
    // salida
    {const X=OX+EXIT.x*TS,Y=OY+EXIT.y*TS,open=coins.size===0,a=.6+.4*Math.sin(B.time*6);
      c.fillStyle=open?'rgba(123,224,138,'+a+')':'#3a1a1a';c.fillRect(X-12,Y-2,TS+24,TS+2);B.txt(open?'LOBBY':'CLOSED',X+TS/2,Y+16,open?11:8,open?'#062':'#e9a0a0','900')}
    // propinas (monedas) y carteles
    // casillas que todavía esperan su propina (un aro tenue) y propinas ya dejadas (monedas)
    c.strokeStyle='rgba(242,201,76,.45)';c.lineWidth=1.5;coins.forEach(k=>{const [x,y]=k.split(',').map(Number);const X=OX+x*TS+TS/2,Y=OY+y*TS+TS/2;c.beginPath();c.arc(X,Y,4.5,0,7);c.stroke()});
    placed.forEach(k=>{const [x,y]=k.split(',').map(Number);const X=OX+x*TS+TS/2,Y=OY+y*TS+TS/2;B.circ(X,Y,5.5,'#e8c35a');B.circ(X,Y,3.6,'#c99a2e');B.txt('₹',X,Y+3,7,'#fff2c0','900')});
    pellets.forEach(k=>{const [x,y]=k.split(',').map(Number);const X=OX+x*TS+TS/2,Y=OY+y*TS+TS/2,s=1+.08*Math.sin(B.time*6);
      c.save();c.translate(X,Y);c.scale(s,s);B.circ(0,-8,2.5,'#bbb');B.rr(-8,-6,16,15,3,'#d64550');B.rr(-6,-2,12,2,1,'#fff');B.rr(-5,2,10,2,1,'#fff');c.restore()});
    // empleados
    for(const g of GH){if(!g.out)continue;const p=pos(g.e),X=OX+p.x*TS+TS/2,Y=OY+p.y*TS+TS/2;drawStaff(g,X,Y)}
    // tú
    {const p=pos(P),X=OX+p.x*TS+TS/2,Y=OY+p.y*TS+TS/2;if(!(caughtT>0&&Math.floor(B.time*12)%2))B.head(X,Y,27,{face:caughtT>0?'mueca':undefined})}
    // halagos constantes (parpadean) sobre los empleados
    for(const g of GH){if(!g.out||g.fright||caughtT>0)continue;const p=pos(g.e),X=OX+p.x*TS+TS/2,Y=OY+p.y*TS;
      const a=.85+.15*Math.sin(B.time*2.2+g.i*2);B.bubble(g.say,X,Y-2,{size:11,alpha:a,maxW:150})}
    for(const b of bubbles){const X=OX+b.x*TS+TS/2,Y=OY+b.y*TS;B.bubble(b.s,X,Y-4,{size:b.big?14:11,bg:'#fff6d6',maxW:280,alpha:Math.min(1,b.t*3)})}
    if(frightT>0){B.rr(20,B.H-40,B.W-40,10,5,'#2a241f');B.rr(20,B.H-40,(B.W-40)*frightT/CFG.frightTime,10,5,'#d64550');B.txt('DO NOT DISTURB · now they fear you!',B.W/2,B.H-50,12,'#ff9a8a','900')}
    else B.txt(coins.size?(P.want?'Leave a tip on every spot to open the lobby':(B.touch?'Swipe to start walking':'Use the arrow keys to walk')):'To the lobby!',B.W/2,B.H-36,13,'#a99784','700');
    if(flashT>0){c.fillStyle='rgba(255,80,80,'+flashT+')';c.fillRect(0,0,B.W,B.H)}
  }
});
function drawStaff(g,X,Y){
  const st=g.st,fr=g.fright,blink=fr&&frightT<1.8&&Math.floor(B.time*6)%2,c=B.ctx;
  const u=fr?(blink?'#fff':'#5d7fd6'):st.u,skin=fr?'#c9d6ff':st.s;
  B.ell(X,Y+11,9,3,'rgba(0,0,0,.35)');
  if(st.kind==='sari'){B.rr(X-9,Y-2,18,13,5,u);B.rr(X-9,Y-2,6,13,3,fr?u:'#f2c94c')}
  else B.rr(X-9,Y-2,18,13,5,u);
  if(st.kind==='traje'||st.kind==='chaleco'){B.rr(X-2,Y-2,4,9,1,fr?'#fff':st.tie)}
  if(st.kind==='chef')B.rr(X-7,Y-17,14,6,3,'#fff');
  B.circ(X,Y-7,7,skin);
  if(st.kind==='sari'){B.circ(X+5,Y-11,3.5,fr?skin:st.hair);B.ell(X,Y-11,7,3.5,fr?skin:st.hair)}else B.ell(X,Y-11,7,3,fr?skin:st.hair);
  B.circ(X-2.5,Y-7,1.1,'#222');B.circ(X+2.5,Y-7,1.1,'#222');
  c.strokeStyle='#5a2d22';c.lineWidth=1.2;c.beginPath();c.arc(X,Y-5,2.6,.15*Math.PI,.85*Math.PI);c.stroke();
}
window.__G={get lives(){return lives},get P(){return P},get GH(){return GH},get coins(){return coins},get pellets(){return pellets},CFG,free,pos,EXIT,START,DIRS,get frightT(){return frightT},setWant(d){P.want=d;tryReverse()}};
