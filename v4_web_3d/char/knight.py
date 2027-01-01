"""Schmart in the armour of a man who has kept a silent city for three years, made from the finished model (the base models are not needed):
the head, the hair, the build and the bones are his. usage: python3 char/knight.py SRC.bin OUT.bin a|b [png]
 SRC is the finished model before this one: git show 2f194ab:v4_web_3d/assets/shmar.bin > SRC.bin . The game wears a.
 a  a long dark coat with a fitted cuirass, one pauldron and a guarded left arm   b  a travelling cloak with a wool collar over the same cuirass, plates on the shins"""
import os,sys,struct,json,gzip,io;HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,HERE)
import numpy as np
from PIL import Image,ImageFilter
ar=sys.argv;sys.argv=ar[:1];import pack;sys.argv=ar
SRC,OUT,VAR=ar[1:4];VB=VAR=='b';hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
def rd(f):
    u=open(f,'rb').read();jl=struct.unpack('<I',u[:4])[0];js=json.loads(u[4:4+jl]);o=4+jl;s=js['s'];raw=gzip.decompress(u[o:o+s[0]]);b=u[o+s[0]:o+s[0]+s[1]];f=u[o+s[0]+s[1]:]
    m=js['b'];n=m['n'];g={};o=0
    def at(t,c):
        nonlocal o
        a=np.frombuffer(raw,t,n*c,o).reshape(n,c);o+=a.nbytes;return a
    lo,hi=np.array(m['lo']),np.array(m['hi']);g['P']=lo+at('<u2',3)/65535*(hi-lo);x,y=(at('<i2',2)/32767).T;z=1-abs(x)-abs(y);t=np.maximum(-z,0);N=np.stack([x+np.where(x>=0,-t,t),y+np.where(y>=0,-t,t),z],1);g['N']=N/np.linalg.norm(N,axis=1,keepdims=True)
    g['T']=at('<u2',2)/65535;g['J']=at('u1',4).copy();g['W']=at('u1',4)/255.;g['X']=at('u1',2)/np.array([1,100.]);g['I']=np.frombuffer(raw,'<u2',m['i'],o).reshape(-1,3).astype(int);return js,g,raw[js['fo']:],Image.open(io.BytesIO(b)).convert('RGB'),f
js,B,face,bi,fw=rd(SRC);S=js['tw'];a=np.asarray(bi).astype(float)/255.;T=B['T']*S;I=B['I'];ct=T[I].mean(1);P,N,J,W,Xa=(B[q] for q in'PNJWX')
TOP,CAPE,COAT,BODY,ARM,PANTS,MANT,SHOE,BT1,BT2,PAUL,BELT,CUFF,BUCK=(0,0,886,886),(886,0,1552,886),(0,886,886,1330),(886,886,1332,1330),(1332,886,1778,1330),(0,1332,446,1778),(672,1332,1558,1558),(1558,1332,1784,1558),(1784,1332,2010,1558),(0,1778,226,2004),(226,1778,1130,1900),(1130,1778,1576,1842),(1576,1778,1808,1842),(1808,1778,1872,1842)
inr=lambda p,r:(p[:,0]>=r[0])&(p[:,0]<r[2])&(p[:,1]>=r[1])&(p[:,1]<r[3]);vin=lambda r:np.unique(I[inr(ct,r)]);bone={b[0]:i for i,b in enumerate(js['bones'])};by=js['bones']
part=lambda r:(slice(r[1],r[3]),slice(r[0],r[2]));lum=lambda c:c[...,:3]@[.3,.59,.11];mix=lambda c,d,m:c*(1-np.asarray(m,float)[...,None])+d*np.asarray(m,float)[...,None]
rng=np.random.default_rng(11)
def nz(h,w,r):n=np.array(Image.fromarray((rng.random((h,w))*255).astype('u1')).filter(ImageFilter.GaussianBlur(r)),float);return np.clip((n-n.mean())/(n.std()+1e-6),-2.5,2.5)
def blur(q,r):return np.array(Image.fromarray((np.clip(q,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r)),float)/255
# --- the colours of it: a navy that has been through three winters, steel nobody polishes, and no gold at all
NV0,NV1=hx('#171a23'),hx('#414a5d');LT0,LT1=hx('#161312'),hx('#3b322c');TR0,TR1=hx('#17181d'),hx('#3b3d47');CL0,CL1=hx('#343b47'),hx('#828c9b');LINE=hx('#646b78')
if not VB:NV1=hx('#4d5970')
def tone(l,c0,c1,lo=None,hi=None):lo=np.percentile(l,3) if lo is None else lo;hi=np.percentile(l,97) if hi is None else hi;t=np.clip((l-lo)/(hi-lo+1e-6),0,1.1)[...,None];return c0*(1-t)+c1*t
# the folds under a flat colour: the light against its own surroundings, so white and blue cloth come out alike
def relief(r,k=46,g=5.5):s=part(r);l=lum(a[s]);m=np.maximum(blur(l,k),.04);return np.clip(.5+(l/m-1)*g*.5,0,1)
def where(r):
    s=part(r);h,w=r[3]-r[1],r[2]-r[0];Q=np.zeros((h,w,3));M=np.zeros((h,w),bool)
    for t in I[inr(ct,r)]:
        q=T[t]-[r[0],r[1]];lo=np.maximum(np.floor(q.min(0)).astype(int)-1,0);hi=np.minimum(np.ceil(q.max(0)).astype(int)+2,[w,h])
        if (hi<=lo).any():continue
        X,Y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5);d=(q[1,1]-q[2,1])*(q[0,0]-q[2,0])+(q[2,0]-q[1,0])*(q[0,1]-q[2,1])
        if abs(d)<1e-9:continue
        u=((q[1,1]-q[2,1])*(X-q[2,0])+(q[2,0]-q[1,0])*(Y-q[2,1]))/d;v=((q[2,1]-q[0,1])*(X-q[2,0])+(q[0,0]-q[2,0])*(Y-q[2,1]))/d;e=1-u-v;k=(u>-.06)&(v>-.06)&(e>-.06)
        for n in range(3):Q[lo[1]:hi[1],lo[0]:hi[0],n][k]=(u*P[t[0],n]+v*P[t[1],n]+e*P[t[2],n])[k]
        M[lo[1]:hi[1],lo[0]:hi[0]]|=k
    return Q,M
