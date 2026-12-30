// Campaign view: chronological chapters, 20 stages each, no faction filter.
const CAMPAIGN=(()=>{
 function render(chapter,{lb,icon,cleared}){
  const list=PROG.stages,group=list.filter(st=>st.chapterIndex===chapter);
  const total=list.filter(st=>cleared[st.id]).length,done=group.filter(st=>cleared[st.id]).length;
  const first=group[0],next=group.find(st=>!cleared[st.id]&&STORY.isUnlocked(list,st.index,cleared))||null,maxCh=list[list.length-1].chapterIndex;
  const options=EPISODES.map((e,i)=>'<option value="'+i+'" '+(i===chapter?'selected':'')+'>제 '+(i+1)+'장 · '+e[0]+(STORY.isUnlocked(list,i*20,cleared)?'':' (잠김)')+'</option>').join('');
  const stages=group.map(st=>{
   const i=st.index,isDone=!!cleared[st.id],open=STORY.isUnlocked(list,i,cleared),label=isDone?'완료':open?'도전':'잠김';
   return '<li>'+lb('stage '+i,'<span class="stage_number">'+STORY.stageCode(st)+'</span><span class="stage_emblem">'+icon(st.n||st.enemyUnits[0]||'징집병',56)+'</span><strong>'+st.beat+'</strong><span class="stage_opponent">'+(st.n?st.n:st.title.split(' · ')[1])+'</span>'+(st.unlocks?'<span class="stage_unlock">해금: '+st.unlocks+'</span>':'')+'<span class="stage_state">'+label+'</span>','stage_node '+(isDone?'is_clear':open?'is_open':'is_locked'),'aria-label="'+STORY.stageCode(st)+' '+st.title+', '+label+(st.unlocks?', 해금: '+st.unlocks:'')+'" '+(open?'':'disabled'))+'</li>';
  }).join('');
  return '<section class="campaign_overview" data-faction="'+first.allowedFactions[0]+'"><div class="campaign_art" aria-hidden="true">'+icon(first.n||'장각',300)+'</div><div class="campaign_main"><small>삼국지연의 · 제 '+(chapter+1)+'장</small><h2>'+first.chapter+'</h2><p>전체 '+total+' / '+list.length+' 완료</p><div class="campaign_progress" aria-hidden="true"><span style="width:'+total/list.length*100+'%"></span></div></div>'+(next?'<div class="campaign_deploy"><div><small>다음 전투 · '+STORY.stageCode(next)+'</small><strong>'+next.beat+'</strong></div>'+lb('stage '+next.index,'출정','campaign_cta')+'</div>':'')+'</section>'+
   '<div class="chapter_picker">'+lb('chapter '+(chapter-1),'이전 장','',chapter===0?'disabled':'')+'<label class="chapter_selector"><span>에피소드 선택</span><select id="chapter_select">'+options+'</select></label>'+lb('chapter '+(chapter+1),'다음 장','',chapter===maxCh?'disabled':'')+'</div>'+
   '<section class="stage_section"><div class="lobby_section_head"><div><h2>제 '+(chapter+1)+'장 · '+first.chapter+'</h2><small>'+done+' / 20 완료 · 사용 세력 '+first.allowedFactions.join('·')+'</small></div>'+lb('tutorial','전투 안내')+'</div>'+
   (first.tutorial?'<p class="chapter_guide">1-5까지 모든 기본 병종, 1-10까지 특수병종을 해금합니다.</p>':'')+
   '<ol class="stage_board" aria-label="제 '+(chapter+1)+'장 스테이지">'+stages+'</ol></section>';
 }
 return {render};
})();
