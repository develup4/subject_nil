"""The father as he was at the laboratory, made from the finished father.bin (the base models are not needed): the same hair, eyes and build, but
shaven and in spectacles, in a long white coat over a dark waistcoat, with no cape, no shoulder mantle, no gloves and no sword on his back.
usage: python3 char/scholar.py"""
import os,sys,struct,json,gzip,io;HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,HERE)
import numpy as np
from PIL import Image,ImageFilter
ar=sys.argv;sys.argv=ar[:1];import pack;sys.argv=ar
A=HERE+'../assets/';hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
def rd(k):
    u=open(A+k+'.bin','rb').read();jl=struct.unpack('<I',u[:4])[0];js=json.loads(u[4:4+jl]);o=4+jl;s=js['s'];raw=gzip.decompress(u[o:o+s[0]]);b=u[o+s[0]:o+s[0]+s[1]];f=u[o+s[0]+s[1]:]
    def geom(o,m):
        n=m['n'];g={}
        def at(t,c):
            nonlocal o
            a=np.frombuffer(raw,t,n*c,o).reshape(n,c);o+=a.nbytes;return a
        lo,hi=np.array(m['lo']),np.array(m['hi']);g['P']=lo+at('<u2',3)/65535*(hi-lo);x,y=(at('<i2',2)/32767).T;z=1-abs(x)-abs(y);t=np.maximum(-z,0);N=np.stack([x+np.where(x>=0,-t,t),y+np.where(y>=0,-t,t),z],1);g['N']=N/np.linalg.norm(N,axis=1,keepdims=True)
        g['T']=at('<u2',2)/65535;g['J']=at('u1',4).copy();g['W']=at('u1',4)/255.;g['X']=at('u1',2)/np.array([1,100.]);g['I']=np.frombuffer(raw,'<u2',m['i'],o).reshape(-1,3).astype(int);return g
    return js,geom(0,js['b']),geom(js['fo'],js['f']),raw[js['mo']:js['mo']+js['f']['n']*6*js['mn']],Image.open(io.BytesIO(b)).convert('RGBA'),Image.open(io.BytesIO(f)).convert('RGBA')
js,B,F,mo,bi,fi=rd('father');S=js['tw'];a=np.asarray(bi).astype(float)/255.;T=B['T']*S;I=B['I'];ct=T[I].mean(1)
inr=lambda p,r:(p[:,0]>=r[0])&(p[:,0]<r[2])&(p[:,1]>=r[1])&(p[:,1]<r[3])
CAPE,TOP,MANT,BELT,BUCK,COAT,BODY=(0,0,607,808),(607,0,1216,608),(0,1214,808,1421),(0,1421,612,1477),(612,1421,676,1477),(814,808,1424,1114),(0,808,407,1214)
vin=lambda r:np.unique(I[inr(ct,r)])
P,N=B['P'],B['N'];bone={b[0]:i for i,b in enumerate(js['bones'])};by=js['bones'];ny=by[bone['neck']][3]
lum=lambda c:c[...,:3]@[.3,.59,.11]
WH,SH,NV,GD=hx('#f4f1ea'),hx('#9aa3bd'),hx('#3a4a78'),hx('#d9b45a')
def cloth(l,lo=.62,hi=1.0):t=np.clip((l-l.min())/(np.ptp(l)+1e-6),0,1)[...,None];return SH*(1-t)*.9+WH*t if 0 else (SH*.55+WH*.45)*(1-t)+WH*t
def part(r):x0,y0,x1,y1=r;return slice(y0,y1),slice(x0,x1)
# where each texel of a part sits on the body
def where(r):
    s=part(r);h,w=r[3]-r[1],r[2]-r[0];Q=np.zeros((h,w,6));M=np.zeros((h,w),bool)
    for t in I[inr(ct,r)]:
        q=T[t]-[r[0],r[1]];lo=np.maximum(np.floor(q.min(0)).astype(int)-1,0);hi=np.minimum(np.ceil(q.max(0)).astype(int)+2,[w,h])
        if (hi<=lo).any():continue
        X,Y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5);d=(q[1,1]-q[2,1])*(q[0,0]-q[2,0])+(q[2,0]-q[1,0])*(q[0,1]-q[2,1])
        if abs(d)<1e-9:continue
        u=((q[1,1]-q[2,1])*(X-q[2,0])+(q[2,0]-q[1,0])*(Y-q[2,1]))/d;v=((q[2,1]-q[0,1])*(X-q[2,0])+(q[0,0]-q[2,0])*(Y-q[2,1]))/d;e=1-u-v;k=(u>-.06)&(v>-.06)&(e>-.06)
        for n in range(3):Q[lo[1]:hi[1],lo[0]:hi[0],n][k]=(u*P[t[0],n]+v*P[t[1],n]+e*P[t[2],n])[k];Q[lo[1]:hi[1],lo[0]:hi[0],3+n][k]=(u*N[t[0],n]+v*N[t[1],n]+e*N[t[2],n])[k]
        M[lo[1]:hi[1],lo[0]:hi[0]]|=k
    return Q,M
