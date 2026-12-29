/* ===== the computer: blocks, chips that each run their own program, radio, and the things you tap to use ===== */
const VARS=["A","B","C"],isVar=v=>VARS.includes(v);
const FLD={
 pin:[0,1,2,3].map(k=>[k,"D"+(k+1)]),in:[[0,"IN1"],[1,"IN2"]],
 sec:[.05,.1,.2,.5,1,2,3,5].map(k=>[k,k+" sec"]).concat(VARS.map(v=>[v,v+" sec"])),
 times:[2,3,4,5,10,20,100].map(k=>[k,k+" times"]).concat(VARS.map(v=>[v,v+" times"])),
 pct:[0,10,25,50,75,100].map(k=>[k,k+"%"]).concat(VARS.map(v=>[v,v+"%"])),
 var:VARS.map(v=>[v,v]),cmp:[[">","is more than"],["<","is less than"],["=","is exactly"]],
 num:[0,1,2,3,4,5,6,8,10,20,50,100].map(k=>[k,k]).concat(VARS.map(v=>[v,v])),
 delta:[1,2,5,10,-1,-2,-5,-10].map(k=>[k,k>0?"up "+k:"down "+-k]),
 max:[2,3,6,10,20,100].map(k=>[k,"1 to "+k]),
 note:["C","D","E","F","G","A","B","C high"].map((n,i)=>[i,n]).concat(VARS.map(v=>[v,"note "+v])),beat:[[.15,"short"],[.3,"medium"],[.6,"long"]],
 snd:[[0,"tune"],[1,"siren"],[2,"laser"],[3,"drum"],[4,"beep"],[5,"win"]],
 pic:[[0,"heart"],[1,"smile"],[2,"sad"],[3,"star"],[4,"arrow"],[5,"check"],[6,"X"],[7,"blank"]],
 dist:[.25,.5,1,2,3,-.5,-1].map(k=>[k,k>0?"forward "+k+" m":"back "+-k+" m"]).concat(VARS.map(v=>[v,v+" m"])),
 deg:[[90,"right 90"],[45,"right 45"],[15,"right 15"],[144,"right 144"],[180,"around"],[-90,"left 90"],[-45,"left 45"],[-15,"left 15"]],
 ink:[[1,"red"],[2,"blue"],[3,"yellow"],[4,"white"],[0,"up (stop drawing)"]],text:"text",door:[[0,"front door"],[1,"back door"]],dst:[[1,"is open"],[0,"is shut"]]};
const OPD={
 on:["Pins","turn ON",["pin"],[0]],off:["Pins","turn OFF",["pin"],[0]],dim:["Pins","set brightness of",["pin","pct"],[0,50]],
 wait:["Time","wait",["sec"],[.5]],waitin:["Time","wait until ON:",["in"],[0]],repeat:["Time","repeat",["times"],[3],1],
 ifon:["If","if ON:",["in"],[0],1],ifoff:["If","if OFF:",["in"],[0],1],ifn:["If","if",["var","cmp","num"],["A",">",5],1],ifdark:["If","if it is dark",[],[],1],ifgot:["If","if radio hears",["num"],[1],1],ifahead:["If","if something is ahead",[],[],1],else:["If","otherwise",[],[]],end:["","end",[],[]],
 set:["Numbers","set",["var","num"],["A",0]],add:["Numbers","change",["var","delta"],["A",1]],rnd:["Numbers","random",["var","max"],["A",6]],read:["Numbers","measure",["in","var"],[0,"A"]],
 note:["Sound","play note",["note","beat"],[0,.3]],beep:["Sound","play sound",["snd"],[0]],
 pic:["Screen","show picture",["pic"],[0]],show:["Screen","show words",["text"],["Hi"]],shown:["Screen","show number",["var"],["A"]],
 send:["Radio","radio: send",["num"],[1]],
 ifkey:["House","if a keypad gets",["text"],["1234"],1],ifseen:["House","if a motion sensor sees somebody",[],[],1],iftry:["House","if somebody tries the",["door"],[0],1],ifdoor:["House","if the",["door","dst"],[0,1],1],lock:["House","lock the",["door"],[0]],unlock:["House","unlock the",["door"],[0]],
 fwd:["Rover","drive",["dist"],[1]],turn:["Rover","turn",["deg"],[90]],ink:["Rover","marker",["ink"],[1]]};
