"""슈린츠's coat, redone on the finished syu.bin (the base models are not needed).
One red instead of two, indigo where it was a bright blue, dark leather where it was brown; the coat is let down to the shin and, with 'b', a short cape hangs from the left shoulder.
usage: python3 char/coat.py OUT a|b   (a: colours only)"""
import os,sys,struct,json,gzip,io;HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,HERE)
import numpy as np
from PIL import Image
ar=sys.argv;sys.argv=ar[:1];import pack;sys.argv=ar;OUT,V=ar[1],ar[2]
src=open(HERE+'scholar.py',encoding='utf8').read();exec(src[src.index('A=HERE+'):src.index("js,B,F,mo,bi,fi=rd('father')")])
js,B,F,mo,bi,fi=rd('syu');S=js['tw'];a=np.asarray(bi).astype(float)/255.;P,N,T,J,W,X,I=(B[q].copy() for q in'PNTJWXI')
lum=lambda c:c[...,:3]@[.3,.59,.11];part=lambda r:(slice(r[1],r[3]),slice(r[0],r[2]))
def dye(r,c,sel=None,ref=None,lo=.35,hi=1.35):
    """give what is selected in a part the colour c, and keep its light and shade"""
    q=a[part(r)][...,:3];m=np.ones(q.shape[:2],bool) if sel is None else sel(q);l=lum(q)
    if m.any():k=np.clip(l/(ref or np.median(l[m])),lo,hi)[...,None];q[m]=np.clip(k*hx(c),0,1)[m]
blue=lambda q:(q[...,2]>q[...,0]+.20);red=lambda q:(q[...,0]>q[...,1]*1.9);brown=lambda q:(q[...,0]>q[...,2]*1.25)&(lum(q)<.55);pale=lambda q:(q[...,2]>q[...,0]+.07)
TOP,COAT,PANTS,BOOTS=(0,0,1003,1003),(0,1003,1002,1505),(1003,1003,1506,1506),(0,1762,768,2030)
IND,CRIM,DARK,GOLD='#2a3568','#a51f35','#23253a','#cfae6a'
dye(TOP,IND,blue);dye(TOP,DARK,brown);dye(COAT,IND,blue);dye(COAT,'#8f98c4',lambda q:pale(q)&~blue(q)&(lum(q)>.45)&(lum(q)<.80))
for r in((1003,0,1394,754),(0,1505,2010,1766)):dye(r,CRIM,red)
# the sash is the colour of the trimmings now: the scarf is the only red he wears
for r in((1892,0,2002,384),(1762,1003,1864,1386),(768,1760,1522,1866),(1650,1760,1722,1834)):dye(r,IND,red)
dye(PANTS,'#2b3152');dye(BOOTS,DARK,None,.24)
for r in((1864,1003,1994,1074),(1522,1760,1650,1834)):dye(r,DARK,None,.28)
ct=(T*S)[I].mean(1);inr=lambda p,r:(p[:,0]>=r[0])&(p[:,0]<r[2])&(p[:,1]>=r[1])&(p[:,1]<r[3]);moved=np.zeros(len(P),bool)
if V=='b':
    y0,k=1.085,1.40
    def drop(p):d=np.maximum(0,y0-p[:,1]);q=p.copy();q[:,1]=y0-d*k;g=1+.05*np.clip(d/.47,0,1);q[:,0]*=g;q[:,2]*=g;return q
    cv=np.unique(I[inr(ct,COAT)]);P[cv]=drop(P[cv]);moved[cv]=1
    for b in js['bones']:
        if b[0].startswith('ct'):b[2:]=np.round(drop(np.array([b[2:]]))[0],4).tolist()
    for c in js['ch']:
        if c['b'][0].startswith('ct'):c['e']=np.round(drop(np.array([c['e']]))[0],4).tolist();c.update(s=.38,g=.30,d=.40)
    # the cape off his father's shoulders, cut in half: it was a knight's, and it is the left half that was mended
    j2,B2,_,_,b2,_=rd('father');S2=j2['tw'];M=(0,1214,808,1421);c2=(B2['T']*S2)[B2['I']].mean(1);I2=B2['I'][inr(c2,M)];cx=B2['P'][I2].mean(1)
    I2=I2[cx[:,0]>.012] if 1 else I2;u=np.unique(I2);mp=np.full(len(B2['P']),-1);mp[u]=np.arange(len(u));p=B2['P'][u].copy();bn={b[0]:i for i,b in enumerate(js['bones'])};n2=[b[0] for b in j2['bones']]
    yn=[b for b in js['bones'] if b[0]=='neck'][0][3];yo=[b for b in j2['bones'] if b[0]=='neck'][0][3];p[:,1]+=yn-yo
    d=np.clip((yn-.02-p[:,1])/.16,0,1);p[:,1]-=.115*d**1.3;p[:,0]*=1+.03*d;p[:,0]+=.014*d;p[:,2]*=1+.05*d
    X0,Y0,X1,Y1=800,1872,2000,2040;t=(B2['T'][u]*S2-[M[0],M[1]])/[M[2]-M[0],M[3]-M[1]];im=b2.crop(M).resize((X1-X0,Y1-Y0),Image.LANCZOS);a[Y0:Y1,X0:X1]=np.asarray(im).astype(float)/255.
    dye((X0,Y0,X1,Y1),IND,red);e=(t[:,0].min(),t[:,0].max());print('cape u',e,len(u))
    JJ=np.array([[bn.get(n2[v],bn['uchest']) for v in r] for r in B2['J'][u]]);o=len(P)
    P=np.concatenate([P,p]);N=np.concatenate([N,B2['N'][u]]);T=np.concatenate([T,(t*[X1-X0,Y1-Y0]+[X0,Y0])/S]);J=np.concatenate([J,JJ]);W=np.concatenate([W,B2['W'][u]]);X=np.concatenate([X,B2['X'][u]]);I=np.concatenate([I,mp[I2]+o]);moved=np.concatenate([moved,np.ones(len(u),bool)])
fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);n=np.zeros_like(P)
for q in range(3):np.add.at(n,I[:,q],fn)
n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
if moved.any():
    s=np.sign((n[moved]*N[moved]).sum(1,keepdims=True));N[moved]=n[moved]*np.where(s==0,1,s)
g=dict(P=P,N=N,T=T,J=J,W=W,X=X,I=I);bm,ba=pack.geom(g,0,.42);fm,fa=pack.geom(F,0);js['b']=bm;js['f']=fm;raw=b''.join(ba);raw+=b'\0'*(len(raw)%2);js['fo']=len(raw);raw+=b''.join(fa);raw+=b'\0'*(len(raw)%2);js['mo']=len(raw);raw+=mo;z=gzip.compress(raw,9,mtime=0)
def wp(v,q):b=io.BytesIO();Image.fromarray((np.clip(v,0,1)*255+.5).astype('u1')).save(b,'WEBP',quality=q,method=6);return b.getvalue()
Bt,Ft=wp(a,84),wp(np.asarray(fi).astype(float)/255.,90);js['s']=[len(z),len(Bt),len(Ft)];j=json.dumps(js,separators=(',',':')).encode();open(OUT,'wb').write(struct.pack('<I',len(j))+j+z+Bt+Ft)
print('syu',V,bm['n'],bm['i']//3,bm['i2']//3,len(Bt)//1024,'KB')
