/* ===== rovers that drive their program around the yard, and smoke that fills whole rooms ===== */
function makeRovers(X,{grp,box,rod,put}){
 const{B,sc,M,cam3,redo,SOL}=X,V=(x,y,z)=>new B.Vector3(x,y,z),INKS=[null,"#e0352b","#2f6fe0","#ffd02e","#f6f4ee"];
 const inkM=INKS.map((h,i)=>{if(!h)return null;const m=new B.StandardMaterial("ink"+i,sc);m.diffuseColor=B.Color3.FromHexString(h);m.emissiveColor=m.diffuseColor.scale(.45);m.specularColor=B.Color3.Black();m.zOffset=-3;return m});
 const dots=[];let di=0;const flag=grp(0,-9,0);rod(flag,0,.6,0,.03,1.2,"white");{const m=box(flag,.2,1.02,0,.38,.26,.02,"red",.004)}rod(flag,0,.01,0,.6,.02,"yellow","y",undefined,28);let goal=null;
 const gy=(x,z)=>Math.abs(x)<6.2&&Math.abs(z)<5.2?0:x>-2.1&&x<.05&&z<-5.1&&z>-6.4?-.02:x>4.2&&x<5.75&&z>5&&z<6.2?-.02:x>9.1&&x<10.5?-.02:-.1;
 const open=(x,z,me)=>Math.abs(x)<22&&Math.abs(z)<22&&!SOL.some(s=>s.walk&&s.b[4]>.12&&s.b[1]<.3&&x>s.b[0]-.2&&x<s.b[3]+.2&&z>s.b[2]-.2&&z<s.b[5]+.2)&&!(x>9&&x<10.6&&!(z>.2&&z<1.4&&X.T().S.bridge>.98))&&!X.T().block(x,z)&&!X.parts().some(p=>p!==me&&p.type==="rover"&&Math.hypot(p.pos[0]-x,p.pos[2]-z)<.4);
 const line=(p,ink)=>{let m=dots[di];if(!m){m=B.MeshBuilder.CreateGround("ink",{width:.05,height:.1},sc);m.isPickable=false;dots.push(m)}di=(di+1)%900;m.setEnabled(true);m.material=inkM[ink];m.position.set(p.pos[0],gy(p.pos[0],p.pos[2])+.012,p.pos[2]);m.rotation.y=p.hd||0};
 function wipe(){dots.forEach(m=>m.setEnabled(false))}
 function tick(dt,now,mv){let win=false,sh=false;X.parts().forEach(p=>{if(p.type!=="rover")return;const r=p.run;let f=0,t=0;p.hd=p.hd||0;
   const ax=p.pos[0]+Math.sin(p.hd)*.62,az=p.pos[2]+Math.cos(p.hd)*.62;if(r)r.ahead=!open(ax,az,p);
   if(p.hand){f=mv[1];t=mv[0]}else if(p.on&&r&&r.act){if(r.act.t==="fwd"){const s=Math.min(Math.abs(r.act.left),dt*1.1);f=Math.sign(r.act.left)*s/dt/1.1;r.act.left-=Math.sign(r.act.left)*s;if(Math.abs(r.act.left)<.001)r.act=null}else if(r.act.t==="turn"){const s=Math.min(Math.abs(r.act.left),dt*150);t=Math.sign(r.act.left)*s/dt/150;r.act.left-=Math.sign(r.act.left)*s;if(Math.abs(r.act.left)<.01){r.act=null;p.hd+=t*dt*150*Math.PI/180;t=0;sh=true;const q=p.hd*180/Math.PI;if(Math.abs(q-Math.round(q))<.02)p.hd=Math.round(q)*Math.PI/180}}}
   if(t){p.hd+=t*dt*150*Math.PI/180;p.odo=(p.odo||0)+Math.abs(t)*dt*.3;sh=true}
   if(f){const x=p.pos[0]+Math.sin(p.hd)*f*dt*1.1,z=p.pos[2]+Math.cos(p.hd)*f*dt*1.1;if(open(x,z,p)){p.pos=[x,gy(x,z),z];p.odo=(p.odo||0)+f*dt*1.1;sh=true;const ink=p.hand?(r&&r.ink)||0:r?r.ink:0;p.ld=(p.ld||0)+Math.abs(f)*dt*1.1;if(ink&&p.ld>.085){p.ld=0;line(p,ink)}if(Math.random()<dt*5)ping(130+Math.random()*30,0,.05,"triangle",.025)}else if(r&&r.act&&r.act.t==="fwd"){r.act=null;r.wait=.25;ping(180,0,.09,"square",.05)}}
   p.nrm=[0,1,0];X.poseRover(p);
   if(goal&&Math.hypot(p.pos[0]-goal[0],p.pos[2]-goal[1])<.45&&!p.hand)win=true});
  return{sh,win}}
 return{tick,wipe,setGoal(g){goal=g;flag.position.set(g?g[0]:0,g?-.1:-9,g?g[1]:0)}}}

