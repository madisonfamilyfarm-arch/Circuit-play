/* ===== updates: keep your place, and offer the newer version when there is one ===== */
const boardCopy=q=>({level:q.level,prog:q.prog,parts:q.parts.map(({id,type,x,y,val,on,rot,prog,nm,dead})=>({id,type,x,y,val,on,rot,prog,nm,dead})),wires:q.wires.map(({a,b,col})=>({a,b,col}))});
/* everything on the go right now: the whiteboard, the house or job, and where you are standing */
function keepPlace(){try{const h=H3||H3away,o={t:Date.now(),board:boardCopy(H3?H3.board:{parts,wires,prog,level}),in3:!!h,away:!!H3away};if(H3)H3.saveH();else save();if(h)o.house=JSON.parse(JSON.stringify(H3away?h.snap(h.hold):h.snap()));return JSON.parse(JSON.stringify(o))}catch(e){console.warn("place",e);return null}}
async function backInPlace(o){try{const q=o.board;load(q.level);if(q.level!==null){parts=q.parts.filter(p=>T[p.type]).map(p=>mk(p.type,p.x,p.y,{id:p.id,val:p.val,on:p.on&&p.type!=="keypad",rot:p.rot,prog:p.prog,nm:p.nm}));nid=Math.max(0,...parts.map(p=>p.id))+1;wires=q.wires.map(w=>({...w,born:0,I:0}));prog=q.prog||[]}
  if(o.in3){muteOnce=1;try{await open3D(o.house.ji);if(H3){H3.restore(o.house);H3.saveH();if(o.away)H3.pullBoard()}}finally{muteOnce=0}}return true}catch(e){console.warn("place",e);return false}}
