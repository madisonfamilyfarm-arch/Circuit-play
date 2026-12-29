/* ===== parts you invent: a circuit packed into a box ===== */
const AUTO=["keypad","smoke","motion","light","temp","water","solar"];
let BOXES=[];try{BOXES=JSON.parse(localStorage.getItem("sc-boxes")||"[]")}catch(e){}
const FACE=["bulb","led","rgb","motor","pump","buzzer","bell","speaker","heater","servo","lock","motion","light","temp","water","solar","switch","sw3","sw4","button","detonator","pot","meter","keypad","keys","smoke"];
const lidImg={};
function regBox(b){const n=b.pins.length,L=Math.ceil(n/2),R=n-L,t=[];b.pins.forEach((q,i)=>{const left=i<L,c=left?L:R,j2=left?i:i-L;t.push([left?-50:50,(j2-(c-1)/2)*24,q[1]])});
 T["box"+b.id]={n:b.name,t,info:"You made this one. Inside: "+b.parts.map(p=>T[p[0]].n.toLowerCase()).join(", ")+".",box:b};
 if(b.lid){const i=new Image();i.src=b.lid;lidImg[b.id]=i}}
BOXES.forEach(b=>{try{regBox(b)}catch(e){}});
function fillBox(p){const b=T[p.type].box;p.sub=b.parts.map((q,i)=>({id:p.id+"s"+i,type:q[0],val:q[1],on:!!q[2],x:0,y:0,born:0,dead:false,I:0,V:0,q:0,ang:0,st:{},mini:1,run:q[0]==="mcu"?newRun():undefined}));p.iw=b.wires.map(([a,c])=>{const f=s=>{const[i,t]=s.split(".");return p.id+"s"+i+":"+t};return{a:f(a),b:f(c),I:0}});return p}
/* open every box up into plain parts and wires for the solver */
function flat(ps,ws){if(!ps.some(p=>p.sub))return[ps,ws];const O=[],W=[],map={};ps.forEach(p=>{if(!p.sub){O.push(p);return}O.push(...p.sub);W.push(...p.iw);T[p.type].box.pins.forEach((q,i)=>{const[a,t]=q[0].split(".");map[p.id+":"+i]=p.id+"s"+a+":"+t})});ws.forEach(w=>W.push({a:map[w.a]||w.a,b:map[w.b]||w.b,src:w}));return[O,W]}
const leaves=ps=>ps.some(p=>p.sub)?ps.flatMap(p=>p.sub||[p]):ps;
const flipOn=p=>{if(useIt(p))return;if(H3&&AUTO.includes(p.type)&&p.type!=="keypad")p.cov=!p.cov;else p.on=!p.on;ping(p.on||p.cov?700:450,0,.05,"square",.05)};
/* the box on the whiteboard */
function faceOf(p){return p.sub.filter(s=>FACE.includes(s.type))}
function drawBox(c,p,now,tray){const b=T[p.type].box,sub=p.sub||fillBox({type:p.type,id:"t"}).sub,F=sub.filter(s=>FACE.includes(s.type)).slice(0,6),n=Math.max(1,F.length),cols=n<3?n:n<5?2:3,rows=Math.ceil(n/cols),H=Math.max(44,b.pins.length*14);
 reseed((+p.id||9)*31+7);c.save();c.translate(p.x,p.y);c.rotate((p.rot||0)*Math.PI/2);T[p.type].t.forEach(q=>line(c,q[0],q[1],Math.sign(q[0])*38,q[1]));rect(c,-38,-H/2-4,76,H+8,INK,2.6,b.color);const im=lidImg[b.id];if(im&&im.complete&&im.naturalWidth){c.globalAlpha*=F.length?.55:1;c.drawImage(im,-36,-H/2-2,72,H+4);c.globalAlpha=1}
 F.forEach((s,i)=>{c.save();c.translate((i%cols-(cols-1)/2)*(68/cols),((i/cols|0)-(rows-1)/2)*(H/rows)+(s.type==="bulb"?5:0));const k=n<2?.8:n<3?.56:.42;c.scale(k,k);c.beginPath();c.rect(-26,-40,52,80);c.clip();drawPart(c,Object.assign({},s,{x:0,y:0,born:0,noTag:1,id:i+3}),now,tray);c.restore()});c.restore();
 if(!tray)txt(c,b.name,p.x,p.y+H/2+16,14)}
