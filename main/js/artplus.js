// Asset preview: B3 painted hero portraits / A1 battle sprites and C1 miniatures. Every absent asset uses the original renderer.
(($,art,data)=>{
  'use strict';
  const oldSprite=art.sprite,oldIcon=art.icon,cache=new Map(),images={};
  $.each(data,(name,entry)=>{
    const o={};
    $.each(entry,(kind,url)=>{if(kind==='sprite'){const img=new Image();img.src=url;o[kind]=img;}});
    images[name]=o;
  });
  art.sprite=function(n,team=0,frame=0){
    const img=images[n]&&images[n].sprite;
    if(!img||!img.complete||!img.naturalWidth)return oldSprite(n,team,frame);
    const key=n+'|'+team+'|'+frame;
    if(cache.has(key))return cache.get(key);
    const c=document.createElement('canvas');c.width=c.height=96;
    const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=!data[n].portrait;
    // Cosmetic preview movement only; no changes to battle data.
    const shift=frame===1?-1:0;
    const roll=frame===2?(team?-0.045:0.045):0;
    ctx.translate(48,86+shift);ctx.rotate(roll);if(team)ctx.scale(-1,1);
    ctx.drawImage(img,-48,-86,96,96);cache.set(key,c);return c;
  };
  art.icon=function(n,size=48){
    const entry=data[n];if(!entry)return oldIcon(n,size);
    const isHero=!!entry.portrait;
    const src=isHero?entry.portrait:entry.sprite;
    return '<img width="'+size+'" height="'+size+'" class="figure '+(isHero?'b3-art':'c1-art')+'" alt="" src="'+src+'">';
  };
  const oldDesc=art.desc;
  const descriptions={
    '유비':'녹색 경갑 · 상투 · 쌍검',
    '관우':'흑건 · 녹색 장포 · 언월도 · 긴 수염',
    '장비':'녹색 망토 · 찰갑 · 상투 · 장창',
    '조조':'관모 · 남색 전투복 · 검',
    '제갈량':'유건 · 녹색 장포 · 깃부채',
  };
  art.desc=n=>descriptions[n]||(FACTION_COLORS[(DB.H[n]||DB.U[n])?.a]?FACTION_COLORS[(DB.H[n]||DB.U[n]).a].label+' · '+oldDesc(n).split(' · ').slice(1).join(' · '):oldDesc(n));
  art.previewAssets=Object.keys(data);
})(jQuery,Art,ART_ASSET_DATA);
