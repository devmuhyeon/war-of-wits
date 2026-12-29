// Defensive loss compensation. No rewards for capturing or destroying the enemy's structures.
const RECOVERY=(()=>{
 const awards=Object.freeze({'경계지':400,'관문':700});
 function award(fort){
  const amount=awards[fort.n]||0;
  if(!fort.fort||fort.hp>0||fort.recoveryPaid||!amount)return 0;
  fort.recoveryPaid=true;
  return amount;
 }
 function plan({units,buildings,budget,opponents,families,maxTier,faction,leaders}){
  if(budget<=0)return null;
  const scores=[0,0,0,0,0,0];
  for(const u of opponents)if(u.f<6&&u.hp>0)scores[u.f]+=u.t||1;
  const priority=[3,2,4,1,0,5].sort((a,b)=>scores[b]-scores[a])[0];
  const counter=[1,3,1,2,1,2][priority],target=families.includes(counter)?counter:1;
  const allowed=u=>families.includes(u.f)&&u.t<=maxTier&&(u.t<4||leaders.some(h=>u.a==='공통'||(h.a===u.a&&(!faction||u.a===faction))));
  const empty=buildings.findIndex(b=>!b),count=buildings.filter(Boolean).length;
  const upgrades=buildings.flatMap((b,i)=>!b?[]:units.filter(u=>u.f===b.f&&u.t===b.t+1&&allowed(u)&&u.cost<=budget).map(u=>({index:i,unit:u,score:(u.f===target?8:0)-u.t}))).sort((a,b)=>b.score-a.score);
  // Rebuild missing counter units first, then improve existing production if affordable.
  const base=units.find(u=>u.f===target&&u.t===1&&allowed(u)&&u.cost<=budget);
  const targetBuildings=buildings.filter(u=>u&&u.f===target).length;
  if(empty>=0&&base&&(count<5||targetBuildings<2))return {index:empty,unit:base};
  if(upgrades.length)return upgrades[0];
  if(empty>=0&&base)return {index:empty,unit:base};
  return null;
 }
 return {awards,award,plan};
})();