# the old sheet had hard seams of colour painted on it; smooth them out of the relief before the new colour goes on
s=part(TOP);Q,M=where(TOP);x,y=abs(Q[...,0]),Q[...,1];q=a[s];l=lum(q);z=np.zeros(l.shape,int);z[(q[...,2]>q[...,0]*1.25)]=1;z[(q[...,0]>q[...,2]*1.25)]=2
t=np.full(l.shape,.5)
for i in(0,1):
    m=z==i;mu=blur(np.where(m,l,0),30)/(blur(m*1.,30)+1e-3);t=np.where(m,np.clip(.52+(l/np.maximum(mu,.05)-1)*(3.2 if i else 4.5),0,1),t)
t=np.where(z==2,blur(t,6),t);c=NV0*(1-t[...,None])+NV1*t[...,None]
c=mix(c,LT0*(1-t[...,None])+LT1*t[...,None],M&(x>.545))                                  # leather cuffs at the wrist
c=mix(c,NV0*.8,M&(abs(x-.545)<.0035));c=mix(c,c*.78,M&(abs(x-.385)<.003))
a[s]=c
s=part(MANT);l=relief(MANT,60);a[s]=tone(blur(l,2),NV0*.95,NV1*.92,.1,.9);h,w=l.shape;yy=np.mgrid[0:h,0:w][0];a[s]=mix(a[s],LINE*.8,(abs(yy-h*.80)<2.2))
# skirts of the coat: the folds of the middle stretched over the old border
def unborder(r,x0,x1,y1,c0,c1,g=7.):
    s=part(r);q=blur(lum(a[s]),1.2);h,w=q.shape;i=q[:y1,x0:x1];i=np.array(Image.fromarray((i*255).astype('u1')).resize((w,h),Image.LANCZOS),float)/255;m=blur(i,40);t=np.clip(.5+(i/np.maximum(m,.03)-1)*g,0,1);a[s]=c0*(1-t[...,None])+c1*t[...,None];return s,h,w
s,h,w=unborder(COAT,46,838,395,NV0,NV1);yy,xx=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(xx-7,879-xx),441-yy);a[s]=mix(a[s],LINE*.75,(abs(e-16)<2));a[s]=a[s]*(1-.28*np.clip((8-e)/8,0,1))[...,None]
mud=np.clip((yy/h-.62)/.38,0,1)*(.55+.25*nz(h,w,9)).clip(0,1);a[s]=mix(a[s],hx('#4a4742'),mud*.42)
s=part(PANTS);a[s]=tone(relief(PANTS,30,6),TR0,TR1,.15,.85)
for r in(SHOE,BT1,BT2,CUFF,BELT):
    s=part(r);l=blur(relief(r,26,3.),1.)*(.62 if r is SHOE else 1);h,w=l.shape;a[s]=tone(l,LT0,LT1,0.,1.)*(1+.05*nz(h,w,5))[...,None]
for r in(BT1,BT2):
    s=part(r);h,w=226,226;yy,xx=np.mgrid[0:h,0:w];u=xx/w;l=.42+.22*np.cos((u-.30)*6.283*2)+.10*np.cos(yy/h*40+np.sin(u*25)*1.2)*np.exp(-((yy/h-.72)/.14)**2);l=l+.05*nz(h,w,6);c=LT0*(1-l[...,None])+LT1*l[...,None]
    for k in(.30,.58,.84):c=mix(c,LT0*.7,abs(yy/h-k)<.030);c=mix(c,LT1*.95,abs(yy/h-k)<.021)
    a[s]=c