const OPS=Object.fromEntries(Object.entries(OPD).map(([k,v])=>[k,v[1]]));const opens=o=>!!(OPD[o]&&OPD[o][4]);
const PICS=["01010111111111101110 00100","01010 01010 00000 10001 01110","01010 01010 00000 01110 10001","00100 01110 11111 01110 01010","00100 01110 10101 00100 00100","00001 00010 10100 01000 00000","10001 01010 00100 01010 10001","00000 00000 00000 00000 00000"].map(s=>s.replace(/ /g,""));
let run=null,RUNS=[];
const newRun=()=>({pc:0,out:[0,0,0,0],wait:0,stack:[],in:[false,false],an:[0,0],v:{A:0,B:0,C:0},mail:[],show:"",pic:null,act:null,ev:[],ink:0});
function matchEnd(P,i){let d=0;for(let k=i;k<P.length;k++){const o=P[k].op;if(opens(o))d++;if(o==="end"&&--d===0)return k}return P.length}
function elseOf(P,i,end){let d=0;for(let k=i;k<end;k++){const o=P[k].op;if(opens(o))d++;else if(o==="end")d--;else if(o==="else"&&d===1)return k}return -1}
const isDark=()=>H3?H3.TB.night():!!parts.find(p=>p.type==="light"&&p.on);
function step(r,P,dt){
 if(!P.length)return;
 if(r.act){if(r.act.t==="in"){if(!r.in[r.act.a])return;r.act=null}else{if(r.rover)return;r.act=null}}
 if(r.wait>0){r.wait-=dt;if(r.wait>0)return}
 const val=x=>isVar(x)?r.v[x]:x;
 for(let k=0;k<60;k++){
  if(r.pc>=P.length){r.pc=0;r.stack=[];return}
  const b=P[r.pc],at=r.pc++,o=b.op;r.at=at;let c=null;
  if(o==="on")r.out[b.a]=1;
  else if(o==="off")r.out[b.a]=0;
  else if(o==="dim")r.out[b.a]=Math.max(0,Math.min(1,val(b.b)/100));
  else if(o==="wait"){r.wait+=Math.max(.02,val(b.a));return}
  else if(o==="waitin"){if(!r.in[b.a]){r.act={t:"in",a:b.a};return}}
  else if(o==="beep")r.ev.push(["snd",b.a||0]);
  else if(o==="note"){r.nn=(r.nn||0)+1;r.ev.push(["note",Math.round(val(b.a)),b.b]);r.wait+=b.b;return}
  else if(o==="set")r.v[b.a]=val(b.b);
  else if(o==="add")r.v[b.a]+=b.b;
  else if(o==="rnd")r.v[b.a]=1+Math.floor(Math.random()*b.b);
  else if(o==="read")r.v[b.b]=Math.round((r.an||[0,0])[b.a]*20);
  else if(o==="pic"){r.pic=b.a;r.show=""}
  else if(o==="show"){r.show=String(b.a).slice(0,8);r.pic=null}
  else if(o==="shown"){r.show=String(Math.round(r.v[b.a]*10)/10);r.pic=null}
  else if(o==="send"){const v=val(b.a);RUNS.forEach(q=>{if(q!==r){q.mail.push(v);if(q.mail.length>12)q.mail.shift()}});r.sent=performance.now()}
  else if(o==="fwd"){r.act={t:"fwd",left:val(b.a)};return}
  else if(o==="turn"){r.act={t:"turn",left:val(b.a)};return}
  else if(o==="ink")r.ink=b.a;
  else if(o==="repeat"){const n=Math.round(val(b.a));if(n<1)r.pc=matchEnd(P,at)+1;else r.stack.push({t:"r",at:r.pc,n:n-1})}
  else if(o==="ifon")c=r.in[b.a];else if(o==="ifoff")c=!r.in[b.a];
  else if(o==="ifn"){const x=r.v[b.a],y=val(b.c);c=b.b===">"?x>y:b.b==="<"?x<y:x===y}
  else if(o==="ifdark")c=isDark();else if(o==="ifahead")c=!!r.ahead;
  else if(o==="ifgot"){const v=val(b.a),i=r.mail.indexOf(v);c=i>=0;if(c)r.mail.splice(i,1)}
  else if(o==="ifkey"){const K=r.keys=(r.keys||[]).filter(q=>performance.now()-q[1]<5000),i=K.findIndex(q=>q[0]===String(b.a));c=i>=0;if(c)K.splice(i,1)}
  else if(o==="ifseen")c=(H3?leaves(parts):parts).some(p=>p.type==="motion"&&!p.dead&&(p.on||p.cov));
  else if(o==="iftry"){const q=H3&&H3.FM.S.tried&&H3.FM.S.tried[b.a]||0;r.tr=r.tr||[0,0];c=q>r.tr[b.a]&&performance.now()-q<6000;if(c)r.tr[b.a]=q}
  else if(o==="ifdoor")c=!!H3&&(H3.TB.S[b.a?"bdoor":"door"]>.3)===!!b.b;
  else if(o==="lock"||o==="unlock"){if(H3){const v=o==="lock"?1:0,L=H3.TB.lk;if(L[b.a]!==v){L[b.a]=v;ping(v?180:420,0,.07,"square",.08);ping(v?120:640,.07,.09,"square",.07)}}}
  else if(o==="else"){/* the first half is done, skip the other half */let d=1,q=r.pc;for(;q<P.length;q++){if(opens(P[q].op))d++;else if(P[q].op==="end"&&--d===0)break}r.stack.pop();r.pc=q+1}
  else if(o==="end"){const s=r.stack[r.stack.length-1];if(s){if(s.t==="r"&&s.n>0){s.n--;r.pc=s.at}else r.stack.pop()}}
  if(c!==null){const end=matchEnd(P,at),e=elseOf(P,at,end);if(c)r.stack.push({t:"i"});else if(e>=0){r.stack.push({t:"i"});r.pc=e+1}else r.pc=end+1}
 }
}
/* the same program, written in Python */
function codeText(P){let d=1,s="while True:\n";const py=x=>typeof x==="string"&&!isVar(x)?JSON.stringify(x):x,N=["C","D","E","F","G","A","B","C5"];
 P.forEach(b=>{if(b.op==="end"){d=Math.max(1,d-1);return}if(b.op==="else"){s+="    ".repeat(Math.max(1,d-1))+"else:\n";return}
  const L={on:()=>`D${b.a+1}.on()`,off:()=>`D${b.a+1}.off()`,dim:()=>`D${b.a+1}.brightness(${b.b})`,wait:()=>`sleep(${b.a})`,waitin:()=>`wait_for(IN${b.a+1})`,beep:()=>`play("${(FLD.snd[b.a||0]||FLD.snd[0])[1]}")`,note:()=>`play_note(${isVar(b.a)?b.a:'"'+N[b.a]+'"'}, ${b.b})`,set:()=>`${b.a} = ${b.b}`,add:()=>`${b.a} += ${b.b}`,rnd:()=>`${b.a} = randint(1, ${b.b})`,read:()=>`${b.b} = IN${b.a+1}.level()`,pic:()=>`show(${FLD.pic[b.a][1]})`,show:()=>`show(${py(b.a)})`,shown:()=>`show(${b.a})`,send:()=>`radio.send(${b.a})`,fwd:()=>`rover.drive(${b.a})`,turn:()=>`rover.turn(${b.a})`,ink:()=>b.a?`rover.marker("${FLD.ink[b.a-1][1]}")`:"rover.marker_up()",
   repeat:()=>`for i in range(${b.a}):`,ifon:()=>`if IN${b.a+1}.is_on():`,ifoff:()=>`if not IN${b.a+1}.is_on():`,ifn:()=>`if ${b.a} ${b.b==="="?"==":b.b} ${b.c}:`,ifdark:()=>"if is_dark():",ifgot:()=>`if radio.heard(${b.a}):`,ifahead:()=>"if rover.something_ahead():",ifkey:()=>`if keypad.typed("${b.a}"):`,ifseen:()=>"if motion.sees_somebody():",ifdoor:()=>`if ${b.a?"back":"front"}_door.${b.b?"is_open":"is_shut"}():`,iftry:()=>`if ${b.a?"back":"front"}_door.somebody_tried():`,lock:()=>`${b.a?"back":"front"}_door.lock()`,unlock:()=>`${b.a?"back":"front"}_door.unlock()`}[b.op];
  if(L)s+="    ".repeat(d)+L()+"\n";if(opens(b.op))d++});return P.length?s:s+"    pass\n"}
