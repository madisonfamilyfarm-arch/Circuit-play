/* ===== materials, textures and detailed 3D models of every part ===== */
const G3=.0042; /* metres per whiteboard unit */
function noiseTile(n,cells,rng){const g=new Float32Array(cells*cells);for(let i=0;i<g.length;i++)g[i]=rng();const o=new Float32Array(n*n),s=t=>t*t*(3-2*t);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*cells,v=y/n*cells,x0=u|0,y0=v|0,a=s(u-x0),b=s(v-y0),x1=(x0+1)%cells,y1=(y0+1)%cells;
  o[y*n+x]=(g[y0*cells+x0]*(1-a)+g[y0*cells+x1]*a)*(1-b)+(g[y1*cells+x0]*(1-a)+g[y1*cells+x1]*a)*b}return o}
function noiseA(n,cx,cy,rng){const g=new Float32Array(cx*cy);for(let i=0;i<g.length;i++)g[i]=rng();const o=new Float32Array(n*n),s=t=>t*t*(3-2*t);for(let y=0;y<n;y++){const v=y/n*cy,y0=v|0,b=s(v-y0),y1=(y0+1)%cy;for(let x=0;x<n;x++){const u=x/n*cx,x0=u|0,a=s(u-x0),x1=(x0+1)%cx;o[y*n+x]=(g[y0*cx+x0]*(1-a)+g[y0*cx+x1]*a)*(1-b)+(g[y1*cx+x0]*(1-a)+g[y1*cx+x1]*a)*b}}return o}
function rngOf(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
const NZ={};const nz=(c,s=1)=>NZ[c+"_"+s]||(NZ[c+"_"+s]=noiseTile(512,c,rngOf(c*77+s*13+5)));
const nza=(a,b)=>NZ["a"+a+"_"+b]||(NZ["a"+a+"_"+b]=noiseA(512,a,b,rngOf(a*131+b*17+3)));
/* each surface: colour and height for a pixel (0..511) */
const SURF={
 oak(x,y){const row=y>>6,off=(row*197)%512,px=(x+off)%512,pl=(px/256|0)+row*2,t=((pl*73)%17)/17;const g=nza(3,40)[y*512+(x+row*61+pl*90)%512],f=nza(7,190)[y*512+(x+pl*37)%512];
  const seam=(y%64<2||px%256<2)?1:0,k=.72+.2*t+.22*(g-.5)+.16*(f-.5);return[176*k,126*k,80*k,seam?0:.7+.12*f,seam]},
 plaster(x,y){const a=nz(64)[y*512+x],b=nz(8,2)[y*512+x],c=nz(200)[y*512+x],k=.965+.03*(b-.5)+.02*(a-.5);return[236*k,230*k,218*k,.5+.25*a+.12*c,0]},
 ceil(x,y){const c=nz(128)[y*512+x],a=nz(32)[y*512+x];const k=.97+.03*(a-.5);return[242*k,240*k,234*k,.4+.5*c*a,0]},
 tile(x,y){const gx=x%128,gy=y%128,s=gx<4||gy<4,id=((x>>7)*5+(y>>7)*11)%7/7,a=nz(16)[y*512+x];const k=.93+.05*id+.05*(a-.5);return s?[150,146,140,.1,1]:[222*k,219*k,210*k,.8,0]},
 siding(x,y){const v=y%128,a=nz(64)[((y>>1)*512)+x],k=(v<5?.55:.93+.05*v/128)+.04*(a-.5);return[222*k,226*k,224*k,1-v/128*.75,0]},
 shingle(x,y){const r=y>>6,px=(x+(r%2)*32)%512,v=y%64,s=px%64<3||v<4,id=(((px>>6)*37+r*61)%23)/23,a=nz(200)[y*512+x];const k=(s?.5:.8+.3*id)+.25*(a-.5);return[88*k,86*k,92*k,s?0:1-v/64*.6,0]},
 grass(x,y){const a=nz(200)[y*512+x],b=nz(16)[y*512+x],c=nz(128,2)[y*512+((x>>1))];const k=.6+.5*a*c+.35*b;return[86*k,118*k,52*k,a,0]},
 cloth(x,y){const w=((x>>2)+(y>>2))%2,a=nz(64)[y*512+x];const k=.84+.1*w+.12*(a-.5);return[255*k,255*k,255*k,.4+.4*w,0]},
 wood(x,y){const i=y*512+x,a=nza(3,26)[i],f=nza(7,170)[i],c=nza(2,7)[i];const k=.78+.2*(a-.5)+.2*(f-.5)+.14*(c-.5);return[255*k,253*k,248*k,.5+.3*f,0]},
 brick(x,y){const r=y>>5,px=(x+(r%2)*32)%512,s=px%64<4||y%32<4,id=(((px>>6)*37+r*61)%23)/23,a=nz(128)[y*512+x];const k=.75+.3*id+.25*(a-.5);return s?[176,168,158,.1,1]:[160*k,82*k,62*k,.7+.2*a,0]},
 peg(x,y){const gx=x%64-32,gy=y%64-32,h=gx*gx+gy*gy<60,a=nz(128)[y*512+x];const k=.95+.1*(a-.5);return h?[40,30,22,0,1]:[186*k,146*k,98*k,.7,0]},
 boards(x,y){const w=x%64,id=((x>>6)*37%11)/11,g=nza(26,3)[((y+(x>>6)*83)%512)*512+x],f=nza(170,7)[((y+(x>>6)*57)%512)*512+x],s=w<3;const k=s?.35:.78+.2*id+.16*(g-.5)+.14*(f-.5);return[255*k,255*k,255*k,s?0:.7+.2*f,0]},
 hay(x,y){const a=nz(200,7)[y*512+((x>>3)+y*3)%512],b=nz(200,8)[((y+(x>>1))%512)*512+x],c=nz(16,2)[y*512+x];const k=.55+.4*a+.3*b*a+.15*(c-.5);return[255*k,235*k,190*k,a,0]},
 path(x,y){const a=nz(128)[y*512+x],b=nz(32)[y*512+x];const k=.75+.3*a+.15*(b-.5);return[176*k,170*k,160*k,a,0]}
};
function makeMats(B,sc,simple){
 const M={},tx={};
 function surf(name,bump){if(tx[name])return tx[name];const n=512,mk=()=>{const c=document.createElement("canvas");c.width=c.height=n;return c},ca=mk(),cb=mk(),a=ca.getContext("2d"),b=cb.getContext("2d"),ia=a.createImageData(n,n),ib=b.createImageData(n,n),h=new Float32Array(n*n),f=SURF[name];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=f(x,n-1-y),i=(y*n+x);ia.data.set([p[0],p[1],p[2],255],i*4);h[i]=p[3]}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*bump,dy=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*bump,l=1/Math.hypot(dx,dy,1);ib.data.set([(-dx*l*.5+.5)*255,(dy*l*.5+.5)*255,(l*.5+.5)*255,255],i*4)}
  a.putImageData(ia,0,0);b.putImageData(ib,0,0);
  const T2=(c,g)=>{const t=new B.DynamicTexture(name+g,c,sc,true);t.update(true);t.anisotropicFilteringLevel=8;return t};
  return tx[name]={a:T2(ca,"a"),b:T2(cb,"b")}}
 const lin=h=>B.Color3.FromHexString(h).toLinearSpace();
 function P(k,hex,me,ro,o={}){let m;Object.defineProperty(M,k,{configurable:true,enumerable:true,get(){if(m)return m;m=new B.PBRMaterial(k,sc);m.albedoColor=lin(hex);m.metallic=me;m.roughness=ro;m.maxSimultaneousLights=6;
  if(o.t){const s=surf(o.t,o.b||2);const w=(t)=>{const c=t.clone();c.uScale=c.vScale=1/(o.s||1);return c};const a=o.s===1?s.a:new B.DynamicTexture(k+"a",s.a.getContext().canvas,sc,true),b=o.s===1?s.b:new B.DynamicTexture(k+"b",s.b.getContext().canvas,sc,true);if(o.s!==1){a.update(true);b.update(true);a.anisotropicFilteringLevel=b.anisotropicFilteringLevel=8}
   a.uScale=a.vScale=b.uScale=b.vScale=1/(o.s||1);a.wrapU=a.wrapV=b.wrapU=b.wrapV=1;m.albedoTexture=a;m.bumpTexture=b}
  if(o.al){m.alpha=o.al;m.backFaceCulling=o.two?false:true}if(o.two)m.backFaceCulling=false;
  if(o.cc){m.clearCoat.isEnabled=true;m.clearCoat.intensity=o.cc;m.clearCoat.roughness=.12}
  if(o.em)m.emissiveColor=lin(o.em);return m}})}
 P("plaster","#ffffff",0,.92,{t:"plaster",b:1.6,s:1.5});P("bedwall","#c9d9e6",0,.92,{t:"plaster",b:1.6,s:1.5});P("kitwall","#dfe6d2",0,.92,{t:"plaster",b:1.6,s:1.5});P("shopwall","#d9cdb8",0,.92,{t:"plaster",b:1.6,s:1.5});
 P("ceil","#ffffff",0,.95,{t:"ceil",b:.7,s:1.4,em:"#8a867f"});P("oak","#ffffff",0,.42,{t:"oak",b:1.1,s:1.7});P("tile","#ffffff",0,.25,{t:"tile",b:1.4,s:1.6});P("concrete","#b9b4ab",0,.85,{t:"path",b:.6,s:2});
 P("siding","#ffffff",0,.6,{t:"siding",b:3,s:.62});P("shingle","#ffffff",0,.9,{t:"shingle",b:3,s:1.6});P("grass","#ffffff",0,1,{t:"grass",b:3,s:2.2});P("brick","#ffffff",0,.9,{t:"brick",b:2,s:1});P("path","#ffffff",0,.9,{t:"path",b:1.5,s:1.4});P("peg","#ffffff",0,.8,{t:"peg",b:2,s:.4});
 P("trim","#f4f2ec",0,.4);P("sofa","#47616f",0,.95,{t:"cloth",b:1.2,s:.25});P("cush","#c98a3c",0,.95,{t:"cloth",b:1.2,s:.2});P("sheet","#f2efe8",0,.95,{t:"cloth",b:.8,s:.3});P("quilt","#5f7fa6",0,.95,{t:"cloth",b:1.2,s:.3});P("rug","#9c4a3c",0,1,{t:"cloth",b:2,s:.12});P("rug2","#d8cbb0",0,1,{t:"cloth",b:2,s:.12});
 P("walnut","#8a5a38",0,.45,{t:"wood",b:.6,s:1.1});P("pine","#dcb47e",0,.55,{t:"wood",b:.6,s:1.1});P("cab","#f0ede4",0,.35);P("counter","#3c3f43",0,.18,{cc:.4});P("ply","#dcbd92",0,.6,{t:"wood",b:.25,s:2.6});
 P("steel","#c4c8cc",1,.28);P("dsteel","#8c9197",1,.42);P("galv","#aab0b4",1,.5);P("copper","#d98352",1,.25);P("brass","#dcb35c",1,.24);P("iron","#26282b",.7,.55);P("chrome","#eef0f2",1,.08);
 P("black","#1b1d20",0,.38);P("dgrey","#3a3e44",0,.5);P("grey","#8b9097",0,.5);P("white","#f3f3f0",0,.32,{cc:.3});P("cream","#efe6cf",0,.35);
 P("red","#c22a22",0,.3,{cc:.5});P("green","#2c8a48",0,.35,{cc:.4});P("blue","#2360b5",0,.3,{cc:.4});P("yellow","#edb21c",0,.35,{cc:.4});P("orange","#e0701c",0,.35);P("pcb","#17603f",0,.4,{cc:.5});P("base","#2c3138",0,.5);P("ceramic","#eadfc8",0,.45);P("tan","#d9b98c",0,.45);
 P("glass","#dff1ff",0,.03,{al:.16});P("bglass","#fff8e6",0,.04,{al:.3});P("gdark","#0e1218",.1,.08,{cc:1});P("solar","#101f4a",.55,.18,{cc:1});P("pane","#0e1218",.1,.08);P("leaf2","#5f8f3c",0,.85,{two:1});P("leaf3","#4f8038",0,.85,{two:1});P("leafd","#3c662b",0,1);P("hay","#d8b45a",0,1,{t:"hay",b:3,s:.7});P("far","#84a08c",0,1);P("blade","#6f9a3f",0,.9,{two:1});P("leaf","#4c7a35",0,.9,{two:1});P("barnred","#a5382d",0,.75,{t:"boards",b:1.6,s:1.5});P("soil","#4a3425",0,1,{t:"path",b:3,s:1});P("water","#4d7f88",0,.24,{al:.8});P("mirror","#ffffff",1,.03);
 ["#d8453a","#2f6fc4","#2e9150","#e0a21e","#7c4aa6","#26292e"].forEach((h,i)=>P("wire"+i,h,0,.35,{cc:.4}));P("hotwire","#ff2a1a",0,.4);
 P("bead","#ffb300",0,.4,{em:"#ffb300"});P("hole","#0a0a0a",0,1);
 M.P=P;M.lin=lin;return M}
