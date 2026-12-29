// Campaign rules and stable stage IDs. Adding EPISODES entries extends the campaign.
const STORY=(()=>{
const PHASES=[
 {name:'전초전',enemy:'적 전초군',hint:'초기 적군을 정리하고 진격로를 확보한다.'},
 {name:'전열 공방',enemy:'적 전열군',hint:'적군의 병종에 맞춰 전열을 구성한다.'},
 {name:'요충지 공방',enemy:'적 수비군',hint:'적 관문과 요충지를 돌파한다.'},
 {name:'군단 결전',enemy:'적 주력군',hint:'주력군과 맞서 적 본성을 함락한다.'}
];
const FIRST_CHAPTER_UNLOCKS={1:'농민 · 징집병',2:'투석병',3:'척후병 · 영령각 · 장수 소환',4:'약초꾼 · 시장',5:'서생',6:'T2 진화',8:'T3 진화',10:'T4 특수병종'};
const CHAPTER_HEROES={
 1:'유비 관우 장비 간옹 장각 조조 손견 공손찬 악진 대교 유표',
 8:'하후돈 하후연 조인 전위 허저',
 9:'원소 원술 마등 화웅 여포 고순 안량 문추 동탁 초선',
 11:'여령기',
 14:'전풍 저수 조운',
 18:'가후 노식',
 19:'황권',
 20:'태사자',
 22:'미부인 감부인',
 24:'순욱 곽가 순유 정욱 조비',
 25:'손책 주유 장소 한당 정보 황개 주태 소교 엄백호',
 28:'방덕',
 31:'장료 서황 장합 우금',
 38:'손권 제갈근 노숙 능통 감녕 서성',
 42:'서서 등지',
 45:'제갈량 황월영',
 51:'손상향',
 56:'방통',
 62:'황충 위연',
 66:'마초',
 68:'법정',
 69:'오부인 장완',
 71:'마량 비의',
 73:'여몽',
 78:'관흥 장포',
 81:'화타 사마의',
 84:'육손',
 86:'맹획 축융',
 90:'강유',
 97:'문앙 육항'
};
// Length includes both production fields (410 world units each).
function battlefield(ch=0,number=0){
 const small=ch===1&&number<17, border=ch===1||ch>=2&&ch<6;
 const length=ch===0?2400:small?1400:border?1840:ch<16?2400:ch<31?2800:3200;
 const size=ch===0?'표준':small?'소규모':border?'중규모':ch<16?'대규모':ch<31?'광역':'대군단';
 const cap=ch===0?180:small?60:border?100:ch<16?140:180;
 const defenses=ch===0?[{name:'관문',at:.52,hp:6500}]:small?[]:border?[{name:'경계지',at:.52,hp:3500}]:[{name:'경계지',at:.30,hp:3500},{name:'관문',at:.65,hp:6500}];
 const path=['본진',...defenses.slice().reverse().map(d=>d.name),'요충지',...defenses.map(d=>d.name),'본진'].join(' – ');
 return {length,size,cap,defenses,path};
}
function createStages(roster,codes,rank,season,heroes){
 const heroUnlock={};for(const [chapter,names] of Object.entries(CHAPTER_HEROES))for(const n of names.split(' '))if(heroes[n])heroUnlock[n]=+chapter;
 // Existing roster members not named in the timeline become available during the middle story.
 for(const n of Object.keys(heroes))if(!heroUnlock[n])heroUnlock[n]=70;
 const stages=[];
 EPISODES.forEach(([chapter,fac,boss,enemyFaction,beatText],chapterIndex)=>{
  const ch=chapterIndex+1,allowedFactions=[...fac],beats=beatText.split('|');
  if(beats.length!==5)throw Error('Episode '+ch+' needs five story beats.');
  for(let number=1;number<=20;number++){
   const beat=beats[Math.floor((number-1)/4)],phase=PHASES[(number-1)%4];
   const final=number===20,n=final&&heroes[boss]?boss:null;
   const heroEnabled=ch>1||number>=3,availableHeroes=Object.keys(heroes).filter(h=>heroEnabled&&heroUnlock[h]<=ch&&allowedFactions.includes(heroes[h].a));
   const maxTier=ch>1?4:number<6?1:number<8?2:number<10?3:4;
   const families=[0,1];if(ch>1||number>=2)families.push(3);if(ch>1||number>=3)families.push(2);if(ch>1||number>=4)families.push(5);if(ch>1||number>=5)families.push(4);
   const support=ch===1&&number<2?'농민':((number+chapterIndex)%3===0&&families.includes(2))?'척후병':families.includes(3)?'투석병':'징집병';
   const extra=families.includes(4)&&number%4===0?'서생':families.includes(5)&&number%4===3?'약초꾼':'농민';
   const enemyUnits=ch===1&&number===1?['농민']:ch===1&&number===2?['농민','징집병']:['징집병',support,extra];
   const reinforcementFamilies=ch===1&&number<5?[]:families.filter(f=>f!==0);
   const playerUnits=ch===1&&number===1?['농민']:ch===1&&number===2?['농민','징집병']:['징집병',families.includes(3)?'투석병':'척후병','농민'];
   const enemyFortScale=ch===1?0.16+number*.01:Math.min(1.08,.39+(ch-2)*.009+((number-1)%4)*.025);
   stages.push({id:'episode-'+ch+'-'+number,index:stages.length,chapterIndex,number,chapter,title:beat+' · '+(final?'최종전':phase.name),beat,
    f:enemyFaction,allowedFactions,heroEnabled,availableHeroes,heroUnlock,unitTier:maxTier,families,enemyUnits,reinforcementFamilies,playerUnits,enemyFortScale,
    map:battlefield(ch,number),n,opponent:n||phase.enemy,season:season[chapterIndex%4],rewardCard:n,reward:n?(rank[n]===4?180:100):10,
    tutorial:ch===1,marketEnabled:ch>1||number>=4,shrineEnabled:heroEnabled,unlocks:ch===1?FIRST_CHAPTER_UNLOCKS[number]||'':'',
    text:chapter+' — '+beat+'. '+(ch===1?'기초 병종과 건설을 익히며 ': '')+phase.hint+(n?' '+n+'의 군단과 결전을 치른다.':'')
   });
  }
 });
 return stages;
}
function isUnlocked(list,index,cleared){return index>=0&&index<list.length&&(index===0||!!cleared[list[index-1].id]||!!cleared[list[index].id]);}
function currentChapter(list,cleared){const next=list.find(st=>!cleared[st.id]);return (next||list[list.length-1]).chapterIndex;}
function stageCode(st){return (st.chapterIndex+1)+'-'+st.number;}
function unitAllowed(st,u){return !st||(st.families.includes(u.f)&&u.t<=st.unitTier&&(u.a==='공통'||st.allowedFactions.includes(u.a)));}
return {battlefield,createStages,isUnlocked,currentChapter,stageCode,unitAllowed};
})();