/* ready-made programs to start from */
const o=(op,a,b,c)=>({op,a,b,c});
/* 1 2 3 4 turns it off and on. Anybody else who tries a door sets off the siren on D1 */
const SIREN=[o("ifkey","1234"),o("ifn","A","=",0),o("set","A",1),o("off",0),o("show","OFF"),o("beep",4),o("else"),o("set","A",0),o("show","ON"),o("beep",5),o("end"),o("end"),o("ifn","A","=",0),o("iftry",0),o("on",0),o("show","FRONT"),o("wait",5),o("off",0),o("end"),o("iftry",1),o("on",0),o("show","BACK"),o("wait",5),o("off",0),o("end"),o("end"),o("wait",.1)];
const EXAMPLES={chip:[["Blink",[o("on",0),o("wait",.5),o("off",0),o("wait",.5)]],
 ["Slow fade",[o("set","A",0),o("repeat",20),o("dim",0,"A"),o("add","A",5),o("wait",.05),o("end"),o("repeat",20),o("add","A",-5),o("dim",0,"A"),o("wait",.05),o("end")]],
 ["Police lights",[o("on",0),o("off",1),o("beep",1),o("wait",.2),o("off",0),o("on",1),o("wait",.2)]],
 ["Dice",[o("waitin",0),o("repeat",10),o("rnd","A",6),o("shown","A"),o("beep",4),o("wait",.1),o("end"),o("beep",5),o("wait",1)]],
 ["Counter",[o("waitin",0),o("add","A",1),o("shown","A"),o("beep",4),o("wait",.5)]],
 ["Night light",[o("ifdark"),o("on",0),o("pic",3),o("else"),o("off",0),o("pic",1),o("end"),o("wait",.2)]],
 ["Radio button",[o("waitin",0),o("send",1),o("pic",5),o("wait",.5),o("pic",7)]],
 ["Radio light",[o("ifgot",1),o("on",0),o("wait",1),o("off",0),o("end")]],
 ["Door code",[o("lock",0),o("ifkey","1234"),o("unlock",0),o("on",0),o("show","OPEN"),o("beep",5),o("wait",5),o("off",0),o("show","LOCKED"),o("wait",2),o("end")]],
 ["Door siren",SIREN],
 ["Code alarm",[o("ifkey","1234"),o("ifn","A","=",0),o("set","A",1),o("show","ON"),o("beep",5),o("wait",10),o("else"),o("set","A",0),o("off",0),o("show","OFF"),o("beep",4),o("end"),o("end"),o("ifn","A","=",1),o("ifseen"),o("on",0),o("beep",1),o("wait",.5),o("else"),o("off",0),o("end"),o("end"),o("wait",.1)]],
 ["Song",[0,0,4,4,5,5,4].map((n,i)=>o("note",n,i===6?.6:.3)).concat([3,3,2,2,1,1,0].map((n,i)=>o("note",n,i===6?.6:.3)),o("wait",1))]],
 rover:[["Square",[o("ink",2),o("fwd",1),o("turn",90)]],["Star",[o("ink",3),o("fwd",2),o("turn",144)]],["Explorer",[o("ifahead"),o("beep",4),o("fwd",-.5),o("rnd","A",2),o("ifn","A","=",1),o("turn",90),o("else"),o("turn",-90),o("end"),o("else"),o("fwd",.25),o("end")]],["Zigzag",[o("ink",1),o("turn",45),o("fwd",1),o("turn",-90),o("fwd",1),o("turn",45)]],["Spiral",[o("ink",4),o("add","A",1),o("set","B","A"),o("repeat","B"),o("fwd",.25),o("end"),o("turn",90),o("ifn","A",">",10),o("set","A",0),o("end")]]]};