/* box with real rounded edges */
function rbox(B,sc,w,h,d,r=.006){
 r=Math.min(r,w/2.01,h/2.01,d/2.01);const H=[w/2,h/2,d/2],pos=[],nor=[],uv=[],idx=[];const ax=k=>[-H[k],-H[k]+r*.586,-H[k]+r,H[k]-r,H[k]-r*.586,H[k]];
 for(let a=0;a<3;a++)for(const s of[-1,1]){const u=(a+1)%3,v=(a+2)%3,U=ax(u),V=ax(v),b0=pos.length/3;
  for(let i=0;i<6;i++)for(let k=0;k<6;k++){const p=[0,0,0];p[a]=s*H[a];p[u]=U[i];p[v]=V[k];const q=p.map((c,m)=>Math.max(-H[m]+r,Math.min(H[m]-r,c))),n=p.map((c,m)=>c-q[m]),l=Math.hypot(...n)||1;for(let m=0;m<3;m++){pos.push(q[m]+n[m]/l*r);nor.push(n[m]/l)}uv.push(0,0)}
  for(let i=0;i<5;i++)for(let k=0;k<5;k++){const A=b0+i*6+k,C=A+6;s>0?idx.push(A,A+1,C,C,A+1,C+1):idx.push(A,C,A+1,C,C+1,A+1)}}
 const m=new B.Mesh("rb",sc),vd=new B.VertexData();vd.positions=pos;vd.normals=nor;vd.uvs=uv;vd.indices=idx;vd.applyToMesh(m);return m}