function makeSmoke(X){
 const{B,sc}=X,RM=[["living room",-6,-5,1.43,-.07,[-1,1.4,-5.6]],["kitchen",1.57,-5,6,-.07,[3.8,1.5,-5.7]],["bedroom",-6,.07,-.07,5,[-3.2,1.5,5.7]],["workshop",.07,.07,6,5,[4.95,1.4,5.7]]],JOIN=[[0,1],[0,2],[0,3],[1,3]];
 const lv=[0,0,0,0],flow=[0,0,0,0],was=[0,0,0,0];const tex=new B.DynamicTexture("smk",128,sc,true);{const g=tex.getContext(),R=rngOf(3);for(let i=0;i<26;i++){const x=64+(R()-.5)*56,y=64+(R()-.5)*56,r=14+R()*22,c=g.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,"#ffffff66");c.addColorStop(1,"#ffffff00");g.fillStyle=c;g.fillRect(0,0,128,128)}tex.update();tex.hasAlpha=true}
 const L=RM.map((r,k)=>{const m=new B.StandardMaterial("smk"+k,sc);m.disableLighting=true;m.diffuseColor=B.Color3.Black();m.emissiveColor=new B.Color3(.3+k*.012,.29+k*.012,.285+k*.012);m.opacityTexture=tex;m.disableDepthWrite=true;m.backFaceCulling=false;const R=rngOf(40+k),P=[];for(let i=0;i<(lean?10:16);i++){const q=B.MeshBuilder.CreatePlane("smk",{size:1.8+R()*1.6},sc);q.material=m;q.billboardMode=7;q.isPickable=false;q.setEnabled(false);P.push({q,b:[r[1]+.5+R()*(r[3]-r[1]-1),.35+R()*2,r[2]+.5+R()*(r[4]-r[2]-1)],s:R()*6,u:R()})}return{m,P}});
 const room=(x,z)=>RM.findIndex(r=>x>r[1]-.08&&x<r[3]+.08&&z>r[2]-.08&&z<r[4]+.08);let wind=0;
 return{lv,room,box:k=>RM[k].slice(1,5),fill(v=1){L.forEach((l,k)=>l.m.emissiveColor.set(.3+k*.012,.29+k*.012,.285+k*.012));lv.fill(v);was.fill(1);wind=0},clear(){lv.fill(0);was.fill(0)},at:p=>{const k=room(p[0],p[2]);return k<0?0:lv[k]},
  tick(dt,now){const fan=[0,0,0,0];X.parts().forEach(p=>{if(p.dead)return;const k=room(p.pos[0]+p.nrm[0]*.2,p.pos[2]+p.nrm[2]*.2);if(k<0)return;const w=power(p);if((p.type==="motor"||p.type==="bigfan")&&w>.2)fan[k]+=Math.min(1.2,w);if(p.type==="fogger"&&w>.15){{lv[k]=Math.min(1,lv[k]+dt*.12*Math.min(1.5,w)*(p.hot?2:1));const c=SMOKES[p.nm]||[.3,.29,.285],e=L[k].m.emissiveColor,q=Math.min(1,dt*.8);e.r+=(c[0]*.75-e.r)*q;e.g+=(c[1]*.75-e.g)*q;e.b+=(c[2]*.75-e.b)*q}was[k]=1;if(Math.random()<dt*7)X.puff(p.pos[0]+p.nrm[0]*.2,p.pos[1],p.pos[2]+p.nrm[2]*.2,1)}});
   JOIN.forEach(([a,b])=>{const d=(lv[a]-lv[b])*dt*.02;lv[a]-=d;lv[b]+=d});let done=false;
   lv.forEach((v,k)=>{if(fan[k]&&v>0){lv[k]=Math.max(0,v-dt*(.085*fan[k]*(.35+v)));if(Math.random()<dt*7)X.puff(...RM[k][5],1)}if(lv[k]<.035&&(fan[k]||lv[k]<.004))lv[k]=0;if(was[k]&&lv[k]<=0){was[k]=0;done=true;toast("The "+RM[k][0]+" is clear.",2200);ping(660+k*110,0,.2,"triangle",.1)}
    flow[k]+=dt*(fan[k]?.35:0);const r=RM[k],cx=X.cam3.position.x,cz=X.cam3.position.z,dx=Math.max(r[1]-cx,0,cx-r[3]),dz=Math.max(r[2]-cz,0,cz-r[4]),on=lv[k]>.02&&Math.hypot(dx,dz)<5,e=RM[k][5],l=L[k];l.m.alpha=Math.min(1,lv[k]*1.25)*.82;l.P.forEach(o=>{o.q.setEnabled(on);if(!on)return;const w=now/1000+o.s;let x=o.b[0]+Math.sin(w*.5)*.25,y=o.b[1]+Math.sin(w*.37)*.15,z=o.b[2]+Math.cos(w*.43)*.25;if(fan[k]||flow[k]){const u=(flow[k]*.6+o.u)%1,a=fan[k]?u*u:0;x+=(e[0]-x)*a;y+=(e[1]-y)*a*.6;z+=(e[2]-z)*a}o.q.position.set(x,y,z)})});
   return{done,all:lv.every(v=>v<=0)}}}}