/* every computer keeps its own program. "prog" always means the program of the first one */
let loose=[];const mcu1=()=>parts.find(p=>p.type==="mcu");
Object.defineProperty(globalThis,"prog",{configurable:true,get(){const m=mcu1();if(!m)return loose;if(!m.prog){m.prog=loose;loose=[]}return m.prog},set(v){const m=mcu1();if(m)m.prog=v;else loose=v}});
const progOf=p=>p.mini?T[p.type]&&p.box?p.box.prog||[]:[]:(p.prog=p.prog||[]);
const copyProg=P=>P&&P.map(b=>({...b}));
let chipSel=null;const chips=()=>parts.filter(p=>p.type==="mcu"||p.type==="rover");
const chipName=p=>p.nm||(p.type==="rover"?"Rover":"Brain")+(chips().filter(q=>q.type===p.type).length>1?" "+(chips().filter(q=>q.type===p.type).indexOf(p)+1):"");
const curChip=()=>{const L=chips();return L.find(p=>p.id===chipSel)||L[0]||null};
const runOf=p=>p.run||(p===mcu1()?run:null);
/* sounds a program makes */
const NOTE=[262,294,330,349,392,440,494,523];
function chipSound(r){(r.ev||[]).splice(0).forEach(([k,a,b])=>{if(k==="note"){const f=NOTE[((a%8)+8)%8]*Math.pow(2,Math.floor(a/8));ping(f,0,b*1.1,"triangle",.16);ping(f*2,0,b*.7,"sine",.05);return}
 if(a===0){if(performance.now()-(r.tn||0)>900){r.tn=performance.now();[523,659,784,659,1047].forEach((f,i)=>ping(f,i*.16,.2,"square",.06))}}else if(a===1)for(let i=0;i<8;i++)ping(620+260*Math.sin(i*.8),i*.05,.08,"sawtooth",.05);else if(a===2)for(let i=0;i<9;i++)ping(1700-i*170,i*.025,.05,"square",.06);else if(a===3){ping(110,0,.16,"sine",.3);ping(60,.02,.2,"triangle",.25)}else if(a===4)ping(1000,0,.08,"square",.06);else[523,659,784,1047].forEach((f,i)=>ping(f,i*.09,.22,"triangle",.1))})}
/* run every computer for one frame */
function runChips(LV,dt){const list=[];const m=mcu1();if(H3&&!LV.some(p=>(p.type==="mcu"?p.pw:p.type==="rover"&&p.on)&&(p.mini?p.prog||[]:progOf(p)).some(b=>b.op==="lock"||b.op==="unlock")))H3.TB.lk[0]=H3.TB.lk[1]=null;LV.forEach(p=>{if(p.type==="mcu"){let r=p===m&&!p.run?run:p.run||(p.run=newRun());list.push([p,r,p.pw])}else if(p.type==="rover"){const r=p.run||(p.run=newRun());r.rover=1;list.push([p,r,p.on])}});RUNS=list.filter(q=>q[2]).map(q=>q[1]);
 list.forEach(([p,r,on])=>{if(!on){if(r.pc||r.stack.length||r.act||r.show||r.pic!==null||r.wait||r.out.some(v=>v)){const n=newRun();if(p===m&&r===run)run=n;else p.run=n}return}if(p.type==="mcu"){r.in=p.in||r.in;r.an=p.an||r.an}step(r,p.mini?p.prog||[]:progOf(p),dt);chipSound(r)})}
