/* ===== real trees: "Island Tree 01" and "Tree Small 02" from Poly Haven, slimmed down for phones ===== */
function makeTrees(B,sc,M,spots,done){
 let D;try{D=JSON.parse($("treel").textContent)}catch(e){return null}
 const raw=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
 const out=[],leafy=[],puffy=[],sets=[];let left=0;
 /* far away, a trunk with a fifth of the triangles looks the same */
 const thin=(v,g)=>{const P=v.positions,at=new Map(),to=[],O={positions:[],normals:[],uvs:[],indices:[]};for(let i=0;i<P.length/3;i++){const k=Math.round(P[i*3]/g)+","+Math.round(P[i*3+1]/(g*2.2))+","+Math.round(P[i*3+2]/g);let j=at.get(k);if(j===undefined){at.set(k,j=O.positions.length/3);O.positions.push(P[i*3],P[i*3+1],P[i*3+2]);O.normals.push(v.normals[i*3],v.normals[i*3+1],v.normals[i*3+2]);O.uvs.push(v.uvs[i*2],v.uvs[i*2+1])}to.push(j)}const seen=new Set();for(let i=0;i<v.indices.length;i+=3){const a=to[v.indices[i]],b=to[v.indices[i+1]],c=to[v.indices[i+2]];if(a===b||b===c||a===c)continue;const k=[a,b,c].sort((x,y)=>x-y).join();if(seen.has(k))continue;seen.add(k);O.indices.push(a,b,c)}return O};
 const inst=(m,L)=>{const a=new Float32Array(L);m.thinInstanceSetBuffer("matrix",a,16,false);return a};
 const tex=(u,al)=>{left++;const t=new B.Texture(u,sc,false,true,B.Texture.TRILINEAR_SAMPLINGMODE,()=>{if(!--left)done()},()=>{if(!--left)done()});t.hasAlpha=!!al;t.anisotropicFilteringLevel=4;return t};
 Object.keys(D).forEach((k,ki)=>{const L=[],q=new B.Quaternion();
  spots.forEach(([x,z],i)=>{if((i%5===1||i%5===4?1:0)!==ki)return;const R=rngOf(i*31+7),s=(ki?1.22:1.12)*(.94+R()*.2);B.Quaternion.RotationYawPitchRollToRef(i===2?R()*.01+5.6:R()*6.283,0,0,q);B.Matrix.Compose(new B.Vector3(s,s*(.96+R()*.1),s),q,new B.Vector3(x,-.16,z)).copyToArray(L,L.length)});
  if(!L.length)return;
  for(const part of["wood","leaf"]){const d=D[k][part],m=new B.Mesh("tree"+k+part,sc),v=new B.VertexData();
   v.positions=Array.from(raw(d.p,Int16Array),n=>n/32767*d.s);v.normals=Array.from(raw(d.n,Int8Array),n=>n/127);v.uvs=Array.from(raw(d.u,Int16Array),n=>n/32767*d.us);v.indices=raw(d.i,Uint16Array);v.applyToMesh(m);
   const a=new B.PBRMaterial("tree"+k+part,sc);a.metallic=0;a.roughness=part==="leaf"?.72:.92;a.maxSimultaneousLights=4;a.albedoTexture=tex(part==="leaf"?D[k].lt:D[k].bt,part==="leaf");a.backFaceCulling=false;
   if(part==="leaf"){a.transparencyMode=1;a.alphaCutOff=.38;a.specularIntensity=.15;a.environmentIntensity=.75;a.albedoColor=new B.Color3(1.25,1.25,1.15)}
   m.material=a;const S=sets[ki]=sets[ki]||{L,m:[]};S.m.push([m,inst(m,L),part==="leaf"?0:1]);m.isPickable=false;out.push(m);
   if(part==="wood"){const f=new B.Mesh("tree"+k+"far",sc),w=new B.VertexData();Object.assign(w,thin(v,.13));w.applyToMesh(f);f.material=a;S.m.push([f,inst(f,L),2]);f.isPickable=false;out.push(f)}
   /* the drawn looks get round, puffy tops, because thousands of outlined leaves turn into a scribble */
   if(part==="leaf"){leafy.push(m);const P=v.positions,n=P.length/12,C=[];for(let i=0;i<n;i++)C.push([0,1,2].map(j=>(P[i*12+j]+P[i*12+6+j])/2));const K=[C[0]];while(K.length<11){let b=0,bi=0;C.forEach((c,i)=>{const e=Math.min(...K.map(k=>V3.dist(k,c)));if(e>b){b=e;bi=i}});K.push(C[bi])}
    for(let t=0;t<4;t++){const S=K.map(()=>[0,0,0,0]);C.forEach(c=>{let b=1e9,bi=0;K.forEach((k,i)=>{const e=V3.dist(k,c);if(e<b){b=e;bi=i}});const q=S[bi];q[0]+=c[0];q[1]+=c[1];q[2]+=c[2];q[3]++});S.forEach((q,i)=>{if(q[3])K[i]=[q[0]/q[3],q[1]/q[3],q[2]/q[3],q[3]]})}
    const L2=K.map(k=>{const o=B.MeshBuilder.CreateSphere("pf",{diameter:2*(.42+.95*Math.sqrt((k[3]||1)/n)),segments:10},sc);o.position.set(k[0],k[1],k[2]);o.bakeCurrentTransformIntoVertices();return o}),pf=B.Mesh.MergeMeshes(L2,true,true);pf.material=M[ki?"leaf2":"leaf3"];sets[ki].m.push([pf,inst(pf,L),0]);pf.isPickable=false;pf.setEnabled(false);puffy.push(pf);out.push(pf)}}});
 out.look=v=>{leafy.forEach(m=>m.setEnabled(v==="real"));puffy.forEach(m=>m.setEnabled(v!=="real"))};
 /* only the trees you could see get drawn: R is how far you can see, N is how close the full trunk starts. A tree that is not wanted goes under the ground */
 let was="";out.see=(x,z,R,N)=>{const k=[Math.round(x/1.5),Math.round(z/1.5),R,N].join();if(k===was)return false;was=k;let ch=false;sets.forEach(S=>{const n=S.L.length/16,D=[];for(let i=0;i<n;i++)D.push([Math.hypot(S.L[i*16+12]-x,S.L[i*16+14]-z),i]);D.sort((a,b)=>a[0]-b[0]);S.m.forEach(q=>{const T=D.filter(([d])=>d<R&&(q[2]===0||(q[2]===1)===(d<N))),key=T.map(t=>t[1]).sort().join();if(q[3]===key)return;q[3]=key;ch=true;T.forEach(([,i],j)=>q[1].set(S.L.slice(i*16,i*16+16),j*16));if(!T.length){q[1].set(S.L.slice(0,16),0);q[1][13]=-400}q[0].thinInstanceCount=Math.max(1,T.length);q[0].thinInstanceBufferUpdated("matrix");q[0].thinInstanceRefreshBoundingInfo(true)})});return ch};
 return out}
