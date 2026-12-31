/* ===== upstairs: the second floor and the top floor. In the game they sit off to the side, like the basement does ===== */
const U1=106,U2=136,floorOf=x=>x<69?0:x<90?-1:x<121?1:2;
/* where each floor really is, compared to where the game keeps it */
const FOFF={"-1":[-81.2,-2.8,-1],1:[-U1,2.8,0],2:[-U2,5.6,0]},offOf=f=>FOFF[f]||[0,0,0];
/* one stairwell, straight up through the house: it starts at SX0 on every floor and comes out at SX1 on the next one. You change floors halfway, where nobody can tell */
const SX0=-2.3,SX1=1.2,SZ0=3.99,SZ1=5,SXM=(SX0+SX1)/2,SRISE=2.8,HOLE=[-1.4,SZ0,SX1,SZ1],holeAt=f=>{const o=offOf(f);return[HOLE[0]-o[0],HOLE[1]-o[2],HOLE[2]-o[0],HOLE[3]-o[2]]};
/* how high above (or below) the floor you are standing: only on the stairs is it not 0 */
function stairH(x,z){const f=floorOf(x),o=offOf(f),a=x+o[0],b=z+o[2];if(b<SZ0||b>SZ1||a<SX0||a>SX1)return 0;const h=(a-SX0)/(SX1-SX0)*SRISE;return a<SXM?(f<2?h:0):(f>-1?h-SRISE:0)}
/* past the middle: which floor you belong to now */
function stairSwap(x,z,was){const f=floorOf(x),o=offOf(f),a=x+o[0],b=z+o[2],a0=was+o[0];if(b<SZ0||b>SZ1||a<SX0||a>SX1)return 0;if(a0<SXM&&a>=SXM&&f<2)return 1;if(a0>=SXM&&a<SXM&&f>-1)return-1;return 0}
/* cut a hole out of a rectangle */
const cutRect=([a,b,c,d],H)=>{if(!H)return[[a,b,c,d]];const[x0,z0,x1,z1]=[Math.max(a,H[0]),Math.max(b,H[1]),Math.min(c,H[2]),Math.min(d,H[3])];if(x1<=x0||z1<=z0)return[[a,b,c,d]];return[[a,b,c,z0],[a,z1,c,d],[a,z0,x0,z1],[x1,z0,c,z1]].filter(r=>r[2]-r[0]>.005&&r[3]-r[1]>.005)};
/* the crown the burglar finds out about: where it stands, and his way there from the living room */
const CROWN={at:[U2-2.6,0],way:[[-1.75,-.9],[-2.12,-.3],[-2.12,.6],[-3,1.5],[-2.95,4.48],[SXM-.02,4.48],[U1+SXM+.02,4.48],[U1+1.8,4.48],[U1+1.7,3.35],[U1-2.95,3.35],[U1-2.95,4.48],[U1+SXM-.02,4.48],[U2+SXM+.02,4.48],[U2+1.8,4.48],[U2+1.6,3.3],[U2+.1,3.2],[U2+.08,1.9],[U2-2.05,.12]]};
/* the stairs of one floor: the flight that goes up from it, and the one that goes down */
function stairSet(h,f){const o=offOf(f),{B}=h,m=b=>[b[0]-o[0],b[1],b[2]-o[2],b[3]-o[0],b[4],b[5]-o[2]],bx=(b,t,r)=>h.bx(m(b),t,r),solid=(b,t,q)=>h.solid(m(b),t,q),up=f<2,dn=f>-1,wm=f<0?"plaster":"bedwall";
 const slant=(x0,x1,y,z,hh,d,mat)=>{const L=Math.hypot(x1-x0,(x1-x0)*.8),q=B.MeshBuilder.CreateBox("sl",{width:L,height:hh,depth:d},h.sc);q.rotation.z=Math.atan(.8);q.position.set((x0+x1)/2-o[0],y+((x0+x1)/2-SX0)*.8,z-o[2]);q.bakeCurrentTransformIntoVertices();h.add(q,mat)};
 const flight=y0=>{for(let i=0;i<14;i++){const x=SX0+i*.25,y=y0+i*.2;bx([x,y,SZ0+.02,x+.02,y+.17,SZ1],"cream");bx([x-.03,y+.165,SZ0,x+.27,y+.2,SZ1],"walnut",.007)}slant(SX0+.5,SX1,y0-.17,(SZ0+SZ1)/2,.05,SZ1-SZ0,"plaster");slant(SX0+.02,SX1,y0+.02,SZ1-.012,.26,.024,"trim")};
 /* a handrail with posts: level around the hole, slanted beside the steps */
 const level=(x0,x1,z)=>{bx([x0,.94,z-.03,x1,1.0,z+.03],"walnut",.015);bx([x0,.06,z-.02,x1,.1,z+.02],"trim",.004);for(let x=x0+.03;x<x1;x+=.125)bx([x-.012,.1,z-.012,x+.012,.95,z+.012],"trim",.004)},
 slope=(x0,x1,z,y0=0)=>{slant(x0,x1,y0+.98,z,.06,.06,"walnut");for(let x=x0+.1;x<x1;x+=.25){const y=y0+(x-SX0)*.8;bx([x-.012,y,z-.012,x+.012,y+.97,z+.012],"trim",.004)}},post=(x,z,y=0)=>{bx([x-.045,y,z-.045,x+.045,y+1.08,z+.045],"walnut",.01);bx([x-.06,y+1.08,z-.06,x+.06,y+1.12,z+.06],"walnut",.01)};
 if(up)flight(0);if(dn){flight(-SRISE);
  /* the edge of the hole in the floor */bx([HOLE[0],-.1,SZ0-.03,SX1,.006,SZ0],"trim");bx([HOLE[0]-.03,-.1,SZ0-.03,HOLE[0],.006,SZ1],"trim");bx([HOLE[0],-.1,SZ1-.02,SX1,.1,SZ1],"trim")}
 /* the main floor: the stairs have their own stairwell. Up starts in the bedroom, down starts behind a doorway in the workshop */
 if(f===0){const E=2.39,I=2.32,D0=1.3,D1=2.24;bx([SX0,0,3.92,0,2.7,SZ0],"bedwall");bx([SX0,0,3.906,0,.1,3.92],"trim",.004);solid([SX0,0,3.92,.07,2.7,SZ0],"wall",{surf:true,faces:[[0,0,-1]]});
  bx([0,0,3.92,D0,2.7,SZ0],"shopwall");bx([D1,0,3.92,E,2.7,SZ0],"shopwall");bx([D0,2.1,3.92,D1,2.7,SZ0],"shopwall");bx([I,0,SZ0,E,2.7,SZ1],"shopwall");
  solid([.07,0,3.92,D0,2.7,SZ0],"wall",{surf:true,faces:[[0,0,-1]]});solid([D1,0,3.92,E,2.7,SZ0],"wall",{surf:true,faces:[[0,0,-1]]});solid([D0,2.1,3.92,D1,2.7,SZ0],"wall",{surf:true,faces:[[0,0,-1]]});solid([I,0,SZ0,E,2.7,SZ1],"wall",{surf:true,faces:[[1,0,0],[-1,0,0]]});
  for(const z of[3.9,SZ0]){bx([D0-.08,0,z,D0,2.18,z+.02],"trim",.004);bx([D1,0,z,D1+.08,2.18,z+.02],"trim",.004);bx([D0-.08,2.1,z,D1+.08,2.18,z+.02],"trim",.004)}bx([D0,0,3.92,D0+.015,2.1,SZ0],"trim");bx([D1-.015,0,3.92,D1,2.1,SZ0],"trim");bx([D0,2.085,3.92,D1,2.1,SZ0],"trim");
  /* the doorway at the foot of the stairs up */bx([SX0-.09,2.1,3.92,SX0,2.7,SZ1],"bedwall");bx([SX0-.11,2.06,3.9,SX0+.01,2.12,SZ1],"trim",.004);bx([SX0-.11,0,3.9,SX0+.01,2.1,3.995],"trim",.004)}
 if(f>0){/* the rails stop a bit before the stairs do, so you can step off to the side */level(HOLE[0],SX1-.42,3.955);post(SX1-.42,3.955);post(HOLE[0],3.955);solid([up?SX0+.85:HOLE[0],0,3.92,SX1-.4,1,SZ0],"stuff",{ray:false});if(up){slope(SX0+.85,.9,SZ0+.05);post(SX0+.82,SZ0+.05,.62)}else{for(let z=4.05;z<4.95;z+=.12)bx([HOLE[0]-.012,.1,z-.012,HOLE[0]+.012,.95,z+.012],"trim",.004);bx([HOLE[0]-.03,.94,SZ0,HOLE[0]+.03,1,SZ1],"walnut",.012);solid([HOLE[0]-.06,0,SZ0,HOLE[0]+.03,1,SZ1],"stuff",{ray:false})}}
 if(f<0){slope(SX0+.75,-.9,SZ0+.03);post(SX0+.72,SZ0+.03,.5);bx([-.95,0,3.92,SX1,2.7,SZ0],wm);bx([SX1,0,3.92,SX1+.07,2.7,SZ1],wm);solid([SX0+.75,0,3.92,-.95,1,SZ0],"stuff",{ray:false});solid([-.95,0,3.92,SX1,2.7,SZ0],"wall",{surf:true,faces:[[0,0,-1]]});solid([SX1,0,3.92,SX1+.07,2.7,SZ1],"wall",{surf:true,faces:[[1,0,0]]})}
 /* on the fast settings the other floors are not drawn, so the stairs fade into the dark */
 const s0=h.solo.length;/* a plain stairwell, for when the next floor is not filled in: walls and a top, or walls and a floor */const dark=(x0,y0,y1,dir)=>{const q=B.MeshBuilder.CreateBox("dk",{width:SX1-x0,height:y1-y0,depth:SZ1-SZ0,sideOrientation:B.Mesh.BACKSIDE},h.sc);q.position.set((SX1+x0)/2-o[0],(y0+y1)/2,(SZ0+SZ1)/2-o[2]);q.bakeCurrentTransformIntoVertices();q.material=h.M.plaster;q.dark=dir;h.solo.push(q)};if(up)dark(HOLE[0],2.697,5.4,1);if(dn)dark(SX0,-2.8,-.06,-1)}
