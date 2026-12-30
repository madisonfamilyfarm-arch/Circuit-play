import sys,json,base64,subprocess,os
import soundfile as sf
from kokoro_onnx import Kokoro
lines=json.load(open('alllines.json'))
k=Kokoro(os.path.expanduser('~/tts/kokoro-v1.0.onnx'),os.path.expanduser('~/tts/voices-v1.0.bin'))
V={'man':('am_michael',.9,1),'woman':('af_heart',.9,1),'boy':('am_puck',.93,1.2),'girl':('af_nova',.93,1.2)}
def spoken(t):
    for a,b in [('battery 9V','nine volt battery'),('Battery 9V','nine volt battery'),('marked 5V','marked five volts'),('marked GND','marked G N D'),('the + screw','the plus screw'),('the - screw','the minus screw'),('at +,','at plus,'),('at -.','at minus.')]: t=t.replace(a,b)
    return t
for name in sys.argv[1:]:
    v,spd,pitch=V[name];out=json.load(open(f'voice-{name}.json'));w=f'/tmp/{name}.wav'
    for t in lines:
        if t in out: continue
        a,sr=k.create(spoken(t),voice=v,speed=spd/pitch**.5,lang='en-us');sf.write(w,a,sr)
        af=[] if pitch==1 else ['-af',f'asetrate={int(sr*pitch)},aresample={sr},atempo={1/pitch**.5:.4f}']
        out[t]=base64.b64encode(subprocess.check_output(['ffmpeg','-v','error','-i',w,*af,'-ac','1','-b:a','32k','-f','mp3','-'])).decode()
    out={t:out[t] for t in lines}
    json.dump(out,open(f'voice-{name}.json','w'));print(name,len(out),flush=True)
