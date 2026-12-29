// Guest access and local display preferences. No simulated third-party identity.
const AUTH=(()=>{
 const key='wow-profile-v1',session='wow-session-v1',defaults={name:'게스트 군주',zoom:2,motion:false};
 let prefs={...defaults};
 try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&typeof saved==='object'){if(typeof saved.name==='string'&&saved.name.trim())prefs.name=saved.name.trim().slice(0,16);if([1,2,3].includes(saved.zoom))prefs.zoom=saved.zoom;prefs.motion=saved.motion===true;}}catch(e){}
 let logged=false;try{logged=sessionStorage.getItem(session)==='guest'}catch(e){}
 function start(){logged=true;try{sessionStorage.setItem(session,'guest')}catch(e){}}
 function end(){logged=false;try{sessionStorage.removeItem(session)}catch(e){}}
 function update(values){prefs={...prefs,...values};try{localStorage.setItem(key,JSON.stringify(prefs));return true}catch(e){return false}}
 return {active:()=>logged,start,end,prefs:()=>({...prefs}),update};
})();
