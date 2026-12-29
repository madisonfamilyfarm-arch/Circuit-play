/* ===== the pumpkin cannon: aim it, move it, pick the power, and there is plenty to hit ===== */
function makeCannon(X,{grp,box,rod,ball,put,spray}){
 const{B,sc,M,cam3,redo,SOL}=X,V=(x,y,z)=>new B.Vector3(x,y,z),G=5,HOME=[5.7,10.8],BOARD=[7.0,1.25,10.02],own={b:[0,0,0,0,0,0],tag:"stuff",wire:false,walk:true,ray:false};SOL.push(own);const stand=()=>{const x=can0.position.x,z=can0.position.z;own.b=[x-.42,-.1,z-.42,x+.42,.75,z+.42]};
 const can0=grp(HOME[0],-.1,HOME[1]);for(const s of[-1,1]){rod(can0,s*.3,.3,0,.6,.07,"walnut","x",undefined,24);rod(can0,s*.34,.3,0,.12,.03,"iron","x")}rod(can0,0,.3,0,.06,.7,"iron","x");box(can0,0,.32,-.35,.2,.12,1,"walnut",.02);
 const brl=grp(0,.48,0,can0);{rod(brl,0,0,.3,.26,1.3,"iron","z",.32,24);for(const z of[-.25,.2,.9]){const t=B.MeshBuilder.CreateTorus("t",{diameter:.31,thickness:.04,tessellation:24},sc);t.rotation.x=Math.PI/2;t.position.z=z;put(t,"iron",brl)}rod(brl,0,0,.952,.24,.01,"hole","z")}
 /* ---- things to hit ---- */
 const cans=[];[[-.3,0],[-.1,0],[.1,0],[.3,0],[-.2,1],[0,1],[.2,1],[-.1,2],[.1,2],[0,3]].forEach(([x,r],i)=>{const g=grp(5.7+x,.66+r*.2-.1+.09,17);rod(g,0,0,0,.15,.19,["red","blue","yellow","green"][i%4]);rod(g,0,.096,0,.14,.005,"steel");cans.push({g,r,x,s:.2,h:[5.7+x,.65+r*.2,17],v:null})});
 const crates=[];[[-.62,0],[0,0],[.62,0],[-.31,1],[.31,1],[0,2]].forEach(([x,r])=>{const g=grp(.6+x,.2+r*.6,21.5);box(g,0,0,0,.58,.58,.58,"pine",.01);for(const a of[-1,1])for(const b of[-1,1]){box(g,a*.27,0,b*.27,.07,.6,.07,"walnut",.006);box(g,0,a*.27,b*.29,.6,.07,.03,"walnut",.006)}crates.push({g,r,x:x/.31*.1,s:.6,h:[.6+x,.2+r*.6,21.5],v:null})});
 /* the gong */
 const gf=grp(-1.6,-.1,17.5);for(const s of[-1,1])box(gf,s*.75,1.1,0,.12,2.2,.12,"walnut",.01);box(gf,0,2.2,0,1.8,.12,.14,"walnut",.01);const gong=grp(0,2.12,0,gf);rod(gong,0,-.85,0,1.1,.05,"brass","z",undefined,36);rod(gong,0,-.85,-.03,.3,.06,"brass","z",undefined,24);for(const s of[-1,1])rod(gong,s*.3,-.2,0,.015,.4,"black");let gs=0,gv=0;
 /* a target that slides back and forth and flips down when you hit it */
 const rail=grp(5.6,-.1,22);box(rail,0,.5,.12,5.4,.1,.08,"walnut",.008);for(const x of[-2.6,0,2.6])box(rail,x,.25,.12,.1,.5,.1,"walnut",.008);const tgt=grp(0,.55,0,rail);const face=grp(0,0,0,tgt);[[1.1,"white"],[.86,"red"],[.62,"white"],[.38,"red"],[.16,"yellow"]].forEach(([d,m],i)=>rod(face,0,.62,-i*.008,d,.03,m,"z",undefined,32));let tdn=0,tA=0,tph=0;
 /* ---- pumpkins, splats and bits ---- */
 const shots=[];for(let s=0;s<4;s++){const g=grp(0,-9,0);for(let i=0;i<8;i++){const a=i*.785;ball(g,Math.cos(a)*.045,0,Math.sin(a)*.045,.13,.19,.13,"pumpkin")}rod(g,0,.1,0,.03,.06,"stem");shots.push({g,v:null})}
 const bits=[];for(let i=0;i<44;i++){const m=ball(null,0,-9,0,.05,.035,.06,"pumpkin");bits.push({m,v:null,t:0})}let bi=0;
 const spT=new B.DynamicTexture("spl",128,sc,true);{const g=spT.getContext(),R=rngOf(9);g.fillStyle="#fff";g.beginPath();g.arc(64,64,24,0,7);g.fill();for(let i=0;i<26;i++){const a=R()*6.28,l=22+R()*34;g.lineWidth=2+R()*7;g.strokeStyle="#fff";g.lineCap="round";g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(a)*l,64+Math.sin(a)*l);g.stroke()}spT.update();spT.hasAlpha=true}
 const spM=new B.StandardMaterial("spl",sc);spM.diffuseColor=new B.Color3(.85,.26,.02);spM.specularColor=new B.Color3(.2,.2,.2);spM.opacityTexture=spT;spM.backFaceCulling=false;spM.zOffset=-2;const splats=[];for(let i=0;i<12;i++){const m=B.MeshBuilder.CreatePlane("spl",{size:1},sc);m.material=spM;m.isPickable=false;m.setEnabled(false);splats.push(m)}let si=0;
 /* the rope from the magnet to the trigger, so it works wherever the cannon stands */
 let rope=null;function ropeUp(){if(rope)rope.dispose();const a=[can0.position.x-Math.sin(yaw)*.3,.36,can0.position.z-Math.cos(yaw)*.3],b=BOARD,m=[(a[0]+b[0])/2,-.07,(a[2]+b[2])/2],far=Math.hypot(a[0]-b[0],a[2]-b[2]);const P=far<2.2?[b,[m[0],Math.max(.05,.55-far*.2),m[2]],a]:[b,[b[0],.0,b[2]-.12],[b[0]+(m[0]-b[0])*.25,-.07,b[2]+(m[2]-b[2])*.25],m,[a[0]+(m[0]-a[0])*.25,-.07,a[2]+(m[2]-a[2])*.25],a];rope=B.MeshBuilder.CreateTube("cb",{path:B.Curve3.CreateCatmullRomSpline(P.map(q=>V(...q)),8).getPoints(),radius:.011,tessellation:6},sc);put(rope,"tan",null)}
 let yaw=0,pit=.2,pow=11,go2=null,boom=0,wasL=false,open=false,hits=0,turn=[0,0],k=null,free0={yaw:0,pit:.2,pow:11,p:HOME};try{Object.assign(free0,JSON.parse(localStorage.getItem("sc-gun")||"{}"))}catch(e){}
 const keep=()=>{if(k===null){free0={yaw,pit,pow,p:[can0.position.x,can0.position.z]};try{localStorage.setItem("sc-gun",JSON.stringify(free0))}catch(e){}}};
 const dir=()=>[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)],muz=()=>{const d=dir();return[can0.position.x+d[0]*1.0,.38+d[1]*1.0,can0.position.z+d[2]*1.0]};
 const pose=()=>{stand();can0.rotation.y=yaw;brl.rotation.x=-pit;ropeUp();redo()};
 const put0=c=>{c.v=null;c.g.position.set(...c.h);c.g.rotation.set(0,0,0)};
 function set(kind){k=kind;cans.forEach(put0);crates.forEach(put0);shots.forEach(s=>{s.v=null;s.g.position.y=-9});bits.forEach(b=>{b.v=null;b.m.position.y=-9});splats.forEach(m=>m.setEnabled(false));gs=gv=tdn=tA=0;go2=null;hits=0;turn=[0,0];wasL=false;const f=kind===null?free0:{yaw:kind==="cannon"?-.55:0,pit:.2,pow:11,p:HOME};yaw=f.yaw;pit=f.pit;pow=f.pow;can0.position.set(f.p[0],-.1,f.p[1]);pose()}
 function solve(){yaw=0;pit=.2;pow=11;can0.position.set(HOME[0],-.1,HOME[1]);pose()}
 function knock(L,p,R){/* the ones it touches fly, and whatever was standing on them comes down too */
  let n=0;const kick=(c,f)=>{if(c.v)return;n++;c.v=[(Math.random()-.5)*4*f+(c.h[0]-p[0])*3,(1.6+Math.random()*3)*f,(2+Math.random()*3.5)*f,Math.random()*9*f,Math.random()*9*f];ping((c.s>.4?120:700)+Math.random()*(c.s>.4?90:900),.02*n,.12,c.s>.4?"square":"triangle",.07)};
  L.forEach(c=>{if(V3.dist(c.h,p)<R)kick(c,1)});for(let q=0;q<3;q++)L.forEach(c=>{if(!c.v&&c.r&&L.some(b=>b.v&&b.r===c.r-1&&Math.abs(b.x-c.x)<.12))kick(c,.45)});return n}
 function burst(p,n,v){for(let i=0;i<12;i++){const b=bits[bi=(bi+1)%bits.length];b.m.position.set(...p);b.t=2.5+Math.random();b.v=[n[0]*1.6+v[0]*.12+(Math.random()-.5)*3,1+n[1]*1.4+Math.random()*2.2,n[2]*1.6+v[2]*.12+(Math.random()-.5)*3]}
  const s=splats[si=(si+1)%splats.length];s.setEnabled(true);s.position.set(p[0]+n[0]*.015,p[1]+n[1]*.015,p[2]+n[2]*.015);s.rotation.set(n[1]?Math.PI/2:0,n[0]?Math.PI/2:0,0);const z=.7+Math.random()*.5;s.scaling.setAll(z);ping(150,0,.12,"square",.12);ping(80,.03,.18,"sawtooth",.1)}
 function fire(){const s=shots.find(s=>!s.v);if(!s)return;const d=dir(),m=muz();s.v=d.map(c=>c*pow);s.g.position.set(...m);s.age=0;for(let i=0;i<4;i++)ping(70-i*9,i*.03,.35,"square",.16);boom=.25;X.puff(m[0],m[1],m[2],9)}
 const say1=t=>{hits++;toast(t,1800)};
 function hitSolid(p){for(const s of SOL){const b=s.b;if(s===own||s.tag==="ground"||s.floor||!s.walk&&s.tag!=="wall")continue;if(p[0]>b[0]&&p[0]<b[3]&&p[1]>b[1]&&p[1]<b[4]&&p[2]>b[2]&&p[2]<b[5]){let best=9,n=[0,1,0],q=p.slice();for(let a=0;a<3;a++)for(const e of[0,1]){if(a===1&&!e)continue;const D=Math.abs(p[a]-b[a+3*e]);if(D<best){best=D;n=[0,0,0];n[a]=e?1:-1;q=p.slice();q[a]=b[a+3*e]}}return{p:q,n}}}return null}
 function step(p){/* what does a pumpkin at p run into? */
  if(cans.some(c=>!c.v&&V3.dist(c.h,p)<.24))return"cans";if(crates.some(c=>!c.v&&Math.max(Math.abs(c.h[0]-p[0]),Math.abs(c.h[1]-p[1]),Math.abs(c.h[2]-p[2]))<.4))return"crates";
  if(Math.abs(p[2]-17.5)<.14&&Math.hypot(p[0]+1.6,p[1]-1.17)<.62)return"gong";if(tA<.5&&Math.abs(p[2]-22)<.16&&Math.hypot(p[0]-rail.position.x-tgt.position.x,p[1]-1.07)<.62)return"tgt";return null}
 function tick(dt,now,pull){let sh=false,win=false;
  if(turn[0]||turn[1]){yaw+=turn[0]*dt*.55;pit=Math.max(0,Math.min(1.15,pit+turn[1]*dt*.4));pose();sh=true}
  if(go2){const x=can0.position.x,z=can0.position.z,dx=go2[0]-x,dz=go2[1]-z,L=Math.hypot(dx,dz),s=Math.min(L,dt*2.6);if(L<.02){go2=null;keep();ropeUp()}else{can0.position.x+=dx/L*s;can0.position.z+=dz/L*s;stand();if(Math.random()<dt*9)ping(90+Math.random()*30,0,.05,"triangle",.05);ropeUp()}sh=true}
  if(pull&&!wasL){cans.every(c=>c.v)&&cans.forEach(put0);fire()}wasL=pull;boom=Math.max(0,boom-dt);brl.position.z=-boom*.7*Math.cos(pit);brl.position.y=.48-boom*.7*Math.sin(pit);if(boom)sh=true;
  shots.forEach(s=>{if(!s.v)return;sh=true;s.age+=dt;const p=[s.g.position.x,s.g.position.y,s.g.position.z],N=4;for(let i=0;i<N&&s.v;i++){const h=dt/N;s.v[1]-=G*h;for(let a=0;a<3;a++)p[a]+=s.v[a]*h;const w=step(p);
    if(w==="cans"){knock(cans,p,.62);s.v=s.v.map((c,a)=>a===2?c*.4:c*.5);if(!s.got){s.got=1;say1(cans.every(c=>c.v)?"Every last can!":"Some of the cans! Get the rest.")}}
    else if(w==="crates"){knock(crates,p,.75);burst(p,[0,0,-1],s.v);s.v=null;say1("Crash! Down come the crates.")}
    else if(w==="gong"){gv=2.6;burst([p[0],p[1],17.46],[0,0,-1],s.v);s.v=null;[196,247,392,523].forEach((f,i)=>ping(f*.5,i*.012,2.2,"sine",.13));say1("Gong!")}
    else if(w==="tgt"){tdn=4;const r=Math.hypot(p[0]-rail.position.x-tgt.position.x,p[1]-1.07);burst([p[0],p[1],21.95],[0,0,-1],s.v);s.v=null;ping(880,0,.1,"square",.1);say1(r<.2?"Bullseye!":"Hit the target!")}
    else if(Math.hypot(p[0]-2.6,p[2]-9.6)<.75&&p[1]<.16){for(let q=0;q<46;q++)spray(p[0],.15,p[2],(Math.random()-.5)*2.4,1.5+Math.random()*3,(Math.random()-.5)*2.4);s.v=null;ping(320,0,.2,"sine",.1);say1("Splash! Right in the pond.")}
    else{const q=hitSolid(p);if(q){burst(q.p,q.n,s.v);s.v=null}else if(p[1]<-.05){p[1]=-.08;burst(p,[0,1,0],s.v);s.v=null}else if(s.age>12)s.v=null}}
   if(s.v){s.g.position.set(...p);s.g.rotation.x+=dt*9}else{s.g.position.y=-9;s.got=0}});
  bits.forEach(b=>{if(b.t<=0)return;b.t-=dt;const q=b.m.position;if(b.t<=0){q.y=-9;return}if(b.v){b.v[1]-=9*dt;q.x+=b.v[0]*dt;q.y+=b.v[1]*dt;q.z+=b.v[2]*dt;b.m.rotation.x+=dt*8;if(q.y<-.08){q.y=-.08;b.v=null}}});
  for(const L of[cans,crates])if(L.some(c=>c.v&&c.v[1]!==0)){sh=true;let dn=true;const fl=L===cans?-.02:.19;L.forEach(c=>{if(!c.v||c.v[1]===0)return;c.v[1]-=9*dt;const g=c.g;g.position.x+=c.v[0]*dt;g.position.y+=c.v[1]*dt;g.position.z+=c.v[2]*dt;g.rotation.x+=c.v[3]*dt;g.rotation.z+=c.v[4]*dt;if(g.position.y<fl&&c.v[1]<0){g.position.y=fl;g.rotation.set(L===cans?Math.PI/2:0,g.rotation.y+Math.random(),0);c.v[1]=0}else dn=false});
   if(dn){if(L===cans&&k==="cannon"&&L.every(c=>c.v))win=true;const all=L.every(c=>c.v);if(all&&!L.rc&&(k!=="cannon"||L===crates)){L.rc=1;setTimeout(()=>{L.forEach(put0);L.rc=0;redo()},6000)}}}
  if(Math.abs(gs)+Math.abs(gv)>.002){gv+=(-gs*14-gv*.5)*dt;gs+=gv*dt;gong.rotation.x=gs;sh=true}
  tdn=Math.max(0,tdn-dt);const a=tdn>0?1:0;if(tA!==a){tA=a?Math.min(1,tA+dt*6):Math.max(0,tA-dt*2);tgt.rotation.x=tA*1.5}if(!tdn){tph+=dt*.55;tgt.position.x=Math.sin(tph)*2.1}
  return{sh,win}}
 function free(x,z){return Math.abs(x)<21&&Math.abs(z)<21&&Math.hypot(x-2.6,z-9.6)>1.6&&!(x>8.6&&x<11)&&!(x>10.8&&x<19&&z>-3.2&&z<4.8)&&!(Math.abs(x)<7&&Math.abs(z)<6)&&!SOL.some(s=>s!==own&&s.walk&&s.b[4]>.1&&s.b[1]<1&&x>s.b[0]-.5&&x<s.b[3]+.5&&z>s.b[2]-.5&&z<s.b[5]+.5)}
 /* the dotted path it will take */
 function arc(oc,sp2,now){if(!open)return;const p=muz(),v=dir().map(c=>c*pow);let n=0,end=null;oc.fillStyle="#ffe08a";for(let t=0;t<9&&!end;t+=.02){v[1]-=G*.02;for(let a=0;a<3;a++)p[a]+=v[a]*.02;if(p[1]<-.05||step(p)||hitSolid(p))end=p;if(n++%4===0||end){const z=sp2(p);if(z){oc.globalAlpha=.9;oc.beginPath();oc.arc(z[0],z[1],end?0:2.6,0,7);oc.fill()}}}
  if(end){const z=sp2(end);if(z){oc.strokeStyle="#ff5a3a";oc.lineWidth=3;oc.beginPath();oc.arc(z[0],z[1],11+Math.sin(now/180)*2,0,7);oc.moveTo(z[0]-16,z[1]);oc.lineTo(z[0]+16,z[1]);oc.moveTo(z[0],z[1]-16);oc.lineTo(z[0],z[1]+16);oc.stroke()}}oc.globalAlpha=1}
 function hitBy(o,d,far){const c=[can0.position.x,.4,can0.position.z],w=V3.sub(c,o),t=w[0]*d[0]+w[1]*d[1]+w[2]*d[2];return t>0&&t<Math.min(far+.8,8)&&V3.dist(V3.add(o,d,t),c)<.62}
 return{set,solve,tick,arc,hitBy,free,moveTo(x,z){go2=[x,z]},turn(a,b){turn=[a,b];if(!a&&!b)keep()},get at(){return[can0.position.x,1.0,can0.position.z]},get open(){return open},set open(v){open=v;if(!v)turn=[0,0]},get pow(){return pow},set pow(v){pow=v;keep()},get aim(){return[yaw,pit]},set aim(a){[yaw,pit]=a;pose()},cans,crates,shots}}
