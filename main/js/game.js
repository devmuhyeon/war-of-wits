$(function(){
'use strict';
const {U,H,F}=DB,units=Object.values(U),heroes=Object.values(H),$field=$('#field'),screen=$('#screen')[0],mini=$('#mini')[0],dlg=$('dialog')[0],land=document.createElement('canvas'),W=384,scale=19,blue='#48d3ff',red='#ff6955',colors=[blue,red],clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),pick=a=>a[Math.floor(Math.random()*a.length)],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)/scale,all=(a,b)=>a.filter(b),fmt=x=>Math.floor(x),costs=[120,200,320],bonus=[0,4,9,16];
const jadeIcon=(cls='jade_amount_icon')=>'<img class="'+cls+'" src="image/resource/jade-token.png" alt="" width="128" height="187">';
const jadeAmount=n=>'<span class="jade_amount">'+jadeIcon()+'<span>옥패 '+Number(n).toLocaleString('ko-KR')+'</span></span>';
let map=STORY.battlefield(),L=map.length,mid=L/2,base=[L-410,410],positions=[];
function configureMap(st){
 map=st?st.map:STORY.battlefield();L=map.length;mid=L/2;base=[L-410,410];
 positions=[0,1].map(j=>[{n:'본성',y:base[j],hp:16000},...map.defenses.map(d=>({n:d.name,y:mid+(j?-1:1)*(mid-410)*d.at,hp:d.hp}))]);
 $('#screen').attr('aria-label',map.size+' 전장. '+map.path+'. 위아래로 밀거나 전장 메뉴로 이동하세요.');
 $('#center').attr('aria-label','중앙 요충지로 이동');
 $('#mini').attr('aria-label',map.size+' 전장 미니맵 이동');
}
let mode='lobby',stage=null,season='봄',wind=0,windNext=270,settled=false;
const WAVE=8,LIMIT=2100,PREP=5;
let prepareRemaining=PREP,acc=0,enemyRecoveryGold=0,recoveryTotal=[0,0];
let C,cam=0,vh,vw,zoom,follow=false,rng=733,time,gold,wave,next,unitsOn,forts,plots,enemy,go,over,speed,market,stop,slots,tickets,owner,zones,fx,deck,seq,faction='촉',panel='',lastView=0,frame=0;
const random=()=>((rng=rng*16807%2147483647)/2147483647),R=n=>fmt(random()*n),rect=(x,y,w,h,c)=>{C.fillStyle=c;C.fillRect(fmt(x),fmt(y),Math.ceil(w),Math.ceil(h))};
function oval(x,y,w,h,c){C.fillStyle=c;C.beginPath();C.ellipse(x,y,w,h,0,0,7);C.fill()}
function poly(c,...a){C.fillStyle=c;C.beginPath();for(let i=0;i<a.length;i+=2)C.lineTo(a[i],a[i+1]);C.closePath();C.fill()}
function line(x,y,a,b,c,w=1){C.strokeStyle=c;C.lineWidth=w;C.beginPath();C.moveTo(x,y);C.lineTo(a,b);C.stroke()}
function label(t,x,y,col='#fff2c5',size=13){if(level>1)size=Math.max(7,size*1.35/level);C.font='700 '+size+'px "Pretendard GOV Variable", "Pretendard GOV", sans-serif';C.textAlign='center';C.lineWidth=level>1?1.8:3;C.strokeStyle='#142223';C.strokeText(t,x,y);C.fillStyle=col;C.fillText(t,x,y)}
function tree(x,y,k){
 C.save();C.translate(x,y);C.scale(k,k);
 oval(2,1,15,6,'#173e3080');rect(-3,-17,6,18,'#503d27');rect(-2,-13,2,13,'#947040');
 const p=season==='겨울'?['#46616a','#6b8990','#b0c7cb','#e3f1f0']:season==='가을'?['#78401e','#ac5726','#d8822a','#f9ba49']:season==='봄'?['#375638','#598450','#78a85c','#dfb5ae']:['#113e34','#1e5940','#398048','#72a749'];
 for(let j=0;j<3;j++){let s=17-j*3,Y=-6-j*9;poly(p[0],-s,Y,0,Y-24,s,Y,5,Y+3,-6,Y+3);poly(p[1],-s,Y-3,0,Y-25,s-1,Y-3,1,Y);poly(p[2],-s,Y-4,0,Y-25,3,Y-8,-4,Y-10,-7,Y-5);for(let m=0;m<9;m++)rect(R(s)-s*.78,Y-R(7)-6,3,2,p[2+R(2)])}C.restore()
}
function flag(x,y,team,h=34){rect(x,y-h,2,h,'#49301e');rect(x-1,y-h-2,4,4,'#ffdf7f');let z=y-h+3;poly(team?'#b42e21':'#0e5379',x+2,z,x+18,z+2,x+14,z+10,x+18,z+18,x+2,z+15);rect(x+3,z+1,12,2,colors[team]);poly('#ffe494',x+6,z+8,x+9,z+5,x+12,z+8,x+9,z+12)}
function roof(x,y,w,c,a){
 let b=w/2,h=Math.ceil(w*.21);
 poly('#372726',x-b-2,y-4,x-b+5,y+4,x+b-5,y+4,x+b+2,y-4,x,y-14);
 poly(c,x-b,y-5,x-b+7,y-4,x-b*.46,y-h,x+b*.46,y-h,x+b-7,y-4,x+b,y-5,x+b-5,y,x-b+5,y);
 for(let i=-b+6;i<b-4;i+=4)line(x+i*.5,y-h+2,x+i,y-2,a,1.5);
 rect(x-b*.46,y-h-1,b*.92,3,'#202e32');rect(x-b*.46,y-h-2,b*.92,1,'#f7ce78');rect(x-b+5,y-1,w-10,2,a);
 for(let i of [-1,1]){rect(x+i*(b-1)-1,y-7,3,4,'#f7c361');rect(x+i*b*.46-1,y-h-4,3,4,'#ffda78')}
}
function house(x,y,type,t,team=0){
 let w=type==8?78:38+t*3,h=type==8?25:16,b=w/2;
 let pal=[['#a15b28','#ecad58'],['#294257','#62849a'],['#733829','#ca6941'],['#18635d','#55a78c'],['#583c60','#9c76a7'],['#32664a','#72b879'],['#953c20','#e79537'],['#653b25','#eeae45'],['#1f4351','#60a0a7']][type];
 if(team)pal=['#7a2923','#d7633d'];
 oval(x+3,y+1,b+7,7,'#44342466');rect(x-b-2,y-3,w+4,6,'#514138');rect(x-b-2,y-4,w+4,4,'#d0b788');
 for(let i=0;i<(type==8?2:type==7?2:1);i++){
 let Y=y-i*(h+4),B=b-i*6;
 rect(x-B+3,Y-h-3,B*2-6,h,'#623524');rect(x-B+5,Y-h+1,B*2-10,h-6,'#db9d55');
 for(let j=-B+6;j<B-3;j+=7){rect(x+j,Y-h,3,h-3,'#8c3922');rect(x+j,Y-h+3,5,5,'#332e29');rect(x+j,Y-h+3,4,2,'#ffd675')}
 rect(x-6,Y-h+3,12,h-5,'#362824');rect(x-1,Y-h+4,2,h-7,'#905029');
 roof(x,Y-h-1,B*2+8,...pal);
 }
 rect(x-9,y-3,18,3,'#8b7961');rect(x-11,y,22,2,'#ebc994');
 if(type==6){for(let j=-2;j<=2;j++)rect(x+j*6-3,y-13,6,5,j%2?'#e34729':'#fff1a2')}
 if(type==1||type==8||type==7)flag(x-b-2,y-1,team,type==8?64:36);
 if(type==5){rect(x-5,y-12,10,3,'#fcdf8f');rect(x-1,y-15,3,10,'#fcdf8f')}
 if(type==3){oval(x+b,y-6,6,7,'#fff2b1');oval(x+b,y-6,4,5,'#bb3725');oval(x+b,y-6,2,2,'#ffd76d')}
 if(type==2){for(let i=0;i<5;i++)rect(x+b-9+4*i,y-10,2,13,'#634324');rect(x+b-10,y-6,21,3,'#ae7944')}
}
function terrain(){
 land.width=800;land.height=L;C=land.getContext('2d');C.translate(208,0);rect(-208,0,800,L,({'봄':'#9ab969','여름':'#6d984e','가을':'#bf9656','겨울':'#d2dedc'})[season]);
 for(let i=0;i<7500;i++)oval(R(800)-208,R(L),R(19)+3,R(9)+2,['#afbd603b','#3c834333','#f5d5702b'][R(3)]);
 for(let y=0;y<L;y+=3){let d=59+Math.sin(y*.026)*7+R(8),a=192+Math.sin(y*.014)*15;rect(a-d-10,y,d*2+20,4,'#a7b35e');rect(a-d,y,d*2,4,'#c5aa62');rect(a-d+8,y,d*2-16,4,'#d4b675')}
 for(let y of [0,L-345]){rect(26,y,332,345,'#a6b45c');for(let j=0;j<400;j++)oval(52+R(280),y+R(335),12+R(20),7+R(9),'#dbba6a75')}
 for(let i=0;i<24000;i++){let x=R(800)-208,y=R(L);rect(x,y,R(5)+1,2,['#ffedaa57','#44462026','#fdeb8944'][R(3)]);if(Math.abs(x-192)>94&&y>base[1]-20&&y<base[0]+20&&R(5)==1){rect(x,y,2,5,'#538a3b');rect(x-2,y+2,2,2,'#376d36');if(R(2))rect(x,y,3,2,'#ffdd71')}}
 for(let y=0;y<L+30;y+=6)for(let side of [-1,1]){
 let edge=(y<base[1]-20||y>base[0]+30)?174:124+Math.sin(y*.039)*18;
 for(let j=0;j<4;j++)tree(192+side*(edge+R(230)),y,.65+random()*.9)}
 for(let y of [mid, ...base]){
 let r=y==mid?45:21;
 for(let j=-r;j<r;j+=2){let off=Math.sin(j/7)*2;rect(-208,y+j,800,3,Math.abs(j)>r-5?'#b5d9ab':Math.abs(j)>r-10?'#4fa89e':'#368498');for(let i=0;i<30;i++)rect(R(800)-208,y+j+off,R(15),1,'#9ce1c965')}
 for(let j=-r-7;j<r+7;j+=6){rect(120,y+j,144,6,'#5d4134');rect(121,y+j,142,5,'#b78350');rect(122,y+j,139,1,'#e7b568')}
 for(let x of [121,260]){rect(x,y-r-7,4,r*2+14,'#704332');for(let j=-r;j<=r;j+=15){rect(x-2,y+j-6,8,12,'#79452b');rect(x-2,y+j-6,8,4,'#d3a761')}}
 }
 for(let team of [0,1])for(let {y,n} of positions[team]){
 let big=n==='본성',width=big?200:n==='경계지'?75:113;
 for(let d of [-1,1]){
 for(let j=32;j<width;j+=14){let x=192+d*j-7;rect(x,y-26,14,34,'#484843');for(let i=0;i<4;i++){rect(x,y-23+i*7,13,6,i%2?'#75736a':'#85857a');rect(x,y-23+i*7,13,1,'#a6a594')}rect(x,y-31,9,9,'#a2a08e');rect(x,y-31,9,2,'#ddd0a8')}
 house(192+d*(width-39),y,1,2,team);flag(192+d*(width-65),y,team,56)}
 house(192,y+5,big?8:1,big?4:n==='경계지'?1:4,team);rect(179,y-12,26,21,'#302521');oval(192,y-12,13,7,'#302521');rect(183,y-12,18,21,'#773b22');rect(191,y-12,2,21,'#432211');
 }
}
function init(){
 time=0;wave=0;next=0;speed=1;go=false;prepareRemaining=PREP;acc=0;over=false;settled=false;wind=R(8);windNext=270;gold=520;enemyRecoveryGold=0;recoveryTotal=[0,0];market=stop=slots=tickets=seq=0;owner=-1;zones=[];fx=[];unitsOn=[];forts=[];plots=Array(16).fill(null);enemy=Array(16).fill(null);deck=mode==='practice'?'유비 관우 장비 제갈량 조조 주유 맹획 화타'.split(' '):PROG.state.deck.filter(n=>!stage||stage.availableHeroes.includes(n));
 for(let j of [0,1]){
 for(let pos of positions[j]){let h=pos.hp;if(j&&stage)h*=stage.enemyFortScale;forts.push({n:pos.n,x:192,y:pos.y,h,hp:h,d:26,r:24,team:j,fort:true,f:9,cd:1})}
 const initialUnits=stage?(j?stage.enemyUnits:stage.playerUnits):['징집병','투석병','농민'];
 for(let [k,n] of initialUnits.entries()){let i=[1,2,4][k];(j?enemy:plots)[i]={...U[n],paid:U[n].cost}}
 }
 $('#speed').prop('disabled',mode!=='lobby').text('1×').attr('aria-label','전투 속도 1배');$('#battle_stage').prop('hidden',!stage).text(stage?STORY.stageCode(stage)+' · '+stage.chapter:'');$('#toast').stop(true,true).hide();home();hud()
}
function spawn(u,team,x,y){
 let a={...u,yHeal:u.y,team,id:++seq,hp:u.h,x,y,star:1,cd:u.c,hits:0,cast:[0,0,0,0],power:0,weak:0,guard:0,buffs:{},shield:0,until:0,stun:0};
 unitsOn.push(a);return a
}
function army(j){return unitsOn.filter(a=>a.team===j&&a.hp>0)}
function leaders(j){return army(j).filter(a=>a.f===6)}
function income(){return (7+bonus[market]+(owner===0?3:0))*(1+Math.min(.24,leaders(0).reduce((n,x)=>n+x.w*.00045,0)))}
function summon(n,j){
 let old=leaders(j).find(a=>a.n===n);
 if(old){if(old.star>=3)return;old.star++;old.h+=Math.round(H[n].h*.22);old.hp=Math.min(old.h,old.hp+Math.round(H[n].h*.22));old.p*=1.13;old.m*=1.13}
 else spawn(j===0&&mode==='story'&&PROG.state.ex[n]&&(PROG.state.variants[n]||!PROG.state.cards[n])?PROG.variant(n):H[n],j,192,base[j]+(j?42:-42))
}
function prepare(dt){
 if(go||over)return;prepareRemaining=Math.max(0,prepareRemaining-dt);
 if(prepareRemaining<=.00001){prepareRemaining=0;go=true;send();$('#speed').prop('disabled',false);toast('1차 웨이브 출격');hud()}
}
function spendRecovery(){
 const action=RECOVERY.plan({units,buildings:enemy,budget:enemyRecoveryGold,opponents:army(0),families:stage?stage.families:[0,1,2,3,4,5],maxTier:stage?stage.unitTier:4,faction:stage?stage.f:null,leaders:leaders(1)});
 if(!action)return;
 enemyRecoveryGold-=action.unit.cost;
 enemy[action.index]={...action.unit};
}
function send(){
 wave++;next=wave*WAVE;
 const reinforcements=stage?stage.reinforcementFamilies:[2,1,4,5,3,2,1];
 if(reinforcements.length&&wave%4===0&&wave<=28){let k=reinforcements[(wave/4-1)%reinforcements.length];let ix=enemy.findIndex(u=>!u);if(ix>=0)enemy[ix]={...units.find(u=>u.f===k&&u.t===1)}}
 if(wave%3===0){let b=enemy.filter(x=>x&&x.t<(stage?stage.unitTier:4)).sort((x,y)=>x.t-y.t)[0];if(b){let up=units.find(u=>u.f==b.f&&u.t==b.t+1&&(u.t<4||u.a=='공통'||(stage?u.a===stage.f:leaders(1).some(a=>a.a==u.a))));if(up&&(up.t<4||leaders(1).length))Object.assign(b,up)}}
 if(stage){if(stage.n&&wave===2)summon(stage.n,1)}
 else if(wave%5===0&&leaders(1).length<4){const pool=['여포','조조','장료','손책','육손','강유','축융'].filter(n=>!leaders(1).some(a=>a.n===n));if(pool.length)summon(pick(pool),1)}
 if(enemyRecoveryGold>0)spendRecovery();
 for(let j of [0,1]){let count=army(j).filter(x=>x.f<6).length,ix=0;
 for(let u of (j?enemy:plots))if(u&&u.f<6)for(let i=0;i<u.k&&count<map.cap;i++){
 let x=192+(ix%10-4.5)*15;
 spawn(u,j,x,base[j]+(j?1:-1)*(52-(fmt(ix/10)%6)*6));count++;ix++
 }}
}
function hit(a,b){
 let p=a.p,m=a.m,d=b.d,r=b.r,n=a.n,k=a.hits;
 if(b.fort)return Math.max(p,m)*.68;
 if(n=='함진'&&k%3==0)d*=.8;if(n=='상병'&&k%3==0)d*=.75;if(n=='비웅군')d*=.91;if(n=='위무강노')d*=.88;if(n=='교사위')r*=.88;
 if(k==1)p*=({산적:1.2,서량기:1.12,사성영:1.12,정예기병:1.1,오환돌기:b.f==3?1.18:1,해번병:b.g>a.g?1.15:1,무위영:b.f==2?1.2:1}[n]||1);
 if(k<3&&['단양병','백마의종'].includes(n))p*=1.1;
 if(k>=4){if(n=='청주병')p*=1.05;if(n=='정예궁병')p*=1.03;if(n=='남만술사')m*=1.07}
 if(k%4==0){if(n=='정예창병')p*=1.1;if(n=='무당비군')p*=1.12;if(n=='유생')m*=1.1}
 if(k%3==0){if(['월기','연노사'].includes(n))p*=1.1;if(n=='산월독궁')m*=1.25;if(n=='태평도사')m*=1.15}
 if(b.d>b.r){if(n=='금범비궁')m*=1.09;if(n=='강동수재')m*=1.06}
 if(a.f===6){if(m>p)p=0;else m=0}
 p*=100/(100+d);m*=100/(100+r*(1-(b.magicWeak||0)));
 if(b.n=='등갑')p=Math.max(0,p-3);
 if(b.n=='자경대')p*=.97;if(a.f==3&&['호표기','백이병'].includes(b.n))p*=.95;if(['기문사','강동철기'].includes(b.n))m*=.96;
 let cover=1;
 if((a.f==4&&b.f==1)||(a.f==3&&b.f==2)){
 let mates=0;
 for(let x of unitsOn)if(x!==b&&x.team===b.team&&x.f===b.f&&x.hp>0&&Math.abs(x.y-b.y)<95&&dist(x,b)<=5&&++mates>=5)break;
 cover-=mates*(a.f==4?.09:.028)
 }return (p+m)*cover*({'31':1.35,'12':1.35,'23':1.55,'13':.85,'21':.85,'32':.75,'14':1.25,'42':1.25,'41':.9,'24':.9}[String(a.f)+b.f]||1)*(a.z&&Math.random()<a.z*.0012?1.5:1)
}
function damage(a,b,val){
 if(b.hp<=0)return;
 if(!b.fort&&b.z&&Math.random()<b.z*.0006)return;
 val*=(1+(a.power||0)-(a.weak||0))*(1-(b.guard||0));
 let block=Math.min(val,b.shield||0);b.shield=(b.shield||0)-block;b.hp-=val-block;b.flash=time+.12;
 if(b.fort&&b.hp<=0){const amount=RECOVERY.award(b);if(amount){recoveryTotal[b.team]+=amount;if(b.team===0)gold+=amount;else enemyRecoveryGold+=amount;toast((b.team?'적군':'아군')+' '+b.n+' 함락 · 복구 골드 +'+amount);effect(b,b,'#ffe68c','복구 +'+amount)}}
}
function effect(a,b,color,msg=''){if(fx.length<140)fx.push({x:a.x,y:a.y,X:b.x,Y:b.y,color,msg,end:time+(msg?.95:.23)})}
function nearby(arr,a,r,k=999,includeHidden=false){return arr.filter(x=>x.hp>0&&(includeHidden||!(x.hiddenUntil>time&&x.team!==a.team))&&dist(x,a)<=r).sort((x,y)=>dist(x,a)-dist(y,a)||x.id-y.id).slice(0,k)}
function buff(x,q,v,sec){if(sec&&(!(x.buffs[q]?.[1]>time)||x.buffs[q][0]<=v))x.buffs[q]=[v,time+sec];x[q]=Math.max(x[q],v/100)}
function coeff(a,mag){return (mag?a.m:a.p)*(.65+(mag?a.j:a.b)*.0035+a.z*.0015)}
function cast(a,fr,en){
 if(a.stun>time||a.hiddenUntil>time)return;
 for(let i of [0,1,2,3]){
 let k=a.sk[i];if(!k.sec||a.cast[i]>time||i==1&&a.star<2||i==2&&a.star<3)continue;
 let {typ,q,v,t,mag}=k,foes=nearby(en,a,k.range,t),pals=nearby(fr,a,7),b=foes[0],value=coeff(a,mag)*v/100;
 if(typ==='escape'){if(a.hp>a.h*.3)continue;a.hiddenUntil=time+10;a.y=a.team?base[1]+45:base[0]-45;a.x=192;a.cast[i]=time+k.sec;effect(a,a,'#d8e3e5',k.name);continue;}
 if(!b&&!['save','heal','clean'].includes(typ))continue;
 if(typ==='wind'){wind=a.team?4:0;const targets=nearby(en,b,4,t,true);for(const x of targets){damage(a,x,value*100/(100+x.r));effect(a,x,'#b7e9ff')}effect(a,a,'#ffe68c',k.name);a.cast[i]=time+k.sec;a.delay=time+.55;break;}
 if(typ=='clean'){
 let targets=pals.filter(x=>x.stun>time||x.weak>0).slice(0,t);if(!targets.length)continue;
 for(let x of targets){x.stun=0;x.weak=0;delete x.buffs.weak;buff(x,'guard',v,4);effect(a,x,'#93ffef')}
 }else if(typ=='save'||typ=='heal'){
 let low=pals.filter(x=>x.hp<x.h&&(typ=='heal'||x.hp<=x.h*.4)).sort((x,y)=>x.hp/x.h-y.hp/y.h).slice(0,t);if(!low.length)continue;
 for(let x of low){if(typ=='heal')x.hp=Math.min(x.h,x.hp+coeff(a,true)*v/100);else{x.shield=x.h*v/100;x.until=time+5}effect(a,x,'#84ffc5')}
 }else if(typ=='buff'){for(let x of (t==1?[a]:pals.slice(0,t)))buff(x,q,v,6)}
 else if(typ=='weak'){for(let x of foes)buff(x,'weak',v,5)}
 else if(typ=='rally'){for(let x of pals.filter(x=>x.f<6).slice(0,8)){let f=Math.min(1,2/(dist(x,a)||1));x.x+=(a.x-x.x)*f;x.y+=(a.y-x.y)*f}}
 else if(typ=='zone'||typ=='fire'){
 let pos=typ=='fire'||q=='weak'||q==='heaven'?b:pals.sort((x,y)=>dist(x,b)-dist(y,b))[0];
 zones.push({x:pos.x,y:pos.y,team:a.team,a,k,end:time+(typ=='fire'?5:q==='heaven'?10:7),pulse:time,value})
 }else if(typ=='pet'){
 for(let name of (q=='야수'?['코끼리','호랑이','늑대']:Array(t).fill(q))){
 if(unitsOn.filter(x=>x.team===a.team&&x.f===7).length>=12)break;
 let wall=name=='방벽',stat=({방벽:[540,0,0],연노:[185,48,6],코끼리:[470,55,1.5],호랑이:[225,45,1],늑대:[135,32,1],독사:[110,31,2]})[name];
 let boost=a.ex?1.22:1;spawn({n:name,f:7,h:Math.round(stat[0]*boost),p:name=='독사'?0:Math.round(stat[1]*boost),m:name=='독사'?Math.round(stat[1]*boost):0,d:15,r:12,g:stat[2],s:wall||name=='연노'?0:1.6,c:1.3,life:time+15},a.team,a.x+R(28)-14,a.y+(a.team?20:-20))
 }
 }else{
 if(typ=='dash'){let f=Math.min(.9,2/dist(a,b));a.y+=(b.y-a.y)*f;a.x+=(b.x-a.x)*f}
 for(let x of foes){if(k.breakShield)x.shield=0;if(typ=='stun')x.stun=time+1.2;if(typ=='push')x.y=clamp(x.y+(a.team?28:-28),412,1988);damage(a,x,value*(k.finish&&x.hp<x.h*.3?1.5:1)*100/(100+(mag?x.r*(1-(x.magicWeak||0)):x.d)));effect(a,x,mag?'#cc99ff':'#ffdc7e')}
 }
 effect(a,a,'#ffe68c',k.name);a.cast[i]=time+k.sec;a.delay=time+.55;break
 }
}
function step(dt){
 time+=dt;while(time>=windNext){let nextWind=R(7);if(nextWind>=wind)nextWind++;wind=nextWind;windNext+=270}if(time+1e-8>=next)send();if(time>=stop)gold+=dt*income();
 let teams=[army(0),army(1)],presence=[0,0];
 for(let x of unitsOn){x.guard=x.power=x.weak=x.magicWeak=0;if(x.until<=time)x.shield=0;if(Math.abs(x.y-mid)<65)presence[x.team]++;for(let q in x.buffs)if(x.buffs[q][1]>time)buff(x,q,x.buffs[q][0])}
 if(!!presence[0]!=!!presence[1])owner=presence[0]?0:1;
 for(let j of [0,1]){
 let l=leaders(j),bond=['유비','관우','장비'].every(n=>l.some(a=>a.n===n));
 for(let a of l){if(bond&&['유비','관우','장비'].includes(a.n))buff(a,'guard',15);
 a.hp=Math.min(a.h,a.hp+dt*a.b*.045);
 a.sk.forEach((k,i)=>{if(k.sec||i==1&&a.star<2||i==2&&a.star<3)return;if(k.typ=='pass')buff(a,k.q,k.v);else for(let x of nearby(teams[k.q=='weak'?1-j:j],a,6))buff(x,k.q,k.v)})
 if(!(a.delay>time))cast(a,teams[j],teams[1-j])
 }}
 zones=zones.filter(z=>z.end>time);for(let z of zones){let {k,a}=z;if(k.typ=='fire'){if(time>=z.pulse){for(let x of nearby(teams[1-z.team],z,3,6,true))damage(a,x,z.value*100/(100+(k.mag?x.r*(1-(x.magicWeak||0)):x.d)));z.pulse+=1}}else if(k.q==='heaven'){for(let x of nearby(teams[1-z.team],z,4,999,true)){buff(x,'weak',50);x.magicWeak=Math.max(x.magicWeak,.2)}}else for(let x of nearby(teams[k.q=='weak'?1-z.team:z.team],z,4))buff(x,k.q,k.v)}
 let goals=[0,1].map(j=>forts.filter(x=>x.team!==j&&x.hp>0).sort((a,b)=>j?a.y-b.y:b.y-a.y)[0]||forts.find(x=>x.team!==j&&x.n==='본성'));
 for(let f of forts){if(f.hp<=0)continue;f.cd-=dt;if(f.cd<=0){let b=nearby(teams[1-f.team],f,6,1)[0];if(b){damage(f,b,60*100/(100+b.d));effect(f,b,'#ffc764');f.cd=1.2}}}
 let moves=[];
 for(let a of unitsOn){
 if(a.hp<=0||a.stun>time||a.life<=time||a.hiddenUntil>time)continue;
 if(a.minRange)a.cd=Math.max(0,a.cd-dt);let j=a.team,en=teams[1-j],b=goals[j],heal=a.f==5,D=dist(a,b),dir=j?1:-1;
 if(heal){let wounded=teams[j].filter(x=>x!==a&&x.hp<x.h&&x.hp>0&&dist(a,x)<8).sort((x,y)=>x.hp/x.h-y.hp/y.h)[0];if(wounded){b=wounded;D=dist(a,b)}else{let front=teams[j].filter(x=>x.f!=5).sort((x,y)=>dir*(y.y-x.y))[0];if(!front||dir*(front.y-a.y)<42)continue;b=front;D=dist(a,b)}}
 else for(let x of en){if(x.hp<=0||x.hiddenUntil>time||Math.abs(a.y-x.y)>190)continue;let d=dist(a,x);if(d<D&&d<10){D=d;b=x}}
 if(!b.fort&&a.minRange&&(D<a.minRange||a.retreating&&D<a.minRange+Math.min(.35,(a.g-a.minRange)*.4))){a.retreating=true;let dx=a.x-b.x,dy=a.y-b.y,l=Math.hypot(dx,dy)||1;let retreat=Math.min((a.minRange+Math.min(.85,(a.g-a.minRange)*.85)-D)*scale,a.s*(a.f===3&&b.f===2?1.05:1.45)*scale*dt);let nx=clamp(a.x+dx/l*retreat,69,315),ny=clamp(a.y+dy/l*retreat,base[1],base[0]);if(Math.hypot(nx-a.x,ny-a.y)<.01){nx=clamp(a.x+(a.x<192?1:-1)*retreat,69,315);ny=clamp(a.y-dir*retreat,base[1],base[0])}moves.push([a,nx-a.x,ny-a.y]);continue;}
 a.retreating=false;if(D>a.g+.001){let dx=b.x-a.x,dy=b.y-a.y;if(D>10&&b.fort)dx=0;let step=Math.min((D-a.g)*scale,a.s*scale*dt);let l=Math.hypot(dx,dy)||1;
 moves.push([a,dx/l*step,dy/l*step]);continue}
 if(!a.minRange)a.cd-=dt;if(a.cd>0||heal&&b.hp>=b.h)continue;a.cd=a.c;a.hits++;a.attackUntil=time+.24;
 if(heal){b.hp=Math.min(b.h,b.hp+(a.n=='명의'&&b.hp<=b.h*.3?84:a.yHeal));effect(a,b,'#97ff94')}
 else{damage(a,b,hit(a,b));effect(a,b,a.m>a.p?'#c4a4ff':a.g>2?'#ffeab1':'#fff3b2');
 if(a.f==4)for(let x of nearby(en.filter(x=>x!=b&&x.f<6),b,1.5,2)){damage(a,x,hit(a,x)*(x.f==1?.05:.1));effect(b,x,'#b797ff')}}
 }
 for(let [a,dx,dy] of moves){a.moveUntil=time+.11;a.x+=dx;a.y+=dy}
 for(let ar of teams)for(let i=0;i<ar.length;i++)for(let n=i+1;n<ar.length;n++){let a=ar[i],b=ar[n];if(Math.abs(a.y-b.y)>11||Math.abs(a.x-b.x)>11)continue;let dx=a.x-b.x||.5,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d<11){let v=(11-d)*.22/d;a.x+=dx*v;b.x-=dx*v;a.y+=dy*v;b.y-=dy*v}}
 unitsOn=unitsOn.filter(x=>x.hp>0&&!(x.life<=time));for(let x of unitsOn){x.x=clamp(x.x,69,315);x.y=clamp(x.y,base[1],base[0])}
 for(let f of forts)if(f.n=='본성'&&f.hp<=0){over=true;result();break}if(!over&&time>=LIMIT){over=true;result(true)}
}
let closeUp=false,level=1,preferred=AUTH.prefs().zoom,cx=192;
function magnify(z){
 level=z;closeUp=z>1;cx=192;
 $('#zoom').text(z+'×').attr('aria-label','전장 '+z+'배, 누르면 '+(z%3+1)+'배').removeAttr('aria-pressed');
 resize()
}
function track(){follow=true;magnify(preferred);pan(front()-vh/2)}

