// Campaign presentation: chronological story beats with four stages per beat.
const CAMPAIGN=(()=>{
 function render(chapter,{lb,icon,cleared,jadeAmount}){
  const list=PROG.stages,group=list.filter(st=>st.chapterIndex===chapter);
  const total=list.filter(st=>cleared[st.id]).length,done=group.filter(st=>cleared[st.id]).length;
  const first=group[0],last=group[group.length-1],next=group.find(st=>!cleared[st.id]&&STORY.isUnlocked(list,st.index,cleared))||null,maxCh=list[list.length-1].chapterIndex;
  const artwork=last.n||({'촉':'유비','위':'조조','오':'손견','군':'장각'}[first.f]||'장각');
  const options=EPISODES.map((e,i)=>'<option value="'+i+'" '+(i===chapter?'selected':'')+'>제 '+(i+1)+'장 · '+e[0]+(STORY.isUnlocked(list,i*20,cleared)?'':' (잠김)')+'</option>').join('');
  const stageNode=st=>{
   const i=st.index,isDone=!!cleared[st.id],open=STORY.isUnlocked(list,i,cleared),label=isDone?'완료':open?'도전':'잠김';
   return '<li>'+lb('stage '+i,'<span class="stage_node_top"><span class="stage_number">'+STORY.stageCode(st)+'</span><span class="stage_state">'+label+'</span></span><span class="stage_emblem">'+icon(st.n||st.enemyUnits[0]||'징집병',64)+'</span><strong>'+st.title.split(' · ')[1]+'</strong>'+(st.n?'<span class="stage_opponent">상대 '+st.n+'</span>':'')+(st.unlocks?'<span class="stage_unlock">해금: '+st.unlocks+'</span>':'')+'<span class="stage_reward">'+jadeAmount(st.reward)+(st.rewardCard?' · 명함':'')+'</span>','stage_node '+(isDone?'is_clear':open?'is_open':'is_locked')+(st.number===20?' is_final':''),'aria-label="'+STORY.stageCode(st)+' '+st.title+', '+label+(st.unlocks?', 해금: '+st.unlocks:'')+', 첫 승리 보상 옥패 '+st.reward+(st.rewardCard?', '+st.rewardCard+' 명함 1장':'')+'" '+(open?'':'disabled'))+'</li>';
  };
  const beats=Array.from({length:Math.ceil(group.length/4)},(_,i)=>{
   const stages=group.slice(i*4,i*4+4),completed=stages.filter(st=>cleared[st.id]).length;
   return '<section class="story_beat"><div class="beat_heading"><h3>'+stages[0].beat+'</h3><span class="beat_completion">'+completed+' / '+stages.length+'</span></div><ol class="stage_board" aria-label="'+stages[0].beat+' 스테이지">'+stages.map(stageNode).join('')+'</ol></section>';
  }).join('');
  return '<section class="campaign_overview" data-faction="'+first.allowedFactions[0]+'"><div class="campaign_art" aria-hidden="true">'+icon(artwork,300)+'</div><div class="campaign_main"><small>삼국지연의 · 제 '+(chapter+1)+'장</small><h2>'+first.chapter+'</h2><p>장 진행 '+done+' / '+group.length+'</p><div class="campaign_progress" aria-hidden="true"><span style="width:'+done/group.length*100+'%"></span></div><small class="campaign_total">전체 '+total+' / '+list.length+' 완료</small></div>'+(next?'<div class="campaign_deploy"><div><small>다음 전투 · '+STORY.stageCode(next)+'</small><strong>'+next.beat+'</strong></div>'+lb('stage '+next.index,'출정','campaign_cta')+'</div>':'<div class="campaign_deploy"><strong>'+(done===group.length?'이 장의 모든 전투 완료':'이전 스테이지를 먼저 완료하세요')+'</strong></div>')+'</section>'+
   '<div class="chapter_picker">'+lb('chapter '+(chapter-1),'‹','chapter_arrow','aria-label="이전 장" '+(chapter===0?'disabled':''))+'<label class="chapter_selector"><span>에피소드 선택</span><select id="chapter_select">'+options+'</select></label>'+lb('chapter '+(chapter+1),'›','chapter_arrow','aria-label="다음 장" '+(chapter===maxCh?'disabled':''))+'</div>'+
   '<section class="stage_section"><div class="lobby_section_head"><div><h2>전장 진격</h2><small>사용 세력 '+first.allowedFactions.join(' · ')+'</small></div>'+lb('tutorial','전투 안내')+'</div>'+
   (first.tutorial?'<p class="chapter_guide">1-5까지 모든 기본 병종, 1-10까지 특수병종을 해금합니다.</p>':'')+
   '<div class="story_route">'+beats+'</div></section>';
 }
 return {render};
})();