/* ---- keypad, piano ---- */
/* chips hear every keypad by radio. True when a running program is waiting for a code */
function sendKey(s){let h=false;leaves(parts).forEach(p=>{if(p.type!=="mcu"||!p.pw)return;const P=p.mini?p.prog||[]:progOf(p);if(!P.some(b=>b.op==="ifkey"))return;const r=runOf(p);if(!r)return;(r.keys=r.keys||[]).push([s,performance.now()]);h=true});return h}
function padSheet(p,setNow,door){let s="";modal(`<h2>Keypad</h2><p id="pdt" style="font-size:30px;letter-spacing:10px;text-align:center;min-height:40px"></p><div id="pdg" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:260px;margin:auto">${[1,2,3,4,5,6,7,8,9,"Clear",0,"Enter"].map(k=>`<button data-n="${k}" style="padding:12px 0;font-size:20px">${k}</button>`).join("")}</div><p id="pdh" style="text-align:center"></p><p>${String(p.val)==="1234"?"The code starts out as 1 2 3 4. ":""}<button id="pdc">Change the code</button> <button id="pdf">Forgot the code</button> <button id="pdx">Close</button></p>`);/* use: the real code. old: the real code, before changing it. forgot: 1 2 3 4 always works here. new: pick a new code */
 let md=setNow?"old":"use";const HP={use:door?"The door is locked. Type the code to open it.":"Type the code, then press Enter.",old:"First type the code you have now, then press Enter.",forgot:"Type 1 2 3 4, then press Enter. Then you can pick a new code.",new:"Type your new code, up to 4 numbers, then press Enter."},d=()=>{$("pdt").textContent=s||"_ _ _ _";$("pdh").textContent=HP[md]};d();
 $("pdg").querySelectorAll("button").forEach(b=>b.onclick=()=>{audio();const k=b.dataset.n;if(k==="Clear"){s="";ping(300,0,.08,"square",.06)}else if(k==="Enter"){if((md==="old"||md==="forgot")&&s){if(s===(md==="old"?String(p.val):"1234")){md="new";ping(660,0,.12,"triangle",.1)}else{ping(140,0,.3,"sawtooth",.1);toast(md==="old"?"That is not the code. If you forgot it, tap Forgot the code.":"Type 1 2 3 4.",2400)}s=""}else if(md==="new"&&s){p.val=s;close_();if(H3)H3.saveH();else save();toast("New code saved: "+s,2400);ping(880,0,.15,"triangle",.1)}else if(s&&door&&door.chip()){sendKey(s);close_();let n=0;const t=setInterval(()=>{if(!door.chip()){clearInterval(t);door.go()}else if(++n>14){clearInterval(t);ping(140,0,.3,"sawtooth",.1);toast("The chip kept the door locked.",2200);if(H3)H3.wrongCode(p)}},100)}else if(s&&s===String(p.val)&&door){sendKey(s);p.on=true;p.til=performance.now()+8000;close_();[660,880].forEach((f,i)=>ping(f,i*.1,.16,"triangle",.1));door.go()}else if(s&&s===String(p.val)&&(p.nm==="Armed"||p.nm==="Off")){close_();if(p.nm==="Armed"){p.nm="Off";p.on=false;toast("Right code. The alarm is off.",2600)}else{p.nm="Armed";p.til=performance.now()+(H3?10000:0);toast(H3?"The alarm turns on in 10 seconds. Walk away from the sensor now.":"The alarm is on.",4000)}[660,880].forEach((f,i)=>ping(f,i*.1,.16,"triangle",.1));if(H3)H3.saveH()}else if(s&&s===String(p.val)){sendKey(s);p.on=true;p.til=performance.now()+8000;close_();toast("Right code. It stays connected for 8 seconds.",2600);[660,880].forEach((f,i)=>ping(f,i*.1,.16,"triangle",.1))}else if(s&&sendKey(s)){close_();ping(760,0,.09,"triangle",.1);toast("Sent "+s+" to the chip.",1800)}else{s="";ping(140,0,.3,"sawtooth",.1);toast("Wrong code.",1500);if(H3)H3.wrongCode(p)}}else if(s.length<4){s+=k;ping(700+k*40,0,.07,"square",.06)}d()});
 $("pdc").onclick=()=>{md="old";s="";d()};$("pdf").onclick=()=>{md="forgot";s="";d()};$("pdx").onclick=close_;
 /* the number keys on a computer work too, along the top or on the number pad */
 const grid=$("pdg"),key=e=>{if($("pdg")!==grid||$("modal").style.display==="none"){removeEventListener("keydown",key,true);return}if(e.ctrlKey||e.metaKey||e.altKey)return;const np=/^Numpad(\d)$/.exec(e.code||""),k=/^[0-9]$/.test(e.key)?e.key:np?np[1]:e.key==="Enter"?"Enter":null;if(k!==null){if(e.repeat)return;const b=grid.querySelector(`[data-n="${k}"]`);b.style.background="var(--yel)";setTimeout(()=>b.style.background="",130);b.click()}else if(e.key==="Backspace"||e.key==="Delete"){s=e.key==="Delete"?"":s.slice(0,-1);d()}else if(e.key==="Escape")close_();else return;e.preventDefault();e.stopPropagation()};addEventListener("keydown",key,true)}