mix=lambda c,d,m:np.where(np.asarray(m)[...,None],d,c)
# the coat above the belt: white, open over a waistcoat, turned-back lapels, a pocket with a pen, white cuffs
s=part(TOP);Q,M=where(TOP);o=a[s][...,:3];l=lum(o);base=l/np.array(Image.fromarray((np.where(M,l,.33)*255).astype('u1')).filter(ImageFilter.GaussianBlur(26)),float)*255*1.0
t=np.clip((base-.72)/.45,0,1)[...,None];r=(SH*.62+WH*.38)*(1-t)+WH*t;x,y,z=Q[...,0],Q[...,1],Q[...,2];ax=abs(x);front=Q[...,5]>.1
open_=.012+.052*np.clip((y-1.085)/.30,0,1);vest=front&(ax<open_)&(y>1.05)&(y<1.47);shirt=vest&(y>1.335)&(ax<(y-1.335)*.62);f=np.clip(.72+.5*(base-.9),.5,1.1)[...,None]
r=mix(r,NV*f,vest);r=mix(r,hx('#efe9dc')*np.clip(f+.15,.7,1),shirt);r=mix(r,GD,vest&~shirt&(ax<.0035)&(abs((y-1.10)%.036-.018)<.0042))
r=mix(r,hx('#6a2432')*f,vest&(y>1.30)&(ax<.010+.014*np.clip((1.415-y)/.11,0,1))&(y<1.425))
lap=front&(ax>=open_)&(ax<open_+.030*np.clip((y-1.14)/.14,0,1))&(y<1.44)&(y>1.14);r=mix(r,r*.955+.03,lap);r=mix(r,SH*.72,front&(y>1.09)&(y<1.44)&(abs(ax-open_)<.0016));r=mix(r,SH*.80,front&(y>1.15)&(y<1.43)&(abs(ax-open_-.030*np.clip((y-1.14)/.14,0,1))<.0015))
pk=front&(x>.075)&(x<.125)&(y>1.205)&(y<1.262);edge=pk&((x<.0775)|(x>.1225)|(y<1.2075)|(y>1.254));r=mix(r,SH*.78,edge);r=mix(r,NV,front&(abs(x-.112)<.0028)&(y>1.245)&(y<1.285));r=mix(r,GD,front&(abs(x-.112)<.0028)&(y>1.277)&(y<1.285))
r=mix(r,SH*.72,(abs(ax-.556)<.0022));r=mix(r,NV,(abs(ax-.568)<.0035));r=np.where(M[...,None],r,WH);a[s][...,:3]=np.clip(r,0,1);a[s][...,3]=1
# the skirts: longer, white, a thin blue line above the hem
s=part(COAT);h,w=a[s].shape[:2];l=lum(a[s]);yy,xx=np.mgrid[0:h,0:w]/np.array([h,w]).reshape(2,1,1);bl=np.array(Image.fromarray((l*255).astype('u1')).filter(ImageFilter.GaussianBlur(7)),float)/255;inn=(xx>.05)&(xx<.95)&(yy<.90)
lo,hi=np.percentile(bl[inn],[3,97]);t=np.clip((bl-lo)/(hi-lo),0,1);t=np.where(inn,t,.75)[...,None];r=(SH*.62+WH*.38)*(1-t)+WH*t;r=r*(1-.10*yy[...,None]**2)
r=mix(r,NV,(abs(yy-.935)<.008)&(xx>.03)&(xx<.97));r=mix(r,SH*.75,(yy>.988)|(xx<.012)|(xx>.988));a[s][...,:3]=np.clip(r,0,1)
s=part(BELT);l=lum(a[s])[...,None];a[s][...,:3]=np.clip((SH*.55+WH*.45)*np.clip(.55+1.3*l,.7,1.08),0,1)
# bare hands: the leather of the gloves becomes skin
s=part(BODY);q=a[s][...,:3];l=lum(q);Q,M=where(BODY);hand=abs(Q[...,0])>.5;sk=hx('#edcdb4')/np.array([.975,.885,.8])*.97
g=np.clip(l/max(1e-3,np.percentile(l[hand&M],85)),0,1)[...,None];c=sk*(.74+.26*g)*np.array([1,.96+.04,1]);gr=np.array(Image.fromarray((hand*255).astype('u1')).filter(ImageFilter.MaxFilter(9)))>0
a[s][...,:3]=np.where((gr&(l<.62))[...,None],np.clip(c,0,1),q)
# a folded collar out of the mantle
mv=vin(MANT);q=P[mv];rr=np.hypot(q[:,0],(q[:,2]+.004));yv=q[:,1]-ny;ang=np.arctan2(q[:,0],q[:,2]+.004);ad=abs(np.degrees(ang))
# (the neck opening of the coat by angle: the fold has to lie over its edge, or the shoulders show a gap)
ea,er,ey=np.array([[0,.085,1.424],[20,.094,1.430],[42,.098,1.436],[61,.108,1.440],[77,.112,1.449],[91,.112,1.455],[108,.106,1.453],[122,.102,1.452],[137,.095,1.454],[158,.084,1.452],[180,.080,1.450]]).T
eR,eY=np.interp(ad,ea,er),np.interp(ad,ea,ey)-ny;yr=[-.155,-.10,-.04,0,.03,.055];rx,ry=np.zeros(len(q)),np.zeros(len(q))
R=[eR+.029,eR+.016,eR*.35+.061,.50*.078+eR*.45,eR*0+.076,eR*0+.073];Y=[eY-.012,eY+.007,eY*.3+.016,eY*0+.026,eY*0+.034,eY*0+.037]
for c in range(5):
    k=np.clip((yv-yr[c])/(yr[c+1]-yr[c]),0,1);on=(yv>=yr[c])|(c==0);rx=np.where(on,R[c]*(1-k)+R[c+1]*k,rx);ry=np.where(on,Y[c]*(1-k)+Y[c+1]*k,ry)
