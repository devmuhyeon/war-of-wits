// 40px pixel figures. Entries are keyed by unit name, independent of combat data.
const FACTION_COLORS=Object.freeze({
 '촉':{cloth:'#34865b',accent:'#83d6a4',label:'녹색'},
 '위':{cloth:'#3769ab',accent:'#9dc7ff',label:'청색'},
 '오':{cloth:'#b84640',accent:'#ffaaa2',label:'적색'},
 '군':{cloth:'#af813a',accent:'#ffda89',label:'황토색'}
});
const Art=($=>{
const designs={},cache=new Map(),pets='늑대 호랑이 코끼리 독사 연노 방벽'.split(' ');
const palette={흙:'b37547',철:'7185a2',밤:'434666',백:'efe7cb',적:'c84339',청:'3673ba',녹:'298960',금:'e8a639',자:'9456b2',옥:'2da7a2',분:'e6668f',귤:'e77534',먹:'393948'};
$.each(`
농민 흙 삿갓 괭이
민병 녹 두건 칼 목패
의용군 적 상투 검 원패
징집병 청 두건 죽창
견습창병 철 투구 창
창병 청 깃투구 창 장패
척후병 녹 두건 칼 갈마
견습기병 철 투구 창 갈마
기병 청 깃투구 기창 흑마
투석병 귤 상투 돌팔매
견습궁병 녹 두건 단궁
궁병 적 투구 장궁
서생 청 상투 죽간
참모 옥 관 서책
책사 자 높은관 깃부채
약초꾼 녹 삿갓 약초 약통
의생 옥 두건 약병 약통
의원 백 관 약장 약통
황건 금 두건 낫
산적 먹 복면 도끼
자경대 청 삿갓 봉 장패
백이병 백 깃투구 창 원패
함진 먹 뿔투구 극 장패
등갑 흙 등모 죽창 등패
청주병 청 두건 극 원패
단양병 적 상투 삼지창
무위영 자 금투구 기창 장패
해번병 옥 삿갓 삼지창 원패
정예창병 철 금투구 극 원패
호표기 금 범모 기창 흑마
서량기 적 털모 곡도 백마
상병 귤 두건 죽창 전상
비웅군 먹 뿔투구 도끼 적마
오환돌기 청 털모 단궁 갈마
월기 녹 깃투구 기창 백마
강동철기 적 금투구 극 흑마
정예기병 철 날개투구 기창 갈마
무당비군 녹 복면 장궁
산월독궁 자 깃관 독궁
금범비궁 금 두건 장궁
백마의종 백 날개투구 단궁 백마
위무강노 청 금투구 쇠뇌
연노사 옥 상투 연노
사성영 적 깃투구 불궁
정예궁병 철 날개투구 장궁
태평도사 금 도관 부적
남만술사 자 뿔투구 해골봉
교사위 청 높은관 홀
기문사 옥 도관 팔괘
강동수재 적 관 서책
유생 백 높은관 죽간
명의 백 도관 약장 약통 은수염
유비 녹 상투 쌍검 망토 수염
관우 녹 두건 언월도 적마 긴수염
장비 먹 상투 사모 망토 덥수염
조운 백 날개투구 은창 백마
마초 금 사자투구 기창 백마
황충 귤 금투구 장궁 망토 은수염
강유 옥 깃투구 은창 망토
위연 적 뿔투구 대도 망토 수염
관흥 녹 깃투구 언월도
장포 먹 붉은건 사모
제갈량 백 유건 깃부채 망토 긴수염
방통 자 삿갓 깃부채 망토 덥수염
법정 먹 관 부적 망토 수염
손상향 적 말총 불궁
장완 녹 높은관 죽간 망토 수염
마량 옥 윤건 서책 없음 흰눈썹
간옹 흙 삿갓 술병 없음 수염
등지 백 높은관 홀
비의 청 관 죽간 망토
황월영 금 쌍환 연노
조조 청 관모 검 망토 수염
조비 청 면류관 쌍검 망토
조인 밤 금투구 검 장패 수염
하후돈 청 깃투구 대도 망토 안대
하후연 밤 털모 장궁 흑마 수염
장료 청 날개투구 극 갈마 수염
서황 백 두건 대부 망토 수염
장합 자 날개투구 쌍검
우금 철 높은관 검 장패
악진 청 붉은건 쌍도
전위 먹 뿔투구 쌍극 망토 덥수염
허저 적 범모 대부 망토
방덕 백 털모 대도 흑마 덥수염
사마의 밤 높은관 흑부채 망토 은수염
곽가 청 윤건 술병 망토
순욱 자 관 서책 망토 수염
순유 옥 높은관 죽간 없음 수염
가후 먹 도관 흑부채 망토 수염
정욱 흙 높은관 홀 망토 은수염
문앙 청 금투구 은창 백마
손견 적 범모 검 망토 수염
손책 귤 날개투구 기창 적마
손권 적 면류관 검 망토 자수염
주유 적 윤건 검 망토
여몽 철 붉은건 서책 원패 수염
육손 귤 관 불궁 망토
육항 적 날개투구 은창
감녕 금 붉은건 쌍도 망토
태사자 적 금투구 장궁 갈마
황개 흙 붉은건 철편 원패 은수염
정보 철 금투구 창 장패 은수염
한당 귤 털모 장궁 망토 수염
주태 먹 복면 대도 장패
능통 옥 말총 쌍극
서성 적 투구 삼지창 장패
노숙 흙 관 깃부채 망토 덥수염
장소 백 높은관 서책 망토 은수염
제갈근 녹 윤건 홀 망토 긴수염
대교 분 쌍환 꽃부채 망토
소교 옥 쌍환 피리
동탁 자 금투구 대도 망토 덥수염
여포 적 쌍치관 방천화극 적마
원소 금 면류관 검 망토 긴수염
원술 자 면류관 옥새 망토
공손찬 백 깃투구 장궁 백마 수염
마등 흙 털모 기창 적마 은수염
화웅 먹 사자투구 대도 갈마 덥수염
고순 철 뿔투구 극 장패
안량 귤 사자투구 대부 흑마
문추 청 뿔투구 삼지창 갈마 덥수염
장각 금 도관 번개봉 망토 긴수염
맹획 귤 범모 대부 전상 덥수염
축융 적 깃관 투척도
전풍 청 관 홀 망토 은수염
저수 옥 높은관 서책 망토
화타 녹 상투 약장 약통 은수염
초선 자 쌍환 꽃부채
엄백호 백 범모 도끼 등패
유표 자 높은관 홀 망토 긴수염
여령기 분 쌍치관 방천화극 흑마
`.trim().split('\n'),(_,row)=>{let [n,...a]=row.split(' ');designs[n]=a});
const ink='#201b2b',gold='#ffcb56',bone='#fff4ce',steel='#bed9e6',white='#fffefa',skin='#ffc78c',wood='#8e4932',dark='#493144';
function tone(c,v){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*v))).toString(16).padStart(2,'0')).join('')}
function sprite(n,team=0,frame=0){
let key=n+team+frame;if(cache.has(key))return cache.get(key);
let canvas=document.createElement('canvas');canvas.width=canvas.height=40;
let ctx=canvas.getContext('2d'),x0=18,y0=35;
const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x0+x,y0+y,w,h)},
l=(x,y,a,b,c,s=1)=>{let d=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let i=0;i<=d;i++)r(Math.round(x+(a-x)*i/d),Math.round(y+(b-y)*i/d),s,s,c)},
box=(x,y,w,h,c)=>{r(x+1,y,w-2,h,c);r(x,y+1,w,h-2,c)},
gem=(x,y,c)=>{r(x-1,y-2,3,5,c);r(x-2,y-1,5,3,c);r(x-1,y-1,2,2,white)};
let [d,hat,arm,extra,face]=designs[n]||['흙'],p=(FACTION_COLORS[(DB.H[n]||DB.U[n])?.a]?.cloth)||'#'+palette[d],hi=tone(p,1.28),lo=tone(p,.54),trim=team?'#ff4c33':'#26caff',walk=frame==1?1:0,atk=frame==2?1:0,mount=/마$|전상/.test(extra),hero=!!DB.H[n],metal=hero||DB.U[n]?.t==4?gold:steel;
function elephant(){
 for(let x of [-10,-4,4,9]){r(x,-6,4,7-(x<0?walk:0),'#59617d');r(x,0,3,1,bone)}
 box(-13,-13,26,10,'#697897');r(-10,-12,17,7,lo);r(-10,-7,17,2,gold);box(1,-16,14,11,'#8798ac');box(-1,-15,7,9,'#535b78');r(7,-16,6,4,p);r(7,-12,7,1,gold);r(10,-10,2,2,ink);r(13,-9,3,9,'#8798ac');r(15,-2,3,2,'#8798ac');l(8,-6,11,-3,bone,2);l(12,-3,17,-6,bone)
}
function horse(){
 let c=({赤:wood,적마:'#bb4925',갈마:'#a26642',백마:'#fff2d5',흑마:'#555064'})[extra],s=tone(c,.62);
 for(let x of [-10,-5,5,9]){let k=x%2?walk:-walk;l(x,-6,x+2*k,-1,s,3);r(x+2*k,-1,3,2,ink)}
 l(-10,-10,-15,-4,ink,3);box(-12,-11,23,8,c);r(-9,-7,13,3,lo);r(-9,-5,13,1,metal);r(-6,-9,8,3,wood);
 l(4,-10,8,-15,s,5);r(7,-17,2,4,c);r(12,-17,2,4,c);box(6,-15,9,6,c);box(11,-12,6,5,c);r(11,-13,2,2,ink);r(14,-9,3,1,ink);r(6,-15,9,1,metal);l(14,-11,8,-7,wood);r(5,-11,2,5,trim)
}
function pet(){
 y0-=walk;
 if(n=='코끼리'){elephant();r(-10,-15,12,3,trim);return}
 if(n=='독사'){for(let i=0;i<3;i++)box(-10+i*2,-4-i*2,15-i*2,5,i%2?'#387441':'#86be45');l(2,-6,6+atk*3,-15,'#559744',5);box(2+atk*3,-19,11,8,'#8ace4c');r(9+atk*3,-17,2,2,ink);r(12+atk*3,-13,4,1,'#e94040');r(2,-9,6,2,trim);return}
 if(n=='연노'||n=='방벽'){for(let i=-10;i<=10;i+=5){r(i,-14,4,14,wood);r(i+1,-17,2,15,'#d49353')}r(-11,-8,25,3,trim);if(n=='연노'){r(-3,-21,6,18,steel);for(let j=0;j<2;j++){l(-14,-12+j*4,0,-18+j*4,gold,2);l(0,-18+j*4,14,-12+j*4,gold,2)}}return}
 let tiger=n=='호랑이',c=tiger?'#ef882e':'#8895b1';l(-8,-8,-15,-14,c,3);for(let i of [-8,-4,5,9])r(i,-6,3,6+(i%2?walk:0),c);box(-11,-12,20,9,c);box(3,-16,12,11,c);r(4,-18,3,3,c);r(12,-18,3,3,c);r(8,-12,2,2,ink);r(11,-10,6,4,bone);r(15,-10,3,2,ink);r(1,-12,3,8,trim);if(tiger)for(let i of [-8,-4,5,10])r(i,i<0?-12:-16,2,4,ink);else l(3,-14,-4,-6,bone,2)
}
if(pets.includes(n))pet();else{
if(mount){if(extra=='전상')elephant();else horse();y0-=5;x0-=1}
else for(let x of [-5,2]){r(x,-5,4,6-(x<0?walk:0),ink);r(x,-2,4,1,wood)}
y0-=walk;
if(extra=='망토'||hero){l(-4,-15,-12-walk,-4,lo,4);r(-9,-10,6,8,p);r(-11,-4,5,1,gold)}
if(/궁/.test(arm)){l(-6,-9,-10,-20,wood,4);for(let i=0;i<3;i++)r(-12+2*i,-22+i,1,6,arm=='불궁'?'#ff6029':bone)}
if(extra=='약통'){box(-10,-15,6,11,wood);r(-10,-12,6,2,bone);r(-8,-18,3,3,'#92d249')}
box(-6,-13,13,11,lo);r(-5,-13,10,9,p);r(-4,-8,2,5,hi);r(1,-8,2,5,lo);r(-6,-8,13,2,ink);r(-1,-8,3,2,gold);
for(let x of [-8,5]){box(x,-13,5,6,lo);r(x,-12,5,2,metal);r(x+1,-9,3,3,skin)}
if(hero||DB.U[n]?.t===4){for(let i=-4;i<5;i+=3){r(i,-6,2,2,hi);r(i,-4,2,1,metal)}}
l(-4,-13,1,-9,trim,2);l(5,-13,1,-9,trim,2);
box(-7,-23,15,11,ink);box(-5,-21,12,9,'#c57954');r(-4,-20,10,7,skin);r(-3,-15,8,3,skin);r(-3,-18,3,1,ink);r(3,-18,3,1,ink);r(-2,-17,2,2,ink);r(4,-17,2,2,ink);r(0,-14,3,1,wood);
if(face){let c=face=='은수염'?bone:face=='자수염'?'#7e374d':ink;
 if(face=='안대'){l(-5,-19,6,-15,ink);r(-4,-18,5,4,ink)}
 else if(face=='흰눈썹'){r(-4,-19,4,2,bone);r(3,-19,4,2,bone)}
 else {r(-2,-14,7,1,c);box(-2,-12,7,face=='긴수염'?7:4,c);if(face=='덥수염')box(-5,-15,12,6,c);r(0,-12,1,3,tone(c,1.6));if(face=='긴수염')r(0,-6,3,2,c)}}
let cap=hat=='붉은건'?'#df3727':p;
box(-7,-24,15,5,cap);r(-6,-23,11,1,hi);r(-7,-20,15,1,lo);
if(hat==='유건'){box(-6,-28,13,8,'#243932');r(-5,-27,11,2,'#41564a');r(-6,-22,13,2,'#192923')}else if(/관$|윤건/.test(hat)){let w=hat=='면류관'?9:hat=='높은관'?5:4;r(-w,-27,w*2+1,6,hat=='윤건'?ink:lo);r(-w,-26,w*2+1,1,metal);r(0,-27,2,7,gold);
 if(hat=='면류관'){r(-10,-28,21,2,ink);for(let i=-8;i<10;i+=4)r(i,-26,1,5,gold)}
 if(hat=='윤건'){r(-6,-24,13,1,bone);r(-4,-27,1,5,bone);r(4,-27,1,5,bone)}
 if(hat=='도관')gem(0,-26,gold);
 if(hat=='깃관')for(let i of [-1,0,1])l(i*3,-23,i*8,-31, i==0?gold:'#e74d35',2);
 if(hat=='쌍치관'){for(let i of [-1,1]){l(i*3,-24,i*10,-29,'#ed4431',2);l(i*10,-29,i*15,-26,'#f35d36',2);r(i*15,-26,2,5,'#e4493a')}}}
else if(/투구|범모|털모/.test(hat)){
 r(-7,-21,2,6,lo);r(6,-21,2,6,lo);r(-7,-21,15,2,metal);
 if(hat=='털모')r(-8,-22,17,3,bone);
 else if(hat=='범모'||hat=='사자투구'){box(-7,-26,15,6,'#ee9e34');for(let i of [-6,5])r(i,-27,3,3,gold);for(let i of [-3,0,3])r(i,-26,1,3,ink);r(-4,-22,3,1,ink);r(3,-22,3,1,ink)}
 else if(hat=='날개투구'||hat=='뿔투구'){for(let i of [-1,1]){l(i*5,-21,i*10,-26,hat=='뿔투구'?gold:white,2);if(hat=='날개투구')l(i*5,-20,i*10,-23,steel,2)}}
 else if(hat!='투구'){l(0,-24,-3,-27,'#f14332',3);l(-3,-27,-8,-25,'#f14332',2)}gem(0,-21,metal)
}else if(hat=='삿갓'||hat=='등모'){for(let i=0;i<6;i++)r(-i*2,-25+i,i*4+1,1,i%2?'#d28f3b':'#ffc85a');r(-11,-20,23,1,wood)}
else if(hat=='두건'||hat=='붉은건'||hat=='복면'){l(-6,-21,-12,-17,cap,2);if(hat=='복면')r(-5,-15,12,4,lo)}
else {box(-4,-27,7,5,ink);r(-4,-24,7,1,gold);if(hat=='말총')l(-3,-26,-10,-15,ink,4);if(hat=='쌍환'){for(let i of [-1,1]){box(i*7-3,-26,6,6,ink);gem(i*7,-22,p);r(i*7,-19,1,6,gold)}}}
if(['손상향','소교','대교','초선','여령기','황월영','축융'].includes(n)){
 l(-7,-18,-9,-9,ink,2);l(7,-17,7,-11,ink,2);r(-4,-15,2,1,'#f47c66');r(5,-15,1,1,'#f47c66');r(0,-13,2,1,'#c23c42');
 l(-5,-20,-4,-18,ink);r(-6,-16,1,4,gold);r(6,-16,1,4,gold);gem(-6,-21,n=='황월영'?gold:'#ff6b86')
}
if(n=='장비'||n=='맹획'||n=='허저'||n=='동탁'){r(-4,-18,3,2,ink);r(4,-18,3,2,ink);r(-2,-14,6,2,bone);r(-2,-13,6,1,'#842e24')}
if(n=='관우'){r(-4,-16,8,2,'#d86e44');r(-3,-14,8,2,ink);l(2,-10,6,-6,ink,2)}
if(/패$/.test(extra)){let c=extra=='등패'?'#c67e34':lo;box(-12,-14,10,extra=='장패'?14:11,metal);box(-11,-13,8,extra=='장패'?12:9,c);if(extra=='등패'||extra=='목패')for(let i=0;i<3;i++)r(-10+i*3,-12,1,7,gold);gem(-7,-9,metal)}
function weapon(left){
let old=x0,oy=y0;x0+=left?-10:arm=='방천화극'?12:9;y0+=atk?3:0;if(atk){ctx.save();ctx.translate(x0,y0-9);ctx.rotate(left?-.19:arm=='방천화극'?.09:.19);ctx.translate(-x0,-y0+9)}
let c=arm=='은창'?white:arm=='죽창'?'#9ccb55':steel;
if(/궁$/.test(arm)){let col=arm=='독궁'?'#9bff67':arm=='불궁'?'#ff6928':gold,h=arm=='단궁'?7:10;l(0,-10-h,0,-10+h,bone);l(0,-10-h,5,-12,col,2);l(5,-12,5,-8,col,2);l(5,-8,0,-10+h,col,2);l(-2,-10,8,-10,wood);r(7,-11,2,3,col)}
else if(/쇠뇌|연노/.test(arm)){box(-2,-16,8,12,wood);r(-4,-14,13,2,gold);for(let j=0;j<(arm=='연노'?3:1);j++)r(-1+j*3,-18,1,10,steel)}
else if(/부채/.test(arm)){let c=arm=='흑부채'?'#534559':arm=='꽃부채'?'#ff96b5':bone;for(let i=-4;i<=4;i++)l(0,-9,i+2,-21+Math.abs(i),i%2?c:tone(c,.8),2);r(0,-10,2,5,wood)}
else if(/약병|술병|돌팔매|옥새|약초|서책|죽간|부적|팔괘/.test(arm)){
 if(arm=='약초'){for(let i of [-1,0,1])l(0,-9,i*4,-15+i,'#7cca39',3)}
 else if(arm=='팔괘'){box(-4,-16,10,10,gold);box(-3,-15,8,8,ink);r(0,-14,3,5,white)}
 else if(/서책|죽간|부적/.test(arm)){r(-3,-16,8,10,wood);r(-2,-15,6,8,arm=='부적'?gold:bone);for(let i=0;i<3;i++)r(-1,-14+2*i,4,1,arm=='부적'?'#ce3421':wood)}
 else {box(-2,-13,7,7,arm=='돌팔매'?steel:arm=='옥새'?'#63c99e':bone);r(0,-15,3,2,wood);r(0,-11,3,3,arm=='약병'?'#42965d':'#cf482f')}
}else if(/검|쌍도|곡도|칼|투척도|대도|철편|홀|피리/.test(arm)){
 let w=arm=='대도'?5:2,h=arm=='투척도'?6:12;
 l(-1,-6,4,-10-h,wood,2);l(1,-11,4,-10-h,arm=='피리'||arm=='홀'?gold:c,w);l(1,-11,4,-10-h,white);r(-2,-11,8,2,gold);if(/곡도|대도/.test(arm))r(5,-24,2,5,c)
}else{
 let top=mount?-22:-26;if(/괭이|낫|도끼/.test(arm))top=-18;
 l(-2,-1,3,top+3,wood,2);l(-2,-1,3,top+3,gold);r(1,top+5,5,2,'#eb4937');
 if(/장$|번개봉|해골봉/.test(arm)){box(-1,top,9,7,arm=='해골봉'?bone:gold);gem(3,top+3,arm=='약장'?'#35ca88':'#bd59c7');if(arm=='해골봉'){r(0,top+3,2,2,ink);r(5,top+3,2,2,ink)}}
 else if(/도끼|대부|괭이|낫/.test(arm)){r(-2,top,10,2,c);r(5,top,3,6,c);if(arm=='대부')r(-2,top,4,7,c);if(arm=='낫')r(7,top+4,1,5,white)}
 else if(arm=='사모'){for(let j=0;j<8;j++)r(2+Math.round(2*Math.sin(j)),top+j-1,2,1,steel)}
 else{r(3,top-1,1,6,white);r(2,top+1,3,4,c);
 if(arm=='방천화극'){
 r(2,top-5,2,10,'#fbf5dc');r(3,top-6,1,4,steel);r(1,top+2,5,2,gold);
 for(let i of [-1,1]){l(3+i*2,top+4,3+i*4,top+2,gold);r(3+i*4,top-1,1,4,white);r(3+i*3,top-2,1,2,white)}
 r(2,top+5,3,3,'#ff4436')
 }else if(/극|삼지창/.test(arm))for(let i of (arm=='극'?[1]:[-1,1])){r(3+i*4,top+1,1,5,gold);l(3+i*4,top+5,3,top+7,c,2)}
 if(arm=='언월도'){for(let j=0;j<9;j++){let w=2+Math.min(j,8-j);r(3+Math.floor((8-j)/2),top+j-3,w,1,'#48a889');r(2+Math.floor((8-j)/2)+w,top+j-3,2,1,white)}r(2,top+5,5,2,gold)}
 if(arm=='기창'){for(let i=0;i<5;i++)r(3,top+5+i,7-i,1,trim)}
 }}
r(-1,-9,3,3,skin);if(atk)ctx.restore();x0=old;y0=oy
}
weapon(false);if(arm.startsWith('쌍'))weapon(true);
r(-6,-12,5,2,trim)
}
// One-pixel external border, shared by every cached pose.
let data=ctx.getImageData(0,0,40,40).data;
ctx.globalCompositeOperation='destination-over';ctx.fillStyle=ink;
for(let i=0;i<1600;i++)if(data[i*4+3]){ctx.fillRect(i%40-1,i/40|0,3,1);ctx.fillRect(i%40,(i/40|0)-1,1,3)}
// Double the contour grid before adding small highlights and equipment seams.
const hd=document.createElement('canvas');hd.width=hd.height=80;
let g=hd.getContext('2d'),src=new Uint32Array(ctx.getImageData(0,0,40,40).data.buffer);
let out=g.createImageData(80,80),dest=new Uint32Array(out.data.buffer);
for(let i=0;i<1600;i++){
 let v=src[i],x=i%40,k=(i-x)*4+x*2,N=src[i-40]||0,S=src[i+40]||0,W=x?src[i-1]:0,E=x<39?src[i+1]:0;
 const curve=N!==S&&W!==E;
 dest[k]=curve&&W===N?W:v;dest[k+1]=curve&&N===E?E:v;
 dest[k+80]=curve&&W===S?W:v;dest[k+81]=curve&&E===S?E:v;
}
g.putImageData(out,0,0);
g.globalCompositeOperation='source-atop';
const detail=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x0*2+x,y0*2+y,w,h)};
if(!pets.includes(n)){
 if(face!=='안대')detail(-4,-34,1,1,white);detail(8,-34,1,1,white);
 detail(-6,-30,3,1,'#dd8755');detail(7,-30,3,1,'#dd8755');
 detail(-10,-41,19,1,'#fff4d58c');
 if(hero||DB.U[n]?.t>=3){
 for(let side of [-1,1]){
 let u=side>0?11:-16;
 detail(u,-24,6,1,bone);detail(u,-22,6,1,'#553130');detail(u,-20,6,1,metal);
 detail(u+2,-23,2,2,gold);
 }
 for(let j=-7;j<9;j+=5){detail(j,-11,3,1,metal);detail(j,-10,1,3,lo)}
 }
 if(mount){detail(22,-10,1,1,bone);detail(17,-14,5,1,gold)}
 if(/궁$/.test(arm))detail(13,-20+atk*6,16,1,bone);
 if(!atk&&/창|극|사모|언월도/.test(arm))for(let j=0;j<12;j++)detail(16+Math.round(j*.31),-3-j,2,1,j%3===0?gold:'#79452d');
}
cache.set(key,hd);return hd
}
for(const [n,[fac,role,ref]] of Object.entries(PROG.extra)) designs[n]=[fac==='군'?'금':'녹','관','서책'];
function desc(n){return (designs[n]||[n]).filter(x=>x!='없음').join(' · ')}
function icon(n,size=48){return '<img width="'+size+'" height="'+size+'" class="figure" alt="" src="'+sprite(n).toDataURL()+'">'}
return {sprite,icon,desc,pets,designs}
})(jQuery);