/* the box in the 3D house: smooth case, your sketch on the lid, the working bits on the front */
function buildBox(B,sc,M,p){const b=T[p.type].box,root=new B.TransformNode("part",sc),own=[],kids=[],F=faceOf(p).slice(0,6),n=Math.max(1,F.length),cols=n<3?n:n<5?2:3,rows=Math.ceil(n/cols),W=.34,H=Math.max(.24,b.pins.length*.055,rows*.13);
 const cm=new B.PBRMaterial("bx",sc);cm.albedoColor=M.lin(b.color);cm.metallic=0;cm.roughness=.42;cm.maxSimultaneousLights=6;own.push(cm);const put=(m,mat)=>{m.material=mat;m.parent=root;return m};const cs=put(rbox(B,sc,W,H,.1,.014),cm);cs.position.z=-.05;
 for(const x of[-1,1])for(const y of[-1,1]){const s=put(B.MeshBuilder.CreateCylinder("c",{diameter:.014,height:.006,tessellation:12},sc),M.steel);s.rotation.x=Math.PI/2;s.position.set(x*(W/2-.018),y*(H/2-.018),-.102)}
 if(b.lid){const t=new B.DynamicTexture("lid",{width:240,height:Math.round(240*H/W)},sc,true);t.hasAlpha=true;const g=t.getContext(),z=t.getSize(),dr=()=>{g.clearRect(0,0,z.width,z.height);g.drawImage(lidImg[b.id],0,0,z.width,z.height);t.update()};lidImg[b.id].complete?dr():lidImg[b.id].addEventListener("load",dr);const q=new B.PBRMaterial("lidm",sc);q.albedoTexture=t;q.useAlphaFromAlbedoTexture=true;q.transparencyMode=2;q.metallic=0;q.roughness=.5;q.maxSimultaneousLights=6;const m=put(B.MeshBuilder.CreatePlane("lid",{width:W-.03,height:H-.03},sc),q);m.position.z=-.1015;own.push(q,t)}
 T[p.type].t.forEach(q=>{const x=q[0]*G3,y=-q[1]*G3,s=Math.sign(x),a=put(rbox(B,sc,.06,.026,.012,.003),M.brass);a.position.set(x-s*.025,y,-.022);const c=put(B.MeshBuilder.CreateCylinder("c",{diameter:.034,height:.022,tessellation:20},sc),M.brass);c.rotation.x=Math.PI/2;c.position.set(x,y,-.03)});
 F.forEach((s,i)=>{const k=buildPart(B,sc,M,s.type,s,true),z=n<2?.95:n<3?.72:.52;k.root.parent=root;k.root.scaling.setAll(z);k.root.position.set((i%cols-(cols-1)/2)*(.3/cols),-((i/cols|0)-(rows-1)/2)*(H*.92/rows),-.1);kids.push([k,s])});
 root.getChildMeshes().forEach(m=>{m.isPickable=false;m.receiveShadows=true});
 return{root,update(){kids.forEach(([k,s])=>k.update(power(s)))},dispose(){kids.forEach(([k])=>k.dispose());own.forEach(o=>o.dispose());root.dispose()}}}
