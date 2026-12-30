/* ===== narrated lessons: draw slowly, zoom in, circle, explain ===== */
const VOICES={man:"Man",woman:"Woman",boy:"Boy",girl:"Girl"};
let voice="man",muted=false,packs={},clip=null,les=null;
try{voice=localStorage.getItem("sc-voice")||"man";muted=localStorage.getItem("sc-mute")==="1"}catch(e){}
if(!VOICES[voice])voice="man";
function getPack(v){if(window.VOICEDATA&&window.VOICEDATA[v])return Promise.resolve(window.VOICEDATA[v]);
 return packs[v]||(packs[v]=fetch("voice-"+v+".json").then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete packs[v];return {}}))}
/* other big files: people and map pieces. They are inside the single-file version, and fetched the first time anywhere else */
const PACKS={},FILES1={};function getFile(n){if(window.FILEDATA&&window.FILEDATA[n])return Promise.resolve(FILES1[n]=window.FILEDATA[n]);return PACKS[n]||(PACKS[n]=fetch(n+".json").then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>FILES1[n]=d).catch(e=>{delete PACKS[n];throw e}))}
async function unGlb(b64,n){const b=atob(b64),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new File([await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()],n+".glb")}
const player=new Audio();
function hush(){player.onended=null;player.pause()}
/* say a line; done() runs when it ends, or after reading time if there is no sound */
function say(text,done){
 hush();const token=say.n=(say.n||0)+1;let over=false;
 const finish=()=>{if(over||token!==say.n)return;over=true;done&&done()};
 const readTime=()=>setTimeout(finish,1200+text.length*55);
 if(muted){readTime();return}
 getPack(voice).then(p=>{if(token!==say.n)return;const b=p[text];if(!b){readTime();return}
  player.src="data:audio/mpeg;base64,"+b;player.onended=finish;player.play().catch(readTime)});
}
function buildSteps(i){
 const J=JOBS[i],L=LESSON[i],S=[];
 S.push({say:L[0],all:true});
 const seen={};J.p.forEach(([t],k)=>{if(!seen[t]){seen[t]=1;S.push({say:PARTSAY[t],add:[k],focus:[k],name:T[t].n})}else S[S.length-1].add.push(k)});
 /* parts of a repeated type appear with the first one */
 L.slice(1,-1).forEach(([text,ws])=>S.push({say:text,wires:ws}));
 S.push({say:L[L.length-1],all:true,demo:true});
 S.push({say:TRYSAY,all:true,last:true});
 return S;
}
function startLesson(){
 audio();if(level===null)return;const J=JOBS[level];
 parts=[];wires=[];sel=pend=null;prog=J.sol?J.sol.map(b=>({...b})):[];run=newRun();
 /* unlock sound inside this tap */
 player.src="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";player.play().catch(()=>{});
 const slots=J.p.map(([t,x,y,rot])=>mk(t,x,y,{rot,born:1e15}));
 les={i:level,S:buildSteps(level),n:-1,slots,paused:false,mark:null};
 setView("board");$("lbar").style.display="block";$("tray").style.display="none";document.body.classList.add("teaching");resize();
 getPack(voice);stepLesson(0);
}
function partId(s){const [i,t]=s.split(".").map(Number);return les.slots[i].id+":"+t}
function stepLesson(n){
 if(!les)return;hush();
 if(n>=les.S.length){endLesson(true);return}
 les.n=Math.max(0,n);const s=les.S[les.n],J=JOBS[les.i],now=performance.now();
 /* rebuild everything drawn before this step, instantly; animate what is new */
 const old={};parts.forEach(p=>old[p.id]=p);parts=[];wires=[];
 for(let k=0;k<=les.n;k++){const st=les.S[k],fresh=k===les.n;
  (st.add||[]).forEach((pi,m)=>{const p=les.slots[pi];p.born=fresh?now+m*900:old[p.id]?p.born:0;p.draw=2200;p.dead=false;p.q=0;p.on=false;parts.push(p)});
  (st.wires||[]).forEach((wi,m)=>{const [a,b]=J.s[wi];wires.push({a:partId(a),b:partId(b),born:fresh?now+m*1300:0,dur:1500,col:wi,I:0})})}
 /* what to look at */
 let f=(s.focus||[]).map(k=>les.slots[k]);
 if(s.wires)f=[...new Set(s.wires.flatMap(w=>J.s[w]).map(x=>les.slots[+x.split(".")[0]]))];
 les.f=f.length?f:null;les.mark=s.focus?{p:les.slots[s.focus[0]],name:s.name,t:now+(les.slots[s.focus[0]].born-now)+2300}:null;
 les.demo=s.demo?now+900:0;
 $("lcap").textContent=s.say;$("lcount").textContent=(les.n+1)+" of "+les.S.length;
 $("lnext").textContent=s.last?"Now I try":"Next";$("lpause").textContent="Pause";les.paused=false;
 speakStep();
}
function speakStep(){const n=les.n,started=performance.now(),s=les.S[n];
 const need=s.wires?s.wires.length*1300+900:s.add?s.add.length*900+2600:1500;
 say(s.say,()=>{if(!les||les.n!==n||les.paused||s.last)return;
  setTimeout(()=>{if(les&&les.n===n&&!les.paused)stepLesson(n+1)},Math.max(1100,need-(performance.now()-started)))})}
