"""The father as he was at the laboratory, made from the finished father.bin (the base models are not needed): the same hair, eyes and build, but
shaven, in small brass spectacles, and dressed as Ben's pupil at the craft: a long dark robe with Ben's gold lozenges on the collar, the sleeves rolled
to the elbow, a stained leather apron, and flasks and a pouch of herbs at the belt. No cape, no gloves and no sword on his back.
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
# the robe: the cut and the folds stay, the blue becomes the dark plum of Ben's house. The sleeves end at the elbow, rolled, and the arms are bare
ROBE,ROBE2,SKIN=hx('#14111f'),hx('#393249'),hx('#eac6a8')
def dye(r,blue):
    s=part(r);q=a[s][...,:3];l=lum(q);lo,hi=np.percentile(l[blue],[2,98]);t=np.clip((l-lo)/(hi-lo),0,1.15)[...,None];q[blue]=(ROBE*(1-t)+ROBE2*t)[blue];a[s][...,3]=1
isblue=lambda q:(q[...,2]>q[...,0]*1.06)
s=part(TOP);Q,M=where(TOP);x,y,z=Q[...,0],Q[...,1],Q[...,2];ax=abs(x);dye(TOP,isblue(a[s]));q=a[s][...,:3]
arm=M&(ax>.395);br=(q[...,0]>q[...,2]*1.25)&(lum(q)<.5);n=Q[...,3:];sh=np.clip(.90+.10*n[...,1]-.05*np.cos((ax-.40)/.22*np.pi),.72,1)[...,None];q[:]=mix(q,np.clip(SKIN*sh,0,1),(np.array(Image.fromarray((arm*255).astype('u1')).filter(ImageFilter.MaxFilter(5)))>0)|br)
gold=lambda s:(a[s][...,0]>.5)&(a[s][...,0]>a[s][...,2]*1.25)&(a[s][...,1]>a[s][...,2]*1.1)
g_=gold(part(COAT));dye(COAT,isblue(a[part(COAT)]));a[part(COAT)][g_,:3]*=[.80,.74,.66]
s=part(MANT);q=a[s][...,:3];l=lum(q);rd_=(q[...,0]>q[...,1]*1.9);q[rd_]=(np.clip(l/np.median(l[rd_]),.6,1.4)[...,None]*hx('#4a2f78'))[rd_]
# bare hands: the leather of the gloves becomes skin
s=part(BODY);q=a[s][...,:3];l=lum(q);Q,M=where(BODY);hand=abs(Q[...,0])>.5;g=np.clip(l/max(1e-3,np.percentile(l[hand&M],85)),0,1)[...,None];c=SKIN*(.74+.26*g);gr=True
a[s][...,:3]=np.where((gr&(l<.62))[...,None],np.clip(c,0,1),q)
J,W,Xa=B['J'],B['W'],B['X']
tv=vin(TOP);q=P[tv];ax=abs(q[:,0]);f=tv[ax>.40];q=P[f];ax=abs(q[:,0]);k=np.clip((ax-.40)/.22,0,1);c=np.stack([q[:,0]*0+1.390+.0035*k,.004+.022*k],1);d=q[:,1:]-c;d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9
rr=np.interp(ax,[.40,.45,.52,.60,.64],[.041,.043,.037,.029,.024]);P[f,1:]=c+d*np.stack([rr*.94,rr*1.05],1);Xa[f]=[1.,.6];bare=f
# a collar out of the mantle, with Ben's lozenges along its edge
mv=vin(MANT);q=P[mv];rr=np.hypot(q[:,0],(q[:,2]+.004));yv=q[:,1]-ny;ang=np.arctan2(q[:,0],q[:,2]+.004);ad=abs(np.degrees(ang))
# (the neck opening of the coat by angle: the fold has to lie over its edge, or the shoulders show a gap)
ea,er,ey=np.array([[0,.085,1.424],[20,.094,1.430],[42,.098,1.436],[61,.108,1.440],[77,.112,1.449],[91,.112,1.455],[108,.106,1.453],[122,.102,1.452],[137,.095,1.454],[158,.084,1.452],[180,.080,1.450]]).T
eR,eY=np.interp(ad,ea,er),np.interp(ad,ea,ey)-ny;yr=[-.155,-.10,-.04,0,.03,.055];rx,ry=np.zeros(len(q)),np.zeros(len(q))
R=[eR+.029,eR+.016,eR*.35+.061,.50*.078+eR*.45,eR*0+.076,eR*0+.073];Y=[eY-.012,eY+.007,eY*.3+.016,eY*0+.026,eY*0+.034,eY*0+.037]
for c in range(5):
    k=np.clip((yv-yr[c])/(yr[c+1]-yr[c]),0,1);on=(yv>=yr[c])|(c==0);rx=np.where(on,R[c]*(1-k)+R[c+1]*k,rx);ry=np.where(on,Y[c]*(1-k)+Y[c+1]*k,ry)
notch=np.clip(1-abs(ang)/.34,0,1);P[mv]=np.stack([np.sin(ang)*rx,ny+ry-(.030*np.clip((yv+.04)/.09,0,1)+.004)*notch,np.cos(ang)*rx-.004],1)
nw=.6*np.clip((yv+.11)/.13,0,1);J[mv]=0;W[mv]=0;J[mv,0]=bone['neck'];W[mv,0]=nw;J[mv,1]=bone['uchest'];W[mv,1]=1-nw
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
# --- things made here. Their colours sit in the empty corner of the sheet
PAL=dict(brass='#b98a3c',cork='#9a7248',linen='#d8cdb4',green='#2f6249',amber='#9c6226',glass='#a9c4bd',pouch='#7a5c3c',herb='#6f8a4a',strap='#4a3020',violet='#4d3a7c');UV={}
for i,(n,c) in enumerate(PAL.items()):x0,y0=8+i*48,1488;a[y0:y0+40,x0:x0+40]=[*hx(c),1];UV[n]=(np.array([x0,y0])+20)/S
V,NN,TT,UU,JJ,WW=[],[],[],[],[],[]
def put(v,n,t,u,j,w):
    o=len(V);V.extend(v);NN.extend(n);TT.extend((np.asarray(t)+o).tolist());UU.extend(u);JJ.extend(j);WW.extend(w)
HEAD=([bone['head'],0,0,0],[1.,0,0,0]);COL='brass';BIND=HEAD
def tube(pts,r,closed=False,seg=6,flat=1):
    n=len(pts);v,nn,tt=[],[],[]
    for i,p in enumerate(pts):
        q=pts[(i+1)%n] if closed or i<n-1 else pts[i];m=pts[i-1] if closed or i else pts[i];d=np.array(q)-np.array(m);d=d/np.linalg.norm(d);u=np.cross(d,[0,1,0] if abs(d[1])<.9 else [0,0,1]);u/=np.linalg.norm(u);w=np.cross(d,u)
        for j in range(seg):e=j/seg*2*np.pi;k=u*np.cos(e)+w*np.sin(e);v.append(np.array(p)+u*np.cos(e)*r+w*np.sin(e)*r*flat);nn.append(k)
    for i in range(n if closed else n-1):
        for j in range(seg):p0,p1=i*seg+j,i*seg+(j+1)%seg;q0,q1=(i+1)%n*seg+j,(i+1)%n*seg+(j+1)%seg;tt+=[[p0,q0,p1],[p1,q0,q1]]
    b=BIND if isinstance(BIND,tuple) else None;j=[b[0]]*len(v) if b else [BIND(p)[0] for p in v];w=[b[1]]*len(v) if b else [BIND(p)[1] for p in v];put(v,nn,tt,[UV[COL]]*len(v),j,w)
def lathe(o,prof,seg=10,tilt=0):
    v,nn,tt=[],[],[];m=len(prof);ct,st=np.cos(tilt),np.sin(tilt)
    for i,(r,h) in enumerate(prof):
        d=np.array(prof[min(i+1,m-1)])-np.array(prof[max(i-1,0)]);nr,nh=d[1],-d[0];l=np.hypot(nr,nh)+1e-9
        for j in range(seg):e=j/seg*2*np.pi;p=np.array([np.cos(e)*r,h,np.sin(e)*r]);n=np.array([np.cos(e)*nr,nh,np.sin(e)*nr])/l;R_=lambda q:np.array([q[0]*ct-q[1]*st,q[0]*st+q[1]*ct,q[2]]);v.append(np.array(o)+R_(p));nn.append(R_(n))
    for i in range(m-1):
        for j in range(seg):p0,p1=i*seg+j,i*seg+(j+1)%seg;tt+=[[p0,p0+seg,p1],[p1,p0+seg,p1+seg]]
    put(v,nn,tt,[UV[COL]]*len(v),[BIND[0]]*len(v),[BIND[1]]*len(v))
def four(j,w):
    c={}
    for a_,b_ in zip(np.ravel(j),np.ravel(w)):c[int(a_)]=c.get(int(a_),0)+float(b_)
    t=sorted(c.items(),key=lambda e:-e[1])[:4];t+=[(0,0.)]*(4-len(t));k=sum(e[1] for e in t) or 1;return [e[0] for e in t],[e[1]/k for e in t]
def near(vs):return lambda p:four(J[vs[np.argmin(((P[vs]-p)**2).sum(1))]],W[vs[np.argmin(((P[vs]-p)**2).sum(1))]])
# where the clothes lie: a ray from the body's axis outwards (th: 0 is the front) or straight along z
def hit(tri,o,d):
    A0,B0,C0=P[tri[:,0]],P[tri[:,1]],P[tri[:,2]];e1,e2=B0-A0,C0-A0;h=np.cross(d,e2);det=(e1*h).sum(1);ok=abs(det)>1e-12;det=np.where(ok,det,1);s_=o-A0;u=(s_*h).sum(1)/det;qq=np.cross(s_,e1);v=(qq@d)/det;t=(e2*qq).sum(1)/det;k=ok&(u>=-.001)&(v>=-.001)&(u+v<=1.001)&(t>0)
    if not k.any():return None
    i=np.where(k)[0][np.argmax(t[k])];return t[i],four(J[tri[i]],W[tri[i]]*np.array([1-u[i]-v[i],u[i],v[i]])[:,None])
tT,tC=I[inr(ct,TOP)],I[inr(ct,COAT)];AX=np.array([0,0,.004])
def sheet(rows,uvr,us=None):
    h,w=len(rows),len(rows[0]);v=[c[0] for r in rows for c in r];j=[c[1][0] for r in rows for c in r];wt=[c[1][1] for r in rows for c in r];u=[[uvr[0]+(uvr[2]-uvr[0])*(k/(w-1) if us is None else us[k]),uvr[1]+(uvr[3]-uvr[1])*i/(h-1)] for i in range(h) for k in range(w)];t=[]
    for i in range(h-1):
        for k in range(w-1):p0=i*w+k;t+=[[p0,p0+w,p0+1],[p0+1,p0+w,p0+w+1]]
    V0=np.array(v);n=np.zeros_like(V0);t=np.array(t);fn=np.cross(V0[t[:,1]]-V0[t[:,0]],V0[t[:,2]]-V0[t[:,0]])
    for q in range(3):np.add.at(n,t[:,q],fn)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;put(v,n.tolist(),t,(np.array(u)/S).tolist(),j,wt)
# the apron: a bib on the chest, and a skirt of it from the belt to the knee, lying on the robe
LX0,LY0,LX1,LY1=1222,416,1530,800
bib=[]
for y in np.linspace(1.335,1.065,8):
    hw=np.interp(y,[1.065,1.20,1.335],[.128,.112,.082]);r=[]
    for x in np.linspace(-hw,hw,11):
        t=hit(tT,np.array([x,y,0.]),np.array([0,0,1.]));r.append((np.array([x,y,t[0]+.011]),t[1]))
    bib.append(r)
# leather does not follow every fold: smooth it, never below the cloth
zz=np.array([[c[0][2] for c in r] for r in bib]);z0=zz.copy()
for _ in range(4):zz=np.maximum(z0,(np.pad(zz,1,'edge')[:-2,1:-1]+np.pad(zz,1,'edge')[2:,1:-1]+np.pad(zz,1,'edge')[1:-1,:-2]+np.pad(zz,1,'edge')[1:-1,2:])/4)
for i,r in enumerate(bib):
    for k,c in enumerate(r):c[0][2]=zz[i,k]
sk=[];ths=np.radians(np.linspace(-100,100,25));ys=np.linspace(1.085,.475,14)
for y in ys:
    r=[hit(tC,np.array([0,y,.004]),np.array([np.sin(t),0,np.cos(t)])) for t in ths];ok=[i for i,c in enumerate(r) if c];rad=np.interp(np.arange(25),ok,[r[i][0] for i in ok]);o=[]
    for i,t in enumerate(ths):
        if r[i]:b=r[i][1]
        else:
            l=max([q for q in ok if q<i],default=ok[0]);e=min([q for q in ok if q>i],default=ok[-1]);f=(i-l)/max(1,e-l);b=four([r[l][1][0],r[e][1][0]],[np.array(r[l][1][1])*(1-f),np.array(r[e][1][1])*f])
        # it lies on the thighs, so a raised knee lifts it instead of coming out beside it
        lw=np.clip((1.05-y)/.13,0,1)*1;lx=np.clip(.5+np.sin(t)*rad[i]/.095,0,1);lx=lx*lx*(3-2*lx);sw=np.clip((.70-y)/.16,0,1);lb=(bone['legL'],bone['legR'],bone['shinL'],bone['shinR']);b=four(list(b[0])+list(lb),[c_*(1-lw) for c_ in b[1]]+[lw*lx*(1-sw),lw*(1-lx)*(1-sw),lw*lx*sw,lw*(1-lx)*sw])
        v_=np.clip((1.05-y)/.2,0,1);R0=rad[i]+.010+.018*v_-.075*v_*np.clip((abs(t)-.80)/.35,0,1);o.append((np.array([np.sin(t)*R0,y,.004+np.cos(t)*R0]),b))
    sk.append(o)
# the bottom corners are rounded off
for i,c in enumerate(sk[-1]):c[0][1]+=.05*(abs(i-12)/12)**4
sheet(bib,(LX0,LY0,LX1,LY0+150));sheet(sk,(LX0,LY0+150,LX1,LY1),np.interp(np.degrees(ths),[-100,-52,52,100],[0,.08,.92,1]))
h,w=LY1-LY0,LX1-LX0;yy,xx=np.mgrid[0:h,0:w];rng=np.random.default_rng(7);noise=lambda r:np.array(Image.fromarray((rng.random((h,w))*255).astype('u1')).filter(ImageFilter.GaussianBlur(r)),float)
def nz(r):n=noise(r);return np.clip((n-n.mean())/(n.std()+1e-6),-2.5,2.5)
L_=hx('#5c3e28')*(1+.055*nz(14)+.035*nz(3))[...,None];st_=np.clip((nz(20)-.95)*1.6,0,1)[...,None];L_=L_*(1-st_*.42)
for cx,cy,r,c,o in((90,250,26,'#2e2230',.55),(214,214,15,'#3c5a3a',.5),(232,318,34,'#35241c',.5),(150,92,13,'#5a2f5a',.45),(64,340,17,'#3a4a2c',.45),(188,262,7,'#d0b070',.35),(120,300,6,'#d0b070',.3)):
    d=np.hypot(xx-cx,(yy-cy)*.8)+nz(5)*2.2;k=np.clip((r-d)/3,0,1)*o*(.72+.28*np.clip((d-r*.6)/(r*.3),0,1));L_=mix_=L_*(1-k[...,None])+hx(c)*k[...,None]
e=np.minimum(np.minimum(xx,w-1-xx),np.where(yy<150,np.minimum(yy,400),h-1-yy));L_=np.where((e<5)[...,None],L_*.62,L_);L_=np.where(((e>=9)&(e<12)&(((xx+yy)//7)%2==0))[...,None],hx('#c9a878')*.85,L_)
pk=(xx>112)&(xx<196)&(yy>190)&(yy<252);pe=pk&((xx<116)|(xx>191)|(yy>247)|(yy<197));L_=np.where(pk[...,None],L_*1.07,L_);L_=np.where(pe[...,None],L_*.66,L_)
a[LY0:LY1,LX0:LX1,:3]=np.clip(L_,0,1);a[LY0:LY1,LX0:LX1,3]=1
# the straps of the bib go up over the shoulders, under the collar
COL='strap'
for sg in(-1,1):
    pts=[];b=[]
    for f in np.linspace(0,1,7):
        x,y=sg*(.078+.004*np.sin(f*np.pi)),1.325+.115*f;t=hit(tT,np.array([x,y,0.]),np.array([0,0,1.]))
        if t is None:break
        pts.append([x,y,t[0]+.006])
    BIND=near(tv);tube(pts,.0095,seg=6,flat=.45)
# the rolled sleeves: linen turned back over the elbow
COL='linen'
for sg in(-1,1):
    for x,r,t in((.400,.062,.0150),(.376,.067,.0135)):
        BIND=near(tv[(P[tv][:,0]*sg>.30)&(P[tv][:,0]*sg<.40)]);tube([[sg*x,1.388+np.sin(e)*r*.93,.004+np.cos(e)*r*1.02] for e in np.linspace(0,2*np.pi,17)[:-1]],t,True,6,1.25)
# at the belt: a green flask, an amber one, and a pouch with herbs sticking out. They move with the cloth they hang on
bl=vin(BELT);q=P[bl];bl=bl[(q[:,1]>1.03)&(q[:,1]<1.12)];q=P[bl];P[bl]=np.stack([q[:,0]*1.075,q[:,1],(q[:,2]-.004)*1.085+.004],1)
bk=vin(BUCK);bk=bk[P[bk][:,1]>1.0];P[bk,2]+=.012
def at(deg,y,off):
    t=np.radians(deg);d=np.array([np.sin(t),0,np.cos(t)]);c=hit(tC,np.array([0,min(y,1.07),.004]),d);return np.array([0,y,.004])+d*(c[0]+off),c[1]
def flask(deg,y,c,s=1.,liq=None):
    global COL,BIND
    o,BIND=at(deg,y,.030);COL=c;lathe(o,[(.004*s,-.040*s),(.022*s,-.038*s),(.027*s,-.022*s),(.024*s,-.004*s),(.011*s,.010*s),(.0095*s,.030*s),(.013*s,.033*s)],10);COL='cork';lathe(o,[(.0085*s,.030*s),(.0085*s,.044*s),(.001,.045*s)],8)
    COL='strap';lathe(o,[(.0125*s,.012*s),(.0145*s,.016*s),(.0125*s,.020*s)],8);p=o+np.array([0,.014*s,0]);h,_=at(deg,1.07,.012);tube([p.tolist(),((p+h)/2+np.array([0,.004,0])).tolist(),h.tolist()],.0035,seg=5)
flask(74,1.008,'green',1.12);flask(92,1.020,'amber',.95);flask(-96,1.018,'violet',.9)
o,BIND=at(-74,1.005,.028);COL='pouch';lathe(o,[(.002,-.046),(.026,-.042),(.036,-.022),(.033,.002),(.018,.022),(.014,.028),(.021,.038)],12);COL='strap';lathe(o,[(.016,.022),(.0185,.026),(.016,.030)],10)
COL='herb'
for i in range(7):e=i/7*6.28;q0=o+np.array([np.cos(e)*.008,.030,np.sin(e)*.008]);q1=q0+np.array([np.cos(e)*.018,.034+.008*(i%3),np.sin(e)*.018]);tube([q0.tolist(),((q0+q1)/2+np.array([0,.006,0])).tolist(),q1.tolist()],.0042,seg=5)
# small brass spectacles: two thin rims, a bridge and the temples back to the ears
COL='brass';BIND=HEAD;iu=(F['T']*1024);ir=lambda x0,x1:F['P'][inr(iu,(x0,490,x1,620))];fp=F['P'];C=[]
for sg in(-1,1):
    e=ir(0,1024);e=e[e[:,0]*sg>0];c=(e.min(0)+e.max(0))/2;C.append(c);rw,rh=.0245,.0215;zf=c[2]+.018
    ring=[[c[0]+np.cos(t)*rw,c[1]-.006+np.sin(t)*rh,zf-.30*abs(c[0]+np.cos(t)*rw-0)**1.0*max(0,abs(c[0]+np.cos(t)*rw)-.045)*6] for t in np.linspace(0,2*np.pi,25)[:-1]];tube(ring,.0023,True)
    ox=c[0]+sg*rw;tube([[ox,c[1]+.003,ring[0 if sg>0 else 12][2]],[sg*.082,c[1]+.005,zf-.030],[sg*.098,c[1]+.006,.035],[sg*.101,c[1]+.002,.0]],.0020)
zf=max(C[0][2],C[1][2])+.022;ix=abs(C[1][0])-.0245;tube([[-ix,C[0][1]+.002,zf],[0,C[0][1]+.006,zf+.005],[ix,C[1][1]+.002,zf]],.0020)
V,NN,TT,UU,JJ,WW=map(np.array,(V,NN,TT,UU,JJ,WW));fc=np.cross(V[TT[:,1]]-V[TT[:,0]],V[TT[:,2]]-V[TT[:,0]]);bad=(fc*NN[TT[:,0]]).sum(1)<0;TT[bad]=TT[bad][:,[0,2,1]]
# put together without the cape, its clasp and the strap for the sword
keep=~(inr(ct,CAPE)|(inr(ct,BUCK)&(P[I].mean(1)[:,1]>1.2))|(inr(ct,BELT)&(P[I].mean(1)[:,1]>1.2)));I=I[keep];I=np.concatenate([I,TT+len(P)]);m=len(V)
g=dict(P=np.concatenate([P,V]),N=np.concatenate([N,NN]),T=np.concatenate([B['T'],UU]),J=np.concatenate([J,JJ]),W=np.concatenate([W,WW]),X=np.concatenate([Xa,np.tile([0.,1.],(m,1))]),I=I)
us=np.unique(g['I']);mp=np.full(len(g['P']),-1);mp[us]=np.arange(len(us))
for q in'PNTJWX':g[q]=g[q][us]
g['I']=mp[g['I']];n=np.zeros_like(g['P']);p=g['P'];fn=np.cross(p[g['I'][:,1]]-p[g['I'][:,0]],p[g['I'][:,2]]-p[g['I'][:,0]])
for j in range(3):np.add.at(n,g['I'][:,j],fn)
moved=np.isin(us,np.concatenate([mv,cv,bare]));n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;g['N'][moved]=n[moved]
# the face without the stubble: the same skin as on a face painted on the same sheet, brought to his own tone
sj,_,_,_,_,sf=rd('syu');f0=np.asarray(fi).astype(float)/255.;f1=np.asarray(sf).astype(float)/255.;rg=(slice(0,453),slice(0,453));up=(slice(60,215),slice(120,330));tone=np.median(f0[up][...,:3].reshape(-1,3),0)/np.median(f1[up][...,:3].reshape(-1,3),0)
k=np.clip((np.mgrid[0:453,0:453][0]-215)/40,0,1)[...,None];k=np.maximum(k,np.clip((60-np.mgrid[0:453,0:453][0])/20,0,1)[...,None]*0+((np.mgrid[0:453,0:453][0]<70)&((np.mgrid[0:453,0:453][1]<110)|(np.mgrid[0:453,0:453][1]> 343)))[...,None]);f0[rg][...,:3]=f0[rg][...,:3]*(1-k)+np.clip(f1[rg][...,:3]*tone,0,1)*k
# write
js['k']='scholar';bm,ba=pack.geom(g,0,.42);fm,fa=pack.geom(F,0);js['b']=bm;js['f']=fm;raw=b''.join(ba);raw+=b'\0'*(len(raw)%2);js['fo']=len(raw);raw+=b''.join(fa);raw+=b'\0'*(len(raw)%2);js['mo']=len(raw);raw+=mo;z=gzip.compress(raw,9,mtime=0)
def wp(v,q):b=io.BytesIO();Image.fromarray((np.clip(v,0,1)*255+.5).astype('u1')).save(b,'WEBP',quality=q,method=6);return b.getvalue()
Bt,Ft=wp(a,84),wp(f0,88);js['s']=[len(z),len(Bt),len(Ft)];j=json.dumps(js,separators=(',',':')).encode();open(A+'scholar.bin','wb').write(struct.pack('<I',len(j))+j+z+Bt+Ft)
if len(ar)>1:Image.fromarray((np.clip(a,0,1)*255).astype('u1')).save(ar[1]+'_b.png');Image.fromarray((np.clip(f0,0,1)*255).astype('u1')).save(ar[1]+'_f.png')
print('scholar',bm['n'],bm['i']//3,bm['i2']//3,len(Bt)//1024,len(Ft)//1024,'eyes',np.round(C,4).tolist())
