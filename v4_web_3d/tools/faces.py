import sys,io,base64,json,numpy as np
from PIL import Image
o={}
for k in sys.argv[1:]:
    a,b=(np.asarray(Image.open(f'shots/face_{k}_{c}.png').convert('RGB'),float)/255 for c in('000000','ffffff'))
    bg=(b[4,4]-a[4,4]).mean();al=np.clip(1-(b-a).mean(-1)/bg,0,1);al=np.clip((al-.06)/.88,0,1);rgb=np.where(al[...,None]>.02,np.clip((a-a[4,4]*(1-al[...,None]))/np.maximum(al[...,None],.02),0,1),0)
    im=Image.fromarray((np.dstack([rgb,al])*255).round().astype('u1'),'RGBA').crop((90,60,810,900)).resize((320,374),Image.LANCZOS);im.save(f'shots/face_{k}.png');t=io.BytesIO();im.save(t,'WEBP',quality=88,method=6);o[k]='data:image/webp;base64,'+base64.b64encode(t.getvalue()).decode()
old=json.loads(open('src/faces.js').read().split('export const FACE=',1)[1].rstrip().rstrip(';'));old.update(o);open('src/faces.js','w').write('// battle portraits, rendered from the 3D models by tools/faces.mjs\nexport const FACE='+json.dumps(old)+';\n');print(sum(map(len,o.values()))//1024,'KB')
s=Image.new('RGB',(320*5,1122),(40,80,170))
for i,k in enumerate(sys.argv[1:]):f=Image.open(f'shots/face_{k}.png');s.paste(f,(i%5*320,i//5*374),f)
s.save('shots/faces.png')