# hands: the same leather
s=part(BODY);Q,M=where(BODY);q=a[s];l=lum(q);hand=M&(abs(Q[...,0])>.5);m=blur((hand|((q[...,2]>q[...,0]*1.02)&(np.mgrid[0:q.shape[0],0:q.shape[1]][0]>46)))*1.,.8)>.5;g=np.clip(l/np.percentile(l[hand],90),0,1)**2.2*.8;a[s]=np.where(m[...,None],LT0*(1-g[...,None])+LT1*g[...,None],q)
# what shows between the collar and the shoulder is the lining of it, not skin; and the sheets nothing uses any more are blank
if not VB:
    q=a[s];a[s]=mix(q,NV0*.8,M&(Q[...,1]>1.30)&(Q[...,1]<1.455)&(abs(Q[...,0])<.3))
    for r in(CAPE,ARM,PAUL):a[part(r)]=hx('#2a2e36')
# --- arms. The sleeves of a coat, not of a jester
tv=vin(TOP);q=P[tv];ax=abs(q[:,0]);slv=tv[ax>.20];q=P[slv];ax=abs(q[:,0]);k=np.clip((ax-.37)/.25,0,1);c=np.stack([1.400-.006*np.clip((ax-.2)/.2,0,1),.004+.022*k],1);d=q[:,1:]-c;r=np.linalg.norm(d,axis=1,keepdims=True);mx=np.interp(ax,[.20,.27,.37,.47,.57,.64],[.070,.063,.056,.052,.045,.043])[:,None];kk=np.clip((ax-.20)/.06,0,1)[:,None]
rn=mx*(.90+.10*np.clip(r/np.maximum(mx,1e-3),0,1.6)*1.0);P[slv,1:]=c+d*(1-kk+kk*np.minimum(1,rn/np.maximum(r,1e-4)))
# --- things made here
V,NN,TT,UU,JJ,WW=[],[],[],[],[],[]
def put(v,n,t,u,j,w):o=len(V);V.extend(v);NN.extend(n);TT.extend((np.asarray(t)+o).tolist());UU.extend(u);JJ.extend(j);WW.extend(w)
def four(j,w):
    c={}
    for a_,b_ in zip(np.ravel(j),np.ravel(w)):c[int(a_)]=c.get(int(a_),0)+float(b_)
    t=sorted(c.items(),key=lambda e:-e[1])[:4];t+=[(0,0.)]*(4-len(t));k=sum(e[1] for e in t) or 1;return [e[0] for e in t],[e[1]/k for e in t]
mk=lambda **k:four([bone[n] for n in k],list(k.values()))
def near(vs):return lambda p:four(J[vs[np.argmin(((P[vs]-p)**2).sum(1))]],W[vs[np.argmin(((P[vs]-p)**2).sum(1))]])
def hit(tri,o,d):
    A0,B0,C0=P[tri[:,0]],P[tri[:,1]],P[tri[:,2]];e1,e2=B0-A0,C0-A0;h=np.cross(d,e2);det=(e1*h).sum(1);ok=abs(det)>1e-12;det=np.where(ok,det,1);s_=o-A0;u=(s_*h).sum(1)/det;qq=np.cross(s_,e1);v=(qq@d)/det;t=(e2*qq).sum(1)/det;k=ok&(u>=-.001)&(v>=-.001)&(u+v<=1.001)&(t>0)
    if not k.any():return None
    i=np.where(k)[0][np.argmax(t[k])];return t[i],four(J[tri[i]],W[tri[i]]*np.array([1-u[i]-v[i],u[i],v[i]])[:,None])
def sheet(rows,r,rim=.008,inward=None):
    """a plate: its face, and an edge turned in so that it has a thickness"""
    rows=[list(q) for q in rows];h,w=len(rows),len(rows[0]);G=np.array([[c[0] for c in q] for q in rows]);du=np.gradient(G,axis=1);dv=np.gradient(G,axis=0);n=np.cross(dv,du);n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-12
    if inward is not None and ((G-inward)*n).sum()<0:n=-n
    u=[[[r[0]+2+(r[2]-r[0]-4)*k/(w-1),r[1]+2+(r[3]-r[1]-4)*i/(h-1)] for k in range(w)] for i in range(h)];F=lambda p0,p1,p2,p3:[[p0,p2,p1],[p1,p2,p3]];t=[]
    for i in range(h-1):
        for k in range(w-1):t+=F(i*w+k,i*w+k+1,(i+1)*w+k,(i+1)*w+k+1)
    put(G.reshape(-1,3),n.reshape(-1,3),t,(np.array(u).reshape(-1,2)/S).tolist(),[c[1][0] for q in rows for c in q],[c[1][1] for q in rows for c in q])
    if rim:
        ed=[(0,k) for k in range(w)]+[(i,w-1) for i in range(1,h)]+[(h-1,k) for k in range(w-2,-1,-1)]+[(i,0) for i in range(h-2,0,-1)];m=len(ed);v,nn,uu,j,ww,t=[],[],[],[],[],[];cen=G.reshape(-1,3).mean(0)
        for q_,o in((0,0.),(1,rim)):
            for(i,k)in ed:p=G[i,k];out=p-cen;out=out-n[i,k]*(out@n[i,k]);out/=np.linalg.norm(out)+1e-9;v.append(p-n[i,k]*o);nn.append(out);uu.append((np.array(u[i][k])/S).tolist());j.append(rows[i][k][1][0]);ww.append(rows[i][k][1][1])
        for k in range(m):t+=F(k,(k+1)%m,m+k,m+(k+1)%m)
        put(v,nn,t,uu,j,ww)
