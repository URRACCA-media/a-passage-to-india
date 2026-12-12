/* ====== 05 · FOLLOW THE GREEN MAN (estilo SF Cave) · v3.1 ======
   Sigues al hombre de verde por los callejones del Begum Bazaar, vistos desde arriba. Avanzas solo.
   La multitud te empuja hacia la izquierda; mantén el dedo apretado (o la barra espaciadora) para empujar hacia la derecha.
   El callejón se estrecha y serpentea; los puestos sobresalen de las paredes. Si chocas, pierdes una vida.
   Meta: llegar al puesto de los atrapasueños. La versión anterior (carriles) está en respaldo/05-seguir-carriles.js. */
const CFG={dist:7400,speed:[205,305],lives:3,
  half:[125,70],          // mitad del ancho del callejón (al principio y al final)
  push:820, maxVx:240,    // aceleración lateral y velocidad lateral máxima
  bendLen:[460,280],      // largo de cada curva
  stallFrom:900, stallEvery:[620,380], stallW:.40,
  invuln:1.3, r:10};
const PY=520,STEP=10;
const ASK=B.T('crowd_questions',['Country?','Selfie?','Married?','Cricket?','Your name?','Photo, photo!','Which hotel?','Salary?','Brother!','Kids?','Tea?','Good price!']);
const TX={bump:B.T('bump',['Ouch!','Sorry, sorry!','Watch out!','Excuse me!','Oops!']),win:B.T('win','The green man stops in front of a stall full of dream catchers.'),lose:B.T('lose','You lost the green man in the crowd.')};
let cen,hal,stalls,people,pz,px,vx,lives,inv,waiting,trail,shake,bubbles,msg,msgT,petals,dead;
const k=z=>B.clamp(z/CFG.dist,0,1);
function build(){const N=Math.ceil((CFG.dist+1200)/STEP);cen=new Float32Array(N);hal=new Float32Array(N);
  let z=0,c0=B.W/2;
  while(z<CFG.dist+1200){const f=k(z),len=B.lerp(CFG.bendLen[0],CFG.bendLen[1],f),h=B.lerp(CFG.half[0],CFG.half[1],f);
    let c1=z<500?B.W/2:B.rnd(h+14,B.W-h-14);const maxD=len*.45;c1=B.clamp(c1,c0-maxD,c0+maxD);
    for(let s=0;s<len;s+=STEP){const i=Math.floor((z+s)/STEP);if(i>=N)break;const t=s/len,e=t*t*(3-2*t);cen[i]=c0+(c1-c0)*e;hal[i]=B.lerp(CFG.half[0],CFG.half[1],k(z+s))}
    z+=len;c0=c1}
  stalls=[];let sz=CFG.stallFrom,side=1;
  while(sz<CFG.dist-300){side=Math.random()<.7?-side:side;stalls.push({z:sz,side,len:B.rnd(38,58),kind:B.pick(['chai','fruit','cloth','cow','moto'])});sz+=B.lerp(CFG.stallEvery[0],CFG.stallEvery[1],k(sz))*B.rnd(.85,1.2)}
  people=[];for(let z2=300;z2<CFG.dist;z2+=B.rnd(160,320))people.push({z:z2,side:Math.random()<.5?-1:1,ask:B.pick(ASK),seed:Math.random(),said:false})}
