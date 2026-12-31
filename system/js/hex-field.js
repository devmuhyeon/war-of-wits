/* 군략쟁패 — hex field simulation. Coordinates: odd-r, 7 × 30. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HEX=api})(globalThis,function(){
'use strict';
const COLS=7,ROWS=30,W=384,R=W/(7.5*Math.sqrt(3)),DX=Math.sqrt(3)*R,DY=1.5*R,L=2*R+29*DY;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),id=(r,c)=>r*COLS+c,valid=(r,c)=>r>=0&&r<ROWS&&c>=0&&c<COLS;
const coords=i=>[Math.floor(i/COLS),i%COLS],center=i=>{let [r,c]=coords(i);return{x:DX*(c+.5+(r%2)*.5),y:R+r*DY}};
const cube=i=>{let [r,c]=coords(i),x=c-(r-(r&1))/2;return[x,-x-r,r]};
const distance=(a,b)=>{if(a==null||b==null)return Infinity;let x=cube(a),y=cube(b);return Math.max(...x.map((v,i)=>Math.abs(v-y[i])))};
const near=i=>{let [r,c]=coords(i),o=r&1;return [[r-1,c+o-1],[r-1,c+o],[r,c+1],[r+1,c+o],[r+1,c+o-1],[r,c-1]].filter(x=>valid(...x)).map(x=>id(...x))};
const region=r=>r<3?'building':r<5?'spawn':r<25?'combat':r<27?'spawn':'building';
const territory=r=>r<11?1:r>=19?0:-1;
const spawnRow=j=>j?4:25,fortRow=j=>j?7:22,lordTile=j=>id(spawnRow(j),3);
const plot=(j,k)=>id(j?2-Math.floor(k/7):27+Math.floor(k/7),j?6-k%7:k%7);
const ranged=a=>!a.disarmed&&(a.f===3||a.f===4||a.f===5||a.f===6&&a.g>=2||a.f===7&&a.g>=2);
const cavalry=a=>a.f===2&&a.n!=='상병'&&a.n!=='코끼리';
const swimmer=a=>!!a.swim||/등갑|해번병|금범|감녕|주태|한당|황개|정보|능통/.test(a.n);
const missile=a=>ranged(a)&&a.f!==5;
const terrainMiss={plain:1,hill:80,rock:40,bush:80,tree:80,trench:40,desert:0,swamp:0,water:0,bridge:0};
const miss=(a,b,tile)=>1-(1-(missile(a)?(terrainMiss[tile?.trench?'trench':tile?.bridge?'bridge':tile?.base]||0)/299*(a.f===4||a.f===6&&a.m>a.p?.79:1):0))*(1-clamp((b.z||0)*.0006*.3445,0,1));
const dirs=[[0,1],[1,2],[2],[2,3],[3,4],[4,5],[5],[5,0]];
function directionNeighbors(i,wind){let [r,c]=coords(i),o=r&1;let ns=[[r-1,c+o-1],[r-1,c+o],[r,c+1],[r+1,c+o],[r+1,c+o-1],[r,c-1]];return dirs[wind].map(x=>ns[x]).filter(x=>valid(...x)).map(x=>id(...x))}
function create(ch=0,no=0){
 const tiles=Array.from({length:210},(_,i)=>({id:i,r:coords(i)[0],c:coords(i)[1],...center(i),base:'plain',bridge:0,trench:false,fire:0,flood:0,apple:false}));
 const mirror=i=>209-i;
 // 42 special cells (30% of 140), symmetrical in practice. Story uses distinct deterministic layouts.
 let shift=ch?(ch+no)%2:0;
 const pairs=[['hill',[[10,0],[12,1],[15,0]]],['rock',[[8,0],[13,5]]],['desert',[[11,5],[13,0]]],['swamp',[[12,6]]],['bush',[[9,1],[11,2],[14,5],[13,3]]],['tree',[[10,5]]],['trench',[[8,4],[12,4]]],['water',[[14,0],[14,1],[14,2]]],['hill',[[9,5],[13,2],[11,0]]]];
 for(const [type,list] of pairs)for(const [r,c0] of list){let c=shift?6-c0:c0,i=id(r,c);for(const k of [i,mirror(i)]){let t=tiles[k];if(type==='trench')t.trench=true;else t.base=type;if(type==='tree')t.apple=true}}
 const bridge=id(14,shift?5:1);for(const k of [bridge,mirror(bridge)])tiles[k].bridge=600;
 return tiles;
}
function normalize(a){a.g=a.f===5?3:ranged(a)?clamp(Math.round(a.g),2,4):1;a.minRange=missile(a)?2:0;a.s=cavalry(a)?4:ranged(a)?2:a.n==='방벽'?0:3;a.vision=3;a.swim=swimmer(a);return a}
function battleLength(a){return a.g||1}
function speed(a,t){return Math.min(5,a.s+(a.charge?1:0))*(t.base==='desert'?.5:t.base==='swamp'?.25:t.base==='water'&&!t.bridge?.75:1)}
function isWater(t){return t.base==='water'&&!t.bridge||t.flood>0}
function pass(t,a){return t&&region(t.r)!=='building'&&!(t.base==='rock'&&cavalry(a))&&(!isWater(t)||a.swim)}
function priority(a,b){let type=x=>cavalry(x)?'c':ranged(x)?'r':'s',p=cavalry(a)?['r','c','s']:ranged(a)?['s','c','r']:['c','r','s'];return p.indexOf(type(b))}
function sortTargets(a,x,y){return priority(a,x)-priority(a,y)||distance(a.tile,x.tile)-distance(a.tile,y.tile)||x.id-y.id}
function win(lords){let dead=lords.map(x=>x.hp<=0);return dead.every(Boolean)?'draw':dead[0]?1:dead[1]?0:null}
class Field{
 constructor(tiles,callbacks={}){this.tiles=tiles;this.cb=callbacks;this.units=[];this.forts=[];this.lords=[];this.now=0;this.queue=[0,0]}
 set(units,forts,lords){this.units=units;this.forts=forts;this.lords=lords}
 wall(i){let r=coords(i)[0];return this.forts.find(f=>f.hp>0&&coords(f.tile)[0]===r)}
 occupants(i,a){return this.units.filter(b=>b!==a&&b.hp>0&&(b.tile===i||b.move?.to===i))}
 open(i,a){let t=this.tiles[i];return pass(t,a)&&(!this.wall(i)||this.wall(i).team===a.team)&&!this.lords.some(b=>b.tile===i&&b.hp>0)&&(!this.occupants(i,a).length||region(t.r)==='spawn'&&territorySpawn(t.r)===a.team)}
 put(a,i,delay=0){normalize(a);a.tile=i;Object.assign(a,center(i));a.ready=this.now+delay;a.lastCombat=-Infinity;a.burn=0;a.burnAt=0;a.burnTick=0;a.fireExit=0;a.lastHit=null;return a}
 waiting(j){return this.units.filter(a=>a.hp>0&&a.team===j&&region(this.tiles[a.tile].r)==='spawn').length}
 seed(a,nearTile){let j=a.team,i=nearTile;if(i==null){if(this.waiting(j)>=21)return false;let n=this.queue[j]++%13;let choices=[...Array(14)].map((_,k)=>id(j?4-Math.floor(k/7):25+Math.floor(k/7),j?6-k%7:k%7)).filter(k=>k!==lordTile(j));i=choices[n]}else if(!this.open(i,a)){i=near(i).find(k=>this.open(k,a));if(i==null)return false}
 this.put(a,i,ranged(normalize(a))?.5:0);return true}
 visible(team,b){if(b.team===team)return true;if(b.hidden||b.hiddenUntil>this.now)return false;return this.units.some(a=>a.hp>0&&a.team===team&&distance(a.tile,b.tile)<=(a.vision||3)+(this.tiles[a.tile].base==='hill'?2:0))||this.lords.some(a=>a.team===team&&a.hp>0&&distance(a.tile,b.tile)<=3)}
 path(a,goal){let start=a.tile,q=[start],seen=new Map([[start,null]]);for(let k=0;k<q.length;k++){let i=q[k];if(i!==start&&goal(i)){while(seen.get(i)!==start)i=seen.get(i);return i}for(let n of near(i))if(!seen.has(n)&&this.open(n,a)){seen.set(n,i);q.push(n)}}return null}
 move(a,to){if(to==null||!this.open(to,a))return false;let s=speed(a,this.tiles[to]);if(s<=0)return false;a.move={from:a.tile,to,start:this.now,end:this.now+2/s};return true}
 finish(a){if(!a.move)return false;let m=a.move,p=center(m.from),q=center(m.to),f=clamp((this.now-m.start)/(m.end-m.start),0,1);a.x=p.x+(q.x-p.x)*f;a.y=p.y+(q.y-p.y)*f;a.moveUntil=this.now+.11;if(f<1)return true;a.tile=m.to;a.move=null;if(cavalry(a)){a.travel=(a.travel||0)+1;a.charge=a.travel>=3;if(this.tiles[a.tile].base==='swamp'){a.charge=false;a.travel=0}}let t=this.tiles[a.tile];if(t.base==='bush'){a.ambush=this.now+20;a.hidden=true}else{a.hidden=false;a.ambush=0}if(t.apple&&a.hp<a.h){a.hp=Math.min(a.h,a.hp+a.h*.2);t.apple=false;t.appleAt=this.now+30}return false}
 ignite(i){let t=this.tiles[i];if(!t||t.fire>this.now||['rock','desert'].includes(t.base)||t.trench||t.base==='water'&&!t.bridge)return false;t.fire=this.now+40;t.spread=this.now+(['bush','tree'].includes(t.base)?15:20);return true}
 clearBurn(a){a.burn=0;a.burnAt=0;a.fireExit=0}
 terrain(dt,wind){let n=this.now,spread=[];for(let t of this.tiles){
 if(t.appleAt&&t.appleAt<=n){t.apple=true;t.appleAt=0}
 if(t.base==='desert'&&near(t.id).some(i=>isWater(this.tiles[i])))t.base='swamp';
 if(t.trench&&!t.flood&& !t.flooded&&near(t.id).some(i=>isWater(this.tiles[i]))){t.flood=n+20;t.flooded=true;for(let a of this.units.filter(a=>a.tile===t.id&&a.hp>0)){a.hp-=a.h*.1;if(!a.swim)this.escapeWater(a)}}
 if(t.flood&&t.flood<=n)t.flood=0;
 if(t.fire){if(t.fire<=n||!t.bridge&&near(t.id).some(i=>isWater(this.tiles[i]))){t.fire=0;t.spread=0}else{if(t.bridge){t.bridge=Math.max(0,t.bridge-dt*15);if(!t.bridge){for(let a of this.units.filter(a=>a.tile===t.id&&a.hp>0)){if(!a.swim){a.hp-=a.h*.1;this.escapeWater(a)}}}}if(t.spread&&t.spread<=n){spread.push(...directionNeighbors(t.id,wind));t.spread=0}}}}
 for(let i of spread)this.ignite(i);
 for(let a of this.units){if(a.hp<=0)continue;let t=this.tiles[a.tile];if(a.drown){this.escapeWater(a);if(a.drown)a.hp-=a.h*.1*dt}if(isWater(t)&&a.swim)this.clearBurn(a);else if(t.fire>n){if(!a.burn){a.burn=1;a.burnAt=n+25}else if(a.burnAt&&n>=a.burnAt){a.burn=Math.min(3,a.burn+1);a.burnAt=n+25}if(a.fireExit){a.fireExit=0;a.burnAt=n+25}}else if(a.burn){if(!a.fireExit){a.fireExit=n+10;a.burnAt=0}if(n>=a.fireExit){a.burn--;a.fireExit=n+10}}if(a.burn)a.hp-=a.h*.005*a.burn*(/등갑/.test(a.n)?2:1)*dt;
 if(t.base==='bush'){let adjacent=this.units.some(b=>b.team!==a.team&&b.hp>0&&distance(a.tile,b.tile)<=1);if(adjacent)a.hidden=false;else if(n-a.lastCombat>=5)a.hidden=true}else a.hidden=false;}}
 escapeWater(a){a.move=null;let i=near(a.tile).find(i=>!isWater(this.tiles[i])&&this.open(i,a));if(i!=null){a.tile=i;Object.assign(a,center(i));a.drown=false}else a.drown=true}
 choose(a){let en=this.units.filter(b=>b.team!==a.team&&b.hp>0&&this.visible(a.team,b)),old=a.target;if(old&&old.hp>0&&!old.hidden&&!(old.hiddenUntil>this.now)&&distance(a.tile,old.tile)<=a.g+(ranged(a)?1:2))return old;
 if(a.lastHit&&en.includes(a.lastHit))return a.lastHit;
 let local=en.filter(b=>distance(a.tile,b.tile)<=a.g+(ranged(a)?1:2));if(local.length)return local.sort((x,y)=>sortTargets(a,x,y))[0];
 if(en.length)return en.sort((x,y)=>distance(a.tile,x.tile)-distance(a.tile,y.tile)||sortTargets(a,x,y))[0];
 return this.forts.find(f=>f.team!==a.team&&f.hp>0)||this.lords.find(f=>f.team!==a.team&&f.hp>0)}
 tick(dt,now,wind){this.now=now;this.terrain(dt,wind);let healers=new Map();let alive=this.units.filter(x=>x.hp>0).sort((a,b)=>Number(ranged(a))-Number(ranged(b))||a.id-b.id);
 for(let a of alive){if(a.hp<=0||a.drown||a.ready>now||a.stun>now||a.hiddenUntil>now||a.delay>now)continue;if(this.finish(a))continue;
 a.cd=Math.max(0,(a.cd||0)-dt*(now>=900?3:1));let t=this.tiles[a.tile];if(isWater(t)&&a.swim){let to=this.path(a,i=>!isWater(this.tiles[i]));this.move(a,to);continue}
 if(a.f===5){let pals=alive.filter(b=>b.team===a.team&&b.hp>0&&b.hp<b.h&&(healers.get(b)||0)<2).sort((x,y)=>x.hp/x.h-y.hp/y.h||distance(a.tile,x.tile)-distance(a.tile,y.tile)||x.id-y.id);let b=pals.find(b=>distance(a.tile,b.tile)<=3);if(b){healers.set(b,(healers.get(b)||0)+1);if(a.cd<=0){a.cd=a.c;b.hp=Math.min(b.h,b.hp+(a.n==='명의'&&b.hp/b.h<=.3?84:a.yHeal||0));this.cb.effect?.(a,b,'#97ff94')}continue}
 let target=pals[0]||alive.filter(b=>b.team===a.team&&b.f!==5).sort((x,y)=>distance(a.tile,x.tile)-distance(a.tile,y.tile))[0];if(target&&distance(a.tile,target.tile)>3)this.move(a,this.path(a,i=>distance(i,target.tile)<=3));continue}
 let b=this.choose(a);if(!b)continue;let d=distance(a.tile,b.tile),wall=b.fort&&!b.lord;if(wall)d=Math.min(...Array.from({length:7},(_,c)=>distance(a.tile,id(coords(b.tile)[0],c))));
 if(t.base==='bush'&&a.ambush>now&&d>a.g)continue;
 if(a.minRange&&d<a.minRange){let to=near(a.tile).filter(i=>this.open(i,a)&&distance(i,b.tile)>d).sort((x,y)=>distance(y,b.tile)-distance(x,b.tile))[0];if(this.move(a,to))continue;a.disarmed=true;a.g=1;a.minRange=0;a.p=Math.max(a.p||0,a.m||0)*.5;a.m=0;a.s=3}
 if(d<=a.g&&d>=a.minRange){a.target=b;a.pursuit=0;if(a.cd>0)continue;a.cd=a.c;a.hits++;a.attackUntil=now+.24;a.lastCombat=now;a.hidden=false;b.lastCombat=now;b.hidden=false;b.lastHit=a;let charge=a.charge;a.charge=false;a.travel=0;this.cb.attack?.(a,b,charge);continue}
 if(a.target===b){if((a.pursuit||0)>=2){a.target=null;a.pursuit=0;let alt=alive.filter(x=>x.team!==a.team&&x!==b&&this.visible(a.team,x)).sort((x,y)=>distance(a.tile,x.tile)-distance(a.tile,y.tile))[0];if(alt)b=alt;else continue}else a.pursuit=(a.pursuit||0)+1}else a.pursuit=0;
 let to=this.path(a,i=>wall?Math.min(...Array.from({length:7},(_,c)=>distance(i,id(coords(b.tile)[0],c))))<=a.g:distance(i,b.tile)<=a.g&&distance(i,b.tile)>=a.minRange);if(to==null){let current=distance(a.tile,b.tile);to=near(a.tile).filter(i=>this.open(i,a)&&distance(i,b.tile)<current).sort((x,y)=>distance(x,b.tile)-distance(y,b.tile))[0]}this.move(a,to);
 }}
}
function territorySpawn(r){return r<5?1:0}
return {COLS,ROWS,W,R,DX,DY,L,id,coords,center,distance,near,region,territory,plot,lordTile,fortRow,create,normalize,ranged,cavalry,miss,win,Field,directionNeighbors};
});
