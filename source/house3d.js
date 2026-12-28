/* ===== the 3D house: walk, mount parts, run wires around real obstacles ===== */
let H3=null,hDone={};try{hDone=JSON.parse(localStorage.getItem("sc-h3done")||"{}")}catch(e){}
function loadBabylon(){return window.BABYLON?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/babylonjs@7.54.3/babylon.js";s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.append(s)})}
/* solid things: [x0,y0,z0,x1,y1,z1], tag, walk = blocks you, surf = parts can mount on it */
const SOL=[];let ROOMSET=[];
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],len:a=>Math.hypot(a[0],a[1],a[2]),dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
const axisOf=n=>n[0]?0:n[1]?1:2;
function frameOf(n){return n[1]>0?{r:[1,0,0],u:[0,0,1]}:n[1]<0?{r:[1,0,0],u:[0,0,-1]}:n[2]<0?{r:[1,0,0],u:[0,1,0]}:n[2]>0?{r:[-1,0,0],u:[0,1,0]}:n[0]>0?{r:[0,0,1],u:[0,1,0]}:{r:[0,0,-1],u:[0,1,0]}}
const LIFT=.03;
function pinAt3(p,t){const q=T[p.type].t[t],f=frameOf(p.nrm);return V3.add(V3.add(V3.add(p.pos,f.r,q[0]*G3),f.u,-q[1]*G3),p.nrm,LIFT)}
/* does the straight run a-b cut through something? returns its tag */
function segHit(a,b){let best=null,bt=2;for(const s of SOL){if(!s.wire)continue;const m=s.b;let t0=0,t1=1,ok=true;for(let k=0;k<3;k++){const d=b[k]-a[k],lo=m[k],hi=m[k+3];if(Math.abs(d)<1e-9){if(a[k]<=lo||a[k]>=hi){ok=false;break}}else{let u=(lo-a[k])/d,v=(hi-a[k])/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>=t1-1e-6){ok=false;break}}}if(ok&&t0<bt){bt=t0;best=s}}return best}
function pathBad(P){for(let i=0;i+1<P.length;i++){const s=segHit(P[i].p,P[i+1].p);if(s)return s.tag;const a=P[i],b=P[i+1];if(a.n[1]>0&&b.n[1]>0&&a.p[1]>0&&V3.dist(a.p,b.p)>1.1)return"floor"}return null}
/* lay a wire between two points on surfaces, folding at the corner between them */
function fold(A,C){const i=axisOf(A.n),k=axisOf(C.n);if(i===k)return null;const t=3-i-k,q=[0,0,0];q[i]=A.p[i];q[k]=C.p[k];const d1=Math.abs(A.p[k]-C.p[k]),d2=Math.abs(C.p[i]-A.p[i]);q[t]=A.p[t]+(C.p[t]-A.p[t])*(d1/(d1+d2||1));return[A,{p:q,n:A.n,c:1},{p:q.slice(),n:C.n,c:1},C]}
function layRun(A,C){
 const i=axisOf(A.n),same=axisOf(C.n)===i&&A.n[i]===C.n[i]&&Math.abs(A.p[i]-C.p[i])<.05;const tries=[];
 if(same)tries.push([A,C]);else{const f=fold(A,C);if(f)tries.push(f);
  if(A.p[1]>.0&&C.p[1]>0&&A.n[1]===0&&C.n[1]===0){const y=2.7-LIFT,o=.12,a={p:V3.add([A.p[0],y,A.p[2]],A.n,o),n:[0,-1,0]},c={p:V3.add([C.p[0],y,C.p[2]],C.n,o),n:[0,-1,0]},f1=fold(A,a),f2=fold(c,C);if(f1&&f2)tries.push([...f1,...f2])}}
 let why="wall";for(let n=0;n<tries.length;n++){const w=pathBad(tries[n]);if(!w)return{path:tries[n]};if(!n)why=w}return{why}}
const wlen=P=>{let L=0;for(let i=0;i+1<P.length;i++)L+=V3.dist(P[i].p,P[i+1].p);return L};
/* automatic wire finder over all wall, ceiling and ground faces */
let NAV=null;const GR=.2;
function buildNav(){
 const F=[];SOL.forEach(s=>{if(!s.surf)return;(s.faces||[]).forEach(n=>{const a=axisOf(n);F.push({n,a,c:(n[a]>0?s.b[a+3]:s.b[a])+n[a]*LIFT,b:s.b,s})})});
 const nodes=[],idx=new Map(),key=(f,i,j)=>f+"_"+i+"_"+j;
 F.forEach((f,fi)=>{const u=(f.a+1)%3,v=(f.a+2)%3;f.u=u;f.v=v;for(let i=Math.ceil((f.b[u]+.04)/GR);i*GR<f.b[u+3]-.03;i++)for(let j=Math.ceil((f.b[v]+.04)/GR);j*GR<f.b[v+3]-.03;j++){const p=[0,0,0];p[f.a]=f.c;p[u]=i*GR;p[v]=j*GR;if(f.s.tag==="ground"&&(Math.abs(p[0])>12||Math.abs(p[2])>12))continue;
  if(SOL.some(s=>s.wire&&p.every((c,k)=>c>s.b[k]-(s.tag==="wall"||s.tag==="ground"?0:.035)&&c<s.b[k+3]+(s.tag==="wall"||s.tag==="ground"?0:.035))))continue;idx.set(key(fi,i,j),nodes.length);nodes.push({p,n:f.n,f:fi,i,j,e:null})}});
 const link=(q)=>{if(q.e)return q.e;const f=F[q.f],e=[];for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=idx.get(key(q.f,q.i+di,q.j+dj));if(k!==undefined&&!segHit(q.p,nodes[k].p)){e.push([k,GR,null]);continue}
   const d=[0,0,0];d[f.u]=di;d[f.v]=dj;
   F.forEach((g,gi)=>{if(k===undefined&&g.a===axisOf(d)&&g.n[g.a]===-d[g.a]||k===undefined&&g.a===f.a&&g.n[g.a]===f.n[f.a]&&gi!==q.f&&Math.abs(g.c-f.c)<.001){
     if(g.a===f.a){const h=idx.get(key(gi,q.i+di,q.j+dj));if(h!==undefined&&!segHit(q.p,nodes[h].p))e.push([h,GR,null]);return}
     const gap=(g.c-q.p[g.a])*d[g.a];if(gap<-.01||gap>GR*(g.s.tag==="ground"?1.6:1.15))return;
     const t=3-f.a-g.a;let ga=Math.round((f.c+f.n[f.a]*.02)/GR);for(let z=0;z<3;z++){const co=(ga+z*f.n[f.a])*GR;if((co-f.c)*f.n[f.a]<.005)continue;const ij=g.u===t?[Math.round(q.p[t]/GR),ga+z*f.n[f.a]]:[ga+z*f.n[f.a],Math.round(q.p[t]/GR)];const h=idx.get(key(gi,ij[0],ij[1]));if(h!==undefined){const path=fold(q,nodes[h]);if(path&&!pathBad(path)){e.push([h,wlen(path)+.05,path]);return}}}}})}
  /* drill straight through the wall */
  if(f.s.tag==="wall"&&f.n[1]===0)F.forEach((g,gi)=>{if(g.a===f.a&&g.n[g.a]===-f.n[f.a]&&(f.c-g.c)*f.n[f.a]>0&&Math.abs(f.c-g.c)<.36){const h=idx.get(key(gi,q.i,q.j));if(h!==undefined&&Math.min(q.p[1],2.7)>.2)e.push([h,1.6,"hole"])}});
  return q.e=e};
 NAV={nodes,link}}
function autoWire(A,C){if(!NAV)buildNav();const{nodes,link}=NAV;
 const near=E=>{const a=axisOf(E.n),r=[];nodes.forEach((q,k)=>{if(q.n[a]===E.n[a]&&Math.abs(q.p[a]-E.p[a])<.03){const d=V3.dist(q.p,E.p);if(d<.42&&!segHit(E.p,q.p))r.push([k,d])}});return r.sort((x,y)=>x[1]-y[1]).slice(0,9)};
 const s=near(A),g=new Map(near(C));if(!s.length||!g.size)return null;
 const D=new Map(),from=new Map(),heap=[];const push=(f,k)=>{heap.push([f,k]);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[i][0]<=heap[c][0])break;[heap[i],heap[c]]=[heap[c],heap[i]];i=c}}return t};
 const H=k=>V3.dist(nodes[k].p,C.p)*.98;s.forEach(([k,d])=>{D.set(k,d*1.3);push(d*1.3+H(k),k)});const shut=new Set();let end=null;
 while(heap.length){const[,k]=pop();if(shut.has(k))continue;shut.add(k);if(g.has(k)){end=k;break}const q=nodes[k],fr=from.get(k);for(const[h,w,via]of link(q)){if(shut.has(h))continue;let c=w;const m=nodes[h];if(m.n[1]>0&&m.p[1]>0)c*=5;if(fr&&!via&&!fr.via){const a=nodes[fr.k];if(Math.abs((m.p[0]-q.p[0])-(q.p[0]-a.p[0]))+Math.abs((m.p[1]-q.p[1])-(q.p[1]-a.p[1]))+Math.abs((m.p[2]-q.p[2])-(q.p[2]-a.p[2]))>.01)c+=.12}
   const n=D.get(k)+c;if(n<(D.get(h)??1e9)){D.set(h,n);from.set(h,{k,via});push(n+H(h),h)}}}
 if(end===null)return null;const steps=[];for(let k=end;k!==undefined;){const f=from.get(k);steps.unshift({k,via:f&&f.via});k=f?f.k:undefined}
 let P=[A];const holes=[];steps.forEach((st,i)=>{const q=nodes[st.k];if(st.via==="hole"){const a=nodes[steps[i-1].k];holes.push({a:{p:a.p,n:a.n},b:{p:q.p,n:q.n}});P.push({p:a.p,n:a.n,h:1},{p:q.p,n:q.n,h:1})}else if(st.via)P.push(...st.via.slice(1));else P.push({p:q.p,n:q.n})});P.push(C);
 /* drop points in the middle of straight runs, and square off the first and last bit */
 const tidy=()=>{for(let i=1;i+1<P.length;){const a=P[i-1],b=P[i],c=P[i+1];if(!b.h&&a.n.join()===b.n.join()&&b.n.join()===c.n.join()&&V3.dist(a.p,b.p)+V3.dist(b.p,c.p)-V3.dist(a.p,c.p)<.0005||V3.dist(b.p,c.p)<.001&&!b.h&&!b.c)P.splice(i,1);else i++}};tidy();
 for(const e of[0,1]){if(e)P.reverse();if(P.length>2&&P[0].n.join()===P[1].n.join()){const a=axisOf(P[0].n),u=(a+1)%3,v=(a+2)%3;for(const[x,y]of[[u,v],[v,u]]){const m=P[0].p.slice();m[x]=P[1].p[x];if(!segHit(P[0].p,m)&&!segHit(m,P[1].p)){P.splice(1,0,{p:m,n:P[0].n});break}}}if(e)P.reverse()}tidy();
 return{path:P,holes}}

async function open3D(job){
 audio();if(H3)return;if(les)endLesson(false);save();$("ov3load").style.display="flex";$("walk").style.display="block";await new Promise(r=>setTimeout(r,60));
 try{await loadBabylon()}catch(e){$("walk").style.display="none";toast("The 3D house needs a connection the first time.");return}
 try{start3D(job)}catch(e){console.error(e);$("walk").style.display="none";H3=null;toast("This device could not open the 3D house.")}
 $("ov3load").style.display="none"}