def tube(pts,r,u,bind,closed=False,seg=8,flat=1.):
    n=len(pts);pts=np.array(pts,float);r=np.broadcast_to(r,n);v,nn,uu,tt,j,w=[],[],[],[],[],[]
    for i,p in enumerate(pts):
        q=pts[(i+1)%n] if closed or i<n-1 else p;m=pts[i-1] if closed or i else p;d=(q-m)/np.linalg.norm(q-m);x_=np.cross(d,[0,1,0] if abs(d[1])<.9 else [0,0,1]);x_/=np.linalg.norm(x_);y_=np.cross(d,x_);b=bind(p)
        for s_ in range(seg+1):e=s_/seg*2*np.pi;k=x_*np.cos(e)+y_*np.sin(e);v.append(p+x_*np.cos(e)*r[i]+y_*np.sin(e)*r[i]*flat);nn.append(k);uu.append([(u[0]+(u[2]-u[0])*i/(n-1))/S,(u[1]+(u[3]-u[1])*s_/seg)/S]);j.append(b[0]);w.append(b[1])
    g=seg+1
    for i in range(n if closed else n-1):
        for s_ in range(seg):p0,p1=i*g+s_,i*g+s_+1;q0,q1=((i+1)%n)*g+s_,((i+1)%n)*g+s_+1;tt+=[[p0,q0,p1],[p1,q0,q1]]
    put(v,nn,tt,uu,j,w)
# steel as it is when it is only ever wiped: dull, darker where hands do not reach, bright along the edges, scratched
def steel(r,light=.36,seed=0,ridge=None,edge=True,dark=0.):
    h,w=r[3]-r[1],r[2]-r[0];yy,xx=np.mgrid[0:h,0:w];u,v=xx/w,yy/h;L=.50+.30*np.exp(-((u-light)/.20)**2)-.20*np.clip((u-.62)/.38,0,1)-.20*v+.05*nz(h,w,22)+.022*nz(h,w,3)-dark
    if ridge is not None:L+=np.where(u<ridge,.07,-.10)*np.exp(-((u-ridge)/.16)**2);L+=.16*np.exp(-((u-ridge)*w/1.6)**2)
    e=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))
    if edge:L+=.20*((e>=1)&(e<4))*(.75+.25*nz(h,w,6));L-=.24*((e>=8)&(e<10.5));L+=.06*((e>=10.5)&(e<12.5))
    for _ in range(int(w*h/5200)):
        x0,y0,t_,ln=rng.random()*w,rng.random()*h,rng.normal(.9,.5),rng.uniform(8,38);d=abs((xx-x0)*np.sin(t_)-(yy-y0)*np.cos(t_));al=(xx-x0)*np.cos(t_)+(yy-y0)*np.sin(t_);m=(al>0)&(al<ln);k=rng.uniform(.06,.17);L+=m*(np.exp(-(d/.7)**2)*k-np.exp(-((d-1.6)/.8)**2)*k*.6)
    L=np.clip(L,0,1);c=np.stack([np.interp(L,[0,.35,.62,.85,1],[q[i] for q in map(hx,('#1b1f26','#3a4049','#5f6670','#858c95','#b9bec4'))]) for i in range(3)],-1);a[r[1]:r[3],r[0]:r[2]]=c
def rivets(r,pts):
    for px,py in pts:
        x0,y0=r[0]+px*(r[2]-r[0]),r[1]+py*(r[3]-r[1]);yy,xx=np.mgrid[int(y0)-7:int(y0)+8,int(x0)-7:int(x0)+8];d=np.hypot(xx-x0,yy-y0);q=a[int(y0)-7:int(y0)+8,int(x0)-7:int(x0)+8];q[:]=mix(mix(q,hx('#20242c'),d<4.6),hx('#98a0aa'),np.hypot(xx-x0+.6,yy-y0+.8)<2.7)
