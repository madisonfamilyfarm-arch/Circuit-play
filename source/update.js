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

/* on a computer, Backspace or Delete does what the Remove button does for whatever is selected */
addEventListener("keydown",e=>{if(e.key!=="Backspace"&&e.key!=="Delete"||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&(/INPUT|SELECT|TEXTAREA/.test(a.tagName)||a.isContentEditable))return;
 const seen=q=>q&&q.offsetParent!==null&&!q.disabled;if(seen($("sheet"))||seen($("cs3")))return;
 /* halfway through a wire, or holding a part: let go of it */
 if(H3){const q=H3.st;if(q.wiring||q.arm||q.busy){e.preventDefault();H3.act("cancel");ping(380,0,.08,"triangle",.07);return}}else if(pend){e.preventDefault();pend=null;ping(380,0,.08,"triangle",.07);return}const b=H3?[...document.querySelectorAll('#walk [data-k="del"]')].find(seen):seen($("iDel"))?$("iDel"):null;if(b){e.preventDefault();b.click()}});

/* Control Z undoes, Control Y or Control Shift Z does it again (Command on a Mac) */
addEventListener("keydown",e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase(),back=k==="z"&&!e.shiftKey,fwd=k==="y"||k==="z"&&e.shiftKey;if(!back&&!fwd||!H3)return;const a=document.activeElement;if(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)||$("modal").style.display==="flex"||$("cs3").style.display==="flex")return;e.preventDefault();audio();if(back)H3.undo();else H3.redoU()});

/* full screen. The keyboard lock lets Escape reach the game, so you hold it down to leave full screen */
async function fullScreen(){try{if(document.fullscreenElement){await document.exitFullscreen();return}await document.documentElement.requestFullscreen({navigationUI:"hide"});if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(["Escape"]).catch(()=>{});toast("Full screen. Hold Escape to leave it.",3000)}catch(e){toast("This browser did not allow full screen.",2600,1)}}
addEventListener("load",()=>{const B=[$("fullB"),$("full3")];if(!document.fullscreenEnabled)return;B.forEach(b=>{b.style.display="";b.onclick=fullScreen});document.addEventListener("fullscreenchange",()=>{B.forEach(b=>b.textContent=document.fullscreenElement?"Small screen":"Full screen");dispatchEvent(new Event("resize"))})});
