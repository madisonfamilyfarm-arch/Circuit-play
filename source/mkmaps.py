# packs the map textures and models (Medieval Village MegaKit by Quaternius, Poly Haven textures and furniture, all CC0)
import base64,gzip,io,json,os
from PIL import Image,ImageEnhance,ImageOps
import sys
F=sys.argv[1]+'/';K=sys.argv[2]+"/Medieval Village MegaKit[Standard]/glTF/"
t={}
def put(n,im,s=768,q=80):
    b=io.BytesIO();im.convert('RGB').resize((s,s),Image.LANCZOS).save(b,'JPEG',quality=q);t[n]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def tint(im,lo,hi):return ImageOps.colorize(ImageOps.autocontrast(im.convert('L'),cutoff=1),lo,hi)
O=lambda n:Image.open(F+n+'.jpg').convert('RGB')
for n,s in dict(brick=768,gravel=768,hinoki=1024,metal=512,planks=768,roof=768,stone=768).items():put(n,O(n),s);put(n+'_n',O(n+'_n'),512,78)
put('lap',tint(O('planks'),(150,148,142),(246,244,238)));put('lap_n',O('planks_n'),512,78)
g=O('grass').convert('HSV');h,s,v=g.split();h=h.point(lambda x:min(255,x+ (17 if 25<x<70 else 0)));s=s.point(lambda x:int(x*.72));put('grass',Image.merge('HSV',(h,s,v)).convert('RGB'),1024);put('grass_n',O('grass_n'),512,78)
put('dust',tint(O('grass'),(88,88,92),(168,168,172)),768)
put('dark',ImageEnhance.Brightness(O('hinoki')).enhance(.5),768)
for n,k in dict(cobble='UnevenBrick',plas='Plaster',tiles='RoundTiles',block='Brick').items():
    im=Image.open(K+f'T_{k}_BaseColor.png').convert('RGB')
    if n=='plas':im=tint(im,(230,230,230),(250,250,250))
    put(n,im,768);put(n+'_n',Image.open(K+f'T_{k}_Normal.png'),512,78)
m={k:base64.b64encode(gzip.compress(open(F+k+'.glb','rb').read(),9)).decode() for k in ['kit','armchair','bed','commode','chandelier','barrel','bench','lounge']}
json.dump({'t':t,'g':m},open('maps.json','w'));print(os.path.getsize('maps.json')>>10,{k:len(v)>>10 for k,v in {**t,**m}.items()})