function endLesson(tryIt){
 if(!les)return;hush();say.n++;const J=JOBS[les.i];les=null;
 $("lbar").style.display="none";$("tray").style.display="flex";document.body.classList.remove("teaching");
 parts=J.p.map(([t,x,y,rot])=>mk(t,x,y,{rot,born:0}));wires=[];run=newRun();if(!J.code)prog=[];
 resize();setView("board");fit();if(tryIt)toast("Your turn. Wire it up, then press Check.");
}
/* smooth camera and the hand-drawn circle */
function lessonCam(dt,now){
 if(!les)return;
 const list=les.f||les.slots;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 list.forEach(p=>{const b=p.type==="mcu";x0=Math.min(x0,p.x-(b?100:80));x1=Math.max(x1,p.x+(b?100:80));y0=Math.min(y0,p.y-(b?110:75));y1=Math.max(y1,p.y+(b?110:75))});
 const z=Math.min(les.f?2.1:1.4,W/(x1-x0),H/(y1-y0)),tx=W/2-(x0+x1)/2*z,ty=H/2-(y0+y1)/2*z,k=Math.min(1,dt*2.2);
 cam.z+=(z-cam.z)*k;cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;
 if(les.demo&&now>les.demo){const d=Math.floor((now-les.demo)/1600)%2===0;parts.forEach(p=>{if(T[p.type].tog&&p.type!=="solar")p.on=d;if(T[p.type].hold)p.on=d})}
}
function drawMark(c,now){
 if(!les||!les.mark)return;const m=les.mark,u=Math.min(1,(now-m.t)/900);if(u<=0)return;
 const p=m.p,b=p.type==="mcu",rx=b?100:72,ry=b?110:p.type==="relay"||p.type==="tc"?62:52;
 c.strokeStyle=look2==="real"?"#ffb52e":TC(RED);c.lineWidth=3.5;c.lineCap="round";reseed(77);c.beginPath();
 for(let i=0;i<=40*u;i++){const a=-2.6+i/40*6.9,g=1+i/400,x=p.x+Math.cos(a)*rx*g+j(2),y=p.y-6+Math.sin(a)*ry*g+j(2);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
 if(u>=1)txt(c,m.name,p.x,p.y-ry-22,26,look2==="real"?"#ffcf70":RED);
}
function voiceOptions(){return Object.entries(VOICES).map(([v,n])=>`<option value="${v}" ${v===voice?"selected":""}>${n}</option>`).join("")}
function setVoice(v){voice=v;try{localStorage.setItem("sc-voice",v)}catch(e){}getPack(v)}
function initLessonUI(){
 $("lvoice").innerHTML=voiceOptions();$("lvoice").onchange=e=>{setVoice(e.target.value);if(les&&!les.paused)speakStep()};
 $("bTeach").onclick=startLesson;
 $("lprev").onclick=()=>stepLesson(les.n-1);$("lnext").onclick=()=>stepLesson(les.n+1);$("lstop").onclick=()=>endLesson(false);
 $("lpause").onclick=()=>{les.paused=!les.paused;$("lpause").textContent=les.paused?"Play":"Pause";if(les.paused){hush();say.n++}else speakStep()};
 const m=()=>$("lmute").textContent=muted?"Voice off":"Voice on";m();
 $("lmute").onclick=()=>{muted=!muted;m();audLab();try{localStorage.setItem("sc-mute",muted?"1":"0")}catch(e){}if(muted)hush();if(les&&!les.paused)speakStep()};
}
