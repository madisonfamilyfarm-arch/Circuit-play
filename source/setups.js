/* ===== ready-made setups: whole circuits that go into your own house, on empty bits of wall ===== */
const SETR={rod:.2,capacitor:.2,bigfan:.33,motor:.2,siren:.2,battery:.18,smoke:.2,heater:.21,fogger:.21,switch:.17,mcu:.4,keypad:.17,lock:.17,motion:.17,timer:.17,bomb:.24,tc:.22,bulb:.2,resistor:.18,led:.18,fuse:.18,diode:.18,neon:.24,lava:.22,lantern:.22,knife:.2,pull:.2,pot:.18,disco:.26,popcorn:.3,ferris:.3};
function makeSetups(H){const{cast,solids,place,remove,routeTo,putWire,pinOf,boxes}=H;let PAD=0;
 const inner=k=>{const[x0,z0,x1,z1]=boxes(k);return[[x0,x1,"x",z0,[0,0,1]],[x0,x1,"x",z1,[0,0,-1]],[z0,z1,"z",x0,[1,0,0]],[z0,z1,"z",x1,[-1,0,0]]]};
 const at=(w,u,y)=>w[2]==="x"?[u,y,w[3]]:[w[3],y,u];
 /* flat wall behind the whole part, nothing in front of it, and room around it */
 function ok(t,w,u,y,mine){const r=SETR[t]||.27,p=at(w,u,y),n=w[4];for(const a of[-1,0,1])for(const b of[-1,0,1]){const q=at(w,u+a*r,y+b*r*.8),s=q.map((v,i)=>v+n[i]*.45),h=cast(s,n.map(v=>-v),solids());if(!h||!h.s.surf||h.s.tag!=="wall"||Math.abs(h.t-.45)>.015)return false}
  return![...parts,...mine].some(o=>o.pos&&V3.dist(o.pos,p)<r+(SETR[o.type]||.24)+(o.sub?.12:.02)+PAD)}
 function find(t,walls,mine,near,ys){let b=null,bs=1e9;for(const w of walls)for(const y of ys)for(let u=w[0]+.35;u<w[1]-.3;u+=.12){const p=at(w,u,y),s=near?V3.dist(p,near)+(p[1]<1?.4:0):Math.abs(y-1.6);if(s>=bs)continue;if(ok(t,w,u,y,mine)){b={type:t,pos:p.map(v=>+v.toFixed(3)),nrm:w[4]};bs=s}}return b&&{...b,s:bs}}
 function plan(L,walls){const YS=[2.2,1.7,1.25,.85],run=W=>{const mine=[];let tot=0;for(const t of L){const q=find(t,W,mine,mine.length?mine[Math.max(0,mine.length-1)].pos:null,YS);if(!q)return null;tot+=mine.length?q.s:0;mine.push(q)}return{mine,tot}};
  const one=walls.map(w=>run([w])).filter(Boolean).sort((a,b)=>a.tot-b.tot)[0];return(one||run(walls)||{}).mine||null}
 const wire=(p,i,q,j,c)=>{const a=p.id+":"+i,b=q.id+":"+j,w=putWire(a,b,routeTo(pinOf(a),pinOf(b),1));if(w)w.col=c};
 const rest=()=>new Promise(r=>setTimeout(r,30));
 return{
  /* any list of parts in one room, wired up as asked */
  async circuit(L,k,ex,W){PAD=.12;let P;try{P=plan(L,inner(k))}finally{PAD=0}if(!P)return null;const m=P.map((q,i)=>place(q.type,q.pos,q.nrm,ex[i]));W.forEach(([a,i,b,j],q)=>wire(m[a],i,m[b],j,q%6));return m},
  /* every room gets its own battery, smoke detector, siren, big fans and one small fan */
  async smoke(rooms){let done=0,skip=0,miss=[];for(const k of rooms){const nm=["Living room","Kitchen","Bedroom","Workshop","Game room","Music room","Laundry","Bunk room","Upstairs hall","Blue bedroom","Bathroom","Green bedroom","Upstairs workshop","Big bedroom","Top landing","Trophy room","Vault","Stair landing","Control room"][k],tag=nm+" smoke";if(leaves(parts).some(p=>p.lb===tag)){skip++;continue}
    const L=["battery","smoke","siren","bigfan","bigfan",...(k===0||k===15?["bigfan"]:[]),"motor"],P=plan(L,inner(k));if(!P){miss.push(nm.toLowerCase());continue}
    const m=P.map(q=>place(q.type,q.pos,q.nrm,q.type==="battery"?{val:1000}:q.type==="smoke"?{lb:tag}:{}));wire(m[0],1,m[1],0,0);for(let i=2;i<m.length;i++){wire(i===2?m[1]:m[i-1],i===2?1:0,m[i],0,0);wire(i===2?m[0]:m[i-1],i===2?0:1,m[i],1,1)}
    done++;await rest()}return{done,skip,miss}},
  /* a magnet lock by every door and every window */
  async locks(doors,wins){let n=0,miss=0;const W=[0,1,2,3].flatMap(inner);for(const[c,m]of[...doors.map(d=>[d,2.3]),...wins.map(d=>[d,1.7])]){if(leaves(parts).some(p=>p.type==="lock"&&!p.dead&&V3.dist((p.host||p).pos,c)<m))continue;const q=find("lock",W,[],c,[1.5,1.2,1.8,2.1,2.35,.85]);if(q&&V3.dist(q.pos,c)<m){place("lock",q.pos,q.nrm,{});n++}else miss++;await rest()}return{n,miss}},
  /* a lightning rod with two big capacitors beside a smoke machine: every left screw together, every right screw together */
  async light(){const P=plan(["rod","fogger","capacitor","capacitor"],[[-6,6,"x",-5.2,[0,0,-1]],[-6,6,"x",5.2,[0,0,1]],[-5,5,"z",-6.2,[-1,0,0]],[-5,5,"z",6.2,[1,0,0]]]);if(!P)return false;const[r,f,c,d]=P.map(q=>place(q.type,q.pos,q.nrm,q.type==="capacitor"?{nm:"60"}:{}));wire(r,0,f,0,2);wire(r,1,f,1,3);wire(f,0,c,0,2);wire(f,1,c,1,3);wire(c,0,d,0,2);wire(c,1,d,1,3);return true},
  /* motion starts a two second countdown, and then the glitter bomb goes off */
  async trap(){const P=plan(["motion","battery","tc","battery","bomb"],inner(0));if(!P)return false;const[e,b1,t,b2,g]=P.map(q=>place(q.type,q.pos,q.nrm,q.type==="tc"?{nm:"3",val:2}:{}));/* top circuit */wire(b1,1,e,0,0);wire(e,1,t,0,0);wire(t,1,b1,0,1);/* bottom circuit */wire(b2,1,t,2,2);wire(t,3,g,0,2);wire(g,1,b2,0,3);return true},
  /* a chip that sets off a siren when somebody without the code tries a door */
  async door(){if(leaves(parts).some(p=>p.lb==="Door chip"))return"twice";const P=plan(["mcu","battery","siren"],inner(0)),K=find("keypad",[[-2.6,1.6,"x",-5.2,[0,0,-1]]],[],[-.2,1.4,-5.2],[1.4,1.6,1.2]);if(!P)return"room";
   const[c,b,s]=P.map(q=>place(q.type,q.pos,q.nrm,q.type==="mcu"?{lb:"Door chip",prog:copyProg(SIREN)}:{}));if(K)place("keypad",K.pos,K.nrm,{lb:"Door code"});wire(b,1,c,0,0);wire(b,0,c,1,1);wire(c,4,s,0,2);wire(s,1,c,1,1);return"ok"}}}