function shellUp(h,cx){const{B,sc,M,wall,room,bx,add,N}=h;
 if(!M.view){const t=new B.DynamicTexture("view",{width:1024,height:512},sc,true),g=t.getContext(),R=rngOf(77),q=g.createLinearGradient(0,0,0,300);q.addColorStop(0,"#5d9ad6");q.addColorStop(1,"#d3e6f2");g.fillStyle=q;g.fillRect(0,0,1024,512);g.fillStyle="#ffffffaa";for(let i=0;i<9;i++){const x=R()*1024,y=30+R()*110;for(let k=0;k<6;k++){g.beginPath();g.ellipse(x+k*17-40,y+R()*10,24,10+R()*6,0,0,7);g.fill()}}
  for(const[y,c,a]of[[262,"#8aa9a6",22],[280,"#6f9468",15]]){g.fillStyle=c;g.beginPath();g.moveTo(0,512);for(let x=0;x<=1024;x+=16)g.lineTo(x,y+Math.sin(x*.011+a)*a+Math.sin(x*.031)*a*.4);g.lineTo(1024,512);g.fill()}
  const f=g.createLinearGradient(0,300,0,512);f.addColorStop(0,"#86a860");f.addColorStop(1,"#5f8a3f");g.fillStyle=f;g.fillRect(0,304,1024,208);g.strokeStyle="#c9b98a";g.lineWidth=11;g.beginPath();g.moveTo(0,420);g.bezierCurveTo(300,390,620,470,1024,410);g.stroke();
  for(const x of[250,760]){g.fillStyle="#9b3b30";g.fillRect(x,306,72,44);g.fillStyle="#565b63";g.beginPath();g.moveTo(x-8,308);g.lineTo(x+36,278);g.lineTo(x+80,308);g.fill();g.fillStyle="#efe9dc";g.fillRect(x+26,324,20,26)}
  for(let i=0;i<90;i++){const y=300+R()*180,s=(y-284)*.16+4,x=R()*1024;g.fillStyle=["#3f6b35","#4d7c3c","#5b8b45","#38602f"][i%4];g.beginPath();g.arc(x,y-s,s,0,7);g.arc(x+s*.7,y-s*.7,s*.75,0,7);g.arc(x-s*.7,y-s*.6,s*.7,0,7);g.fill();g.fillStyle="#4a3828";g.fillRect(x-s*.09,y-s*.3,s*.18,s*.6)}t.update();
  const m=new B.StandardMaterial("view",sc);m.disableLighting=true;m.specularColor=B.Color3.Black();m.diffuseTexture=t;m.diffuseColor=B.Color3.Black();m.emissiveColor=new B.Color3(1,1,1);m.backFaceCulling=false;m.keepUV=1;M.view=m;h.view(m)}
 let vn=0;const view=(ax,c,u,w)=>{const m=B.MeshBuilder.CreatePlane("vw",{width:w+3,height:3.4},sc),uv=m.getVerticesData("uv"),o=(vn++*.27)%.6;for(let i=0;i<uv.length;i+=2)uv[i]=o+uv[i]*.38;m.setVerticesData("uv",uv);if(ax==="x"){m.position.set(cx+u,1.35,c+Math.sign(c)*.75);if(c<0)m.rotation.y=Math.PI}else{m.position.set(cx+c+Math.sign(c)*.75,1.35,u);m.rotation.y=c>0?Math.PI/2:-Math.PI/2}m.bakeCurrentTransformIntoVertices();m.dispose()/* the painted view is not needed: you see the real farm */};
 const wx=(c0,c1,a,b,ops,m,o)=>{if(o)ops.forEach(q=>view("x",c0<0?c0:c1,(q[0]+q[1])/2,q[1]-q[0]));wall("x",c0,c1,cx+a,cx+b,ops.map(q=>[q[0]+cx,q[1]+cx,...q.slice(2)]),m,[N.pz,N.nz],o)},wz=(c0,c1,a,b,ops,m,o)=>{if(o)ops.forEach(q=>view("z",c0<0?c0:c1,(q[0]+q[1])/2,q[1]-q[0]));wall("z",cx+c0,cx+c1,a,b,ops,m,[N.px,N.nx],o)};
 return{wx,wz,rm:(x0,z0,x1,z1,f,a,b)=>room(cx+x0,z0,cx+x1,z1,f,a,b),sill:(x0,z0,x1,z1)=>bx([cx+x0,-.09,z0,cx+x1,.004,z1],"walnut",.003)}}
