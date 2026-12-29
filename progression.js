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
const chapters={'촉':['의병의 맹세','한실의 길','서천의 뜻','북벌의 유산'],'위':['난세의 기치','중원의 질서','북방의 전선','사마의의 시대'],'오':['강동의 시작','대강의 방어','강남의 연합','장강의 수호'],'군':['황건의 물결','군웅의 각축','변방의 맹약','천하의 길']};
const plot={
 '촉':['한실이 무너진 변방에서 작은 의병대를 이끈다. 유비가 민가를 지킬 병력을 맡기며, 당신은 민심과 군량을 모으기 시작한다.','전란에 떠밀린 백성을 이끌어 형주로 향한다. 관우·장비와 함께 통로를 열고 흩어진 인재를 규합한다.','서천으로 들어서며 험한 산길과 관문을 넘어야 한다. 방통과 법정이 서로 다른 진격책을 제안하고 당신은 보급선을 지킨다.','제갈량의 군략을 계승해 북방으로 향한다. 강유와 함께 마지막 관문을 시험하며 촉의 미래를 결정한다.'],
 '위':['난세에 뜻을 세운 조조가 당신을 별동대 지휘관으로 삼는다. 흩어진 병사와 군량을 정비한다.','중원 각지의 제후와 맞서며 전열과 보급을 점검한다. 조인과 하후연의 군대를 만나 전술을 익힌다.','북방의 기병과 수비선을 돌파해야 한다. 장료와 가후가 당신의 부대 운용을 시험한다.','사마의와 문앙이 새로운 전장의 질서를 두고 맞선다. 당신은 위의 군웅들과 마지막 방어선을 굳힌다.'],
 '오':['손견이 강동의 독자적인 군세를 정비한다. 당신은 강가의 작은 진지를 맡아 수비와 병력 운용을 익힌다.','손책의 뒤를 따라 강동 군현을 연결한다. 장강을 건너는 병력과 군량을 확보한다.','주유와 노숙이 연합을 계획한다. 여몽·육손과 함께 적의 진형을 무너뜨리는 법을 익힌다.','육항과 손권의 후계 군세가 강변의 요새를 지킨다. 당신은 강동의 방어선을 완성할 장수를 모은다.'],
 '군':['황건의 난으로 질서가 무너진다. 당신은 어느 한 나라에 속하지 않은 군웅들과 살아남을 길을 찾는다.','동탁과 원소 등 각지 제후가 세력을 넓힌다. 군웅들의 서로 다른 군세를 마주하며 협력자를 찾는다.','서량의 기병, 북평의 백마, 남중의 맹수까지 다양한 군세를 만난다. 당신은 이들의 전투 기술을 받아들인다.','군웅들의 결전이 시작된다. 엄백호와 같은 독립 세력까지 연합시켜 자신만의 군단을 완성한다.']};
const events={
 '간옹':'피난민의 통행로','등지':'사신의 약속','감부인':'피난민 호송','미부인':'잃어버린 수레','오부인':'서천의 안정','관흥':'청년의 첫 창','장포':'전열의 시험','마량':'백미의 보급책','장완':'군량 수송','비의':'화친의 서신','황월영':'기관의 실험','마초':'서량의 창끝','황충':'노장의 활','위연':'험로의 독단','손상향':'강동의 혼약','서서':'갈림길의 책략','유비':'의병의 깃발','관우':'장판의 수문장','장비':'단교의 함성','조운':'백마의 호위','제갈량':'천기의 시험','방통':'연환의 구상','법정':'서천의 계책','강유':'북벌의 결의',
 '악진':'선봉의 영지','조비':'군율의 검증','우금':'정렬된 창벽','방덕':'백마의 결투','순유':'군량의 회랑','서황':'정예의 행군','조인':'요새 방어','정욱':'수비의 계책','하후연':'먼 길의 기병','장합':'변형되는 전열','전위':'호위의 벽','순욱':'왕도의 책상','조조':'중원의 군령','사마의':'인내의 포석','곽가':'선견의 밤','장료':'합비의 길','하후돈':'불굴의 진격','가후':'계략의 교차','허저':'철벽의 호위','문앙':'질풍의 돌파',
 '대교':'강가의 구호','소교':'연합의 서신','한당':'강변 수비','정보':'노장의 명령','제갈근':'사절의 교섭','주태':'호위의 맹세','능통':'전열의 재정비','장소':'강동의 창고','손책':'소패왕의 진격','태사자':'두 장수의 결투','황개':'불길의 준비','서성':'강안의 방벽','손견':'강동의 맹호','손권':'장강의 군령','주유':'대도독의 전계','육손':'불꽃의 전선','감녕':'야간 기습','노숙':'연합의 보급','여몽':'백의의 행군','육항':'강동의 마지막 관문',
 '유표':'형주의 통행증','여령기':'기마의 맹세','화웅':'관문의 선봉','문추':'하북의 돌격','축융':'남중의 부름','고순':'함진의 방벽','원술':'옥새의 군진','저수':'하북의 계책','노식':'스승의 훈련','마등':'서량의 맹약','안량':'창 끝의 대결','전풍':'충언의 시험','초선':'군웅의 교란','화타':'전장의 의술','장각':'황천의 깃발','동탁':'서량의 위압','여포':'비장의 결전','원소':'하북의 대군','공손찬':'백마의 전선','맹획':'남중의 결집','엄백호':'산채의 왕'};
const stageLists={};
for(const f of Object.keys(roster)){const names=codes.slice(0,5).flatMap(c=>roster[f][c].split(' '));stageLists[f]=names.map((n,i)=>{const ch=Math.min(3,Math.floor(i/names.length*4));return {id:f+'-'+i,n,f,season:season[ch],chapter:chapters[f][ch],title:events[n],text:plot[f][ch]+' 이번 임무는 '+events[n]+'이다. '+n+'의 군단과 결전을 치러 뜻을 증명하면 그를 동료로 맞이할 수 있다.',reward:rank[n]===4?180:100}});}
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
function complete(st){if(state.cleared[st.id])return false;state.cleared[st.id]=true;state.cards[st.n]=(state.cards[st.n]||0)+1;state.gems+=st.reward;save();return true}
function requirements(n){let used={};return recipes[n].map(options=>{let cost=rank[options[0]]+1;let choice=options.find(x=>Math.min(5,state.cards[x]||0)>=cost&&(state.cards[x]||0)-(used[x]||0)>=cost);if(choice)used[choice]=(used[choice]||0)+cost;return {options,cost,choice}})}
function craft(n){if(state.ex[n]||!recipes[n])return false;const req=requirements(n);if(req.some(x=>!x.choice))return false;for(const {choice,cost} of req)state.cards[choice]-=cost;state.ex[n]=true;state.variants[n]=true;state.deck=state.deck.filter(x=>state.cards[x]>0||state.ex[x]);save();return true}
function draw(){if(state.gems<100)return null;state.gems-=100;let x=Math.random()*100,r=x<38?0:x<68?1:x<88?2:x<97?3:4;let pool=Object.keys(rank).filter(n=>rank[n]===r),n=pool[Math.floor(Math.random()*pool.length)];state.cards[n]=(state.cards[n]||0)+1;save();return n}
return {grades,codes,roster,rank,season,direction,stageLists,exNames,recipes,variant,state,save,complete,requirements,craft,draw,extra};
})();