const PLACE="sc-place";
function takePlace(){try{const o=JSON.parse(localStorage.getItem(PLACE)||"null");localStorage.removeItem(PLACE);return o&&Date.now()-o.t<3e5?o:null}catch(e){return null}}
/* looks for a newer version while the game is on screen. The website can lag up to ten minutes behind, so it also asks GitHub itself, and one tap goes straight to the newest version, however many came out in between. The Claude copy swaps itself */
const UP={ver:null,skip:null,busy:false,sha:null,apiT:0,said:"",
 repo:()=>window.UPREPO||(typeof GH!=="undefined"&&GH?GH.o+"/"+GH.r:null),
 /* everything that is new since the version you have */
 news(j){const h=j.h||[],i=h.findIndex(q=>q[0]===window.GAMEVER),L=(i<0?h.slice(-1):h.slice(i+1)).map(q=>q[1]).filter(Boolean);return[...new Set(L.length?L:[j.n||""])].reverse()},
 show(j){UP.ver=j.v;UP.last=j;if(j.v===window.GAMEVER||j.v===UP.skip){if(!UP.busy)$("upd").style.display="none";return}const L=UP.news(j);$("updN").textContent=(L.length>1?L.length+" updates in one: ":"")+L.slice(0,4).join(". ")+(L.length>4?", and more":"");$("upd").style.display=$("modal").style.display==="flex"?"none":"flex"},
 /* the newest version there is, straight from the repo */
 async direct(){const r=UP.repo();if(!r)return null;const a=await fetch("https://api.github.com/repos/"+r+"/commits/main",{headers:{Accept:"application/vnd.github.sha"},cache:"no-store"});if(!a.ok)return null;const sha=(await a.text()).trim();if(!/^[0-9a-f]{40}$/.test(sha))return null;if(sha===UP.sha&&UP.dj)return UP.dj;const q=await fetch("https://raw.githubusercontent.com/"+r+"/"+sha+"/version.json");if(!q.ok)return null;const j=await q.json();if(!j.v)return null;UP.sha=sha;UP.dj=j;return j},
 async site(){const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return null;const j=await r.json();return j.v?j:null},
 async look(force){if(!force&&(UP.busy||document.hidden)||!window.GAMEVER||navigator.onLine===false)return null;let j=null;if(force||performance.now()-UP.apiT>100000||!UP.apiT){UP.apiT=performance.now()||1;try{j=await UP.direct()}catch(e){}}if(!j&&!UP.dj)try{j=await UP.site()}catch(e){}if(j&&!UP.busy)UP.show(j);return j||UP.last||null},
 /* the page of the newest version: from the repo if it can, or else from the website once it has it */
 async page(say){const has=(t,v)=>t.includes('window.GAMEVER="'+v+'"');for(let n=0;n<40;n++){let j=null;try{j=await UP.direct()}catch(e){}if(j)try{const r=await fetch("https://raw.githubusercontent.com/"+UP.repo()+"/"+UP.sha+"/index.html"),t=r.ok?await r.text():"";if(has(t,j.v))return{t,v:j.v}}catch(e){}
   try{j=await UP.site()||j;const r=await fetch("index.html?u="+Date.now(),{cache:"reload"}),t=r.ok?await r.text():"";if(j&&has(t,j.v))return{t,v:j.v}}catch(e){}say("The newest version is on its way. Hold on...");await new Promise(r=>setTimeout(r,4000))}return null},
 async go(){if(UP.busy)return;UP.busy=true;const say=t=>{$("updT").textContent=t;$("upd").style.display="flex"},back=t=>{UP.busy=false;$("updT").textContent="There is a new version.";$("updGo").style.display=$("updX").style.display="";toast(t,5000,1)};$("updGo").style.display=$("updX").style.display="none";say("Getting the newest version...");
  const P=await UP.page(say);if(!P){back("The new version did not come through. Your game is still here. Try again in a minute.");return}
  if(P.v===window.GAMEVER){UP.busy=false;$("updGo").style.display=$("updX").style.display="";$("upd").style.display="none";toast("You already have the newest version.",3000,1);return}
  const o=keepPlace();try{if(!o)throw 0;localStorage.setItem(PLACE,JSON.stringify(o));localStorage.setItem("sc-want",P.v)}catch(e){back("I could not save your place, so I did not update. Your game is still open.");return}
  say("Saved. Opening the new version...");
  try{const g=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(g){await Promise.race([g.update(),new Promise(r=>setTimeout(r,8000))]);const w=g.installing||g.waiting;if(w&&w.state!=="activated")await Promise.race([new Promise(r=>w.addEventListener("statechange",()=>(w.state==="activated"||w.state==="redundant")&&r())),new Promise(r=>setTimeout(r,20000))])}}catch(e){}
  /* hand the new page to the part that opens the game, so the slow website copy cannot sneak back in */
  try{const c=await caches.open("circuit-fresh");await c.put("fresh.html",new Response(P.t,{headers:{"content-type":"text/html; charset=utf-8","x-at":String(Date.now())}}))}catch(e){}
  location.reload()},
 /* the Update page under More */
 async sheet(){const e=t=>{const d=document.createElement("i");d.textContent=t;return d.innerHTML},X='<button id="upx2">Close</button>',wire=()=>{$("upx2").onclick=close_;if($("upg2"))$("upg2").onclick=()=>{close_();if(window.GAMEVER){UP.skip=null;UP.go()}else{try{const o=keepPlace();if(o)localStorage.setItem(PLACE,JSON.stringify(o))}catch(q){}location.reload()}}};
  if(!window.GAMEVER){modal(`<h2>Update</h2><p>You have the version from <b>${e(window.BUILT)}</b>.</p><p>This copy gets the newest version every time you open it. Tap below to open it again now. Your place is saved.</p><p><button id="upg2" class="on">Open it again</button> ${X}</p>`);wire();return}
  modal(`<h2>Update</h2><p>You have the version from <b>${e(window.BUILT)}</b>.</p><p id="ups2">Looking for a newer one...</p><p>${X}</p>`);wire();const j=await UP.look(1);if(!$("ups2"))return;if(!j){$("ups2").textContent="I could not check. Make sure you are online, then try again.";return}
  if(j.v===window.GAMEVER){$("ups2").textContent="That is the newest version.";return}const L=UP.news(j);modal(`<h2>Update</h2><p>You have the version from <b>${e(window.BUILT)}</b>. ${L.length>1?"There are "+L.length+" updates since then, and you get them all at once:":"There is a newer one:"}</p><ul style="padding-left:20px;line-height:1.45">${L.slice(0,12).map(t=>`<li>${e(t||"Small fixes")}</li>`).join("")}</ul><p><button id="upg2" class="on">Update now</button> ${X}</p>`);wire()},
 start(){if(!window.GAMEVER)return;$("updGo").onclick=UP.go;$("updX").onclick=()=>{UP.skip=UP.ver;$("upd").style.display="none"};/* did the update really land? */try{const w=localStorage.getItem("sc-want");if(w){localStorage.removeItem("sc-want");if(w===window.GAMEVER)setTimeout(()=>toast("Updated. This is the version from "+window.BUILT+".",4200,1),1200)}}catch(e){}
  setInterval(()=>UP.look(),15000);setTimeout(()=>UP.look(),1500);document.addEventListener("visibilitychange",()=>UP.look())}};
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
