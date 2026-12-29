/* ===== real trees: "Island Tree 01" and "Tree Small 02" from Poly Haven, slimmed down for phones ===== */
function makeTrees(B,sc,M,spots,done){
 let D;try{D=JSON.parse($("treel").textContent)}catch(e){return null}
 const raw=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
 const out=[],leafy=[],puffy=[];let left=0;
 const tex=(u,al)=>{left++;const t=new B.Texture(u,sc,false,true,B.Texture.TRILINEAR_SAMPLINGMODE,()=>{if(!--left)done()},()=>{if(!--left)done()});t.hasAlpha=!!al;t.anisotropicFilteringLevel=4;return t};
 Object.keys(D).forEach((k,ki)=>{const L=[],q=new B.Quaternion();
  spots.forEach(([x,z],i)=>{if((i%5===1||i%5===4?1:0)!==ki)return;const R=rngOf(i*31+7),s=(ki?1.22:1.12)*(.94+R()*.2);B.Quaternion.RotationYawPitchRollToRef(i===2?R()*.01+5.6:R()*6.283,0,0,q);B.Matrix.Compose(new B.Vector3(s,s*(.96+R()*.1),s),q,new B.Vector3(x,-.16,z)).copyToArray(L,L.length)});
  if(!L.length)return;
  for(const part of["wood","leaf"]){const d=D[k][part],m=new B.Mesh("tree"+k+part,sc),v=new B.VertexData();
   v.positions=Array.from(raw(d.p,Int16Array),n=>n/32767*d.s);v.normals=Array.from(raw(d.n,Int8Array),n=>n/127);v.uvs=Array.from(raw(d.u,Int16Array),n=>n/32767*d.us);v.indices=raw(d.i,Uint16Array);v.applyToMesh(m);
   const a=new B.PBRMaterial("tree"+k+part,sc);a.metallic=0;a.roughness=part==="leaf"?.72:.92;a.maxSimultaneousLights=4;a.albedoTexture=tex(part==="leaf"?D[k].lt:D[k].bt,part==="leaf");a.backFaceCulling=false;
   if(part==="leaf"){a.transparencyMode=1;a.alphaCutOff=.38;a.specularIntensity=.15;a.environmentIntensity=.75;a.albedoColor=new B.Color3(1.25,1.25,1.15)}
   m.material=a;m.thinInstanceSetBuffer("matrix",new Float32Array(L),16,true);m.isPickable=false;out.push(m);
   /* the drawn looks get round, puffy tops, because thousands of outlined leaves turn into a scribble */
   if(part==="leaf"){leafy.push(m);const P=v.positions,n=P.length/12,C=[];for(let i=0;i<n;i++)C.push([0,1,2].map(j=>(P[i*12+j]+P[i*12+6+j])/2));const K=[C[0]];while(K.length<11){let b=0,bi=0;C.forEach((c,i)=>{const e=Math.min(...K.map(k=>V3.dist(k,c)));if(e>b){b=e;bi=i}});K.push(C[bi])}
    for(let t=0;t<4;t++){const S=K.map(()=>[0,0,0,0]);C.forEach(c=>{let b=1e9,bi=0;K.forEach((k,i)=>{const e=V3.dist(k,c);if(e<b){b=e;bi=i}});const q=S[bi];q[0]+=c[0];q[1]+=c[1];q[2]+=c[2];q[3]++});S.forEach((q,i)=>{if(q[3])K[i]=[q[0]/q[3],q[1]/q[3],q[2]/q[3],q[3]]})}
    const L2=K.map(k=>{const o=B.MeshBuilder.CreateSphere("pf",{diameter:2*(.42+.95*Math.sqrt((k[3]||1)/n)),segments:10},sc);o.position.set(k[0],k[1],k[2]);o.bakeCurrentTransformIntoVertices();return o}),pf=B.Mesh.MergeMeshes(L2,true,true);pf.material=M[ki?"leaf2":"leaf3"];pf.thinInstanceSetBuffer("matrix",new Float32Array(L),16,true);pf.isPickable=false;pf.setEnabled(false);puffy.push(pf);out.push(pf)}}});
 out.look=v=>{leafy.forEach(m=>m.setEnabled(v==="real"));puffy.forEach(m=>m.setEnabled(v!=="real"))};
 return out}
