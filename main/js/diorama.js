// Orthographic mesh baker. Local axes are right, towards camera, up.
window.Diorama=(function($){
'use strict';
const cache=new Map(),{sin,cos,PI}=Math;
const gold=0xeab557,dark=0x232739,wood=0x945735,cream=0xffedbb,stone=0x838998;
function model(key,build){
 if(cache.has(key))return cache.get(key);
 const canvas=$('<canvas>')[0];canvas.width=canvas.height=192;
 const c=canvas.getContext('2d');c.setTransform(3,0,0,3,96,132);
 function paint(points,color){
  c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
  c.fillStyle=c.strokeStyle=color;c.lineWidth=.32;c.fill();c.stroke()
 }
 function solid(x,y,z,r,d,h,color,taper=.83,n=8,lean=0){
  const ring=(a,b)=>Array.from({length:n},(_,i)=>{
   const u=2*PI*(i+.5)/n;
   return [x+r*a*cos(u)+lean*b,(y+d*a*sin(u))*.56-z-h*b]
  });
  const bottom=ring(1,0),top=ring(taper,1);
  const tint=k=>'rgb('+[16,8,0].map(i=>Math.round((color>>i&255)*k)).join(',')+')';
  for(let i=0;i<n;i++){
   let j=(i+1)%n;
   if(bottom[i][0]>bottom[j][0])paint([bottom[i],bottom[j],top[j],top[i]],tint(.78-.23*cos(2*PI*(i+1)/n)))
  }
  paint(top,tint(1.12))
 }
 c.fillStyle='#0b182957';c.beginPath();c.ellipse(1,1,10,4,0,0,7);c.fill();
 build(solid,paint,c);
 if(cache.size>=384)cache.delete(cache.keys().next().value);
 cache.set(key,canvas);return canvas
}
function put(c,img,x,y,k=1){
 c.save();c.imageSmoothingEnabled=true;c.drawImage(img,x-32*k,y-44*k,64*k,64*k);c.restore()
}
function tile(c,t,season,region){
 let seed=t.r*127+Math.round(t.x);
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const winter=season==='겨울',fall=season==='가을';
 const grass=winter?0xb0c8d0:fall?0xb49956:season==='봄'?0x81a465:0x60935d;
 const leaf=winter?0xe1eeee:fall?0xe38339:0x58a54d;
 const kind=t.bridge?'bridge':t.trench?(t.flood?'flood':'trench'):t.base;
 const base=region==='building'?0xb19469:region==='spawn'?0x78958b:({water:0x328ab0,bridge:0x328ab0,flood:0x328ab0,swamp:0x796447,desert:0xe0b56d,bush:0x438253})[kind]||grass;
 const x=t.x,y=t.y;
 c.save();c.translate(x,y);
 function hex(r,dy,color){
  c.beginPath();for(let i=0;i<6;i++)c.lineTo(r*sin(i*PI/3),dy-r*cos(i*PI/3));c.closePath();c.fillStyle=color;c.fill()
 }
 hex(29.7,0,'#233e40');hex(29.2,-1,'#fff5bf');
 const g=c.createLinearGradient(-14,-24,14,24);
 g.addColorStop(0,'#'+base.toString(16));g.addColorStop(1,'#'+[16,8,0].map(i=>Math.floor((base>>i&255)*.79).toString(16).padStart(2,'0')).join(''));
 hex(28.7,-.3,g);c.clip();
 for(let i=0;i<33;i++){
  c.fillStyle=i%2?'#fffaca40':'#24392929';c.fillRect(rand()*56-28,rand()*60-30,rand()*(base===0x328ab0?11:4)+1,1.3)
 }
 c.restore();
 if(['plain','water','desert','swamp'].includes(kind))return;
 put(c,model([kind,season].join(),(s,p)=>{
  if(kind==='hill'){s(0,0,0,23,23,8,0x88745a,.77,6);s(0,0,8,18,18,3,grass,.9,6);s(-4,0,11,10,11,4,grass,.72,6)}
  if(kind==='rock')for(let [i,j,h] of [[-7,-5,16],[5,0,24],[-6,7,9],[13,8,7]])s(i,j,0,9,11,h,stone,.45,5,-3);
  if(kind==='tree'){s(0,0,0,4,4,17,wood);for(let [i,j,h] of [[0,-5,20],[-8,0,14],[8,1,16],[0,6,12]])s(i,j,h,11,13,10,leaf,.52,7)}
  if(kind==='bush')for(let i=0;i<13;i++)s(i*11%27-13,i-6,0,6,8,8+i%5, i%2?leaf:0x397443,.12,6,3);
  if(kind==='bridge')for(let i=-3;i<=3;i++)s(0,i*7,0,19,4.7,4,i%2?wood:0xd59c58,1,4);
  if(kind==='trench')s(0,0,0,21,8,1,0x352922);
  if(['trench','bridge','flood'].includes(kind))for(let i of [-1,1])for(let j=-2;j<=2;j++)s(kind==='bridge'?i*14:j*8,kind==='bridge'?j*10:i*10,0,5,5,7,wood,.9,4)
 }),x,y)
}
function structure(c,x,y,team,tier,type,wall){
 const flag=team?0xc64432:0x2581be;
 put(c,model(['house',team,tier,type,wall].join(),(s,p)=>{
  if(wall){
   if(wall==='목책'){for(let i=-24;i<=24;i+=6){s(i,0,0,3.6,5,14,wood);s(i,0,14,3,4,6,0xd09859,.04)}return}
   const mat=wall==='돌성벽'?stone:wood;
   s(0,0,0,36,13,14,mat,1,4);
   for(let i=-21;i<=21;i+=10)s(i,4,14,5,6,5,mat,1,4);
  }else{
   s(0,0,0,26,21,4,stone,1,4);
   s(0,0,4,21,17,12,0xdca969,1,4);s(0,13,9,6,1,10,dark,1,4);
   for(let i=0;i<(tier>=3?2:1);i++){
    const z=16+i*8;s(0,0,z,30-i*6,24-i*4,2,gold,.95,4);s(0,0,z+2,29-i*6,23-i*4,8,[0x886143,0x275566,0x623e39,0x264c72,0x503569,0x32765c][type]||dark,.33,4)
   }
  }
  s(-12,0,14,1,1,23,wood,1);p([[-12,-36],[1,-34],[-2,-30],[1,-26],[-12,-27]],flag);s(-12,0,37,2,2,3,gold,.1)
 }),x,y)
}
function actor(c,a,pose,size){
 const hash=Array.from(a.n||'兵').reduce((v,l)=>v+l.charCodeAt(0),0);
 const team=a.team,hero=a.f===6,star=a.star||1;
 const coat=team?0xe24a38:0x269ed8;
 const trim=hero||a.t>=4?gold:0xaac1ca;
 const armor=hero?[0x147e72,0x485890,0xa04c36,0x774195,0x32707b][hash%5]:[0xb48754,0x688298,0x475372,0x39704c,0x725999,0xece5c6][a.f]||stone;
 const mage=a.f===4||hero&&a.g>=2&&a.m>a.p;
 const mounted=a.f===2,elephant=/상병|코끼리/.test(a.n);
 put(c,model(['actor',a.n,team,star,pose,a.lord,a.disarmed].join(),(s,p)=>{
  let z=mounted?8:0;
  if(mounted){
   for(let i of [-1,1])s(i*7,0,0,3,4,9,dark,1);
   const hide=elephant?stone:0x80432b;
   s(0,0,6,elephant?19:14,13,10,hide);
   s(-12,4,10,7,8,elephant?10:14,hide,.78,8,-3);
   if(elephant){s(-17,8,3,3,4,14,stone,1);s(-12,11,10,2,2,8,cream,.1,6,-7)}
  }
  for(let i of [-1,1])s(i*4,0,pose===1&&i===1?3:0,3.2,4,8+z,dark);
  s(0,-4,z+3,12,7,20,coat,.58);
  s(0,0,z+6,9,7,9,armor,.67);s(0,0,z+14,7,6,2,trim,1);
  s(0,0,z+16,7,6,8,armor,1.25);
  for(let i of [-1,1]){
   s(i*9,2,z+13,3,4,9,coat,1.3);
   s(i*9,1,z+20,5,6,4,trim,.82);s(i*9,1,z+22,4.8,6,4,armor,.65);
   if(hero&&star>1)s(i*10,0,z+25,3,4,star*2,gold,.06,6,i*3)
  }
  s(0,0,z+24,6.6,7,8,team?0xf6b883:dark,1.14);
  if(team)p([[-5,-z-26],[-1,-z-25],[1,-z-25],[5,-z-26],[4,-z-24],[-4,-z-24]],dark);
  s(0,0,z+30,9,9,2,trim,.93);
  s(0,0,z+32,8,8,5,mage?dark:armor,mage?.93:.5);
  if(hero||a.t>1)s(0,0,z+36,3,3,mounted?2:5,a.lord?gold:coat,.52,6,hero?hash%7-3:0);
  if(a.lord||hero&&star===3)for(let i of [-1,1])s(5*i,0,34,2,3,8,gold,.06,6,i*4);
  if(a.disarmed)return;
  if(a.f===3||hero&&a.g>=2&&!mage){
   p([[11,-9],[20,-19],[14,-33],[17,-20]],trim);p([[11,-9],[14,-33],[13,-19]],cream)
  }else{
   const dx=pose===2?9:2;
   s(11,6,z+6,1.4,2,24,wood,1,6,dx);
   s(11+dx,6,z+30,mage||a.f===5?5:3,3,9,a.f===5?0x54ffbb:mage?0xbba3ff:cream,.07,6,dx*.3);
   s(11+dx,6,z+28,3,3,3,coat)
  }
 }),a.x,a.y,size/46)
}
return {actor,tile,structure}
})(jQuery);
