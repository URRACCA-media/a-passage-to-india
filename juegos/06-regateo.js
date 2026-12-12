/* ====== 06 · EL REGATEO (estilo Punch-Out) ======
   En Shilparamam, el vendedor te quiere vender mantas cada vez más hermosas y te las lanza.
   Esquívalas: si viene por la izquierda → desliza a la derecha; por la derecha → a la izquierda;
   si viene extendida de frente (a la altura de la cabeza) → desliza hacia abajo para agacharte.
   Cada vez que esquivas, tienes un momento para tocar y pagarle 1.000 rupias. Con 10.000 te llevas la manta de Juliette.
   Si una manta te alcanza, te va convenciendo (aparece su sonrisa encantadora). Con 4, te vende la de cabras esmaltadas en el Ganges.
   Desde la mitad del combate (CFG.rugFrom) Amir se agacha y lanza una alfombra rodando a tus pies: desliza hacia ARRIBA para saltar.
   TEXTOS PROVISIONALES: nombres de las mantas y frases del vendedor. */
const CFG={rugFrom:3,rugChance:0.55,pays:10,maxConv:4,tele:[0.85,0.52],fly:[0.42,0.3],idle:[0.75,0.55],payWin:1.1,doubleFrom:99,feintFrom:5,feint:0.18,doubleGap:0.45};
const MANTAS=B.T('blanket_names',['Cotton blanket','Rajasthani wool blanket','Benares silk shawl','Authentic pashmina','Pashmina with gold thread',
  'Cashmere hand-embroidered by seven grandmothers','Cashmere that belonged to a maharaja','Cashmere with blinking peacocks','Cashmere with elephants that wave at you']);