def swatch(r,c0,c1,n=3.):h,w=r[3]-r[1],r[2]-r[0];t=np.clip(.5+.22*nz(h,w,n),0,1)[...,None];a[r[1]:r[3],r[0]:r[2]]=c0*(1-t)+c1*t
U_CUI,U_L,U_ARM,U_G,U_LEA,U_WOOL,U_STL=(1562,458,2042,870),[(682+i*330,1566,682+i*330+322,1770) for i in range(4)],(2004-360,1900,2004,2040),[(238,1906,558,2042),(566,1906,886,2042)],(1140,1856,1400,1900),(1140,1906,1636,2042),(1410,1856,1630,1900)
steel(U_CUI,.40,1,.5);rivets(U_CUI,[(.045,y) for y in(.2,.5,.8)]+[(.955,y) for y in(.2,.5,.8)])
# the lower half of it is banded
r=U_CUI;h,w=r[3]-r[1],r[2]-r[0];yy,xx=np.mgrid[0:h,0:w];q=a[r[1]:r[3],r[0]:r[2]]
for k in(.64,.82):yc=h*k-14*np.cos((xx/w-.5)*np.pi)**2*-1;q[:]=q*(1-.50*np.exp(-((yy-yc)/1.7)**2))[...,None]+.16*np.exp(-((yy-yc-4)/1.6)**2)[...,None]
for i,r in enumerate(U_L[:3]):steel(r,.42,i,dark=.05*i);rivets(r,[(.10,.80),(.90,.80)])
steel(U_L[3],.4,7,.5);steel(U_ARM,.45,9);[steel(r,.42,20+i,.5) for i,r in enumerate(U_G)];steel(U_STL,.4,5,edge=False);swatch(U_LEA,LT0*1.15,LT1)
if VB:
    r=U_WOOL;h,w=r[3]-r[1],r[2]-r[0];yy,xx=np.mgrid[0:h,0:w];L=.5+.2*np.cos(yy/h*6.283)+.10*nz(h,w,7);
    for _ in range(1500):
        x0,y0,t_,ln=rng.random()*w,rng.random()*h,rng.normal(.35,.55),rng.uniform(6,17);X0,Y0=int(x0),int(y0);sy,sx=slice(max(Y0-18,0),Y0+18),slice(max(X0-18,0),X0+18);d=abs((xx[sy,sx]-x0)*np.sin(t_)-(yy[sy,sx]-y0)*np.cos(t_));al=(xx[sy,sx]-x0)*np.cos(t_)+(yy[sy,sx]-y0)*np.sin(t_);L[sy,sx]+=((al>0)&(al<ln))*np.exp(-(d/1.2)**2)*rng.choice([-.16,.20])
    a[r[1]:r[3],r[0]:r[2]]=tone(L,hx('#5b554e'),hx('#b9afa0'),0,1)
# the cuirass: it follows the chest without following the creases
tT=I[inr(ct,TOP)];ths=np.radians(np.linspace(-86,86,27));rows=[];nr=16;raw_=np.zeros((nr,27));Y=np.zeros((nr,27));K=[[None]*27 for _ in range(nr)]
for k,t in enumerate(ths):
    d=abs(np.degrees(t));top=np.interp(d,[0,12,24,36,50,64,76,86],[1.378,1.386,1.402,1.398,1.345,1.292,1.262,1.25]);bot=np.interp(d,[0,20,50,86],[1.098,1.108,1.122,1.128])
    for i in range(nr):
        y=top+(bot-top)*i/(nr-1);Y[i,k]=y;o=np.array([0,y,.004]);c=hit(tT,o,np.array([np.sin(t),0,np.cos(t)]));raw_[i,k]=min(c[0],.172);K[i][k]=c[1]
sh=lambda z:(lambda q:(q[:-2,1:-1]+q[2:,1:-1]+q[1:-1,:-2]+q[1:-1,2:]+2*q[1:-1,1:-1])/6)(np.pad(z,1,'edge'));z=raw_.copy();z=np.minimum(z,np.median(z,1,keepdims=True)*1.25)
for _ in range(14):z=np.maximum(sh(z),np.minimum(raw_,z+.004))
for _ in range(5):z=sh(z)
deg=np.degrees(ths)[None];z=z+.011+.012*np.exp(-((Y-1.300)/.062)**2)*np.cos(ths)[None]**2+.0065*np.exp(-(deg/9)**2)*np.clip((1.38-Y)/.05,0,1)-.006*np.exp(-((Y-1.165)/.04)**2)
strip=('uchest','chest','spine','hips')
def wy(y):q=np.interp(y,[1.08,1.15,1.23,1.31],[0,1,2,3]);i=min(int(q),2);f=q-i;n=('hips','spine','chest','uchest');return mk(**{n[i]:1-f+1e-4,n[i+1]:f+1e-4})
sheet([[(np.array([np.sin(t)*z[i,k],Y[i,k],.004+np.cos(t)*z[i,k]]),wy(Y[i,k])) for k,t in enumerate(ths)] for i in range(nr)],U_CUI,.010,np.array([0,1.25,0]))
def onC(x,y,off):
    t=np.arctan2(x,.13);k=np.argmin(abs(ths-t));i=np.argmin(abs(Y[:,k]-y));r=z[i,k]+off;return np.array([x,y,.004+np.sqrt(max(r*r-x*x,1e-4))])