notch=np.clip(1-abs(ang)/.34,0,1);P[mv]=np.stack([np.sin(ang)*rx,ny+ry-(.030*np.clip((yv+.04)/.09,0,1)+.004)*notch,np.cos(ang)*rx-.004],1)
J,W=B['J'],B['W'];J[mv]=0;W[mv]=0;J[mv,0]=bone['neck'];nw=.6*np.clip((yv+.11)/.13,0,1);W[mv,0]=nw;J[mv,1]=bone['uchest'];W[mv,1]=1-nw
s=part(MANT);l=lum(a[s]);hh=a[s].shape[0];yy=np.mgrid[0:hh,0:a[s].shape[1]][0]/hh;a[s][...,:3]=np.where((yy>.90)[...,None],SH*.80,WH*(.97-.06*yy[...,None]))
# the skirts let down to the shin, with their bones
y0,k=1.085,1.92
def drop(p):
    d=np.maximum(0,y0-p[:,1]);q=p.copy();q[:,1]=y0-d*k;g=1+.10*np.clip(d/.36,0,1);q[:,0]*=g;q[:,2]*=g;return q
cv=vin(COAT);P[cv]=drop(P[cv])
for b in by:
    if b[0].startswith('ct'):b[2:]=np.round(drop(np.array([b[2:]]))[0],4).tolist()