/* ---- the maker ---- */
function makerSheet(){const[ps,ws]=flat(parts,wires);if(ps.length<2){modal('<h2>Make a part</h2><p>First build a little circuit on the whiteboard. For example: a battery, a motion sensor and a light, all in one loop. Then come back here and box it up.</p><p><button id="mkx">OK</button></p>');$("mkx").onclick=close_;return}
 const net={};ws.forEach(w=>{net[w.a]=1;net[w.b]=1});const open=[];ps.forEach((p,i)=>T[p.type].t.forEach((q,t)=>{if(!net[p.id+":"+t])open.push([i+"."+t,T[p.type].n+(q[2]?" "+q[2]:t?" right":" left"),q[2]||String.fromCharCode(65+open.length%26)])}));
 const colors=["#f2efe6","#ffd34d","#f0806c","#7fb8f0","#8fd08a","#c79af0","#3a3f47"];let col=colors[0],pen2="#22262e",wide=5;
 modal(`<h2>Make a part</h2><p>This boxes up everything on the whiteboard: ${ps.map(p=>T[p.type].n.toLowerCase()).join(", ")}.</p><p>Name <input id="mkn" maxlength="16" placeholder="Night light" autocomplete="off"></p><p>Box color</p><div class="chips" id="mkc">${colors.map(c=>`<button data-c="${c}" style="background:${c};width:38px;height:34px" aria-label="color"></button>`).join("")}</div><p>Sketch on the lid</p><div class="chips" id="mkp">${["#22262e","#c8372d","#1f5fbf","#22804a","#e07b20","#ffffff"].map(c=>`<button data-c="${c}" style="background:${c};width:34px;height:30px" aria-label="pen"></button>`).join("")}<button id="mkw">Thick</button><button id="mkcl">Clear</button></div><canvas id="mkv" width="480" height="340" style="width:100%;max-width:340px;border:2px solid currentColor;border-radius:10px;touch-action:none;display:block;background:${col}"></canvas>
 ${open.length?`<p>Screws on the outside, for hooking it to other parts</p><div class="chips" id="mko">${open.slice(0,10).map((o,i)=>`<button data-o="${i}" class="on">${o[1]}</button>`).join("")}</div>`:"<p>It has its own power inside, so it needs no screws. Just stick it on a wall.</p>"}<p><button id="mks" class="on">Save this part</button> <button id="mkx">Cancel</button></p>${BOXES.length?`<p>Your parts</p><div class="chips">${BOXES.map(b=>`<button data-del="${b.id}">Delete ${b.name}</button>`).join("")}</div>`:""}`);
 $("mkn").value="";const pick=new Set(open.slice(0,10).map((_,i)=>i));const v=$("mkv"),g=v.getContext("2d");let last=null,drew=false;g.lineCap=g.lineJoin="round";const at=e=>{const r=v.getBoundingClientRect();return[(e.clientX-r.left)/r.width*480,(e.clientY-r.top)/r.height*340]};
 v.onpointerdown=e=>{e.preventDefault();v.setPointerCapture(e.pointerId);last=at(e);drew=true;g.fillStyle=pen2;g.beginPath();g.arc(last[0],last[1],wide/2,0,7);g.fill()};v.onpointermove=e=>{if(!last)return;const q=at(e);g.strokeStyle=pen2;g.lineWidth=wide;g.beginPath();g.moveTo(...last);g.lineTo(...q);g.stroke();last=q};v.onpointerup=v.onpointercancel=()=>last=null;
 $("mkc").querySelectorAll("button").forEach(b=>b.onclick=()=>{col=b.dataset.c;v.style.background=col});$("mkp").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>pen2=b.dataset.c);$("mkw").onclick=()=>{wide=wide>8?5:13;$("mkw").textContent=wide>8?"Thin":"Thick"};$("mkcl").onclick=()=>{g.clearRect(0,0,480,340);drew=false};
 if($("mko"))$("mko").querySelectorAll("button").forEach(b=>b.onclick=()=>{const i=+b.dataset.o;pick.has(i)?pick.delete(i):pick.add(i);b.classList.toggle("on",pick.has(i))});
 $("sheet").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const id=+b.dataset.del,k="box"+id;BOXES=BOXES.filter(q=>q.id!==id);saveBoxes();const gone=parts.filter(p=>p.type===k).map(p=>p.id+":");parts=parts.filter(p=>p.type!==k);wires=wires.filter(w=>!gone.some(g=>w.a.startsWith(g)||w.b.startsWith(g)));[back2()].forEach(q=>q&&q.dropType(k));delete T[k];buildTray();makerSheet()});
 $("mkx").onclick=close_;$("mks").onclick=()=>{const name=($("mkn").value.trim()||"My part "+(BOXES.length+1)).replace(/[<>&"]/g,"");const ix={};ps.forEach((p,i)=>ix[p.id]=i);const f=k=>{const c=k.lastIndexOf(":");return ix[k.slice(0,c)]+"."+k.slice(c+1)};
  let lid="";if(drew){const s=document.createElement("canvas");s.width=240;s.height=170;s.getContext("2d").drawImage(v,0,0,240,170);lid=s.toDataURL("image/png")}
  const m=ps.find(p=>p.type==="mcu");const b={id:Date.now()%1e9,name,color:col,lid,parts:ps.map(p=>[p.type,p.val,p.on&&!AUTO.includes(p.type)?1:0]),wires:ws.map(w=>[f(w.a),f(w.b)]),pins:open.filter((_,i)=>pick.has(i)).map(o=>[o[0],o[2]]),prog:m?(m.prog||prog).map(q=>({...q})):[]};
  BOXES.push(b);saveBoxes();regBox(b);buildTray();const H=back2();if(H)H.tray();close_();toast(name+" is in your parts now, at the front of the row. Use it here or in the 3D house.",4500);[660,880,1100].forEach((q,i)=>ping(q,i*.08,.2,"triangle",.08))}}
function saveBoxes(){try{localStorage.setItem("sc-boxes",JSON.stringify(BOXES))}catch(e){toast("This device would not save the part for next time.")}}
const back2=()=>H3||H3away;
/* list of parts for the trays: yours first */
const FRONT=["battery","solar","switch","mcu","rover","camera","keypad","keys","smoke","fogger"];
const trayKeys=()=>[...BOXES.map(b=>"box"+b.id).reverse(),...FRONT,...Object.keys(T).filter(k=>!T[k].box&&!FRONT.includes(k))];
/* ---- pen for sketching on the whiteboard ---- */
let notes=[],penOn=false,penCol="#1f5fbf",stroke=null;try{notes=JSON.parse(localStorage.getItem("sc-notes")||"[]")}catch(e){}
const saveNotes=()=>{try{localStorage.setItem("sc-notes",JSON.stringify(notes.slice(-400)))}catch(e){}};
function drawNotes(c){if(level!==null&&!penOn&&!stroke)return;c.lineCap=c.lineJoin="round";(level===null||penOn?notes:[]).concat(stroke?[stroke]:[]).forEach(s=>{c.strokeStyle=TC(s.c);c.lineWidth=s.w;c.beginPath();s.p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(s.p.length===1)c.lineTo(s.p[0][0]+.1,s.p[0][1]);c.stroke()})}
function penBar(){const e=$("penbar");e.style.display=penOn&&view==="board"?"flex":"none";$("bPen").classList.toggle("on",penOn);if(!penOn)return;e.innerHTML=["#22262e","#c8372d","#1f5fbf","#22804a","#e07b20"].map(c=>`<button data-c="${c}" style="background:${c};width:32px;height:30px;${penCol===c?"outline:3px solid #ffb52e":""}" aria-label="pen color"></button>`).join("")+`<button data-e="undo">Undo</button><button data-e="clear">Wipe</button><button data-e="done">Done</button>`;
 e.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{penCol=b.dataset.c;penBar()});e.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{if(b.dataset.e==="undo")notes.pop();if(b.dataset.e==="clear")notes=[];if(b.dataset.e==="done")penOn=false;saveNotes();penBar()})}
/* ---- mute ---- */
const isMute=()=>!soundOn&&muted;
function setMute(v){soundOn=!v;muted=v;if(v){hush();say.n=(say.n||0)+1}audLab()}
function audLab(){try{localStorage.setItem("sc-mute",muted?"1":"0");localStorage.setItem("sc-sfx",soundOn?"1":"0")}catch(e){}const l=isMute()?"Unmute":"Mute";for(const i of["bSound","mute3"]){const b=$(i);if(b){b.textContent=l;b.classList.toggle("on",isMute())}}$("lmute").textContent=muted?"Voice off":"Voice on"}
/* ---- pull the whiteboard up from inside the house, and go back ---- */
let H3away=null;
