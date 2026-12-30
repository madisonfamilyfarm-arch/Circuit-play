/* ===== maps: the same land with a different house on it. Every map keeps its own electronics ===== */
const TX=(t,s,hex="#ffffff",ro=.9)=>({t,s,hex,ro});
const MAPS={
 home:{n:"My house",d:"The house you know, with all the jobs."},
 real:{n:"My house, more real",d:"The same rooms with photo walls and floors, and nicer furniture.",pack:1,
  skin:{siding:TX("lap",2.4),plaster:TX("plas",2.6,"#f1ece0"),bedwall:TX("plas",2.6,"#c3d3e0"),kitwall:TX("plas",2.6,"#d7dfc6"),shopwall:TX("plas",2.6,"#d6c8ae"),ceil:{...TX("plas",3,"#ffffff",.95),em:"#7d7970"},oak:TX("hinoki",2.2,"#c79a6c",.5),concrete:TX("gravel",2.6,"#cfcac2",.85),path:TX("gravel",1.8),grass:TX("grass",3.4),brick:TX("brick",1.7),shingle:TX("roof",2.2),barnred:TX("metal",2.4,"#ffffff",.6)}},
 castle:{n:"Castle",d:"A stone great hall with a fireplace, a kitchen and a smithy, in a village.",pack:1,plan:planCastle,out:outCastle,near:0,
  rooms:[["great hall",-6,-5,2.43,1.9],["castle kitchen",2.57,-5,6,-.07],["throne corner",-6,1.9,-2.4,5],["smithy",1.3,.07,6,5]],
  at:{living:[-1,-3.6,0],kitchen:[4.2,-1.2,3.1],bedroom:[-3.4,2.2,.1],shop:[3.4,2.6,3.0]},
  skin:{siding:TX("cobble",2.2),plaster:TX("block",2,"#e6e0d4"),bedwall:TX("block",2,"#e6e0d4"),kitwall:TX("plas",2.6,"#dccba4"),shopwall:TX("cobble",2.2),ceil:{...TX("planks",2.4,"#c9a684",.9),em:"#2e2318"},oak:TX("stone",2.4,"#d8d2c6"),tile:TX("block",1.6,"#cfc7b8"),concrete:TX("stone",2.4,"#bdb6aa"),path:TX("cobble",2.6),grass:TX("grass",3.4),brick:TX("cobble",1.8),shingle:TX("tiles",1.7,"#ffffff",.8),barnred:TX("planks",2),trim:TX("dark",1.1,"#c9a27a",.8),cab:TX("dark",1.2,"#ffffff",.8),counter:TX("stone",1.6,"#ded8cc"),galv:TX("tiles",1.7,"#ffffff",.8),rug:{hex:"#7c1f24",ro:1},sofa:{hex:"#6b2a2a",ro:1},quilt:{hex:"#7c1f24",ro:1}}},
 loft:{n:"Big open workshop",d:"One huge brick room with posts and boards to build on. No walls in your way.",pack:1,plan:planLoft,
  rooms:[["front of the workshop",-6,-5,0,0],["work corner",0,-5,6,0],["couch corner",-6,0,-2.4,5],["back of the workshop",1.3,0,6,5]],
  at:{living:[-1,-3.6,0],kitchen:[3.4,-2.2,.4],bedroom:[-4,1.6,.1],shop:[3.4,1.6,2.8]},
  skin:{siding:TX("brick",1.8),plaster:TX("brick",1.8),bedwall:TX("brick",1.8,"#e9ded2"),kitwall:TX("brick",1.8),shopwall:TX("brick",1.8,"#e9ded2"),ceil:{...TX("hinoki",2.4,"#d9b48a",.9),em:"#3a2c1e"},concrete:TX("gravel",2.8,"#d3cec6",.6),oak:TX("hinoki",2.2,"#c79a6c",.5),path:TX("gravel",1.8),grass:TX("grass",3.4),shingle:TX("metal",2.4,"#8d9296",.55),trim:{hex:"#2b2e32",ro:.45},barnred:TX("planks",2)}},
 rooms:{n:"Lots of little rooms",d:"Eight small bright rooms. Getting a wire from one end to the other is the puzzle.",plan:planRooms,
  rooms:[["yellow and coral rooms",-6,-5,0,-.07],["mint and sky rooms",0,-5,6,-.07],["lilac and teal rooms",-6,.07,0,5],["peach and lime rooms",0,.07,6,5]],
  at:{living:[-1,-3.6,0],kitchen:[4.2,-3,0],bedroom:[-3,2.2,.1],shop:[3.2,2.2,3.0]},
  skin:{siding:{hex:"#f0c659",ro:.6},shingle:{hex:"#3c7f8c",ro:.9},trim:{hex:"#ffffff",ro:.4}}},
 moon:{n:"Moon base",d:"White halls, gray dust, a black sky, and you jump much higher.",pack:1,plan:planMoon,out:outMoon,g:1.63,sky:"space",bare:1,
  rooms:[["base hub",-6,-5,2.93,.53],["greenhouse",3.07,-5,6,2],["lab",-6,.67,-2.4,5],["machine bay",1.3,2,6,5]],
  at:{living:[-1,-3.6,0],kitchen:[4.4,-1,3.1],bedroom:[-4,2.6,3.1],shop:[3.4,3,3.0]},
  skin:{siding:{hex:"#e4e8ec",ro:.35,me:.2},plaster:{hex:"#e9edf0",ro:.4},bedwall:{hex:"#d5e2ec",ro:.4},kitwall:{hex:"#e1eadb",ro:.4},shopwall:{hex:"#d9dce0",ro:.4},ceil:{hex:"#ffffff",ro:.6,em:"#7d858c"},oak:{hex:"#7e868e",ro:.45,me:.3},tile:{hex:"#9aa3a9",ro:.4,me:.2},concrete:{hex:"#70777e",ro:.5,me:.3},shingle:{hex:"#c4cbd1",ro:.35,me:.5},grass:TX("dust",3.6,"#ffffff",1),path:TX("dust",2,"#9a9aa0",1),soil:TX("dust",2,"#77777c",1),far:{hex:"#77787d",ro:1},water:{hex:"#3b3d44",ro:.6},barnred:{hex:"#cfd6dc",ro:.4,me:.4},brick:{hex:"#aab2b9",ro:.4,me:.4},hay:{hex:"#8d8f96",ro:1},trim:{hex:"#e07a2c",ro:.4},rug:{hex:"#2f5f8f",ro:1},leaf:{hex:"#4c8a3a",ro:.9,two:1}}}};