function pianoSheet(p){const W=["C","D","E","F","G","A","B","C"],F=[262,294,330,349,392,440,494,523],BK=[[0,277],[1,311],[3,370],[4,415],[5,466]];p.tune=p.tune||[];let rec=false,t0=0;
 modal(`<h2>Piano keys</h2><p id="pnm">${power(p)>.1?"Play something. Slide or tap.":"It has no power yet. Wire it in a loop with a battery."}</p><div id="pn" style="position:relative;height:170px;display:flex;gap:3px;touch-action:none;user-select:none;-webkit-user-select:none">${W.map((n,i)=>`<div data-f="${F[i]}" style="flex:1;background:#fdfcf7;border:1.5px solid #333;border-radius:0 0 8px 8px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;color:#333">${n}</div>`).join("")}${BK.map(([i,f])=>`<div data-f="${f}" style="position:absolute;top:0;left:${(i+1)*12.5-4}%;width:8%;height:58%;background:#1c1e22;border-radius:0 0 6px 6px"></div>`).join("")}</div><p><button id="pnr">Record</button> <button id="pnp">Play it back</button> <button id="pnx">Close</button></p>`);
 const hit=e=>{const k=document.elementFromPoint(e.clientX,e.clientY),f=k&&k.dataset&&+k.dataset.f;if(!f||hit.k===k)return;hit.k=k;if(power(p)<=.1){$("pnm").textContent="It has no power yet. Wire it in a loop with a battery.";return}play(f);const bg=k.style.background;k.style.background="#ffd34d";setTimeout(()=>k.style.background=bg,140);if(rec)p.tune.push([performance.now()-t0,f])},play=f=>{ping(f,0,.7,"triangle",.2);ping(f*2,0,.4,"sine",.06);p.played=performance.now()};
 const e=$("pn");e.onpointerdown=v=>{v.preventDefault();audio();hit.k=null;hit.dn=1;hit(v)};e.onpointermove=v=>{if(hit.dn)hit(v)};e.onpointerup=e.onpointercancel=()=>{hit.dn=0;hit.k=null};
 $("pnr").onclick=()=>{rec=!rec;if(rec){p.tune=[];t0=performance.now()}$("pnr").textContent=rec?"Stop recording":"Record"};$("pnp").onclick=()=>{if(power(p)<=.1)return;p.tune.forEach(([t,f])=>{ping(f,t/1000,.7,"triangle",.2)})};$("pnx").onclick=close_}
