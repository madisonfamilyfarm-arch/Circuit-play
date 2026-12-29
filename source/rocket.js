/* ===== the rocket: it goes all the way to space, with a camera on its side and a laptop that shows the live picture ===== */
function makeRocket(X,{grp,box,rod,put,pad,rk,chute}){
 const{B,sc,M,cam3,redo,SOL}=X,V=(x,y,z)=>new B.Vector3(x,y,z),PX=-6.2,PZ=11.3,PY=0,SPACE=100000,UP=15,HANG=4,DN=8;
 const own=0x10000000;
 /* more batteries, more height */
 const LEV=[[3000,"the clouds"],[12000,"where jets fly"],[38000,"black sky"],[100000,"space"],[400000,"the space station"],[2000000,"high orbit"],[12000000,"far out"],[36000000,"the whole Earth"]],reach=n=>LEV[Math.max(1,Math.min(LEV.length,n))-1];let TOP=3000,bats=1;
 /* ---- the view from up high: earth, clouds, thin blue air and stars, worked out for every dot of the picture ---- */
 const S=B.Effect.ShadersStore;
 S.earthVertexShader="precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 vD;void main(){vD=position;gl_Position=worldViewProjection*vec4(position,1.);gl_Position.z=gl_Position.w*.999995;}";
 S.earthFragmentShader=`precision highp float;varying vec3 vD;uniform float h,lin,sun,tt;uniform vec2 org;
 float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3+11.)*.08;}
 vec3 land(vec2 p,float w){float r=length(p);vec3 lawn=vec3(.085,.19,.03)*(.8+.4*vn(p*.7))*(.85+.3*vn(p*.09));
  vec2 q=mat2(.94,.34,-.34,.94)*p;vec2 c=q/vec2(230.,170.);float jog=ha(vec2(floor(c.y),3.));c.x+=jog;vec2 id=floor(c),f=fract(c);float a=ha(id+.5);
  vec3 F=a<.3?vec3(.10,.2,.035):a<.5?vec3(.16,.24,.05):a<.68?vec3(.33,.27,.1):a<.8?vec3(.17,.11,.055):vec3(.06,.14,.03);
  float row=smoothstep(3.,.8,w)*.16*sin((a<.5?q.x:q.y)*1.1);F*=1.+row+.25*(vn(p*.02)-.5);
  vec2 e=min(f,1.-f)*vec2(230.,170.);float hd=smoothstep(5.+w,2.,min(e.x,e.y))*smoothstep(40.,6.,w);F=mix(F,vec3(.03,.075,.015),hd*.85);
  float road=min(abs(fract(q.x/1850.+.13)-.5)*1850.,abs(fract(q.y/1500.+.31)-.5)*1500.);F=mix(F,vec3(.3,.29,.27),smoothstep(5.+w,2.,road)*smoothstep(60.,8.,w));
  float wood=smoothstep(.5,.56,fb(p/900.+4.));F=mix(F,vec3(.022,.065,.014)*(.7+.7*vn(p*.12)),wood*smoothstep(150.,260.,r));
  vec3 L=mix(vec3(.055,.12,.03),vec3(.17,.17,.07),smoothstep(.35,.65,fb(p/16000.)));L=mix(L,vec3(.025,.065,.018),smoothstep(.47,.6,fb(p/5200.+9.)));
  vec3 o=mix(F,L,smoothstep(50.,380.,w));o=mix(lawn,o,smoothstep(90.,200.,r));
  float rv=abs(p.y-900.-520.*sin(p.x/2300.)-2600.*sin(p.x/14000.));o=mix(o,vec3(.025,.07,.1),smoothstep(95.+w*.7,60.,rv));
  float sea=smoothstep(.0,.02,fb(p/70000.+vec2(1.7,5.2))-.585);o=mix(o,vec3(.012,.045,.1),sea*smoothstep(9000.,16000.,r));vec3 gl=mix(vec3(.05,.11,.03),vec3(.26,.2,.09),smoothstep(.45,.65,fb(p/1500000.+6.)));gl=mix(gl,vec3(.01,.045,.13),smoothstep(.47,.5,fb(p/3600000.+vec2(2.3,7.1))));gl=mix(gl,vec3(.8,.85,.9),smoothstep(6700000.,7700000.,abs(p.y+1000000.)));o=mix(o,gl,smoothstep(2500.,9000.,w));return o;}
 void main(){vec3 d=normalize(vD);const float R=6371000.;float hz=h<20000.?-sqrt(2.*h/R):-acos(R/(R+h)),el=asin(clamp(d.y,-1.,1.))-hz,b=d.y*(R+h),c=h*(2.*R+h),q=b*b-c,k=smoothstep(7000.,52000.,h);
  vec3 o=mix(mix(vec3(.42,.62,.86),vec3(.07,.24,.62),clamp(el*1.5,0.,1.)),vec3(.0006,.001,.004),k);
  o+=k*(vec3(.16,.45,1.)*exp(-max(el,0.)*34.)+vec3(.75,.9,1.)*.7*exp(-max(el,0.)*150.));
  if(k>.35&&el>.02){vec2 s=vec2(atan(d.x,d.z)*150.,d.y*170.);float n=ha(floor(s));vec2 g=fract(s)-.5;o+=step(.975,n)*smoothstep(.28,.0,length(g))*(.4+.6*ha(floor(s)+9.))*(k-.35)*1.5;}
  if(d.y<0.&&q>0.){float t=c/(-b+sqrt(q));vec2 p=org+d.xz*t;if(h>150000.){vec3 sp=normalize(d*t+vec3(0.,R+h,0.));p=vec2(atan(sp.x,sp.y),asin(clamp(sp.z,-1.,1.)))*R;}float w=t*.0035/max(-d.y,.04);vec3 g=land(p,w);
   float fogk=1.-exp(-t/mix(16000.,420000.,k));g=mix(g,mix(vec3(.42,.6,.84),vec3(.14,.34,.72),k),fogk*.8);
   if(h>2300.){vec2 cp=h>150000.?p:org+d.xz*t*(1.-2300./h)+vec2(tt*20.,0.);float cw=w,n=mix(fb(cp/2600.)*.5+fb(cp/15000.+2.)*.6,fb(cp/15000.+2.)*1.02,smoothstep(300.,1500.,cw)),big=smoothstep(2500.,9000.,cw);n=mix(n,fb(cp/900000.+vec2(3.,8.))*.62+fb(cp/210000.)*.42,big);float cl=smoothstep(.53,.72,n);g=mix(g,vec3(.9,.93,.98)*(.8+.3*n),cl*.92*(1.-fogk*.35));}
   o=g;}
  o=mix(o,vec3(.8,.84,.9),.93*exp(-pow((h-2300.)/420.,2.)));
  o*=mix(.045,1.,sun);if(lin<.5)o=pow(max(o,0.),vec3(1./2.2));gl_FragColor=vec4(o,1.);}`;
 S.screenVertexShader="precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 worldViewProjection;varying vec2 vU;void main(){vU=uv;gl_Position=worldViewProjection*vec4(position,1.);}";
 S.screenFragmentShader="precision highp float;varying vec2 vU;uniform sampler2D t;uniform float gam,on,tt;float ha(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec3 c=texture2D(t,vU).rgb;if(gam>.5)c=pow(c,vec3(2.2));c*=1.-.05*step(.5,fract(vU.y*90.));c=mix(vec3(.02+.04*ha(floor(vU*vec2(160.,100.))+tt)),c,on);gl_FragColor=vec4(c,1.);}";
 const rcam=new B.UniversalCamera("rocketcam",V(PX,1,PZ),sc);rcam.inputs.clear();rcam.fov=1.05;rcam.minZ=.06;rcam.maxZ=900;rcam.layerMask=0xFFFFFFFF;{const en=sc.getEngine();rcam.freezeProjectionMatrix(B.Matrix.PerspectiveFovLH(1.22,1.5,.06,900,en.isNDCHalfZRange))}
 const wide=lean?[320,220]:[480,330],rt=new B.RenderTargetTexture("cam",{width:wide[0],height:wide[1]},sc,{generateMipMaps:false,type:2,generateDepthBuffer:true});rt.activeCamera=rcam;rt.ignoreCameraViewport=true;rt.refreshRate=1;rt.clearColor=new B.Color4(0,0,0,1);
 const eM=new B.ShaderMaterial("earth",sc,"earth",{attributes:["position"],uniforms:["worldViewProjection","h","lin","sun","tt","org"]});eM.backFaceCulling=false;eM.disableDepthWrite=true;
 const dome=B.MeshBuilder.CreateSphere("dome",{diameter:20,segments:24},sc);dome.material=eM;dome.isPickable=false;dome.alwaysSelectAsActiveMesh=true;dome.layerMask=own;
 /* a copy of the body that only the camera sees, and the empty booster that drops away */
 const only=[];const mine=m=>{m.layerMask=own;m.isPickable=false;only.push(m);return m};
 const bodyG=new B.TransformNode("bodyG",sc);{const c=(y,d,l,mat)=>{const m=mine(B.MeshBuilder.CreateCylinder("c",{diameter:d,height:l,tessellation:24},sc));m.position.y=y;m.material=M[mat];m.parent=bodyG};c(.62,.24,.85,"white");c(.75,.246,.12,"blue");c(.15,.12,.12,"dgrey");for(let i=0;i<4;i++){const n=new B.TransformNode("n",sc);n.parent=bodyG;n.rotation.y=i*Math.PI/2+.785;const m=mine(rbox(B,sc,.16,.28,.02,.006));m.position.set(.18,.22,0);m.material=M.red;m.parent=n}}
 const boost=new B.TransformNode("boost",sc);{const m=mine(B.MeshBuilder.CreateCylinder("c",{diameter:.24,height:.8,tessellation:24},sc));m.material=M.white;m.parent=boost;const q=mine(B.MeshBuilder.CreateCylinder("c",{diameterTop:.2,diameterBottom:.13,height:.12,tessellation:20},sc));q.position.y=-.45;q.material=M.dgrey;q.parent=boost;for(let i=0;i<4;i++){const f=mine(rbox(B,sc,.4,.24,.02,.004));f.rotation.y=i*Math.PI/4;f.position.y=-.3;f.material=M.red;f.parent=boost}}boost.setEnabled(false);
 /* flame and smoke trail seen from the ground */
 const flM=new B.StandardMaterial("fl",sc);flM.disableLighting=true;flM.diffuseColor=B.Color3.Black();flM.emissiveColor=new B.Color3(3,1.5,.35);flM.alpha=.9;const flame=B.MeshBuilder.CreateCylinder("fl",{diameterTop:.13,diameterBottom:.01,height:1,tessellation:14},sc);flame.material=flM;flame.parent=rk;flame.position.y=-.4;flame.isPickable=false;flame.setEnabled(false);
 const trM=new B.StandardMaterial("tr",sc);trM.disableLighting=true;trM.diffuseColor=B.Color3.Black();trM.emissiveColor=new B.Color3(.86,.86,.85);trM.alpha=0;trM.disableDepthWrite=true;trM.backFaceCulling=false;{const t=new B.DynamicTexture("trt",{width:64,height:256},sc,true),g=t.getContext(),R=rngOf(5);for(let i=0;i<170;i++){const y=R()*256,x=32+(R()-.5)*18,q=5+R()*9,c=g.createRadialGradient(x,y,0,x,y,q);c.addColorStop(0,"#ffffff70");c.addColorStop(1,"#ffffff00");g.fillStyle=c;g.fillRect(0,0,64,256)}t.update();t.hasAlpha=true;t.wrapU=0;trM.opacityTexture=t}
 const trail=B.MeshBuilder.CreatePlane("tr",{width:1.5,height:1},sc);trail.billboardMode=2;trail.material=trM;trail.isPickable=false;trail.setEnabled(false);let trA=0,trH=0;
 /* ---- table and laptop ---- */
 const TX=-6.45,TZ=8.35,tb=grp(TX,-.1,TZ);box(tb,0,.78,0,1.0,.04,.55,"pine",.008);for(const a of[-.44,.44])for(const b of[-.22,.22])box(tb,a,.38,b,.05,.76,.05,"walnut",.006);SOL.push({b:[TX-.5,-.1,TZ-.28,TX+.5,.72,TZ+.28],tag:"stuff",wire:true,walk:true,ray:true});
 const lap=grp(0,.8,.02,tb);box(lap,0,.012,-.05,.62,.02,.38,"dsteel",.008);box(lap,0,.024,-.01,.54,.004,.17,"black",.002);for(let r=0;r<4;r++)for(let c=0;c<11;c++)box(lap,-.24+c*.048,.028,-.07+r*.04,.038,.006,.03,"dgrey",.002);box(lap,0,.023,-.17,.15,.003,.08,"grey",.002);
 const lid=grp(0,.02,.14,lap);lid.rotation.x=.2;box(lid,0,.225,.012,.64,.44,.016,"dsteel",.008);box(lid,0,.225,.003,.61,.405,.006,"black",.003);
 const tel=new B.DynamicTexture("tel",{width:192,height:384},sc,false),tg=tel.getContext();
 const mats=[rt,tel].map((t,i)=>{const m=new B.ShaderMaterial("scr"+i,sc,"screen",{attributes:["position","uv"],uniforms:["worldViewProjection","gam","on","tt"],samplers:["t"]});m.setTexture("t",t);m.setFloat("gam",0).setFloat("on",1).setFloat("tt",0);m.backFaceCulling=false;return m});
 const SCR=[];const screen=(par,w,hh,group)=>{const vw=w*.72,g=new B.TransformNode("sg",sc);g.parent=par;const a=B.MeshBuilder.CreatePlane("v",{width:vw,height:hh},sc),b=B.MeshBuilder.CreatePlane("v",{width:w-vw,height:hh},sc);a.position.x=-(w-vw)/2;b.position.x=vw/2;[a,b].forEach((m,i)=>{m.material=mats[i];m.parent=g;m.isPickable=false;m.renderingGroupId=group;SCR.push(m)});return g};
 const lapS=screen(lid,.585,.38,0);lapS.position.set(0,.225,-.002);const hudS=screen(cam3,1,.5,2);hudS.setEnabled(false);
 /* a cable tells you it is the ground station */
 {const m=B.MeshBuilder.CreateTube("cb",{path:B.Curve3.CreateCatmullRomSpline([V(TX+.3,.72,TZ+.1),V(TX+.52,.3,TZ+.3),V(TX+.45,-.08,TZ+.6),V(-6,-.08,10),V(PX+.1,-.05,PZ-.55)],8).getPoints(),radius:.009,tessellation:6},sc);put(m,"black",null)}
 /* ---- flight ---- */
 let rs="pad",t=0,h=0,spd=0,big=0,show=0,beat=9,said=0,hot=false,idle=22,tw=0,list0=null,spin=0,sepT=-1,landT=0,top=0;const lines=[];
 const ease=x=>1-Math.pow(1-x,1.35);
 const lift=t=>t<2?4.5*t*t:18*Math.exp(Math.log(TOP/18)*ease(Math.min(1,(t-2)/(UP-2))));
 const call=(id,vis)=>{if(vis)toast(COACH[id],3000);say(COACH[id])};
 function near0(){/* what the camera sees while it is still low: the yard without its flat lawn, which the big ground replaces */
  const skip=new Set([M.grass,M.far,M.puddle]);return[dome,...only,...sc.meshes.filter(m=>m.isEnabled()&&m.isVisible&&m.material&&!skip.has(m.material)&&!only.includes(m)&&!SCR.includes(m)&&m!==dome&&!["sky","tuft","rn","pf","fl","tr","hl"].includes(m.name)&&!m.isDescendantOf(rk))]}
 const far=[dome,...only];
 function launch(){if(rs!=="pad"||hot)return false;TOP=reach(bats)[0];top=0;rs="count";t=0;beat=4;said=0;hot=true;big=1;show=1;return true}
 function reset(){rs="pad";t=0;h=0;spd=0;hot=false;show=0;big=0;sepT=-1;top=0;boost.setEnabled(false);chute.setEnabled(false);flame.setEnabled(false);trail.setEnabled(false);trA=0;rk.position.set(0,.1,0);rk.scaling.setAll(1);rk.rotation.z=0;list0=null}
 const ft=v=>{const f=v*3.281;return f<10560?Math.round(f).toLocaleString("en-US")+" ft":f<52800?(f/5280).toFixed(1)+" miles":Math.round(f/5280).toLocaleString("en-US")+" mi"};
 function telemetry(now){const g=tg,W=192,H=384;g.fillStyle="#0b1410";g.fillRect(0,0,W,H);const T=(s,x,y,z,c,a="left",w="600")=>{g.font=`${w} ${z}px system-ui,sans-serif`;g.textAlign=a;g.fillStyle=c;g.fillText(s,x,y)};
  const st=rs==="pad"?(landT>now?"LANDED":"READY"):rs==="count"?"COUNTDOWN":rs==="up"?(t<2.5?"LIFTOFF":h>=SPACE*.98?"SPACE":sepT>=0?"STAGE 2":"STAGE 1"):rs==="hang"?(h>=SPACE*.98?"SPACE":"TOP"):rs==="down"?"COMING HOME":"PARACHUTE";
  g.fillStyle=rs==="pad"?"#1f5f3a":rs==="count"?"#8a5a10":"#8f2a20";g.fillRect(0,0,W,46);T(st,W/2,32,st.length>10?22:25,"#fff","center","700");
  if(rs==="count"){T(String(Math.max(1,Math.ceil(3.2-t))),W/2,190,120,"#ffd65a","center","700")}else if(rs==="pad"&&landT<=now){T("BATTERIES",12,78,19,"#7fc9a0");T(String(bats),12,122,44,"#ffd65a");T("SHOULD REACH",12,156,17,"#7fc9a0");T(reach(bats)[1],12,182,18,"#fff");T(ft(reach(bats)[0]),12,206,20,"#cfe");if(top>0){T("LAST TIME",12,240,16,"#7fc9a0");T(ft(top),104,240,17,"#ffd65a")}}else{T("HEIGHT",12,78,19,"#7fc9a0");T(ft(rs==="pad"?0:h),12,112,h>9000&&h*3.281<10560?28:32,"#fff");T("SPEED",12,150,19,"#7fc9a0");T(Math.round(spd).toLocaleString("en-US"),12,184,32,"#fff");T("mph",12,206,18,"#cfe");
   if(top>0&&(rs==="pad"||rs==="down"||rs==="chute")){T("HIGHEST",12,240,17,"#7fc9a0");T(ft(top),100,240,17,"#ffd65a")}}
  /* how high, drawn as a ladder up to space */
  const y0=372,y1=262,x=24,frac=v=>Math.max(0,Math.min(1,Math.log(1+v/10)/Math.log(1+Math.max(SPACE,TOP)/10)));g.strokeStyle="#4a7a60";g.lineWidth=3;g.beginPath();g.moveTo(x,y0);g.lineTo(x,y1);g.stroke();for(const[v,n]of[...(TOP>SPACE?[[TOP,ft(TOP)]]:[]),[SPACE,"Space"],[11000,"Jets"],[2300,"Clouds"],[8,"Barn"]]){const y=y0-(y0-y1)*frac(v);g.beginPath();g.moveTo(x-7,y);g.lineTo(x+7,y);g.stroke();T(n,x+34,y+6,16,"#a9d8bd")}const y=y0-(y0-y1)*frac(h);g.fillStyle="#ff6a4a";g.beginPath();g.moveTo(x+12,y);g.lineTo(x+28,y-9);g.lineTo(x+28,y+9);g.fill();tel.update()}
 function tick(dt,now,heat,nb){if(rs==="pad"){if(nb!==bats)tw=0;bats=nb}let ev=null;const p0=h;if(!heat)hot=rs!=="pad"&&hot;
  if(rs==="count"){t+=dt;const n=Math.ceil(3.2-t);if(n<beat){beat=n;ping(n>0?880:1320,0,n>0?.12:.4,"square",.09)}if(!said){said=1;call("count")}if(Math.random()<.5)X.puff(PX,.05,PZ,1);if(t>=3.2){rs="up";t=0;said=0;trail.setEnabled(true);trA=.55;list0=near0();for(let i=0;i<30;i++)ping(48+Math.random()*50,i*.12,.35,"sawtooth",.07*(1-i/34))}}
  else if(rs==="up"){t+=dt;h=lift(t);if(t<1.6)X.puff(PX+(Math.random()-.5)*1.4,.1,PZ+(Math.random()-.5)*1.4,2);if(h<110)X.puff(PX,h-.1,PZ,2);if(sepT<0&&h>700&&TOP>5000){sepT=0;ping(160,0,.25,"square",.12);ping(90,.05,.4,"sawtooth",.1);call("stage")}if(t>=UP){rs="hang";t=0}if(said<1&&h>=SPACE*.98){said=1;call("space")}}
  else if(rs==="hang"){t+=dt;h=TOP*(1+.004*Math.sin(t/HANG*Math.PI));if(t>HANG){rs="down";t=0;said=0}}
  else if(rs==="down"){t+=dt;const x=Math.min(1,t/DN);h=Math.exp(Math.log(TOP)+(Math.log(62)-Math.log(TOP))*Math.pow(x,1.35));if(x>=1){rs="chute";t=0;chute.setEnabled(true);list0=near0();call("home");ping(200,0,.2,"triangle",.12)}}
  else if(rs==="chute"){t+=dt;h=Math.max(0,h-dt*(4.2+46*Math.exp(-t*1.25)));if(h<=0){rs="pad";t=0;landT=now+9000;chute.setEnabled(false);ev="landed";ping(120,0,.15,"square",.1);X.puff(PX,.1,PZ,5)}}
  top=Math.max(top,h);const v=Math.abs(h-p0)/Math.max(dt,1e-4)*2.237;spd+=((rs==="hang"||rs==="pad"?0:v/(1+v/3900))-spd)*Math.min(1,dt*5);
  const fly=rs!=="pad"&&rs!=="count";
  /* seen from the yard: it shrinks to a dot when it is far away */
  const y=Math.min(h,128);rk.position.y=.1+y;rk.scaling.setAll(h>128?Math.max(.02,128/h):1);chute.rotation.z=Math.sin(now/500)*.08;rk.rotation.z=rs==="chute"?Math.sin(now/600)*.1:0;rk.setEnabled(h<9000);
  flame.setEnabled(rs==="up"&&t<11);flame.scaling.set(1,.9+Math.random()*.5,1);
  if(rs==="up")trH=Math.min(h,128);if(trA>0){if(rs!=="up"||h>4000)trA=Math.max(0,trA-dt*.05);trail.scaling.set(1+(.55-trA)*4,Math.max(.1,trH),1);trM.opacityTexture.vScale=Math.max(1,trH/14);trail.position.set(PX,trH/2,PZ);trM.alpha=Math.min(1,trA*1.7);if(trA<=0)trail.setEnabled(false)}
  /* the camera on its side */
  const me=cam3.position,close=Math.hypot(me.x-TX,me.z-TZ)<9,want=fly||show||close&&++idle%24===0;const id=sc.customRenderTargets.indexOf(rt);if(want&&id<0)sc.customRenderTargets.push(rt);if(!want&&id>=0)sc.customRenderTargets.splice(id,1);
  if(sepT>=0){sepT+=dt;const on=sepT<3.5&&rs==="up";boost.setEnabled(on)}else boost.setEnabled(false);
  if(want||close){const y2=Math.min(h,320)+1.0,up=Math.min(1,Math.max(0,Math.log((h+1)/2500)/Math.log(SPACE/2500)));spin+=dt*(h>400?.1:0);const yaw=2.45+spin,pitch=rs==="pad"||rs==="count"?.1:rs==="chute"?.1+1.02*Math.min(1,h/14):Math.max(1.12-(1.12-.3)*up*up*(3-2*up),h>60000?Math.acos(6371000/(6371000+h))+.13:0)*(rs==="up"&&t<1.8?.1+.9*t/1.8:1);
   const ox=Math.cos(yaw)*.23,oz=-Math.sin(yaw)*.23;rcam.position.set(PX+ox,PY+y2,PZ+oz);rcam.rotation.set(pitch+(rs==="up"?(Math.random()-.5)*.012*Math.max(0,1-t/9):0),yaw,rs==="chute"?Math.sin(now/700)*.1:Math.sin(now/2600)*.03);bodyG.position.set(PX,PY+y2-1.0,PZ);bodyG.rotation.y=spin;dome.position.copyFrom(rcam.position);
   if(boost.isEnabled()){const d=.9+2.6*sepT*sepT,cy=Math.cos(pitch);boost.position.set(rcam.position.x+Math.sin(yaw)*cy*d-ox*.4*sepT,rcam.position.y-Math.sin(pitch)*d,rcam.position.z+Math.cos(yaw)*cy*d);boost.rotation.set(sepT*1.1,sepT*.6,sepT*.8)}
   const L=sc.imageProcessingConfiguration.applyByPostProcess?1:0,tm=X.time();eM.setFloat("h",Math.max(1.5,h+1)).setFloat("lin",L).setFloat("sun",tm==="day"?1:tm==="eve"?.5:0).setFloat("tt",now/1000%1000).setVector2("org",new B.Vector2(ox,oz));
   rt.renderList=h<300?(list0||(list0=near0())):far;mats[0].setFloat("on",1);mats[1].setFloat("gam",L);if(now>tw||now<tw-2000){tw=now+(fly||rs==="count"?110:600);telemetry(now)}}
  if(!fly&&rs==="pad"&&now>landT&&idle%240===0)list0=null;
  if(rs==="pad"&&landT&&now>landT){landT=0;if(show)show=0}
  return{ev,shadow:fly&&h<45,fly}}
 /* ---- the big picture on your own screen ---- */
 let R=null;function hud(oc,w,hh,now){if(!show){hudS.setEnabled(false);R=null;return}
  const top0=$("hud3").getBoundingClientRect().bottom-$("walk").getBoundingClientRect().top+10,W=Math.min(big?w-24:w*.56,big?Math.min(620,hh*.95):300),Hh=W/2,x=w-W-12,y=Math.min(top0,hh-Hh-20);R=[x,y,W,Hh];
  const d=.3,ph=Math.tan(cam3.fov/2)*d*2/hh;hudS.setEnabled(true);hudS.scaling.setAll(W*ph);hudS.position.set((x+W/2-w/2)*ph,(hh/2-y-Hh/2)*ph,d);
  oc.clearRect(x-8,y-8,W+16,Hh+16);oc.lineJoin="round";oc.lineWidth=8;oc.strokeStyle="#22262b";oc.strokeRect(x-3,y-3,W+6,Hh+6);oc.lineWidth=1.5;oc.strokeStyle="#6b737c";oc.strokeRect(x-7,y-7,W+14,Hh+14);
  if(Math.floor(now/600)%2){oc.fillStyle="#ff3b30";oc.beginPath();oc.arc(x+15,y+15,5,0,7);oc.fill()}oc.font="600 12px system-ui,sans-serif";oc.textAlign="left";oc.textBaseline="middle";oc.lineWidth=3;oc.strokeStyle="#000a";oc.strokeText("ROCKET CAMERA",x+26,y+15);oc.fillStyle="#fff";oc.fillText("ROCKET CAMERA",x+26,y+15);const s=big?"Tap to make it small":"Tap to make it big";if(rs==="pad"){oc.textAlign="center";oc.strokeText(big?"Tap to close":s,x+W*.36,y+Hh-14);oc.fillText(big?"Tap to close":s,x+W*.36,y+Hh-14)}}
 const lapAt=[TX,1.0,TZ+.1];
 function tap(sx,sy,sp2,o){if(R&&sx>R[0]&&sx<R[0]+R[2]&&sy>R[1]&&sy<R[1]+R[3]){if(rs==="pad"&&big){show=0;big=0}else big=big?0:1;return true}
  const z=sp2(lapAt),D=V3.dist(lapAt,o);if(z&&D<8&&Math.hypot(z[0]-sx,z[1]-sy)<Math.max(34,150/D)){show=1;big=1;landT=0;return true}return false}
 /* a detonator set right on the cord, or by the pad, can light it by itself */
 const CORD=[[-7.45,1.28,9.95],[-7.3,.6,9.8],[-7.1,.1,9.95],[-6.8,-.05,10.4],[-6.55,0,10.9],[-6.35,.12,11.2]];
 const onCord=p=>Math.hypot(p[0]-PX,p[2]-PZ)<1.15&&p[1]<1.6||CORD.some((a,i)=>i&&[0,.25,.5,.75,1].some(u=>V3.dist(p,a.map((c,k)=>CORD[i-1][k]+(c-CORD[i-1][k])*u))<.42));
 return{onCord,get top(){return top},tick,launch,reset,hud,tap,lapAt,rt,get rs(){return rs},get h(){return h},get show(){return show},set show(v){show=v}}}
