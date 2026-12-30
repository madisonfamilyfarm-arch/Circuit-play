import base64,json,sys,os,re,shutil
FILES=[f for f in ["people","maps","stuff"] if os.path.exists(f+".json")]
h="".join(open(f"part{i}.html").read() for i in range(1,5))
js="".join(open(f).read() for f in ["lines.js","boxes.js","lesson.js","hjobs.js","rover.js","cannon.js","rocket.js","toys.js","troubles.js","down.js","upstairs.js","uses.js","garland.js","moves.js","ranch.js","dog.js","real.js","town.js","guide.js","burglar.js","extra.js","blast.js","snow.js","air.js","cover.js","storm.js","sketch3.js","haze.js","setups.js","trees.js","farm.js","maps.js","net.js","together.js","moon.js","finder.js","why.js","puzzle.js","bomb.js","github.js","copy.js","jobs2.js","detect.js","update.js","house3d.js"])
h=h.replace("/*CODEJS*/",open("code.js").read(),1)
h=h.replace("/* ===== parts ===== */","const SPRITES="+open("sprites.json").read()+";\n"+open("looks.js").read()+"\n/* ===== parts ===== */",1)
h=h.replace("/* ===== ui ===== */",open("more3d.js").read()+"\n"+open("parts3d.js").read()+js+"\n/* ===== ui ===== */")
import time
h=h.replace("BUILDDATE",time.strftime("%b %d, %I:%M %p").replace(" 0"," "))
h=h.replace("ICONDATA","data:image/png;base64,"+base64.b64encode(open("icon.png","rb").read()).decode())
F="node_modules/@fontsource/"
def face(fam,f): return "@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s) format('woff2')}"%(fam,base64.b64encode(open(f,'rb').read()).decode())
h=h.replace(":root{",face("Patrick Hand",F+"patrick-hand/files/patrick-hand-latin-400-normal.woff2")+face("Gochi Hand",F+"gochi-hand/files/gochi-hand-latin-400-normal.woff2")+"\n:root{",1)
h=h.replace("</body>",'<script type="text/plain" id="peerl">'+open("peerjs.min.js").read().replace("</script","<\\/script")+'</script>\n<script type="text/plain" id="glld">'+open("gltf2loader.js").read().replace("</script","<\\/script")+'</script>\n<script type="application/json" id="treel">'+open("trees.json").read()+'</script>\n<script type="text/plain" id="megl">'+base64.b64encode(open("me.glb","rb").read()).decode()+'</script>\n</body>',1)
os.makedirs("out",exist_ok=True)
open("out/index.html","w").write(h)
for f in FILES:shutil.copy(f+".json","out/")
if "full" in sys.argv:
    safe=lambda s:s.replace("</script","<\\/script")
    data="<script>"+safe(open("node_modules/babylonjs/babylon.js").read())+"</script>\n<script>window.VOICEDATA={"+",".join(f'"{v}":'+open(f"voice-{v}.json").read() for v in ["man","woman","boy","girl"])+"};window.FILEDATA={"+",".join(f'"{v}":'+open(f"{v}.json").read() for v in FILES)+"}</script>\n"
    open("out/latest version.html","w").write(h.replace('<script>\n"use strict";',data+'<script>\n"use strict";',1))
