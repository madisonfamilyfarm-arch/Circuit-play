const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
const part1=fs.readFileSync('part1.html','utf8');const js=part1.slice(part1.indexOf('/* ===== parts ===== */'),part1.indexOf('/* ===== state ===== */'));
fs.writeFileSync('spr_run.html',fs.readFileSync('spr.html','utf8').replace('/*SRC*/',()=>'const RED="#c8372d",GREEN="#22804a",BLUE="#1f5fbf";let run=null;'+js+fs.readFileSync('cover.js','utf8')+fs.readFileSync('more3d.js','utf8')+'\n'+fs.readFileSync('parts3d.js','utf8')));
await p.goto('file://'+__dirname+'/spr_run.html');
const out=await p.evaluate(async()=>{const B=BABYLON,e=new B.Engine(c,true,{preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:false}),sc=new B.Scene(e);sc.clearColor=new B.Color4(0,0,0,0);
 sc.environmentTexture=roomLight(B,sc);sc.environmentIntensity=.9;sc.imageProcessingConfiguration.toneMappingEnabled=true;sc.imageProcessingConfiguration.toneMappingType=1;sc.imageProcessingConfiguration.exposure=1.15;
 const cam=new B.FreeCamera("c",new B.Vector3(0,-.12,-2),sc);cam.setTarget(B.Vector3.Zero());cam.mode=1;const H=110*G3;cam.orthoLeft=-H;cam.orthoRight=H;cam.orthoTop=H;cam.orthoBottom=-H;
 const s=new B.DirectionalLight("s",new B.Vector3(.5,-.8,1),sc);s.position.set(-1,1.6,-2);s.intensity=2.6;const sg=new B.ShadowGenerator(1024,s);sg.usePercentageCloserFiltering=true;sg.bias=.002;
 const M=makeMats(B,sc),res={};const pt=(m)=>new Promise(r=>setTimeout(r,m));await pt(1500);
 for(const t of Object.keys(T)){const spin=t==="motor"||t==="pump"?5:t==="servo"?4:1;const tog=T[t].tog||T[t].hold||t==="fuse";const N=tog?2:spin;res[t]=[];
  for(let i=0;i<N;i++){const p={type:t,val:330,on:tog&&i===1,dead:t==="fuse"&&i===1,st:{},I:0,ang:t==="servo"?i*.5:i*(6.283/(t==="motor"?5:6))/5,q:0};const m=buildPart(B,sc,M,t,p,true);m.root.getChildMeshes().forEach(x=>sg.addShadowCaster(x));for(let k=0;k<30;k++)m.update(0);
   await sc.whenReadyAsync();sc.render();sc.render();res[t].push(c.toDataURL("image/webp",.86));m.dispose();sg.getShadowMap().renderList=[]}}
 return res});
fs.writeFileSync('sprites.json',JSON.stringify(out));console.log(Object.keys(out).length,fs.statSync('sprites.json').size);
await p.setContent('<body style="background:#b98d5e;margin:0;display:grid;grid-template-columns:repeat(7,200px)">'+Object.entries(out).map(([k,v])=>`<img width=200 src="${v[v.length-1]}">`).join(''));await p.setViewportSize({width:1400,height:840});await p.waitForTimeout(500);await p.screenshot({path:'sprites.png'});await b.close()})();
