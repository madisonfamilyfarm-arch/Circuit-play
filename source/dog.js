/* ===== the farm dog: he follows, fetches, sleeps in his house at night, and barks at burglars ===== */
function makeDog(X,make,far){const{B,sc,M,cam3}=X,HOME=[5.4,-13.2],N="Scout",T0=RGB("#b4793d"),W=RGB("#f3ece0"),K=RGB("#3a2716");
 const spots=(x,y,z)=>Math.sin(z*17+Math.sin(y*11)*.9)+Math.sin(y*19+z*7)>1.05?K:y<-.02&&z>.1?W:T0;
 const c=quad(X,make,{leg:.36,lx:.085,lz:.235,lw:.058,lc:()=>T0,th:[[.15,-.005,.012,.02],[.125,-.005,.04,.062],[.06,0,.05,.078],[-.02,.004,.041,.058],[-.09,.002,.028,.034],[-.17,0,.023,.027],[-.19,0,.01,.012]],fl:[[.13,0,.012,.016],[.105,0,.034,.048],[.04,0,.04,.054],[-.04,0,.032,.038],[-.11,0,.025,.028],[-.17,0,.022,.025],[-.19,0,.01,.012]],sp:1.15,nk:[.53,.27],nl:.2,tl:[.55,-.35],up:.62,dn:2.35,hu:.1,hd:1.0,mm:"coat",sock:[1,1,1,1],col:spots,
  body:[[.51,-.37,.02,.03],[.5,-.33,.078,.09],[.485,-.2,.1,.115],[.475,-.02,.1,.12],[.465,.14,.112,.145],[.49,.27,.092,.125],[.51,.34,.03,.05]],
  bx:(b,s,q)=>{},
  neck:[[-.12,-.01,.085,.11],[0,0,.075,.095],[.1,0,.062,.074],[.19,0,.054,.06],[.215,0,.02,.02]],
  head:[[.02,-.085,.02,.03],[.025,-.05,.062,.062],[.02,.02,.07,.07],[0,.08,.05,.05],[-.018,.14,.036,.037],[-.022,.19,.03,.031],[-.024,.205,.012,.012]],
  hx:(b,s,q)=>{s(0,-.004,.2,.036,.03,.028,"black");b(0,-.052,.165,.034,.008,.09,"red",.003);for(const a of[-1,1]){s(a*.046,.045,.062,.024,.024,.018,"black");s(a*.074,.035,-.02,.034,.11,.06,"walnut")}},
  tail:[[0,.03,.02,.02],[.03,-.05,.028,.03],[.09,-.12,.034,.038],[.17,-.17,.03,.032],[.26,-.18,.008,.01]]});
 const col=make((b,s,q)=>{q("y",0,.045,0,.15,.03,"red",.15);s(0,.02,.085,.03,.035,.012,"gold")},c.neck);
 far(c.g,60);Object.assign(c,{x:HOME[0]+.8,z:HOME[1]+1.6,tx:HOME[0],tz:HOME[1]+1.6,love:0,fo:0});try{const q=JSON.parse(localStorage.getItem("sc-dog")||"[]");c.love=+q[0]||0;c.fo=q[1]?1:0}catch(e){}
 const keep=()=>{try{localStorage.setItem("sc-dog",JSON.stringify([c.love,c.fo]))}catch(e){}};
 /* his house, with his name over the door */
 const hs=make((b,s,q)=>{b(0,.05,0,1.0,.1,1.15,"pine",.01);for(const a of[-1,1])b(a*.47,.42,0,.05,.7,1.1,"barnred",.01);b(0,.42,.53,.95,.7,.05,"barnred",.01);for(const a of[-1,1])b(a*.36,.42,-.53,.24,.7,.05,"barnred",.01);b(0,.72,-.53,.95,.2,.05,"barnred",.01);for(const a of[-1,1])b(a*.29,.95,0,.72,.05,1.35,"dgrey",.01,0,a*-.62);b(0,.86,.0,.5,.28,1.02,"barnred",.01);b(0,.12,0,.8,.07,.9,"blnk",.03);b(0,.42,.49,.86,.62,.02,"black",.004);q("y",.85,.05,-.75,.3,.1,"steel",.24);q("y",.85,.09,-.75,.22,.03,"blue")});hs.position.set(HOME[0],-.1,HOME[1]);hs.rotation.y=Math.PI;far(hs,60);
 X.SOL.push({b:[HOME[0]-.5,-.1,HOME[1]-.6,HOME[0]+.5,1.0,HOME[1]+.2],tag:"stuff",walk:true,ray:true,wire:false});
 {const t=new B.DynamicTexture("dn",{width:256,height:64},sc,true),m=new B.StandardMaterial("dn",sc),g=t.getContext();g.fillStyle="#f3ead2";g.fillRect(0,0,256,64);g.fillStyle="#3a2716";g.font="bold 44px sans-serif";g.textAlign="center";g.fillText(N.toUpperCase(),128,48);t.update();m.diffuseTexture=t;m.emissiveColor=new B.Color3(.35,.35,.35);m.specularColor=B.Color3.Black();const p=B.MeshBuilder.CreatePlane("dn",{width:.5,height:.125},sc);p.material=m;p.parent=hs;p.position.set(0,.74,-.562);p.isPickable=false}
 /* his ball */
 const bl=make((b,s,q)=>s(0,0,0,.075,.075,.075,"leaf"));if(!M.tennis){M.P("tennis","#c8e03a",0,.8)}bl.getChildMeshes().forEach(m=>m.material=M.tennis);bl.setEnabled(false);let ball=null;
 let sel=null,path=null,pT=0,bk=0,seen=0,told=0,hap=0,sit=0,lie=0,spk=0,chase=0,stuck=0,ST={},bug=null;
 const me=()=>[cam3.position.x,cam3.position.y,cam3.position.z],dist=(x,z)=>Math.hypot(c.x-x,c.z-z),R=()=>X.toys().RV;
 const bark=(n=1)=>{for(let i=0;i<n;i++){const q=[c.x,.6,c.z,2.4];pingAt(q,410,i*.26,.05,"sawtooth",.13);pingAt(q,250,i*.26+.04,.09,"sawtooth",.13);pingAt(q,150,i*.26+.05,.08,"square",.05)}spk=.5;
  /* a bark is loud, so clap switches near him hear it */
  X.parts().forEach(p=>{if(p.type==="clap"&&V3.dist(realPos((p.host||p).pos),[c.x,.5,c.z])<14){ST.dogclap=1;if(!p.on){p.on=true;X.redraw()}}})};
 const whine=()=>{for(let i=0;i<6;i++)pingAt([c.x,.6,c.z],900+Math.sin(i)*120,i*.06,.06,"sine",.04)};
 /* walk or run to a place, around walls and through open doors */
 function go(x,z,dt,now,run,near=.4){if(dist(x,z)<near){path=null;return true}const rv=R();if(stuck&&now<pT&&!path)return false;if(!path||now>pT||Math.hypot(path.to[0]-x,path.to[1]-z)>1.2){pT=now+1400+Math.random()*400;const P=rv&&rv.pathTo([c.x,0,c.z],[x,0,z]);path=P?{P:[...P],to:[x,z]}:null;if(!P){stuck=1;c.tx=c.x;c.tz=c.z;return false}stuck=0}
  while(path.P.length>1&&Math.hypot(path.P[0][0]-c.x,path.P[0][2]-c.z)<.35)path.P.shift();const q=path.P[0]||[x,0,z];c.tx=q[0];c.tz=q[2];step(dt,now,run);return false}
 function step(dt,now,run){const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz);let want=0;if(d>.12){const e=((Math.atan2(dx,dz)-c.g.rotation.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI,t=dt*(run?7:4);c.g.rotation.y+=Math.max(-t,Math.min(t,e));want=(run||c.s)*Math.max(.12,Math.cos(Math.min(1.45,Math.abs(e))))*Math.min(1,.35+d)}c.v+=(want-c.v)*Math.min(1,dt*5);if(c.v<.02)c.v=0;c.x+=Math.sin(c.g.rotation.y)*c.v*dt;c.z+=Math.cos(c.g.rotation.y)*c.v*dt}
 const turn=(x,z,dt)=>{const e=((Math.atan2(x-c.x,z-c.z)-c.g.rotation.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI,t=dt*4;c.g.rotation.y+=Math.max(-t,Math.min(t,e))};
 function pose(dt,now){const k=Math.min(1,dt*6);stride(c,c.v,dt);quadPose(c,dt,now);const s=c.v>.15?0:sit,l=c.v>.15?0:lie;c.ps=(c.ps||0)+(s-(c.ps||0))*k;c.pl=(c.pl||0)+(l-(c.pl||0))*k;
  if(c.ps>.01){c.bod.rotation.x=-.62*c.ps;c.bod.position.y=-.1*c.ps;for(const i of[0,2]){const[u,q]=c.Q[i];u.rotation.x=-1.25*c.ps;q.rotation.x=1.75*c.ps;u.position.y=.36-.17*c.ps}}else for(const i of[0,2])c.Q[i][0].position.y=.36;
  if(c.pl>.01){c.bod.position.y=-.27*c.pl;c.Q.forEach(([u,q],i)=>{u.position.y=.36-.26*c.pl;u.rotation.x=(i%2?-1.35:-1.1)*c.pl;q.rotation.x=(i%2?.0:.9)*c.pl});c.neck.rotation.x+=1.1*c.pl}
  c.tail.rotation.x=-.2-.5*Math.min(1,hap);c.tail.rotation.y=Math.sin(now/(hap>.2?62:150))*(hap>.2?.75:c.pl>.5?0:.3);c.tail.rotation.z=0;if(spk>0){spk-=dt;c.head.rotation.x-=.35*Math.abs(Math.sin(now/75))}
  c.g.position.set(c.x,(R()?R().gy(c.x,c.z):-.1)+(c.jp>0?Math.sin(Math.min(1,c.jp/.45)*Math.PI)*.35:0),c.z);if(c.jp>0)c.jp-=dt}
 function like(n){const w=c.love;c.love=Math.min(10,c.love+n);hap=4;keep();if(w<5&&c.love>=5)toast(N+" trusts you now. If a burglar comes, he will chase him.",4200)}
 return{c,name:N,get at(){return[c.x,0,c.z]},get ball(){return!!ball},get sel(){return sel},set sel(v){sel=v},get love(){return c.love},near:()=>dist(cam3.position.x,cam3.position.z),bark,
  hit(o,d,t){const v=[c.x-o[0],.35-o[1],c.z-o[2]],k=V3.dot3(v,d);return c.g.isEnabled(false)&&!floorOf(o[0])&&k>0&&k<Math.min(t+.6,5.5)&&V3.len(V3.sub(v,d.map(e=>e*k)))<.5?c:null},
  come(){if(dist(cam3.position.x,cam3.position.z)<60&&!floorOf(cam3.position.x)){c.come=9;hap=3;return true}return false},
  act(k){const m=me();if(k==="d_pet"){like(.5);c.jp=0;sit=1;whine();toast(c.love>=5?N+" leans on you.":N+" likes that.",1900)}
   else if(k==="d_treat"){like(1);sit=1;for(let i=0;i<5;i++)pingAt([c.x,.5,c.z],520+Math.random()*160,.3+i*.13,.04,"square",.06);toast("Crunch. "+(c.love>=5?"Best dog.":N+" likes you more now."),2200)}
   else if(k==="d_speak"){bark(2);hap=2}
   else if(k==="d_fo"){c.fo=c.fo?0:1;keep();hap=2;toast(c.fo?N+" follows you now.":N+" goes back home.",2200)}
   else if(k==="d_ball"){const y=X.yaw(),p=X.pitch();ball={p:[m[0]+Math.sin(y)*.4,m[1]-.15,m[2]+Math.cos(y)*.4],v:[Math.sin(y)*9*Math.cos(p),2.6-Math.sin(p)*7,Math.cos(y)*9*Math.cos(p)],st:"fly",t:0};bl.setEnabled(true);ping(500,0,.08,"triangle",.08);hap=3;bark(1)}
   else if(k==="d_x")sel=null},
  tick(dt,now,S={}){if(!R())return;ST=S;hap=Math.max(0,hap-dt);const m=me(),night=X.time()==="night",up=floorOf(m[0]),dm=up?99:dist(m[0],m[2]);sit=lie=0;c.gz=0;
   /* the ball in the air, bouncing off whatever it hits */
   if(ball&&ball.st==="fly"){ball.t+=dt;const b=ball;b.v[1]-=9.8*dt;for(const a of[0,2]){const q=b.p[a]+b.v[a]*dt,x=a?b.p[0]:q,z=a?q:b.p[2];if(X.free3(x,z,b.p[1]-.05))b.p[a]=q;else b.v[a]*=-.4}b.p[1]+=b.v[1]*dt;const g=R().gy(b.p[0],b.p[2])+.04;if(b.p[1]<g){b.p[1]=g;if(b.v[1]<-1)pingAt(b.p,240,0,.05,"triangle",.08);b.v=[b.v[0]*.6,-b.v[1]*.45,b.v[2]*.6];if(Math.hypot(...b.v)<.6||b.t>5)b.st="lie"}bl.position.set(...b.p)}
   const BU=X.farm()&&X.farm().BU,b=!X.job()&&BU&&BU.at&&!floorOf(BU.at[0])&&BU.st!=="off"?BU.at:null;
   if(b&&BU.st!=="out"&&dist(b[0],b[2])<(night?13:18)){/* somebody is here! */if(!seen){seen=1;chase=0;toast(N+" is barking! Somebody is out there.",3400)}hap=0;if(now>bk){bk=now+650+Math.random()*700;bark(1)}chase+=dt;const got=go(b[0],b[2],dt,now,4.6,c.love>=5?.9:2.6);if(got||stuck){c.v*=.8;turn(b[0],b[2],dt)}if(got&&c.love>=5){BU.scare(N+" chased the burglar away! Good dog.");hap=5}}
   else if(ball){if(!b)seen=seen&&BU&&BU.at?1:0;if(ball.st==="fly"||ball.st==="lie"){const got=go(ball.p[0],ball.p[2],dt,now,5,.34);if(got&&ball.st==="lie"){ball.st="mouth";pingAt([c.x,.4,c.z],300,0,.05,"square",.08)}else if(stuck&&(ball.t+=dt)>9){ball=null;bl.setEnabled(false);toast(N+" cannot get to the ball.",2400)}}
    else{const a=c.g.rotation.y;bl.position.set(c.x+Math.sin(a)*.5,c.g.position.y+.62,c.z+Math.cos(a)*.5);if(go(m[0],m[2],dt,now,3.6,1.15)||up){ball=null;bl.setEnabled(false);sit=1;hap=4;like(.25);toast(told?"Good boy.":N+" brought it back. Good boy! Tap him to throw it again.",2600);told=1;sel=c;X.redraw()}else if(stuck){ball=null;bl.setEnabled(false)}}}
   else if(c.come>0){c.come-=dt;if(go(m[0],m[2],dt,now,4.4,1.5)){c.come=0;sit=1;hap=3;bark(1)}}
   else if(sel===c&&dm<4){c.v*=.8;turn(m[0],m[2],dt);sit=1}
   else if((bug=X.parts().find(p=>p.type==="rover"&&(p.hand||p.man&&p.on)&&!floorOf(p.pos[0])&&dist(p.pos[0],p.pos[2])<(p===bug?11:6)))){/* what is that thing? Chase it! */hap=3;go(bug.pos[0]-Math.sin(bug.hd||0)*.9,bug.pos[2]-Math.cos(bug.hd||0)*.9,dt,now,3.4,.5);if(c.v<.2)turn(bug.pos[0],bug.pos[2],dt);if(now>bk){bk=now+1800+Math.random()*3500;bark(1)}}
   else if(c.fo&&!up){if(dm>2.3)go(m[0],m[2],dt,now,dm>5?5:dm>3.4?3:1.7,1.7);else{c.v*=.7;path=null;if(c.v<.1){sit=1;turn(m[0],m[2],dt)}}}
   else if(night){/* bed time */if(go(HOME[0],HOME[1]+.68,dt,now,1.4,.3)||c.bed){c.bed=1;c.v=0;c.x+=(HOME[0]-c.x)*Math.min(1,dt*2);c.z+=(HOME[1]+.4-c.z)*Math.min(1,dt*2);turn(HOME[0],HOME[1]+4,dt);lie=1}}
   else{/* sniff around the front yard */c.tk-=dt;if(c.tk<0){c.tk=5+Math.random()*9;c.wx=HOME[0]+(Math.random()-.6)*9;c.wz=HOME[1]+.4+Math.random()*5;c.nap=Math.random()<.3}if(c.wx!==undefined&&X.free3(c.wx,c.wz)&&!go(c.wx,c.wz,dt,now,0,.4)){}else{c.v*=.8;if(c.nap)lie=1;else c.gz=Math.sin(now/2600)>.1?1:0}}
   if(X.job()&&X.job().dog&&now>bk&&!ball){/* he helps with the job */bk=now+4200;bark(2);hap=1}
   if(!night||c.fo||sel||ball||b)c.bed=0;if(!b)seen=0;if(sel&&dm>6){sel=null;X.redraw()}
   if(c.g.isEnabled(false))pose(dt,now)}}}