const FRASES=B.T('amir_lines',['Look at this beauty!','Special price, my friend!','Touch it! So soft!','Nobody else has this one!','My grandmother cried weaving it!','For you? Half price. Almost.']);
const PAL=[['#e8e0cc','#b7a98a'],['#c0873a','#8b2e3c'],['#2f6f6a','#f2c94c'],['#6b3f7a','#f08ab0'],['#b0482e','#f2c94c'],['#1f3a6b','#e8b84a'],['#7a1f2e','#f2c94c'],['#2f9e8f','#f2c94c'],['#c0517a','#ffd84a']];
const TX={kidding:B.T('just_kidding','Just kidding!'),win:B.T('win','10,000 rupees paid. Juliette\'s blanket is yours.'),lose:B.T('lose','He got you: you bought a cashmere blanket with enameled goats bathing in the Ganges.')};
let paid,conv,st,stT,atk,queue,n,pose,poseT,dodge,payT,msg,msgT,hurtT,faceT,bills,bob,shake,flyK,lastQ;
const prog=()=>paid/CFG.pays;
const L2=(a)=>B.lerp(a[0],a[1],prog());
function say(s,c,d){msg={s,c};msgT=d||1}
function nextAttack(){
  n++;const q=Math.min(MANTAS.length-1,Math.floor(n/2));
  const dir=paid>=CFG.rugFrom&&Math.random()<CFG.rugChance?'F':B.pick(['L','R','C']);
  atk={dir,q,name:MANTAS[q],feint:paid>=CFG.feintFrom&&Math.random()<CFG.feint};
  queue=(paid>=CFG.doubleFrom&&Math.random()<.35)?[{dir:B.pick(['L','R','C'].filter(d=>d!==dir)),q,name:MANTAS[q],feint:false}]:[];
  st='tele';stT=L2(CFG.tele);dodge=null;
}
function resolve(){
  const need={L:'right',R:'left',C:'down',F:'up'}[atk.dir];
  if(dodge===need){B.sfx('toque',.6,1.5);
    if(queue.length){atk=queue.shift();st='gap';stT=CFG.doubleGap;dodge=null;return}
    st='open';stT=CFG.payWin;say(B.touch?'TAP TO PAY 1,000!':'SPACE TO PAY 1,000!','#ffe08a',CFG.payWin)}
  else{conv++;hurtT=1;faceT=1.1;shake=.3;B.sfx('envuelve',.8);B.sfx('golpe',.4,.8);B.vibrate(60);say(B.pick(FRASES),'#ffb0d0',1.1);queue=[];
    if(conv>=CFG.maxConv){st='done';B.lose(TX.lose);return}
    st='idle';stT=1.1}
}
B.init({
  prize:'A blanket for Juliette!',id:'06',kicker:'LEVEL 6',title:'THE CHARMER',short:'6 · THE CHARMER',song:'s5',
  goal:{touch:'Dodge his blankets: swipe AWAY from them, DOWN to duck, UP to jump over a rug. Then tap to pay.',keys:'Dodge his blankets with the arrows: ← →, ↓ to duck, ↑ to jump. Then press SPACE to pay.'},
  tutorial:[{g:'right',text:{touch:'Blanket from the LEFT? Swipe RIGHT',keys:'Blanket from the LEFT? Press →'}},{g:'left',text:{touch:'Blanket from the RIGHT? Swipe LEFT',keys:'Blanket from the RIGHT? Press ←'}},
            {g:'down',text:{touch:'Blanket from the FRONT? Swipe DOWN to duck',keys:'Blanket from the FRONT? Press ↓ to duck'}},{g:'up',text:{touch:'Rug rolling at your FEET? Swipe UP to jump',keys:'Rug rolling at your FEET? Press ↑ to jump'}},{g:'tap',text:{touch:'After you dodge, TAP to pay 1,000 rupees',keys:'After you dodge, press SPACE to pay 1,000 rupees'}}],
  reset(){paid=0;conv=0;n=0;pose='c';poseT=0;dodge=null;payT=0;msg=null;msgT=0;hurtT=0;faceT=0;bills=[];bob=0;shake=0;flyK=0;queue=[];st='idle';stT=1.2;atk=null},
  onSwipe(d){pose=d==='left'?'l':d==='right'?'r':d==='up'?'u':'d';poseT=.75;if(st==='tele'||st==='fly')dodge=d},
  onTap(){if(st==='open'){paid++;bills.push({t:0});B.sfx('moneda',.7);B.sfx('bien',.4);say('Paid: '+(paid*1000).toLocaleString('en')+' rupees','#7be08a',.9);
      if(paid>=CFG.pays){st='done';B.win(TX.win);return}
      st='idle';stT=L2(CFG.idle)}},
  update(dt){
    bob+=dt;if(msgT>0)msgT-=dt;if(hurtT>0)hurtT-=dt;if(faceT>0)faceT-=dt;if(shake>0)shake-=dt;if(poseT>0){poseT-=dt;if(poseT<=0)pose='c'}
    for(const b of bills)b.t+=dt;bills=bills.filter(b=>b.t<.8);
    stT-=dt;
    if(st==='idle'&&stT<=0)nextAttack();
    else if(st==='gap'&&stT<=0){st='tele';stT=L2(CFG.tele)}
    else if(st==='tele'&&stT<=0){if(atk.feint){say(TX.kidding,'#ddd',.7);st='idle';stT=.5}else{st='fly';stT=L2(CFG.fly);flyK=0}}
    else if(st==='fly'){flyK=1-stT/L2(CFG.fly);if(stT<=0)resolve()}
    else if(st==='open'&&stT<=0){st='idle';stT=.35}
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
    B.txt('Paid',14,22,12,'#cde','800','left');
    for(let i=0;i<CFG.pays;i++){B.rr(14+i*22,30,18,11,2,i<paid?'#7fb069':'#2a3a2a')}
    B.txt((paid*1000).toLocaleString('en')+' / 10,000 ₹',B.W-14,22,13,'#fff','800','right');
    B.txt('Convinced',B.W-124,56,11,'#f8a','800','right');
    for(let i=0;i<CFG.maxConv;i++)B.rr(B.W-118+i*26,48,22,9,3,i<conv?'#e0508a':'#3a2433');
    if(st==='tele'&&atk&&!atk.feint||st==='tele'&&atk){B.rr(30,334,B.W-60,30,10,'rgba(0,0,0,.6)');B.txt(atk.name,B.W/2,354,13,'#ffe08a','800')}
    if(st==='open'){const a=.6+.4*Math.sin(B.time*16);c.globalAlpha=a;B.txt(B.touch?'TAP TO PAY!':'SPACE TO PAY!',B.W/2,400,26,'#ffe08a','900');c.globalAlpha=1}
    if(msgT>0&&msg&&st!=='open')B.txt(msg.s,B.W/2,400,18,msg.c,'900');
    if(st==='tele'&&atk){if(atk.dir==='C'){const a=.7+.3*Math.sin(B.time*14);c.globalAlpha=a;B.rr(40,560,B.W-80,44,12,'#7a1f2e');B.txt(B.touch?'FROM THE FRONT: SWIPE DOWN!':'FROM THE FRONT: PRESS ↓!',B.W/2,589,16,'#fff','900');c.globalAlpha=1}
      else if(atk.dir==='F'){const a=.7+.3*Math.sin(B.time*14);c.globalAlpha=a;B.rr(40,560,B.W-80,44,12,'#2f6f3a');B.txt(B.touch?'AT YOUR FEET: SWIPE UP!':'AT YOUR FEET: PRESS ↑!',B.W/2,589,16,'#fff','900');c.globalAlpha=1}
      else B.txt(atk.dir==='L'?(B.touch?'From the left: swipe RIGHT ▶':'From the left: press →'):(B.touch?'◀ From the right: swipe LEFT':'From the right: press ←'),B.W/2,B.H-20,14,'rgba(255,255,255,.8)','800')}
  }
});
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
window.__G={get st(){return st},get atk(){return atk},get paid(){return paid},get conv(){return conv},swipe:d=>B.g.onSwipe(d),tap:()=>B.g.onTap(),CFG};
