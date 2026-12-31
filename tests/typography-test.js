(($)=>{
 'use strict';
 const sizes=[[320,568,1],[360,800,1],[375,667,1],[390,844,1],[430,932,1],[600,960,1],[768,1024,1],[1366,900,1],[320,568,2],[390,844,2],[768,1024,2]];
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 let count=0,errors=0;
 const log=(s)=>$('#results').append(document.createTextNode(s+'\n'));
 function assert(ok,msg){count++;if(!ok){errors++;log('FAIL '+msg);}}
 async function runCase(w,h,scale){
  const tag=w+'×'+h+' / '+scale*100+'%';
  const $frame=$('<iframe>',{title:tag,width:w,height:h,src:'../index.html?v=compact-20261231&qa='+Date.now()}).appendTo('#frames');
  await new Promise((resolve,reject)=>{$frame.one('load',resolve);setTimeout(()=>reject(new Error('frame load timeout')),15000);});
  const frame=$frame[0],doc=frame.contentDocument,win=frame.contentWindow,$d=$(doc);
  try{
   await doc.fonts.ready; doc.documentElement.style.fontSize=scale*100+'%';
   const visible=sel=>$d.find(sel).filter(':visible');
   const click=sel=>{const $el=visible(sel).first();if(!$el.length)throw Error('missing '+sel);$el[0].click();};
   const font=sel=>parseFloat(win.getComputedStyle(visible(sel)[0]).fontSize);
   const check=(label,sel)=>{
    const $el=visible(sel).first();assert($el.length>0,tag+' '+label+' missing');
    if($el.length){let el=$el[0];assert(el.scrollWidth<=el.clientWidth+2,tag+' '+label+' horizontal overflow '+el.scrollWidth+'/'+el.clientWidth);}
   };
   const close=()=>{if(visible('#close').length)click('#close');};
   if(visible('#login').length){check('login','#login');assert(font('.login_title h1')>=32*scale-0.1,tag+' login title');click('#guest_login');}
   close(); await delay(60);
   for(const tab of ['story','entry','draw','craft','rank','pvp','codex']){
    click('[data-lobby="tab '+tab+'"]');check(tab+' header','.lobby_header');check(tab+' content','.lobby_content');check(tab+' nav','.lobby_nav');
    check(tab+' primary navigation','.lobby_nav_primary');check(tab+' secondary navigation','.lobby_nav_secondary');
    assert(visible('.lobby_nav [aria-current="page"]').length===1,tag+' '+tab+' active menu');
    assert(visible('.compact_header').children().length===4,tag+' four header items');
    assert(visible('.wallet').text().includes('옥패'),tag+' jade currency');
    assert(Math.abs(visible('main')[0].getBoundingClientRect().height-h)<=1,tag+' full viewport height');
    if(tab==='story'){
     assert(visible('.story_beat').length===5,tag+' five story beats');
     assert(visible('.story_beat .stage_node').length===20,tag+' twenty stages');
     check('chapter selector','.chapter_picker');check('story route','.story_route');
    }
    if(tab==='codex'){assert(visible('.roster_locked').length>0,tag+' locked roster cards');assert(visible('.roster_locked .roster_lock').length===visible('.roster_locked').length,tag+' lock marker');}
    if(tab==='codex'||tab==='entry'||tab==='craft'){check(tab+' hero cards','.lobby_heroes');assert(visible('.roster_portrait .roster_name').length>0,tag+' '+tab+' portrait name');}
   }
   click('[data-lobby="fac 촉"]');click('[data-lobby="detail 조운"]');await delay(50);
   check('hero modal','dialog.hero_panel');check('hero card','.hero_detail');check('hero attributes','.hero_attribute_grid');check('skills','.skill_list');
   assert(font('.hero_name')>=30*scale-.1,tag+' hero name font');
   assert(visible('.skill_preview,.skill_type,.skill_cd,.skill_state').length===0,tag+' compact skill tiles');
   assert(font('.hero_stats dd')>=16*scale-.1,tag+' stat font');
   assert(visible('.hero_skill_button').length===4,tag+' skill slots');
   const columns=sel=>win.getComputedStyle(visible(sel)[0]).gridTemplateColumns.trim().split(/\s+/).length;
   const bounded=sel=>{const el=visible(sel)[0];assert(el.getBoundingClientRect().height<=h-30,tag+' dialog viewport limit '+sel);};
   bounded('dialog.hero_panel'); check('hero scrolling content','dialog.hero_panel > #body');
   assert(win.getComputedStyle(visible('dialog.hero_panel > #body')[0]).overflowY==='auto',tag+' hero content scroll');
   const available=visible('.hero_detail')[0].clientWidth/(16*scale);
   assert(columns('.hero_attribute_grid')===(available<=11?1:available<17?2:3),tag+' responsive attribute columns');
   assert(columns('.skill_list')===(available<=11?1:available<=17?2:4),tag+' responsive skill columns');
   if(scale===1){const el=visible('dialog.hero_panel > #body')[0];assert(el.scrollHeight<=el.clientHeight+2,tag+' hero fits one screen '+el.scrollHeight+'/'+el.clientHeight);}
   const target=visible('.hero_skill_button')[0].getBoundingClientRect();
   assert(target.width>=44&&target.height>=48,tag+' skill touch target');

   click('.hero_skill_button');check('skill dialog','#hero_skill_dialog');bounded('#hero_skill_dialog');check('skill scrolling content','#hero_skill_content');assert(font('.hero_skill_effect')>=16*scale-.1,tag+' skill detail font');click('#hero_skill_close');close();
   click('[data-lobby="settings"]');check('settings','dialog[open]');close();
   click('[data-lobby="tab story"]');click('[data-lobby^="stage "]:enabled');check('stage preview','dialog[open]');close();
   click('[data-lobby="tab pvp"]');if(visible('[data-lobby="practice"]').length){click('[data-lobby="practice"]');await delay(60);check('battle hud','#battleHeader');check('battle menu','main > nav');check('battle strip','#strip');assert(visible('#field')[0].clientHeight>0,tag+' battle field visible');}
   log(tag+' 완료');
  } finally {$frame.remove();}
 }
 $('#run').on('click',async function(){
  $(this).prop('disabled',true);$('#results').empty();count=errors=0;
  for(const [w,h,s] of sizes){$('#status').text(w+'×'+h+' / '+s*100+'% 검증 중');try{await runCase(w,h,s);}catch(e){errors++;log('FAIL '+w+'×'+h+' / '+s*100+'%: '+e.message);$('#frames').empty();}}
  $('#status').text('완료: '+count+'개 검사, '+errors+'개 실패');$(this).prop('disabled',false);
 });
})(jQuery);
