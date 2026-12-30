/* ===== snow, glitter and confetti indoors: fans whirl it around the room, it settles when they stop, and heat melts snow into a puddle ===== */
function makeSnow(X){const{B,sc,M}=X,boxes=new Map();let pool=null,fr=[],hot=[];
 /* puddles that melted snow makes. Pumps, sensors and batteries treat them like any other puddle */
 function puddles(){if(pool)return pool;const PU=X.toys().PU;pool=[];for(let i=0;i<5;i++){const m=B.MeshBuilder.CreateDisc("mp",{radius:1,tessellation:48},sc),p=m.getVerticesData("position");for(let q=0;q<p.length;q+=3){const a=Math.atan2(p[q+1],p[q]),k=1+.12*Math.sin(a*3+i)+.07*Math.sin(a*5+2*i);p[q]*=k;p[q+1]*=k}m.setVerticesData("position",p);m.rotation.x=Math.PI/2;m.material=M.puddle;m.isPickable=false;m.receiveShadows=true;m.setEnabled(false);const u={x:0,z:0,r:.8,m,lev:0,i:90+i,on:false,sm:1,y:.02};PU.push(u);pool.push(u)}return pool}
 function water(d){const L=puddles(),b=d.bx,near=(q,m)=>Math.hypot(q.x-d.p[0],q.z-d.p[2])<m;let u=L.find(q=>q.lev>0&&near(q,1.7));if(!u){u=L.find(q=>q.lev<=.02);if(u){const cl=(v,a,c)=>c-a<1.7?(a+c)/2:Math.max(a+.85,Math.min(c-.85,v));u.x=b?cl(d.p[0],b[0],b[2]):d.p[0];u.z=b?cl(d.p[2],b[1],b[3]):d.p[2];u.y=b?b.f+.02:-.082;u.m.position.set(u.x,u.y,u.z)}else u=L.reduce((a,q)=>Math.hypot(q.x-d.p[0],q.z-d.p[2])<Math.hypot(a.x-d.p[0],a.z-d.p[2])?q:a)}u.lev=Math.min(1,Math.max(u.lev,.04)+.011)}
 return{
  /* the room a spot is in, shared by everything in that room */
  box(q,edges){const e=edges(q);if(!e)return null;const k=e.map(v=>v.toFixed(2)).join();let b=boxes.get(k);if(!b){b=e.slice();b.f=Math.abs(e[0])<6.3&&Math.abs(e[1])<5.3||X.toys().SM.room(q[0],q[2])>=0?0:-.085;b.h=new Map();b.t=0;boxes.set(k,b)}return b},
  frame(ps,fans,now,cast){this.cast=cast;boxes.forEach(b=>{b.w=0;b.hot=0;if(now-b.t>12000){b.t=now;b.h.clear()}for(const f of fans)if(f.a[0]>b[0]-.3&&f.a[0]<b[2]+.3&&f.a[2]>b[1]-.3&&f.a[2]<b[3]+.3)b.w+=f.w});hot=ps.filter(p=>p.type==="heater"&&power(p)>.3).map(p=>{const q=(p.host||p).pos,w=Math.min(8,power(p));boxes.forEach(b=>{if(q[0]>b[0]-.3&&q[0]<b[2]+.3&&q[2]>b[1]-.3&&q[2]<b[3]+.3)b.hot+=w});return{q,w}})},
  /* true when the flake has melted away */
  melt(d,dt){if(!hot.length)return false;let m=d.bx?d.bx.hot*.035:0;for(const h of hot){const L=Math.hypot(d.p[0]-h.q[0],d.p[2]-h.q[2]),R=1.5+.12*h.w;if(L<R&&Math.abs(d.p[1]-h.q[1])<2.3)m+=(1-L/R)*(.35+.25*h.w)}if(!m)return false;d.mt=(d.mt||0)+m*dt;const lim=.6+(d.a%1)*.9;if(d.mt>lim*.6)d.sz=Math.max(.25,1-(d.mt-lim*.6)/(lim*.4));if(d.mt<lim)return false;water(d);return true},
  top(b,x,z){const i=Math.round(x/.28),j=Math.round(z/.28),k=i*1000+j;let v=b.h.get(k);if(v===undefined){const h=this.cast&&this.cast([i*.28,2.15,j*.28],[0,-1,0]);v=h&&h.p?Math.max(b.f,h.p[1]):b.f;b.h.set(k,v)}return v},
  step(d,dt,now){const b=d.bx,W=b.w||0,p=d.p,v=d.v,h1=(d.a*7.13)%1,h2=(d.a*3.71)%1;
   if(W>.2){if(d.rest){if(Math.random()>dt*(.5+W*.8))return;d.rest=false;v[0]=v[2]=0;v[1]=.8+Math.min(2,W*.3)}
    const cx=(b[0]+b[2])/2,cz=(b[1]+b[3])/2,hx=(b[2]-b[0])/2-.2,hz=(b[3]-b[1])/2-.2,u=(p[0]-cx)/hx,w=(p[2]-cz)/hz,r=Math.hypot(u,w)||.01,vt=Math.min(5.5,1+W*.62)*(.75+.5*h1);let tx=-w*hx,tz=u*hz;const tl=Math.hypot(tx,tz)||1;const rd=.22+.72*h1+.07*Math.sin(now/900+d.a*5),pull=(rd-r)*2.2;
    const hd=b.f+.2+h2*Math.min(2.05,.75+W*.36)+.22*Math.sin(now/620+d.a*3),k=Math.min(1,dt*2.6);
    v[0]+=(tx/tl*vt+u/r*pull*hx*.5-v[0])*k+(Math.random()-.5)*dt*5;v[2]+=(tz/tl*vt+w/r*pull*hz*.5-v[2])*k+(Math.random()-.5)*dt*5;v[1]+=((hd-p[1])*1.8-v[1])*k+(Math.random()-.5)*dt*4}
   else{if(d.rest)return;v[1]-=3.2*dt;v[0]*=1-Math.min(1,dt*1.3);v[2]*=1-Math.min(1,dt*1.3);if(v[1]<-.7)v[1]=-.7;p[0]+=Math.sin(now/260+d.a)*.3*dt;p[2]+=Math.cos(now/310+d.a)*.3*dt}
   for(let k=0;k<3;k++)p[k]+=v[k]*dt;
   if(p[0]<b[0]+.05){p[0]=b[0]+.05;v[0]=Math.abs(v[0])*.4}if(p[0]>b[2]-.05){p[0]=b[2]-.05;v[0]=-Math.abs(v[0])*.4}if(p[2]<b[1]+.05){p[2]=b[1]+.05;v[2]=Math.abs(v[2])*.4}if(p[2]>b[3]-.05){p[2]=b[3]-.05;v[2]=-Math.abs(v[2])*.4}if(p[1]>2.6){p[1]=2.6;v[1]=-.2}
   if(v[1]<=0){let g=this.top(b,p[0],p[2]);if(p[1]<g-.22)g=b.f;if(p[1]<=g+.012){p[1]=g+.012+h2*.012;if(W<=.2){v[0]=v[1]=v[2]=0;d.rest=true}else v[1]=.6}}},
  wet(q,e){water({p:q,bx:e?this.box(q,()=>e):null})},
  get pool(){return pool||[]}}}