const at=(arr,z)=>{const i=B.clamp(Math.floor(z/STEP),0,arr.length-2),f=(z-i*STEP)/STEP;return arr[i]+(arr[i+1]-arr[i])*f};
// el espacio libre en la altura z: [izquierda, derecha]
function freeAt(z){const c=at(cen,z),h=at(hal,z);let L=c-h,R=c+h;for(const s of stalls){if(z>=s.z&&z<=s.z+s.len){const w=2*h*CFG.stallW;if(s.side<0)L+=w;else R-=w}}return [L,R]}
const sy=z=>PY-(z-pz);
B.init({
  prize:'Dream catchers for Juan & María!',id:'05',kicker:'LEVEL 5',title:'FOLLOW THE GREEN MAN',short:'5 · FOLLOW THE GREEN MAN',song:'s1',
  goal:{touch:'The crowd pushes you left. HOLD to push right, LET GO to drift left. Don\'t hit the walls!',keys:'The crowd pushes you left. Hold SPACE to push right, let go to drift left. Don\'t hit the walls!'},
  tutorial:[],
  reset(){build();pz=0;px=B.W/2;vx=0;lives=CFG.lives;inv=0;waiting=true;trail=[];shake=0;bubbles=[];msg='';msgT=0;dead=false;
    petals=Array.from({length:26},()=>({x:Math.random()*B.W,z:Math.random()*900,c:B.pick(['#f2a03d','#e8c33a','#d64550'])}))},
  onDown(){waiting=false},
  onKey(k2){if(k2===' '||k2==='enter')waiting=false},
  update(dt){if(msgT>0)msgT-=dt;if(shake>0)shake-=dt;if(inv>0)inv-=dt;for(const b of bubbles)b.t-=dt;bubbles=bubbles.filter(b=>b.t>0);
    if(waiting)return;
    const hold=B.ptr.down||B.keys[' ']||B.keys['enter'];
    vx+=(hold?CFG.push:-CFG.push)*dt;vx=B.clamp(vx,-CFG.maxVx,CFG.maxVx);px+=vx*dt;
    const v=B.lerp(CFG.speed[0],CFG.speed[1],k(pz));pz+=v*dt;
    trail.push({x:px,z:pz});if(trail.length>40)trail.shift();
    // gente que pregunta desde las paredes
    for(const p of people)if(!p.said&&p.z-pz<300&&p.z>pz){p.said=true;const [L,R]=freeAt(p.z);bubbles.push({s:p.ask,z:p.z,x:p.side<0?Math.max(40,at(cen,p.z)-at(hal,p.z)+6):Math.min(B.W-40,at(cen,p.z)+at(hal,p.z)-6),t:1.6})}
    // choque
    const [L,R]=freeAt(pz);
    if(inv<=0&&(px-CFG.r<L||px+CFG.r>R)){lives--;inv=CFG.invuln;shake=.35;B.sfx('golpe',.7);B.vibrate(80);B.duck(.4,.6);
      msg=B.pick(TX.bump);msgT=1;px=(L+R)/2;vx=0;
      if(lives<=0){B.lose(TX.lose);return}}
    else if(px-CFG.r<L||px+CFG.r>R){px=B.clamp(px,L+CFG.r,R-CFG.r);vx*=-.3}
    if(pz>=CFG.dist){B.win(TX.win);return}},
  draw(){const c=B.ctx;c.save();if(shake>0)c.translate(B.rnd(-5,5),B.rnd(-4,4));
    // paredes: fachadas de tiendas
    c.fillStyle='#3b2b24';c.fillRect(0,0,B.W,B.H);
    const z0=pz-(B.H-PY)-40,z1=pz+PY+70;
    for(let z=Math.floor(z0/STEP)*STEP;z<z1;z+=STEP){const y=sy(z),cc=at(cen,z),h=at(hal,z);c.fillStyle='#8f8c86';c.fillRect(cc-h,y-STEP,2*h,STEP+1)}
    // empedrado
    c.fillStyle='rgba(0,0,0,.08)';for(let z=Math.floor(z0/40)*40;z<z1;z+=40){const y=sy(z),cc=at(cen,z),h=at(hal,z);for(let x=cc-h;x<cc+h;x+=30)c.fillRect(x+((z/40)%2)*15,y,2,2)}
    // bordes de las tiendas (toldos de colores)
    for(let z=Math.floor(z0/60)*60;z<z1;z+=60){const y=sy(z),cc=at(cen,z),h=at(hal,z),col=['#d64550','#f2b441','#3aa66f','#3b82c4','#9a5fc4'][Math.abs(Math.floor(z/60))%5];
      B.rr(cc-h-14,y-56,14,52,3,col);B.rr(cc+h,y-56,14,52,3,col)}
    // pétalos de caléndula
    for(const p of petals){const z=pz-150+((p.z-pz)%900+900)%900;const y=sy(z);if(y<0||y>B.H)continue;B.circ(p.x,y,2.5,p.c)}
    // puestos que sobresalen
    for(const s of stalls){const y=sy(s.z);if(y<-80||y>B.H+80)continue;const cc=at(cen,s.z),h=at(hal,s.z),w=2*h*CFG.stallW,x=s.side<0?cc-h:cc+h-w;drawStall(s,x,sy(s.z+s.len),w,s.len)}
    // el hombre de verde va delante, por el medio del espacio libre
    {const gz=pz+Math.min(170,CFG.dist-pz+40),[L,R]=freeAt(gz);drawMan((L+R)/2,sy(gz))}
    // rastro de pasos
    for(let i=0;i<trail.length;i+=3){const t=trail[i],y=sy(t.z);c.globalAlpha=i/trail.length*.5;B.circ(t.x,y,2.5,'#fff');c.globalAlpha=1}
    // tú
    if(!(inv>0&&Math.floor(B.time*12)%2)){B.ell(px,PY+14,11,4,'rgba(0,0,0,.3)');B.body(px,PY-6,.65,{step:Math.sin(B.time*12)});B.head(px,PY-14,28,{face:inv>0?'mueca':undefined})}
    for(const b of bubbles)B.bubble(b.s,b.x,sy(b.z)-10,{size:11,alpha:Math.min(1,b.t*2)});
    c.restore();
    // HUD
    const f=k(pz);B.rr(16,14,B.W-32,8,4,'rgba(0,0,0,.45)');B.rr(16,14,(B.W-32)*f,8,4,'#2e9a52');B.txt('Dream catchers',B.W-16,38,11,'#e9f2ff','800','right');
    for(let i=0;i<CFG.lives;i++){if(i<lives)B.head(24+i*22,40,20,{shadow:false});else B.ell(24+i*22,40,7,9,'#222')}
    if(msgT>0)B.txt(msg,B.W/2,PY-60,20,'#fff','900');
    if(waiting){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(0,150,B.W,120);B.txt(B.touch?'HOLD to push right':'Hold SPACE to push right',B.W/2,192,20,'#fff','900');
      B.txt('let go to drift left',B.W/2,222,16,'#ffe14d','800');B.ptxt(B.touch?'TOUCH TO GO':'PRESS SPACE TO GO',B.W/2,252,9,'#7ff6ff')}}
});
function drawStall(s,x,y,w,h){const c=B.ctx;
  if(s.kind==='cow'){B.rr(x,y,w,h,8,'#6b5a4a');const cx=x+w/2,cy=y+h/2;B.ell(cx,cy,Math.min(26,w/2-2),14,'#f3efe6');B.ell(cx-8,cy-2,8,6,'#4a3a30');B.circ(cx+Math.min(20,w/2-8),cy,8,'#f3efe6');return}
  if(s.kind==='moto'){B.rr(x,y,w,h,6,'#4b4d55');const cx=x+w/2,cy=y+h/2;B.rr(cx-6,cy-16,12,32,5,'#2a9d8f');B.circ(cx,cy-16,5,'#222');B.circ(cx,cy+16,5,'#222');return}
  const col={chai:'#8a5a3a',fruit:'#7a4a2a',cloth:'#5a2a4a'}[s.kind];B.rr(x,y,w,h,6,col);B.rr(x,y,w,8,3,['#d64550','#f2c94c','#2f9e8f'][Math.floor(s.z)%3]);
  if(s.kind==='fruit')for(let i=0;i<Math.floor(w/14);i++)B.circ(x+8+i*14,y+h/2+4,5,['#e9a23b','#d64550','#7ec36b'][i%3]);
  if(s.kind==='chai'){B.circ(x+w/2,y+h/2+3,8,'#c0c0c0');B.txt('CHAI',x+w/2,y+h-4,8,'#f2c94c','900')}
  if(s.kind==='cloth')for(let i=0;i<Math.floor(w/10);i++)B.rr(x+4+i*10,y+10,7,h-14,2,['#e07b39','#6c7ae0','#f2b441','#c0517a'][i%4])}
function drawMan(x,y){const bob=Math.sin(B.time*12)*2;
  B.ell(x,y+16,12,4,'rgba(0,0,0,.3)');B.rr(x-9,y-2+bob,7,16,3,'#8a7a55');B.rr(x+2,y-2-bob,7,16,3,'#8a7a55');
  B.rr(x-12,y-18,24,20,7,'#2e9a52');B.rr(x-12,y-11,24,4,0,'#f4f4f4');B.rr(x-12,y-4,24,4,0,'#f4f4f4');B.circ(x,y-24,9,'#a9714b');B.ell(x,y-29,10,6,'#d8cfa6')}
window.__G={CFG,freeAt,get pz(){return pz},get px(){return px},get vx(){return vx},get lives(){return lives},get waiting(){return waiting},set waiting(v){waiting=v},at:(z)=>at(cen,z)};
