/* ===== looks: separate choice for the whiteboard and the 3D house ===== */
const LOOKS={real:"Realistic",sketch:"Sketch",blueprint:"Blueprint",chalk:"Chalkboard",neon:"Neon"};
let look2="sketch",look3="real";
try{const a=localStorage.getItem("sc-look2"),b=localStorage.getItem("sc-look3");if(LOOKS[a])look2=a;if(LOOKS[b])look3=b}catch(e){}
const LK={real:{ink:"#f0ede6",bg:"#8a6238"},sketch:{ink:"#22262e",bg:"#fbfaf5",rule:"#c9dbe8"},blueprint:{ink:"#eaf2ff",bg:"#1d4a8f",rule:"#ffffff22"},chalk:{ink:"#f1f0e6",bg:"#2b3a34",rule:"#ffffff00"},neon:{ink:"#3fe8ff",bg:"#0a0a16",rule:"#7a5cff22"}};
const _rgb={};const rgbOf=h=>_rgb[h]||(_rgb[h]=/^#[0-9a-f]{3,8}$/i.test(h)?(h.length<6?[1,2,3].map(i=>parseInt(h[i]+h[i],16)):[1,3,5].map(i=>parseInt(h.substr(i,2),16))):null);
const _tc={},_tf={};
/* line colour and fill colour for the current look */
function TC(h){if(look2==="sketch"||typeof h!=="string")return h;if(look2==="real")return h===INK&&view==="board"?"#f0ede6":h;const k=look2+h;if(_tc[k])return _tc[k];if(h===INK)return _tc[k]=LK[look2].ink;const c=rgbOf(h);if(!c)return h;
 const m=Math.max(...c),mn=Math.min(...c);if(m-mn<40)return _tc[k]=LK[look2].ink;const w=look2==="neon"?.05:.5,g=look2==="neon"?255/m:1.1;return _tc[k]=`rgb(${c.map(v=>Math.min(255,v*g*(1-w)+255*w)|0)})`}
function TF(h){if(look2==="sketch"||look2==="real"||typeof h!=="string")return h;const k=look2+h;if(_tf[k])return _tf[k];const c=rgbOf(h);if(!c)return h;const m=Math.max(...c),mn=Math.min(...c),grey=m-mn<34;
 return _tf[k]=h===INK?LK[look2].ink:grey?(look2==="blueprint"?"#2a5aa6":look2==="chalk"?"#34463f":"#12122a"):`rgba(${c.map(v=>Math.min(255,v*1.1)|0)},${look2==="neon"?.3:.42})`}
/* photo-like pictures of the 3D models for the realistic whiteboard */
const SPR={};let sprReady=false;
Promise.all(Object.entries(SPRITES).map(([t,a])=>Promise.all(a.map(s=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>r(i);i.src=s}))).then(v=>SPR[t]=v))).then(()=>{sprReady=true;if(look2==="real"&&booted)buildTray()});
let booted=false;
function sprite(c,p,now,tray){
 const t=p.type,a=SPR[t],pw=tray?0:power(p);if(!a)return false;let i=0;
 if(t==="detonator")i=p.on?1:0;else if(t==="motor"||t==="pump"){const s=6.283/(t==="motor"?5:6);i=((Math.floor((p.ang||0)/s*5)%5)+5)%5}else if(t==="servo")i=Math.min(3,Math.round((p.ang||0)/.5));else if(t==="fuse")i=p.dead?1:0;else if(a.length>1)i=p.on?1:0;
 c.save();c.translate(p.x,p.y);const u=!p.born||tray?1:Math.min(1,(now-p.born)/500);if(u<=0){c.restore();return true}c.globalAlpha*=u;
 if(!tray){c.shadowColor="#0009";c.shadowBlur=9;c.shadowOffsetX=3;c.shadowOffsetY=6}
 c.drawImage(a[i],-110,-110,220,220);c.shadowColor="transparent";
 const g=(x,y,r,rgb,k)=>{c.globalCompositeOperation="screen";glow(c,x,y,r,rgb,k);c.globalCompositeOperation="source-over"};
 if(pw>.02){const k=Math.min(1,pw);if(t==="bulb"){g(0,-24,95,"255,190,70",.9*k);g(0,-24,24,"255,250,220",k)}if(t==="led"){g(0,0,70,"255,60,30",k);g(0,0,14,"255,220,200",k)}if(t==="heater")g(0,0,62,"255,100,10",.9*k);
  if(t==="rgb"){const l=p.lit||[0,0,0];g(0,0,75,l.map(v=>v*255|0).join(),1);g(0,0,13,l.map(v=>140+115*v|0).join(),1)}
  if(t==="buzzer"||t==="bell"||t==="speaker")waves(c,pw,now)}
 if(t==="pot"){c.fillStyle="#1b1d20";c.beginPath();c.arc(0,0,10,0,7);c.fill();const q=-2.4+p.val/300*4.8-1.57;c.strokeStyle="#fff";c.lineWidth=2.5;c.beginPath();c.moveTo(Math.cos(q)*3,Math.sin(q)*3);c.lineTo(Math.cos(q)*10,Math.sin(q)*10);c.stroke()}
 if(t==="pot"||t==="resistor")txt(c,p.val+" ohm",0,17,10,"#f0ede6");
 if(t==="capacitor"&&p.q>.1){c.fillStyle="#4fd0ff";c.fillRect(-16,-1.5,32*Math.min(1,p.q/9),3)}
 if(t==="mcu"&&!tray)chipFace(c,p,26,"#cfd6dd");if(t==="mcu"&&p.pw&&runOf(p))[0,1,2,3].forEach(k=>{if(runOf(p).out[k])g(30,-60+40*k,16,"255,190,40",1)});
 if(t==="meter"&&!tray)txt(c,Math.round(Math.abs(p.I||0)*1000)+" mA",0,32,13,"#fff");
 if(p.dead&&t!=="fuse")for(let k=0;k<4;k++){const v=(now/900+k/4)%1;c.fillStyle=`rgba(40,40,40,${.6*(1-v)})`;c.beginPath();c.arc(Math.sin(v*9+k)*6,-10-v*46,5+v*11,0,7);c.fill()}
 c.restore();return true}
