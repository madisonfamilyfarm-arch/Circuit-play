/* ===== fix a broken circuit: the game hangs up a circuit with something secretly wrong, and you find it ===== */
function makePuzzle(X){
 /* parts, wires as [part, screw, part, screw], and which parts have to run at the end */
 const C=[{n:"light",v:"will not light up",L:["battery","switch","bulb"],W:[[0,1,1,0],[1,1,2,0],[2,1,0,0]],R:[2]},
  {n:"fan",v:"will not spin",L:["battery","switch","switch","motor"],W:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,0]],R:[3]},
  {n:"pair of lights",v:"will not both light up",L:["battery","switch","bulb","bulb"],W:[[0,1,1,0],[1,1,2,0],[2,1,0,0],[2,0,3,0],[3,1,2,1]],R:[2,3]},
  {n:"LED",v:"will not light up",L:["battery","resistor","led"],W:[[0,1,1,0],[1,1,2,0],[2,1,0,0]],R:[2]},
  {n:"light with a fuse",v:"will not light up",L:["battery","fuse","switch","bulb"],W:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,0]],R:[3]},
  {n:"light with a diode",v:"will not light up",L:["battery","diode","bulb"],W:[[0,1,1,0],[1,1,2,0],[2,1,0,0]],R:[2]},
  {n:"light and fan",v:"will not both run",L:["battery","switch","bulb","motor"],W:[[0,1,1,0],[1,1,2,0],[2,1,0,0],[1,1,3,0],[3,1,0,0]],R:[2,3]},
  {n:"heater with a fuse",v:"will not get warm",L:["battery","fuse","switch","heater"],W:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,0]],R:[3]},
  {n:"set of three lights",v:"will not all light up",L:["battery","switch","bulb","bulb","bulb"],W:[[0,1,1,0],[1,1,2,0],[2,1,0,0],[2,0,3,0],[3,1,2,1],[3,0,4,0],[4,1,3,1]],R:[2,3,4]},
  /* two small batteries in a row add up */
  {n:"light with two batteries",v:"will not light up",L:["battery","battery","switch","bulb"],V:[4.5,4.5],W:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,0]],R:[3]},
  {n:"disco ball with two batteries",v:"will not spin",L:["battery","battery","disco"],V:[4.5,4.5],W:[[0,1,1,0],[1,1,2,0],[2,1,0,0]],R:[2]},
  {n:"dimmer light",v:"will not light up properly",L:["battery","pot","bulb"],V:[0,20],W:[[0,1,1,0],[1,1,2,0],[2,1,0,0]],R:[2]},
  {n:"fan with a speed knob",v:"will hardly spin",L:["battery","switch","pot","motor"],V:[0,0,10],W:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,0]],R:[3]},
  {n:"popcorn machine",v:"will not pop",L:["battery","fuse","switch","popcorn"],W:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,0]],R:[3]},
  {n:"toy ferris wheel and light",v:"will not both run",L:["battery","switch","ferris","bulb"],W:[[0,1,1,0],[1,1,2,0],[2,1,0,0],[1,1,3,0],[3,1,0,0]],R:[2,3]}];
 const SW=["switch","knife","pull"],many=t=>low(t).replace(/y$/,"ie").replace(/ch$/,"che")+"s",R=n=>Math.random()*n|0,low=k=>k==="battery"?"battery":k==="led"?"LED":T[k].n.toLowerCase();
 /* one way to break it: x changes a part, w changes the wires, s is what was wrong */
 const BREAK={off:c=>{const i=c.L.map((t,i)=>SW.includes(t)?i:-1).filter(i=>i>0);if(!i.length)return null;const k=i[R(i.length)];return{x:[k,{on:false}],s:i.length>1?"one of the switches was off":"the switch was off"}},
  miss:c=>{const i=R(c.W.length),[a,,b]=c.W[i];return{w:W=>{W[i]=null},s:c.L[a]===c.L[b]?`the wire between the two ${many(c.L[a])} was missing`:`the wire between the ${low(c.L[a])} and the ${low(c.L[b])} was missing`,i}},
  same:c=>{if(c.L[1]==="battery")return null;const i=c.W.findIndex(w=>w[2]===0&&w[3]===0);return{w:W=>{if(W[i])W[i]=[W[i][0],W[i][1],0,1]},s:"the wire back to the battery was on + instead of -",i}},
  offed:c=>{const k=c.R[R(c.R.length)];return{x:[k,{off:1}],s:`the ${low(c.L[k])} was switched off on its own panel`}},
  back:c=>{const k=c.L.findIndex(t=>t==="led"||t==="diode");if(k<0)return null;return{w:W=>W.forEach((w,i)=>{if(w)W[i]=[w[0],w[0]===k?1-w[1]:w[1],w[2],w[2]===k?1-w[3]:w[3]]}),s:`the ${low(c.L[k])} was in backwards`}},
  flip:c=>c.L[1]!=="battery"?null:{w:W=>W.forEach((w,i)=>{if(w)W[i]=[w[0],w[0]===1?1-w[1]:w[1],w[2],w[2]===1?1-w[3]:w[3]]}),s:"one battery was in backwards, so the two of them canceled out"},
  dim:c=>{const k=c.L.indexOf("pot");return k<0?null:{x:[k,{val:300}],s:"the dimmer knob was turned nearly all the way down"}},
  dead:c=>{const L=c.L.map((t,i)=>["fuse",...c.R.map(k=>c.L[k])].includes(t)?i:-1).filter(i=>i>0);if(!L.length)return null;const k=L[R(L.length)];return{x:[k,{dead:true}],s:c.L[k]==="fuse"?"the fuse was blown":`the ${low(c.L[k])} was broken`}},
  big:c=>{const k=c.L.indexOf("resistor");return k<0?null:{x:[k,{val:4700}],s:"the resistor was so big that almost no power got through"}}};
 let P=null,box=null,said="",okT=0,n=0,busy=0,last="";try{n=+localStorage.getItem("sc-fix")||0}catch(e){}
 const names=k=>X.room(k),up=()=>P&&P.m.filter(p=>X.parts().includes(p));
 async function start(again=0){if(busy)return;busy=1;if(P)down();const kinds=n<2?["off","miss"]:n<4?["off","miss","same","offed"]:Object.keys(BREAK),count=n>=9?2:1;
  let c,F;const LM=["bulb","bulb","neon","lava","lantern"];for(let t=0;t<60;t++){c=C[n<2?0:R(n<4?3:C.length)];if(n>2)c={...c,L:c.L.map(t=>t==="bulb"?LM[R(LM.length)]:t==="switch"?["switch","switch","knife","pull"][R(4)]:t)};F=[];const K=kinds.slice();while(F.length<count&&K.length){const k=K.splice(R(K.length),1)[0],f=BREAK[k](c);if(f&&!(f.i!==undefined&&F.some(g=>g.i===f.i))&&!(f.x&&F.some(g=>g.x&&g.x[0]===f.x[0]))){f.k=k;F.push(f)}}if(F.length===count&&F[0].k+c.n!==last)break}
  last=F[0].k+c.n;const W=c.W.slice(),ex=c.L.map((t,i)=>({pz:1,...(SW.includes(t)?{on:true}:{}),...(c.V&&c.V[i]?{val:c.V[i]}:{})}));F.forEach(f=>{if(f.x)Object.assign(ex[f.x[0]],f.x[1]);if(f.w)f.w(W)});
  const f=X.floor(),K=X.rooms().filter(k=>X.floorOf(k)===f).sort(()=>Math.random()-.5);let m=null,k=0;for(k of K){m=await X.build(c.L,k,ex,W.filter(Boolean));if(m)break}busy=0;
  if(!m){toast("There is not enough empty wall on this floor. Take something down first, or walk to another floor.",6000);return}
  /* make sure that it really is broken */
  if(c.R.every(i=>X.test(m[i])>.5)&&again<8){m.forEach(p=>X.remove(p));return start(again+1)}
  P={c,F,m,k,help:0,ok:0,t:performance.now(),hint:""};said="";draw();ping(300,0,.12,"square",.08);ping(200,.12,.2,"square",.08)}
 function down(){up().forEach(p=>X.remove(p));P=null;X.saved();draw()}
 function hint(){P.help++;const f=P.F.find(f=>!gone(f))||P.F[0];P.hint=P.help===1?({off:"Look at the switches.",miss:"Count the wires. Every screw needs one.",same:"Follow each wire back to the battery, and see which side it goes to.",offed:"Tap the "+low(P.c.L[P.c.R[0]])+", and read its buttons.",back:"One part only lets power through one way.",dead:"One of the parts is worn out. Tap each one.",big:"The resistor has a number. How big is it?",flip:"Two batteries in a row only add up when + goes to -.",dim:"One part lets you turn the power up and down."})[f.k]:"It was this: "+f.s+". Now fix it.";draw()}
 const gone=f=>{if(!f.x)return false;const p=P.m[f.x[0]];return p&&Object.keys(f.x[1]).every(k=>!!p[k]!==!!f.x[1][k]||k==="val"&&(f.k==="dim"?p.val<100:p.val!==f.x[1].val))};
 function ui(){if(box)return;box=document.createElement("div");box.id="fixb";$("walk").append(box);box.onclick=e=>{const b=e.target.closest("[data-f]");if(!b)return;audio();const k=b.dataset.f;if(k==="hint")hint();else if(k==="rover")X.rover(P.m[0]);else if(k==="again")start();else if(k==="down")down();else if(k==="keep"){P.m.forEach(p=>p.pz=0);P=null;X.saved();draw()}}}
 function draw(){ui();const dr=!!P&&X.parts().some(p=>p.type==="rover"&&p.hand);document.body.classList.toggle("fx",!!P);box.style.display=P?"":"none";if(!P){said="";return}let h;
  if(P.ok)h=`<b>You fixed it!</b> <span>${P.F.map(f=>f.s).join(", and ").replace(/^./,c=>c.toUpperCase())}. That makes ${n} fixed.</span><div><button data-f="again" class="on">Another one</button><button data-f="keep">Leave it up</button><button data-f="down">Take it down</button></div>`;
  else if(dr)h=`<small>Broken circuit ${n+1}${P.F.length>1?": two things are wrong":""}</small>${P.hint?`<span>${P.hint}</span>`:""}<div><button data-f="hint">${P.help?"Tell me":"Hint"}</button><button data-f="down">Give up</button></div>`;
  else h=`<small>Broken circuit ${n+1}${P.F.length>1?": two things are wrong":""}</small><span>The ${P.c.n} in the ${names(P.k)} ${P.c.v}. Find out why, and fix it.${P.hint?" <b>"+P.hint+"</b>":""}</span><div><button data-f="rover" class="on">Drive the rover there</button><button data-f="hint">${P.help?"Tell me":"Hint"}</button><button data-f="down">Give up</button></div>`;
  if(h!==said){said=h;box.innerHTML=h}}
 function tick(now){if(!P||P.ok||now-okT<200)return;okT=now;draw();const L=P.c.R.map(i=>P.m[i]),here=X.parts();if(P.m.every(p=>!here.includes(p))){P=null;draw();return}
  if(L.every(p=>here.includes(p)&&power(p)>.5)){if(!P.good)P.good=now;if(now-P.good>700){P.ok=1;n++;try{localStorage.setItem("sc-fix",n)}catch(e){}P.m.forEach(p=>p.pz=0);[523,659,784,1047].forEach((f,k)=>ping(f,k*.1,.3,"triangle",.12));X.cheer();draw()}}else P.good=0}
 return{start,down,hint,tick,get on(){return P},get count(){return n}}}
