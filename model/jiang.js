jQuery(function($){
 const cv=$('canvas')[0],ctx=cv.getContext('2d'),{sin,cos,PI}=Math;
 let angle=.43,rank=3,field=false,start=-2000,drag;
 const gold=0xe9ad50,jade=0x138b77,ink=0x172038,hair=0x1b1625,skin=0xffbf88,white=0xf1eee0,light=0x6affde;
 let frame;
 function draw(t){
 cancelAnimationFrame(frame);
 const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio,2);
 cv.width=w*d;cv.height=h*d;ctx.scale(d,d);
 const p=Math.min(1,(t-start)/840),hit=sin(p*PI)**3;
 const yaw=angle-hit*1.2,tilt=field?.83:.24,s=field?Math.min(w/7.6,h/9)/3.8:Math.min(w/5.7,h/6.35);
 const faces=[];
 function project([x,y,z]){
 let b=z*cos(yaw)-x*sin(yaw)+hit*.45;
 return [w/2+s*(x*cos(yaw)+z*sin(yaw)),h*.53+s*((2.45-y)*cos(tilt)+b*sin(tilt)),b*cos(tilt)+y*sin(tilt)]
 }
 function poly(points,fill,stroke){
 ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
 }
 const base=project([0,0,0]),r=field?s*2.13:s*1.85;
 for(let j=field?-6:0;j<=(field?6:0);j++)for(let i=field?-3:0;i<=(field?3:0);i++){
 let x=base[0]+(i+(j%2)*.5)*r*1.732,y=base[1]+j*r*1.5*sin(tilt);
 for(let k of [9,0])poly(Array.from({length:6},(_,a)=>[x+r*sin(a*PI/3),y+k+r*cos(a*PI/3)*sin(tilt)]),k?'#09161e':i||j?'#153838':'#24534f',i||j?'#38605b':'#d4b475')
 }
 ctx.fillStyle='#041218a0';ctx.beginPath();ctx.ellipse(base[0],base[1],s, s*.26,0,0,7);ctx.fill();
 // Tapered elliptical rings in local coordinates. Rotate each solid about its centre.
 function mesh(x,y,z,rx,ry,rz,c,a=0,top=.75,n=8,b=0){
 let rings=[[-1,.84],[-.65,1],[.56,top],[1,top*.73]].map(([v,m])=>Array.from({length:n},(_,i)=>{
 let u=(i+.5)*2*PI/n,X=rx*m*cos(u),Y=ry*v,Z=rz*m*sin(u),q=Y*cos(b)-Z*sin(b);
 return project([x+X*cos(a)-q*sin(a),y+X*sin(a)+q*cos(a),z+Z*cos(b)+Y*sin(b)])}));
 function face(f){
 let [l,m,o]=f,A=m[0]-l[0],B=m[1]-l[1],C=o[0]-l[0],D=o[1]-l[1];
 if(A*D-B*C>=0)return;
 let fct=.82+.21*(D-B)/Math.max(.01,Math.hypot(D-B,C-A))+.13*(l[2]+m[2]+o[2]-y*3*sin(tilt))/3;
 faces.push([f.reduce((a,v)=>a+v[2],0)/f.length,f,'rgb('+[16,8,0].map(k=>Math.min(255,Math.round((c>>k&255)*fct))).join(',')+')'])
 }
 rings.slice(1).forEach((row,k)=>row.forEach((v,i)=>{let j=(i+1)%n;face([rings[k][j],rings[k][i],v,row[j]])}));
 face(rings[0]);face(rings[3].reverse())
 }
 const trim=rank>1?gold:0x9b8871;
 mesh(0,2.35,0,.55,.58,.39,ink,0,1.32);
 for(let side of [-1,1]){
 let x=side;
 mesh(.44*x,.29,.16,.29,.26,.46,ink);
 mesh(.39*x,.87,0,.27,.6,.29,ink,x*.12,1.1);
 mesh(.42*x,.65,.03,.28,.06,.31,trim);
 mesh(.38*x,1,.23,.22,.28,.13,jade);
 mesh(.48*x,1.58,-.05,.33,.57,.45,jade,x*.29);
 for(let i=0;i<3;i++)mesh(.5*x,1.49+i*.19,.31,.235,.12,.12,i===0?trim:ink,x*.24);
 if(rank>1)mesh(.57*x,1.85,-.51,.54,1.12,.15,jade,x*.38,.46,8,.32);
 mesh(.76*x,2.42,0,.23,.49,.25,white,x*.34);
 mesh(.9*x,2.11,.27,.195,.34,.21,ink,x*.1,.95,8,-.85);
 mesh(.92*x,1.94,.57,.18,.19,.18,skin);
 for(let i=0;i<rank+1;i++)mesh(x*(.69+i*.036),2.61+i*.105,0,.39,.12,.42,i%2?trim:jade,x*.21);
 if(rank===3)mesh(.99*x,3.02,0,.13,.34,.17,gold,-x*.65,.03);
 }
 for(let i=0;i<4;i++)mesh(0,2.18+i*.17,.22,.49+i*.04,.13,.28,i===3?trim:jade,0,1.02);
 mesh(0,2,.03,.61,.13,.44,ink);mesh(0,2,.5,.18,.18,.07,trim,.785,1,4);
 mesh(0,2.95,0,.54,.16,.44,jade);
 mesh(0,3.56,-.13,.66,.69,.6,hair,0,.96,12);
 mesh(0,3.48,.18,.54,.54,.49,skin,0,1.1,12);
 for(let x of [-1,1]){
 mesh(.24*x,3.48,.637,.157,.046,.04,white,x*.12);
 mesh(.21*x,3.485,.677,.05,.064,.023,hair);
 mesh(.22*x,3.61,.647,.2,.036,.034,hair,x*.23);
 mesh(.475*x,3.64,.39,.115,.49,.16,hair,x*.25,1.5);
 mesh(.27*x,3.98,.46,.21,.4,.14,hair,-x*.79,1.45);
 }
 mesh(0,3.22,.601,.11,.015,.02,0x782f33);
 mesh(0,4.26,-.16,.32,.3,.33,hair);
 mesh(0,4.22,-.14,.35,.095,.37,trim);
 mesh(0,3.79,-.79,.24,.87,.23,hair,.32,.95,8,.6);
 if(rank===3)for(let x of [-1,1]){
 mesh(.25*x,4.34,.12,.085,.36,.08,gold,-x*.58,.15);
 mesh(.34*x,4.59,.11,.055,.21,.055,light,x*.1,.05)}
 // Spear pivots through the hand.
 const a=-.36-hit*1.4;
 function spear(offset,width,len,c,end=1){mesh(.92-offset*sin(a),1.94+offset*cos(a),.61,width,len,width,c,a,end)}
 spear(.48,.06,2.54,ink);spear(-1.92,.1,.16,trim);spear(2.63,.135,.22,trim);
 spear(3.18,.18,.54,rank===3?light:white,.01);spear(2.34,.15,.23,0xc03633,.48)
 faces.sort((a,b)=>a[0]-b[0]).forEach(([,f,c])=>poly(f,c,c));
 if(hit>.05){ctx.strokeStyle='rgba(125,255,221,'+hit+')';ctx.lineWidth=s*.09;ctx.beginPath();ctx.ellipse(w/2,h*.53,s*2.46,s*.84,-.33,0,PI*hit);ctx.stroke()}
 if(p<1)frame=requestAnimationFrame(draw)
 }
 const render=()=>draw(performance.now());
 $('#rank button').on('click',function(){rank=$(this).index()+1;$(this).attr('aria-pressed',true).siblings().attr('aria-pressed',false);render()});
 $('#field').on('click',function(){field=!field;$(this).attr('aria-pressed',field).text(field?'확대 보기':'전장 보기');render()});
 $('#attack').on('click',()=>{if(performance.now()-start>=840){start=performance.now();render()}});
 $('#turn').on('click',()=>{angle+=PI/4;render()});
 $(cv).on('pointerdown',e=>{drag=e.clientX;cv.setPointerCapture(e.originalEvent.pointerId)}).on('pointermove',e=>{if(drag!=null){angle+=(e.clientX-drag)*.018;drag=e.clientX;render()}}).on('lostpointercapture pointercancel',()=>drag=null).on('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){angle+=e.key==='ArrowLeft'?-.2:.2;render()}});
 $(window).on('resize',render);render()
});
