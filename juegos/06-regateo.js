/* ====== 06 · EL REGATEO (estilo Punch-Out) ======
   En Shilparamam, el vendedor te quiere vender mantas cada vez más hermosas y te las lanza.
   v3.5: una sola regla, ESQUIVAR. Una flecha grande dice hacia dónde deslizar (izquierda, derecha, abajo para agacharte,
   arriba para saltar la alfombra). Cada manta esquivada paga 1.000 rupias sola.
   La dificultad sube jugando: los primeros cuatro ataques son lentos y de un tipo cada uno; después Amir acelera,
   amaga y lanza dobles, y desde la mitad la flecha desaparece. Cada golpe te convence un poco (4 = pierdes) y SUBE EL PRECIO 1.000.
   TEXTOS PROVISIONALES: nombres de las mantas y frases del vendedor. */
const CFG={rugFrom:3,rugChance:0.35,pays:10,maxPrice:14,maxConv:4,tele:[0.8,0.42],fly:[0.42,0.26],idle:[0.7,0.3],guided:4,guidedTele:1.2,arrowUntil:0.5,doubleFrom:0.5,doubleChance:0.3,feintFrom:0.4,feint:0.12,doubleGap:0.4};
const MANTAS=B.T('blanket_names',['Cotton blanket','Rajasthani wool blanket','Benares silk shawl','Authentic pashmina','Pashmina with gold thread',
  'Cashmere hand-embroidered by seven grandmothers','Cashmere that belonged to a maharaja','Cashmere with blinking peacocks','Cashmere with elephants that wave at you']);