/* texture coordinates from world position, so grain and boards keep true size */
function worldUV(B,m){m.computeWorldMatrix(true);m.bakeCurrentTransformIntoVertices();const p=m.getVerticesData("position"),n=m.getVerticesData("normal"),uv=[];
 for(let i=0;i<p.length;i+=3){const a=Math.abs(n[i]),b=Math.abs(n[i+1]),c=Math.abs(n[i+2]);if(b>=a&&b>=c)uv.push(p[i],p[i+2]);else if(a>c)uv.push(p[i+2],p[i+1]);else uv.push(p[i],p[i+1])}
 m.setVerticesData("uv",uv);return m}
function mergeByMat(B,list){const g=new Map();list.forEach(m=>{if(!g.has(m.material))g.set(m.material,[]);g.get(m.material).push(m)});const out=[];g.forEach((a,mat)=>{const m=a.length>1?B.Mesh.MergeMeshes(a,true,true):a[0];m.material=mat;out.push(m)});return out}

/* model(type): x right, y up, o = out from the wall. Returns {root, update} */
function buildPart(B,sc,M,type,p,flat){
 const root=new B.TransformNode("part",sc),st=[],live=[];let upd=()=>{};
 const put=(m,mat,par)=>{m.material=typeof mat==="string"?M[mat]:mat;if(par){m.parent=par;live.push(m)}else st.push(m);return m};
 const rb=(x,y,o,w,h,d,mat,r=.005,par)=>{const m=rbox(B,sc,w,h,d,r);m.position.set(x,y,-o);return put(m,mat,par)};
 const cy=(ax,x,y,o,dia,len,mat,par,dia2,tess=28)=>{const m=B.MeshBuilder.CreateCylinder("c",{diameterBottom:dia,diameterTop:dia2===undefined?dia:dia2,height:len,tessellation:tess},sc);if(ax==="o")m.rotation.x=-Math.PI/2;if(ax==="x")m.rotation.z=-Math.PI/2;m.position.set(x,y,-o);return put(m,mat,par)};
 const sp=(x,y,o,dia,mat,par,sy=1)=>{const m=B.MeshBuilder.CreateSphere("s",{diameter:dia,segments:16},sc);m.scaling.y=sy;m.position.set(x,y,-o);return put(m,mat,par)};
 const tor=(x,y,o,dia,th,mat,par)=>{const m=B.MeshBuilder.CreateTorus("t",{diameter:dia,thickness:th,tessellation:32},sc);m.rotation.x=Math.PI/2;m.position.set(x,y,-o);return put(m,mat,par)};
 const tube=(pts,r,mat,par)=>put(B.MeshBuilder.CreateTube("u",{path:pts.map(q=>new B.Vector3(q[0],q[1],-q[2])),radius:r,tessellation:10,cap:3},sc),mat,par);
 const node=(x,y,o)=>{const n=new B.TransformNode("n",sc);n.parent=root;n.position.set(x,y,-o);return n};
 const own=(k,hex,ro=.35)=>{const m=new B.PBRMaterial(k,sc);m.albedoColor=M.lin(hex);m.metallic=0;m.roughness=ro;m.maxSimultaneousLights=6;root.own=(root.own||[]).concat(m);return m};
 const label=(s,x,y,o,w,h,fg="#f4f4f0",px=64,par)=>{const t=new B.DynamicTexture("l",{width:256,height:Math.max(32,Math.round(256*h/w))},sc,true);t.hasAlpha=true;const g=t.getContext(),H=t.getSize().height;g.clearRect(0,0,256,H);g.fillStyle=fg;g.font="600 "+px+"px Arial,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(s,128,H/2,250);t.update();
  const m=B.MeshBuilder.CreatePlane("lp",{width:w,height:h},sc);m.position.set(x,y,-o);const q=own("lm","#ffffff",.5);q.albedoTexture=t;q.useAlphaFromAlbedoTexture=true;q.transparencyMode=2;q.zOffset=-1;m.material=q;m.parent=par||root;live.push(m);root.own.push(t);return m};
 const T0=T[type].t.map(q=>[q[0]*G3,-q[1]*G3]);
 const big=type==="mcu";
 /* mounting base with brass screw terminals */
 const by=type==="relay"?.36:type==="rgb"||type==="transistor"?.32:type==="sw3"||type==="sw4"?.27:.2,bw=big?.52:Math.max(...T0.map(q=>Math.abs(q[0])))*2-.05;
 if(big)rb(0,0,.012,.5,.7,.014,"pcb",.004);else if(!p.mini)rb(0,0,.01,bw,by,.018,"base",.008);
 (p.mini?[]:T0).forEach((q,i)=>{const s=Math.sign(q[0]);rb(q[0]-s*.028,q[1],.022,.075,.03,.012,"brass",.003);cy("o",q[0],q[1],.03,.036,.022,"brass");cy("o",q[0],q[1],.043,.024,.006,"steel");rb(q[0],q[1],.0465,.019,.004,.003,"black",.001);
  const n=T[type].t[i][2];if(n&&!big)label(n,q[0]*.80,q[1]+(n.length>2?-.032:.034),.0205,n.length>2?.075:.04,.03,n==="+"?"#ff7a66":"#f4f4f0",n.length>2?70:110);if(big)label(n,q[0]*.62,q[1],.0205,.1,.036,"#fff",74)});
 if(!big&&!p.mini)for(const a of[-1,1])cy("o",a*(bw/2-.018),-by/2+.018,.02,.012,.004,"steel");
 const K=(a)=>Math.min(1,a);
 switch(type){
 case"battery":rb(-.012,0,.052,.2,.12,.066,"black",.01);rb(-.055,0,.0525,.105,.1215,.067,"copper",.01);cy("x",.1,.03,.055,.036,.016,"steel");cy("x",.1,-.03,.055,.03,.018,"steel",null,undefined,6);label("9V",.036,0,.0865,.08,.07,"#f2c14a",130);label("+    -",-.055,.02,.0865,.09,.05,"#1b1d20",90);break;
 case"solar":rb(0,0,.035,.3,.24,.02,"steel",.004);rb(0,0,.044,.28,.22,.008,"solar",.002);for(let i=1;i<4;i++)rb(-.14+i*.07,0,.0485,.003,.22,.001,"steel",.0004);for(let i=1;i<5;i++)rb(0,-.11+i*.044,.0485,.28,.0015,.001,"steel",.0004);
  {const c=rb(0,0,.056,.3,.24,.008,"cush",.003,root);upd=()=>c.setEnabled(!!p.on)}break;
 case"sw3":case"sw4":rb(0,0,.026,.125,.2,.012,"white",.005);rb(0,0,.033,.05,.09,.006,"cream",.002);for(const s of[-1,1])cy("o",0,s*.075,.0325,.011,.003,"steel");label(type==="sw3"?"3":"4",0,-.056,.034,.03,.02,"#6a6f76",120);
  {const m=own("tr","#5a4a20"),L=type==="sw3"?[[.052,T0[1][1]],[.052,T0[2][1]]]:[];const dots=L.map((q,i)=>{const k=own("td"+i,"#4a4438");cy("o",.05,q[1]*.62,.034,.009,.004,k,root);return k});const n=node(0,0,.032);rb(0,0,.014,.042,.076,.02,"white",.005,n);upd=()=>{n.rotation.x=(p.on?1:-1)*.24;dots.forEach((k,i)=>{const v=(p.on?1:0)===i?1:0;k.emissiveColor.set(2.2*v,1.3*v,.1*v)})}}break;
 case"switch":rb(0,0,.026,.115,.16,.012,"white",.005);rb(0,0,.033,.042,.07,.006,"cream",.002);for(const s of[-1,1])cy("o",0,s*.058,.0325,.011,.003,"steel");
  {const n=node(0,0,.032);rb(0,0,.014,.034,.058,.02,"white",.005,n);upd=()=>n.rotation.x=(p.on?1:-1)*.24}break;
case"detonator":{rb(0,0,.032,.2,.17,.03,"yellow",.008);for(let i=-3;i<4;i++){const s=rb(i*.028,-.074,.0475,.012,.016,.002,"black",.0005);s.rotation.z=.5}rb(0,.005,.049,.1,.13,.008,"black",.004);cy("o",.078,.055,.05,.014,.006,"steel");const n=node(0,.01,.053);rb(0,0,.012,.07,.15,.026,"dgrey",.01,n);cy("o",0,.03,.028,.044,.008,"steel",n);const b=cy("o",0,.03,.036,.034,.014,"red",n);for(let i=0;i<3;i++)rb(0,-.018-i*.014,.026,.036,.005,.003,"black",.001,n);cy("y",.024,.115,.012,.007,.09,"steel",n);sp(.024,.162,.012,.012,"steel",n);const lm=own("dl","#331111"),l=cy("o",.078,-.03,.05,.013,.006,lm,root);upd=()=>{n.setEnabled(!p.grab);b.position.z=p.on?-.031:-.036;const k=p.on?3:p.grab?.5+.5*Math.sin(performance.now()/260):0;lm.emissiveColor.set(k,k*.08,k*.05)}}break;
 case"button":cy("o",0,0,.03,.12,.02,"steel");cy("o",0,0,.042,.095,.012,"black");{const b=cy("o",0,0,.056,.07,.024,"red",root);upd=()=>b.position.z=p.on?-.046:-.056}break;
 case"bulb":{const n=node(0,flat?-.055:0,flat?.05:0);if(!flat)n.rotation.x=-Math.PI/2;/* n: +y is the way the bulb points */
  const sock=cy("y",0,.03,0,.075,.06,"ceramic",n,.06);cy("y",0,.066,0,.05,.03,"brass",n);for(let i=0;i<4;i++){const t=B.MeshBuilder.CreateTorus("t",{diameter:.05,thickness:.005,tessellation:24},sc);t.position.y=.056+i*.008;put(t,"brass",n)}
  const prof=[[.024,.08],[.026,.092],[.036,.112],[.049,.135],[.056,.158],[.055,.18],[.046,.2],[.028,.215],[0,.221]].map(q=>new B.Vector3(q[0],q[1],0));const g=B.MeshBuilder.CreateLathe("g",{shape:prof,tessellation:32,sideOrientation:2},sc);const gm=M.bglass.clone("bg");gm.backFaceCulling=false;root.own=[gm];put(g,gm,n);
  cy("y",0,.1,0,.012,.05,"glass",n);const fm=own("fil","#5a4a3a",.6);const pts=[[-.022,.15,0]];for(let i=0;i<=16;i++)pts.push([-.02+i*.0025,.156+(i%2)*.008,0]);pts.push([.022,.15,0]);tube(pts,.0014,fm,n);tube([[-.006,.12,0],[-.022,.15,0]],.001,"steel",n);tube([[.006,.12,0],[.022,.15,0]],.001,"steel",n);
  upd=pw=>{const k=K(pw);fm.emissiveColor.set(9*k,4.6*k,1.3*k);gm.emissiveColor.set(1.5*k,.95*k,.36*k);gm.alpha=.3+.45*k}}break;
 case"led":case"rgb":{const c=type==="led"?"#d23a2c":"#e9ecee",m=own("ledm",c,.12);m.alpha=.86;cy("o",0,0,.03,.074,.02,"dgrey");const a=cy("o",0,0,.06,.058,.05,m,root);const d=sp(0,0,.085,.058,m,root);tor(0,0,.04,.062,.008,m,root);cy("o",0,0,.05,.012,.04,"steel");
  if(type==="rgb")[RED,GREEN,BLUE].forEach((h,i)=>tube([[T0[i][0]+.04,T0[i][1],.026],[-.06,T0[i][1]*.7,.028],[-.03,T0[i][1]*.25,.028]],.004,["red","green","blue"][i]));
  upd=pw=>{const k=K(pw),l=p.lit||[0,0,0];type==="led"?m.emissiveColor.set(3.2*k,.32*k,.16*k):m.emissiveColor.set(2.6*l[0],2.6*l[1],2.6*l[2])}}break;
 case"resistor":cy("x",0,0,.05,.05,.1,"tan");for(const s of[-1,1]){cy("x",s*.052,0,.05,.06,.024,"tan");tube([[s*.06,0,.05],[s*.105,0,.05],[s*.12,0,.03]],.004,"steel")}
  {const dig=["#1a1a1a","#7a4a20","#c8372d","#e07b20","#e8c400","#22804a","#1f5fbf","#8a3ab0","#888888","#eeeeee"],s=String(p.val||330);[s[0],s[1]||"0",String(Math.max(0,s.length-2))].forEach((v,i)=>cy("x",-.03+i*.024,0,.05,.0515,.011,own("bd"+i,dig[+v],.4)));cy("x",.052,0,.05,.0615,.008,"brass")}break;
 case"pot":cy("o",0,0,.032,.11,.024,"steel");{const n=node(0,0,.044);cy("o",0,0,.016,.084,.034,"black",n,.076,40);for(let i=0;i<18;i++){const a=i/18*6.283;rb(Math.cos(a)*.041,Math.sin(a)*.041,.015,.006,.006,.028,"black",.002,n)}rb(0,.022,.034,.006,.034,.003,"white",.001,n);upd=()=>n.rotation.z=2.4-(p.val||0)/300*4.8}
  for(let i=0;i<=10;i++){const a=-2.4+i*.48;rb(Math.sin(a)*.066,Math.cos(a)*.066,.0205,.004,.004,.002,"white",.001)}break;
 case"motor":case"pump":if(type==="motor"){cy("o",0,0,.045,.09,.05,"steel");cy("o",0,0,.08,.016,.03,"steel")}else{cy("o",0,0,.045,.15,.05,"blue");tor(0,0,.07,.15,.012,"steel");tube([[.05,.05,.045],[.07,.09,.045],[.07,.15,.045]],.018,"copper");for(let i=0;i<6;i++){const a=i*1.047;cy("o",Math.cos(a)*.066,Math.sin(a)*.066,.074,.012,.008,"steel")}}
  {const n=node(0,0,type==="motor"?.096:.076),nb=type==="motor"?5:6,R=type==="motor"?.105:.046;for(let i=0;i<nb;i++){const a=node(0,0,0);a.parent=n;a.position.set(0,0,0);a.rotation.z=i/nb*6.283;const b=rb(R*.56,0,.006,R*.86,R*.42,.005,type==="motor"?"walnut":"white",.002,a);b.rotation.x=.42}
   cy("o",0,0,.008,type==="motor"?.042:.024,.026,"brass",n);if(type==="pump"){put(Object.assign(B.MeshBuilder.CreateCylinder("c",{diameter:.13,height:.004,tessellation:32},sc)),"glass",root).rotation.x=Math.PI/2;live[live.length-1].position.z=-.094}
   upd=()=>n.rotation.z=-(p.ang||0)}break;
 case"buzzer":cy("o",0,0,.045,.13,.05,"black");cy("o",0,0,.072,.03,.004,"hole");tor(0,0,.07,.1,.004,"dgrey");{const b=tor(0,0,.071,.06,.004,own("bz","#666666"),root);upd=pw=>{b.scaling.setAll(pw>.1?1+Math.sin(performance.now()/22)*.12:1);b.material.emissiveColor.set(.3*K(pw),.8*K(pw),1.4*K(pw))}}break;
 case"bell":{const n=node(0,.015,.02);const prof=[[0,.05],[.03,.048],[.058,.034],[.072,.014],[.076,0]].map(q=>new B.Vector3(q[0],q[1],0));const g=B.MeshBuilder.CreateLathe("g",{shape:prof,tessellation:40,sideOrientation:2},sc);g.rotation.x=-Math.PI/2;put(g,"brass",n);cy("o",0,0,.052,.018,.012,"steel",n);const c=node(0,-.075,.03);rb(0,.01,0,.01,.05,.008,"steel",.002,c);sp(0,.034,.004,.024,"steel",c);rb(0,-.082,.03,.07,.03,.03,"dgrey",.004);upd=pw=>{const k=pw>.1?Math.sin(performance.now()/28):0;c.rotation.z=k*.35;n.rotation.z=k*.04}}break;
 case"speaker":rb(0,0,.05,.15,.18,.06,"walnut",.008);cy("o",0,0,.082,.13,.006,"steel");{const n=node(0,0,.082);const c=B.MeshBuilder.CreateLathe("g",{shape:[[.058,.006],[.05,.0],[.022,-.012],[0,-.012]].map(q=>new B.Vector3(q[0],q[1],0)),tessellation:36,sideOrientation:2},sc);c.rotation.x=-Math.PI/2;put(c,"black",n);sp(0,0,-.008,.036,"dgrey",n);upd=pw=>n.position.z=-.082+(pw>.1?Math.sin(performance.now()/18)*.004:0)}break;
 case"heater":{rb(0,0,.026,.26,.16,.012,"ceramic",.004);const m=own("coil","#6d6a68",.5);const pts=[];for(let i=0;i<=150;i++){const u=i/150;pts.push([-.11+u*.22,Math.cos(u*75)*.03,.066+Math.sin(u*75)*.03])}tube(pts,.004,m,root);for(const s of[-1,1])rb(s*.115,0,.05,.014,.1,.05,"ceramic",.004);upd=pw=>{const k=K(pw);m.emissiveColor.set(3.4*k,.62*k,.06*k)}}break;
 case"servo":rb(0,0,.055,.17,.09,.07,"blue",.004);rb(0,0,.062,.21,.09,.008,"blue",.002);cy("o",.045,0,.096,.07,.014,"blue");cy("o",.045,0,.106,.022,.014,"brass");{const n=node(.045,0,.112);rb(-.05,0,0,.13,.026,.009,"white",.004,n);const tp=node(0,0,0);tp.parent=n;tp.position.set(-.1,0,-.012);root.tip=tp;cy("o",0,0,.002,.038,.012,"white",n);for(let i=0;i<4;i++)cy("o",-.04-i*.02,0,.005,.006,.002,"dgrey",n);upd=()=>n.rotation.z=-(p.ang||0)}break;
 case"lock":rb(0,-.02,.05,.15,.11,.055,"brass",.012);cy("o",0,-.012,.079,.026,.004,"black");rb(0,-.034,.079,.009,.028,.004,"black",.001);{const n=node(0,.03,.05);tube([[-.045,-.02,0],[-.045,.05,0],[-.036,.078,0],[-.016,.094,0],[.016,.094,0],[.036,.078,0],[.045,.05,0],[.045,-.0,0]],.011,"steel",n);upd=pw=>n.position.y+=((pw>.1?.012:.045)-n.position.y)*.2}break;
 case"fuse":for(const s of[-1,1]){cy("x",s*.07,0,.055,.05,.044,"steel");rb(s*.07,0,.03,.03,.05,.025,"brass",.003)}put(B.MeshBuilder.CreateCylinder("c",{diameter:.044,height:.1,tessellation:28},sc),"glass",root).rotation.z=Math.PI/2;live[live.length-1].position.z=-.055;{const a=cy("x",0,0,.055,.004,.1,"steel",root),b=tube([[-.05,0,.055],[-.026,.002,.055],[-.02,-.008,.055]],.002,"black",root),c=tube([[.05,0,.055],[.024,-.002,.055],[.019,-.009,.055]],.002,"black",root),s=sp(0,0,.055,.036,"gdark",root);upd=()=>{a.setEnabled(!p.dead);[b,c,s].forEach(m=>m.setEnabled(!!p.dead));s.scaling.y=.3}}break;
 case"capacitor":cy("x",0,0,.075,.1,.17,"blue");cy("x",.087,0,.075,.092,.004,"steel");cy("x",-.087,0,.075,.092,.006,"black");rb(.02,-.0,.1255,.1,.022,.002,"white",.0008);{const m=own("cf","#30343a"),g=rb(0,0,.127,.14,.012,.003,m,.001,root);upd=()=>{const f=K((p.q||0)/9);m.emissiveColor.set(.1*f,.9*f,2*f);g.scaling.x=Math.max(.05,f)}}break;
 case"diode":cy("x",0,0,.052,.056,.13,"black");cy("x",.042,0,.052,.0575,.014,"steel");for(const s of[-1,1])tube([[s*.065,0,.052],[s*.108,0,.052],[s*.122,0,.03]],.005,"steel");break;
 case"transistor":rb(.01,0,.05,.11,.12,.035,"black",.005);rb(.01,.075,.04,.11,.05,.01,"steel",.003);cy("o",.01,.078,.046,.026,.004,"hole");[-.03,0,.03].forEach((y,i)=>0);tube([[-.045,0,.045],[-.1,0,.045],[-.13,0,.028]],.005,"steel");tube([[.065,.025,.045],[.1,T0[1][1],.04],[.13,T0[1][1],.028]],.005,"steel");tube([[.065,-.025,.045],[.1,T0[2][1],.04],[.13,T0[2][1],.028]],.005,"steel");{const m=own("tl","#444444"),d=cy("o",.01,-.03,.069,.018,.004,m,root);upd=()=>{const k=p.st&&p.st.d?1:0;m.emissiveColor.set(.2*k,2*k,.5*k)}}break;
 case"relay":rb(0,0,.03,.3,.28,.02,"dgrey",.004);{const n=node(-.07,0,.07);cy("y",0,0,0,.085,.15,"copper",n);for(let i=0;i<14;i++){const t=B.MeshBuilder.CreateTorus("t",{diameter:.084,thickness:.008,tessellation:24},sc);t.position.y=-.068+i*.0105;put(t,"copper",n)}cy("y",0,.082,0,.095,.012,"black",n);cy("y",0,-.082,0,.095,.012,"black",n);cy("y",0,.095,0,.03,.02,"steel",n);
  const a=node(.02,.112,.07);rb(.03,0,0,.2,.012,.05,"steel",.003,a);cy("y",.11,-.014,0,.02,.016,"brass",a);rb(.13,.06,.06,.03,.012,.03,"brass",.003);rb(.13,.02,.045,.02,.09,.02,"brass",.003);upd=()=>a.rotation.z+=((p.st&&p.st.c?-.1:.1)-a.rotation.z)*.3}break;
 case"light":cy("o",0,0,.034,.1,.026,"cream");{const pts=[];for(let i=0;i<9;i++)pts.push([-.03+(i%2)*.06,-.032+i*.008,.0485]);tube(pts,.0028,"orange");const c=node(0,0,.06);cy("o",0,0,0,.11,.02,"black",c);upd=()=>{c.position.x+=((p.on?0:.0)-c.position.x);c.setEnabled(!!p.on)}}break;
 case"motion":rb(0,0,.035,.13,.13,.03,"white",.012);{const m=own("pir","#f7f7f2",.3),d=sp(0,0,.045,.1,m,root);const l=own("pl","#552222"),e=cy("o",.045,-.048,.052,.01,.004,l,root);upd=()=>{const k=p.on?1:0;l.emissiveColor.set(3*k,.2*k,.2*k);m.emissiveColor.set(.25*k,.05*k,.04*k)};for(let i=0;i<4;i++)tor(0,0,.052+i*.012,.098-i*i*.008,.0025,"cream")}break;
 case"temp":rb(0,0,.032,.09,.17,.022,"white",.008);{const m=own("tm","#c22a22",.25);cy("y",0,.012,.046,.012,.1,"glass");sp(0,-.05,.046,.026,m,root);const c=cy("y",0,-.01,.046,.007,.08,m,root);upd=()=>{const h=p.on?.1:.035;c.scaling.y=h/.08;c.position.y=-.045+h/2;m.emissiveColor.set(p.on?.9:0,0,0)};for(let i=0;i<7;i++)rb(.026,-.03+i*.014,.0435,.012,.002,.002,"black",.0008)}break;
 case"water":rb(0,.02,.03,.11,.13,.018,"pcb",.004);for(let i=0;i<5;i++)rb(-.036+i*.018,.01,.04,.007,.1,.003,"brass",.001);{const d=[[-.02,.03],[.018,-.005],[.006,.052],[-.03,-.02]].map((q,i)=>sp(q[0],q[1],.043,.03-i*.003,"water",root,1));upd=()=>d.forEach(m=>{m.scaling.z=.5;m.setEnabled(!!p.on)})}break;
 case"meter":rb(0,0,.045,.2,.19,.05,"black",.01);rb(0,.018,.0715,.17,.115,.004,"cream",.002);for(let i=0;i<=10;i++){const a=-.9+i*.18,l=i%5?.008:.014;const m=rb(Math.sin(a)*.078,-.035+Math.cos(a)*.078,.0745,.002,l,.001,"black",.0004);m.rotation.z=-a}label("mA",0,-.02,.0745,.04,.02,"#222222",90);
  {const n=node(0,-.035,.077);rb(0,.038,0,.0025,.076,.0015,"red",.0006,n);cy("o",0,0,0,.014,.004,"black",n);upd=()=>{const t=.9-Math.min(1,Math.abs(p.I||0)/.4)*1.8;n.rotation.z+=(t-n.rotation.z)*.15};rb(0,.018,.082,.17,.115,.002,"glass",.001,root)}cy("o",0,-.07,.072,.022,.006,"steel");break;
 case"mcu":rb(0,0,.034,.15,.15,.02,"gdark",.004);label("BRAIN",0,0,.0445,.12,.04,"#cfd6dd",64);for(let i=0;i<8;i++)for(const s of[-1,1]){rb(-.0615+i*.0175,s*.083,.026,.007,.022,.006,"steel",.0015);rb(s*.083,-.0615+i*.0175,.026,.022,.007,.006,"steel",.0015)}rb(0,.32,.034,.085,.07,.03,"steel",.005);rb(.08,.2,.03,.05,.025,.018,"steel",.006);for(const q of[[-.09,-.2],[-.05,-.2],[-.01,-.2],[.09,-.16],[.09,-.22],[-.09,.18],[-.05,.18]])rb(q[0],q[1],.024,.022,.013,.01,"tan",.002);cy("o",.05,-.27,.035,.045,.03,"steel");cy("o",-.02,-.28,.03,.03,.02,"black");
  {const pm=own("pwr","#224422"),pl=rb(-.1,.24,.024,.018,.012,.008,pm,.002,root),o=[0,1,2,3].map(k=>{const m=own("o"+k,"#443311");rb(.125,T0[4+k][1],.024,.014,.014,.008,m,.002,root);return m});upd=()=>{pm.emissiveColor.set(.1*(p.pw?1:0),2.2*(p.pw?1:0),.5*(p.pw?1:0));o.forEach((m,k)=>{const v=p.pw&&(p.run||run)&&(p.run||run).out[k]?1:0;m.emissiveColor.set(2.6*v,1.4*v,.1*v)})}}break;
 }
 mergeByMat(B,st).forEach(m=>{m.parent=root});
 const scorch=type!=="fuse"?(()=>{const m=B.MeshBuilder.CreateSphere("x",{diameter:.1,segments:8},sc);m.material=M.black;m.scaling.z=.25;m.position.z=-.09;m.parent=root;m.setEnabled(false);return m})():null;
 root.getChildMeshes().forEach(m=>{m.isPickable=false;m.receiveShadows=true});
 return{root,update(pw){upd(pw);if(scorch)scorch.setEnabled(!!p.dead)},dispose(){(root.own||[]).forEach(o=>o.dispose());root.dispose()}}}
/* soft room light used for reflections, made here so it needs no download */
function roomLight(B,sc){const w=128,h=64,d=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=y/h,u=x/w;let r,g,b;if(v<.5){const k=1-v*2;r=.75+.25*k;g=.82+.25*k;b=.95+.3*k}else{const k=(v-.5)*2;r=.42-.12*k;g=.36-.12*k;b=.3-.12*k}
  const win=(c,s,a)=>{const e=Math.abs(((u-c+1.5)%1)-.5);if(e<s&&v>.24&&v<.46){r+=a;g+=a;b+=a*1.02}};win(.12,.045,7);win(.4,.05,5);win(.66,.035,8);win(.88,.04,4);
  const m=Math.max(r,g,b),e=Math.ceil(Math.log2(m)),f=256/Math.pow(2,e),i=(y*w+x)*4;d[i]=Math.min(255,r*f);d[i+1]=Math.min(255,g*f);d[i+2]=Math.min(255,b*f);d[i+3]=e+128}
 const head="#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 64 +X 128\n";let s=head;for(let i=0;i<d.length;i++)s+=String.fromCharCode(d[i]);
 return new B.HDRCubeTexture("data:application/octet-stream;base64,"+btoa(s),sc,64,false,true,false,true)}