function resize(){let wasHome=cam>=L-vh-2;
 const h=$field.height(),w=$field.width();if(!h||!w)return;
 // Keep a uniform world-to-screen scale, including tall phones and landscape.
 const centerY=Number.isFinite(vh)?cam+vh/2:cam;
 zoom=Math.max(w/800,h/L,closeUp?w*level/W:Math.min(w/W,h/535));
 vw=w/zoom;vh=h/zoom;
 cx=closeUp?clamp(cx,vw/2,Math.max(vw/2,W-vw/2)):W/2;
 const ratio=Math.min(2,Math.max(1.5,window.devicePixelRatio||1));
 screen.width=Math.round(w*ratio);screen.height=Math.round(h*ratio);
 pan(plots&&wasHome&&!closeUp?L-vh:centerY-vh/2);
}
function pan(y){cam=clamp(y,0,L-vh);let sx=$field.width()/vw,sy=$field.height()/vh;
 $('#plots').css({top:(L-337-cam)*sy,left:(vw/2-cx+38)*sx,width:308*sx,height:305*sy}).prop('inert',cam<=L-vh-339).toggle(cam>L-vh-339);
 $('#mini').attr('aria-valuenow',L>vh?clamp(fmt(100*(1-cam/(L-vh))),0,100):0);
}
function home(){follow=false;magnify(1);pan(L-vh);refresh()}
function front(){let a=army(0).map(x=>x.y),b=army(1).map(x=>x.y);let y=Math.min(...a,base[0]),z=Math.max(...b,base[1]);return y-z>vh*.64?y-Math.min(40,vh*.11):(y+z)/2}
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function troop(a){
 let x=fmt(a.x),y=fmt(a.y),hero=a.f===6,sz=hero?51:a.f===2||a.n==='코끼리'?36:a.t===4?32:28;
 let pose=(reduceMotion.matches||AUTH.prefs().motion)?0:a.attackUntil>time?2:a.moveUntil>time?(fmt(time*5+a.id)%2):0;
 C.imageSmoothingEnabled=false;
 oval(x,y-1,sz*.31,sz*.105,'#25172773');
 if(a.hiddenUntil>time){C.globalAlpha=.4}if(hero){C.strokeStyle=goldColor;C.lineWidth=1.5;C.beginPath();C.ellipse(x,y-1,13,5,0,0,7);C.stroke()}
 let sy=y-Math.round(sz*.9);
 C.drawImage(Art.sprite(a.n,a.team,pose),x-Math.round(sz*.46),sy,sz,sz);
 let w=hero?21:11,h=hero?2:1.5,top=sy-1,c=colors[a.team];
 if(hero||a.hp<a.h*.6){rect(x-w/2-1,top-1,w+2,h+2,'#1c1a24');rect(x-w/2,top,w*clamp(a.hp/a.h,0,1),h,a.flash>time?'#fff':c);}
 if(a.team)poly(red,x-4,y-2,x+4,y-2,x,y+2);else rect(x-4,y-1,8,2,blue);
 if(a.shield>0)rect(x-w/2,top+h,w,1,'#ffdd86');C.globalAlpha=1;
}
const goldColor='#ffd470';
function names(list){
 let placed=[];
 for(let a of list.filter(x=>x.f==6)){
 let x=Math.round(a.x),y=Math.round(a.y)-50;
 while(placed.some(b=>Math.abs(b.x-x)<65&&Math.abs(b.y-y)<14))y-=14;
 placed.push({x,y});if(y<a.y-45)line(x,y+3,a.x,a.y-36,colors[a.team]);
 label((a.ex?'[EX] ':'')+a.n+' '+a.star+'성',x,y,colors[a.team],11)
 }
}
function draw(){
 if(follow){let goal=front()-vh/2;if(Math.abs(cam-goal)>1)pan(cam+clamp(goal-cam,-12,12))}
 C=screen.getContext('2d');C.save();C.scale(screen.width/vw,screen.height/vh);C.imageSmoothingEnabled=false;C.translate(vw/2-cx,-cam);C.drawImage(land,-208,0);
 for(let j of [0,1]){
 let ar=j?enemy:plots;
 for(let i=0;i<16;i++){let x=76.5+i%4*77,y=(j?28:L-337)+fmt(i/4)*76.25+38,u=ar[i];if(y<cam-60||y>cam+vh+60)continue;
 let l=x-34,m=y-31;
 poly('#68552e80',l,m+5,l+6,m,l+62,m,l+68,m+5,l+68,m+60,l+62,m+66,l+6,m+66,l,m+60);
 rect(l+1,m+3,66,59,u?'#ccac6a':'#ae985c');rect(l+3,m+1,62,62,u?'#dabb7a':'#c7ac69');
 for(let p=0;p<26;p++)rect(l+4+(p*23+i*7)%58,m+5+(p*47)%54,3,2,p%2?'#eace8b':'#bda05e');
 for(let dx of [1,60])for(let dy of [2,58]){rect(l+dx,m+dy,7,6,'#805733');rect(l+dx,m+dy-2,7,5,'#f1d28b')}
 if(u)house(x,y+8,u.f,u.t,j);
 else if(!j){oval(x,y,14,14,'#4d4729aa');rect(x-8,y-2,16,4,'#fff3b2');rect(x-2,y-8,4,16,'#fff3b2')}
 }}
 for(let f of forts){if(f.hp<=0){for(let k=0;k<18;k++)rect(77+k*13,f.y-(k*17%14),13,10,k%2?'#776452':'#574d49');label('함락',192,f.y);continue}
 let y=f.y-(f.n=='본성'?87:54);if(unitsOn.some(a=>Math.abs(a.y-y)<35))y=f.y+30;rect(130,y-17,124,26,'#0c2027eb');label((f.team?'적군 ':'아군 ')+f.n+'  '+Math.ceil(f.hp),192,y-3,colors[f.team]);rect(137,y+2,110,4,'#351e19');rect(137,y+2,110*f.hp/f.h,4,colors[f.team])}
 flag(104,mid+13,owner===1?1:0,48);label('요충지 · '+['아군','적군','중립'][owner<0?2:owner],192,mid-64,colors[owner]||'#ffe69e');
 for(let z of zones){let radius=(z.k.typ=='fire'?3:4)*scale;oval(z.x,z.y,radius,radius,z.k.typ=='fire'?'#ed641b66':colors[z.team]+'44');C.strokeStyle=colors[z.team];C.beginPath();C.arc(z.x,z.y,radius,0,7);C.stroke()}
 let visible=unitsOn.filter(a=>a.y>cam-10&&a.y<cam+vh+50).sort((a,b)=>a.y-b.y);visible.forEach(troop);names(visible);
 fx=fx.filter(f=>f.end>time);for(let f of fx)if(f.msg)label(f.msg,f.x,f.y-48-(1-f.end+time)*20,f.color);else line(f.x,f.y-9,f.X,f.Y-9,f.color,1.6);
 C.restore();
 C=mini.getContext('2d');rect(0,0,108,352,'#132d2b');rect(23,0,62,352,'#496347');rect(42,0,24,352,'#877645');rect(0,171,108,10,'#4e8998');rect(39,169,30,14,colors[owner]||'#f6d88f');
 for(let f of forts)if(f.hp>0){let w=f.n=='본성'?44:32;rect(54-w/2,f.y/L*352-6,w,12,colors[f.team])}
 for(let a of unitsOn)rect((a.x-192)*.29+51,a.y/L*352,6,5,colors[a.team]);
 for(let i of [0,1])for(let k=0;k<16;k++)if((i?enemy:plots)[k])rect(27+k%4*14,((i?28:L-337)+fmt(k/4)*76.25+25)/L*352,10,8,colors[i]);
 C.strokeStyle='#fff5c7';C.lineWidth=4;let bw=Math.min(102,vw*.29);C.strokeRect(54+(cx-192)*.29-bw/2,2+cam/L*348,bw,vh/L*348-3);
}
function refresh(){
 $('#plots').html(plots.map((u,i)=>'<button data-i="'+i+'" aria-label="'+(i+1)+'번 부지 '+(u?u.b+' '+u.t+'단계 관리':'건설')+'">'+(u?'<span>'+(u.t==4?u.n:u.b)+'<b>'+u.t+'</b></span>':'')+'</button>').join(''))
}
function hud(){
 $('#gold').text(fmt(gold));$('#income').text(time<stop?'중단 '+Math.ceil(stop-time)+'초':'+'+income().toFixed(1)+'/초');
 $('#wind').text(['↑','↗','→','↘','↓','↙','←','↖'][wind]+' '+PROG.direction[wind]+'향').attr('aria-label','풍향 '+PROG.direction[wind]+' 방향, '+Math.ceil(windNext-time)+'초 후 변경');$('#wave').html((go?wave+'차 · '+Math.ceil(next-time)+'초 · '+fmt(time/60)+':'+String(fmt(time%60)).padStart(2,'0'):'준비 '+Math.ceil(prepareRemaining)+'초')+'<i><em style="width:'+(go?100*(1-(next-time)/WAVE):100*(1-prepareRemaining/PREP))+'%"></em></i>');
 let atHome=cam>=L-vh-2;
 $('#place').text(atHome?'아군 생산지':cam<10?'적군 생산지':follow?'교전 추적':Math.abs(cam+vh/2-mid)<200?'요충지':'전투 지역');
 $('nav button').removeClass('on').eq(atHome?0:1).addClass('on');
 $('#strip span').html(!go?'<b>요충지</b> · '+plots.filter(Boolean).length+'/16 부지<small>＋를 눌러 생산 건물 건설</small>':'아군 '+army(0).length+'기 · 적군 '+army(1).length+'기<small>장수 '+leaders(0).length+'/'+slots+' · 소환권 '+tickets+'회</small>');
 $('#action').text(over?'결과':atHome&&!closeUp?'건설':'생산지');
 $('#modal_timer').prop('hidden',mode==='lobby'||go||over).text('전투 시작까지 '+Math.ceil(prepareRemaining)+'초');
 if(panel=='count'&&dlg.open)$('#numbers').html(numbers())
}
function toast(t){$('#toast').stop(true,true).text(t).show().delay(1900).fadeOut(150)}
const button=(cmd,txt,cls='',attrs='')=>'<button class="'+cls+'" data-cmd="'+cmd+'" '+attrs+'>'+txt+'</button>';
const factionAttr=a=>FACTION_COLORS[a]?'data-faction="'+a+'"':'';
const factionBadge=a=>FACTION_COLORS[a]?'<span class="faction-badge" '+factionAttr(a)+'> '+a+' </span>':'';