let mapK="home";try{const k=localStorage.getItem("sc-map");if(MAPS[k])mapK=k}catch(e){}
const mapKey=(k=mapK)=>k==="home"?"sc-house3":"sc-house3-"+k,mapSave=k=>{try{return JSON.parse(localStorage.getItem(mapKey(k)))}catch(e){return null}};
const PLACE0=["living","kitchen","bedroom","shop"].map(k=>[k,PLACES[k].n,PLACES[k].b,PLACES[k].at]);
function mapPlaces(mp){PLACE0.forEach(([k,n,b,at],i)=>{const r=mp.rooms&&mp.rooms[i];Object.assign(PLACES[k],r?{n:"the "+r[0],b:[r[1],r[3],r[2],r[4]],at:mp.at[k]}:{n,b,at})})}

/* ---- the inside of each house. The outside walls, doors, windows and stairs never move ---- */
const wallsOf=h=>{const X=[h.N.px,h.N.nx],Z=[h.N.pz,h.N.nz];return{z:(c,a,b,ops,m)=>h.wall("z",c-.07,c+.07,a,b,ops,m,X),x:(c,a,b,ops,m)=>h.wall("x",c-.07,c+.07,a,b,ops,m,Z)}};
/* a post, or a board on legs, that you can hang parts on from both sides */
function post(h,x,z,m,w=.32){const b=[x-w/2,0,z-w/2,x+w/2,h.HT,z+w/2];h.bx(b,m);h.solid(b,"wall",{surf:true,faces:[h.N.px,h.N.nx,h.N.pz,h.N.nz]})}
function board(h,x,z,w,ax,m="ply",leg="walnut"){const b=ax==="x"?[x-w/2,.55,z-.05,x+w/2,2.05,z+.05]:[x-.05,.55,z-w/2,x+.05,2.05,z+w/2];h.bx(b,m);h.solid(b,"wall",{surf:true,faces:ax==="x"?[h.N.pz,h.N.nz]:[h.N.px,h.N.nx]});for(const s of[-1,1]){const q=s*(w/2-.08),X=ax==="x"?x+q:x,Z=ax==="x"?z:z+q;h.bx([X-.04,0,Z-.04,X+.04,.56,Z+.04],leg);h.bx(ax==="x"?[X-.05,0,Z-.28,X+.05,.06,Z+.28]:[X-.28,0,Z-.05,X+.28,.06,Z+.05],leg)}}
const table=(h,x0,z0,x1,z1,y,top,leg=top)=>{h.bx([x0,y-.05,z0,x1,y,z1],top,.012);h.solid([x0,0,z0,x1,y,z1],"stuff");for(const x of[x0+.06,x1-.14])for(const z of[z0+.06,z1-.14])h.bx([x,0,z,x+.08,y-.05,z+.08],leg)};
const crate=(h,x,z,s=.6,y=0,m="pine")=>{h.thing([x-s/2,y,z-s/2,x+s/2,y+s,z+s/2],m,.01);for(const q of[-1,1])h.bx([x+q*(s/2-.04)-.045,y,z-s/2-.012,x+q*(s/2-.04)+.045,y+s,z+s/2+.012],"walnut",.004)};

