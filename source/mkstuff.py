# packs the animals, house furniture and character pictures. args: folder with the models
import base64,gzip,io,json,os,struct,sys
from PIL import Image
A=sys.argv[1]+'/'
def shrink(f,px,q=78):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);bn=b[28+n:]
    im={i['bufferView']:i for i in g.get('images',[]) if 'bufferView' in i};out=bytearray()
    for i,v in enumerate(g['bufferViews']):
        d=bn[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
        if i in im:
            p=Image.open(io.BytesIO(d));al=p.mode in('RGBA','LA') and p.convert('RGBA').getextrema()[3][0]<250;p=p.convert('RGBA' if al else 'RGB');p.thumbnail((px,px),Image.LANCZOS);o=io.BytesIO()
            if al:p.save(o,'PNG',optimize=True);im[i]['mimeType']='image/png'
            else:p.save(o,'JPEG',quality=q);im[i]['mimeType']='image/jpeg'
            if len(o.getvalue())<len(d):d=o.getvalue()
        while len(out)%4:out.append(0)
        v['byteOffset']=len(out);v['byteLength']=len(d);out+=d
    while len(out)%4:out.append(0)
    g['buffers']=[{'byteLength':len(out)}];j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    return struct.pack('<4sII',b'glTF',2,28+len(j)+len(out))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(out),b'BIN\0')+bytes(out)
z=lambda b:base64.b64encode(gzip.compress(b,9)).decode()
g={k:z(shrink(A+k+'.glb',s)) for k,s in dict(husky=256,cow=256,horse=256,sofa=640,bed=640,commode=512,teatable=512,lantern=384).items()}
P=json.load(open('preview.json'));P={'Casual':P['character'],**{k.title():v for k,v in P.items() if k!='character'}}
json.dump({'g':g,'p':P},open('stuff.json','w'));print(os.path.getsize('stuff.json')>>10,'KB',{k:len(v)>>10 for k,v in g.items()})
p=json.load(open('people.json'));p['woman']=z(open(A+'woman.glb','rb').read());json.dump(p,open('people.json','w'));print('people',os.path.getsize('people.json')>>10)
