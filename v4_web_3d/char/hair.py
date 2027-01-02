"""Other hair on a finished model: only the hair (and the brows drawn on the face) changes, every strand keeps its light and shade.
usage: python3 char/hair.py KEY R G B   the colour of the hair where the light falls on it"""
import sys,os,json,struct,gzip,io,numpy as np
from PIL import Image,ImageDraw,ImageFilter
k=sys.argv[1];C=np.array([int(v) for v in sys.argv[2:5]],float)/255;P=os.path.dirname(os.path.abspath(__file__))+'/../assets/'+k+'.bin'
u=open(P,'rb').read();n=struct.unpack('<I',u[:4])[0];js=json.loads(u[4:4+n]);o=4+n;z,b,f=(u[o+sum(js['s'][:i]):o+sum(js['s'][:i+1])] for i in range(3));raw=gzip.decompress(z)
def part(o,m):
    N=m['n'];o+=N*6+N*4;uv=np.frombuffer(raw,'<u2',N*2,o).reshape(N,2)/65535;o+=N*4+N*8;x=np.frombuffer(raw,'u1',N*2,o).reshape(N,2)[:,0];o+=N*2;return uv,x,np.frombuffer(raw,'<u2',m['i'],o).reshape(-1,3)
def mask(im,o,m,keep):
    uv,x,I=part(o,m);w,h=im.size;M=Image.new('L',im.size);d=ImageDraw.Draw(M)
    for t in I:
        if keep(x[t]):d.polygon([(uv[i,0]*w,uv[i,1]*h) for i in t],fill=255)
    return M
def dye(a,M,gain=1.):
    l=(a[...,:3]*[.3,.59,.11]).sum(-1);hi=np.percentile(l[M>.5],97);t=np.clip(l/hi,0,1.25)[...,None];c=C*(.20+.80*t**1.35)*gain;c=c+np.clip(t-.86,0,1)*np.array([.30,.33,.40]) # the highlight is a little cooler than the hair
    a=a.copy();a[...,:3]=a[...,:3]*(1-M[...,None])+np.clip(c,0,1)*M[...,None];return a
B=Image.open(io.BytesIO(b)).convert('RGBA');F=Image.open(io.BytesIO(f)).convert('RGBA')
M=np.asarray(mask(B,0,js['b'],lambda x:(x==2).all()).filter(ImageFilter.MaxFilter(5)),float)/255;A=dye(np.asarray(B,float)/255,M)
if '-v' in sys.argv:print(M.mean(),js['b'].keys());B.convert('RGB').save('/tmp/hb0.png');F.convert('RGB').save('/tmp/hf0.png')
# brows: a strip of their own at the foot of the face picture, in the colour of the old hair
a=np.asarray(F,float)/255;h=a.shape[0];q=a[int(h*.9):];q=q.copy();m=q[...,2]>q[...,0]+.05;q[m,:3]=C*.42;a=a.copy();a[int(h*.9):]=q
im=lambda a:Image.fromarray((np.clip(a,0,1)*255).round().astype('u1'),'RGBA')
def wp(i,q):t=io.BytesIO();i.save(t,'WEBP',quality=q,method=6);return t.getvalue()
im(A).convert('RGB').save('/tmp/hb1.png')
if '-v' in sys.argv:sys.exit()
bt=wp(im(A),84);f=wp(im(a),88);js['s'][1:]=[len(bt),len(f)];j=json.dumps(js,separators=(',',':')).encode();open(P,'wb').write(struct.pack('<I',len(j))+j+z+bt+f)