function planCastle(h){const{bx,thing,cyl,solid,room,ball}=h,W=wallsOf(h),st="shopwall",pl="plaster";
 W.z(2.5,-5,0,[[-3.3,-2.2,0,2.1,"door"]],[pl,"kitwall"]);W.x(0,2.43,6,[],["kitwall",st]);
 room(-6,-5,2.43,5,"oak",HOLE,HOLE);room(2.57,-5,6,-.07,"tile");room(2.43,.07,6,5,"concrete");
 bx([2.41,-.09,-3.3,2.59,.004,-2.2],"walnut",.003);
 for(const[x,z]of[[-3.9,-.1],[.6,-.1],[-3.9,3.4]])post(h,x,z,"brick",.4);for(const x of[-5,-3,-1,1])bx([x-.1,2.48,-5,x+.1,2.7,3.9],"walnut",.01);
 /* fireplace */
 thing([-6,0,-1.5,-5.25,1.25,-1.1],"brick",0,"hot");thing([-6,0,.6,-5.25,1.25,1],"brick",0,"hot");thing([-6,1.2,-1.6,-5.15,1.5,1.1],"brick",0,"hot");thing([-6,1.5,-1.1,-5.45,2.7,.6],"brick",0,"hot",{walk:false});bx([-6,0,-1.1,-5.95,1.2,.6],"iron");solid([-6,0,-1.1,-5.3,1.2,.6],"hot");bx([-5.25,0,-1.5,-4.85,.05,1],"brick");
 for(let i=0;i<4;i++)cyl("z",-5.72+(i%2)*.22,.14+(i>1?.16:0),-.25,.17,1.1,"walnut");for(const[x,y,z,d]of[[-5.62,.3,-.5,.3],[-5.6,.36,-.2,.36],[-5.64,.3,.1,.28],[-5.6,.52,-.24,.2]])ball(x,y,z,d,"ember");
 /* the long table */
 table(h,-3.1,-3.6,1.1,-2.6,.78,"walnut");for(const z of[-4.05,-2.2])table(h,-2.9,z-.16,.9,z+.16,.45,"walnut");bx([-2.9,.781,-3.25,.9,.787,-2.95],"rug");
 for(const x of[-2.4,-1.2,0]){cyl("y",x,.8,-3.35,.26,.02,"steel");cyl("y",x+.25,.84,-3.4,.08,.12,"brass")}cyl("y",-1,.83,-3.1,.34,.08,"walnut",.4);for(const[x,z,c]of[[-1.05,-3.12,"red"],[-.95,-3.05,"green"],[-.96,-3.17,"orange"]])ball(x,.9,z,.09,c);
 /* the throne, on a step */
 thing([-5.98,0,3.7,-4.3,.14,4.98],"brick",0,"stuff");thing([-5.6,.14,4.2,-4.8,.6,4.9],"walnut",.02);thing([-5.6,.6,4.75,-4.8,1.9,4.92],"walnut",.02);bx([-5.5,.6,4.25,-4.9,.68,4.75],"rug",.03);bx([-5.45,.75,4.72,-4.95,1.7,4.76],"rug",.01);for(const x of[-5.6,-4.92])thing([x,.6,4.2,x+.12,.85,4.75],"walnut",.015);for(const x of[-5.6,-4.8])ball(x,1.95,4.83,.13,"brass");
 bx([-4.7,.0,-1.5,-2.4,.012,1.6],"rug",.005);bx([-4.6,.011,-1.4,-2.5,.014,1.5],"rug2",.001);
 /* banners and shields */
 for(const[x,c]of[[.3,"blue"],[1.7,"red"]]){bx([x-.28,1,-4.99,x+.28,2.4,-4.975],c);cyl("x",x,2.42,-4.95,.035,.7,"brass");cyl("z",x,1.8,-4.965,.24,.012,"brass")}
 for(const z of[-4.4,-1.4])if(z){const m=2.43;cyl("x",m-.02,1.75,z,.5,.03,"iron");cyl("x",m-.035,1.75,z,.42,.03,z<-2?"blue":"red");cyl("x",m-.055,1.75,z,.12,.05,"brass")}
 for(const[x,z]of[[-1,-3.1],[-3.2,1.2]]){/* an iron wheel with candles */const m=h.B.MeshBuilder.CreateTorus("wh",{diameter:1,thickness:.05,tessellation:32},h.sc);m.position.set(x,2.08,z);m.bakeCurrentTransformIntoVertices();h.add(m,"iron");cyl("x",x,2.08,z,.03,1,"iron");cyl("z",x,2.08,z,.03,1,"iron");cyl("y",x,2.38,z,.03,.6,"iron");for(let i=0;i<8;i++){const a=i*.785,u=x+Math.sin(a)*.5,v=z+Math.cos(a)*.5;cyl("y",u,2.16,v,.045,.14,"cream");ball(u,2.26,v,.045,"glow")}}h.model("bench",[-2.2,0,1.2],-1.57,1,[.55,.95,1.2]);
 /* kitchen: oven, counter, barrels */
 thing([4.6,0,-4.98,5.98,1.1,-4],"brick",0,"hot");thing([4.75,1.1,-4.98,5.85,2.7,-4.35],"brick",0,"hot",{walk:false});bx([4.95,.35,-4.02,5.65,.85,-3.99],"iron");for(const x of[5.1,5.3,5.5])ball(x,.45,-4.02,.14,"ember");
 thing([2.6,0,-4.98,4.4,.86,-4.4],"cab",.01);bx([2.58,.86,-4.99,4.42,.92,-4.36],"counter",.01);cyl("y",3,1.02,-4.7,.3,.2,"copper",.34);cyl("y",3.6,.98,-4.7,.2,.12,"ceramic",.26);
 table(h,3.6,-2.5,5,-1.6,.8,"walnut");cyl("y",4.1,.88,-2,.3,.14,"ceramic",.36);for(const[x,z,c]of[[4.05,-2.05,"red"],[4.17,-1.98,"red"],[4.08,-1.93,"green"]])ball(x,.97,z,.1,c);ball(4.6,.86,-2.1,.2,"tan");
 for(const[x,z]of[[5.6,-.5],[5.0,-.45],[2.95,-.5]])h.model("barrel",[x,0,z],x,1,[.56,.88,.56]);crate(h,5.65,-1.15,.55);
 /* smithy: forge, anvil, bench */
 thing([5,0,.1,5.98,.85,1.4],"brick",0,"hot");thing([5.15,1.6,.1,5.98,2.7,1.25],"brick",0,"hot",{walk:false});for(let i=0;i<9;i++)ball(5.25+(i%3)*.2,.87,.4+(i/3|0)*.24,.17,i%2?"ember":"iron");
 cyl("y",4.2,.3,1.5,.5,.6,"walnut");solid([3.9,0,1.25,4.5,.95,1.75],"stuff");bx([4,.6,1.4,4.4,.72,1.6],"iron",.02);bx([3.85,.72,1.38,4.5,.92,1.62],"iron",.03);
 thing([2.75,.84,.09,4.6,.9,.65],"pine",.008);solid([2.75,0,.09,4.6,.84,.65],"stuff");for(const x of[2.8,4.5])for(const z of[.12,.55])bx([x,0,z,x+.08,.85,z+.08],"walnut");crate(h,5.6,4.55,.6);crate(h,5.62,3.9,.45)}