const WN=(a,b,y=.95)=>[a,b,y,2.1,"win"],DR=(a)=>[a,a+.95,0,2.1,"door"];
/* the windows upstairs, which also show on the outside of the house: [side, from, to, sill] */
const UPWIN=[[["s",-4.6,-2.6,.95],["s",.3,1.3,1.3],["s",3.2,5,.95],["n",-5.6,-4.2,.95],["n",3.4,5.2,.95],["w",-3.6,-2.2,.95],["w",-.5,.5,.95],["w",2,3.4,.95],["e",-3.6,-2.2,.95],["e",-.5,.5,.95],["e",2.2,3.6,.95]],[["s",-4.2,-2,.95],["s",3.4,4.8,.95],["n",-5.4,-3.4,.95],["n",2.6,4.6,.95],["w",-1.2,1.2,.95],["w",3.1,4.4,.95],["e",-3.6,-2.4,.95],["e",1.0,2.1,.95],["e",3.1,4.4,.95]]];
function outsideUp(h,HT,RY){const{bx}=h;bx([-6.2,HT,-5.2,6.2,RY,-5.06],"siding");bx([-6.2,HT,5.06,6.2,RY,5.2],"siding");bx([-6.2,HT,-5.06,-6.06,RY,5.06],"siding");bx([6.06,HT,-5.06,6.2,RY,5.06],"siding");
 for(let f=0;f<2;f++){const y=HT+.1+f*2.8;for(const s of[-1,1]){bx([-6.24,y-.1,s*5.2-.03,6.24,y+.1,s*5.2+.03],"trim",.008);bx([s*6.2-.03,y-.1,-5.24,s*6.2+.03,y+.1,5.24],"trim",.008)}
  UPWIN[f].forEach(([d,a,b,sl])=>{const y0=y+sl,y1=y+2.1,s=d==="s"||d==="w"?-1:1,X=d==="s"||d==="n",c=s*(X?5.2:6.2),K=(u0,u1,v0,v1,o0,o1)=>{const q0=Math.min(c+s*o0,c+s*o1),q1=Math.max(c+s*o0,c+s*o1);return X?[u0,v0,q0,u1,v1,q1]:[q0,v0,u0,q1,v1,u1]};bx(K(a,b,y0,y1,-.02,.012),"pane");for(const u of[a-.06,b-.02,(a+b)/2-.02])bx(K(u,u+(u===a-.06||u===b-.02?.08:.04),y0-.06,y1+.06,0,.035),"trim",.005);for(const v of[y0-.07,y1-.01,(y0+y1)/2-.02])bx(K(a-.06,b+.06,v,v+(v===(y0+y1)/2-.02?.04:.08),0,.04),"trim",.005)})}
 for(const x of[-6.2,6.2])for(const z of[-5.2,5.2])bx([x-.07,-.1,z-.07,x+.07,RY,z+.07],"trim",.008)}
