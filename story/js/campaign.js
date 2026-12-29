// Campaign screen: faction → chapter → stage. Preserves original stage IDs and rewards.
const CAMPAIGN=(()=>{
  function render(faction,chapter,{lb,icon,cleared}){
    const list=PROG.stageLists[faction],total=list.filter(st=>cleared[st.id]).length;
    const chapters=Array.from({length:4},(_,i)=>list.filter(st=>st.chapterIndex===i));
    const group=chapters[chapter];
    const done=group.filter(st=>cleared[st.id]).length;
    const chapterNav=chapters.map((items,i)=>{
      const count=items.filter(st=>cleared[st.id]).length;
      const open=STORY.isUnlocked(list,list.indexOf(items[0]),cleared);
      return lb('chapter '+i,
        '<span class="chapter_index">제 '+(i+1)+'장</span><strong>'+items[0].chapter+'</strong><small>'+count+'/'+items.length+' 완료'+(open?'':' · 잠김')+'</small>',
        'chapter_button','aria-pressed="'+(i===chapter)+'"');
    }).join('');
    const stages=group.map(st=>{
      const i=list.indexOf(st),isDone=!!cleared[st.id],open=STORY.isUnlocked(list,i,cleared);
      const label=isDone?'완료':open?'도전':'잠김';
      return '<li>'+lb('stage '+i,
        '<span class="stage_number">'+STORY.stageCode(st)+'</span><span class="stage_portrait">'+icon(st.n,104)+'</span><strong>'+st.title+'</strong><span class="stage_opponent">'+st.n+'</span><span class="stage_state">'+label+'</span>',
        'stage_node '+(isDone?'is_clear':open?'is_open':'is_locked'),
        'aria-label="'+STORY.stageCode(st)+' '+st.title+', 상대 '+st.n+', '+label+'" '+(open?'':'disabled'))+'</li>';
    }).join('');
    return '<section class="campaign_overview" data-faction="'+faction+'"><div><h2>'+faction+' · 군웅열전</h2><p>'+total+' / '+list.length+' 스테이지 완료</p></div><div class="campaign_progress" aria-hidden="true"><span style="width:'+total/list.length*100+'%"></span></div></section>'+
      '<section class="chapter_select" aria-label="장 선택">'+chapterNav+'</section>'+
      '<section class="stage_section"><div class="lobby_section_head"><div><h2>제 '+(chapter+1)+'장 · '+group[0].chapter+'</h2><small>'+done+' / '+group.length+' 완료</small></div>'+lb('tutorial','전투 안내')+'</div><ol class="stage_board" aria-label="제 '+(chapter+1)+'장 스테이지">'+stages+'</ol></section>';
  }
  return {render};
})();