function outCastle(h){const{bx,solid,cyl,add,B,sc}=h,Z=-23.6,H=5.4;
 /* the castle wall across the road, with a gate and towers */
 const cren=(x0,x1,y,z0,z1)=>{for(let x=x0;x<x1-.3;x+=1.5)bx([x,y,z0,x+.8,y+.8,z1],"brick")};
 for(const[a,b]of[[-46,-3.8],[1.8,46]]){bx([a,-.1,Z-1.2,b,H,Z],"brick");cren(a,b,H,Z-.35,Z);bx([a,H-.5,Z,b,H-.25,Z+.14],"stoneT")}
 bx([-3.8,3.9,Z-1.2,1.8,H+1.2,Z],"brick");cren(-3.8,1.8,H+1.2,Z-.35,Z);bx([-3.8,-.1,Z-1.1,1.8,3.9,Z-.95],"walnut");for(let x=-3.5;x<1.8;x+=.55)bx([x,-.1,Z-.5,x+.08,3.9,Z-.42],"iron");for(let y=.4;y<3.9;y+=.55)bx([-3.8,y,Z-.5,1.8,y+.08,Z-.42],"iron");
 for(const[x,r,hh]of[[-5.6,1.9,8.4],[3.6,1.9,8.4],[-24,2.4,9.6],[20,2.4,9.6]]){cyl("y",x,hh/2,Z-.6,r*2,hh,"brick",r*2,28);cyl("y",x,hh+.15,Z-.6,r*2+.7,.5,"stoneT",r*2+.7,28);cyl("y",x,hh+1.9,Z-.6,r*2+.9,3.1,"shingle",.05,28);cyl("y",x,hh+4.1,Z-.6,.06,1.5,"iron");bx([x,hh+4.2,Z-.62,x+1.1,hh+4.75,Z-.58],x<0?"blue":"red");for(const y of[2.6,5.4])bx([x-.16,y,Z-.6+r-.06,x+.16,y+.9,Z-.6+r+.03],"black")}
 /* the keep behind it */
 bx([-15,-.1,-46,13,12,-34],"stoneT");for(const x of[-15,13])for(const z of[-46,-34]){cyl("y",x,8,z,6,16,"brick",6,28);cyl("y",x,18.2,z,7,5,"shingle",.05,28)}bx([-7,12,-44,5,17,-36],"brick");for(let x=-13;x<12;x+=4)for(const y of[5,9])bx([x,y,-34,x+.9,y+1.6,-33.95],"pane");cyl("y",-1,20,-40,11,6.5,"shingle",.05,4);
 /* market stalls and a well in the front yard. They are solid */
 for(const[x,z,c]of[[-6.4,-12.6,"red"],[-10.8,-12.6,"blue"]]){for(const a of[-1.1,1.02])for(const b of[-.7,.62])bx([x+a,-.1,z+b,x+a+.08,2.1-(b>0?.3:0),z+b+.08],"walnut");h.thing([x-1.05,-.1,z-.35,x+1.05,.8,z+.35],"pine",.01);for(let i=0;i<6;i++){const m=B.MeshBuilder.CreateBox("aw",{width:.4,height:.04,depth:1.75},sc);m.rotation.x=.2;m.position.set(x-1+i*.4,1.98,z);add(m,i%2?"cream":c);m.bakeCurrentTransformIntoVertices()}for(let i=0;i<8;i++)h.ball(x-.8+i*.22,.86,z+(i%2?.12:-.1),.15,["red","orange","green","yellow"][i%4])}
 /* village houses made from the kit */
 [[-13,-31,0],[15,-31,0],[-36,-30,.2],[36,-24,-.5],[-62,14,1.57],[40,30,-1.9]].forEach(([x,z,r])=>h.house(x,z,r));
 for(const[x,z,r]of[[-3.6,-8.2,.4],[7,-7.4,1.2]])h.kit("Prop_Crate",[x,-.1,z],r,.8,[.8,.84,.8]);h.kit("Prop_Wagon",[-14.5,-.1,-12.4],1.7,1,[3.4,1.5,1.9])}

function planLoft(h){const{bx,thing,cyl,solid,room,ball}=h;room(-6,-5,6,5,"concrete",HOLE,HOLE);
 for(const x of[-3,3])for(const z of[-2,1.6]){post(h,x,z,"ply",.36);for(const y of[0,2.55])bx([x-.24,y,z-.24,x+.24,y+.15,z+.24],"iron")}for(const z of[-2,1.6])bx([-6,2.5,z-.09,6,2.7,z+.09],"iron",.01);
 board(h,0,-1.9,2.6,"x");board(h,0,1.3,2.6,"x");board(h,4.6,-.3,2,"z");
 cyl("x",0,2.38,-3.9,.34,12,"galv");for(let x=-5;x<6;x+=2)cyl("x",x,2.38,-3.9,.38,.06,"steel");solid([-6,2.18,-4.1,6,2.7,-3.7],"duct",{walk:false});cyl("x",0,2.52,3.2,.05,12,"copper");
 /* long bench under the front window */
 thing([2.6,.84,-4.98,5.9,.9,-4.25],"pine",.008);solid([2.6,0,-4.98,5.9,.84,-4.25],"stuff");for(const x of[2.65,4.2,5.8])for(const z of[-4.95,-4.35])bx([x,0,z,x+.08,.85,z+.08],"iron");bx([2.7,.2,-4.95,5.85,.23,-4.3],"pine");thing([3,.9,-4.8,3.4,1.12,-4.45],"red",.015);thing([5.1,.9,-4.8,5.5,1.05,-4.5],"iron",.015);cyl("y",4.3,.98,-4.6,.1,.16,"steel");
 const X=-5.98;thing([-6,.9,-1.9,X+.03,2.1,.9],"peg",.002,"stuff",{walk:false});for(let i=0;i<6;i++){cyl("y",X+.06,1.72,-1.6+i*.2,.03,.12,["red","blue","yellow","green","orange","red"][i]);cyl("y",X+.06,1.58,-1.6+i*.2,.012,.16,"steel")}bx([X+.04,1.3,-.2,X+.06,1.42,.5],"steel");bx([X+.03,1.28,.5,X+.07,1.46,.66],"orange",.01);thing([-6,0,-1.9,-5.4,.85,.9],"dgrey",.02);bx([-6,.85,-1.95,-5.36,.9,.95],"pine",.01);for(let i=0;i<4;i++)for(let k=0;k<3;k++){bx([-5.4,.06+k*.26,-1.86+i*.69,-5.385,.29+k*.26,-1.22+i*.69],"red",.004);bx([-5.385,.2+k*.26,-1.65+i*.69,-5.37,.22+k*.26,-1.43+i*.69],"steel")}
 /* couch corner */
 bx([-5.6,0,1.7,-2.7,.012,4.4],"rug",.005);h.model("lounge",[-5.2,0,3],1.57,1,[1,1.1,1]);h.model("armchair",[-3.6,0,4.4],3.14,1,[.8,1,.9]);table(h,-4.4,2.5,-3.5,3.3,.4,"walnut","iron");
 /* shelves by the back door */
 const x0=5.5,x1=5.98,z0=.4,z1=1.9;solid([x0,0,z0,x1,1.95,z1],"stuff");for(const x of[x0,x1-.04])for(const z of[z0,z1-.04])bx([x,0,z,x+.04,1.95,z+.04],"iron");for(let i=0;i<4;i++){bx([x0,.12+i*.58,z0,x1,.15+i*.58,z1],"pine",.004);for(let k=0;k<3;k++)bx([x0+.05,.15+i*.58,z0+.08+k*.47,x1-.05,.42+i*.58,z0+.46+k*.47],["tan","red","blue","green"][(i+k)%4],.008)}
 crate(h,5.55,-2.6,.6);crate(h,5.6,-2.62,.42,.6);h.model("barrel",[-5.5,0,-4.4],.3,1,[.56,.88,.56])}