# straps over the shoulders and round the ribs
tp=near(tv)
for sg in(-1,1):
    pts=[]
    for f in np.linspace(0,1,8):
        x,y=sg*(.083+.010*f),1.385+.085*f;c=hit(tT,np.array([x,1.30,.0]),np.array([0,y-1.30,.30*(1-f)-.02])/np.linalg.norm([0,y-1.30,.30*(1-f)-.02]))
        if c:dv=np.array([0,y-1.30,.30*(1-f)-.02]);dv/=np.linalg.norm(dv);pts.append(np.array([x,1.30,0])+dv*(c[0]+.007))
    tube(pts,.013,(*U_LEA[:2],*U_LEA[2:]),tp,seg=6,flat=.34)
    for y in(1.215,1.150):
        pts=[]
        for t in np.radians(np.linspace(82,112 if VB else 180,9))*sg:
            c=hit(tT,np.array([0,y,.004]),np.array([np.sin(t),0,np.cos(t)]));rr=min(c[0],.17)+.012;pts.append(np.array([np.sin(t)*rr,y,.004+np.cos(t)*rr]))
        tube(pts,.0035,U_LEA,lambda p:wy(p[1]),seg=6,flat=5.2)
# one shoulder only, the left: three lames, each sliding under the one above
pv=vin(PAUL);pl=near(pv[P[pv][:,0]>0]);c0=np.array([0,1.402,.004])
def lame(x0,x1,r0,r1,uv,bow,ph=(-104,104),n=8):
    rows=[]
    for i in range(n):
        f=i/(n-1);x=x0+(x1-x0)*f;r=r0+(r1-r0)*f+bow*np.sin(f*np.pi);o=[]
        for p_ in np.radians(np.linspace(*ph,19)):
            k=1-.16*(abs(np.degrees(p_))/100)**2;xx_=x-.030*(abs(np.degrees(p_))/100)**2*(1-f*.3);b=np.clip((x-.10)/.07,0,1);o.append((np.array([xx_,c0[1]+np.cos(p_)*r*k*.98,c0[2]+np.sin(p_)*r*1.04]),mk(shL=.45*(1-b)+.02,armL=.55+.45*b)))
        rows.append(o)
    sheet(rows,uv,.007,np.array([.15,1.39,0]))
lame(.232,.300,.084,.076,U_L[2],.004);lame(.190,.254,.090,.084,U_L[1],.005);lame(.082,.212,.058,.090,U_L[0],.020)
# and a guard on the forearm under it
if not VB:
    rows=[]
    for f in np.linspace(0,1,9):
        x=.405+.150*f;k=np.clip((x-.37)/.25,0,1);r=np.interp(x,[.40,.47,.56],[.064,.060,.052])+.004*np.cos(f*np.pi)**2;rows.append([(np.array([x+.012*(abs(p_)/1.9)**2*(1 if f<.5 else -1),1.394+np.cos(p_)*r,.004+.022*k+np.sin(p_)*r]),mk(foreL=1.)) for p_ in np.linspace(-1.9,1.9,15)])
    sheet(rows,U_ARM,.006,np.array([.47,1.39,.01]))
    for x in(.435,.525):k=np.clip((x-.37)/.25,0,1);r=np.interp(x,[.40,.47,.56],[.0585,.0560,.0490]);tube([[x,1.394+np.cos(e)*r,.004+.022*k+np.sin(e)*r] for e in np.linspace(1.75,2*np.pi-1.75,11)],.0035,U_LEA,lambda p:mk(foreL=1.),seg=6,flat=3.)
# the coat let down to the calf
y0=1.085;kd=1.20 if VB else 1.50
def drop(p,k=kd):d=np.maximum(0,y0-p[:,1]);q=p.copy();q[:,1]=y0-d*k;m=1-(.13 if VB else .24)*np.clip(d/.5,0,1)**.8;q[:,0]*=m;q[:,2]=q[:,2]*m;return q
if VB:_d=drop;drop=lambda p:(lambda q,d:np.stack([q[:,0],q[:,1],np.where(q[:,2]<0,q[:,2]*(1-.20*np.clip(d/.25,0,1)),q[:,2])],1))(_d(p),np.maximum(0,y0-p[:,1]))
cv=vin(COAT);P[cv]=drop(P[cv])
for b in by:
    if b[0].startswith('ct'):b[2:]=np.round(drop(np.array([b[2:]]))[0],4).tolist()
for c in js['ch']:
    if c['b'][0].startswith('ct'):c['e']=np.round(drop(np.array([c['e']]))[0],4).tolist();c.update(s=.52,g=.26,d=.46)
