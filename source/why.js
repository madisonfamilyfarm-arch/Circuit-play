/* ===== why is this not working? It follows the wires and says the first thing that is wrong ===== */
const WSRC=["battery","solar","recharge","wind","wheel","rod","crank"];
let whyAt=null;/* where the trouble is: [part, screw] */
function whyNot(p,all){whyAt=p?[p,-1]:null;
 if(p&&p.pz&&!all)return power(p)>.5?"":"Something is wrong in this circuit. Find it yourself, or drive the rover up to it and press Check wiring.";
 if(!p||!LOADS.includes(p.type)||T[p.type].t.length!==2||p.host)return"";
 if(p.dead)return"It is broken. Press Replace it.";if(p.off)return"It is switched off.";
 if(!p.n)return"";const now=performance.now();if(power(p)>(p.pz?.5:.15)){p.wOk=now;return""}if(now-(p.wOk||-9e9)<1600)return"";
 const pol=["led"].includes(p.type),sc=t=>pol?["the + screw","the - screw"][t]:["the left screw","the right screw"][t],Sc=t=>sc(t)[0].toUpperCase()+sc(t).slice(1),its=t=>"Its "+sc(t).slice(4);
 const hung=t=>p.ls&&p.ls.length||wires.some(w=>w.a===p.id+":"+t||w.b===p.id+":"+t)||parts.some(q=>q.ls&&q.ls.includes(p.id)),a=hung(0),b=hung(1);
 if(!a&&!b)return all?"It has no wires yet.":"";
 if(!a||!b)whyAt=[p,a?1:0];if(!a||!b)return its(a?1:0)+" has no wire. Power needs a way in and a way back out.";
 if(p.n[0]===p.n[1])return"Both of its screws are joined by wires, so the power goes around it. Take that wire out.";
 const nm=q=>"the "+(q.lb||T[q.type].n).replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase()),L=leaves(parts).filter(q=>q!==p&&q.n&&!q.host);
 /* every way the power can cross a part: from, to, what stops it, and which way */
 const E=[],add=(q,i,j,stop,one,src)=>{if(q.n[i]===undefined||q.n[j]===undefined)return;E.push({q,a:q.n[i],b:q.n[j],stop,src});E.push({q,a:q.n[j],b:q.n[i],stop:one?"back":stop,src})};
 for(const q of L){const t=q.type,D=q.dead?"dead":0;
  if(t==="battery")add(q,0,1,D,1,1);
  else if(WSRC.includes(t))add(q,0,1,D||(t==="recharge"?(q.soc||0)<.004:t==="crank"?!q.on:t==="rod"?!q.zap:q.on||t==="wind"&&Math.abs(q.V||0)<.4&&WV(q)<1)&&"empty",1,1);
  else if(t==="sw3"){add(q,0,1,D||q.on&&"other");add(q,0,2,D||!q.on&&"other")}
  else if(t==="sw4"){add(q,0,2,D||q.on&&"other");add(q,1,3,D||q.on&&"other");add(q,0,3,D||!q.on&&"other");add(q,1,2,D||!q.on&&"other")}
  else if(SWT.includes(t))add(q,0,1,D||!q.on&&"open");
  else if(t==="led"||t==="diode")add(q,0,1,D,1);
  else if(t==="tc"||t==="relay"){add(q,2,3,D||!(t==="tc"?q.on:q.st&&q.st.c)&&"open");add(q,0,1,D)}
  else if(t==="mcu"){for(let k=4;k<8;k++)add(q,1,k,D||!(q.st&&q.st.pw)&&"nopow"||!((q.run||run||{}).out||[])[k-4]&&"pin",1,1)}
  else if(t==="transistor"){add(q,1,2,D||!(q.st&&q.st.d)&&"open",1)}
  else if(t==="rgb"||t==="traffic")[0,1,2].forEach(k=>add(q,k,3,D,1));
  else if(q.n.length===2)add(q,0,1,D||q.off&&"offed")}
 /* the way out of one screw and back into the other, through a source, past as few stops as possible */
 const trip=(from,to)=>{const best=new Map(),Q=[{n:from,s:0,c:0,k:0,p:null,e:null}];best.set(from+"|0",0);let end=null;while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(Q[i].c+Q[i].k*.001<Q[m].c+Q[m].k*.001)m=i;const u=Q.splice(m,1)[0];if(u.n===to&&u.s){end=u;break}for(const e of E){if(e.a!==u.n||u.e&&u.e.q===e.q)continue;const s=u.s||(e.src&&e.stop!=="back")?1:0,c=u.c+(e.stop==="back"?1.5:e.stop?1:0),k=u.k+1,key=e.b+"|"+s,w=c+k*.001;if(best.has(key)&&best.get(key)<=w)continue;best.set(key,w);Q.push({n:e.b,s,c,k,p:u,e})}}
  if(!end)return null;const P=[];for(let u=end;u.e;u=u.p)P.unshift(u.e);return{c:end.c,P}};
 let r=trip(p.n[1],p.n[0]);const r2=trip(p.n[0],p.n[1]);
 if(pol&&r2&&(!r||r2.c<r.c))return"It is in backwards. An LED only lets power through one way, so swap its two wires.";
 if(!pol&&r2&&(!r||r2.c<r.c))r=r2;
 if(!r){/* no loop at all: which side is lost? */
  const reach=n=>{const S=new Set([n]),K=[n];for(let u;(u=K.pop())!==undefined;)for(const e of E)if(e.a===u&&!S.has(e.b)){S.add(e.b);K.push(e.b)}return E.some(e=>e.src&&S.has(e.a))},ra=reach(p.n[0]),rb=reach(p.n[1]);
  if(ra!==rb)whyAt=[p,ra?1:0];return!ra&&!rb?"Nothing on its wires gives power. Hook in a battery.":ra&&rb?"Both of its sides lead to the same side of the battery. One should go to + and the other to -.":its(ra?0:1)+" leads to the battery, but nothing leads from its "+sc(ra?1:0).slice(4)+" back to it. Finish the loop."}
 const bad=r.P.filter(e=>e.stop);
 if(bad.length){whyAt=[bad[0].q,-1];const e=bad[0],q=e.q,n=nm(q),more=bad.length>1?` After that, look at ${nm(bad[1].q)} too.`:"",N=n[0].toUpperCase()+n.slice(1),sens={light:"it is not dark",motion:"it does not see anything move",face:"it does not see the right person",temp:"it is not hot",cold:"it is not freezing",odd:"it is not hot or cold",water:"it is not wet",smoke:"there is no smoke",keypad:"nobody typed the code",timer:"it has not finished counting",beam:"nothing crosses the beam",doorsw:"the door has not set it off",clock:"it is not the right time",windsw:"it is not windy",animal:"there is no animal close by",carsw:"there is no car close by",plate:"nobody is standing on it",clap:"it has not heard a clap",rx:"it has not heard the radio button",tc:"it is not hot enough",dial:"it is turned off"};
  return(e.stop==="dead"?`${N} is broken, so the power stops there.`:e.stop==="back"?e.src?`${N} is in backwards, so it pushes against the others.`:`${N} is in backwards. Power only goes through it one way.`:e.stop==="empty"?`${N} is not making any power right now.`:e.stop==="nopow"?`${N} has no power itself. Wire its 5V to battery +, and its GND to battery -.`:e.stop==="pin"?`The code in ${n} is not turning that pin on.`:e.stop==="offed"?`${N} is switched off, so the power stops there.`:e.stop==="other"?`${N} is set to the other side.`:sens[q.type]?`The power stops at ${n}, because ${sens[q.type]}.`:`${N} is off, so the power stops there.`)+more}
 /* the loop is good, but it is too weak */
 const src=r.P.find(e=>e.src).q;if(L.some(q=>q.type===src.type&&q===src&&Math.abs(q.I)>3))return`Something is using up all the power. Look for a wire that goes straight from one side of ${nm(src)} to the other.`;
 const res=r.P.find(e=>e.q.type==="resistor"||e.q.type==="pot");if(res)whyAt=[res.q,-1];if(res)return`${nm(res.q)[0].toUpperCase()+nm(res.q).slice(1)} holds back too much of the power.`;
 const share=r.P.filter(e=>LOADS.includes(e.q.type));if(share.length)return`It shares its power with ${nm(share[0].q)}${share.length>1?" and more":""}, one after the other. Give each its own two wires to the battery.`;
 if(r.P.some(e=>e.q.type==="capacitor"))return"A capacitor in the middle of the line stops the power once it is full. Wire it side by side instead.";
 return src.type==="battery"?"The power gets to it, but it is too weak. Try a battery with more volts.":"The power gets to it, but it is too weak."}