/* furniture gets put down in the middle-of-the-house numbers and moved over by cx */
const shiftH=(h,cx)=>{const m=b=>[b[0]+cx,b[1],b[2],b[3]+cx,b[4],b[5]];return{bx:(b,t,r)=>h.bx(m(b),t,r),thing:(b,t,r,g,o)=>h.thing(m(b),t,r,g,o),solid:(b,t,o)=>h.solid(m(b),t,o),cyl:(a,x,y,z,...r)=>h.cyl(a,x+cx,y,z,...r),ball:(x,y,z,d,c)=>h.ball(x+cx,y,z,d,c)}};
function buildUp1(h){const cx=U1,s=shellUp(h,cx),{wx,wz,rm,sill}=s,q=shiftH(h,cx),{bx,thing,solid,cyl,ball}=q;
 const W=(sd,a,b)=>UPWIN[0].filter(q=>q[0]===sd&&q[1]>=a&&q[2]<=b).map(q=>WN(q[1],q[2],q[3]));
 wx(-5.2,-5,-6.2,-.43,W("s",-6.2,-.43),["siding","bedwall"],-1);wx(-5.2,-5,-.43,2.07,W("s",-.43,2.07),["siding","kitwall"],-1);wx(-5.2,-5,2.07,6.2,W("s",2.07,6.2),["siding","bedwall"],-1);
 wx(5,5.2,-6.2,-3.67,W("n",-6.2,-3.67),["shopwall","siding"],1);wx(5,5.2,-3.67,2.57,[],["plaster","siding"],1);wx(5,5.2,2.57,6.2,W("n",2.57,6.2),["bedwall","siding"],1);
 wz(-6.2,-6,-5,-.9,W("w",-5,-.9),["siding","bedwall"],-1);wz(-6.2,-6,-.9,.9,W("w",-.9,.9),["siding","plaster"],-1);wz(-6.2,-6,.9,5,W("w",.9,5),["siding","shopwall"],-1);
 wz(6,6.2,-5,-.9,W("e",-5,-.9),["bedwall","siding"],1);wz(6,6.2,-.9,.9,W("e",-.9,.9),["plaster","siding"],1);wz(6,6.2,.9,5,W("e",.9,5),["bedwall","siding"],1);
 wx(-.97,-.83,-6,-.43,[DR(-3.4)],["bedwall","plaster"]);wx(-.97,-.83,-.43,2.07,[DR(.35)],["kitwall","plaster"]);wx(-.97,-.83,2.07,6,[DR(3.2)],["bedwall","plaster"]);
 wx(.83,.97,-6,-3.67,[DR(-5.3)],["plaster","shopwall"]);wx(.83,.97,-3.67,2.57,[[-2,1,0,2.25,"door"]],["plaster","plaster"]);wx(.83,.97,2.57,6,[DR(3.3)],["plaster","bedwall"]);
 wz(-.5,-.36,-5,-.97,[],["bedwall","kitwall"]);wz(2,2.14,-5,-.97,[],["kitwall","bedwall"]);wz(-3.74,-3.6,.97,5,[],["shopwall","plaster"]);wz(2.5,2.64,.97,5,[],["plaster","bedwall"]);
 rm(-6,-.83,6,.83,"oak");rm(-6,-5,-.5,-.97,"oak");rm(-.36,-5,2,-.97,"tile");rm(2.14,-5,6,-.97,"oak");rm(-6,.97,-3.74,5,"concrete");rm(-3.6,.97,2.5,5,"oak",holeAt(1),holeAt(1));rm(2.64,.97,6,5,"oak");
 for(const x of[-3.4,.35,3.2])sill(x,-.98,x+.95,-.82);for(const x of[-5.3,3.3])sill(x,.82,x+.95,.98);sill(-2,.82,1,.98);
 stairSet(h,1);bx([-5,0,-.45,5,.012,.45],"rug",.004);
 /* a bed with its head against a wall. d is which way the foot points along x */
 const bed=(x,z0,z1,d,c)=>{const e=x+d*2.05,a=Math.min(x,e),b=Math.max(x,e);thing([a,.12,z0,b,.34,z1],"walnut",.015);thing([d>0?x:x-.07,.1,z0-.04,d>0?x+.07:x,1.1,z1+.04],"walnut",.02);bx([a+.05,.33,z0+.04,b-.05,.54,z1-.04],"sheet",.07);const m0=x+d*.75,m1=e+d*.02;bx([Math.min(m0,m1),.42,z0-.01,Math.max(m0,m1),.59,z1+.01],c,.06);const p0=x+d*.14,p1=x+d*.6,n=z1-z0>1.3?2:1,w=(z1-z0)/n;for(let i=0;i<n;i++)bx([Math.min(p0,p1),.52,z0+i*w+.1,Math.max(p0,p1),.68,z0+(i+1)*w-.1],"sheet",.07);for(const u of[a,b-.06])for(const v of[z0,z1-.06])bx([u,0,v,u+.06,.14,v+.06],"walnut",.01)};
 /* blue bedroom */
 bed(-6,-4.75,-3.75,1,"blue");thing([-5.95,0,-3.6,-5.5,.5,-3.2],"pine",.012);bx([-4.6,0,-3.4,-1.6,.012,-1.6],"rug2",.005);
 /* bathroom */
 thing([-.33,0,-4.98,.35,.58,-3.3],"ceramic",.07);bx([-.24,.5,-4.88,.26,.585,-3.4],"white",.05);cyl("y",.0,.72,-4.92,.03,.28,"chrome");cyl("z",.0,.85,-4.83,.03,.18,"chrome");
 thing([1.25,0,-4.98,1.75,.85,-4.75],"ceramic",.03);thing([1.3,0,-4.75,1.7,.4,-4.25],"ceramic",.09);cyl("y",1.5,.42,-4.48,.42,.04,"white",.42,28);cyl("y",1.72,.8,-4.86,.05,.02,"chrome");
 thing([1.45,0,-3.2,1.98,.8,-2.2],"cab",.01);bx([1.42,.8,-3.25,1.98,.85,-2.15],"counter",.008);cyl("y",1.7,.853,-2.7,.36,.012,"ceramic",.4,28);cyl("y",1.9,.95,-2.7,.03,.2,"chrome");cyl("x",1.82,1.04,-2.7,.03,.16,"chrome");
 /* green bedroom */
 bed(6,-4.8,-3.75,-1,"green");thing([5.5,0,-3.6,5.95,.5,-3.2],"pine",.012);thing([2.16,.7,-4.4,2.75,.75,-2.5],"pine",.01);for(const z of[-4.36,-2.58])for(const x of[2.18,2.68])bx([x,0,z,x+.05,.7,z+.05],"pine",.006);solid([2.16,0,-4.4,2.75,.7,-2.5],"stuff",{ray:false});
 /* the other workshop */
 thing([-5.98,.84,1.9,-5.38,.9,4.9],"pine",.008);solid([-5.95,0,1.95,-5.42,.84,4.85],"stuff");for(const z of[1.94,3.36,4.78])for(const x of[-5.94,-5.48])bx([x,0,z,x+.08,.85,z+.08],"pine",.006);bx([-5.94,.2,2,-5.44,.23,4.8],"pine",.004);thing([-3.79,1.05,3.0,-3.76,2.05,4.8],"peg",.003,"stuff",{walk:false});
 /* the big bedroom */
 bed(6,1.35,2.15,-1,"quilt");thing([5.55,0,2.25,5.97,.5,2.67],"walnut",.012)}