gone=[ARM,PAUL]
if not VB:
    # a coat this long needs five links where the short one had three, or it stands off a bent knee like a tent; the cloak it no longer has lends the bones
    spare=[b for b in by if b[0].startswith('cp')]
    for c in js['ch']:
        if not c['b'][0].startswith('ct'):continue
        pt=np.array([by[bone[n]][2:] for n in c['b']]+[c['e']]);ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pt,axis=0),axis=1))];at=np.linspace(0,ln[-1],6);np_=np.stack([np.interp(at,ln,pt[:,i]) for i in range(3)],1);nb=[by[bone[n]] for n in c['b']]
        for k in(3,4):b=spare.pop(0);b[0]=c['b'][0][:-1]+str(k);b[1]=by.index(nb[-1]);nb.append(b)
        for b,q in zip(nb,np_):b[2:]=np.round(q,4).tolist()
        c['b']=[b[0] for b in nb];c['e']=np.round(np_[5],4).tolist()
    bone={b[0]:i for i,b in enumerate(by)};lk=[(int(b[0][2:].split('_')[0]),int(b[0][-1])) if b[0].startswith('ct') else None for b in by];ys=[(by[bone[c['b'][0]]][3],c['e'][1]) for c in js['ch'] if c['b'][0].startswith('ct')]
    for v_ in cv:
        co,ot={},[]
        for j_,w_ in zip(J[v_],W[v_]):
            if w_<=0:continue
            if lk[j_]:co[lk[j_][0]]=co.get(lk[j_][0],0)+w_
            else:ot.append((j_,w_))
        if not co:continue
        js_,ws=[q[0] for q in ot],[q[1] for q in ot]
        for cc,w_ in sorted(co.items(),key=lambda q:-q[1])[:2]:
            hi_,lo_=ys[cc];u_=np.clip((hi_-P[v_,1])/(hi_-lo_),0,1)*5-.5;i_=int(np.clip(np.floor(u_),0,3));f_=float(np.clip(u_-i_,0,1));js_+=[bone[f'ct{cc}_{i_}'],bone[f'ct{cc}_{i_+1}']];ws+=[w_*(1-f_),w_*f_]
        J[v_],W[v_]=four(js_,ws)
if VB:
    # the cloak: heavier, down to the ankle, and the weather has been at the hem
    s,h,w=unborder(CAPE,70,600,780,CL0,CL1,9.);yy,xx=np.mgrid[0:h,0:w];k=np.clip((yy/h-.70)/.30+.10*nz(h,w,8),0,1);a[s]=mix(a[s],hx('#57534c'),k*.55);e=np.minimum(np.minimum(xx-5,660-xx),880-yy);a[s]=a[s]*(1-.30*np.clip((7-e)/7,0,1))[...,None]
    pvv=vin(CAPE);yt=P[pvv][:,1].max();cd=lambda p:(lambda d:np.stack([p[:,0],yt-d*1.17,p[:,2]-.030*np.clip(d/.35,0,1)],1))(np.maximum(0,yt-p[:,1]));P[pvv]=cd(P[pvv])
    for b in by:
        if b[0].startswith('cp'):b[2:]=np.round(cd(np.array([b[2:]]))[0],4).tolist()
    for c in js['ch']:
        if c['b'][0].startswith('cp'):c['e']=np.round(cd(np.array([c['e']]))[0],4).tolist();c.update(s=c['s']*.9,g=.34,d=.46)
    # a roll of undyed wool lies on the shoulders and closes in front
    cw=near(np.concatenate([vin(MANT),tv[abs(P[tv][:,0])<.16]]));pts=[];rr=[]
    for t in np.linspace(.20,2*np.pi-.20,34):
        x,zc=np.sin(t),np.cos(t);f=np.clip((1-abs(t-np.pi)/np.pi),0,1);pts.append([x*(.128+.030*abs(x)),1.420+.022*np.clip(-zc,-1,1)-.030*np.clip(zc,0,1)**2+.012*abs(x),-.006+zc*(.112 if zc>0 else .104)]);rr.append((.030+.008*np.sin(t*9)*.35)*np.interp(f,[.0,.07,.2,1],[.35,.8,1,1.12]))
    tube(pts,rr,U_WOOL,cw,seg=10,flat=.86)
    # plates on the shins and a cup on each knee
    tL=I[inr(ct,BT1)|inr(ct,BT2)|inr(ct,PANTS)|inr(ct,CUFF)]
    for n_,sg in enumerate((1,-1)):
        L='L' if sg>0 else 'R';xb=by[bone['shin'+L]][2];rows=[]
        for f in np.linspace(0,1,12):
            y=.545-.385*f;xc=np.interp(y,[.12,.577],[by[bone['foot'+L]][2],xb]);zc=-.030+.03*f*0;o=[]
            for p_ in np.radians(np.linspace(-74,74,13)):
                c=hit(tL[(P[tL][:,:,0].mean(1)*sg>0)],np.array([xc,y,zc]),np.array([np.sin(p_),0,np.cos(p_)]));r=min(c[0] if c else .06,.10)+.012+.010*np.exp(-(np.degrees(p_)/13)**2)-.05*np.clip(f-.90,0,1)*0;yy_=y+(.022*np.cos(p_*1.1) if f<.05 else 0)-(.03*(1-np.cos(p_*1.1)) if f>.95 else 0)*-1;o.append((np.array([xc+np.sin(p_)*r,yy_,zc+np.cos(p_)*r]),mk(**{'shin'+L:1.})))
            rows.append(o)
        sheet(rows,U_G[n_],.007,np.array([xb,.35,-.03]))
        o=np.array([xb,.585,.0]);rows=[]
        for e in np.radians(np.linspace(-52,62,8)):rows.append([(o+np.array([np.sin(p_)*np.cos(e)*.064,np.sin(-e)*.058,np.cos(p_)*np.cos(e)*.070+.010*np.exp(-(p_/.25)**2)]),mk(**{'shin'+L:.5,'leg'+L:.5})) for p_ in np.radians(np.linspace(-72,72,11))])
        sheet(rows,(U_L[3][0],U_L[3][1],U_L[3][2],U_L[3][3]),.006,o)
