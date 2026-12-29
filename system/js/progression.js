// Lobby rules: data-driven, local prototype. No network or purchasing.
const PROG=(()=>{
const grades=['범부','양장','호걸','명장','영웅','불후'],codes=['D','C','B','A','S','EX'];
const roster={
 '촉':{D:'간옹 등지 감부인 미부인 오부인',C:'관흥 장포 마량',B:'장완 비의 황월영',A:'마초 황충 위연 손상향 서서',S:'유비 관우 장비 조운 제갈량 방통 법정 강유'},
 '위':{D:'악진 조비',C:'우금 방덕 순유',B:'서황 조인 정욱',A:'하후연 장합 전위 순욱',S:'조조 사마의 곽가 장료 하후돈 가후 허저 문앙'},
 '오':{D:'대교 소교',C:'한당 정보 제갈근',B:'주태 능통 장소',A:'손책 태사자 황개 서성',S:'손견 손권 주유 육손 감녕 노숙 여몽 육항'},
 '군':{D:'유표 여령기',C:'화웅 문추 축융',B:'고순 원술 저수 노식',A:'마등 안량 전풍 초선',S:'화타 장각 동탁 여포 원소 공손찬 맹획 엄백호'}
};
const extra={'노식':['군','전략 지휘','전풍'],'서서':['촉','책략 지원','마량'],'감부인':['촉','지원','황월영'],'미부인':['촉','지원','황월영'],'오부인':['촉','지원','황월영']};
for(const [n,[a,role,ref]] of Object.entries(extra)){const h=DB.H[ref];DB.H[n]={...h,n,a,role,sk:h.sk.map(k=>({...k})),draft:true};}
const rank={};for(const [fac,map] of Object.entries(roster))for(const [code,names] of Object.entries(map))for(const n of names.split(' ')){if(!DB.H[n])throw Error(n);rank[n]=codes.indexOf(code);DB.H[n].grade=rank[n];}
const season=['봄','여름','가을','겨울'],direction=['북','북동','동','남동','남','남서','서','북서'];
const stages=STORY.createStages(roster,codes,rank,season,DB.H);
const exNames=Object.values(roster).flatMap(r=>r.S.split(' '));
const recipes={};
for(const n of exNames){const h=DB.H[n],r=roster[h.a],s=r.S.split(' ').filter(x=>x!==n),a=r.A.split(' '),b=r.B.split(' '),c=r.C.split(' '),d=r.D.split(' '),i=r.S.split(' ').indexOf(n);recipes[n]=[[n],[s[i%s.length]],[s[(i+2)%s.length]],[b[i%b.length]],[a[i%a.length]],[a[(i+1)%a.length]],[d[i%d.length]],[...c]];}
recipes['유비']=[['유비'],['관우'],['장비'],['노식'],['서서'],['손상향'],['감부인','미부인','오부인'],roster['촉'].C.split(' ')];
const exSkills={
 '제갈량':{0:{name:'동남풍',typ:'wind',q:'',v:155,t:8,mag:true,sec:28,range:9,msg:'반경 4m 적 최대 8명에 마법 위력 155%. 풍향을 적진 방향으로 변경.'},3:{name:'신기묘산',typ:'zone',q:'heaven',v:50,t:8,mag:true,sec:42,range:9,msg:'천기누설 영역(반경 4m, 10초). 영역 안 적 위력 −50%, 마방 −20%. 이탈 시 해제.'}},
 '엄백호':{0:{name:'교묘한 탈출',typ:'escape',q:'',v:0,t:1,mag:false,sec:55,range:0,msg:'체력 30% 이하일 때 10초 은신(타겟 지정 불가), 아군 최후방으로 이동.'},3:{name:'동오의 덕왕',typ:'aura',q:'weak',v:15,t:8,mag:false,sec:0,range:6,msg:'자신 중심 6m 적군 위력 −15%.'}}
};
const exTitles={
 '유비':['인심귀일','한실의 대의'],'관우':['적진을 가르다','군신의 위엄'],'장비':['천둥의 포효','만부부당'],'조운':['흰 용의 돌파','단기구주'],'방통':['연환의 격류','봉추의 지략'],'법정':['기습의 맥','은원필보'],'강유':['북진의 검','계승의 의지'],
 '조조':['천하포석','난세의 결단'],'사마의':['잠룡의 계책','인내의 공략'],'곽가':['선견의 계','기재의 통찰'],'장료':['합비의 돌파','위진강동'],'하후돈':['강철의 돌격','불굴의 눈'],'가후':['연쇄의 계','난세의 통찰'],'허저':['호랑이의 방벽','철위의 기백'],'문앙':['번개의 진격','청년의 용맹'],
 '손견':['강동의 검','맹호의 기상'],'손권':['강동의 명령','장강의 주인'],'주유':['적벽의 불결','대도독의 풍류'],'육손':['연영의 불길','정중동의 지략'],'감녕':['야습의 파도','백기의 위세'],'노숙':['연합의 약속','대국의 시야'],'여몽':['백의의 진격','문무통달'],'육항':['강변의 방진','수성의 노련함'],
 '화타':['회생의 손','명의의 맥'],'장각':['황천의 뇌우','태평의 주술'],'동탁':['철갑의 위압','서량의 폭군'],'여포':['방천극의 일섬','비장의 위세'],'원소':['사세의 진군','명문의 위엄'],'공손찬':['백마의 돌격','변방의 기백'],'맹획':['남중의 맹수','칠종의 불굴']};
function variant(n){const h=DB.H[n];const sk=h.sk.map(k=>({...k}));if(exSkills[n]){for(const i of [0,3])sk[i]={...sk[i],...exSkills[n][i]};}else for(const [j,i] of [0,3].entries()){const k=sk[i];let v=Math.round(k.v*1.22);sk[i]={...k,name:exTitles[n][j],v,sec:k.sec?Math.max(4,Math.round(k.sec*.9)):0,msg:k.typ==='pet'?k.msg+' · 소환물 체력·위력 +22%, 재사용 '+Math.max(4,Math.round(k.sec*.9))+'초':k.msg.replace(String(k.v)+'%',String(v)+'%')+' · 불후 강화 (효과 '+v+'%, 재사용 '+(k.sec?Math.max(4,Math.round(k.sec*.9))+'초':'상시')+')'};}return {...h,sk,grade:5,ex:true};}
const initial=()=>({v:1,cards:{간옹:1,악진:1,대교:1,유표:1},ex:{},cleared:{},gems:600,deck:['간옹','악진','대교','유표'],variants:{},tutorial:false,elo:1000});
let state;try{state=JSON.parse(localStorage.getItem('tk83-state'))}catch(e){}if(!state||state.v!==1)state=initial();
function save(){try{localStorage.setItem('tk83-state',JSON.stringify(state))}catch(e){return false}return true}
function complete(st){if(state.cleared[st.id])return false;state.cleared[st.id]=true;if(st.rewardCard)state.cards[st.rewardCard]=(state.cards[st.rewardCard]||0)+1;state.gems+=st.reward;save();return true}
function requirements(n){let used={};return recipes[n].map(options=>{let cost=rank[options[0]]+1;let choice=options.find(x=>Math.min(5,state.cards[x]||0)>=cost&&(state.cards[x]||0)-(used[x]||0)>=cost);if(choice)used[choice]=(used[choice]||0)+cost;return {options,cost,choice}})}
function craft(n){if(state.ex[n]||!recipes[n])return false;const req=requirements(n);if(req.some(x=>!x.choice))return false;for(const {choice,cost} of req)state.cards[choice]-=cost;state.ex[n]=true;state.variants[n]=true;state.deck=state.deck.filter(x=>state.cards[x]>0||state.ex[x]);save();return true}
function draw(){if(state.gems<100)return null;state.gems-=100;let x=Math.random()*100,r=x<38?0:x<68?1:x<88?2:x<97?3:4;let pool=Object.keys(rank).filter(n=>rank[n]===r),n=pool[Math.floor(Math.random()*pool.length)];state.cards[n]=(state.cards[n]||0)+1;save();return n}
return {grades,codes,roster,rank,season,direction,stages,exNames,recipes,variant,state,save,complete,requirements,craft,draw,extra};
})();