const FRASES=B.T('amir_lines',['Look at this beauty!','Special price, my friend!','Touch it! So soft!','Nobody else has this one!','My grandmother cried weaving it!','For you? Half price. Almost.']);
const PAL=[['#e8e0cc','#b7a98a'],['#c0873a','#8b2e3c'],['#2f6f6a','#f2c94c'],['#6b3f7a','#f08ab0'],['#b0482e','#f2c94c'],['#1f3a6b','#e8b84a'],['#7a1f2e','#f2c94c'],['#2f9e8f','#f2c94c'],['#c0517a','#ffd84a']];
const TX={pricy:B.T('price_up','Now it\'s {price}!'),paidMsg:B.T('paid','+1,000 ₹'),convinces:B.T('convinces','Amir convinces you'),kidding:B.T('just_kidding','Just kidding!'),win:B.T('win','10,000 rupees paid. Juliette\'s blanket is yours.'),lose:B.T('lose','He got you: you bought a cashmere blanket with enameled goats bathing in the Ganges.')};
let hist=[],lastFeint=false,target,paid,conv,st,stT,atk,queue,n,pose,poseT,dodge,payT,msg,msgT,hurtT,faceT,bills,bob,shake,flyK,lastQ;
const prog=()=>B.clamp(paid/target,0,1);
const fmt=x=>(x*1000).toLocaleString('en');
const guided=()=>n<=CFG.guided;   // los primeros ataques: lentos, uno de cada tipo
const L2=(a)=>B.lerp(a[0],a[1],prog());
function say(s,c,d){msg={s,c};msgT=d||1}
function nextAttack(){
  n++;const q=Math.min(MANTAS.length-1,Math.floor(n/2));
  let dir=guided()?['L','R','C','F'][n-1]:(paid>=CFG.rugFrom&&Math.random()<CFG.rugChance?'F':B.pick(['L','R','C']));
  // nunca el mismo ataque más de dos veces seguidas
  if(!guided()&&hist.length>=2&&hist[hist.length-1]===dir&&hist[hist.length-2]===dir)dir=B.pick(['L','R','C','F'].filter(d=>d!==dir));
  hist.push(dir);
  const feint=!guided()&&!lastFeint&&prog()>=CFG.feintFrom&&Math.random()<CFG.feint;lastFeint=feint;   // nunca dos amagos seguidos
  atk={dir,q,name:MANTAS[q],feint};
  queue=(!guided()&&prog()>=CFG.doubleFrom&&Math.random()<CFG.doubleChance)?[{dir:B.pick(['L','R','C'].filter(d=>d!==dir)),q,name:MANTAS[q],feint:false}]:[];
  st='tele';stT=guided()?CFG.guidedTele:L2(CFG.tele);dodge=null;
}
function resolve(){
  const need={L:'right',R:'left',C:'down',F:'up'}[atk.dir];
  if(dodge===need){B.sfx('toque',.6,1.5);
    // esquivaste: pagas 1.000 sin tocar nada
    paid++;bills.push({t:0});B.sfx('moneda',.7);say(TX.paidMsg,'#7be08a',.8);
    if(paid>=target){st='done';B.win(TX.win);return}
    if(queue.length){atk=queue.shift();hist.push(atk.dir);st='gap';stT=CFG.doubleGap;dodge=null;return}   // el doble también cuenta para no repetir
    st='idle';stT=guided()?.9:L2(CFG.idle)}
  else{conv++;hurtT=1;faceT=1.1;shake=.3;B.sfx('envuelve',.8);B.sfx('golpe',.4,.8);B.vibrate(60);queue=[];
    if(conv>=CFG.maxConv){st='done';B.lose(TX.lose);return}
    // te convenció un poco: el precio sube
    if(target<CFG.maxPrice){target++;say(B.fmt(TX.pricy,{price:fmt(target)}),'#ffb0d0',1.3)}else say(B.pick(FRASES),'#ffb0d0',1.1);
    st='idle';stT=1.1}
}
B.init({
  prize:'A blanket for Juliette!',id:'06',kicker:'LEVEL 6',title:'THE CHARMER',short:'6 · THE CHARMER',song:'s5',
  goal:{touch:'Swipe where the arrow points. Every blanket you dodge pays 1,000 rupees.',keys:'Press the arrow key the big arrow shows. Every blanket you dodge pays 1,000 rupees.'},
  tutorial:[],
  reset(){hist=[];lastFeint=false;target=CFG.pays;paid=0;conv=0;n=0;pose='c';poseT=0;dodge=null;payT=0;msg=null;msgT=0;hurtT=0;faceT=0;bills=[];bob=0;shake=0;flyK=0;queue=[];st='idle';stT=1.2;atk=null},
  onSwipe(d){pose=d==='left'?'l':d==='right'?'r':d==='up'?'u':'d';poseT=.75;if(st==='tele'||st==='fly')dodge=d},

  update(dt){
    bob+=dt;if(msgT>0)msgT-=dt;if(hurtT>0)hurtT-=dt;if(faceT>0)faceT-=dt;if(shake>0)shake-=dt;if(poseT>0){poseT-=dt;if(poseT<=0)pose='c'}
    for(const b of bills)b.t+=dt;bills=bills.filter(b=>b.t<.8);
    stT-=dt;
    if(st==='idle'&&stT<=0)nextAttack();
    else if(st==='gap'&&stT<=0){st='tele';stT=L2(CFG.tele)}
    else if(st==='tele'&&stT<=0){if(atk.feint){say(TX.kidding,'#ddd',.7);st='idle';stT=.5}else{st='fly';stT=L2(CFG.fly);flyK=0}}
    else if(st==='fly'){flyK=1-stT/L2(CFG.fly);if(stT<=0)resolve()}
  },
  draw(){
    const c=B.ctx;c.save();if(shake>0)c.translate(B.rnd(-5,5),B.rnd(-4,4));
    // tienda: telas colgadas
    c.fillStyle='#2a1f1c';c.fillRect(0,0,B.W,B.H);const cols=['#8b2e3c','#c0873a','#2f6f6a','#6b3f7a','#b0482e','#1f3a6b'];
    for(let i=0;i<6;i++){B.rr(i*60+2,64,56,250,8,cols[i]);for(let y=84;y<300;y+=24){c.fillStyle='rgba(255,255,255,.07)';c.fillRect(i*60+8,y,44,6)}}
    B.rr(0,312,B.W,12,0,'#3b2a22');c.fillStyle='#3a2a24';c.fillRect(0,324,B.W,B.H-324);
    drawVendor();
    // manta en vuelo
    if(st==='fly'&&atk)drawFlying(atk,flyK);
    drawPlayer();
    // billetes que vuelan hacia el vendedor
    for(const b of bills){const k=b.t/.8;B.rr(B.W/2-16+Math.sin(k*9)*10,500-k*300,32,16,3,'#7fb069');B.txt('₹',B.W/2+Math.sin(k*9)*10,512-k*300,11,'#163','900')}
    c.restore();
    // HUD
    c.fillStyle='rgba(0,0,0,.45)';c.fillRect(0,0,B.W,62);
    B.txt('PAID '+fmt(paid)+' / '+fmt(target)+' ₹',14,24,15,'#fff','800','left');
    {const w=(B.W-28)/target;for(let i=0;i<target;i++)B.rr(14+i*w,32,w-3,8,2,i<paid?'#7fb069':'#2a3a2a')}
    B.txt(TX.convinces+':',14,57,11,'#f8a','800','left');let hs='';for(let i=0;i<CFG.maxConv;i++)hs+=i<CFG.maxConv-conv?'♥':'♡';B.txt(hs,B.W-14,58,16,'#ff6fa0','900','right');
    if(st==='tele'&&atk&&!atk.feint||st==='tele'&&atk){B.rr(30,334,B.W-60,30,10,'rgba(0,0,0,.6)');B.txt(atk.name,B.W/2,354,13,'#ffe08a','800')}
    if(msgT>0&&msg)B.txt(msg.s,B.W/2,st==='tele'||st==='fly'?300:400,18,msg.c,'900');
    // la flecha: dice hacia dónde deslizar. En los primeros ataques y hasta la mitad del combate
    if((st==='tele'||st==='fly')&&atk&&!atk.feint&&(guided()||prog()<CFG.arrowUntil)){const d={L:'right',R:'left',C:'down',F:'up'}[atk.dir],a=.75+.25*Math.sin(B.time*14);
      c.globalAlpha=a;c.save();c.translate(B.W/2,404);c.scale(.62,.62);bigArrow(0,0,d);c.restore();c.globalAlpha=1;
      if(guided())B.txt({right:B.touch?'Swipe RIGHT':'Press →',left:B.touch?'Swipe LEFT':'Press ←',down:B.touch?'Swipe DOWN to duck':'Press ↓ to duck',up:B.touch?'Swipe UP to jump':'Press ↑ to jump'}[d],B.W/2,B.H-24,17,'#fff','900')}
  }
});
function bigArrow(x,y,d){const c=B.ctx,ang={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[d];c.save();c.translate(x,y);c.rotate(ang);
  c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.moveTo(-58,-20);c.lineTo(8,-20);c.lineTo(8,-46);c.lineTo(62,4);c.lineTo(8,54);c.lineTo(8,28);c.lineTo(-58,28);c.closePath();c.fill();
  c.fillStyle='#ffe14d';c.strokeStyle='#5a1bd6';c.lineWidth=4;c.beginPath();c.moveTo(-60,-24);c.lineTo(6,-24);c.lineTo(6,-50);c.lineTo(60,0);c.lineTo(6,50);c.lineTo(6,24);c.lineTo(-60,24);c.closePath();c.fill();c.stroke();c.restore()}
function mantaShape(x,y,w,h,q,rot){
  const c=B.ctx,p=PAL[q];c.save();c.translate(x,y);if(rot)c.rotate(rot);
  B.rr(-w/2,-h/2,w,h,6,p[0]);
  c.fillStyle=p[1];for(let k=-w/2+8;k<w/2-4;k+=Math.max(8,22-q*2))c.fillRect(k,-h/2,3,h);
  if(q>=3){for(let k=0;k<q;k++){B.circ(-w/2+10+((k*37)%(w-20)),-h/2+8+((k*23)%(h-16)),3+q*.3,p[1])}}
  if(q>=5){c.globalAlpha=.6+.4*Math.sin(B.time*10);for(let k=0;k<q*2;k++)B.circ(-w/2+((k*53)%w),-h/2+((k*29)%h),1.6,'#fff8c0');c.globalAlpha=1}
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.beginPath();c.roundRect(-w/2,-h/2,w,h,6);c.stroke();
  for(let k=-w/2+4;k<w/2;k+=7){B.rr(k,h/2,3,6,1,p[1])}
  c.restore();
}
// alfombra enrollada que rueda por el suelo hacia tus pies; se desenrolla un poco al acercarse
function drawRug(x,y,k){const c=B.ctx,w=90+150*k,r=10+8*k;c.save();c.translate(x,y);
  B.ell(0,r+4,w/2,5,'rgba(0,0,0,.3)');B.rr(-w/2,-r,w,2*r,r,'#8b2e3c');c.fillStyle='#f2c94c';for(let i=-w/2+10;i<w/2-6;i+=16)c.fillRect(i,-r,4,2*r);
  const a=B.time*14;for(const sd of [-1,1]){B.circ(sd*w/2,0,r,'#6a1e2c');c.strokeStyle='#f2c94c';c.lineWidth=2;c.beginPath();c.arc(sd*w/2,0,r*.6,a,a+4.5);c.stroke()}c.restore()}
function drawVendor(){
  const c=B.ctx,cx=B.W/2,by=Math.sin(bob*3)*3+(st==='open'?6:0)+((st==='tele'||st==='fly')&&atk&&atk.dir==='F'?26:0),tele=st==='tele'&&atk,open=st==='open';
  B.rr(cx-70,190+by,140,140,26,'#f1eadb');B.rr(cx-70,190+by,40,140,20,'#b83a33');B.rr(cx+30,190+by,40,140,20,'#b83a33');for(let k=0;k<4;k++)B.circ(cx,212+k*22+by,3,'#c9a24a');
  const hy=150+by;
  if(faceT>0){B.sticker('vendedor',cx,hy,104,{rot:Math.sin(B.time*6)*.06});c.globalAlpha=.8;for(let k=0;k<5;k++){const a=B.time*4+k*1.3;B.txt('✦',cx+Math.cos(a)*62,hy+Math.sin(a)*48,16,'#ffe8a0','900')}c.globalAlpha=1}
  else{c.save();c.translate(cx,hy);if(open)c.rotate(-.12);
    B.circ(0,0,44,'#b9825a');B.rr(-32,10,64,38,18,'#2a2220');B.circ(0,6,28,'#b9825a');B.rr(-28,20,56,32,16,'#2a2220');B.rr(-10,26,20,5,3,'#b9825a');
    B.ell(-15,-6,8,open?3:7,'#fff');B.ell(15,-6,8,open?3:7,'#fff');B.circ(-15,-5,3,'#222');B.circ(15,-5,3,'#222');B.rr(-24,-18,18,4,2,'#2a2220');B.rr(6,-18,18,4,2,'#2a2220');
    B.ell(0,-32,42,13,'#f1eadb');c.restore()}
  // manos con la manta del aviso
  const hand=(side,up)=>{let x=cx+side*92,y=250+by;if(up){y-=44;x+=side*10}B.rr(x-16,y-6,32,18,9,'#b9825a');return [x,y]};
  const l=hand(-1,tele&&atk.dir==='L'),r=hand(1,tele&&atk.dir==='R');
  if(tele){const sh=Math.sin(B.time*30)*2;
    if(atk.dir==='L'){B.circ(l[0],l[1]-20,34,'rgba(255,230,120,.25)');mantaShape(l[0]+sh,l[1]-26,62,42,atk.q,-.3)}
    if(atk.dir==='R'){B.circ(r[0],r[1]-20,34,'rgba(255,230,120,.25)');mantaShape(r[0]+sh,r[1]-26,62,42,atk.q,.3)}
    if(atk.dir==='C'){mantaShape(cx,98+by+sh,250,50,atk.q,0)}
    if(atk.dir==='F'){drawRug(cx+sh,318,0)}}
}
function drawFlying(a,k){
  const e=k*k;
  if(a.dir==='F'){drawRug(B.W/2,318+(570-318)*e,k)}
  else if(a.dir==='C'){const y=98+(470-98)*e,s=1+.25*e;mantaShape(B.W/2,y,250*s,50*s,a.q,0)}
  else{const side=a.dir==='L'?-1:1,sx=B.W/2+side*92,sy=220,ex=B.W/2,ey=470;mantaShape(sx+(ex-sx)*e,sy+(ey-sy)*e,62+50*e,42+30*e,a.q,side*(.3+e*2))}
}
function drawPlayer(){
  let x=B.W/2,y=500,sq=1;
  if(pose==='l')x-=96;else if(pose==='r')x+=96;else if(pose==='d'){y+=34;sq=.7}else if(pose==='u'){y-=70-Math.abs(Math.sin(B.time*5))*8}
  const c=B.ctx;B.ell(x,y+60,40,8,'rgba(0,0,0,.3)');
  c.save();c.translate(x,y);c.scale(1,sq);B.body(0,6,1.9);c.restore();
  B.head(x,y-(pose==='d'?6:22),66,{face:hurtT>0?'mueca':undefined});
  if(hurtT>0){mantaShape(x,y+10,110,70,Math.min(8,Math.floor(n/2)),Math.sin(B.time*8)*.1)}
}
window.__G={get target(){return target},get n(){return n},get st(){return st},get atk(){return atk},get paid(){return paid},get conv(){return conv},swipe:d=>B.g.onSwipe(d),CFG};
