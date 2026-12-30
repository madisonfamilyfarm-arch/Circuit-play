/* ===== air: what a fan blows goes until it meets a wall or a shut door. Through an open doorway it carries on into the next room ===== */
function makeAir(X){const{cast}=X,C=new Map(),NU=7,NV=3;
 const side=d=>{const l=Math.hypot(d[0],d[2]);const s=l>.01?[d[2]/l,0,-d[0]/l]:[1,0,0];return[s,[d[1]*s[2]-0,d[2]*s[0]-d[0]*s[2],-d[1]*s[0]]]};
 /* how far each part of the wind gets. Doors move, so it looks again about twice a second */
 function jet(f,now){const k=f.id+"|"+f.a.map(v=>v.toFixed(2))+f.d.map(v=>v.toFixed(2))+f.r.toFixed(1);let j=C.get(f.id);if(j&&j.k===k&&now<j.t)return j;const[s,u]=side(f.d),R=f.R||.12,n=[],pts=[];
  for(let b=0;b<NV;b++)for(let a=0;a<NU;a++){const x=a/(NU-1)*2-1,y=b/(NV-1)*2-1,o=[0,1,2].map(i=>f.a[i]+f.d[i]*.06+s[i]*x*R*.85+u[i]*y*R*.85);let d=[0,1,2].map(i=>f.d[i]+s[i]*x*.3+u[i]*y*.16);const l=V3.len(d);d=d.map(v=>v/l);const h=cast(o,d),t=Math.min(f.r*1.25,h?h.t:99);n.push(t/l);const P=[];for(let q=.4;q<t;q+=.45)P.push(V3.add(o,d,q));pts.push({P,o,d,t})}
  j={k,t:now+420+Math.random()*160,n,pts,s,u,R};C.set(f.id,j);return j}
 /* is this spot in the wind? Gives 0 to 1 */
 const at=(f,p)=>{const j=f.j;if(!j)return 0;const e=V3.sub(p,f.a),al=V3.dot3(e,f.d);if(al<-.2||al>f.r*1.25)return 0;const W=j.R*.85+.18+Math.max(0,al)*.3,H=j.R*.85+.18+Math.max(0,al)*.2,x=V3.dot3(e,j.s)/W,y=V3.dot3(e,j.u)/H;if(Math.abs(x)>1.08||Math.abs(y)>1.25)return 0;const a=Math.round((Math.max(-1,Math.min(1,x))+1)/2*(NU-1)),b=Math.round((Math.max(-1,Math.min(1,y))+1)/2*(NV-1));return j.n[b*NU+a]>=al-.12?1-Math.max(0,al)/(f.r*1.3):0};
 /* which rooms the wind gets into, other than the one the fan is in: [room or -1 for outside, how much of the wind] */
 const rooms=(f,room)=>{const own=room(f.a[0],f.a[2]),M=new Map();f.j.pts.forEach(r=>{const seen=new Set();r.P.forEach((p,i)=>{const k=room(p[0],p[2]);if(k!==own&&!seen.has(k)){seen.add(k);M.set(k,(M.get(k)||0)+(1-i*.45/(f.r*1.4)))}})});return{own,to:[...M].map(([k,v])=>[k,v/f.j.pts.length])}};
 return{set(L,now){L.forEach(f=>f.j=jet(f,now));for(const k of C.keys())if(!L.some(f=>f.id===k))C.delete(k)},at,rooms}}