function modal(title,body,name=''){
 panel=name;$('#title').text(title);$('#body').html(body);$(dlg).toggleClass('hero_panel',$('#body .hero_detail').length>0);if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('#close').trigger('focus')
}
function close(){dlg.close();panel='';let focus=document.activeElement?.dataset?.i;refresh();hud();if(focus!==undefined)$('#plots button').eq(+focus).trigger('focus')}
function numbers(){
 let map=new Map();for(let a of unitsOn){if(!map.has(a.n))map.set(a.n,[0,0,a.f]);map.get(a.n)[a.team]++}
 let rows=[...map].sort((a,b)=>a[1][2]-b[1][2]).map(([n,[a,b,f]])=>'<tr><td>'+n+'</td><td>'+([...F,'장수','소환물'][f])+'</td><td>'+a+'</td><td>'+b+'</td></tr>').join('');
 return '<p><b>요충지</b> · '+(owner<0?'중립':owner?'적군 점령':'아군 점령')+'</p><p><small>'+forts.map(f=>(f.team?'적군 ':'아군 ')+f.n+' '+Math.max(0,Math.ceil(f.hp))).join(' · ')+'</small></p><p>복구 골드 지급 누계 · 아군 '+recoveryTotal[0]+'금 / 적군 '+recoveryTotal[1]+'금</p><table><thead><tr><th>병종</th><th>계열</th><th>아군</th><th>적군</th></tr></thead><tbody>'+rows+'<tr><th colspan="2">전체 생존</th><td>'+army(0).length+'</td><td>'+army(1).length+'</td></tr></tbody></table>'
}
function lineBtn(cmd,title,detail,c,lock=''){return button(cmd,'<span>'+title+'<small>'+detail+'</small></span><b>'+(lock||c+' 금')+'</b>','line '+(lock||c>gold?'dim':''))}
function allowed(u){return STORY.unitAllowed(stage,u)&&(u.t<4||leaders(0).some(x=>u.a==='공통'||u.a===x.a))}
function build(i){
 if(over)return result();
 if(i<0){toast('빈 부지가 없습니다');return}
 let u=plots[i],body='<p>보유 <b>'+fmt(gold)+' 금</b> · '+(i+1)+'번 부지</p>';
 if(!u){
 for(let x of units.filter(a=>a.t==1&&STORY.unitAllowed(stage,a)))body+=lineBtn('buy '+i+' '+x.n,Art.icon(x.n,40)+x.b+' · '+F[x.f],x.n+' '+x.k+'기 / 웨이브',x.cost);
 if(!market&&(!stage||stage.marketEnabled))body+=lineBtn('market '+i,'시장','초당 +4 · 6초 수입 중단',120);
 if(!stage||stage.shrineEnabled)body+=lineBtn('shrine '+i,'영령각','슬롯 1칸 · 소환권 1회 추가',180)
 }else if(u.f==7){body+='<p>장수 슬롯 '+leaders(0).length+'/'+slots+' · 소환권 '+tickets+'회</p>'+lineBtn('call','장수 소환','중복 시 1성 상승 · 최대 3성',120)+lineBtn('token','위패 건설','소환권 1회 추가',60)+button('deck','편성 및 보유 장수')}
 else{
 if(u.f==6){body+='<p>현재 초당 +'+bonus[market]+' 금</p>';if(market<3)body+=lineBtn('market '+i,'시장 '+(market+1)+'단계','초당 총 +'+bonus[market+1]+' · '+(6+market)+'초 수입 중단',costs[market])}
 else{
 body+='<p>'+Art.icon(u.n,56)+'<b>'+u.n+' × '+u.k+'</b> · '+u.e+'<small>'+stats(u)+'</small></p>';
 for(let x of units.filter(a=>a.f==u.f&&a.t==u.t+1&&STORY.unitAllowed(stage,a)))body+=lineBtn('buy '+i+' '+x.n,Art.icon(x.n,40)+x.b+' · '+x.n+' × '+x.k,x.e+'<br>'+stats(x),x.cost,allowed(x)?'':(x.a=='공통'?'장수':x.a+' 장수')+' 필요')
 }
 body+=button('remove '+i,'철거 · '+fmt(u.paid/2)+' 금 환급')
 }
 modal(u?u.b+' · '+u.t+'단계':'건물 건설',body+'<p class="note" role="status"></p>')
}
function stats(u){return '체 '+u.h+' · 공 '+u.p+' · 마공 '+u.m+' · 방 '+u.d+' · 마방 '+u.r+'<br>사거리 '+(u.minRange?u.minRange+'~':'')+u.g+' · 주기 '+u.c+'초'+(u.y?' · 회복 '+u.y:'')}
function deckView(){
 if(stage&&!stage.allowedFactions.includes(faction))faction=stage.allowedFactions[0];
 let l=leaders(0);
 let body='<p>편성 '+deck.length+'/8 · '+(go||mode==='story'?'전투 중 편성 고정':'이름을 눌러 편성하거나 해제')+'<br><b>'+deck.join(' · ')+'</b></p><p>출전 중　'+(l.map(a=>a.n+' '+a.star+'성').join(', ')||'없음')+'</p>';
 if(['유비','관우','장비'].every(n=>l.some(a=>a.n==n)))body+='<p>도원결의 · 세 장수 받는 피해 15% 감소</p>';
 body+=button('summons','영령각 · 소환권 '+tickets+'회')+'<div class="tabs">'+(stage?stage.allowedFactions:[...'촉위오군']).map(x=>button('side '+x,x,x==faction?'on':'',factionAttr(x)+' aria-pressed="'+(x===faction)+'"')).join('')+'</div><div class="grid">';
 for(let h of heroes.filter(x=>x.a==faction&&(!stage||stage.availableHeroes.includes(x.n))))body+='<div>'+button('toggle '+h.n,Art.icon(h.n,44)+'<span>'+PROG.codes[h.grade]+' '+factionBadge(h.a)+(deck.includes(h.n)?'✓ ':'')+h.n+'</span>',deck.includes(h.n)?'selected':'',factionAttr(h.a)+' aria-pressed="'+deck.includes(h.n)+'"')+button('hero '+h.n,h.n+' 정보')+'</div>';
 modal('장수 편성',body+'</div>')
}
let cat=0,focusName='';
function codex(){
 let cats=[...F,'소환물','촉','위','오','군'],arr=cat<6?units.filter(u=>u.f===cat).map(u=>u.n):cat===6?Art.pets:heroes.filter(h=>h.a===cats[cat]).map(h=>h.n);
 let filters=cats.map((f,i)=>'<button aria-pressed="'+(i===cat)+'" data-cmd="cat '+i+'" '+(i>=7?factionAttr(f):'')+'>'+f+(i>=7?' 장수':'')+'</button>').join('');
 let cards=arr.map(n=>button('show '+n,Art.icon(n,88)+'<b>'+n+'</b><small>'+(U[n]?'T'+U[n].t+' · '+U[n].a:H[n]?H[n].a+' · '+(Art.designs[n]?.[2]||'임시 원화'):'소환물')+'</small>','',factionAttr((H[n]||U[n])?.a))).join('');
 modal('유닛 도감 · '+(units.length+heroes.length+Art.pets.length)+'종','<div class="filters">'+filters+'</div><div class="codex">'+cards+'</div>');
}
function inspect(n){let a=(H[n]||U[n])?.a;return '<div class="inspect" '+factionAttr(a)+'>'+Art.icon(n,160)+'<b>'+factionBadge(a)+Art.desc(n)+'</b></div>'}
// The same read-only detail view is used by the deck and the codex.
const skillTypes={escape:'은신·후퇴',wind:'풍향·범위 공격',hit:'공격',buff:'강화',save:'보호막',pass:'패시브',stun:'기절',aura:'범위 오라',dash:'돌진',fire:'장판',zone:'진법',heal:'치유',push:'진형 교란',pet:'소환',clean:'정화',rally:'집결'};
function skillKey(k){if(k.typ==='escape')return 'dash';if(k.typ==='wind')return 'magic';return k.typ==='hit'&&k.mag?'magic':k.typ==='buff'&&k.q==='guard'?'guard':k.typ==='fire'&&!/화|불|염|연소/.test(k.name)?'magic':k.typ}
let heroSkillSelection=[],heroSkillTrigger=null;
function heroDetail(h,fromCodex=false,fromLobby=false){
 const active=fromCodex?null:leaders(0).find(a=>a.n===h.n),star=active?active.star:0;
 const copies=PROG.state.cards[h.n]||0,owned=h.grade===5?!!PROG.state.ex[h.n]:copies>0;
 const rosterStars=h.grade===5?0:Math.min(5,copies);
 const statFields=[['체력','h'],['공격','p'],['마공','m'],['방어','d'],['마방','r'],['근골','b'],['책략','j'],['감각','z'],['내정','w']];
 const statList=fields=>'<dl class="hero_stats">'+fields.map(([label,key])=>'<div><dt>'+label+'</dt><dd>'+esc(h[key])+'</dd></div>').join('')+'</dl>';
 const sprite=Art.sprite(h.n,0,0).toDataURL();
 const radarFields=[['근골','b'],['책략','j'],['감각','z'],['내정','w']];
 const vals=radarFields.map(([,key])=>Math.max(0,Math.min(100,Number(h[key]))));
 const points='50% '+(50-vals[0]/2)+'%, '+(50+vals[1]/2)+'% 50%, 50% '+(50+vals[2]/2)+'%, '+(50-vals[3]/2)+'% 50%';
 const radar='<div class="hero_radar"><div class="hero_radar_plot" aria-hidden="true"><span class="radar_ring ring_outer"></span><span class="radar_ring ring_middle"></span><span class="radar_ring ring_inner"></span><span class="radar_fill" style="clip-path:polygon('+points+')"></span></div><dl class="hero_radar_values">'+radarFields.map(([label,key])=>'<div><dt>'+label+'</dt><dd>'+esc(h[key])+'</dd></div>').join('')+'</dl></div>';
 const slots=['고유','1스킬','2스킬','3스킬'];
 heroSkillSelection=[3,0,1,2].map((index,i)=>{
  const k=h.sk[index],requirement=[1,1,2,3][i],slot=slots[i];
  return {k,slot,requirement,icon:SKILL_ICON_DATA[skillKey(k)]||SKILL_ICON_DATA[k.typ],state:star?(star>=requirement?'활성':'미해금'):'필드 '+requirement+'성',locked:star>0&&star<requirement};
 });
 const cards=heroSkillSelection.map(({k,slot,icon,state,locked},i)=>
  '<li class="skill_card'+(locked?' skill_locked':'')+'"><button type="button" class="hero_skill_button" data-hero-skill="'+i+'" aria-haspopup="dialog" aria-label="'+esc(slot+' '+k.name+' 상세 효과, '+state)+'"><span class="skill_art"><img class="skill_icon" width="80" height="80" alt="" src="'+esc(icon)+'"></span><span class="skill_label"><span class="skill_slot">'+slot+'</span><strong>'+esc(k.name)+'</strong></span></button></li>').join('');
 const stars=rosterStars?'<span class="hero_stars" aria-label="로비 '+rosterStars+'성"><span aria-hidden="true">'+('★'.repeat(rosterStars))+'</span><small>로비 '+rosterStars+'성</small></span>':'';
 const back=fromLobby?lb('heroReturn','목록으로','hero_back'):button(fromCodex?'backArt':'backDeck',fromCodex?'도감 목록으로':'편성으로 돌아가기','hero_back');
 const switchVariant=fromLobby&&PROG.state.ex[h.n]?(h.grade===5?lb('detail '+h.n,'기본 장수 보기','hero_back'):lb('exDetail '+h.n,'불후 장수 보기','hero_back')):'';
 return '<article class="hero_detail" '+factionAttr(h.a)+' data-grade="'+h.grade+'" data-hero="'+esc(h.n)+'">'+
  '<section class="hero_heroart" aria-label="장수 초상화">'+Art.icon(h.n,420)+
  '<span class="hero_faction" role="img" aria-label="'+esc(h.a)+' 진영"><span aria-hidden="true">'+esc(HERO_CARD_FACTIONS[h.a]||h.a)+'</span></span><div class="hero_identity"><div class="hero_grade"><b>'+esc(PROG.codes[h.grade])+'</b> '+esc(PROG.grades[h.grade])+'</div><h3 class="hero_name">'+esc(h.n)+'</h3>'+(HERO_CARD_NAMES[h.n]?'<p class="hero_hanja" lang="zh-Hant">'+esc(HERO_CARD_NAMES[h.n])+'</p>':'')+'<p class="hero_role">'+esc(h.role)+'</p><p class="hero_status">'+(fromCodex?(owned?'보유':'미보유'):(star?'전장 '+star+'성':'미출전'))+'</p></div></section>'+
  '<section class="hero_attributes hero_ornate" aria-label="기본 능력치"><span class="hero_corner bottom_left" aria-hidden="true"></span><span class="hero_corner bottom_right" aria-hidden="true"></span><h3 class="hero_section_title">능력치 <small>기본 수치</small></h3><div class="hero_attribute_grid"><figure class="hero_mini"><div class="hero_mini_stage"><img width="96" height="96" src="'+sprite+'" alt="'+esc(h.n)+' 전투 미니어처"></div><figcaption>전투 모습'+stars+'</figcaption></figure>'+statList(statFields.slice(0,5))+radar+'</div><p class="hero_minor">사거리 '+esc(h.g)+'m <span>·</span> 공격 주기 '+Number(h.c).toFixed(2)+'초</p></section>'+
  '<section class="hero_skills hero_ornate" aria-label="스킬"><span class="hero_corner bottom_left" aria-hidden="true"></span><span class="hero_corner bottom_right" aria-hidden="true"></span><h3 class="hero_section_title">스킬 <small>자동 발동</small></h3><ul class="skill_list">'+cards+'</ul></section>'+
  ((!fromLobby||switchVariant)?'<div class="hero_actions">'+(!fromLobby?back:'')+switchVariant+'</div>':'')+'</article>';
}
function showHeroSkill(index,trigger){
 const skill=heroSkillSelection[index];if(!skill)return;
 const {k,slot,icon,state}=skill,sd=$('#hero_skill_dialog')[0];
 heroSkillTrigger=trigger;
 $('#hero_skill_name').text(k.name);
 $('#hero_skill_content').html('<div class="hero_skill_summary"><img width="88" height="88" alt="" src="'+esc(icon)+'"><div><p class="hero_skill_tags">'+slot+' · '+esc(skillTypes[k.typ]||k.typ)+'</p><p class="hero_skill_cooldown"><span>재사용 대기시간</span><b>'+(k.sec?k.sec+'초':'상시')+'</b></p><p class="hero_skill_availability">'+state+'</p></div></div><h3>스킬 효과</h3><p class="hero_skill_effect">'+esc(k.msg)+'</p>');
 sd.showModal();$('#hero_skill_close').trigger('focus');
}
$('#body').on('click','[data-hero-skill]',function(){showHeroSkill(Number($(this).attr('data-hero-skill')),this)});
$('#hero_skill_close').on('click',()=>$('#hero_skill_dialog')[0].close());
$('#hero_skill_dialog').on('close',()=>{if(heroSkillTrigger&&document.contains(heroSkillTrigger))$(heroSkillTrigger).trigger('focus');heroSkillTrigger=null;});
let heroFocus='';
function showArt(n){
 focusName=n;let u=U[n],h=H[n];
 if(h){modal('장수 정보',heroDetail(h,true),'hero');return}
 let detail=u?'<p>'+F[u.f]+' · T'+u.t+' · '+u.a+'</p><p>'+u.e+'</p><p>'+stats(u)+'</p><p>'+u.b+' · '+u.cost+' 금 · '+u.k+'기 생산</p>':'<p>소환물 · 15초 유지</p>';
 modal(n,inspect(n)+detail+button('backArt','도감 목록으로'))
}
function hero(n){
 heroFocus=n;let h=PROG.state.ex[n]&&(PROG.state.variants[n]||!PROG.state.cards[n])&&mode==='story'?PROG.variant(n):H[n];modal('장수 정보',heroDetail(h),'hero')
}
function result(timeout=false){const victory=forts.find(f=>f.team===1&&f.n==='본성').hp<=0;timeout=timeout||(!victory&&forts.find(f=>f.team===0&&f.n==='본성').hp>0&&time>=LIMIT);let reward='';if(!settled){settled=true;if(mode==='story'&&stage&&victory&&PROG.complete(stage))reward='<p class="reward">첫 승리 보상 · '+(stage.rewardCard?stage.rewardCard+' 명함 1장 · ':'') +jadeAmount(stage.reward)+'</p>';}if(victory&&stage){const list=PROG.stages,nextStage=list[list.indexOf(stage)+1];if(nextStage)campaignChapter=nextStage.chapterIndex;}modal(victory?'승리 · 적 본성 함락':timeout?'시간 종료 · 무승부':'패배 · 아군 본성 함락','<p>'+wave+'차 웨이브 · '+fmt(time)+'초</p>'+reward+numbers()+(victory&&stage&&PROG.stages[PROG.stages.indexOf(stage)+1]?button('nextStage','다음 스테이지','gold'):'')+button('lobby','로비로 돌아가기','gold')+button('reset','다시 시작'))}
function pause(){modal('작전 회의',button('close','게임으로 돌아가기','gold')+'<p>'+map.path+' 전장에서 적 본성을 파괴하세요. 요충지를 단독 점유하면 다음 점령까지 초당 3금을 얻습니다.</p><p>빈 부지를 눌러 건설하고 건물을 다시 눌러 진화하세요. ' + PREP + '초 준비 후 첫 웨이브가 나오며 이후 ' + WAVE + '초마다 자동 출격합니다. 병사 생존 한도는 진영별 '+map.cap+'기입니다.</p><p>경계지가 함락되면 잃은 진영에 '+RECOVERY.awards['경계지']+'금, 관문 함락 시 '+RECOVERY.awards['관문']+'금을 즉시 지급합니다.</p><p>궁병 → 창병 → 기병 → 궁병 순으로 강합니다. 창병 → 책사 → 기병은 약한 우세입니다. 책사는 밀집한 적에게 범위 피해를 줍니다.</p><p>영령각을 건설한 뒤 골드로 장수를 소환하세요. 중복은 승성하며 전사 후 재소환하면 1성입니다. 위패는 소환 횟수를 추가합니다.</p><p>화면을 밀거나 미니맵과 방향키로 이동합니다. 전장은 기본 2배입니다. 오른쪽 배율 버튼으로 1·2·3배를 전환하고 병사를 눌러 주변 병종을 확인하세요. 건설·장수·병력 메뉴를 열어도 시간은 흐릅니다. 작전 회의(일시 정지)에서만 전투를 멈출 수 있습니다.</p>'+button('restart','처음부터 다시 시작')+button('lobby','로비로 나가기'),'pause')}
function warn(t){if($('#body .note').length)$('#body .note').text(t).get(0).scrollIntoView({block:'nearest'});else modal('안내','<p>'+t+'</p>'+button('deck','편성으로 돌아가기'))}
$('#body').on('click','[data-cmd]',function(){
 let [cmd,arg,n]=$(this).data('cmd').split(' '),i=+arg,u=plots[i],msg='',price=0;
 switch(cmd){
 case 'cat':cat=i;codex();$('#body [aria-pressed=true]').trigger('focus');return;
 case 'show':return showArt(arg);
 case 'backArt':codex();$('#body [data-cmd="show '+focusName+'"]').trigger('focus');return;
 case 'deck':return deckView();
 case 'backDeck':deckView();$('#body [data-cmd="hero '+heroFocus+'"]').trigger('focus');return;
 case 'hero':return hero(arg);
 case 'side':if(!stage||stage.allowedFactions.includes(arg))faction=arg;return deckView();
 case 'toggle':{
 if(go||mode==='story')return hero(arg);let top=dlg.scrollTop;
 if(deck.includes(arg))deck=deck.filter(x=>x!=arg);else if(deck.length<8)deck.push(arg);else return warn('8명까지 편성할 수 있어요. 기존 장수를 먼저 해제하세요.');
 if(mode==='story'){PROG.state.deck=deck.slice();PROG.save()}deckView();dlg.scrollTop=top;$('#body [data-cmd="toggle '+arg+'"]').trigger('focus');return}
 case 'summons':if(!slots)return warn('생산지의 빈 부지에 영령각을 먼저 건설하세요.');return build(plots.findIndex(x=>x?.f==7));
 case 'restart':return modal('현재 전투를 종료할까요?',button('reset','새 게임 시작')+button('close','취소'),'pause');
 case 'nextStage':{const list=stage&&PROG.stages,st=list&&list[list.indexOf(stage)+1];if(st&&STORY.isUnlocked(list,list.indexOf(st),PROG.state.cleared)){close();launch(st)}return;}
 case 'lobby':close();openLobby();return;
 case 'reset':init();last=performance.now();break;
 case 'remove':return modal('철거 확인',button('sell '+i,u.b+' 철거 · '+fmt(u.paid/2)+' 금 환급')+button('close','취소'));
 case 'sell':gold+=fmt(u.paid/2);if(u.f==6)market=0;plots[i]=null;break;
 case 'buy':{let x=U[n];if(!allowed(x))return warn('조건에 맞는 장수가 필드에 필요합니다.');price=x.cost;if(gold>=price)plots[i]={...x,paid:(u?.paid||0)+price};msg=x.b+' 완공 · 다음 웨이브 '+x.k+'기';break}
 case 'market':if(stage&&!stage.marketEnabled)return warn('경제 건물은 스토리 진행 후 해금됩니다.');if(time<stop)return warn('수입 재개 후 투자할 수 있어요.');price=costs[market];if(gold>=price){stop=time+6+market;plots[i]={b:'시장',t:++market,f:6,paid:(u?.paid||0)+price}}break;
 case 'shrine':if(stage&&!stage.shrineEnabled)return warn('영령각은 스토리 진행 후 해금됩니다.');price=180;if(gold>=price){slots++;tickets++;plots[i]={b:'영령각',t:1,f:7}}msg='영령각을 눌러 장수를 소환하세요';break;
 case 'token':price=60;if(gold>=price)tickets++;msg='소환권 1회 추가';break;
 case 'call':{
 if(!go)return warn('준비시간이 끝난 후 장수를 소환할 수 있습니다.');
 if(!tickets)return warn('위패를 건설해 소환권을 추가하세요.');
 let l=leaders(0),pool=deck.filter(n=>{if(stage&&!stage.availableHeroes.includes(n))return false;let a=l.find(x=>x.n==n);return a?a.star<3:l.length<slots});
 if(!pool.length)return warn('소환 가능한 장수가 없어요. 편성 또는 영령각 수를 확인하세요.');
 price=120;if(gold>=price){let n=pick(pool);summon(n,0);tickets--;msg=n+' '+leaders(0).find(a=>a.n==n).star+'성 출격'}break}
 }
 if(price>gold)return warn(Math.ceil(price-gold)+' 금이 부족합니다.');
 gold-=price;close();if(msg)toast(msg)
})
const icons=['M2 11L12 3 22 11H2M5 12V21H19V12M10 21V15H14V21M3 21H21M6 5V3','M3 3L8 4 19 16 16 19 4 8ZM14 21L21 14M17 17L22 22M3 22L9 16M3 14L10 21M14 8L18 4 22 3 21 7 17 11','M8 6L12 3 16 6V11H8ZM5 21V17Q12 10 19 17V21ZM2 11V8L5 6M22 11V8L19 6M2 19V15L4 14M22 19V15L20 14','M5 21V3L20 5 17 10 20 15 5 13M2 21H9M11 7L13 9 11 11 9 9Z'];
icons.push('M2 4Q7 2 12 6Q17 2 22 4V20Q17 18 12 21Q7 18 2 20ZM12 6V21M5 9L9 10M15 10L19 9M5 13L9 14M15 14L19 13');
$('nav').html(['생산','전장','병력','장수','도감'].map((n,i)=>'<button><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="1.8"><path d="'+icons[i]+'"/></svg>'+n+'</button>').join('')).on('click','button',function(){[home,track,()=>modal('실시간 병력','<div id="numbers">'+numbers()+'</div>','count'),deckView,codex][$(this).index()]();hud()});
$('#action').on('click',()=>{if(over)return result();if(cam>=L-vh-2&&!closeUp)build(plots.indexOf(null));else home();hud()});
$('#close').on('click',close);$(dlg).on('cancel',e=>{e.preventDefault();close()});
$('#speed').on('click',function(){speed=speed==1?2:1;$(this).text(speed+'×').attr('aria-label','전투 속도 '+speed+'배')});$('#pause').on('click',pause);
let drag=null,moved=false;
$field.on('pointerdown',e=>{if($(e.target).closest('#mini,#center,#zoom').length)return;drag={y:e.clientY,x:e.clientX,ox:cx,c:cam};moved=false}).on('pointermove',e=>{if(!drag)return;if(Math.hypot(drag.y-e.clientY,drag.x-e.clientX)>6){moved=true;follow=false;if(closeUp)cx=clamp(drag.ox+(drag.x-e.clientX)/zoom,vw/2,Math.max(vw/2,384-vw/2));pan(drag.c+(drag.y-e.clientY)/zoom)}}).on('wheel',e=>{follow=false;pan(cam+e.originalEvent.deltaY)});
$(document).on('pointerup pointercancel',()=>drag=null).on('keydown',e=>{if(dlg.open||mode==='lobby')return;if(e.key=='Escape')pause();if(closeUp&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();cx=clamp(cx+(e.key=='ArrowLeft'?-36:36),vw/2,Math.max(vw/2,384-vw/2));pan(cam)}if(['ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();follow=false;pan(({ArrowUp:cam-125,ArrowDown:cam+125,Home:0,End:L})[e.key])}});
$('#plots').on('click','button',function(e){if(!moved||e.originalEvent?.detail===0){let ix=+$(this).data('i');if(closeUp||cam<L-vh-2)home();build(ix)}});
$('#mini').on('pointerdown pointermove',function(e){if(e.type=='pointerdown')this.setPointerCapture(e.pointerId);else if(!this.hasPointerCapture(e.pointerId))return;follow=false;pan((e.clientY-this.getBoundingClientRect().top)/this.offsetHeight*L-vh/2)});
$('#zoom').on('click',function(){
 let center=cam+vh/2;if(!closeUp&&cam>=L-vh-2){if(go)follow=true;center=go?front():mid}
 preferred=level%3+1;magnify(preferred);pan(center-vh/2);hud()
});
$('#center').on('click',()=>{follow=false;cx=192;pan(mid-vh/2)});
$('#screen').on('click',function(e){
 if(moved||!go||over)return;
 let box=this.getBoundingClientRect(),x=cx-vw/2+(e.clientX-box.left)*vw/box.width,y=cam+(e.clientY-box.top)*vh/box.height;
 let candidates=unitsOn.map(a=>({a,d:Math.hypot(x-a.x,y-a.y+(a.f==6?21:12))})).filter(o=>o.d<Math.max(15,22/zoom)).sort((a,b)=>a.d-b.d);
 if(!candidates.length)return;
 let seen=new Set(),body='';
 for(let {a} of candidates){
 let key=a.team+a.n;if(seen.has(key))continue;seen.add(key);
 let title=(a.team?'적군 ':'아군 ')+a.n+(a.star&&a.f==6?' '+a.star+'성':'');
 body+='<div class="unitEntry"><img class="figure" width="88" height="88" alt="" src="'+Art.sprite(a.n,a.team).toDataURL()+'"><div><b>'+title+'</b><small>'+([...F,'장수','소환물'][a.f])+(a.t?' · T'+a.t:'')+' · 체력 '+Math.ceil(a.hp)+' / '+a.h+'</small>'+Art.desc(a.n)+'</div></div>';
 }
 modal('선택 지점의 유닛',body+button('close','전투 계속','gold'))
});
$(window).on('resize orientationchange',()=>{if(mode!=='lobby')resize()});if(window.visualViewport)$(window.visualViewport).on('resize',()=>{if(mode!=='lobby')resize()});if(window.ResizeObserver){const fieldObserver=new window.ResizeObserver(()=>{if(mode!=='lobby')resize()});fieldObserver.observe($field[0]);}configureMap(null);terrain();resize();init();
let lobbyTab='story',campaignFaction='촉',campaignChapter=STORY.currentChapter(PROG.stages,PROG.state.cleared),tutorialPage=0;
const $lobby=$('#lobby'),$battle=$('#battleHeader,#field,#strip,nav');
const LP=PROG.state;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const lb=(cmd,content,cls='',attrs='')=>'<button type="button" data-lobby="'+cmd+'" class="'+cls+'" '+attrs+'>'+content+'</button>';
const lobbyDesktopMedia=window.matchMedia('(min-width:600px)');
function syncLobbyHeaderOrder(){
 const $header=$lobby.find('.compact_header'),$setting=$header.children('.settings_button');
 if(!$setting.length)return;
 const desktop=lobbyDesktopMedia.matches,$logo=$header.children('.lobby_logo');
 if(desktop?$setting.is(':last-child'):$setting.prev().is($logo))return;
 const focused=document.activeElement===$setting[0];
 if(desktop)$setting.appendTo($header);else $setting.insertAfter($logo);
 if(focused)$setting[0].focus({preventScroll:true});
}
$(lobbyDesktopMedia).on('change.lobbyHeader',syncLobbyHeaderOrder);
function lobbyPage(tab=lobbyTab){
 lobbyTab=tab;
 let html='<div class="lobby_header compact_header"><h1 class="lobby_logo"><img class="game_logo" src="image/logo/war-of-wits-logo-dark.svg" alt="삼국지 군략쟁패" width="596" height="185"></h1>'+lb('profile','<span class="profile_mark" aria-hidden="true"></span><span class="profile_name">'+esc(AUTH.prefs().name)+'</span>','profile_button','aria-label="군주 프로필 · '+esc(AUTH.prefs().name)+'"')+'<div class="wallet">'+jadeIcon('jade_token')+'<small>옥패</small><strong>'+LP.gems.toLocaleString('ko-KR')+'</strong></div>'+lb('settings','<span aria-hidden="true">⚙︎</span>','settings_button','aria-label="설정"')+'</div>';
 const primaryTabs=[['story','스토리','zone'],['entry','엔트리','rally'],['draw','장수뽑기','magic'],['codex','도감','pass']];
 const secondaryTabs=[['pvp','PvP','hit'],['rank','랭킹전','guard'],['craft','불후 조합','buff']];
 const navItem=([k,n,art])=>lb('tab '+k,'<img class="lobby_nav_icon" src="image/skill/'+art+'.png" alt=""><span>'+n+'</span>','', 'aria-current="'+(tab===k?'page':'false')+'"');
 html+='<div class="lobby_content">';
 const factionTabs=()=>'<div class="lobby_factions">'+['촉','위','오','군'].map(f=>lb('fac '+f,f,'',factionAttr(f)+' aria-pressed="'+(campaignFaction===f)+'"')).join('')+'</div>';
 if(tab==='story'){
 html+=CAMPAIGN.render(campaignChapter,{lb,icon:Art.icon,cleared:LP.cleared,jadeAmount});
 }else if(tab==='entry'||tab==='codex'){
 html+='<h2>'+(tab==='entry'?'엔트리 · 장수 편성':'장수 도감')+'</h2><p>'+(tab==='entry'?'선택 '+LP.deck.length+'/8 · 보유 장수만 편성 가능':'전체 '+heroes.length+'명 · 불후 '+PROG.exNames.length+'명')+'</p>'+factionTabs()+'<div class="lobby_heroes">';
 for(const h of heroes.filter(x=>x.a===campaignFaction)){const have=LP.cards[h.n]||0,ex=LP.ex[h.n],selected=LP.deck.includes(h.n),locked=tab==='codex'&&!have&&!ex;html+='<article class="lobby_hero'+(locked?' roster_locked':'')+'" data-grade="'+h.grade+'" '+factionAttr(h.a)+'>'+lb('detail '+h.n,'<span class="roster_portrait">'+Art.icon(h.n,160)+'<span class="roster_grade">'+PROG.codes[h.grade]+'</span><span class="roster_faction">'+h.a+'</span>'+(locked?'<span class="roster_lock" aria-hidden="true"></span>':'')+'<strong class="roster_name">'+h.n+'</strong></span><small class="roster_meta">'+PROG.grades[h.grade]+' · '+(locked?'미보유':Math.min(5,have)+'성'+(ex?' · EX 보유':''))+'</small>','portrait_btn')+(tab==='entry'?lb('entry '+h.n,selected?'편성 해제':'편성','',('aria-pressed="'+selected+'" '+(!have&&!ex?'disabled':'')))+(ex&&have?lb('variant '+h.n,LP.variants[h.n]?'불후 사용 중':'영웅 사용 중'):''):'')+'</article>'}
 html+='</div>';
 }else if(tab==='draw'){
 html+='<h2>장수뽑기</h2><div class="summon_banner">'+Art.icon('유비',100)+Art.icon('조조',100)+Art.icon('주유',100)+'</div><p>옥패 100개로 장수 1명을 획득합니다. 중복은 로비 별을 올리는 데 사용합니다. 불후는 뽑기에서 나오지 않습니다.</p>'+lb('draw','1회 소환 · '+jadeAmount(100),'primary',LP.gems<100?'disabled':'')+'<dl class="rates">'+['범부 38%','양장 30%','호걸 20%','명장 9%','영웅 3%'].map(z=>'<div>'+z+'</div>').join('')+'</dl><div id="draw_result" role="status"></div>';
 }else if(tab==='craft'){
 html+='<h2>불후 조합</h2><p>재료 장수의 로비 별 기준: 범부 1성, 양장 2성, 호걸 3성, 명장 4성, 영웅 5성. 조합은 해당 장수의 카드 수를 소비합니다.</p>'+factionTabs()+'<div class="lobby_heroes">'+PROG.exNames.filter(n=>H[n].a===campaignFaction).map(n=>'<article class="lobby_hero" data-grade="5">'+lb('recipe '+n,'<span class="roster_portrait">'+Art.icon(n,160)+'<span class="roster_grade">EX</span><span class="roster_faction">'+H[n].a+'</span><strong class="roster_name">'+n+'</strong></span><small class="roster_meta">불후 · '+(LP.ex[n]?'보유':'조합 확인')+'</small>','portrait_btn')+'</article>').join('')+'</div>';
 }else{
 html+='<h2>'+(tab==='rank'?'랭킹전':'일반 PvP')+'</h2>'+(tab==='rank'?'<div class="rank_card"><small>초기 ELO</small><strong>'+LP.elo+'</strong><p>실제 상대와 대전 후 변동</p></div>':'<div class="rank_card"><strong>실시간 PvP</strong><p>다른 유저와 자동전투</p></div>')+'<p>온라인 서버 연동 전입니다. 현재 다른 유저와 매칭하거나 ELO를 변경하지 않습니다.</p>'+lb('practice','AI 연습전 시작','primary');
 }
 html+='</div><div class="lobby_nav" role="navigation" aria-label="로비 메뉴"><div class="lobby_nav_secondary">'+secondaryTabs.map(navItem).join('')+'</div><div class="lobby_nav_primary">'+primaryTabs.map(navItem).join('')+'</div></div>';
 $lobby.html(html);
 syncLobbyHeaderOrder();
}
function openLobby(){$('#login').prop('hidden',true);mode='lobby';go=false;stage=null;$('#battle_stage').prop('hidden',true);close();$battle.hide();$lobby.show().removeAttr('inert');lobbyPage();$lobby.find('h1').attr('tabindex','-1').trigger('focus');if(!LP.tutorial)showTutorial(0);}
function showLogin(){
 mode='lobby';go=false;stage=null;if(dlg.open)close();
 $battle.hide();$lobby.hide().attr('inert','');$('#login').prop('hidden',false);$('#login_title').trigger('focus');
}
$('#guest_login').on('click',()=>{AUTH.start();openLobby()});
function profile(){
 const completed=PROG.stages.filter(st=>LP.cleared[st.id]).length,owned=Object.values(LP.cards).filter(n=>n>0).length;
 lobbyModal('군주 프로필','<p>게스트 계정 · 현재 브라우저에 저장</p><p>스토리 '+completed+' / '+PROG.stages.length+' 완료</p><p>보유 장수 '+owned+'명 · 불후 '+Object.keys(LP.ex).length+'명</p><div class="account_form"><label for="profile_name">군주명</label><input id="profile_name" type="text" maxlength="16" value="'+esc(AUTH.prefs().name)+'">'+lb('saveProfile','군주명 저장','primary')+'</div>');
}
function settings(){
 const p=AUTH.prefs();
 lobbyModal('설정','<div class="account_form"><label for="setting_zoom">교전 추적 기본 배율</label><select id="setting_zoom">'+[1,2,3].map(z=>'<option value="'+z+'" '+(p.zoom===z?'selected':'')+'>'+z+'배</option>').join('')+'</select><label><input type="checkbox" id="setting_motion" '+(p.motion?'checked':'')+'>유닛 모션 최소화</label>'+lb('saveSettings','설정 저장','primary')+'</div><h3>게임 안내</h3>'+lb('tutorial','튜토리얼 다시 보기')+'<h3>계정</h3><p>게스트 · Google 연동 준비 중</p>'+lb('signOut','로그인 화면으로 돌아가기')+'<p>기기 내 진행 기록은 삭제되지 않습니다.</p>');
}
function launch(st){stage=st;if(st){campaignFaction=st.allowedFactions[0];campaignChapter=st.chapterIndex;}mode=st?'story':'practice';season=st?st.season:pick(PROG.season);$lobby.hide().attr('inert','');$battle.show();configureMap(st);terrain();resize();init();last=performance.now();$('#action').trigger('focus')}
function toastLobby(str){$lobby.find('.lobby_status').remove();$lobby.find('.lobby_content').prepend('<p class="lobby_status" role="status">'+esc(str)+'</p>')}
function lobbyModal(title,body){modal(title,body,'lobby')}
function showTutorial(i){tutorialPage=i;const steps=[['전투 준비','생산 부지에 건물을 배치하고 ' + PREP + '초간 건설을 준비하세요. 준비 종료 즉시 첫 웨이브가 자동 생성되고 이후 ' + WAVE + '초마다 병력이 출격합니다. 창병·기병·궁병·책사의 상성을 고려하세요.'],['장수 소환','엔트리에서 보유 장수를 선택하세요. 영령각과 위패를 건설한 뒤 소환하며 중복 소환은 전장 3성까지 증가합니다.'],['거리 유지','궁병은 최대 사거리의 75% 이상, 책사는 50% 이상 거리에서 공격합니다. 적이 접근하면 후퇴하여 공격이 중단됩니다.'],['스토리와 성장','각 단계에서 상대 장수를 격파하고 본성을 함락하면 첫 승리 보상으로 명함을 얻습니다. 계절은 맵의 모습에, 풍향은 4분 30초마다 바뀌며 불후 제갈량이 방향을 바꿀 수 있습니다.']];lobbyModal('튜토리얼 '+(i+1)+' / '+steps.length,'<h3>'+steps[i][0]+'</h3><p>'+steps[i][1]+'</p>'+lb(i===steps.length-1?'tutorialDone':'tutorialNext',i===steps.length-1?'완료':'다음','primary')+lb('tutorialDone','건너뛰기'));}
function showRecipe(n){const req=PROG.requirements(n);let html='<div class="recipe_top">'+Art.icon(n,120)+'<div><h3>[불후] '+n+'</h3><small>EX · 고유 / 제1스킬 강화</small></div></div><ul class="recipe_list">'+req.map(x=>'<li><span>'+x.options.join(' / ')+'</span><b>'+x.cost+'성 이상 · '+(x.choice?'충족':'미충족')+'</b></li>').join('')+'</ul><h3>변경 스킬</h3>'+[3,0].map(i=>{let k=PROG.variant(n).sk[i];return '<p><strong>'+k.name+'</strong><br>'+k.msg+'</p>'}).join('')+lb('craftConfirm '+n,'재료 소비 후 조합','primary',req.some(x=>!x.choice)||LP.ex[n]?'disabled':'');lobbyModal('불후 조합',html)}
$(document).on('change','#chapter_select',function(){const index=+$(this).val();if(index>=0&&index<EPISODES.length){campaignChapter=index;lobbyPage();$('#chapter_select').trigger('focus')}});
$(document).on('click','[data-lobby]',function(){const [cmd,arg]=$(this).data('lobby').split(' ');switch(cmd){
case 'profile':profile();break;
case 'settings':settings();break;
case 'saveProfile':{const name=$('#profile_name').val().trim().slice(0,16);if(!name){$('#profile_name').trigger('focus');break;}const saved=AUTH.update({name});close();lobbyPage();toastLobby(saved?'군주명을 저장했습니다.':'이번 실행에만 적용됩니다.');$lobby.find('[data-lobby="profile"]').trigger('focus');break;}
case 'saveSettings':{const zoom=+$('#setting_zoom').val(),motion=$('#setting_motion').prop('checked');const saved=AUTH.update({zoom,motion});preferred=zoom;close();lobbyPage();toastLobby(saved?'설정을 저장했습니다.':'이번 실행에만 적용됩니다.');$lobby.find('[data-lobby="settings"]').trigger('focus');break;}
case 'signOut':AUTH.end();showLogin();break;
case 'tab':lobbyPage(arg);$lobby.find('[data-lobby="tab '+arg+'"]').trigger('focus');break;
case 'fac':campaignFaction=arg;lobbyPage();$lobby.find('[data-lobby="fac '+arg+'"]').trigger('focus');break;
case 'chapter':if(+arg>=0&&+arg<EPISODES.length){campaignChapter=+arg;lobbyPage();$('#chapter_select').trigger('focus');}break;
case 'tutorial':showTutorial(0);break;
case 'tutorialNext':showTutorial(tutorialPage+1);break;
case 'tutorialDone':LP.tutorial=true;PROG.save();close();$lobby.find('[data-lobby="tutorial"]').trigger('focus');break;
case 'stage':{const list=PROG.stages,st=list[+arg];if(!STORY.isUnlocked(list,+arg,LP.cleared))break;
 const deploy=st.availableHeroes.filter(n=>LP.cards[n]||LP.ex[n]),entry=LP.deck.filter(n=>st.availableHeroes.includes(n));
 const initial=Object.entries(st.enemyUnits.reduce((counts,n)=>(counts[n]=(counts[n]||0)+1,counts),{})).map(([n,k])=>'<li>'+Art.icon(n,32)+'<span>'+n+' · '+U[n].k*k+'기/웨이브'+(k>1?' ('+k+'건물)':'')+'</span></li>').join('');
 const reserve=units.filter(u=>st.reinforcementFamilies.includes(u.f)&&u.t===1).map(u=>u.n).join(' · ');
 const upgradeTypes=units.filter(u=>st.enemyUnits.concat(units.filter(x=>st.reinforcementFamilies.includes(x.f)&&x.t===1).map(x=>x.n)).some(n=>U[n].f===u.f)&&u.t>1&&u.t<=st.unitTier&&(u.t<4||st.n)&&(u.a==='공통'||u.a===st.f)).map(u=>u.n).join(' · ');
 const ally=units.filter(u=>STORY.unitAllowed(st,u)&&u.t===1).map(u=>u.n).join(' · ');
 const special=units.filter(u=>STORY.unitAllowed(st,u)&&u.t===4).map(u=>u.n).join(' · ');
 const reward=(st.rewardCard?st.rewardCard+' 명함 1장 · ':'')+jadeAmount(st.reward);
 const heroNotice=!st.heroEnabled?'아직 장수 소환이 해금되지 않았습니다.':!entry.length?'조건에 맞는 편성 장수가 없어 병종만으로 도전합니다.':'출전 엔트리: '+entry.join(' · ');
 lobbyModal(STORY.stageCode(st)+' · '+st.beat,'<div class="stage_details">'+(st.n?'<div class="recipe_top">'+Art.icon(st.n,100)+'<div><strong>상대 '+st.n+'</strong><p>'+st.season+' 전장 · '+PROG.grades[PROG.rank[st.n]]+'</p></div></div>':'<p>상대 '+st.opponent+' · '+st.season+' 전장</p>')+'<p>'+st.text+'</p>'+(st.unlocks?'<p><strong>이번 스테이지 해금: </strong>'+st.unlocks+'</p>':'')+'<div class="stage_rules"><h3>전장 · '+st.map.size+'</h3><p>'+st.map.path+'</p><p>진영별 일반 병력 최대 '+st.map.cap+'기</p>'+(st.map.defenses.length?'<p>방어시설 상실 보상: '+st.map.defenses.map(d=>d.name+' '+RECOVERY.awards[d.name]+'금').join(' · ')+'</p>':'')+'<h3>적군 병종 · 초기 웨이브</h3><ul>'+initial+'</ul><h3>추가 생산 병종</h3><p>'+(reserve||'없음')+'</p><h3>적군 진화 가능</h3><p>'+(upgradeTypes||'없음')+'</p><h3>아군 사용 제한</h3><p>'+st.allowedFactions.join(' · ')+' 장수 및 특수병종 · T'+st.unitTier+'까지</p><p>기본병종: '+ally+'</p><p>'+heroNotice+'</p><p>보유 중 사용 가능 장수 '+deploy.length+'명 / 전체 '+st.availableHeroes.length+'명</p><details><summary>사용 가능 장수 목록</summary><p>'+(st.availableHeroes.join(' · ')||'없음')+'</p></details><details><summary>사용 가능 특수병종 목록</summary><p>'+(special||'아직 해금되지 않음')+'</p></details></div><p>승리 조건: 적 본성 함락</p><p>'+(LP.cleared[st.id]?'첫 승리 보상 수령 완료':'첫 승리: '+reward)+'</p>'+lb('launch '+arg,'전투 입장 · '+PREP+'초 준비','primary')+'</div>');break;}
case 'launch':{const list=PROG.stages;if(!STORY.isUnlocked(list,+arg,LP.cleared))break;close();launch(list[+arg]);break;}
case 'practice':launch(null);break;
case 'entry':if(LP.deck.includes(arg))LP.deck=LP.deck.filter(n=>n!==arg);else if(LP.deck.length<8&&(LP.cards[arg]||LP.ex[arg]))LP.deck.push(arg);else return toastLobby('최대 8명까지 편성할 수 있습니다.');PROG.save();lobbyPage();$lobby.find('[data-lobby="entry '+arg+'"]').trigger('focus');break;
case 'variant':LP.variants[arg]=!LP.variants[arg];PROG.save();lobbyPage();$lobby.find('[data-lobby="variant '+arg+'"]').trigger('focus');break;
case 'detail':lobbyModal('장수 정보',heroDetail(H[arg],true,true));break;
case 'exDetail':lobbyModal('장수 정보',heroDetail(PROG.variant(arg),true,true));break;
case 'heroReturn':close();break;
case 'draw':{const n=PROG.draw();lobbyPage();if(n){$('#draw_result').html(Art.icon(n,140)+'<strong>['+PROG.grades[PROG.rank[n]]+'] '+n+' 획득</strong><p>로비 '+Math.min(5,LP.cards[n])+'성</p>').attr('tabindex','-1').trigger('focus');}break;}
case 'recipe':showRecipe(arg);break;
case 'craftConfirm':lobbyModal('조합 확인','<p>표시된 재료 카드를 소비하여 [불후] '+arg+'를 제작합니다. 소비된 장수는 보유 수가 0이 되면 편성할 수 없습니다.</p>'+lb('craft '+arg,'확정','primary')+lb('recipe '+arg,'취소'));break;
case 'craft':if(PROG.craft(arg)){close();lobbyPage();toastLobby('[불후] '+arg+' 조합 완료')}else showRecipe(arg);break;
}});

if(AUTH.active())openLobby();else showLogin();
let last=performance.now();
$(document).on('visibilitychange',()=>{last=performance.now()});
function loop(now){let elapsed=Math.max(0,(now-last)*.001),dt=Math.min(.22,elapsed);last=now;if(mode!=='lobby'&&!over&&!document.hidden&&panel!=='pause'){if(!go){prepare(elapsed);}else {acc+=dt*speed;while(acc>=.05&&!over){step(.05);acc-=.05}}}
 if(mode!=='lobby'&&now-lastView>180){hud();lastView=now}if(mode!=='lobby'&&now-frame>30){draw();frame=now}requestAnimationFrame(loop)}
requestAnimationFrame(loop)
});