function planRooms(h){const{bx,thing,cyl,room,ball,M}=h,W=wallsOf(h),C={yel:"#f3d671",cor:"#ef9a86",min:"#a9dcc0",sky:"#a7cdee",lil:"#cdb6e6",tea:"#86c7c4",pea:"#f6c39b",lim:"#cbdc86"};for(const k in C)M.P("w_"+k,C[k],0,.9);const w=k=>"w_"+k,D=(a,b=a+.92)=>[a,b,0,2.1,"door"];
 W.x(0,-6,-2.1,[D(-5.2)],[w("yel"),w("lil")]);W.x(0,-2.1,0,[D(-1.6)],[w("cor"),w("tea")]);W.x(0,0,2.3,[D(.7)],[w("min"),w("pea")]);W.x(0,2.3,6,[D(4.6)],[w("sky"),w("lim")]);
 W.z(-2.1,-5,-.07,[D(-2.2)],[w("yel"),w("cor")]);W.z(0,-5,-.07,[D(-4.3)],[w("cor"),w("min")]);W.z(2.3,-5,-.07,[D(-1.8)],[w("min"),w("sky")]);
 W.z(-4.3,.07,5,[D(2.6)],[w("lil"),w("tea")]);W.z(0,.07,3.95,[D(.6)],[w("tea"),w("pea")]);W.z(4.05,.07,5,[D(2.4)],[w("pea"),w("lim")]);
 const R=(a,b,c,d,f)=>room(a,b,c,d,f,HOLE,HOLE);R(-6,-5,-2.17,-.07,"oak");R(-2.03,-5,-.07,-.07,"tile");R(.07,-5,2.23,-.07,"oak");R(2.37,-5,6,-.07,"tile");R(-6,.07,-4.37,5,"tile");R(-4.23,.07,0,5,"oak");R(0,.07,3.98,5,"tile");R(4.12,.07,6,5,"oak");
 for(const[a,b,c,d]of[[-5.2,-.09,-4.28,.09],[-1.6,-.09,-.68,.09],[.7,-.09,1.62,.09],[4.6,-.09,5.52,.09],[-2.19,-2.2,-2.01,-1.28],[-.09,-4.3,.09,-3.38],[2.21,-1.8,2.39,-.88],[-4.39,2.6,-4.21,3.52],[-.09,.6,.09,1.52],[3.96,2.4,4.14,3.32]])bx([a,-.09,b,c,.004,d],"walnut",.003);
 /* one fun thing in each room */
 thing([-5.95,0,-4.9,-5.1,.45,-4.2],"blue",.12);ball(-5.5,.5,-4.55,.5,"cream");const tub=(x,z)=>{table(h,x-.4,z-.4,x+.4,z+.4,.5,"cream","orange");ball(x-.1,.6,z,.2,"red");ball(x+.15,.57,z+.1,.14,"green")};tub(-3.6,-.9);
 const blk=(x,z)=>{[["red",0,0],["blue",.32,0],["yellow",.16,.3],["green",.16,.6]].forEach(([c,a,y])=>thing([x+a-.15,y,z-.15,x+a+.15,y+.3,z+.15],c,.02))};blk(-1.75,-.5);blk(4.9,.5);
 cyl("y",1.7,.25,-4.5,.9,.5,"orange",.7);h.solid([1.25,0,-4.95,2.15,.5,-4.05],"stuff");cyl("y",3,.45,-4.4,.5,.9,"w_sky",.5);h.solid([2.75,0,-4.65,3.25,.9,-4.15],"stuff");ball(3,1.05,-4.4,.34,"yellow");table(h,4.2,-3,5.5,-2,.72,"cream","blue");
 thing([-5.98,0,.3,-5.5,1.6,1.5],"white",.02);for(let i=0;i<4;i++)for(let k=0;k<5;k++)bx([-5.52,.12+i*.38,.36+k*.22,-5.485,.4+i*.38,.5+k*.22],["red","blue","green","yellow","orange"][(i*2+k)%5],.004);tub(-2.9,1);thing([2.3,0,.1,3.3,.5,.55],"red",.1)}

