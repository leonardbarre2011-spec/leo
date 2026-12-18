import json, subprocess, sys
B='build/recap'; d=json.load(open(B+'/words.json')); W=d['words']; END=d['duration']+0.8
def ts(x):
    h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h}:{m:02d}:{s:05.2f}"
lt=lambda k: [w for w in W if w['line']==k][0]['t0']
tJan=[w['t0'] for w in W if w['w']=='January'][0]
segs=[('sun',tJan),('cows',lt(1)),('banana',lt(2)),('float',lt(3)),('bench',lt(4)),('gore',lt(5)),('tie',lt(6)),('tie2',lt(7))]
bounds=[s[1] for s in segs]+[END]
order=['sun','cows','banana','float','bench','gore','tie','tie2']; n=len(order); fl=tJan/n
inputs=[]; filt=[]; parts=[]
for c in order: inputs+=['-i',f'{B}/clips/{c}.mp4']
for c,_ in segs: inputs+=['-i',f'{B}/clips/{c}.mp4']
for i,c in enumerate(order):
    filt.append(f"[{i}:v]trim=start={0.9+i*0.05}:duration={fl:.4f},setpts=PTS-STARTPTS,fps=30,eq=brightness=0.04:saturation=1.15[i{i}]"); parts.append(f"[i{i}]")
for j,(c,t0) in enumerate(segs):
    dur=bounds[j+1]-t0
    filt.append(f"[{n+j}:v]trim=start=0:duration={dur:.4f},setpts=PTS-STARTPTS,fps=30,tpad=stop_mode=clone:stop_duration=2,trim=duration={dur:.4f}[s{j}]"); parts.append(f"[s{j}]")
filt.append("".join(parts)+f"concat=n={len(parts)}:v=1:a=0,format=yuv420p[cat]")
hdr=open(sys.argv[1]).read()
pop=r"{\fscx60\fscy60\t(0,90,\fscx112\fscy112)\t(90,170,\fscx100\fscy100)}"
ev=[]
def E(a,b,st,txt,layer=0): ev.append(f"Dialogue: {layer},{ts(a)},{ts(b)},{st},,0,0,0,,{txt}")
E(0,tJan,'T',pop+"2026"); E(0.25,tJan,'S',pop+"IN 30 SECONDS")
cols={'JANUARY':'&H007AE0FF&','FEBRUARY':'&H00FFFFFF&','MARCH':'&H0040E0FF&','APRIL':'&H00FFC89A&','JUNE':'&H007AD8A8&','NOVEMBER':'&H003A8AD8&','DECEMBER':'&H005A5AFF&'}
subs={'JANUARY':'THE SUN SWITCH','FEBRUARY':'RAINING COWS','MARCH':"DON'T SAY BANANA",'APRIL':'TOO LOUD = FLOAT','JUNE':'THE JEALOUS BENCH','NOVEMBER':'COW POOP WAR','DECEMBER':'HE WORE A TIE'}
for j,(c,t0) in enumerate(segs[:7]):
    m=list(cols)[j]; E(t0,bounds[j+1],'T',pop+r"{\1c"+cols[m]+"}"+m); E(t0+0.15,bounds[j+1],'S',pop+subs[m])
E(segs[7][1],30.12,'T',pop+"2027"); E(segs[7][1]+0.2,30.12,'S',pop+"WE'RE READY.")
E(30.12,END,'T',pop+"FOLLOW"); E(30.3,END,'F',r"{\pos(540,1420)}"+pop+" + FOLLOW ",2)
for i,w in enumerate(W):
    a=w['t0']; b=W[i+1]['t0'] if i+1<len(W) and W[i+1]['t0']-a<1.2 else w['t1']+0.25
    E(a,b,'Wd',r"{\pos(540,1240)}"+pop+w['w'].strip('.,!?'),1)
open(B+'/recap.ass','w').write(hdr+"\n".join(ev)+"\n")
filt.append(f"[cat]ass={B}/recap.ass:fontsdir=assets[v]")
cmd=['ffmpeg','-loglevel','error','-y']+inputs+['-i',f'{B}/mix.wav','-filter_complex',';'.join(filt),'-map','[v]','-map',f'{2*n}:a','-c:v','libx264','-preset','slow','-b:v','12000k','-maxrate','15000k','-bufsize','20000k','-pix_fmt','yuv420p','-r','30','-c:a','aac','-b:a','192k','-t',f'{END:.3f}','-movflags','+faststart',sys.argv[2]]
r=subprocess.run(cmd,capture_output=True,text=True); print(r.returncode, r.stderr[-800:])