const useIt=p=>{if(p.type==="keypad")padSheet(p);else if(p.type==="keys")pianoSheet(p);else if(p.type==="camera"){if(H3)H3.TY.RK.watch(p)}else return false;return true};
/* extra buttons when one of these is picked */
const MACH=["fogger","fog","snow"],offBtn=p=>H3&&MACH.includes(p.type)?`<button data-x="off" class="${p.off?"on":""}">${p.off?"Turn it on":"Turn it off"}</button>${p.type==="fogger"&&!H3.TB.k&&H3.TY.SM.lv.some(v=>v>.02)?'<button data-x="air">Clear the smoke</button>':""}`:"";
const TESTS={beam:"Test it",doorsw:"Test it",clock:"Test it",rx:"Test it",windsw:"Blow on it",animal:"Test it",carsw:"Test it",motion:"Wave at it",light:"Cover it",temp:"Warm it up",cold:"Chill it",odd:"Test it",water:"Splash it",smoke:"Test it",plate:"Press it",solar:"Cover it",wheel:"Hold it still"};
/* a name of your own on any part. It floats over the part, and in the lists */
function labelSheet(p,done){modal('<h2>Label</h2><p>What is this one for?</p><p><input id="lbi" maxlength="22" autocomplete="off" placeholder="Bridge switch" aria-label="Label" style="width:100%;box-sizing:border-box;font:18px system-ui,sans-serif;padding:11px;border:2px solid var(--ink);border-radius:9px;background:#fff;color:#111"></p><p><button id="lbo" class="on">Put it on</button> <button id="lbr">No label</button> <button id="lbx">Cancel</button></p>');const e=$("lbi");e.value=p.lb||"";const set=v=>{p.lb=v.replace(/[<>&"]/g,"").trim()||undefined;close_();done()};e.onkeydown=q=>{q.stopPropagation();if(q.key==="Enter")set(e.value)};$("lbo").onclick=()=>set(e.value);$("lbr").onclick=()=>set("");$("lbx").onclick=close_}
const pick=(p,L,k,cur)=>L.map(v=>`<button data-x="${k}${v}" class="${cur===v?"on":""}">${v}</button>`).join(""),moreBtn=p=>p.type==="dial"?[5,10,30,60].map(v=>`<button data-x="z${v}" class="${+p.val===v?"on":""}">${v} seconds</button>`).join("")+'<button data-x="oth">Other...</button>':p.type==="clock"?pick(p,["Day","Evening","Night"],"n",p.nm||"Night"):p.type==="tx"||p.type==="rx"?["1","2","3"].map(v=>`<button data-x="n${v}" class="${(p.nm||"1")===v?"on":""}">Channel ${v}</button>`).join(""):p.type==="neon"?pick(p,["Pink","Blue","Green","Red","Yellow","White"],"n",p.nm||"Pink"):p.type==="note"?'<button data-x="note" class="on">Write on it</button>'+[["#ffe27a","Yellow"],["#ffb3c7","Pink"],["#a9e6b0","Green"],["#a8d4ff","Blue"]].map(([c,t])=>`<button data-x="q${c}">${t}</button>`).join(""):p.type==="panel"?'<button data-x="panel" class="on">Write or draw</button>':"";
/* a countdown timer: power waiting on one side starts it, and at zero it connects. No power, and it starts over */
function countTick(p,dt){const live=p.on?Math.abs(p.I)>1e-5:Math.abs(p.V||0)>1;if(!live){p.tt=0;p.on=false;return}if(p.on)return;const a=p.tt||0,v=p.val||1;p.tt=a+dt;if(p.tt>=v){p.on=true;ping(1320,0,.35,"triangle",.12);return}const g=v-p.tt<1.5?.25:1;if(!a||Math.floor(a/g)!==Math.floor(p.tt/g))ping(980,0,.04,"square",.05)}
const secs=v=>v>=60&&v%60===0?v/60+" min":v+" sec";
function secSheet(p,redraw){modal('<h2>How long?</h2><p>Type the seconds.</p><p><input id="sci" type="number" inputmode="decimal" min="0.1" max="3600" step="any" aria-label="Seconds" style="width:100%;box-sizing:border-box;font:18px system-ui,sans-serif;padding:11px;border:2px solid var(--ink);border-radius:9px;background:#fff;color:#111"></p><p><button id="sco" class="on">Set it</button> <button id="scx">Cancel</button></p>');const e=$("sci");e.value=p.val||1;e.onkeydown=q=>{q.stopPropagation();if(q.key==="Enter")$("sco").click()};$("sco").onclick=()=>{const v=+e.value;if(!(v>=.1&&v<=3600)){toast("Pick a number from 0.1 to 3600.",2400,1);return}p.val=Math.round(v*100)/100;p.tt=0;close_();redraw();if(H3)H3.saveH()};$("scx").onclick=close_;setTimeout(()=>{e.focus();e.select()},50)}
const timerB=p=>{const c=p.nm==="Count",L=c?[1,2,3,5,10,30]:[.25,.5,1,2,5];return`<button data-x="c1" class="${c?"on":""}">Countdown</button><button data-x="c0" class="${c?"":"on"}">Blink on and off</button>`+L.map(v=>`<button data-x="t${v}" class="${p.val===v?"on":""}">${v} sec</button>`).join("")+`<button data-x="oth" class="${L.includes(p.val)?"":"on"}">${L.includes(p.val)?"Other...":"Other: "+secs(p.val||1)}</button>`};
const extraBtns=p=>moreBtn(p)+offBtn(p)+(H3&&TESTS[p.type]?`<button data-x="test" class="${p.cov?"on":""}">${p.cov?"Stop testing":TESTS[p.type]}</button>`:"")+(H3&&(p.type==="pump"||p.type==="sprinkler")?`<button data-x="nh">${p.nh?"Show its hoses":"Hide its hoses"}</button>`:"")+extraB(p),extraB=p=>(p.type==="mcu"||p.type==="rover")?`${p.type==="rover"?`<button data-x="go" class="on">${p.on?"Stop":"Go"}</button><button data-x="hand">${p.hand?"Put the controls down":"Drive it myself"}</button><button data-x="eye">See its camera</button>`:""}<button data-x="code">Code</button>`:p.type==="battery"?'<button data-x="bat" class="on">Battery library</button>':p.type==="wind"?`<button data-x="hold">${H3&&p.cov||!H3&&p.on?"Let the blades go":"Hold the blades"}</button>`:p.type==="keypad"?`<button data-x="use" class="on">Enter the code</button><button data-x="newc">Change the code</button><button data-x="alarm">${p.nm==="Armed"||p.nm==="Off"?"Use it as a door lock":"Use it as an alarm switch"}</button>`:p.type==="keys"?'<button data-x="use" class="on">Play</button>':p.type==="camera"?'<button data-x="use" class="on">Watch it</button>':p.type==="timer"?timerB(p):p.type==="counter"?'<button data-x="zero">Back to zero</button>':p.type==="fogger"?Object.keys(SMOKES).map(v=>`<button data-x="k${v}" class="${(SMOKES[p.nm]?p.nm:"Gray")===v?"on":""}">${v}</button>`).join(""):p.type==="speaker"?Object.keys(SONGS).map(v=>`<button data-x="m${v}" class="${(SONGS[p.nm]?p.nm:"Ode to Joy")===v?"on":""}">${v}</button>`).join(""):p.type==="sign"?'<button data-x="own">My own words</button>'+["OPEN","CLOSED","HELLO","KEEP OUT","PARTY"].map(v=>`<button data-x="s${v}" class="${(p.nm||"OPEN")===v?"on":""}">${v}</button>`).join(""):"";
function doExtra(p,a,redraw){audio();if(p.type==="timer"&&(a==="c1"||a==="c0")){p.nm=a==="c1"?"Count":undefined;p.tt=0;p.on=false;redraw();return}if(a==="oth"){secSheet(p,redraw);return}if(a==="alarm"){const was=p.nm==="Armed"||p.nm==="Off";p.nm=was?undefined:"Armed";p.til=was?0:performance.now()+10000;p.on=false;toast(was?"The right code connects it for 8 seconds.":"The alarm is on in 10 seconds. The right code turns it off, and the code turns it on again.",5000)}if(["clock","tx","rx","neon"].includes(p.type)&&a[0]==="n"&&a.length>1)p.nm=a.slice(1);if(p.type==="dial"&&a[0]==="z")p.val=+a.slice(1);if(a==="panel"){panelSheet(p,redraw);return}if(a==="note"){noteSheet(p,()=>{redraw();if(H3)H3.saveH()});return}if(p.type==="note"&&a[0]==="q")p.nc=a.slice(1);if(a==="test"){p.cov=p.cov?0:1;if(p.cov&&!["solar","wheel"].includes(p.type)){const at=p.covT=performance.now();setTimeout(()=>{if(p.covT===at&&p.cov){p.cov=0;redraw()}},6000)}ping(p.cov?700:450,0,.05,"square",.05)}if(a==="nh"){p.nh=p.nh?0:1;toast(p.nh?"The hoses are hidden. They still work.":"There are the hoses.",2400)}if(a==="off"){p.off=p.off?0:1;ping(p.off?320:620,0,.08,"square",.06)}if(a==="air"){p.off=1;H3.TY.SM.clear();toast("All the windows open, and the smoke is gone. The machine is off.",2800)}if(p.type==="timer"&&a[0]==="t"){p.val=+a.slice(1);p.tt=0}if(p.type==="fogger"&&a[0]==="k")p.nm=a.slice(1);if(p.type==="speaker"&&a[0]==="m"){p.nm=a.slice(1);p.wt=0}if(a==="own"){modal('<h2>What should it say?</h2><p><input id="sgn" maxlength="8" autocomplete="off" placeholder="Up to 8 letters" aria-label="Sign words" style="width:100%;box-sizing:border-box;font:18px system-ui,sans-serif;padding:11px;border:2px solid var(--ink);border-radius:9px;background:#fff;color:#111"></p><p><button id="sgo" class="on">Put it up</button> <button id="sgx">Cancel</button></p>');const e=$("sgn");e.onkeydown=q=>{q.stopPropagation();if(q.key==="Enter")$("sgo").click()};$("sgo").onclick=()=>{const v=e.value.trim();close_();if(v)p.nm=v;redraw();if(H3)H3.saveH()};$("sgx").onclick=close_;return}if(p.type==="sign"&&a[0]==="s")p.nm=a.slice(1);if(a==="zero")p.cnt=0;if(a==="bat"){batLib(v=>{p.val=v;p.born=performance.now();if(H3)H3.show(p);redraw();toast(nameOf(p)+" is in.",2000)},BV(p));return}if(a==="hold"){if(H3)p.cov=!p.cov;else p.on=!p.on}if(a==="use")useIt(p);if(a==="newc")padSheet(p,1);if(a==="code"){chipSel=p.id;cur=-1;if(H3)$("code3").onclick();else setView("code")}if(a==="go"){p.on=!p.on;p.hand=0;p.run=newRun();if(p.on&&!(p.prog||[]).length)toast("It has no program yet. Tap Code to write one.",3000);ping(p.on?700:450,0,.06,"square",.06)}if(a==="hand"){p.hand=p.hand?0:1;p.on=false;p.run=newRun()}if(a==="eye")H3.TY.RK.watch(p);redraw()}