function planMoon(h){const{bx,thing,cyl,solid,room,ball,N}=h,W=wallsOf(h);
 W.x(.6,-6,-1.2,[[-3.6,-2.5,0,2.1,"door"]],["plaster","bedwall"]);W.z(3,-5,2.4,[[-3.4,-2.3,0,2.1,"door"],[.9,2,0,2.1,"door"]],["plaster","kitwall"]);
 room(-6,-5,2.93,.6,"oak");room(-6,.6,2.93,5,"concrete",HOLE,HOLE);room(2.93,-5,6,5,"tile");
 for(const z of[-3.4,-.6])for(const y of[.35,2.45])bx([-6,y-.03,z-.03,-5.96,y+.03,z+.03],"orange");
 /* lights along the ceiling and a stripe on the floor */
 for(const x of[-4.6,-1.4,1.8])bx([x-.09,2.66,-4.6,x+.09,2.7,.2],"glow");bx([-1.1,.001,-5,-.95,.006,.5],"orange");for(const z of[-3.5,-1.5,.5,2.5])bx([4.4,2.66,z-.6,4.6,2.7,z+.6],"glow");bx([-5.4,2.66,2,-2.6,2.7,2.15],"glow");
 /* the control table in the hub */
 cyl("y",-3,.42,-2.6,.5,.84,"dgrey",.7);cyl("y",-3,.88,-2.6,1.7,.08,"white",1.7,36);cyl("y",-3,.925,-2.6,1.3,.012,"holo",1.3,36);solid([-3.7,0,-3.3,-2.3,.93,-1.9],"stuff");ball(-3,1.3,-2.6,.5,"moonB");
 for(const[x,z]of[[-4.3,-2.6],[-3,-4]]){cyl("y",x,.22,z,.08,.44,"steel");cyl("y",x,.46,z,.44,.07,"orange");solid([x-.22,0,z-.22,x+.22,.5,z+.22],"stuff")}
 thing([.6,0,-.1,2.9,.9,.45],"white",.03);for(let i=0;i<5;i++){bx([.75+i*.43,.91,0,1.05+i*.43,.93,.3],i%2?"holo":"dgrey",.01)}bx([-5.99,1.1,-1.9,-5.96,2.1,-.3],"holo",.004);solid([-6,1.05,-1.95,-5.94,2.15,-.25],"glass",{walk:false});
 /* the lab */
 thing([-5.98,0,3.7,-4.2,.88,4.4],"white",.03);cyl("y",-5.5,1.05,4.05,.16,.32,"glass");cyl("y",-5.5,.98,4.05,.13,.18,"blue");cyl("y",-5.1,1,4.05,.14,.22,"green");cyl("y",-4.7,1.02,4,.2,.26,"steel");for(const x of[-5.2,-4.3]){}thing([-5.98,.25,.75,-4,.55,1.55],"white",.05);bx([-5.9,.55,.8,-4.1,.65,1.5],"rug",.05);
 /* the greenhouse */
 for(const x of[3.3,5.2]){thing([x,0,-4.8,x+.6,.5,-1.2],"white",.03);bx([x+.05,.5,-4.75,x+.55,.53,-1.25],"soil");bx([x+.27,2.05,-4.8,x+.33,2.1,-1.2],"glow");const R=rngOf(x*10|0);for(let i=0;i<44;i++){const m=h.B.MeshBuilder.CreateDisc("lf",{radius:.5,tessellation:8},h.sc);m.scaling.set(.1,.2+R()*.25,1);m.rotation.set(.3+R()*.7,R()*6.28,0);m.position.set(x+.12+R()*.36,.62+R()*.16,-4.6+(i%11)*.32+R()*.06);m.bakeCurrentTransformIntoVertices();h.add(m,"leaf")}for(let i=0;i<9;i++)ball(x+.15+R()*.3,.68+R()*.12,-4.5+R()*3,.075,"red")}
 /* the machine bay */
 cyl("y",5.5,.8,.7,.7,1.6,"white",.7,28);cyl("y",5.5,.8,.7,.72,.14,"orange",.72,28);solid([5.12,0,.32,5.9,1.6,1.08],"stuff");crate(h,3.45,2.8,.5,0,"white")}

function outMoon(h){const{bx,cyl,add,solid,B,sc}=h;
 /* craters you cannot fall in, domes, the lander and solar panels */
 const R=rngOf(8);for(let i=0;i<26;i++){const x=-60+R()*110,z=-70+R()*46,r=1.4+R()*4,m=B.MeshBuilder.CreateTorus("cr",{diameter:r*2,thickness:r*.34,tessellation:28},sc);m.scaling.y=.45;m.position.set(x,-.12,z);m.bakeCurrentTransformIntoVertices();add(m,"grass")}
 for(const[x,z,r]of[[-14,-31,6],[6,-33,8],[22,-29,5]]){const m=B.MeshBuilder.CreateSphere("dm",{diameter:r*2,segments:20,slice:.5},sc);m.position.set(x,-.1,z);m.bakeCurrentTransformIntoVertices();add(m,"siding");for(let k=0;k<5;k++){const a=-1.1+k*.55;bx([x+Math.sin(a)*r*.93-.35,1.2,z+Math.cos(a)*r*.93-.2,x+Math.sin(a)*r*.93+.35,2,z+Math.cos(a)*r*.93+.2],"pane",.05)}bx([x-.8,-.1,z+r-.6,x+.8,2.2,z+r+.5],"trim",.1)}
 {const x=-30,z=-29;for(const[a,b]of[[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]]){const m=B.MeshBuilder.CreateCylinder("lg",{diameter:.22,height:4},sc);m.rotation.set(-b*.17,0,a*.17);m.position.set(x+a*.75,1.7,z+b*.75);m.bakeCurrentTransformIntoVertices();add(m,"steel");cyl("y",x+a*1.02,-.05,z+b*1.02,1.1,.12,"steel")}cyl("y",x,3.2,z,4.4,1.8,"brass",4.4,8);cyl("y",x,5.3,z,3.4,2.4,"white",2.4,8);cyl("y",x,2,z,1.8,.9,"iron",.7)}
 for(let i=0;i<5;i++){const m=B.MeshBuilder.CreateBox("sp",{width:3,height:.08,depth:1.9},sc);m.rotation.x=.6;m.position.set(11+i*3.4,1.5,-26);add(m,"solar");m.bakeCurrentTransformIntoVertices();cyl("y",11+i*3.4,.6,-26,.14,1.5,"steel")}}
