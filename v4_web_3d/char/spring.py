"""What 슈린츠 wears in the epilogue of the first ending, redone on the finished syu2.bin: a plain cream jersey, navy trousers, dark boots and a belt
without its big buckle, in place of the waistcoat with gold buttons and the brown leather, which made a cowboy of him. Run once on the model that
cast.py makes.
usage: python3 char/spring.py"""
import os,sys,struct,json,gzip,io;HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,HERE)
import numpy as np
from PIL import Image
ar=sys.argv;sys.argv=ar[:1];import pack;sys.argv=ar
src=open(HERE+'scholar.py',encoding='utf8').read();exec(src[src.index('A=HERE+'):src.index("js,B,F,mo,bi,fi=rd('father')")])
js,B,F,mo,bi,fi=rd('syu2');S=2048;a=np.asarray(bi).astype(float)/255.;I=B['I'].copy()
lum=lambda c:c[...,:3]@[.3,.59,.11];part=lambda r:(slice(r[1],r[3]),slice(r[0],r[2]))
def dye(r,c,sel=None,ref=None,lo=.4,hi=1.35):
    q=a[part(r)][...,:3];m=np.ones(q.shape[:2],bool) if sel is None else sel(q);l=lum(q)
    if m.any():k=np.clip(l/(ref or np.median(l[m])),lo,hi)[...,None];q[m]=np.clip(k*hx(c),0,1)[m]
blue=lambda q:(q[...,2]>q[...,0]+.10)&(lum(q)<.52);gold=lambda q:(q[...,0]>q[...,2]*1.25)&(q[...,0]>.5)
TOP,PANTS,BOOTS,BUCK=(0,0,1032,1032),(0,1032,520,1552),(1032,1552,1824,1818),(1950,1032,2026,1106);BELT=[(1816,1032,1950,1106),(0,1816,522,1890),(1822,1552,1962,1626)]
ct=(B['T']*S)[I].mean(1);inr=lambda p,r:(p[:,0]>=r[0])&(p[:,0]<r[2])&(p[:,1]>=r[1])&(p[:,1]<r[3])
C=dict(top='#d9d3c6',gold='#c4bcab',pants='#2f3650',boots='#2b2a33',belt='#2b2a33')
from PIL import ImageFilter
q0=a[part(TOP)][...,:3].copy();seam=blue(q0)|gold(q0) # where the waistcoat was: its edge, its lacing and its buttons have to go altogether
dye(TOP,C['gold'],gold);dye(TOP,C['top'],blue,None,.72);dye(PANTS,C['pants']);dye(BOOTS,C['boots'],None,.27)
for r in BELT:dye(r,C['belt'],None,.30)
# a plain jersey: no lacing down the front, and the whole of it one colour
q=a[part(TOP)][...,:3];l=lum(q);m=l>.6;q[m]=np.clip((l/np.median(l[m]))[...,None]*hx('#ddd7ca'),0,1)[m]
grow=lambda m,n:np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.MaxFilter(n)))>127
S0=seam.copy();S0[:470]=False;edge=grow(S0,13)&grow(~S0,13);q=a[part(TOP)][...,:3];y,x=np.mgrid[0:1032,0:1032];edge|=(abs(x-516)<26)&(y>480)
from scipy import ndimage as nd
w=(~edge).astype(float);sm=np.stack([nd.gaussian_filter(q[...,c]*w,14)/(nd.gaussian_filter(w,14)+1e-4) for c in range(3)],-1);k=nd.gaussian_filter(edge.astype(float),2.5)[...,None];q[:]=q*(1-k)+sm*k
I=I[~inr(ct,BUCK)];g=dict(B,I=I);bm,ba=pack.geom(g,0,.42);fm,fa=pack.geom(F,0);js['b']=bm;js['f']=fm;raw=b''.join(ba);raw+=b'\0'*(len(raw)%2);js['fo']=len(raw);raw+=b''.join(fa);raw+=b'\0'*(len(raw)%2);js['mo']=len(raw);raw+=mo;z=gzip.compress(raw,9,mtime=0)
def wp(v,q):b=io.BytesIO();Image.fromarray((np.clip(v,0,1)*255+.5).astype('u1')).save(b,'WEBP',quality=q,method=6);return b.getvalue()
Bt,Ft=wp(a,84),wp(np.asarray(fi).astype(float)/255.,90);js['s']=[len(z),len(Bt),len(Ft)];j=json.dumps(js,separators=(',',':')).encode();open(A+'syu2.bin','wb').write(struct.pack('<I',len(j))+j+z+Bt+Ft);print('syu2',bm['n'])