function start3D(job){
 const B=BABYLON,can=$("wcv"),engine=new B.Engine(can,true,{preserveDrawingBuffer:false,powerPreference:"high-performance"});
 const touch=matchMedia("(pointer:coarse)").matches;let qual=Math.min(devicePixelRatio||1,touch?1.6:2);engine.setHardwareScalingLevel(1/qual);
 const sc=new B.Scene(engine);sc.skipPointerMovePicking=true;sc.autoClear=true;sc.clearColor=new B.Color4(.66,.8,.95,1);sc.fogMode=0;sc.fogStart=40;sc.fogEnd=130;sc.fogColor=new B.Color3(.72,.82,.92);
 const cam3=new B.UniversalCamera("c",new B.Vector3(0,1.62,2),sc);cam3.minZ=.05;cam3.maxZ=600;cam3.fov=can.clientWidth<can.clientHeight?1.22:.95;cam3.inputs.clear();
 sc.environmentTexture=roomLight(B,sc);sc.environmentIntensity=.62;
 const sun=new B.DirectionalLight("sun",new B.Vector3(.62,-.72,.55).normalize(),sc);sun.position=new B.Vector3(-16,19,-15);sun.intensity=3.9;sun.diffuse=new B.Color3(1,.93,.8);sun.autoUpdateExtends=false;sun.autoCalcShadowZBounds=false;sun.orthoLeft=-21;sun.orthoRight=21;sun.orthoTop=17;sun.orthoBottom=-17;sun.shadowMinZ=1;sun.shadowMaxZ=62;
 const sg=new B.ShadowGenerator(touch?1536:2048,sun);sg.usePercentageCloserFiltering=true;sg.bias=.0012;sg.normalBias=.012;sg.getShadowMap().refreshRate=0;
 const lamps=[0,1,2,3].map(i=>{const l=new B.PointLight("L"+i,new B.Vector3(0,-5,0),sc);l.intensity=0;l.range=8;l.diffuse=new B.Color3(1,.78,.48);return l});
 const M=makeMats(B,sc),stat=[];SOL.length=0;NAV=null;
 /* ---- building helpers ---- */
 const add=(m,mat)=>{m.material=M[mat];stat.push(m);return m};
 const bx=(b,mat,r=0)=>{const w=b[3]-b[0],h=b[4]-b[1],d=b[5]-b[2],m=r?rbox(B,sc,w,h,d,r):B.MeshBuilder.CreateBox("b",{width:w,height:h,depth:d},sc);m.position.set((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2);return add(worldUV(B,m),mat)};
 const solid=(b,tag,o={})=>{SOL.push(Object.assign({b,tag,wire:true,walk:true,ray:true},o));return b};
 const thing=(b,mat,r=.02,tag="stuff",o)=>{bx(b,mat,r);solid(b,tag,o)};
 const cyl=(ax,x,y,z,dia,len,mat,dia2,t=20)=>{const m=B.MeshBuilder.CreateCylinder("c",{diameterBottom:dia,diameterTop:dia2??dia,height:len,tessellation:t},sc);if(ax==="x")m.rotation.z=Math.PI/2;if(ax==="z")m.rotation.x=Math.PI/2;m.position.set(x,y,z);return add(worldUV(B,m),mat)};
 const HT=2.7;
 /* a wall along x or z with openings [from,to,sill,head,kind] */
 function wall(ax,c0,c1,a,b,ops,mats,faces,outer){
  const K=(u0,u1,y0,y1,k0=c0,k1=c1)=>ax==="x"?[u0,y0,k0,u1,y1,k1]:[k0,y0,u0,k1,y1,u1];
  const seg=(u0,u1,y0,y1)=>{if(u1-u0<.01||y1-y0<.01)return;
   const mid=(c0+c1)/2;bx(K(u0,u1,y0,y1,c0,mid),mats[0]);bx(K(u0,u1,y0,y1,mid,c1),mats[1]);solid(K(u0,u1,y0,y1),"wall",{surf:true,faces,walk:y0<1.5})};
  let u=a;ops.sort((p,q)=>p[0]-q[0]).forEach(([o0,o1,s,h,kind])=>{seg(u,o0,0,HT);seg(o0,o1,0,s);seg(o0,o1,h,HT);u=o1;
   const e=.045,t=.025;const fr=(p0,p1,y0,y1)=>bx(K(p0,p1,y0,y1,c0-t,c1+t),"trim",.006);fr(o0-.07,o0+.012,s?s-.07:0,h+.07);fr(o1-.012,o1+.07,s?s-.07:0,h+.07);fr(o0-.07,o1+.07,h-.012,h+.08);
   if(kind==="win"){fr(o0-.1,o1+.1,s-.05,s+.012);const m=(c0+c1)/2;const g=B.MeshBuilder.CreateBox("g",{width:ax==="x"?o1-o0:.01,height:h-s,depth:ax==="x"?.01:o1-o0},sc);g.position.set(ax==="x"?(o0+o1)/2:m,(s+h)/2,ax==="x"?m:(o0+o1)/2);g.material=M.glass;g.isPickable=false;glassM.push(g);
    const c=(o0+o1)/2,y=(s+h)/2;bx(K(c-.018,c+.018,s,h,m-.02,m+.02),"trim",.004);bx(K(o0,o1,y-.018,y+.018,m-.02,m+.02),"trim",.004);for(const q of[o0+.02,o1-.02])bx(K(q-.025,q+.025,s,h,m-.025,m+.025),"trim",.004);
    solid(K(o0-.05,o1+.05,s-.04,h+.05,c0-.06,c1+.06),"glass",{walk:false})}
   else solid(K(o0-.05,o1+.05,-.02,h+.05,c0-.06,c1+.06),"door",{walk:false,ray:false})});seg(u,b,0,HT);
  /* skirting boards */
  let v=a;const sk=(q0,q1)=>{if(q1-q0<.05)return;if(!outer||outer>0)bx(K(q0,q1,0,.1,c0-.014,c0),"trim",.004);if(!outer||outer<0)bx(K(q0,q1,0,.1,c1,c1+.014),"trim",.004)};ops.filter(o=>!o[2]).forEach(o=>{sk(v,o[0]-.07);v=o[1]+.07});sk(v,b)}
 const glassM=[];
 /* ---- shell ---- */
 const N={px:[1,0,0],nx:[-1,0,0],pz:[0,0,1],nz:[0,0,-1]};
 wall("x",-5.2,-5,-6.2,1.5,[[-4.8,-2.8,.95,2.1,"win"],[-1.5,-.55,0,2.1,"door"]],["siding","plaster"],[N.pz,N.nz],-1);
 wall("x",-5.2,-5,1.5,6.2,[[2.9,4.7,1.1,2.1,"win"]],["siding","kitwall"],[N.pz,N.nz],-1);
 wall("x",5,5.2,-6.2,0,[[-4,-2.4,.95,2.1,"win"]],["bedwall","siding"],[N.pz,N.nz],1);
 wall("x",5,5.2,0,6.2,[[4.5,5.45,0,2.1,"door"]],["shopwall","siding"],[N.pz,N.nz],1);
 wall("z",-6.2,-6,-5,0,[[-3.6,-2.2,.95,2.1,"win"]],["siding","plaster"],[N.px,N.nx],-1);wall("z",-6.2,-6,0,5,[[1.9,3.4,.95,2.1,"win"]],["siding","bedwall"],[N.px,N.nx],-1);
 wall("z",6,6.2,-5,0,[[-3.1,-1.8,.95,2.1,"win"]],["kitwall","siding"],[N.px,N.nx],1);wall("z",6,6.2,0,5,[[2.1,3.6,.95,2.1,"win"]],["shopwall","siding"],[N.px,N.nx],1);
 wall("x",-.07,.07,-6,0,[[-2.6,-1.65,0,2.1,"door"]],["plaster","bedwall"],[N.pz,N.nz]);wall("x",-.07,.07,0,1.5,[[.35,1.25,0,2.1,"door"]],["plaster","shopwall"],[N.pz,N.nz]);wall("x",-.07,.07,1.5,6,[[4.65,5.55,0,2.1,"door"]],["kitwall","shopwall"],[N.pz,N.nz]);
 wall("z",-.07,.07,.07,5,[],["bedwall","shopwall"],[N.px,N.nx]);wall("z",1.43,1.57,-5,-.07,[[-2.2,-1.25,0,2.1,"door"]],["plaster","kitwall"],[N.px,N.nx]);
 /* floors and ceilings with soft shading baked at the edges */
 const aoTex=(()=>{const t=new B.DynamicTexture("ao",256,sc,true),g=t.getContext();const im=g.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const e=Math.min(x,255-x,y,255-y)/255,k=255*(1-.5*Math.exp(-e*15));im.data.set([k,k,k,255],(y*256+x)*4)}g.putImageData(im,0,0);t.update();return t})();
 const room=(x0,z0,x1,z1,fl)=>{for(const top of[0,1]){const m=B.MeshBuilder.CreateBox("f",{width:x1-x0,height:.02,depth:z1-z0},sc);m.position.set((x0+x1)/2,top?HT+.01:-.01,(z0+z1)/2);worldUV(B,m);const p=m.getVerticesData("position"),u2=[];for(let i=0;i<p.length;i+=3)u2.push((p[i]-x0)/(x1-x0),(p[i+2]-z0)/(z1-z0));m.setVerticesData("uv2",u2);const k=top?"ceil":fl,q=M[k].clone(k+x0+z0);q.albedoTexture=M[k].albedoTexture;q.bumpTexture=M[k].bumpTexture;q.ambientTexture=aoTex;aoTex.coordinatesIndex=1;q.ambientTextureImpactOnAnalyticalLights=.6;m.material=q;m.receiveShadows=true;m.isPickable=false;solo.push(m)}
  solid([x0,HT,z0,x1,HT+.1,z1],"wall",{surf:true,faces:[[0,-1,0]],walk:false});solid([x0,-.1,z0,x1,0,z1],"wall",{surf:true,faces:[[0,1,0]],walk:false,floor:true})};
 const solo=[];room(-6,-5,1.43,-.07,"oak");room(1.57,-5,6,-.07,"tile");room(-6,.07,-.07,5,"oak");room(.07,.07,6,5,"concrete");
 /* roof, gables, chimney, porch, ground */
 {const over=.45,rise=2.3,L=6.2+over,W2=5.2+over,ang=Math.atan2(rise,W2),len=Math.hypot(rise,W2);for(const s of[-1,1]){const m=B.MeshBuilder.CreateBox("r",{width:L*2,height:.12,depth:len+.05},sc);worldUV(B,m);m.rotation.x=s*ang;m.position.set(0,HT+.1+rise/2,s*W2/2);add(m,"shingle");m.bakeCurrentTransformIntoVertices();bx([-L,HT+.0,s*W2-.04,L,HT+.16,s*W2+.04],"trim",.01)}
  for(const s of[-1,1]){const x=s*6.19,g=new B.Mesh("g",sc),v=new B.VertexData();v.positions=[x,HT,-5.2,x,HT,5.2,x,HT+rise*.93,0];v.normals=[s,0,0,s,0,0,s,0,0];v.uvs=[-5.2,HT,5.2,HT,0,HT+rise];v.indices=[0,1,2,0,2,1];v.applyToMesh(g);const q=M.siding.clone("gab");q.albedoTexture=M.siding.albedoTexture;q.bumpTexture=M.siding.bumpTexture;q.backFaceCulling=false;g.material=q;solo.push(g)}
  bx([-5.75,HT+.5,-.95,-5.05,HT+3,-.25],"brick");bx([-5.82,HT+2.95,-1.02,-4.98,HT+3.08,-.18],"concrete",.01)}
 for(const[a,b]of[[-120,9.2],[10.4,120]]){const m=B.MeshBuilder.CreateGround("g",{width:b-a,height:240,subdivisions:1},sc);m.position.set((a+b)/2,-.1,0);worldUV(B,m);m.material=M.grass;m.receiveShadows=true;solo.push(m)}
 bx([9.1,-.8,-60,10.5,-.74,60],"soil");bx([9.1,-.8,-60,9.2,-.101,60],"soil");bx([10.4,-.8,-60,10.5,-.101,60],"soil");{const m=B.MeshBuilder.CreateGround("w",{width:1.2,height:120},sc);m.position.set(9.8,-.4,0);m.material=M.water;solo.push(m)}
 {const R=rngOf(21);for(let i=0;i<70;i++){const z=-22+R()*44,s=.1+R()*.22,x=R()<.5?9.2+R()*.12:10.4-R()*.12;if(z>-.2&&z<1.8)continue;const m=B.MeshBuilder.CreateIcoSphere("st",{radius:s,subdivisions:2,flat:false},sc);m.scaling.y=.6;m.position.set(x,-.25+R()*.12,z);m.bakeCurrentTransformIntoVertices();add(m,"concrete")}}
 for(const[a,b]of[[-24,.12],[1.48,24]])solid([9.2,-.75,a,10.4,.2,b],"stuff",{wire:false,ray:false});
 for(const[x0,x1]of[[-24,9.2],[10.4,24]]){solid([x0,-.4,5.2,x1,-.1,24],"ground",{surf:true,faces:[[0,1,0]],walk:false});solid([x0,-.4,-24,x1,-.1,-5.2],"ground",{surf:true,faces:[[0,1,0]],walk:false})}solid([-24,-.4,-5.2,-6.2,-.1,5.2],"ground",{surf:true,faces:[[0,1,0]],walk:false});solid([6.2,-.4,-5.2,9.2,-.1,5.2],"ground",{surf:true,faces:[[0,1,0]],walk:false});solid([10.4,-.4,-5.2,24,-.1,5.2],"ground",{surf:true,faces:[[0,1,0]],walk:false});
 /* boards to mount things on outside */
 for(const b of[[9,.55,1.85,9.08,1.75,3.35],[.3,.6,-13.4,2.15,1.75,-13.32]]){bx(b,"ply",.004);solid(b,"wall",{surf:true,faces:b[3]-b[0]<.2?[[-1,0,0],[1,0,0]]:[[0,0,1],[0,0,-1]]});if(b[3]-b[0]<.2)for(const z of[b[2]-.05,b[5]-.05])bx([9.0,-.6,z,9.1,2.05,z+.1],"walnut",.008);else for(const x of[b[0]-.05,b[3]-.05])bx([x,-.1,-13.41,x+.1,1.95,-13.31],"walnut",.008)}
 bx([-2.1,-.1,-6.4,.05,-.02,-5.2],"concrete",.01);bx([5.75,-.1,5.3,6.6,-.088,6.2],"path");bx([6.6,-.1,.2,7.6,-.088,6.2],"path");bx([7.6,-.1,.2,9.2,-.088,1.4],"path");bx([10.4,-.1,.2,11.6,-.088,1.4],"path");bx([-1.6,-.1,-15,-.4,-.085,-6.4],"path");bx([4.2,-.1,5.2,5.75,-.02,6.2],"concrete",.01);bx([-24,-.1,-19,24,-.088,-15],"path");
 for(const q of[[-2.6,-1.65],[.35,1.25],[4.65,5.55]])bx([q[0],-.09,-.09,q[1],.004,.09],"walnut",.003);bx([1.41,-.09,-2.2,1.59,.004,-1.25],"walnut",.003);bx([-1.5,-.09,-5.22,-.55,.004,-4.98],"walnut",.003);bx([4.5,-.09,4.98,5.45,.004,5.22],"walnut",.003);
 /* ---- obstacles for wires ---- */
 for(const x of[2.96,3.12]){cyl("y",x,HT/2,-.12,.035,HT,"copper");for(const y of[.5,1.25,2])bx([x-.03,y,-.14,x+.03,y+.02,-.07],"steel",.003)}solid([2.9,0,-.17,3.18,HT,-.07],"pipe");
 bx([-6,2.4,-2.05,1.43,2.7,-1.7],"galv",.012);for(let x=-5.2;x<1.4;x+=1.1)bx([x,2.385,-2.065,x+.04,2.7,-1.685],"steel",.005);solid([-6,2.38,-2.07,1.43,2.7,-1.68],"duct",{walk:false});for(const x of[-3.6,-.6]){bx([x,2.37,-2.0,x+.4,2.392,-1.75],"white",.006);for(let i=0;i<6;i++)bx([x+.03,2.366,-1.975+i*.036,x+.37,2.372,-1.96+i*.036],"dgrey")}
 cyl("x",2.4,1.15,4.93,.045,4.1,"yellow");cyl("y",4.3,.6,4.93,.045,1.1,"yellow");cyl("x",4.32,1.15,4.93,.06,.06,"brass");for(const x of[.6,1.8,3])bx([x,1.12,4.95,x+.03,1.18,5],"steel",.003);bx([3.4,1.0,4.88,3.62,1.3,4.98],"grey",.02);solid([.07,1.08,4.87,4.4,1.32,5],"gas");solid([4.22,0,4.87,4.4,1.1,5],"gas");
 /* wood stove */
 bx([-5.9,0,-1.25,-4.75,.05,-.1],"brick",.005);thing([-5.7,.2,-.98,-4.98,.9,-.35],"iron",.03,"hot");for(const x of[-5.62,-5.1])for(const z of[-.9,-.46])bx([x,.04,z,x+.05,.22,z+.05],"iron");bx([-5.55,.36,-1.0,-5.13,.74,-.97],"gdark",.01);cyl("y",-5.4,1.85,-.6,.16,1.9,"iron");cyl("y",-5.4,2.66,-.6,.26,.05,"steel");solid([-5.65,.9,-.85,-5.15,HT,-.35],"hot",{walk:false});solid([-5.8,.7,-.36,-4.9,1.7,-.07],"hot",{walk:false});
 /* ---- living room ---- */
 thing([-5.95,.08,-4.0,-5.0,.42,-1.85],"sofa",.05);thing([-5.98,.3,-4.0,-5.72,.88,-1.85],"sofa",.06);for(const z of[-4.02,-2.05])thing([-5.95,.1,z,-5.02,.62,z+.2],"sofa",.06);for(let i=0;i<2;i++)bx([-5.72,.4,-3.8+i*.86,-4.98,.56,-2.96+i*.86],"sofa",.06);bx([-5.7,.52,-3.75,-5.55,.9,-3.35],"cush",.06);bx([-5.7,.52,-2.6,-5.56,.88,-2.2],"cush",.06);
 bx([-4.9,.0,-4.2,-1.9,.012,-2.3],"rug",.005);bx([-4.75,.011,-4.05,-2.05,.014,-2.45],"rug2",.001);
 thing([-3.95,.36,-3.55,-2.85,.41,-2.9],"walnut",.012);for(const x of[-3.88,-2.97])for(const z of[-3.48,-3.02])bx([x,0,z,x+.05,.37,z+.05],"walnut",.008);bx([-3.6,.41,-3.35,-3.3,.44,-3.12],"blue",.004);bx([-3.58,.44,-3.33,-3.32,.465,-3.13],"cream",.004);cyl("y",-3.1,.46,-3.2,.08,.1,"white");
 thing([.95,.05,-4.7,1.42,.5,-3.0],"walnut",.012);bx([1.0,.5,-4.0,1.2,.52,-3.7],"black",.004);thing([1.36,.75,-4.55,1.42,1.55,-3.15],"gdark",.012);bx([1.18,.52,-4.4,1.3,.7,-4.28],"dgrey",.01);
 {const x0=-4.3,x1=-3.2,z0=-.4,z1=-.07;solid([x0,0,z0,x1,1.95,z1],"stuff");bx([x0,0,z0,x0+.03,1.95,z1],"walnut",.004);bx([x1-.03,0,z0,x1,1.95,z1],"walnut",.004);bx([x0,0,z1-.015,x1,1.95,z1],"walnut");const col=["red","blue","green","cream","orange","dgrey","yellow","white"];const R=rngOf(41);for(let s=0;s<6;s++){const y=.06+s*.375;bx([x0,y-.02,z0,x1,y+.005,z1],"walnut",.003);if(s>4)break;let x=x0+.05;while(x<x1-.12){if(R()<.1){x+=.08;continue}const w=.025+R()*.03,h=.2+R()*.12;bx([x,y+.005,z0+.03+R()*.03,x+w,y+h,z1-.05],col[R()*8|0],.003);x+=w+.002}}}
 thing([-.35,1.35,-4.995,.0,1.75,-4.97],"walnut",.008,"stuff",{walk:false});bx([-.32,1.38,-4.972,-.03,1.72,-4.966],"cream");
 /* plant */
 {cyl("y",-.1,.2,-.6,.36,.4,"ceramic",.44);cyl("y",-.1,.402,-.6,.4,.02,"soil");solid([-.32,0,-.82,.12,1.2,-.38],"stuff");const R=rngOf(9);for(let i=0;i<26;i++){const a=R()*6.28,t=.25+R()*.9,l=.35+R()*.35,m=B.MeshBuilder.CreateDisc("lf",{radius:.5,tessellation:10},sc);m.scaling.set(.14,l,1);m.rotation.set(t,a,0,);m.position.set(-.1+Math.sin(a)*l*.45*Math.sin(t),.42+l*.45*Math.cos(t)+R()*.25,-.6+Math.cos(a)*l*.45*Math.sin(t));m.bakeCurrentTransformIntoVertices();add(m,"leaf")}}
 /* ---- kitchen ---- */
 const cab=(x0,x1,dr)=>{bx([x0,.1,-4.98,x1,.86,-4.42],"cab",.004);bx([x0,0,-4.98,x1,.1,-4.5],"dgrey");const n=Math.max(1,Math.round((x1-x0)/.5)),w=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*w;bx([a+.01,dr?.7:.12,-4.42,a+w-.01,.845,-4.395],"cab",.006);if(dr){bx([a+.01,.12,-4.42,a+w-.01,.685,-4.395],"cab",.006);bx([a+w/2-.06,.77,-4.385,a+w/2+.06,.785,-4.372],"steel",.004)}bx([a+w-.07,.45,-4.385,a+w-.055,.6,-4.372],"steel",.004)}};
 cab(1.6,1.95,1);cab(2.6,5.15,1);solid([1.57,0,-5,5.2,.9,-4.38],"stuff");bx([1.58,.86,-4.99,1.95,.9,-4.38],"counter",.006);bx([2.6,.86,-4.99,3.4,.9,-4.38],"counter",.006);bx([4.2,.86,-4.99,5.2,.9,-4.38],"counter",.006);bx([3.4,.86,-4.5,4.2,.9,-4.38],"counter",.004);bx([3.4,.86,-4.99,4.2,.9,-4.9],"counter",.004);
 bx([3.42,.66,-4.88,4.18,.68,-4.52],"steel",.004);for(const b of[[3.4,.66,-4.9,3.42,.895,-4.5],[4.18,.66,-4.9,4.2,.895,-4.5],[3.4,.66,-4.9,4.2,.895,-4.88],[3.4,.66,-4.52,4.2,.895,-4.5]])bx(b,"steel",.004);
 cyl("y",3.8,1.02,-4.93,.025,.26,"chrome");cyl("z",3.8,1.15,-4.83,.022,.2,"chrome");cyl("y",3.8,1.12,-4.74,.02,.06,"chrome");cyl("y",3.95,.93,-4.93,.03,.06,"chrome");
 bx([1.96,.02,-4.98,2.59,.9,-4.38],"steel",.01);bx([1.96,.9,-4.98,2.59,.915,-4.38],"gdark",.004);bx([2.02,.2,-4.385,2.53,.6,-4.37],"gdark",.006);bx([2.05,.66,-4.36,2.5,.68,-4.33],"steel",.006);for(let i=0;i<4;i++){cyl("z",2.07+i*.13,.8,-4.365,.04,.03,"black");const m=B.MeshBuilder.CreateTorus("t",{diameter:.17,thickness:.008,tessellation:28},sc);m.position.set(2.12+(i%2)*.3,.917,-4.83+(i>>1)*.29);m.bakeCurrentTransformIntoVertices();add(m,"dgrey")}
 thing([1.6,1.45,-5,2.7,2.2,-4.66],"cab",.006,"stuff",{walk:false});bx([2.14,1.46,-4.665,2.155,2.19,-4.655],"dgrey");for(const x of[2.06,2.22])bx([x,1.5,-4.655,x+.014,1.64,-4.64],"steel",.004);
 thing([5.24,.02,-4.97,5.96,1.82,-4.28],"steel",.02);bx([5.24,.72,-4.283,5.96,.73,-4.275],"black");bx([5.3,.85,-4.27,5.33,1.4,-4.235],"dsteel",.008);bx([5.3,.35,-4.27,5.33,.66,-4.235],"dsteel",.008);
 thing([3.7,.7,-2.6,5.1,.745,-1.6],"pine",.012);solid([3.8,0,-2.5,5,.7,-1.7],"stuff");for(const x of[3.78,4.96])for(const z of[-2.52,-1.74])bx([x,0,z,x+.06,.7,z+.06],"pine",.008);
 for(const[x,z,s]of[[4.1,-1.2,1],[4.1,-3.0,-1],[4.75,-1.2,1]]){bx([x-.2,.43,z-.2,x+.2,.465,z+.2],"pine",.012);for(const a of[-1,1])for(const b of[-1,1])bx([x+a*.17-.018,0,z+b*.17-.018,x+a*.17+.018,.44,z+b*.17+.018],"pine",.006);for(const a of[-1,1])bx([x+a*.17-.018,.44,z+s*.17-.018,x+a*.17+.018,.92,z+s*.17+.018],"pine",.006);for(const y of[.62,.8])bx([x-.17,y,z+s*.17-.01,x+.17,y+.07,z+s*.17+.01],"pine",.006);solid([x-.2,0,z-.2,x+.2,.9,z+.2],"stuff")}
 cyl("y",4.4,.77,-2.1,.26,.05,"blue",.32);for(const q of[[4.35,-2.1,"red"],[4.45,-2.06,"green"],[4.41,-2.16,"orange"]]){const m=B.MeshBuilder.CreateSphere("a",{diameter:.085,segments:12},sc);m.position.set(q[0],.815,q[1]);m.bakeCurrentTransformIntoVertices();add(m,q[2])}
 /* ---- bedroom ---- */
 thing([-2.35,.12,2.0,-.1,.34,3.7],"walnut",.015);thing([-.16,.1,1.95,-.08,1.15,3.75],"walnut",.02);bx([-2.3,.33,2.05,-.18,.55,3.65],"sheet",.07);bx([-2.33,.42,2.0,-.85,.6,3.7],"quilt",.06);for(const z of[2.15,2.92])bx([-.75,.52,z,-.25,.7,z+.62],"sheet",.08);for(const x of[-2.3,-.25])for(const z of[2.05,3.6])bx([x,0,z,x+.06,.14,z+.06],"walnut");
 thing([-.6,0,4.0,-.1,.55,4.45],"walnut",.012);bx([-.62,.3,3.99,-.6,.32,4.46],"brass");thing([-5.7,0,.08,-4.3,.85,.55],"walnut",.012);for(let i=0;i<3;i++)for(const x of[-5.66,-4.98]){bx([x,.06+i*.26,.55,x+.64,.3+i*.26,.565],"walnut",.006);bx([x+.25,.17+i*.26,.565,x+.4,.185+i*.26,.585],"brass",.004)}
 thing([-5.5,1.05,.07,-4.5,2.0,.1],"walnut",.01,"glass",{walk:false});bx([-5.45,1.1,.1,-4.55,1.95,.104],"mirror");bx([-4.6,0,1.5,-2.5,.012,4.2],"rug2",.005);
 /* ---- workshop ---- */
 thing([.08,.84,1.2,.82,.9,3.4],"pine",.008);solid([.1,0,1.25,.78,.84,3.35],"stuff");for(const x of[.12,.7])for(const z of[1.26,3.26])bx([x,0,z,x+.08,.85,z+.08],"pine",.006);bx([.12,.2,1.3,.76,.23,3.3],"pine",.004);thing([.07,1.1,1.3,.1,2.0,3.3],"peg",.003,"stuff",{walk:false});
 {const X=.115;/* tools on the pegboard */cyl("y",X,1.6,1.6,.026,.26,"walnut");bx([X-.015,1.72,1.52,X+.015,1.77,1.7],"iron",.005);for(let i=0;i<4;i++){cyl("y",X,1.72,1.9+i*.09,.026,.1,["red","blue","yellow","green"][i]);cyl("y",X,1.61,1.9+i*.09,.009,.13,"steel")}bx([X-.004,1.45,2.35,X+.004,1.55,2.8],"steel",.002);bx([X-.014,1.43,2.8,X+.014,1.58,2.92],"orange",.01);const m=B.MeshBuilder.CreateTorus("t",{diameter:.16,thickness:.03,tessellation:24},sc);m.rotation.z=Math.PI/2;m.position.set(X,1.8,3.05);m.bakeCurrentTransformIntoVertices();add(m,"wire0")}
 bx([.3,.9,2.8,.6,1.05,3.2],"red",.015);bx([.42,1.05,2.9,.47,1.1,3.1],"steel",.006);thing([.35,.9,1.4,.55,1.02,1.6],"iron",.015);bx([.36,1.02,1.38,.54,1.1,1.42],"steel",.004);cyl("y",.65,.95,2.2,.09,.1,"steel");
 {const x0=5.55,x1=5.98,z0=.9,z1=1.95;solid([x0,0,z0,x1,1.9,z1],"stuff");for(const x of[x0,x1-.03])for(const z of[z0,z1-.03])bx([x,0,z,x+.03,1.9,z+.03],"dsteel");for(let i=0;i<4;i++)bx([x0,.15+i*.55,z0,x1,.17+i*.55,z1],"dsteel",.004);bx([x0+.05,.17,z0+.1,x1-.04,.45,z0+.5],"tan",.006);bx([x0+.05,.72,z0+.4,x1-.05,1.0,z0+.9],"tan",.006);cyl("y",5.76,.82,1.05,.18,.2,"steel");cyl("y",5.76,1.38,1.2,.16,.2,"blue");cyl("y",5.76,1.38,1.42,.16,.2,"green");bx([x0+.08,1.27,1.55,x1-.08,1.45,1.85],"red",.01)}
 /* mounting board for batteries */
 {const m=rbox(B,sc,2.3,1.0,.004,.001);m.position.set(2.45,1.5,.071);worldUV(B,m);add(m,"ply")}
 /* ---- garden, barn, neighbours ---- */
 thing([1.1,-.1,6.3,4.1,.12,7.3],"pine",.01,"stuff");bx([1.18,.0,6.38,4.02,.14,7.22],"soil");{const R=rngOf(5);for(let r=0;r<3;r++)for(let i=0;i<9;i++){const x=1.4+i*.31,z=6.58+r*.24;for(let k=0;k<6;k++){const a=k*1.05+R(),m=B.MeshBuilder.CreateDisc("lf",{radius:.5,tessellation:8},sc);m.scaling.set(.08,.2,1);m.rotation.set(.7,a,0);m.position.set(x+Math.sin(a)*.07,.2,z+Math.cos(a)*.07);m.bakeCurrentTransformIntoVertices();add(m,"leaf")}}}
 cyl("y",2.6,-.04,9.6,1.7,.3,"brick",1.7,32);cyl("y",2.6,.115,9.6,1.45,.01,"dgrey",1.45,32);{const m=B.MeshBuilder.CreateDisc("w",{radius:.72,tessellation:40},sc);m.rotation.x=Math.PI/2;m.position.set(2.6,.125,9.6);m.material=M.water;solo.push(m)}solid([1.75,-.1,8.95,3.45,.12,10.45],"stuff");
 {const x0=11.6,x1=18.4,z0=-2.6,z1=4.2,t=.12,H=3.6,zc=.8;const w=(b,f)=>{bx(b,"barnred");solid(b,"wall",{surf:true,faces:f,walk:b[1]<1})},wx=[[1,0,0],[-1,0,0]],wz=[[0,0,1],[0,0,-1]];
  w([x0,-.1,z0,x0+t,H,-.3],wx);w([x0,-.1,1.9,x0+t,H,z1],wx);w([x0,2.4,-.3,x0+t,H,1.9],wx);w([x1-t,-.1,z0,x1,H,z1],wx);w([x0+t,-.1,z0,x1-t,H,z0+t],wz);w([x0+t,-.1,z1-t,x1-t,H,z1],wz);bx([x0,-.1,z0,x1,-.085,z1],"path");
  for(const z of[z0,z1-.1])for(const x of[x0-.02,x1-.08])bx([x,-.1,z,x+.1,H,z+.12],"trim",.006);bx([x0-.03,2.4,-2.9,x0,2.52,2],"iron",.004);bx([x0-.03,-.1,-.4,x0,2.4,-.3],"trim",.005);bx([x0-.03,-.1,1.9,x0,2.4,2],"trim",.005);
  const over=.4,rise=2.1,W2=3.4+over,ang=Math.atan2(rise,W2),len=Math.hypot(rise,W2);for(const q of[-1,1]){const m=B.MeshBuilder.CreateBox("r",{width:x1-x0+.9,height:.09,depth:len+.04},sc);worldUV(B,m);m.rotation.x=q*ang;m.position.set((x0+x1)/2,H+.06+rise/2,zc+q*W2/2);add(m,"galv");m.bakeCurrentTransformIntoVertices()}
  const gm=M.barnred.clone("gb");gm.albedoTexture=M.barnred.albedoTexture;gm.bumpTexture=M.barnred.bumpTexture;gm.backFaceCulling=false;for(const[x,q]of[[x0+.02,-1],[x1-.02,1]]){const g=new B.Mesh("g",sc),v=new B.VertexData();v.positions=[x,H,z0,x,H,z1,x,H+rise*.88,zc];v.normals=[q,0,0,q,0,0,q,0,0];v.uvs=[0,0,6.8,0,3.4,1.9];v.indices=[0,1,2,0,2,1];v.applyToMesh(g);g.material=gm;solo.push(g)}
  /* hay across the barn with a gap, and a beam over it */
  const bale=(x,y,z)=>{thing([x,y,z,x+.95,y+.62,z+1.18],"hay",.05)};for(const y of[-.09,.54]){bale(15.05,y,-2.4);bale(15.05,y,-1.18);bale(15.05,y,1.62);bale(15.05,y,2.84)}bale(16.2,-.09,2.7);bale(12,-.09,-2.45);
  const beam=[15,3.0,z0+t,15.2,3.4,z1-t],post=[15,.75,1.6,15.05,3.38,2.85];bx([15.012,3.0,-2.48,15.2,3.4,4.08],"walnut",.012);bx(post,"ply",.004);for(const b of[beam,post])solid(b,"wall",{surf:true,faces:[[-1,0,0]],walk:false});
  bx([12.2,-.1,3.4,12.26,1.5,3.46],"walnut",.01);bx([12.05,1.45,3.4,12.41,1.5,3.46],"steel",.006)}
 for(let x=-22;x<=22;x+=2.2){bx([x,-.1,-14.1,x+.1,1,-14],"trim",.01);if(x<21&&!(x<0&&x>-3.2))for(const y of[.35,.78])bx([x,y,-14.07,x+2.2,y+.12,-14.03],"trim",.006)}
 [[-14,-27,"siding"],[2,-29,"brick"],[17,-27,"cab"],[-20,16,"brick"],[14,20,"siding"]].forEach(([x,z,mt])=>{bx([x-4,-.1,z-3,x+4,3,z+3],mt);for(const s of[-1,1]){const m=B.MeshBuilder.CreateBox("r",{width:8.8,height:.12,depth:4.1},sc);worldUV(B,m);m.rotation.x=s*.55;m.position.set(x,4,z+s*1.7);add(m,"shingle").bakeCurrentTransformIntoVertices()}const f=z<0?z+3:z-3;bx([x-.5,-.1,f-.04,x+.5,2,f+.04],"walnut",.01);for(const w of[-2.6,1.5]){bx([x+w,.9,f-.05,x+w+1.2,2,f+.05],"trim",.01);bx([x+w+.06,.96,f-.06,x+w+1.14,1.94,f+.06],"gdark")}});
 [[-9.5,-9.5],[8.5,-10],[-11,8],[-3.5,14]].forEach(([x,z],i)=>{cyl("y",x,1,z,.34,2.3,"walnut",.22);solid([x-.2,-.1,z-.2,x+.2,2,z+.2],"stuff");const R=rngOf(i*31+7);for(let k=0;k<7;k++){const m=B.MeshBuilder.CreateIcoSphere("t",{radius:.8+R()*.6,subdivisions:3,flat:false,updatable:true},sc),p=m.getVerticesData("position");for(let q=0;q<p.length;q+=3){const n=1+.16*Math.sin(p[q]*9+k)*Math.cos(p[q+1]*8)+.1*Math.sin(p[q+2]*13);p[q]*=n;p[q+1]*=n;p[q+2]*=n}m.updateVerticesData("position",p);const nn=[];B.VertexData.ComputeNormals(p,m.getIndices(),nn);m.updateVerticesData("normal",nn);m.position.set(x+(R()-.5)*1.9,2.5+R()*1.5,z+(R()-.5)*1.9);m.bakeCurrentTransformIntoVertices();add(m,"leaf")}});
 /* far hills */
 {const R=rngOf(55);for(let i=0;i<22;i++){const a=i/22*6.283+R()*.2,m=B.MeshBuilder.CreateSphere("hl",{diameter:2,segments:10},sc);m.scaling.set(22+R()*16,5+R()*7,16+R()*10);m.position.set(Math.sin(a)*105,-1.5,Math.cos(a)*105);m.bakeCurrentTransformIntoVertices();add(m,"far")}}
 /* grass tufts, only in the realistic look */
 let tuft=null;{const m=new B.Mesh("tuft",sc),v=new B.VertexData(),P=[],N2=[],I=[],R=rngOf(77);for(let i=0;i<9;i++){const a=R()*6.28,x=(R()-.5)*.16,z=(R()-.5)*.16,h=.07+R()*.09,w=.006,l=(R()-.5)*.09,b=P.length/3;P.push(x-Math.cos(a)*w,0,z-Math.sin(a)*w,x+Math.cos(a)*w,0,z+Math.sin(a)*w,x+l,h,z+l*.6);N2.push(0,1,0,0,1,0,0,1,0);I.push(b,b+1,b+2)}v.positions=P;v.normals=N2;v.indices=I;v.applyToMesh(m);m.material=M.blade;m.isPickable=false;m.receiveShadows=true;
  const L=[],q=new B.Quaternion();for(let i=0;i<9000&&L.length<16*5200;i++){const x=-15+R()*30,z=-14.5+R()*28;if(x>-6.4&&x<6.4&&z>-5.4&&z<5.4||x>9&&x<10.6||x>11.4&&x<18.6&&z>-2.8&&z<4.4||x>-2.2&&x<.1&&z<-5&&z>-6.5||x>-1.7&&x<-.3&&z<-6||x>1&&x<4.2&&z>6.2&&z<7.4||Math.hypot(x-2.6,z-9.6)<.95||x>4.1&&x<7.7&&z>5&&z<6.3||x>6.5&&x<7.7&&z>.1&&z<6.3||x>7.5&&x<11.6&&z>.1&&z<1.5)continue;const k=.7+R()*.8;B.Quaternion.RotationYawPitchRollToRef(R()*6.28,0,0,q);B.Matrix.Compose(new B.Vector3(k,k,k),q,new B.Vector3(x,-.1,z)).copyToArray(L,L.length)}m.thinInstanceSetBuffer("matrix",new Float32Array(L),16,true);tuft=m}
 /* sky */
 {const s=B.MeshBuilder.CreateSphere("sky",{diameter:300,segments:16,sideOrientation:1},sc),t=new B.DynamicTexture("sky",{width:1024,height:512},sc,true),g=t.getContext();const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,"#2a63ad");q.addColorStop(.3,"#4a8cd6");q.addColorStop(.44,"#86bdee");q.addColorStop(.5,"#cfe5f5");q.addColorStop(1,"#cfd8d2");g.fillStyle=q;g.fillRect(0,0,1024,512);const im=g.getImageData(0,0,1024,256),nn=(a,u,v)=>{u=((u%512)+512)%512;v=((v%512)+512)%512;const x=u|0,y=v|0,fx=u-x,fy=v-y,X=(x+1)%512,Y=(y+1)%512;return(a[y*512+x]*(1-fx)+a[y*512+X]*fx)*(1-fy)+(a[Y*512+x]*(1-fx)+a[Y*512+X]*fx)*fy},A=nz(8,2),C=nz(16,2),D=nz(64),E=nz(128);
  for(let y=0;y<256;y++){const e=(1-y/256)*Math.PI/2,h=Math.sin(e),r=Math.cos(e)/(h+.12)*95;for(let x=0;x<1024;x++){const a=x/1024*6.28318,u=Math.cos(a)*r+300,v=Math.sin(a)*r+200;let d=.5*nn(A,u,v)+.26*nn(C,u,v)+.15*nn(D,u,v)+.09*nn(E,u*1.3,v*1.3);d=Math.max(0,Math.min(1,(d-.5)*5.2))*Math.min(1,h*5);const q=(y*1024+x)*4,sh=255-34*d*d;for(let c=0;c<3;c++)im.data[q+c]=im.data[q+c]*(1-d*.92)+(sh+(c===2?5:0))*d*.92}}g.putImageData(im,0,0);t.update(false);const m=new B.StandardMaterial("sky",sc);m.disableLighting=true;m.diffuseColor=B.Color3.Black();m.emissiveTexture=t;m.fogEnabled=false;m.backFaceCulling=false;s.material=m;s.applyFog=false;s.isPickable=false}
 const fixed=[...mergeByMat(B,stat),...solo];fixed.forEach(m=>{m.receiveShadows=true;m.isPickable=false;m.freezeWorldMatrix();if(m.material!==M.glass)sg.addShadowCaster(m);m.doNotSyncBoundingInfo=true});glassM.forEach(m=>m.freezeWorldMatrix());
 const redo=()=>{sg.getShadowMap().refreshRate=0};
 /* ---- looks ---- */
 let pipe=null,ink=null;const INKM={sketch:0,blueprint:1,chalk:2,neon:3};
 B.Effect.ShadersStore.inkFragmentShader=`precision highp float;varying vec2 vUV;uniform sampler2D textureSampler,dS,nS;uniform vec2 px;uniform float mode,boil,unit;
 float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 float dp(vec2 u){float d=abs(texture2D(dS,u).r);return d<.01?150.:d;}
 float edge(vec2 u,float r){vec2 a=px*r;float d=dp(u);float l=dp(u-vec2(a.x,0)),q=dp(u+vec2(a.x,0)),t=dp(u+vec2(0,a.y)),b=dp(u-vec2(0,a.y));
  float e=(abs(l+q-2.*d)+abs(t+b-2.*d))/d;vec3 n=texture2D(nS,u).xyz;float m=0.;m+=distance(n,texture2D(nS,u+vec2(a.x,0)).xyz);m+=distance(n,texture2D(nS,u+vec2(0,a.y)).xyz);
  return clamp(smoothstep(.02,.09,e)+smoothstep(.35,.8,m)*smoothstep(60.,18.,d),0.,1.);}
 void main(){vec2 fc=vUV/px;vec2 w=vec2(vn(fc*.022/unit+boil*7.),vn(fc*.022/unit+31.+boil*5.))-.5;vec2 w2=vec2(vn(fc*.03/unit+80.),vn(fc*.03/unit+120.+boil*3.))-.5;
  vec3 c=texture2D(textureSampler,vUV+w*px*2.*unit).rgb;float L=dot(c,vec3(.3,.59,.11)),mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=mx>0.?(mx-mn)/mx:0.;vec3 hue=c/max(mx,.001);
  float e1=edge(vUV+w*px*5.*unit,1.1*unit),e2=edge(vUV+w2*px*8.*unit,.8*unit);vec3 o;float lit=smoothstep(.9,1.,mx);
  if(mode<.5){vec3 paper=vec3(.984,.968,.915);float gr=vn(fc*.9/unit)*.5+vn(fc*.25/unit)*.5;vec3 wash=mix(vec3(1.),pow(hue,vec3(.8)),.62*smoothstep(.05,.5,sat));o=paper*wash*(.86+.16*smoothstep(.15,.7,L))*(.95+.08*gr);
   float a=fract((fc.x+fc.y+w.x*26.*unit)/(7.*unit)),b=fract((fc.x-fc.y+w.y*26.*unit)/(7.*unit));float hk=smoothstep(.26,.08,abs(a-.5))*smoothstep(.34,.2,L)+smoothstep(.24,.08,abs(b-.5))*smoothstep(.18,.08,L);
   o=mix(o,vec3(.13,.15,.19),clamp(hk,0.,1.)*.38*(.6+.6*gr));o=mix(o,vec3(.11,.13,.17),max(e1*(.78+.3*gr),e2*.5));}
  else if(mode<1.5){vec2 g=abs(fract(fc/(26.*unit))-.5);float gl=max(smoothstep(.47,.5,g.x),smoothstep(.47,.5,g.y));o=mix(vec3(.075,.24,.5),vec3(.13,.33,.62),L)+gl*.045;o=mix(o,hue,.55*smoothstep(.5,.8,sat));o=mix(o,vec3(.93,.96,1.),max(e1*.95,e2*.35));}
  else if(mode<2.5){float gr=h2(floor(fc/unit)+boil);float sm=vn(fc*.012/unit);o=vec3(.125,.18,.155)+sm*.035;float dust=smoothstep(.3,.95,L)*step(.52,vn(fc*.55/unit)*.6+gr*.4);o+=mix(vec3(.8),hue,.85)*dust*.3;o=mix(o,hue*.8,.4*smoothstep(.45,.8,sat)*(.5+.5*gr));vec3 ck=mix(vec3(.95,.94,.88),hue,.55*smoothstep(.25,.6,sat));o=mix(o,ck,max(e1*(.55+.5*gr),e2*.4*gr));}
  else{float wide=max(edge(vUV,4.*unit),edge(vUV,8.*unit)*.5);vec3 n=texture2D(nS,vUV).xyz;vec3 nc=mix(vec3(.1,.9,1.),vec3(1.,.2,.85),smoothstep(-.6,.7,n.x+.6*n.y));nc=mix(nc,hue,smoothstep(.4,.75,sat));o=vec3(.018,.016,.05)+c*.07;o=mix(o,hue*.5,.5*smoothstep(.5,.85,sat));o+=nc*wide*.28;o=mix(o,nc*1.2,e1);}
  o=mix(o,mix(c,vec3(1.,.93,.6),.4),lit*.85*step(.12,sat));gl_FragColor=vec4(o,1.);}`;
 function setLook(v){wrapLook(v);tuft.setEnabled(v==="real");["grass","path","hay","brick","shingle","concrete"].forEach(k=>{const m=M[k];if(m.keep===undefined)m.keep=m.bumpTexture;m.bumpTexture=v==="real"?m.keep:null});solo.forEach(q=>{if(q.material&&q.material.name.startsWith("concrete"))q.material.bumpTexture=v==="real"?M.concrete.keep:null});if(pipe){pipe.dispose();pipe=null}if(ink){ink.dispose();ink=null;sc.disableGeometryBufferRenderer()}
  const ip=sc.imageProcessingConfiguration;ip.toneMappingEnabled=true;ip.toneMappingType=1;ip.exposure=v==="real"?1.12:1.3;ip.contrast=v==="real"?1.12:1;ip.vignetteEnabled=v==="real";ip.vignetteWeight=1.6;ip.vignetteColor=new B.Color4(0,0,0,0);
  if(v==="real"){pipe=new B.DefaultRenderingPipeline("p",true,sc,[cam3]);pipe.samples=touch?2:4;pipe.fxaaEnabled=true;pipe.bloomEnabled=true;pipe.bloomThreshold=1.6;pipe.bloomWeight=.2;pipe.bloomScale=.5;pipe.bloomKernel=48}
  else{const g=sc.enableGeometryBufferRenderer(1);if(!g)return;ink=new B.PostProcess("ink","ink",["px","mode","boil","unit"],["dS","nS"],1,cam3,2,engine);ink.onApply=e=>{const b=g.getGBuffer();e.setTexture("dS",b.textures[0]);e.setTexture("nS",b.textures[1]);e.setFloat2("px",1/engine.getRenderWidth(),1/engine.getRenderHeight());e.setFloat("mode",INKM[v]);e.setFloat("boil",calm?0:Math.floor(performance.now()/380)%3);e.setFloat("unit",Math.max(1,qual))}}}
 const wrapLook=v=>$("walk").dataset.look3=v;
 let TB=null;
 /* ---- circuit in the house ---- */
 const back={parts,wires,prog,level,run,view};let J=null,ji=null,vis=new Map(),holes=[],arm=null,wiring=null,selp=null,moving=null,hist=[],hand=true,shownBy=false,grow=[];
 const beads=[];{const b=B.MeshBuilder.CreateSphere("bd",{diameter:.05,segments:8},sc);b.material=M.bead;for(let i=0;i<140;i++){const k=i?b.createInstance("b"+i):b;k.setEnabled(false);k.isPickable=false;beads.push(k)}}
 const toQ=p=>{const f=frameOf(p.nrm);return B.Quaternion.RotationQuaternionFromAxis(new B.Vector3(...f.r),new B.Vector3(...f.u),new B.Vector3(-p.nrm[0],-p.nrm[1],-p.nrm[2]))};
 function show(p){hide(p);const m=buildPart(B,sc,M,p.type,p,false);m.root.position.set(...p.pos);m.root.rotationQuaternion=toQ(p);m.sig=p.val;vis.set(p,m);m.root.getChildMeshes().forEach(x=>{if(x.material!==M.glass)sg.addShadowCaster(x)});redo()}
 function hide(p){const m=vis.get(p);if(m){m.root.getChildMeshes().forEach(x=>sg.removeShadowCaster(x));m.dispose();vis.delete(p);redo()}}
 const boxOf=p=>{const f=frameOf(p.nrm),big=p.type==="mcu",hw=big?.31:.2,hh=big?.35:p.type==="relay"?.18:.12,o=p.type==="bulb"?.28:.12,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const a of[-1,1])for(const c of[-1,1])for(const d of[0,o])for(let k=0;k<3;k++){const v=p.pos[k]+f.r[k]*a*hw+f.u[k]*c*hh+p.nrm[k]*d;b[k]=Math.min(b[k],v);b[k+3]=Math.max(b[k+3],v)}return b};
 const overlap=(a,b,e=0)=>[0,1,2].every(k=>a[k]<b[k+3]-e&&a[k+3]>b[k]+e);
 function fits(p){const b=boxOf(p);if(parts.some(q=>q!==p&&overlap(b,boxOf(q),.01)))return"Another part is already there.";const s=SOL.find(s=>overlap(b,s.b,.012)&&s.tag!=="ground"&&!s.floor);if(s)return s.tag==="wall"?"Not enough room there. Try more in the open.":"Not there. "+(TIPS[s.tag]||TIPS.stuff).split(".")[0]+".";return null}
 function corners(P){const o=[];P.forEach((q,i)=>{const v=new B.Vector3(...q.p);if(!i||i===P.length-1){o.push(v);return}const a=new B.Vector3(...P[i-1].p),c=new B.Vector3(...P[i+1].p),la=B.Vector3.Distance(a,v),lc=B.Vector3.Distance(c,v);if(la<.004||lc<.004){if(la>=.004)o.push(v);return}const r=Math.min(.035,la/2.1,lc/2.1),s=v.add(a.subtract(v).scale(r/la)),e=v.add(c.subtract(v).scale(r/lc));for(let k=0;k<=4;k++){const t=k/4;o.push(s.scale((1-t)*(1-t)).add(v.scale(2*t*(1-t))).add(e.scale(t*t)))}});return o.filter((v,i)=>!i||B.Vector3.Distance(v,o[i-1])>.0008)}
 function sampler(P){const v=P.map(q=>q.p),L=[0];for(let i=1;i<v.length;i++)L.push(L[i-1]+V3.dist(v[i],v[i-1]));const tot=L[L.length-1];return{tot,at(s){if(v.length<2)return v[0];let i=1;while(i<L.length-1&&L[i]<s)i++;const t=L[i]-L[i-1]?Math.max(0,Math.min(1,(s-L[i-1])/(L[i]-L[i-1]))):0;return v[i-1].map((c,k)=>c+(v[i][k]-c)*t)}}}
 function tubeFor(w){if(w.mesh)w.mesh.dispose();const list=[B.MeshBuilder.CreateTube("w",{path:corners(w.P),radius:.0095,tessellation:8,cap:3},sc)];list[0].material=M["wire"+w.col%6];
  w.P.forEach((q,i)=>{if(i&&i<w.P.length-1&&!q.c&&!q.h){const s=rbox(B,sc,.036,.036,.03,.006);s.position.set(...V3.add(q.p,q.n,-.012));s.material=M.white;list.push(s)}});const root=new B.TransformNode("wr",sc);list.forEach(m=>{m.parent=root;m.isPickable=false;m.receiveShadows=true;sg.addShadowCaster(m)});w.mesh=root;redo()}
 function growWire(w,delay=0){w.sm=sampler(w.P);w.g0=performance.now()+delay;w.gT=Math.min(2600,500+w.sm.tot*260);grow.push(w)}
 function killWire(w){if(w.mesh){w.mesh.getChildMeshes().forEach(m=>sg.removeShadowCaster(m));w.mesh.dispose();w.mesh=null}if(w.tmp){w.tmp.dispose();w.tmp=null}grow=grow.filter(g=>g!==w);redo()}
 function addHole(h){if(holes.some(k=>V3.dist(k.a.p,h.a.p)<.02||V3.dist(k.a.p,h.b.p)<.02))return;h.m=[h.a,h.b].map(e=>{const r=new B.TransformNode("h",sc);const d=B.MeshBuilder.CreateCylinder("c",{diameter:.05,height:.004,tessellation:24},sc),t=B.MeshBuilder.CreateTorus("t",{diameter:.052,thickness:.012,tessellation:24},sc);d.material=M.hole;t.material=M.dgrey;d.parent=t.parent=r;d.isPickable=t.isPickable=false;r.position.set(...V3.add(e.p,e.n,-LIFT+.003));const n=new B.Vector3(...e.n);r.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,n,new B.Quaternion());return r});holes.push(h)}
 const pinOf=k=>{const[id,t]=k.split(":").map(Number),p=parts.find(q=>q.id===id);return{p:pinAt3(p,t),n:p.nrm}};
 function putWire(a,b,P,auto,delay){const w={a,b,P,col:wires.length,I:0,born:performance.now(),auto};wires.push(w);growWire(w,delay);return w}
 function place(type,pos,nrm,x={}){const p=mk(type,0,0,Object.assign({pos,nrm},x));parts.push(p);show(p);return p}
 function clearAll(){wires.forEach(killWire);parts.forEach(hide);holes.forEach(h=>h.m.forEach(m=>m.dispose()));holes=[];parts=[];wires=[];wiring=null;arm=null;selp=null;moving=null;hist=[];hand=true;bar()}
 function saveH(){if(ji!==null)return;try{localStorage.setItem("sc-house3",JSON.stringify({parts:parts.map(({id,type,val,on,pos,nrm})=>({id,type,val,on,pos,nrm})),wires:wires.map(({a,b,col,P,auto})=>({a,b,col,P,auto})),holes:holes.map(({a,b})=>({a,b})),prog}))}catch(e){}}
 TB=makeTroubles({B,sc,M,cam3,redo,sg,parts:()=>parts,speaking:()=>speaking(),won:()=>{[523,659,784,1047].forEach((f,k)=>ping(f,k*.1,.3,"triangle"));say(J.win);toast(J.win,4200);const j=ji;setTimeout(()=>{if(H3&&ji===j)finish(J.win)},J.k==="crate"||J.k==="chest"?2600:1700)}});
 function loadH(i){clearAll();ji=i;J=i===null?null:HJ[i];run=newRun();cur=-1;prog=[];TB.set(J&&J.q?J.k:null);document.querySelectorAll("#tray3 button").forEach(b=>b.style.order=J&&J.q&&J.p.some(p=>p[0]===b.dataset.t)?-1:0);$("tray3").scrollLeft=0;$("hint3").style.display=J&&J.q?"":"none";
  if(J&&J.q){$("jt3").innerHTML=`<b>${i+1}. ${J.n}.</b> ${J.d}`;$("chk3").style.display=$("bring3").style.display="none";$("show3").style.display="";$("code3").style.display=J.code?"":"none";cam3.position.set(J.at[0],1.62,J.at[1]);yaw=J.at[2];pitch=J.at[3];say(J.why);bar();return}
  if(J){J.p.forEach(([t,x,y,z,a,b,c])=>place(t,[x,y,z],[a,b,c],{lock:1}));$("jt3").innerHTML=`<b>${i+1}. ${J.n}.</b> ${J.d}`;say(J.d)}
  else{try{const s=JSON.parse(localStorage.getItem("sc-house3"));if(s){s.parts.filter(p=>T[p.type]).forEach(p=>place(p.type,p.pos,p.nrm,{id:p.id,val:p.val,on:p.on}));nid=Math.max(nid,...parts.map(p=>p.id+1));s.holes.forEach(addHole);s.wires.forEach(w=>{const k=putWire(w.a,w.b,w.P,w.auto);k.col=w.col;k.g0=0});prog=s.prog||[]}}catch(e){}
   $("jt3").innerHTML="<b>Your house.</b> Pick a part below, then tap a wall, ceiling or floor to mount it. Tap brass screws to wire."}
  $("chk3").style.display=$("show3").style.display=J?"":"none";$("bring3").style.display=J?"none":"";$("code3").style.display=!J||J.code?"":"none";
  const s=parts[0];if(s){const d=s.nrm[1]?[0,0,-1]:s.nrm;let q=V3.add(s.pos,d,1.9);for(let k=1.9;k>.4&&!free(q[0],q[2]);k-=.15)q=V3.add(s.pos,d,k);cam3.position.set(q[0],1.62,q[2]);yaw=Math.atan2(-d[0],-d[2]);pitch=.06}else{cam3.position.set(3.4,1.62,3.6);yaw=-2.9;pitch=.03}
  bar()}
 /* ---- tapping ---- */
 function ray(sx,sy){const r=sc.createPickingRay(sx,sy,B.Matrix.Identity(),cam3);return[[r.origin.x,r.origin.y,r.origin.z],[r.direction.x,r.direction.y,r.direction.z]]}
 function cast(o,d,list){let best=null,bt=1e9;for(const s of list){const b=s.b;let t0=0,t1=1e9,ax=-1,ok=true;for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-9){if(o[k]<b[k]||o[k]>b[k+3]){ok=false;break}continue}let u=(b[k]-o[k])/d[k],v=(b[k+3]-o[k])/d[k];if(u>v)[u,v]=[v,u];if(u>t0){t0=u;ax=k}t1=Math.min(t1,v);if(t0>t1){ok=false;break}}if(ok&&ax>=0&&t0<bt){bt=t0;best={s,t:t0,ax}}}if(!best)return null;const p=o.map((c,k)=>c+d[k]*best.t),n=[0,0,0];n[best.ax]=-Math.sign(d[best.ax]);return Object.assign(best,{p,n})}
 const solids=()=>SOL.filter(s=>s.ray);
 function seen(p){const o=[cam3.position.x,cam3.position.y,cam3.position.z],d=V3.sub(p,o),L=V3.len(d),h=cast(o,d.map(v=>v/L),solids());return!h||h.t>L-.09}
 const vp=new B.Vector3(),sp2=p=>{vp.set(p[0],p[1],p[2]);const v=B.Vector3.Project(vp,B.Matrix.Identity(),sc.getTransformMatrix(),new B.Viewport(0,0,can.clientWidth,can.clientHeight));return v.z>0&&v.z<1?[v.x,v.y]:null};
 function tip(k){const s=TIPS[k]||TIPS.stuff;toast(s,4200);ping(150,0,.18,"square",.07);if(!speaking())say(s)}
 const speaking=()=>!muted&&!player.paused&&player.currentTime>0&&!player.ended;
 function drillAt(h){if(h.s.tag!=="wall"||h.n[1]){toast("Drill into a wall.");return null}const a=h.ax,s=h.s,p=h.p.slice(),q=p.slice();if(p[1]<.12||p[1]>2.62){toast("Too close to the edge. Drill nearer the middle of the wall.");return null}p[a]+=h.n[a]*LIFT;q[a]=(h.n[a]>0?s.b[a]:s.b[a+3])-h.n[a]*LIFT;for(const e of[p,q]){const k=SOL.find(o=>o.wire&&o!==s&&e.every((c,i)=>c>o.b[i]-.03&&c<o.b[i+3]+.03));if(k&&k.tag!=="wall"){tip(k.tag);return null}}
  const n2=h.n.map(v=>-v),H={a:{p,n:h.n},b:{p:q,n:n2}};addHole(H);for(let i=0;i<7;i++)ping(120+i*9,i*.05,.07,"sawtooth",.06);return holes[holes.length-1]}
 function passHole(h){const A=wiring.P[wiring.P.length-1];for(const[e,f]of[[h.a,h.b],[h.b,h.a]]){const r=layRun(A,e);if(r.path){hist.push(wiring.P.slice());wiring.P=[...wiring.P,...r.path.slice(1)];wiring.P[wiring.P.length-1]={p:e.p,n:e.n,h:1};wiring.P.push({p:f.p,n:f.n,h:1});ping(620,0,.06,"triangle",.07);toast("Through the hole. Walk to the other side and keep going.");return true}}tip(layRun(A,h.a).why);return false}
 function tap(sx,sy){
  const R=30;let bk=null,bd=R;parts.forEach(p=>T[p.type].t.forEach((_,t)=>{const q=pinAt3(p,t),s=sp2(q);if(!s)return;const d=Math.hypot(s[0]-sx,s[1]-sy);if(d<bd&&V3.dist(q,[cam3.position.x,cam3.position.y,cam3.position.z])<7&&seen(q)){bd=d;bk=p.id+":"+t}}));
  const[o,d]=ray(sx,sy),h=cast(o,d,solids()),ph=cast(o,d,parts.map(p=>({b:boxOf(p),part:p})));
  if(bk&&arm!=="drill"&&!(arm&&arm!=="drill")&&!moving){
   if(!wiring){wiring={a:bk,P:[pinOf(bk)]};selp=null;hist=[];ping(700,0,.05,"triangle",.07);bar();return}
   if(bk===wiring.a){wiring=null;bar();return}
   if(wires.some(w=>(w.a===bk&&w.b===wiring.a)||(w.b===bk&&w.a===wiring.a))){toast("Those two are already joined.");return}
   const r=layRun(wiring.P[wiring.P.length-1],pinOf(bk));if(!r.path){tip(r.why);return}
   putWire(wiring.a,bk,[...wiring.P,...r.path.slice(1)]);wiring=null;ping(900,0,.08,"triangle",.08);saveH();bar();return}
  if(!arm&&!wiring&&!moving&&TB.tapKey(sx,sy,sp2))return;
  if(ph&&(!h||ph.t<h.t)&&!arm&&!wiring&&!moving){const p=ph.s.part;if(T[p.type].tog&&!p.dead){p.on=!p.on;ping(p.on?700:450,0,.05,"square",.05)}selp=p;bar();return}
  if(!h){return}
  const hole=holes.find(k=>[k.a,k.b].some(e=>{const s=sp2(e.p);return s&&Math.hypot(s[0]-sx,s[1]-sy)<26&&seen(e.p)}));
  if(arm==="drill"){const k=hole||drillAt(h);if(k&&wiring)passHole(k);if(k){arm=null}bar();return}
  if(arm||moving){if(!h.s.surf){toast("Parts go on a wall, ceiling, floor or the ground.");return}if(h.t>6){toast("Walk closer first.");return}
   const type=moving?moving.type:arm,p=moving||mk(type,0,0,{}),old=[p.pos,p.nrm];p.pos=h.p.map(v=>Math.round(v*50)/50);p.pos[h.ax]=h.p[h.ax];p.nrm=h.n;if(J&&J.q&&J.ring[0]===type&&V3.dist(p.pos,J.ring[1])<.6){p.pos=J.ring[1].slice();p.nrm=J.ring[2].slice()}const bad=fits(p);if(bad){[p.pos,p.nrm]=old;toast(bad);return}
   if(moving){const id=p.id+":";wires.filter(w=>w.a.startsWith(id)||w.b.startsWith(id)).forEach(w=>{killWire(w);wires=wires.filter(q=>q!==w)});moving=null}else parts.push(p);show(p);arm=null;selp=p;ping(300,0,.07,"square",.08);ping(240,.09,.07,"square",.08);saveH();bar();return}
  if(wiring){if(hole){passHole(hole);bar();return}if(!h.s.surf){tip(h.s.tag);return}const q=h.p.slice();q[h.ax]+=h.n[h.ax]*LIFT;const r=layRun(wiring.P[wiring.P.length-1],{p:q,n:h.n});if(!r.path){tip(r.why);return}hist.push(wiring.P.slice());wiring.P=[...wiring.P,...r.path.slice(1)];ping(520,0,.05,"triangle",.07);bar();return}
  /* tap a wire to select it */
  let bw=null,wd=18;wires.forEach(w=>{const s=w.sm||sampler(w.P);for(let u=0;u<=s.tot;u+=.12){const q=s.at(u),z=sp2(q);if(z){const e=Math.hypot(z[0]-sx,z[1]-sy);if(e<wd&&seen(q)){wd=e;bw=w}}}});selp=bw;bar()}
 /* ---- bar and buttons ---- */
 function bar(){const e=$("bar3");let s="";
  if(wiring)s=`<span>Tap the next spot on the wall, or a brass screw to finish. ${wlen(wiring.P).toFixed(1)} m</span><button data-k="auto">Find a path for me</button><button data-k="undo">Undo bend</button><button data-k="drill" class="${arm==="drill"?"on":""}">Drill</button><button data-k="cancel">Cancel</button>`;
  else if(arm==="drill")s=`<span>Tap a wall to drill through it.</span><button data-k="cancel">Cancel</button>`;
  else if(arm||moving)s=`<span>Tap a wall, ceiling or floor to mount the ${T[arm||moving.type].n.toLowerCase()}.</span><button data-k="cancel">Cancel</button>`;
  else if(selp&&selp.P)s=`<span>Wire, ${wlen(selp.P).toFixed(1)} m</span><button data-k="del">Take it out</button><button data-k="x">Close</button>`;
  else if(selp){const p=selp,D=T[p.type];s=`<span><b>${D.n}.</b> ${D.info}</span>${p.type==="resistor"?[100,330,1000,4700].map(v=>`<button data-v="${v}" class="${p.val===v?"on":""}">${v}</button>`).join(""):""}${p.type==="pot"?`<input type="range" id="pot3" min="0" max="300" step="5" value="${p.val}">`:""}${D.hold?'<button id="hold3">Hold to press</button>':""}${p.dead?'<button data-k="fix">Replace it</button>':""}${p.lock?"":'<button data-k="move">Move</button><button data-k="del">Remove</button>'}<button data-k="x">Close</button>`}
  e.innerHTML=s;e.style.display=s?"flex":"none";
  e.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>act(b.dataset.k));e.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{selp.val=+b.dataset.v;show(selp);saveH();bar()});
  if($("pot3"))$("pot3").oninput=v=>selp.val=+v.target.value;const hb=$("hold3");if(hb){hb.onpointerdown=v=>{hb.setPointerCapture(v.pointerId);selp.on=true};hb.onpointerup=hb.onpointercancel=()=>{if(selp)selp.on=false}}
  document.querySelectorAll("#tray3 button").forEach(b=>b.classList.toggle("on",b.dataset.t===arm));$("drill3").classList.toggle("on",arm==="drill")}
 function act(k){
  if(k==="cancel"){wiring=null;arm=null;moving=null}if(k==="x")selp=null;if(k==="drill")arm=arm==="drill"?null:"drill";
  if(k==="undo"){if(hist.length)wiring.P=hist.pop();else wiring=null}
  if(k==="move"){moving=selp;selp=null}if(k==="fix"){selp.dead=false}
  if(k==="del"){if(selp.P){killWire(selp);wires=wires.filter(w=>w!==selp)}else{const id=selp.id+":";wires.filter(w=>w.a.startsWith(id)||w.b.startsWith(id)).forEach(killWire);wires=wires.filter(w=>!w.a.startsWith(id)&&!w.b.startsWith(id));hide(selp);parts=parts.filter(p=>p!==selp)}selp=null;saveH()}
  if(k==="auto"){const from=wiring;pickEnd(from);return}bar()}
 /* choose the far end from a list, then the finder routes it */
 function pickEnd(w){const opts=[];parts.forEach(p=>T[p.type].t.forEach((q,t)=>{const k=p.id+":"+t;if(p.id!==+w.a.split(":")[0])opts.push([k,T[p.type].n+(q[2]?" "+q[2]:t?" right side":" left side")])}));
  modal(`<h2>Where should it go?</h2><div class="jobs">${opts.map(([k,n])=>`<button data-e="${k}">${n}</button>`).join("")||"<p>Mount another part first.</p>"}</div><p><button id="pex">Back</button></p>`);$("pex").onclick=close_;
  $("sheet").querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{close_();const r=autoWire(w.P[w.P.length-1],pinOf(b.dataset.e));if(!r){toast("No clear path there. Try moving a part.");return}r.holes.forEach(addHole);putWire(w.a,b.dataset.e,[...w.P,...r.path.slice(1)],1);wiring=null;hand=false;saveH();bar()})}
 function solution(){const L=[];if(J.q){clearAll();run=newRun();J.p.forEach(([t,x,y,z,a,b,c])=>place(t,[x,y,z],[a,b,c]))}wires.forEach(killWire);wires=[];holes.forEach(h=>h.m.forEach(m=>m.dispose()));holes=[];if(!J.q){parts.filter(p=>!p.lock).forEach(hide);parts=parts.filter(p=>p.lock)}J.s.forEach(([a,b],i)=>{const f=s=>{const[k,t]=s.split(".").map(Number);return parts[k].id+":"+t};const r=autoWire(pinOf(f(a)),pinOf(f(b)));if(!r){L.push(i);return}r.holes.forEach(addHole);putWire(f(a),f(b),r.path,1,i*900)});if(J.sol){prog=J.sol.map(b=>({...b}));run=newRun()}return L}
 function par(){if(J.par)return J.par;let L=0;J.s.forEach(([a,b])=>{const q=s=>{const[k,t]=s.split(".").map(Number),p=J.p[k];return{p:pinAt3({type:p[0],pos:p.slice(1,4),nrm:p.slice(4)},t),n:p.slice(4)}};const r=autoWire(q(a),q(b));if(r)L+=wlen(r.path)});return J.par=L*1.25}
 function check(){if(parts.some(p=>p.dead)){toast("Something burned out. Tap it and choose Replace it.");return}let ok=false;try{ok=J.ok()}catch(e){}
  if(!ok){toast(J.code?"Not yet. Check the wires, then the code.":"Not yet. Follow the loop from battery + all the way home to -.",3600);return}
  [523,659,784,1047].forEach((f,k)=>ping(f,k*.1,.3,"triangle"));say(HWIN);finish(HWIN)}
 function finish(line){
  const L=wires.reduce((s,w)=>s+wlen(w.P),0),P=par(),st=1+(wires.every(w=>!w.auto)?1:0)+(L<=P?1:0);hDone[ji]=Math.max(hDone[ji]||0,st);try{localStorage.setItem("sc-h3done",JSON.stringify(hDone))}catch(e){}
  const star=on=>`<svg width="44" height="44" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8z" fill="${on?"#ffc93a":"none"}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,last=ji===NTR-1,nx=last?null:ji+1<HJ.length?ji+1:null;
  modal(`<h2>${J.q?J.n+": fixed!":"It works!"}</h2>${J.q?`<p>${line}</p>`:""}<p>${[1,2,3].map(i=>star(i<=st)).join("")}</p><p>${wires.every(w=>!w.auto)?"You routed every wire yourself.":"Route every wire yourself for another star."} You used ${L.toFixed(1)} m of wire${L<=P?", nice and short.":`. Under ${P.toFixed(1)} m earns a star.`}</p><p><button id="nx3">${nx===null?"Build freely":J.q?"Next mission":"Next job"}</button> <button id="sy3">Stay here</button></p>`);
  $("nx3").onclick=()=>{close_();loadH(nx)};$("sy3").onclick=close_}
 /* copy the whiteboard circuit into the house */
 function bring(){const src=back.parts;if(!src.length){toast("The whiteboard is empty. Draw something there first.");return}
  const ceil=[[2.6,2.4],[4.4,2.4],[2.6,3.6],[4.4,3.6],[3.4,1.3],[1.6,1.9]].map(q=>[[q[0],2.7,q[1]],[0,-1,0]]),wal=[];for(const y of[1.55,1.05,2.1])for(let x=1.75;x<4.4;x+=.62)wal.push([[x,y,.07],[0,0,1]]);for(const y of[1.7,2.15])for(let x=1;x<4.2;x+=.62)wal.push([[x,y,5],[0,0,-1]]);
  const made=new Map();let miss=0;src.forEach(p=>{const L=["bulb","motor"].includes(p.type)?[...ceil,...wal]:[...wal,...ceil];for(const[pos,nrm]of L){const t={type:p.type,pos,nrm};if(!fits(t)){made.set(p.id,place(p.type,pos,nrm,{val:p.val}));return}}miss++});
  let lost=0;back.wires.forEach((w,i)=>{const f=k=>{const[id,t]=k.split(":");return made.has(+id)?made.get(+id).id+":"+t:null},a=f(w.a),b=f(w.b);const r=a&&b&&autoWire(pinOf(a),pinOf(b));if(!r){lost++;return}r.holes.forEach(addHole);putWire(a,b,r.path,1,i*500)});if(!prog.length)prog=back.prog.map(b=>({...b}));run=newRun();saveH();toast(miss||lost?"Most of it is in. Some parts did not fit.":"Your whiteboard circuit is in the workshop.")}
 /* ---- walking ---- */
 let yaw=0,pitch=0,mx=0,my=0;const keys={},pt=new Map();const free=(x,z)=>Math.abs(x)<23&&Math.abs(z)<23&&!SOL.some(s=>s.walk&&x>s.b[0]-.2&&x<s.b[3]+.2&&z>s.b[2]-.2&&z<s.b[5]+.2&&s.b[4]>.15&&s.b[1]<1.7);
 const typing=()=>/INPUT|SELECT|TEXTAREA/.test(document.activeElement&&document.activeElement.tagName);
 const kd=e=>{if(!typing())keys[e.key.toLowerCase()]=1;if(e.key==="Escape"&&(wiring||arm||moving))act("cancel")},ku=e=>keys[e.key.toLowerCase()]=0;addEventListener("keydown",kd);addEventListener("keyup",ku);
 const st=$("stick"),kn=$("knob");let sid=null;
 st.onpointerdown=e=>{sid=e.pointerId;st.setPointerCapture(sid);st.onpointermove(e)};
 st.onpointermove=e=>{if(e.pointerId!==sid)return;const r=st.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/42,y=(e.clientY-r.top-r.height/2)/42;const l=Math.max(1,Math.hypot(x,y));mx=x/l;my=y/l;kn.style.transform=`translate(${mx*30}px,${my*30}px)`};
 st.onpointerup=st.onpointercancel=()=>{sid=null;mx=my=0;kn.style.transform=""};
 let look=null;can.onpointerdown=e=>{audio();if(look)return;look={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,id:e.pointerId,t:performance.now()};try{can.setPointerCapture(e.pointerId)}catch(_){}
  const r=can.getBoundingClientRect(),[o,d]=ray(e.clientX-r.left,e.clientY-r.top),ph=cast(o,d,parts.map(p=>({b:boxOf(p),part:p})));if(ph&&T[ph.s.part.type].hold&&!wiring&&!arm&&!moving){const h=cast(o,d,solids());if(!h||ph.t<h.t){look.hold=ph.s.part;ph.s.part.on=true}}};
 can.onpointermove=e=>{if(!look||e.pointerId!==look.id)return;if(!look.mv&&Math.hypot(e.clientX-look.x0,e.clientY-look.y0)<9)return;if(!look.mv){look.mv=1;look.x=e.clientX;look.y=e.clientY}const k=touch?.0062:.0042;yaw+=(e.clientX-look.x)*k;pitch=Math.max(-1.35,Math.min(1.35,pitch+(e.clientY-look.y)*k));look.x=e.clientX;look.y=e.clientY};
 can.onpointerup=can.onpointercancel=e=>{if(!look||e.pointerId!==look.id)return;const L=look;look=null;if(L.hold)L.hold.on=false;if(!L.mv&&e.type==="pointerup"){const r=can.getBoundingClientRect();tap(e.clientX-r.left,e.clientY-r.top)}};
 /* ---- labels drawn over the picture ---- */
 const ov=$("ov3"),oc=ov.getContext("2d");let od=1;
 const rs=()=>{engine.resize();od=Math.min(2,devicePixelRatio||1);ov.width=can.clientWidth*od;ov.height=can.clientHeight*od;cam3.fov=can.clientWidth<can.clientHeight?1.22:.95};addEventListener("resize",rs);
 let vt=0;const visc=new Map();
 function overlay(now){oc.setTransform(od,0,0,od,0,0);const w=can.clientWidth,h=can.clientHeight;oc.clearRect(0,0,w,h);const o=[cam3.position.x,cam3.position.y,cam3.position.z];const chk=now>vt;if(chk)vt=now+180;
  const font=look3==="sketch"||look3==="chalk"?'"Patrick Hand",cursive':"system-ui,sans-serif";const word=(s,x,y,z,c="#fff")=>{oc.font=`600 ${z}px ${font}`;oc.textAlign="center";oc.textBaseline="middle";oc.lineWidth=3.5;oc.strokeStyle="#000a";oc.lineJoin="round";oc.strokeText(s,x,y);oc.fillStyle=c;oc.fillText(s,x,y)};
  parts.forEach(p=>{const D=V3.dist(p.pos,o);if(chk)visc.set(p.id,seen(V3.add(p.pos,p.nrm,.1)));const s=sp2(p.pos),see=visc.get(p.id);
   if(!see||!s||s[0]<0||s[0]>w||s[1]<0||s[1]>h){if(J&&(wiring||wires.length<J.s.length)){/* pointer to parts out of view */const f=V3.sub(p.pos,o),a=Math.atan2(f[0],f[2])-yaw,x=Math.sin(a),z=Math.cos(a);const px=z>.2&&s?Math.max(46,Math.min(w-46,s[0])):x<0?46:w-46,py=z>.2&&s?Math.max(150,Math.min(h-250,s[1])):h*.4+(p.id%5)*24;oc.globalAlpha=.75;word((px<=46?"< ":"")+T[p.type].n+" "+D.toFixed(0)+" m"+(px>=w-46?" >":""),Math.max(70,Math.min(w-70,px)),py,12,"#ffe08a");oc.globalAlpha=1}return}
   if(D<5.5)T[p.type].t.forEach((q,t)=>{const z=sp2(pinAt3(p,t));if(!z)return;const k=p.id+":"+t,r=Math.max(5,Math.min(13,20/D)),on=wiring&&wiring.a===k;oc.lineWidth=2.5;oc.strokeStyle=on?"#ff9a1f":wiring?"#7dff9a":"#ffd65a";oc.beginPath();oc.arc(z[0],z[1],r+(wiring&&!on?Math.sin(now/200)*1.5:0),0,7);oc.stroke();if(q[2]&&D<3.2)word(q[2],z[0],z[1]-r-9,13,q[2]==="+"?"#ff8a7a":"#fff")});
   if(D>1.6&&D<7||selp===p){const z=sp2(V3.add(p.pos,frameOf(p.nrm).u,p.type==="mcu"?.42:.2));if(z)word(T[p.type].n,z[0],z[1],13)}});
  if(J&&J.q&&!TB.won&&!parts.some(p=>V3.dist(p.pos,J.ring[1])<.3)){const[t,q,n]=J.ring,f=frameOf(n),pts=[],see=V3.dist(q,o)<12&&seen(V3.add(q,n,.06)),R=.24+.02*Math.sin(now/260);if(see){for(let i=0;i<=32;i++){const a=i/32*6.283,z=sp2(V3.add(V3.add(V3.add(q,f.r,Math.cos(a)*R),f.u,Math.sin(a)*R),n,.02));if(z)pts.push(z)}if(pts.length>30){oc.lineWidth=4;oc.strokeStyle="#ffb52e";oc.setLineDash([10,7]);oc.lineDashOffset=-now/50;oc.beginPath();pts.forEach((z,i)=>i?oc.lineTo(z[0],z[1]):oc.moveTo(z[0],z[1]));oc.stroke();oc.setLineDash([]);const z=sp2(q);if(z){word(T[t].n,Math.max(60,Math.min(w-60,z[0])),z[1]-6,15,"#ffe08a");word("goes here",Math.max(60,Math.min(w-60,z[0])),z[1]+11,12,"#fff")}}}}
  if(wiring){oc.lineWidth=4;oc.strokeStyle="#ff9a1f";oc.setLineDash([9,7]);oc.lineDashOffset=-now/40;oc.beginPath();let pen0=false;const sm=sampler(wiring.P);for(let u=0;u<=sm.tot+.0001;u+=Math.max(.04,sm.tot/160)){const z=sp2(sm.at(u));if(z){pen0?oc.lineTo(z[0],z[1]):oc.moveTo(z[0],z[1]);pen0=true}else pen0=false}oc.stroke();oc.setLineDash([]);const e=sp2(wiring.P[wiring.P.length-1].p);if(e){oc.fillStyle="#ff9a1f";oc.beginPath();oc.arc(e[0],e[1],7,0,7);oc.fill()}}}
 /* ---- frame ---- */
 let slow=0,step0=0,bumpT=0;
 const loop=()=>{const dt=Math.min(.05,engine.getDeltaTime()/1000),now=performance.now();
  const f=-my+(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),sd=mx+(keys.d?1:0)-(keys.a?1:0);yaw+=((keys.arrowright?1:0)-(keys.arrowleft?1:0))*dt*1.9;const v=2.5*(keys.shift?1.8:1);
  const nx=cam3.position.x+(Math.sin(yaw)*f+Math.cos(yaw)*sd)*dt*v,nz=cam3.position.z+(Math.cos(yaw)*f-Math.sin(yaw)*sd)*dt*v;const px=cam3.position.x,pz=cam3.position.z,stuckIn=TB.block(px,pz);let bump=0;const ok2=(x,z)=>{if(!free(x,z))return false;if(!stuckIn&&TB.block(x,z)){bump=1;return false}return true};if(ok2(nx,pz))cam3.position.x=nx;if(ok2(cam3.position.x,nz))cam3.position.z=nz;if(bump&&now>bumpT&&J&&J.q){bumpT=now+7000;toast(J.d,3600)}
  TB.tick(dt,now);const dm=TB.dim(),ip=sc.imageProcessingConfiguration;ip.exposure=(look3==="real"?1.12:1.3)*(1-.93*dm);
  const out=Math.abs(cam3.position.x)>6.1||Math.abs(cam3.position.z)>5.1;cam3.position.y+=((out?1.52:1.62)-cam3.position.y)*.2;cam3.rotation.set(pitch,yaw,0);
  let li=0;parts.forEach(p=>{const m=vis.get(p);if(!m)return;const pw=power(p);m.update(pw);if((p.type==="bulb"||p.type==="led"||p.type==="rgb"||p.type==="heater")&&pw>.03&&li<4){const l=lamps[li++],k=Math.min(1,pw);l.position.set(...V3.add(p.pos,p.nrm,p.type==="bulb"?.42:.2));l.intensity=k*(p.type==="bulb"?8:4);const c=p.type==="bulb"?[1,.76,.46]:p.type==="rgb"?p.lit:p.type==="led"?[1,.2,.12]:[1,.36,.08];l.diffuse.set(...c)}});for(;li<4;li++)lamps[li].intensity=0;
  grow.slice().forEach(w=>{const u=(now-w.g0)/w.gT;if(u<0)return;if(u>=1||!w.g0){if(w.tmp){w.tmp.dispose();w.tmp=null}grow=grow.filter(g=>g!==w);tubeFor(w);return}const n=64,L=Math.max(.02,w.sm.tot*u*u*(3-2*u)),P=[];for(let i=0;i<n;i++)P.push(new B.Vector3(...w.sm.at(L*i/(n-1))));w.tmp=B.MeshBuilder.CreateTube("g",w.tmp?{path:P,instance:w.tmp}:{path:P,radius:.0095,tessellation:6,updatable:true},sc);w.tmp.material=M["wire"+w.col%6];w.tmp.isPickable=false});
  let bi=0;wires.forEach(w=>{if(Math.abs(w.I)<.002||!w.mesh)return;const s=w.sm||(w.sm=sampler(w.P)),gap=.34;w.ph=((w.ph||0)+dt*Math.sign(w.I)*Math.min(1.5,.3+Math.abs(w.I)*5)*.9)%gap;for(let u=(w.ph+gap)%gap;u<s.tot&&bi<beads.length;u+=gap){const q=s.at(u);if(V3.dist(q,[cam3.position.x,cam3.position.y,cam3.position.z])>9)continue;const b=beads[bi++];b.setEnabled(true);b.position.set(q[0],q[1],q[2])}});for(;bi<beads.length;bi++)beads[bi].setEnabled(false);
  sc.render();overlay(now);
  /* ease off sharpness if the phone struggles */
  const fps=engine.getFps();if(now>step0){step0=now+1500;if(fps<27&&qual>.8){if(++slow>1){qual=Math.max(.8,qual*.85);engine.setHardwareScalingLevel(1/qual);slow=0;if(pipe&&qual<1.1)pipe.samples=1}}else slow=0}};engine.runRenderLoop(loop);
 /* ---- wire up the page ---- */
 const tr=$("tray3");tr.innerHTML="";Object.keys(T).forEach(k=>{const b=document.createElement("button");b.className="part";b.dataset.t=k;const i=new Image();i.src=SPRITES[k][0];const s=k==="mcu"||k==="relay";i.className=s?"far":"";const f=document.createElement("span");f.className="pic";f.append(i);b.append(f,T[k].n);b.onclick=()=>{audio();wiring=null;moving=null;selp=null;arm=arm===k?null:k;bar()};tr.append(b)});
 $("drill3").onclick=()=>{act("drill")};$("chk3").onclick=check;$("bring3").onclick=bring;$("wipe3").onclick=()=>{if(J)loadH(ji);else{modal('<h2>Clear the house?</h2><p>This takes out every part and wire you put in.</p><p><button id="cy">Clear it</button> <button id="cn">Keep it</button></p>');$("cy").onclick=()=>{close_();clearAll();prog=[];saveH()};$("cn").onclick=close_}};
 $("show3").onclick=()=>{const L=solution();hand=false;toast(L.length?"Could not route every wire.":"Watch the wires run. Follow them through the house.")};
 $("hint3").onclick=()=>{if(J&&J.q){toast(J.hint,9000);say(J.hint)}};
 $("jobs3").onclick=()=>{modal(`<h2>The house</h2>${hjList()}`);$("sheet").querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{close_();loadH(+b.dataset.h<0?null:+b.dataset.h)})};
 $("look3b").onclick=lookSheet;$("say3").onclick=()=>say(J?J.why||J.d:$("jt3").textContent);
 const codeEl=$("code");$("code3").onclick=()=>{const o=$("cs3");o.style.display="flex";o.append(codeEl);codeEl.style.display="block";codeEl.classList.add("in3");drawCode()};const closeCode=()=>{$("cs3").style.display="none";codeEl.classList.remove("in3");$("main").append(codeEl);codeEl.style.display="none";saveH()};$("cx3").onclick=closeCode;
 H3={loop,TB,sun,M,look:v=>setLook(v),tap,sc,cam:cam3,engine,loadH,solution,check,bring,get st(){return{wiring,arm,holes,wires,parts,yaw,pitch}},goto(x,z,y,p=0){cam3.position.set(x,1.62,z);yaw=y;pitch=p},sp2,HJcheck:()=>J.ok(),par,
  close(){saveH();hush();say.n++;closeCode();clearInterval(tm);engine.stopRenderLoop();clearAll();sc.dispose();engine.dispose();removeEventListener("keydown",kd);removeEventListener("keyup",ku);removeEventListener("resize",rs);$("walk").style.display="none";({parts,wires,prog,level,run}=back);cur=-1;H3=null;setView(back.view==="code"?"board":back.view)}};
 const tm=setInterval(saveH,5000);rs();setLook(look3);{const f=TR.findIndex((q,i)=>!hDone[i]);loadH(job===undefined?(f<0?null:f):job)}}