js['ch']=[c for c in js['ch'] if not c['b'][0].startswith('cp')]
for c in js['ch']:
    if c['b'][0].startswith('ct'):c['e']=np.round(drop(np.array([c['e']]))[0],4).tolist();c.update(s=.38,g=.30,d=.40)
# spectacles: two thin rims, a bridge and the temples back to the ears. Their colour sits in an empty corner of the sheet
iu=(F['T']*1024);ir=lambda x0,x1:F['P'][inr(iu,(x0,490,x1,620))];PX=(1420,1420);a[PX[1]:PX[1]+40,PX[0]:PX[0]+40]=[*hx('#2c2630'),1];uv=(np.array(PX)+20)/S
V=[];NN=[];TT=[]
def tube(pts,r,closed=False,seg=6):
    n=len(pts);o=len(V)
    for i,p in enumerate(pts):
        q=pts[(i+1)%n] if closed or i<n-1 else pts[i];m=pts[i-1] if closed or i else pts[i];d=np.array(q)-m;d/=np.linalg.norm(d);u=np.cross(d,[0,1,0] if abs(d[1])<.9 else [0,0,1]);u/=np.linalg.norm(u);v=np.cross(d,u)
        for j in range(seg):e=j/seg*2*np.pi;nn=u*np.cos(e)+v*np.sin(e);V.append(np.array(p)+nn*r);NN.append(nn)
    for i in range(n if closed else n-1):
        for j in range(seg):p0,p1=o+i*seg+j,o+i*seg+(j+1)%seg;q0,q1=o+(i+1)%n*seg+j,o+(i+1)%n*seg+(j+1)%seg;TT.extend([[p0,q0,p1],[p1,q0,q1]])
fp=F['P'];C=[]
for sg in(-1,1):
    e=ir(0,1024);e=e[e[:,0]*sg>0];c=(e.min(0)+e.max(0))/2;C.append(c);rw,rh=.0285,.0225;zf=c[2]+.018
    ring=[[c[0]+np.cos(t)*rw,c[1]-.002+np.sin(t)*rh,zf-.30*abs(c[0]+np.cos(t)*rw-0)**1.0*max(0,abs(c[0]+np.cos(t)*rw)-.045)*6] for t in np.linspace(0,2*np.pi,25)[:-1]];tube(ring,.0021,True)
    ox=c[0]+sg*rw;tube([[ox,c[1]+.003,ring[0 if sg>0 else 12][2]],[sg*.082,c[1]+.005,zf-.030],[sg*.098,c[1]+.006,.035],[sg*.101,c[1]+.002,.0]],.0020)
