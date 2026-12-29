/* ===== the job watcher: it looks at what is really built and working, and knows which job that is =====
   In a job it decides when you are done. In Your house it checks every job at once, so nothing has to be opened first. */
function makeDetect(X){let J=null,won=false,hold={},clock=0,D={},H=new Map(),inf=new Map(),todo=[],sig="",ps=[],now=0,mine=null;const A=v=>Array.isArray(v)?v:[v],pos=p=>(p.host||p).pos;
 const at=(p,k)=>!k||!!pos(p)&&inBox(pos(p),PLACES[k].b,.05),recent=(h,s)=>h.fl.filter(t=>now-t<s*1000).length,hist=p=>{let h=H.get(p.id);if(!h){h={fl:[],cs:[],sh:[],dm:[]};H.set(p.id,h)}return h};
 const ty=(p,t)=>A(t).includes(p.type);
 const Q={get E(){return X.farm().S},get Y(){return X.toys().S},get D(){return D},pw:power,at,L:t=>ps.filter(p=>ty(p,t)&&!p.dead),have:t=>ps.some(p=>ty(p,t)&&!p.dead),
  on:(t,k,th=.15,raw)=>ps.filter(p=>ty(p,t)&&!p.dead&&(raw?Math.abs(p.I):power(p))>th&&at(p,k)),near:(t,q,r)=>ps.some(p=>ty(p,t)&&power(p)>.15&&V3.dist(pos(p),q)<r),
  src:t=>ps.some(p=>ty(p,t)&&!(p.type==="wind"&&p.on)&&!p.dead&&p.I>.004),hist:p=>{const h=hist(p);return{cols:new Set(h.cs).size,shows:h.sh.length,dims:new Set(h.dm).size}},
  /* does this kind of switch really control this kind of thing? */
  ctl:(s,l,k,any)=>ps.some(p=>ty(p,l)&&!p.dead&&(any||power(p)>.1)&&at(p,k)&&ps.some(q=>{if(!ty(q,s))return false;const r=inf.get(q.id+">"+p.id);return r&&(r[1]>.1&&r[0]<.05||r[3]>.1&&r[2]<.05)})),
  and2:l=>ps.some(p=>ty(p,l)&&power(p)>.3&&ps.filter(q=>q.type==="switch").filter(q=>{const r=inf.get(q.id+">"+p.id);return r&&r[1]>.1&&r[0]<.05&&r[3]<.05}).length>1),
  or2:l=>ps.some(p=>ty(p,l)&&power(p)>.3&&ps.filter(q=>q.type==="switch").filter(q=>{const r=inf.get(q.id+">"+p.id);return r&&r[3]>.1&&r[2]<.05&&r[0]>.1}).length>1),
  xor:(l,k,n)=>ps.some(p=>ty(p,l)&&at(p,k)&&power(p)>.3&&ps.filter(q=>q.type==="sw3"||q.type==="sw4").filter(q=>{const r=inf.get(q.id+">"+p.id);return r&&Math.abs(r[1]-r[0])>.25}).length>=n),
  blink:(t,k,n,by)=>ps.some(p=>ty(p,t)&&at(p,k)&&recent(hist(p),14)>=n)&&(!by||(by==="timer"?ps.some(p=>p.type==="timer"&&p.live):ps.some(p=>p.type==="mcu"&&p.pw))),blinks:(t,n)=>ps.filter(p=>ty(p,t)&&recent(hist(p),14)>=n).length,
  chips:()=>ps.filter(p=>p.type==="mcu"&&p.pw),chip:f=>ps.some(p=>{if(p.type!=="mcu"||!p.pw)return false;const r=runOf(p);return r&&f(p,r,p.prog||[])})};
 /* try each switch both ways on a copy of the circuit, one switch at a time so the game never stutters */
 function probe(){const F=X.flat(),s=F[0].map(p=>p.id+p.type+(p.val||"")+(p.dead?"x":"")+(p.type==="sw3"||p.type==="sw4"?+!!p.on:"")).join()+F[1].map(w=>w.a+w.b).join();if(s!==sig){sig=s;inf.clear();todo=F[0].filter(p=>SWT.includes(p.type)||p.type==="sw3"||p.type==="sw4").map(p=>p.id)}
  if(!todo.length)return;const id=todo.shift(),tp=F[0].find(p=>p.id===id).type,three=tp==="sw3"||tp==="sw4",res={};
  for(const base of three?[1]:[1,0])for(const v of[0,1]){const C=F[0].map(p=>Object.assign({},p,{st:{},q:0,run:undefined,on:p.id===id?!!v:p.type==="solar"||p.type==="wind"||p.type==="wheel"?false:p.type==="crank"?true:p.type==="sw3"||p.type==="sw4"?p.on:!!base}));try{solve(C,F[1],.05,null)}catch(e){return}C.forEach(p=>{if(LOADS.includes(p.type))(res[p.id]=res[p.id]||[0,0,0,0])[(base?0:2)+v]=power(p)})}
  for(const k in res)inf.set(id+">"+k,res[k])}
 function watch(){ps.forEach(p=>{const h=hist(p);if(LOADS.includes(p.type)){const u=power(p)>.15;if(u!==h.u){if(h.u!==undefined)h.fl.push(now);h.u=u;if(h.fl.length>40)h.fl.shift()}if(p.type==="traffic"&&p.lit){const c=p.lit.map(v=>v>.15?1:0).join("");if(c!=="000"&&c!=="111"&&c!==h.cs[h.cs.length-1]){h.cs.push(c);if(h.cs.length>12)h.cs.shift()}}}
   if(p.type==="timer"&&p.on&&Math.abs(p.I)>.002)p.live=1;
   if(p.type==="mcu"&&p.pw){const r=runOf(p);if(r){if(r.show&&r.show!==h.sl){h.sl=r.show;h.sh.push(r.show);if(h.sh.length>12)h.sh.shift()}const o=r.out.find(v=>v>0&&v<1);if(o&&o!==h.dm[h.dm.length-1]){h.dm.push(o);if(h.dm.length>12)h.dm.shift()}}}
   if(p.type==="plate"&&p.on&&ps.some(q=>q.type==="rover"&&q.pos&&Math.hypot(q.pos[0]-pos(p)[0],q.pos[2]-pos(p)[2])<.4))p.rv=1});
  const S=X.T().S,sv=ps.some(p=>p.type==="servo"&&p.link);if(sv&&S.door>=1)D.open=1;if(D.open&&S.door<=0)D.shut=1;if(S.bridge<=.02)D.brUp=1;if(D.brUp&&S.bridge>=.98)D.brDn=1;const K=X.toys();if(K.RK.top>=98000)D.space=1;if(K.CN.cans.every(c=>c.v))D.cans=1;D.laps=K.laps;if(ps.some(p=>p.type==="rover"&&p.on&&p.pos[2]>5.6)&&!ps.some(p=>p.type==="rover"&&p.r0>0))D.behind=1;ps.forEach(p=>{if(p.type==="rover"&&p.r0===undefined)p.r0=p.pos[2]})}
 /* these ones finish when the trouble is really gone, not just when the parts are up */
 const EVT=["smoke","flood","dark","ice","bridge","coon","crate"];
 const FR=HJ.map(q=>q.test||FREE[q.k]||FREE[q.n]);
 function reset(q){mine=null;J=q;won=false;hold={};D={};H.clear();sig="";inf.clear();todo=[]}
 function tick(dt,t,list,free){now=t;clock+=dt;ps=list;if(clock<.12)return;const el=clock;clock=0;watch();probe();if(todo.length>30)probe();
  const ck=(f,i)=>{let ok=false;try{ok=!!f(Q)}catch(e){}hold[i]=ok?(hold[i]||0)+el:0;return hold[i]>.5};
  if(J){if(J.j2&&!won&&ck(J.test,"j")){won=true;X.won()}return}
  if(free&&ps.length>0){const got=[];FR.forEach((f,i)=>{if(f&&i!==mine&&!hDone[i]&&ck(f,i))got.push(i)});if(got.length)X.did(got);if(mine!==null&&FR[mine]&&!EVT.includes(HJ[mine].k)&&ck(FR[mine],"m"))X.mineDone()}}
 return{tick,reset,free(i){hold[i]=0},own(i){mine=i;hold.m=0;if(i!==null){D={};H.clear()}},get won(){return won},Q,get inf(){return inf}}}