/* somebody walking through a house with other walls: go around whatever is in the way */
function freeWalk(x,z,r=.23){return Math.abs(x)<5.8&&Math.abs(z)<4.8&&!SOL.some(s=>s.walk&&x>s.b[0]-r&&x<s.b[3]+r&&z>s.b[2]-r&&z<s.b[5]+r&&s.b[4]>.15&&s.b[1]<1.7)}
function nearFree(p){for(let r=0;r<4;r+=.2)for(let a=0;a<12;a++){const x=p[0]+Math.sin(a*.524)*r,z=p[1]+Math.cos(a*.524)*r;if(freeWalk(x,z))return[x,z]}return p}
function indoorPath(L){const G=.2,clear=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.1)||1;for(let i=0;i<=n;i++)if(!freeWalk(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,.2))return false;return true},P=L.map(p=>nearFree(p)),out=[P[0]];
 for(let i=1;i<P.length;i++){const a=out[out.length-1],b=P[i];if(clear(a,b)){out.push(b);continue}
  const k=(x,z)=>x+","+z,S=[Math.round(a[0]/G),Math.round(a[1]/G)],E=[Math.round(b[0]/G),Math.round(b[1]/G)],from=new Map([[k(...S),null]]),Q=[S];let hit=null;for(let h=0;h<Q.length;h++){const c=Q[h];if(Math.abs(c[0]-E[0])<=1&&Math.abs(c[1]-E[1])<=1){hit=c;break}for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[c[0]+x,c[1]+z],q=k(...n);if(from.has(q)||!freeWalk(n[0]*G,n[1]*G,.21))continue;from.set(q,c);Q.push(n)}}
  if(hit){const W=[];for(let c=hit;c;c=from.get(k(...c)))W.unshift([c[0]*G,c[1]*G]);W.push(b);let at=a;for(let j=0;j<W.length;){let m=W.length-1;while(m>j&&!clear(at,W[m]))m--;out.push(W[m]);at=W[m];j=m+1}}else out.push(b)}
 return out}

/* ---- models from the map pack. Each kind loads once, then every copy joins one piece per material ---- */
/* these come in their own small pack, with the animals */
const STUFF=new Set(["sofa","bed","commode","teatable","lantern"]);
function makeModels(X){const{B,sc,solid,sg,HT}=X,L=[];
 const api={model(n,p,r=0,s=1,size){if(size)solid([p[0]-size[0]/2,p[1],p[2]-size[2]/2,p[0]+size[0]/2,p[1]+size[1],p[2]+size[2]/2],"stuff");L.push([n,null,p,r,s])},kit(n,p,r=0,s=1,size){if(size)solid([p[0]-size[0]/2,p[1],p[2]-size[2]/2,p[0]+size[0]/2,p[1]+size[1],p[2]+size[2]/2],"stuff");L.push(["kit",n,p,r,s])},
  /* a village house: stone below, plaster and beams above, tiles on top */
  house(x,z,r){const c=Math.cos(r),s=Math.sin(r),K=(n,u,y,v,a)=>api.kit(n,[x+u*c+v*s,y-.1,z-u*s+v*c],a+r),P=Math.PI;for(let f=0;f<2;f++){const y=f*3,W=f?"Wall_Plaster_WoodGrid":"Wall_UnevenBrick_Straight",O=f?"Wall_Plaster_Window_Wide_Flat2":"Wall_UnevenBrick_Window_Wide_Flat";for(let i=0;i<4;i++){const u=-3+i*2;for(const q of[1,-1]){const door=!f&&q>0&&i===1,win=i===0||i===3;K(door?"Wall_UnevenBrick_Door_Flat":win?O:W,u,y,q*4,q>0?0:P);if(door){K("DoorFrame_Flat_Brick",u,y,4,0);K("Door_1_Flat",u-.5,y,3.95,0)}else if(win)K("Window_Wide_Flat1",u,y,q*4,q>0?0:P)}for(const q of[1,-1])K(i===1?O:W,q*4,y,u,q*P/2)}for(const a of[-4,4])for(const b of[-4,4])K("Corner_Exterior_Wood",a,y,b,0)}K("Roof_RoundTiles_8x12",0,6,0,0);K("Roof_Front_Brick8",0,6,4,0);K("Roof_Front_Brick8",0,6,-4,P);K("Prop_Chimney",2,8.4,-2,0)},
  async fill(done){if(!L.length)return[];const pk=new Set(L.map(q=>STUFF.has(q[0])?"stuff":"maps")),pack={g:{}};for(const n of pk)Object.assign(pack.g,(await getFile(n)).g);if(!(B.SceneLoader&&B.SceneLoader.IsPluginForExtensionAvailable&&B.SceneLoader.IsPluginForExtensionAvailable(".glb"))){const s=document.createElement("script");s.textContent=$("glld").textContent.replace(/<\\\/script/g,"</script");document.head.append(s)}
   const out=[];for(const f of new Set(L.map(q=>q[0]))){if(sc.isDisposed||!H3)return out;const r=await B.SceneLoader.ImportMeshAsync("","",await unGlb(pack.g[f],f),sc,undefined,".glb");if(sc.isDisposed)return out;r.animationGroups.forEach(a=>a.dispose());const groups=new Map();r.meshes.forEach(m=>m.setEnabled(false));
    for(const[,n,p,a,s]of L.filter(q=>q[0]===f)){const T=B.Matrix.Compose(Array.isArray(s)?new B.Vector3(...s):new B.Vector3(s,s,s),B.Quaternion.RotationAxis(B.Axis.Y,a),new B.Vector3(...p));for(const m of r.meshes){if(!m.getTotalVertices())continue;if(n&&m.name!==n&&!(m.parent&&m.parent.name===n))continue;const v=B.VertexData.ExtractFromMesh(m,true,true);v.transform(m.computeWorldMatrix(true).multiply(T));const z=Math.abs(p[0])<7&&Math.abs(p[2])<6?"H":Math.floor((p[0]+46)/20)+","+Math.floor((p[2]+24)/20),k=z+"|"+m.material.uniqueId;v.tangents=null;v.colors=null;v.uvs2=null;const g=groups.get(k);if(g)g.v.merge(v);else groups.set(k,{v,z,m:m.material})}}
    groups.forEach(g=>{const m=new B.Mesh("glb",sc);g.v.applyToMesh(m);m.material=g.m;g.m.maxSimultaneousLights=6;if(g.m.metallic>.6)g.m.metallic=.6;m.receiveShadows=true;m.isPickable=false;m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;m._z=g.z;if(g.z==="H")sg.addShadowCaster(m);out.push(m)});r.meshes.forEach(m=>m.dispose(false,false));done(out.splice(0),f)}return out}};return api}