zf=max(C[0][2],C[1][2])+.022;ix=abs(C[1][0])-.0285;tube([[-ix,C[0][1]+.002,zf],[0,C[0][1]+.006,zf+.005],[ix,C[1][1]+.002,zf]],.0020)
V,NN,TT=np.array(V),np.array(NN),np.array(TT);fc=np.cross(V[TT[:,1]]-V[TT[:,0]],V[TT[:,2]]-V[TT[:,0]]);bad=(fc*NN[TT[:,0]]).sum(1)<0;TT[bad]=TT[bad][:,[0,2,1]]
# the boot tops share the belt's strip: they keep their leather. The strap for the sword goes
bv=vin(BELT);low=bv[P[bv][:,1]<.7];a[PX[1]:PX[1]+40,PX[0]+44:PX[0]+84]=[*hx('#5f4230'),1];B['T'][low]=(np.array(PX)+[64,20])/S
# put together without the cape and the buckles
keep=~(inr(ct,CAPE)|inr(ct,BUCK)|(inr(ct,BELT)&(P[I].mean(1)[:,1]>1.2)));I=I[keep];I=np.concatenate([I,TT+len(P)]);m=len(V)
g=dict(P=np.concatenate([P,V]),N=np.concatenate([N,NN]),T=np.concatenate([B['T'],np.tile(uv,(m,1))]),J=np.concatenate([J,np.tile([bone['head'],0,0,0],(m,1))]),W=np.concatenate([W,np.tile([1.,0,0,0],(m,1))]),X=np.concatenate([B['X'],np.tile([1.,0.],(m,1))]),I=I)
us=np.unique(g['I']);mp=np.full(len(g['P']),-1);mp[us]=np.arange(len(us))
for q in'PNTJWX':g[q]=g[q][us]
g['I']=mp[g['I']];n=np.zeros_like(g['P']);p=g['P'];fn=np.cross(p[g['I'][:,1]]-p[g['I'][:,0]],p[g['I'][:,2]]-p[g['I'][:,0]])
for j in range(3):np.add.at(n,g['I'][:,j],fn)
moved=np.isin(us,np.concatenate([mv,cv]));n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;g['N'][moved]=n[moved]
# the face without the stubble: the same skin as on a face painted on the same sheet, brought to his own tone
sj,_,_,_,_,sf=rd('syu');f0=np.asarray(fi).astype(float)/255.;f1=np.asarray(sf).astype(float)/255.;rg=(slice(0,453),slice(0,453));up=(slice(60,215),slice(120,330));tone=np.median(f0[up][...,:3].reshape(-1,3),0)/np.median(f1[up][...,:3].reshape(-1,3),0)
k=np.clip((np.mgrid[0:453,0:453][0]-215)/40,0,1)[...,None];k=np.maximum(k,np.clip((60-np.mgrid[0:453,0:453][0])/20,0,1)[...,None]*0+((np.mgrid[0:453,0:453][0]<70)&((np.mgrid[0:453,0:453][1]<110)|(np.mgrid[0:453,0:453][1]> 343)))[...,None]);f0[rg][...,:3]=f0[rg][...,:3]*(1-k)+np.clip(f1[rg][...,:3]*tone,0,1)*k
# write
js['k']='scholar';bm,ba=pack.geom(g,0,.42);fm,fa=pack.geom(F,0);js['b']=bm;js['f']=fm;raw=b''.join(ba);raw+=b'\0'*(len(raw)%2);js['fo']=len(raw);raw+=b''.join(fa);raw+=b'\0'*(len(raw)%2);js['mo']=len(raw);raw+=mo;z=gzip.compress(raw,9,mtime=0)
def wp(v,q):b=io.BytesIO();Image.fromarray((np.clip(v,0,1)*255+.5).astype('u1')).save(b,'WEBP',quality=q,method=6);return b.getvalue()
Bt,Ft=wp(a,84),wp(f0,88);js['s']=[len(z),len(Bt),len(Ft)];j=json.dumps(js,separators=(',',':')).encode();open(A+'scholar.bin','wb').write(struct.pack('<I',len(j))+j+z+Bt+Ft)
if len(ar)>1:Image.fromarray((np.clip(a,0,1)*255).astype('u1')).save(ar[1]+'_b.png');Image.fromarray((np.clip(f0,0,1)*255).astype('u1')).save(ar[1]+'_f.png')
print('scholar',bm['n'],bm['i']//3,bm['i2']//3,len(Bt)//1024,len(Ft)//1024,'eyes',np.round(C,4).tolist())
