/* ===== updates: keep your place, and offer the newer version when there is one ===== */
const boardCopy=q=>({level:q.level,prog:q.prog,parts:q.parts.map(({id,type,x,y,val,on,rot,prog,nm,dead})=>({id,type,x,y,val,on,rot,prog,nm,dead})),wires:q.wires.map(({a,b,col})=>({a,b,col}))});
/* everything on the go right now: the whiteboard, the house or job, and where you are standing */
function keepPlace(){try{const h=H3||H3away,o={t:Date.now(),board:boardCopy(H3?H3.board:{parts,wires,prog,level}),in3:!!h,away:!!H3away};if(H3)H3.saveH();else save();if(h)o.house=JSON.parse(JSON.stringify(H3away?h.snap(h.hold):h.snap()));return JSON.parse(JSON.stringify(o))}catch(e){console.warn("place",e);return null}}
async function backInPlace(o){try{const q=o.board;load(q.level);if(q.level!==null){parts=q.parts.filter(p=>T[p.type]).map(p=>mk(p.type,p.x,p.y,{id:p.id,val:p.val,on:p.on&&p.type!=="keypad",rot:p.rot,prog:p.prog,nm:p.nm}));nid=Math.max(0,...parts.map(p=>p.id))+1;wires=q.wires.map(w=>({...w,born:0,I:0}));prog=q.prog||[]}
  if(o.in3){muteOnce=1;try{await open3D(o.house.ji);if(H3){H3.restore(o.house);H3.saveH();if(o.away)H3.pullBoard()}}finally{muteOnce=0}}return true}catch(e){console.warn("place",e);return false}}
const PLACE="sc-place";
function takePlace(){try{const o=JSON.parse(localStorage.getItem(PLACE)||"null");localStorage.removeItem(PLACE);return o&&Date.now()-o.t<3e5?o:null}catch(e){return null}}
/* looks every 5 seconds, only while the game is on screen. The Claude copy swaps itself, so this is for the web page */
const UP={ver:null,skip:null,busy:false,
 async look(){if(UP.busy||document.hidden||!window.GAMEVER||navigator.onLine===false)return;try{const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const j=await r.json();if(!j.v||UP.busy)return;UP.ver=j.v;if(j.v===window.GAMEVER||j.v===UP.skip){$("upd").style.display="none";return}$("updN").textContent=j.n||"";$("upd").style.display="flex"}catch(e){}},
 async go(){if(UP.busy)return;const o=keepPlace();try{if(!o)throw 0;localStorage.setItem(PLACE,JSON.stringify(o))}catch(e){toast("I could not save your place, so I did not update. Your game is still open.",5000,1);return}
  UP.busy=true;$("updT").textContent="Saved. Opening the new version...";$("updGo").style.display=$("updX").style.display="none";
  try{const g=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(g){await Promise.race([g.update(),new Promise(r=>setTimeout(r,8000))]);const w=g.installing||g.waiting;if(w&&w.state!=="activated")await Promise.race([new Promise(r=>w.addEventListener("statechange",()=>(w.state==="activated"||w.state==="redundant")&&r())),new Promise(r=>setTimeout(r,20000))])}}catch(e){}
  location.reload()},
 start(){if(!window.GAMEVER)return;$("updGo").onclick=UP.go;$("updX").onclick=()=>{UP.skip=UP.ver;$("upd").style.display="none"};setInterval(UP.look,5000);UP.look();document.addEventListener("visibilitychange",UP.look)}};
addEventListener("load",UP.start);