/* ---- moving electronics from one map to another ---- */
/* tries the same spot first. When that wall is gone, it looks for the closest empty place that suits the part. Each new try starts from somewhere else */
function carryOver(H,src,seed){const{place,fits,cast,solids,route,putWire,floats}=H,R=rngOf(seed*7919+3),P=src.parts.filter(p=>T[p.type]&&p.pos&&p.nrm),up=new Map(P.map(p=>[p.id,p.id])),find=i=>{while(up.get(i)!==i)i=up.get(i);return i},id=k=>+k.split(":")[0];
 src.wires.forEach(w=>{if(up.has(id(w.a))&&up.has(id(w.b)))up.set(find(id(w.a)),find(id(w.b)))});const inn=p=>Math.abs(p[0])<6.1&&Math.abs(p[2])<5.1,G=new Map();P.forEach(p=>{const k=find(p.id);if(!G.has(k))G.set(k,[]);G.get(k).push(p)});
 const surf=()=>SOL.filter(s=>s.surf),okAt=(p,pos,nrm)=>{const h=cast(V3.add(pos,nrm,.15),nrm.map(v=>-v),surf());if(!h||Math.abs(h.t-.15)>.07)return false;return!fits(Object.assign({},p,{pos,nrm}))};
 const spot=(p,t,n)=>{const fl=Math.abs(n[1])>.5;let best=null,bs=99;const S=solids();for(let r=0;r<9;r+=r<1?.2:.35){if(best&&r>bs)break;const N=r?Math.max(8,Math.ceil(r*9)):1;for(let i=0;i<N;i++){const a=i/N*6.283+seed,x=t[0]+Math.sin(a)*r,z=t[2]+Math.cos(a)*r;if(Math.abs(x)>5.85||Math.abs(z)>4.85)continue;
   for(const y of fl?[1.5]:[Math.max(.4,Math.min(2.3,t[1])),1.5,1.05,1.95]){const o=[x,y,z];if(S.some(s=>s.tag!=="glass"&&s.tag!=="door"&&o.every((v,k)=>v>s.b[k]&&v<s.b[k+3])))continue;for(const d of fl?[[0,n[1]>0?-1:1,0]]:[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]){const h=cast(o,d,S);if(!h||!h.s.surf||h.t>1.6||!inn(h.p)||(fl?h.n[1]*n[1]<.9:Math.abs(h.n[1])>.3))continue;const sc=V3.dist(h.p,t)+(V3.dot3(h.n,n)>.8?0:.5);if(sc>=bs)continue;const pos=h.p.map(v=>+v.toFixed(3));if(H.near(pos)<.3||fits(Object.assign({},p,{pos,nrm:h.n})))continue;/* the wall has to reach past both ends of the part */if(!fl&&[-.27,.27].some(k=>{const e=[h.n[2]*k,0,-h.n[0]*k],g=cast(V3.add(V3.add(h.p,h.n,.12),e,1),h.n.map(v=>-v),S);return!g||Math.abs(g.t-.12)>.03}))continue;best={pos,nrm:h.n.slice()};bs=sc}}}}return best};
 const moved=new Set(),lost=[];const put=(p,pos,nrm)=>{const x=Object.assign({},p);delete x.pos;delete x.nrm;delete x.type;place(p.type,pos,nrm,x)};
 const later=[];G.forEach(L=>{const all=!seed&&L.every(p=>okAt(p,p.pos,p.nrm));if(all||!L.every(p=>inn(p.pos))){L.forEach(p=>okAt(p,p.pos,p.nrm)?put(p,p.pos,p.nrm):later.push([p,p.pos,p.nrm]))}
  else if(!seed)L.forEach(p=>okAt(p,p.pos,p.nrm)?put(p,p.pos,p.nrm):later.push([p,p.pos,p.nrm]));
  else{/* turn the whole circuit and set it down somewhere else, kept together */const c=[0,1,2].map(k=>L.reduce((a,p)=>a+p.pos[k],0)/L.length),q=(seed+(R()*4|0))%4,t=[-4.6+R()*9.2,0,-3.9+R()*7.4],rot=v=>[[v[0],v[2]],[v[2],-v[0]],[-v[0],-v[2]],[-v[2],v[0]]][q];L.forEach(p=>{const o=rot([p.pos[0]-c[0],0,p.pos[2]-c[2]]),n=rot(p.nrm);later.push([p,[t[0]+o[0],p.pos[1],t[2]+o[1]],[n[0],p.nrm[1],n[1]]])})}});
 later.forEach(([p,t,n])=>{const s=spot(p,t,n)||spot(p,[0,1.5,-2],n);if(!s){lost.push(p);return}put(p,s.pos,s.nrm);if(V3.dist(s.pos,p.pos)>.02||V3.dist(s.nrm,p.nrm)>.1)moved.add(p.id)});
 const gone=new Set(lost.map(p=>p.id));src.wires.forEach(w=>{const a=id(w.a),b=id(w.b);if(!up.has(a)||!up.has(b)||gone.has(a)||gone.has(b))return;let W=w.P;const cross=()=>W.some((q,i)=>i&&!(q.h||W[i-1].h)&&segHit(W[i-1].p,q.p));if(moved.has(a)||moved.has(b)||floats(W)||src.home&&inn(W[0].p)&&cross())W=route(w.a,w.b);const k=putWire(w.a,w.b,W,w.auto);k.col=w.col;k.hid=w.hid;k.g0=0});
 return{moved:moved.size,lost:lost.length,n:P.length}}
