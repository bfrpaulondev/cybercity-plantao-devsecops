from PIL import Image, ImageDraw, ImageFont
import json, subprocess, textwrap, math
from pathlib import Path
missions=json.loads(subprocess.check_output(['node','-e','require("./missions.js");process.stdout.write(JSON.stringify(globalThis.MISSIONS))']))
MEDIA=Path('media')
def font(n,weight=''):
  return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-'+weight if weight else '')+'.ttf',n)
for n in (192,512):
  img=Image.new('RGB',(n,n),'#0a1019');d=ImageDraw.Draw(img)
  x=n//2; t=n//4
  d.polygon([(x,x-t),(x+t,x),(x,x+t),(x-t,x)],fill='#79f3ca')
  t=n//9
  d.polygon([(x,x-t),(x+t,x),(x,x+t),(x-t,x)],fill='#112436')
  img.save(MEDIA/f'icon-{n}.png',optimize=True)
W,H,FPS,T=640,360,10,8
for ix,m in enumerate(missions,1):
  path=MEDIA/f'm{ix}.mp4'
  p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','-','-c:v','libx264','-preset','fast','-crf','27','-pix_fmt','yuv420p','-movflags','+faststart',str(path)],stdin=subprocess.PIPE)
  for frame in range(4*T*FPS):
    phase,local=divmod(frame,T*FPS)
    img=Image.new('RGB',(W,H),'#0a1423');d=ImageDraw.Draw(img)
    for x in range(0,W,32): d.line((x,0,x,H),fill='#132334')
    for y in range(0,H,32): d.line((0,y,W,y),fill='#132334')
    d.rounded_rectangle((25,24,615,336),radius=16,fill='#101e30',outline='#30455c',width=2)
    mint='#79f3ca'
    d.text((47,43),f'CYBERCITY  /  {ix:02d}  /  {m["tag"]}',fill=mint,font=font(14,'Bold'))
    d.text((47,72),m['title'],fill='#f3f5fd',font=font(28,'Bold'))
    cx=[105,247,393,535]
    d.line((cx[0],146,cx[3],146),fill='#405e73',width=3)
    for j,x in enumerate(cx):
      d.ellipse((x-13,133,x+13,159),fill=mint if j==phase else '#1c3549',outline=mint if j==phase else '#48677e',width=2)
      label=m['scene'][j]
      d.text((x,173),label,fill=mint if j==phase else '#b9cede',font=font(16,'Bold'),anchor='mt')
    if phase<3:
      x=cx[phase]+(cx[phase+1]-cx[phase])*(local/(T*FPS))
      d.ellipse((x-4,142,x+4,150),fill='#ffc97c')
    title,cap=m['captions'][phase]
    d.rounded_rectangle((45,214,595,310),radius=9,fill='#192e40')
    d.text((59,221),title,fill=mint,font=font(20,'Bold'))
    for j,line in enumerate(textwrap.wrap(cap,width=55)):
      d.text((59,249+j*20),line,fill='#eff5ff',font=font(17))
    d.rectangle((47,319,593,324),fill='#294258')
    d.rectangle((47,319,47+int(546*(frame+1)/(4*T*FPS)),324),fill=mint)
    if frame==0:img.save(MEDIA/f'm{ix}.jpg',quality=82,optimize=True)
    p.stdin.write(img.tobytes())
  p.stdin.close()
  assert p.wait()==0