let woodPat=null;
function boardBack(c,g){if(look2==="real"){if(!woodPat){const n=512,k=document.createElement("canvas");k.width=k.height=n;const q=k.getContext("2d"),im=q.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=SURF.oak(x,y);im.data.set([p[0]*.86,p[1]*.84,p[2]*.82,255],(y*n+x)*4)}q.putImageData(im,0,0);woodPat=c.createPattern(k,"repeat")}
  c.save();c.translate(cam.x,cam.y);c.scale(cam.z,cam.z);c.fillStyle=woodPat;c.fillRect(-cam.x/cam.z,-cam.y/cam.z,W/cam.z,H/cam.z);c.restore();const v=c.createRadialGradient(W*.4,H*.3,50,W/2,H/2,Math.max(W,H)*.8);v.addColorStop(0,"#fff2d022");v.addColorStop(1,"#0008");c.fillStyle=v;c.fillRect(0,0,W,H);return}
 const L=LK[look2];c.fillStyle=L.bg;c.fillRect(0,0,W,H);c.fillStyle=L.rule;for(let y=((cam.y%g)+g)%g;y<H;y+=g)c.fillRect(0,y,W,1.2);if(look2==="blueprint"||look2==="neon")for(let x=((cam.x%g)+g)%g;x<W;x+=g)c.fillRect(x,0,1.2,H);
 if(look2==="chalk"){c.save();c.globalAlpha=.05;c.fillStyle="#fff";seed=99;for(let i=0;i<16;i++){c.beginPath();c.ellipse(rnd()*W,rnd()*H,120+rnd()*120,20+rnd()*30,rnd()*3,0,7);c.fill()}c.restore()}}
function realWire(c,f,col,u,on){const P=new Path2D();for(let k=0;k<=24*u;k++){const q=f(k/24);k?P.lineTo(q[0],q[1]):P.moveTo(q[0],q[1])}c.lineCap="round";c.lineJoin="round";c.save();c.translate(3,5);c.strokeStyle="#0005";c.lineWidth=7;c.stroke(P);c.restore();c.strokeStyle="#0009";c.lineWidth=7;c.stroke(P);c.strokeStyle=on?"#ff8a00":col;c.lineWidth=5.4;c.stroke(P);c.save();c.translate(-.9,-1.2);c.strokeStyle="#ffffff66";c.lineWidth=1.3;c.stroke(P);c.restore()}
function setLook2(v){look2=v;try{localStorage.setItem("sc-look2",v)}catch(e){}document.body.dataset.look=v;buildTray()}
function setLook3(v){look3=v;try{localStorage.setItem("sc-look3",v)}catch(e){}if(H3)H3.look(v)}
function lookSheet(){const sw=(v,c)=>`<button data-l="${v}" class="lk ${c===v?"on":""}"><i style="background:${LK[v].bg};border-color:${v==="real"?"#d8b98a":LK[v].ink}"></i>${LOOKS[v]}</button>`;
 modal(`<h2>Looks</h2><p><b>Whiteboard</b></p><div class="chips" id="lk2">${Object.keys(LOOKS).map(v=>sw(v,look2)).join("")}</div><p><b>3D house</b></p><div class="chips" id="lk3">${Object.keys(LOOKS).map(v=>sw(v,look3)).join("")}</div><p><button id="lkx">Done</button></p>`);
 $("lk2").querySelectorAll("button").forEach(b=>b.onclick=()=>{setLook2(b.dataset.l);lookSheet()});$("lk3").querySelectorAll("button").forEach(b=>b.onclick=()=>{setLook3(b.dataset.l);lookSheet()});$("lkx").onclick=close_}