function buildUp2(h){const cx=U2,s=shellUp(h,cx),{wx,wz,rm,sill}=s,q=shiftH(h,cx),{bx,thing,solid,cyl,ball}=q,M=h.M,B=h.B,lin=(k,r,g,b)=>{if(!M[k]){M[k]=M.brass.clone(k);M[k].albedoColor=new B.Color3(r,g,b);M[k].albedoTexture=null}};lin("gold",1,.7,.16);lin("silver",.8,.82,.86);lin("bronze",.72,.36,.14);
 const W=(sd,a,b)=>UPWIN[1].filter(q=>q[0]===sd&&q[1]>=a&&q[2]<=b).map(q=>WN(q[1],q[2],q[3]));
 wx(-5.2,-5,-6.2,2,W("s",-6.2,2),["siding","kitwall"],-1);wx(-5.2,-5,2,6.2,W("s",2,6.2),["siding","concrete"],-1);wx(5,5.2,-6.2,6.2,W("n",-6.2,6.2),["plaster","siding"],1);
 wz(-6.2,-6,-5,2.5,W("w",-5,2.5),["siding","kitwall"],-1);wz(-6.2,-6,2.5,5,W("w",2.5,5),["siding","plaster"],-1);wz(6,6.2,-5,-.9,W("e",-5,-.9),["concrete","siding"],1);wz(6,6.2,-.9,2.5,W("e",-.9,2.5),["shopwall","siding"],1);wz(6,6.2,2.5,5,W("e",2.5,5),["plaster","siding"],1);
 wx(2.43,2.57,-6,2,[DR(-.4)],["kitwall","plaster"]);wx(2.43,2.57,2,6,[DR(3.2)],["shopwall","plaster"]);wz(1.93,2.07,-5,-.9,[],["kitwall","concrete"]);wz(1.93,2.07,-.9,2.43,[],["kitwall","shopwall"]);wx(-.97,-.83,2.07,6,[DR(2.6)],["concrete","shopwall"]);
 rm(-6,2.57,6,5,"oak",holeAt(2));rm(-6,-5,1.93,2.43,"oak");rm(2.07,-.83,6,2.43,"concrete");rm(2.07,-5,6,-.97,"concrete");sill(-.4,2.42,.55,2.58);sill(3.2,2.42,4.15,2.58);sill(2.6,-.98,3.55,-.82);stairSet(h,2);
 /* empty shelves. They fill up as you finish jobs */
 const shelf=(x0,x1,z,s)=>{for(let k=0;k<3;k++){const y=.45+k*.62;thing([x0,y-.03,Math.min(z,z+s*.34),x1,y,Math.max(z,z+s*.34)],"walnut",.006,"stuff",{walk:k<2,ray:true})}for(const x of[x0,x1-.03])bx([x,0,Math.min(z,z+s*.34),x+.03,2.0,Math.max(z,z+s*.34)],"walnut",.004)};
 SHELVES.forEach(q=>shelf(...q));
 /* the crown on its own stand, with ropes around it */
 const C=[-2.6,0];bx([-4.3,0,-1.6,-.9,.012,1.6],"red",.005);for(const a of[-1.35,1.35])for(const b of[-1.25,1.25]){cyl("y",C[0]+a,.02,b,.26,.04,"gold");cyl("y",C[0]+a,.45,b,.04,.86,"gold");ball(C[0]+a,.92,b,.09,"gold")}const rope=(a,b)=>{const P=[];for(let i=0;i<=12;i++){const t=i/12;P.push(new B.Vector3(cx+a[0]+(b[0]-a[0])*t,.8-.24*Math.sin(t*Math.PI),a[1]+(b[1]-a[1])*t))}h.add(B.MeshBuilder.CreateTube("rp",{path:P,radius:.022,tessellation:10},h.sc),"red")};
 for(const b of[-1.25,1.25])rope([C[0]-1.35,b],[C[0]+1.35,b]);rope([C[0]-1.35,-1.25],[C[0]-1.35,1.25]);
 bx([C[0]-.28,0,-.28,C[0]+.28,.08,.28],"white",.01);bx([C[0]-.2,.08,-.2,C[0]+.2,.98,.2],"white",.01);bx([C[0]-.26,.98,-.26,C[0]+.26,1.04,.26],"white",.01);bx([C[0]-.16,1.04,-.16,C[0]+.16,1.1,.16],"red",.03);solid([C[0]-.2,0,-.2,C[0]+.2,1.04,.2],"stuff",{surf:true,faces:[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]});
 /* the control room: a desk under the big screens */
 thing([5.0,.72,-.7,5.75,.78,2.0],"dsteel",.012);solid([5.05,0,-.68,5.75,.72,1.98],"stuff");bx([5.55,.0,-.66,5.72,.72,1.96],"dgrey",.01);bx([5.05,0,-.66,5.2,.72,-.5],"dgrey",.01);bx([5.05,0,1.8,5.2,.72,1.96],"dgrey",.01)}
/* [from, to, wall, which way it sticks out] */
const SHELVES=[[-5.9,-4.4,-5,1],[-1.8,1.75,-5,1],[-5.9,-.8,2.43,-1]];
/* every trophy spot on those shelves: x, height, z, shape, metal, size */
const TROS=[];SHELVES.forEach(([x0,x1,z,s])=>{const n=Math.round((x1-x0)/.36);for(let k=0;k<3;k++)for(let i=0;i<n;i++)TROS.push([x0+.2+i*(x1-x0-.4)/Math.max(1,n-1),.45+k*.62,z+s*.18,(i*2+k)%3,["gold","silver","bronze"][(i+k*2)%3],1.25+((i*37+k*11)%10)*.03])});