else:
    gone.append(CAPE);js['ch']=[c for c in js['ch'] if not c['b'][0].startswith('cp')]
    # boots turned down under the knee
    for sg in(1,-1):
        L='L' if sg>0 else 'R';v_=vin(CUFF);v_=v_[P[v_][:,0]*sg>0];c=P[v_].mean(0);P[v_]=np.stack([c[0]+(P[v_][:,0]-c[0])*1.0,.445+(P[v_][:,1]-.445)*1.25,c[2]+(P[v_][:,2]-c[2])*.98],1)
bk=vin(BUCK);s=part(BUCK);a[s]=tone(relief(BUCK,10,4),hx('#3a4049'),hx('#9aa2ac'),0,1);P[bk]=P[bk].mean(0)+(P[bk]-P[bk].mean(0))*[.72,.80,1]
V,NN,TT,UU,JJ,WW=map(np.array,(V,NN,TT,UU,JJ,WW));fc=np.cross(V[TT[:,1]]-V[TT[:,0]],V[TT[:,2]]-V[TT[:,0]]);bad=(fc*NN[TT[:,0]]).sum(1)<0;TT[bad]=TT[bad][:,[0,2,1]]
kp=np.ones(len(I),bool)
for r in gone:kp&=~inr(ct,r)
m=len(V);g=dict(P=np.concatenate([P,V]),N=np.concatenate([N,NN]),T=np.concatenate([B['T'],UU]),J=np.concatenate([J,JJ]),W=np.concatenate([W,WW]),X=np.concatenate([Xa,np.tile([0.,1.],(m,1))]),I=np.concatenate([I[kp],TT+len(P)]))
us=np.unique(g['I']);mp=np.full(len(g['P']),-1);mp[us]=np.arange(len(us))
for q in'PNTJWX':g[q]=g[q][us]
g['I']=mp[g['I']];n=np.zeros_like(g['P']);p=g['P'];fn=np.cross(p[g['I'][:,1]]-p[g['I'][:,0]],p[g['I'][:,2]]-p[g['I'][:,0]])
for j in range(3):np.add.at(n,g['I'][:,j],fn)
# (seams of the sheet keep one normal)
_,iv=np.unique(np.round(p*2e4).astype(np.int64),axis=0,return_inverse=True);iv=iv.ravel();ns=np.zeros((iv.max()+1,3));np.add.at(ns,iv,n);moved=np.isin(us,np.concatenate([slv,cv]+([pvv] if VB else [])));nn=ns[iv];nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12;g['N'][moved]=nn[moved]
if not VB:js['lg']=1.5  # the boots are stouter than the legs the cloth was told of
# where the insignia sits: on the breast, or as the clasp of the cloak
js['bg']=[round(float(c),4) for c in([*onC(.064,1.318,.002),-.10,.42] if not VB else [0,1.385,.142,-.25,0])]
bm,ba=pack.geom(g,0,.42);js['b']=bm;raw=b''.join(ba);raw+=b'\0'*(len(raw)%2);d=len(raw)-js['fo'];js['fo']+=d;js['mo']+=d;raw+=face;zz=gzip.compress(raw,9,mtime=0)
b=io.BytesIO();Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(b,'WEBP',quality=84,method=6);Bt=b.getvalue();js['s']=[len(zz),len(Bt),len(fw)];j=json.dumps(js,separators=(',',':')).encode();open(OUT,'wb').write(struct.pack('<I',len(j))+j+zz+Bt+fw)
if len(ar)>4:Image.fromarray((np.clip(a,0,1)*255).astype('u1')).save(ar[4])
print('shmar',VAR,bm['n'],bm['i']//3,bm['i2']//3,len(j+zz+Bt+fw)//1024,'KB',js['bg'])
