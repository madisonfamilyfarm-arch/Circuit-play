from PIL import Image,ImageDraw
import random,base64,io
random.seed(3);S=720
im=Image.new("RGB",(S,S),"#fbfaf5");d=ImageDraw.Draw(im)
for x in range(40,S,56):
    for y in range(40,S,56): d.ellipse([x-3,y-3,x+3,y+3],fill="#b9c9e6")
def L(pts,c="#22262e",w=16):
    for k in range(2):
        d.line([(x+random.uniform(-6,6),y+random.uniform(-6,6)) for x,y in pts],fill=c,width=w if k==0 else w//2,joint="curve")
for r in (250,210):
    pass
d.ellipse([190,120,530,460],fill="#ffe66b")
L([(285,440),(235,370),(215,285),(245,200),(320,148),(410,148),(485,205),(505,290),(480,375),(435,440),(285,440)])
L([(290,445),(295,530),(425,530),(430,445)]);L([(295,475),(425,475)]);L([(300,505),(420,505)])
L([(320,440),(300,300),(340,340),(365,270),(395,340),(430,300),(405,440)],"#e06a00",12)
L([(295,505),(110,520),(90,640),(360,665),(620,640),(610,520),(425,505)],"#c8372d",20)
for p in [(130,160),(590,160),(110,300),(610,300),(360,60)]:
    cx,cy=360,290;x,y=p;L([(x,y),(x+(cx-x)*.18,y+(cy-y)*.18)],"#d99a00",14)
im.resize((180,180),Image.LANCZOS).save("icon.png")
