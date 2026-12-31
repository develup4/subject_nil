import sys,os;HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,HERE)
from lib import *
import math
pi=math.pi
M=load('HairSample_Male');S=load('Sakurada_Fumiriya');F=load('HairSample_Female');U=load('Sendagaya_Shibu');N=load('Sendagaya_Shino')
BASE={'m':M,'f':F}
CORE=['hips','spine','chest','uchest','neck','head','eyeL','eyeR']+[b+s for s in'LR' for b in('sh','arm','fore','hand','fi1','fi2','th1','th2','leg','shin','foot','toe')]
PAR=dict(hips=None,spine='hips',chest='spine',uchest='chest',neck='uchest',head='neck',eyeL='head',eyeR='head')
for s in'LR':PAR.update({'sh'+s:'uchest','arm'+s:'sh'+s,'fore'+s:'arm'+s,'hand'+s:'fore'+s,'fi1'+s:'hand'+s,'fi2'+s:'fi1'+s,'th1'+s:'hand'+s,'th2'+s:'th1'+s,'leg'+s:'hips','shin'+s:'leg'+s,'foot'+s:'shin'+s,'toe'+s:'foot'+s})
class C:
    def __init__(s,k,sex,size=1024):
        s.k=k;s.m=BASE[sex];s.sex=sex;s.sz=size;s.b={b:s.m.bones[b]['p'].copy() for b in CORE};s.par=dict(PAR);s.parts=[];s.face=[];s.ch=[];s.y=lambda n:s.b[n][1];s.hd=s.b['head'];s.meta={};s.fits=[]
    def bone(s,n,p,par):s.b[n]=np.array(p,float);s.par[n]=par
    # part = geometry + float rgb(a) image with its own uv space
    def add(s,p,img,al=None,face=False,line=1.,mat='c'):
        p=cp(p);p['img']=img;p['al']=al;p['line']=line;p['mt']=mat;(s.face if face else s.parts).append(p);return p
def shiftjoint(p,dy=0,dx=0,dz=0):p['pos']=p['pos']+[dx,dy,dz];return p
def fromS(sub):return shiftjoint(merge(S.get(sub)),M.bones['hips']['p'][1]-S.bones['hips']['p'][1])
def fixj(c,p,default='uchest'):
    """map any auxiliary joint to its nearest kept ancestor"""
    src=[M,S,F,U,N];out=p['jn'].copy()
    for n in set(p['jn'].ravel()):
        q=n
        while q is not None and q not in c.b:
            q=next((m.bones[q]['par'] for m in src if q in m.bones),None)
        out[p['jn']==n]=q or default
    p['jn']=out;return p
def tri(p,f):return keep(p,f(p['pos'][p['idx']].mean(1),p['uv'][p['idx']].mean(1)))
def geo(pos,uv,idx,jn,w):
    pos=np.asarray(pos,float);idx=np.asarray(idx,int);return dict(mat='x',mesh='x',pos=pos,nor=normals(pos,idx),uv=np.asarray(uv,float),idx=idx,jn=np.asarray(jn,object),w=np.asarray(w,float),mo={},tex=None)
def W4(l):
    l=sorted([x for x in l if x[1]>1e-4],key=lambda x:-x[1])[:4];t=sum(x[1] for x in l);l=[(a,b/t) for a,b in l]+[(l[0][0],0.)]*(4-len(l));return[x[0] for x in l],[x[1] for x in l]
def sheet(nu,nv,fp,fw,flip=False,wrap=False):
    P,T,J,W=[],[],[],[]
    for j in range(nv+1):
        for i in range(nu+1):
            u,v=i/nu,j/nv;P.append(fp(u,v));T.append((u*.996+.002,v*.996+.002));a,b=W4(fw(u,v,P[-1]));J.append(a);W.append(b)
    I=[]
    for j in range(nv):
        for i in range(nu):
            a=j*(nu+1)+i;q=[(a,a+nu+1,a+1),(a+1,a+nu+1,a+nu+2)];I+=[t[::-1] for t in q] if flip else q
    return geo(P,T,I,J,W)
def one(b):return lambda u,v,p:[(b,1.)]
def vb(ys):
    """weights by height through a list of (bone,y)"""
    def f(u,v,p):
        y=p[1]
        for (a,ya),(b,yb) in zip(ys,ys[1:]):
            if y>=yb:
                t=np.clip((ya-y)/(ya-yb+1e-9),0,1);t=t*t*(3-2*t);return[(a,1-t),(b,t)]
        return[(ys[-1][0],1.)]
    return f
def hang(c,name,parent,fp,K,Rw,nu,nv,st,gr,dr,rad,wrap=False,pin=.04,col='body',flip=False):
    """cloth sheet carried by K spring chains of Rw joints; fp(u,v) is its rest shape"""
    us=[(k+.5)/K if wrap else k/(K-1) for k in range(K)] if K>1 else [.5]
    for k,u in enumerate(us):
        bs=[]
        for r in range(Rw):n=f'{name}{k}_{r}';c.bone(n,fp(u,r/Rw),f'{name}{k}_{r-1}' if r else parent);bs.append(n)
        c.ch.append(dict(b=bs,e=np.round(fp(u,1.),4).tolist(),s=st,g=gr,d=dr,r=rad,c=col))
    def fw(u,v,p):
        x=(u*K-.5) if wrap else u*(K-1);i=int(math.floor(x));t=x-i;i0,i1=(i%K,(i+1)%K) if wrap else (min(max(i,0),K-1),min(max(i+1,0),K-1))
        y=v*Rw;r=min(int(y),Rw-1);f=y-r;pr=[(r,1.)] if r==0 else [(r-1,(1-f)*.5*(1 if f<.99 else 0)),(r,.5+f*.5)]
        out={}
        for ci,cw in((i0,1-t),(i1,t)):
            for ri,rw in pr:out[f'{name}{ci}_{ri}']=out.get(f'{name}{ci}_{ri}',0)+cw*rw
        if v<pin:return[(parent,1.)]
        return list(out.items())
    return sheet(nu,nv,fp,fw,flip)
def lathe(c,rs,b,n=28,a0=-pi,a1=pi,zc=0,xc=0,flip=False):
    """rs:[(y,rx,rz)] top to bottom"""
    ys=np.linspace(0,1,len(rs));R=np.array(rs,float)
    def fp(u,v):a=a0+(a1-a0)*u;y,rx,rz=(np.interp(v,ys,R[:,i]) for i in range(3));zz=np.interp(v,ys,zc) if hasattr(zc,'__len__') else zc;xx=np.interp(v,ys,xc) if hasattr(xc,'__len__') else xc;return[xx+math.sin(a)*rx,y,zz+math.cos(a)*rz]
    g=sheet(n,len(rs)-1,fp,b if callable(b) else one(b),flip);return g
def shell(p,cond,off):
    q=tri(p,cond);n=normals(q['pos'],q['idx']);q['pos']=q['pos']+n*off;q['nor']=n;return q
def strand(pts,w,t,b,ref,N=8,seg=6,uvx=(0.,.5)):
    P=[np.array(p,float) for p in pts];bz=lambda k:(1-k)**3*P[0]+3*(1-k)**2*k*P[1]+3*(1-k)*k*k*P[2]+k**3*P[3];ref=np.array(ref,float);V_,T,J,W,I=[],[],[],[],[]
    for i in range(N+1):
        k=i/N;q=bz(k);d=bz(min(1,k+.02))-bz(max(0,k-.02));d/=np.linalg.norm(d)+1e-9;u=np.cross(d,ref);u/=np.linalg.norm(u)+1e-9;n=np.cross(u,d);g=max(.03,math.sin(pi*min(1,k*.8+.2))**.7)
        for a in range(seg+1):
            x=a/seg*2*pi;V_.append(q+u*math.cos(x)*w*g+n*math.sin(x)*t*g);T.append((uvx[0]+(uvx[1]-uvx[0])*a/seg,.05+.9*k));j,wt=W4(b(k) if callable(b) else [(b,1.)]);J.append(j);W.append(wt)
    for i in range(N):
        for a in range(seg):x=i*(seg+1)+a;I+=[(x,x+seg+1,x+1),(x+1,x+seg+1,x+seg+2)]
    g=geo(V_,T,I,J,W);
    # make winding face outward
    c0=np.mean(V_,0);
    return g
def box(cx,cy,cz,w,h,d,b,ry=0,rz=0,ch=.25):
    P,T,I=[],[],[];cs,sn=math.cos(ry),math.sin(ry);cz_,sz=math.cos(rz),math.sin(rz)
    for ax in range(3):
        for sg in(-1,1):
            o=len(P)
            for i in range(5):
                for j in range(5):
                    a,e=(i/4*2-1),(j/4*2-1);v=[0,0,0];v[ax]=sg;v[(ax+1)%3]=a;v[(ax+2)%3]=e;v=np.array(v,float);n=np.linalg.norm(v*1.0,ord=6);v=v/n;x,y,z=v*[w/2,h/2,d/2];x,y=x*cz_-y*sz,x*sz+y*cz_;P.append([cx+x*cs+z*sn,cy+y,cz-x*sn+z*cs]);T.append((i/4*.98+.01,j/4*.98+.01))
            for i in range(4):
                for j in range(4):q=o+i*5+j;t=[(q,q+5,q+1),(q+1,q+5,q+6)];I+=t if sg>0 else[x[::-1] for x in t]
    return geo(P,T,I,[[b]*4]*len(P),[[1,0,0,0]]*len(P))
# ---------- painting helpers
def grid(H,W):y,x=np.mgrid[0:H,0:W];return(x+.5)/W,(y+.5)/H
def panel(W,H,base,trim=None,tw=.05,edges='bs',n=7,seed=1,amp=1.,line=None,pat=None,patc=None,lining=None,g=1.):
    u,v=grid(H,W);L=folds(H,W,n,seed,amp);alb=np.ones((H,W,3))*hx(base)
    d=np.full((H,W),1e9)
    if'b'in edges:d=np.minimum(d,(1-v)*H)
    if's'in edges:d=np.minimum(d,np.minimum(u,1-u)*W)
    if't'in edges:d=np.minimum(d,v*H)
    t=tw*H
    if pat:
        ph=(d-t*2.1)/(t*1.5);q=(np.where(((1-v)*H<=np.minimum(u,1-u)*W)|('s'not in edges),u*W,v*H))/(t*1.5);m=(np.abs(ph)<.5);k=pattern(q,ph,pat);alb=mix(alb,hx(patc or trim),k*m)
    if trim:alb=mix(alb,hx(trim),(d<t)&(d>t*.12));alb=mix(alb,hx(line or trim)*.55,((d>=t)&(d<t*1.12))|(d<=t*.12));alb=mix(alb,hx(line or trim),(d>t*1.38)&(d<t*1.62))
    return cloth(alb,shade(L,.42,1.04,g))
def pattern(q,p,k):
    f=q-np.floor(q)-.5
    if k=='dia':return((np.abs(f)+np.abs(p))<.36)&((np.abs(f)+np.abs(p))>.2)|((np.abs(f)+np.abs(p))<.08)
    if k=='wave':return np.abs(p-.28*np.sin(q*6.283))<.09
    if k=='key':return((np.abs(f)<.38)&(np.abs(np.abs(p)-.36)<.07))|((np.abs(np.abs(f)-.38)<.06)&(np.abs(p)<.4))|((np.abs(f)<.06)&(p>-.1)&(p<.36))
    if k=='leaf':
        a=np.abs(p-.12*np.sin(q*6.283));l=((f+.02)**2/.09+((np.abs(p)-.24)/.13)**2)<1;return(a<.045)|l
    return p*0>1
def leather(W,H,base,seed=2,n=5,strap=None):
    u,v=grid(H,W);L=.84+.08*(noise((H,W),H/7,seed)-.5)+.13*np.cos((u-.5)*6.283)-.16*np.exp(-((v-.86+.05*np.sin(u*12.6))/.018)**2)-.12*np.exp(-((v-.78+.04*np.sin(u*12.6+1))/.014)**2);alb=np.ones((H,W,3))*hx(base);return cloth(alb,shade(L,.45,1.02),np.array([.45,.42,.55]),.12)
def metal(W,H,base,rim=None,rw=.07,seed=4):
    u,v=grid(H,W);L=.55+.35*np.cos((u-.32)*5)+.12*np.cos((v-.3)*7);L+=.25*np.exp(-((u*.8+v*.35-.42)/.05)**2);alb=np.ones((H,W,3))*hx(base);d=np.minimum(np.minimum(u,1-u)*W,np.minimum(v,1-v)*H)/H
    if rim:alb=mix(alb,hx(rim),d<rw);L=np.where((d>rw)&(d<rw*1.25),L-.35,L)
    return np.clip(cloth(alb,np.clip(L,0,1),np.array([.38,.42,.6]),.0)+np.clip(L-.85,0,1)[...,None]*.9,0,1)
def hairimg(tex,stops):
    a=np.asarray(tex.convert('RGB'),float)/255;L=a@[.3,.59,.11];lo,hi=np.percentile(L,[3,99.3]);t=np.clip((L-lo)/(hi-lo+1e-6),0,1);h=np.sort(L.ravel()[::7]);rk=np.searchsorted(h,L)/len(h);t=.45*t+.55*rk**1.25;return ramp(t,stops)
def hs(d,m,l,h):return[(0,d),(.38,m),(.74,l),(1,h)]
def flatimg(c,n=16):return np.ones((n,n,3))*hx(c)
# ---------- common body
def face(c,iris,brow,skin='#f8dcc8',lash='#2a1c26',lip=None,paint=None,def_=None,browk=1.,browt=0,hl=1.,sclera=1.):
    base=c.m;sk=hx(skin);ref=np.array([.975,.89,.80])if c.sex=='m'else np.array([.975,.87,.80])
    for mat,nm in(('FaceMouth','mouth'),('EyeWhite','white'),('FaceEyeline','line'),('FaceEyelash','lash'),('FaceBrow','brow'),('EyeIris','iris'),('EyeHighlight','hl'),('Face_00_SKIN','face')):
        for p in[merge(base.get(mat))]:
            p=fixj(c,p,'head');a=np.asarray(p['tex'],float)/255;rgb,al=a[...,:3],a[...,3]
            if nm=='face':
                p=tri(p,lambda q,t:np.ones(len(q),bool));rgb=np.clip(rgb*(sk/ref),0,1)
                if paint is not None:P,Nn,Mk=raster(p,1024);rgb=paint(rgb,P,Nn)
                al=None
            elif nm=='iris':
                L=rgb@[.3,.59,.11];mx=rgb.max(-1);t=np.clip(mx*.55+L*.6,0,1);H,W=t.shape;v=np.arange(H)[:,None]/H;rgb=ramp(t,[(0,'#0c0a14'),(.18,iris[0]),(.5,iris[1]),(1,iris[2])]);
            elif nm=='brow':rgb=np.ones_like(rgb)*hx(brow)
            elif nm in('lash','line'):rgb=np.ones_like(rgb)*hx(lash) if nm=='line' else np.ones_like(rgb)*hx(lash)
            elif nm=='mouth':al=None
            elif nm=='white':al=None;rgb=rgb*sclera
            if nm=='brow' and(browk!=1 or browt):
                y=p['pos'][:,1];
                for sg in(-1,1):m=np.sign(p['pos'][:,0])==sg;cy=y[m].mean();cx=np.abs(p['pos'][m,0]).mean();p['pos'][m,1]=cy+(y[m]-cy)*browk+browt*(np.abs(p['pos'][m,0])-cx)
            if def_ is not None:p['pos']=def_(p['pos'].copy(),nm)
            c.add(p,rgb,al,face=True,line=.5 if nm=='face' else 0,mat='s'if nm=='face'else'e')
def body(c,cond,paint,size=1024):
    p=fixj(c,merge(c.m.get('Body')),'hips');q=tri(p,cond);a=np.asarray(p['tex'].resize((size,size),Image.LANCZOS),float)[...,:3]/255;P,Nn,Mk=raster(q,size);c.add(q,paint(a,P,Nn),line=.6,mat='s')
def skin(skin_,ref=(.975,.885,.80)):
    k=hx(skin_)/np.array(ref);return lambda a,P,N:np.clip(a*k,0,1)
def hair(c,src,stops,flt=None,sc=1.,off=(0,0,0),back=True,st=None,wmul=1.):
    hp=src.bones['head']['p'];T=lambda x:(x-hp)*sc+c.hd+np.array(off);used=set();ps=[]
    for p in src.get('_HAIR'):
        if('HairBack'in p['mat'])and not back:continue
        q=cp(p)
        if flt is not None:
            if not flt(q['pos']-hp,q):continue
        q['pos']=T(q['pos']);q['uv']=q['uv']%1.0000001;ps.append(q)
    par=src.bones;pre=f'H'
    names=set().union(*[set(q['jn'][q['w']>0].ravel()) for q in ps]);hj=[n for n in names if n.startswith('HairJoint')];need=set()
    for n in hj:
        while n.startswith('HairJoint'):need.add(n);n=par[n]['par']
    mp={n:f'{pre}{i}' for i,n in enumerate(sorted(need))}
    for n in sorted(need,key=lambda n:mp[n]):
        q=par[n]['par'];c.b[mp[n]]=T(par[n]['p']);c.par[mp[n]]=mp.get(q,'head')
    kids={}
    for n in need:kids.setdefault(par[n]['par'],[]).append(n)
    for n in sorted(need,key=lambda n:mp[n]):
        if par[n]['par'] in need:continue
        ch=[n]
        while kids.get(ch[-1]):ch.append(kids[ch[-1]][0])
        vs=np.concatenate([q['pos'][(np.where(q['jn']==ch[-1],q['w'],0)).sum(1)>.4] for q in ps]+[np.zeros((0,3))]);
        if not len(vs):e=c.b[mp[ch[-1]]]+[0,-.05,0]
        else:o=c.b[mp[ch[-1]]];d=np.linalg.norm(vs-o,axis=1);e=vs[d.argmax()]
        c.ch.append(dict(b=[mp[x] for x in ch],e=np.round(e,4).tolist(),s=st or .9,g=.04,d=.42,r=.012,c='head'))
    cache={}
    for q in ps:
        q['jn']=np.vectorize(lambda n:mp.get(n,n if n in c.b else 'head'),otypes=[object])(q['jn'])
    for mat in sorted(set(q['mat'] for q in ps)):
        g=merge([q for q in ps if q['mat']==mat]);tx=g['tex'];tx=tx.resize((tx.width//2,tx.height//2),Image.LANCZOS);al=None
        if'HairBack'in mat:tx=tx.resize((512,512),Image.LANCZOS)
        a=np.asarray(tx,float)[...,3]/255;c.add(g,hairimg(tx,stops),a if a.min()<.5 else None,line=.8,mat='h')
def arr(p):return p['tex']
def softn(p,it=6):
    k=np.round(p['pos']*5e3).astype(np.int64);_,iv=np.unique(k,axis=0,return_inverse=True);iv=iv.ravel();n=np.zeros((iv.max()+1,3));np.add.at(n,iv,p['nor']);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;e=iv[np.concatenate([p['idx'][:,[0,1]],p['idx'][:,[1,2]],p['idx'][:,[2,0]]])]
    for _ in range(it):
        m=n*2.;np.add.at(m,e[:,0],n[e[:,1]]);np.add.at(m,e[:,1],n[e[:,0]]);n=m/(np.linalg.norm(m,axis=1,keepdims=True)+1e-9)
    p['nor']=n[iv]
def garment(c,p,paint,size=1024,lo=None,hi=None,sh=SH,line=1.,mat='c',gam=1.):
    p=fixj(c,p);ss=2;size*=ss;tx=p['tex'].resize((size,int(size*p['tex'].height/p['tex'].width)),Image.LANCZOS);L=lum(tx);P,Nn,Mk=raster(p,tx.width,tx.height);l,h=np.percentile(L[Mk],[1.5,97]);s=shade(L,lo if lo is not None else l,hi if hi is not None else h,gam);alb=paint(P,Nn,np.ones(P.shape)*1.);im=fill(cloth(alb,s,sh),Mk);h_,w_=im.shape[:2];im=im.reshape(h_//2,2,w_//2,2,3).mean((1,3));softn(p);q=c.add(p,im,line=line,mat=mat);c.fits.append(p);c.last=q;return p
def hoodie(hood=False,waist=.17,wy=1.065,arm=1.,cut=1.045):
    p=merge(M.get('Tops'))
    if not hood:
        hj=np.vectorize(lambda n:'Hood'in n)(p['jn'])&(p['w']>.01);bad=hj.any(1);t=p['uv'][p['idx']].mean(1);xx=np.abs(p['pos'][p['idx']].mean(1)[:,0])<.21;p=keep(p,~((xx&(t[:,1]<.425)&(t[:,0]>.235)&(t[:,0]<.775))|(np.vectorize(lambda n:'HoodString'in n)(p['jn'])&(p['w']>.01)).any(1)[p['idx']].any(1)))
    if cut:p=tri(p,lambda q,t:(q[:,1]>cut)|(np.abs(q[:,0])>.2));m=(p['pos'][:,1]<cut+.012)&(np.abs(p['pos'][:,0])<.2);p['pos'][m,1]=cut+.012
    q=p['pos'];f=1-waist*np.exp(-((q[:,1]-wy)/.075)**2)*(np.abs(q[:,0])<.2);q[:,0]*=f;q[:,2]*=f
    if arm!=1.:m=np.abs(q[:,0])>.2;k=sm(.2,.34,np.abs(q[:,0]));q[:,1]=1.40+(q[:,1]-1.40)*(1+(arm-1)*k);q[:,2]=.01+(q[:,2]-.01)*(1+(arm-1)*k)
    p['nor']=normals(q,p['idx']);return p
def pants(c,col,top=None,cut=None,size=512,sh=np.array([.5,.5,.68]),wide=1.,full=1.):
    p=merge(M.get('Bottoms'))
    if full!=1.:
        # baggy trousers: swell each leg about its own axis, gathered again at the boot top
        q=p['pos'];s=np.sign(q[:,0]);k=1+(full-1)*sm(.40,.60,q[:,1])*(1-.6*sm(.78,.92,q[:,1]));cx=s*.082;q[:,0]=cx+(q[:,0]-cx)*np.where(q[:,1]<.84,k,1);q[:,2]*=k;p['nor']=normals(q,p['idx'])
    if cut:p=tri(p,lambda q,t:q[:,1]>cut)
    base=hx(col);garment(c,p,lambda P,N,a:a*base,size,sh=sh,gam=.75);c.pants=c.last;c.fits.pop()
def shoes(c,col,sole='#2a1d18',size=256):
    p=merge(c.m.get('Shoes'));b,s=hx(col),hx(sole);garment(c,p,lambda P,N,a:mix(a*b,s,P[...,1]<(.02 if c.sex=='m' else .035)),size,sh=np.array([.42,.4,.52]),gam=.8)
def boots(c,col,top=.44,cuff=None,strap=None,k=1.):
    shoes(c,col);c.fits.pop();q=keep(c.pants,c.pants['pos'][c.pants['idx']].mean(1)[:,1]>top-.02);c.pants.clear();c.pants.update(q)
    for s,sg in(('L',1),('R',-1)):
        a,b=c.b['shin'+s],c.b['foot'+s];f=c.sex=='f';r=(.058 if not f else .050)*k;Y=np.linspace(top,b[1]*.72,9);xs=np.interp(Y,[b[1],a[1]],[b[0],a[0]]);zs=np.interp(Y,[b[1],a[1]],[b[2]+.012,a[2]-.022]);kk=(Y-Y[-1])/(Y[0]-Y[-1]);R=r*(.74+.42*np.sin(np.clip(kk*1.15,0,1)*pi*.62));R[0]=r*1.18
        img=leather(256,256,col,3)
        if strap:
            u,v=grid(256,256)
            for q in(.30,.62):m=np.abs(v-q)<.035;img=mix(img,hx(strap)*(.75+.25*np.cos((u-.4)*6))[...,None],m)
        g=lathe(c,[(y,x*1.04,x*1.2) for y,x in zip(Y,R)],vb([('shin'+s,top),('shin'+s,b[1]+.09),('foot'+s,b[1]-.03)]),22,zc=zs,xc=xs);c.add(g,img)
        cf=cuff or col;g=lathe(c,[(top+.012,r*1.22,r*1.36),(top+.014,r*1.34,r*1.48),(top-.03,r*1.38,r*1.52),(top-.055,r*1.32,r*1.46),(top-.055,r*1.16,r*1.3)],'shin'+s,22,zc=zs[0],xc=xs[0]);c.add(g,leather(128,64,cf,5))
def fit(c,y,zc,h=.03,mn=0):
    P=np.concatenate([p['pos'] for p in c.fits]);P=P[(np.abs(P[:,1]-y)<h)&(np.abs(P[:,0])<.21)];a=np.arctan2(P[:,0],P[:,2]-zc);r=np.hypot(P[:,0],P[:,2]-zc);n=48;R=np.zeros(n)
    for i in range(n):
        t=-pi+(i+.5)/n*2*pi;d=np.abs(np.angle(np.exp(1j*(a-t))));m=d<.22;R[i]=r[m].max() if m.any() else 0
    R[R==0]=R[R>0].mean() if (R>0).any() else .12;k=np.array([1,2,3,2,1.])/9;R=np.maximum(np.convolve(np.r_[R[-2:],R,R[:2]],k,'valid'),mn)
    return lambda t:float(np.interp((t+pi)%(2*pi),(np.arange(-1,n+1)+.5)/n*2*pi,np.r_[R[-1],R,R[0]]))
def belt(c,y,rx,rz,h,col,buckle=None,zc=.01,b='hips',img=None,n=30):
    if c.fits:
        f=fit(c,y,zc,h*.6);pr=[(.5,-.004),(.5,.007),(.17,.0095),(-.17,.0095),(-.5,.007),(-.5,-.004)]
        def fp(u,v):
            t=-pi+u*2*pi;i=v*(len(pr)-1);k=min(int(i),len(pr)-2);q=i-k;yy=pr[k][0]*(1-q)+pr[k+1][0]*q;o=pr[k][1]*(1-q)+pr[k+1][1]*q;r=f(t)+o;return[math.sin(t)*r,y+yy*h,zc+math.cos(t)*r]
        g=sheet(44,len(pr)-1,fp,one(b));rz=(f(0)+.004)/1.06
    else:g=lathe(c,[(y+h/2,rx*.985,rz*.985),(y+h/2,rx*1.03,rz*1.03),(y,rx*1.045,rz*1.045),(y-h/2,rx*1.03,rz*1.03),(y-h/2,rx*.985,rz*.985)],b,n,zc=zc)
    c.add(g,img if img is not None else leather(512,64,col,7))
    if buckle:c.add(box(0,y,zc+rz*1.06,h*1.35,h*1.2,.018,b),metal(64,64,buckle,'#fff2c0',.12))
def coat(c,y0,y1,r0,r1,base,trim,gap=.32,K=9,Rw=3,n=11,seed=3,tw=.035,pat='dia',back=0.,zc=.0,name='ct',W=1024,H=512,flat=1.,patc=None,parent='hips',st=.35,amp=1.):
    """open-front coat skirt"""
    a0,a1=gap,2*pi-gap;ff=fit(c,y0,zc) if c.fits else None
    def fp(u,v):
        a=a0+(a1-a0)*u;k=v**.85;e=abs(math.cos(a));rx=r0[0]+(r1[0]-r0[0])*k;rz=r0[1]+(r1[1]-r0[1])*k;w=1+.035*v*math.sin(a*9+1);q=(ff(a)+.002 if ff else 0)*(1-k)**2;q0=math.hypot(math.sin(a)*r0[0],math.cos(a)*r0[1])*(1-k)**2;w*=1+(max(0,q-q0)/math.hypot(math.sin(a)*rx,math.cos(a)*rz)) if ff else 1;dip=(.05*(-math.cos(a)))*v;return[math.sin(a)*rx*w,y0+(y1-y0)*v-dip,zc+math.cos(a)*rz*w-.02*v]
    g=hang(c,name,parent,fp,K,Rw,54,12,st,.25,.35,.02,col='legs');c.add(g,panel(W,H,base,trim,tw,'bs',n,seed,amp,pat=pat,patc=patc));return g
def cape(c,y0,len_,w0,w1,base,trim,z0=-.09,span=1.15,K=6,Rw=4,name='cp',pat='key',tw=.022,parent='uchest',seed=5,n=8,W=768,H=1024,out=.10,top=.05):
    def fp(u,v):
        a=pi+(u-.5)*2*span;r=w0+(w1-w0)*v**.8;return[-math.sin(a)*r*1.0*(1),y0-len_*v+top*math.cos((u-.5)*pi)*(1-v)*.6,z0+.10+math.cos(a)*(r*.72)-out*v**1.2+.012*v*math.sin(u*30)]
    g=hang(c,name,parent,fp,K,Rw,36,16,.25,.35,.3,.02,flip=True);c.add(g,panel(W,H,base,trim,tw,'bs',n,seed,1.,pat=pat));return g
def push(c,g,off=.012,lat=.03):
    Q=np.concatenate([p['pos'] for p in c.fits]);P=g['pos'];n=g['nor'];add=np.zeros(len(P))
    for i in range(len(P)):
        d=Q-P[i];m=np.linalg.norm(d,axis=1)<.10;d=d[m]
        if not len(d):continue
        a=d@n[i];l=np.linalg.norm(d-a[:,None]*n[i],axis=1);k=a[(l<lat)&(a<.08)]
        if len(k):add[i]=max(0,k.max()+off)
    # spread along rings so that the cloth stays smooth
    k=np.round(P*1e4).astype(np.int64);e=np.concatenate([g['idx'][:,[0,1]],g['idx'][:,[1,2]],g['idx'][:,[2,0]]])
    for _ in range(5):
        s_=add.copy();c_=np.ones(len(P));np.add.at(s_,e[:,0],add[e[:,1]]);np.add.at(c_,e[:,0],1);np.add.at(s_,e[:,1],add[e[:,0]]);np.add.at(c_,e[:,1],1);add=np.maximum(s_/c_,add*.92)
    g['pos']=P+n*add[:,None];_,iv=np.unique(k,axis=0,return_inverse=True);iv=iv.ravel();m=np.zeros((iv.max()+1,3));ct=np.zeros(iv.max()+1);np.add.at(m,iv,g['pos']);np.add.at(ct,iv,1);g['pos']=(m/ct[:,None])[iv];g['nor']=normals(g['pos'],g['idx']);return g
def mantle(c,ys,rs,base,trim,n=9,seed=6,pat=None,tw=.10,b=None,gap=0.,zc=-.004,H=256,W=1024,amp=.8):
    g=lathe(c,[(y,a,d) for y,(a,d) in zip(ys,rs)],b or vb([('neck',c.y('neck')+.03),('uchest',c.y('neck')-.05),('uchest',0)]),44,gap,2*pi-gap,zc=zc);
    if c.fits and ys[-1]<c.y('neck')-.04:push(c,g)
    for i,p in enumerate(g['pos']):
        k=np.clip((abs(p[0])-.11)/.12,0,1)*.45
        if k>0:g['jn'][i]=['uchest','shL'if p[0]>0 else'shR','uchest','uchest'];g['w'][i]=[1-k,k,0,0]
    c.add(g,panel(W,H,base,trim,tw,'bs' if gap else 'b',n,seed,amp,pat=pat))
def scarf(c,col,tails=2,y=None,r=1.,len_=.62,side=1,dark=None):
    y=y or c.y('neck')+.004
    def loop(R0,th,dy,ph,sd,til):
        def fp(u,v):
            a=-pi+u*2*pi;b=v*2*pi;fo=1+.10*math.sin(a*3+ph)+.05*math.sin(a*7+b*2+ph);ry=th*1.25*fo;rr=th*.72*fo*(1+.10*math.sin(b*3+a*2+ph));rad=R0*(1+.06*math.cos(a+ph))+math.cos(b)*rr;fw=.020*math.cos(a)
            return[math.sin(a)*rad,y+dy+math.sin(b)*ry+til*math.sin(a)-.022*math.cos(a)+(.012*math.cos(a+ph)),.004+math.cos(a)*(rad*1.03)+fw]
        g=sheet(48,14,fp,lambda u,v,p:[('neck',float(sm(y-.02,y+.07,p[1]))+1e-3),('uchest',1-float(sm(y-.02,y+.07,p[1]))+1e-3)],flip=True);H,W=256,1024;u,v=grid(H,W);n=noise((H,W),90,sd)
        w=v*6.283*1.0;L=.74+.16*np.cos((v-.30)*6.283)+.16*np.sin(v*31+5*np.sin(u*9+ph)+3*n)*(.5+.5*np.sin(u*12+ph))+.10*np.sin(u*40+v*14+4*n);c.add(g,cloth(np.ones((H,W,3))*hx(col),shade(L,.42,1.02)))
    loop(.082*r,.034,.030,.4,3,.010);loop(.098*r,.036,-.012,2.6,8,-.014)
    for t in range(tails):
        x0=side*(.035+.045*t);l=len_*(1-.2*t)
        def fp(u,v,x0=x0,t=t):w=.040+.026*v;return[x0+side*.05*v+(u-.5)*2*w,y+.012-l*v,-.090-.06*math.sin(min(1,v*2)*pi/2)-.022*t+.012*math.cos((u-.5)*5)]
        g=hang(c,f'sc{t}_','uchest',fp,1,5,6,16,.12,.12,.22,.02,pin=.02,flip=True);im=panel(192,768,col,None,n=2.2,seed=11+t,amp=.9);u,v=grid(768,192);im=mix(im,hx(dark or col)*.62,(v>.93)&(np.sin(u*3.14*13)>-.2)&(v<.975));c.add(g,im)
def hoodup(c,base,trim,k=1.,point=.05,mant=True,pat=None):
    cy=c.hd[1]+.095;cz=.0;f=c.sex=='f'
    def fp(u,v):
        a=(u-.5)*2*pi*.80;s=math.sin(a);co=math.cos(a);d=v**.9*pi*.52;
        rx=(.118+.062*math.sin(min(1,v*1.5)*pi/2)-.04*max(0,v-.6)/.4)*k;ry=(.160+.05*math.sin(min(1,v*1.5)*pi/2)-.05*max(0,v-.6)/.4)*k;q=1-max(0,(v-.66)/.34)**2.2;z=.112-.30*v+(.03*co if v<.3 else 0)*(1-v/.3 if v<.3 else 0)
        drop=0 if co>-.2 else(-co-.2)*.05
        return[s*rx*q,cy+co*ry*q+point*max(0,v-.55)/.45*q*0+(-.03*v*v)-(.02*(v-.7)/.3 if v>.7 else 0),cz+z*k]
    fw=lambda u,v,p:[('head',float(np.clip((p[1]-c.y('neck')+.02)/.08,0,1))+1e-3),('uchest',float(1-np.clip((p[1]-c.y('neck')+.02)/.08,0,1)))]
    g=sheet(44,18,fp,fw,flip=True);u,v=grid(512,768);L=.8+.2*np.cos(u*31+2.5*noise((512,768),150,8))*np.exp(-((np.abs(u-.5)-.42)/.12)**2)+.10*np.cos(v*17+4*noise((512,768),130,9));alb=np.ones((512,768,3))*hx(base);alb=mix(alb,hx(trim),v<.045);alb=mix(alb,hx(trim)*.5,(v>=.045)&(v<.055));alb=mix(alb,hx(trim),(v>.07)&(v<.08));alb=mix(alb,hx(base)*.6,np.abs(u-.5)<.0035);c.add(g,cloth(alb,shade(L,.45,1.02)))
def pauldron(c,s,col,rim,k=1.,x=0.,layers=2):
    sg=1 if s=='L'else-1;a=c.b['arm'+s]
    for l in range(layers):
        def fp(u,v,l=l):t=v*pi*.5;p=u*2*pi;R=(.098-l*.006)*k;return[a[0]+sg*(x+.0+l*.035)+sg*math.sin(t)*math.cos(p)*R*1.05,a[1]+.012-l*.032+math.cos(t)*R*.74,a[2]+math.sin(t)*math.sin(p)*R*1.12]
        g=sheet(24,7,fp,lambda u,v,p,l=l:[('sh'+s,.55-l*.3),('arm'+s,.45+l*.3)],flip=sg>0);im=metal(256,128,col,None);u,v=grid(128,256);im=mix(im,hx(rim)*(.7+.4*np.cos((u-.3)*6.28))[...,None],v>.84);im=mix(im,hx(rim)*.35,(v>.81)&(v<.84));c.add(g,np.clip(im,0,1))
def beardstr(c,l,col,uvs,w=.02,t=.012,N=8):
    img=None
    for q in l:g=strand(q,w,t,'head',[0,0,1],N,uvx=uvs);g['mt']='h';yield g
# ---------- export
def pack(items,W):
    it=sorted(enumerate(items),key=lambda x:(-x[1][1],-x[1][0]));sh=[];y=0;pos={}
    for i,(w,h) in it:
        for s in sh:
            if s[2]+w<=W and h<=s[1]:pos[i]=(s[2],s[0]);s[2]+=w;break
        else:sh.append([y,h,w]);pos[i]=(0,y);y+=h
    return pos,y
def grade(a,m):
    a=np.clip(a,0,1);l=(a@[.3,.59,.11])[...,None]
    if m=='c':a=l+(a-l)*.84;return a**.80
    if m=='h':a=l+(a-l)*.90;return a**.84
    return a
def build(c,out,parts,name,W):
    uq=[];im=[];key={}
    for p in parts:
        k=id(p['img'])
        if k not in key:key[k]=len(im);im.append((p['img'],p['al']))
    PAD=4;sz=[(a.shape[1]+PAD*2,a.shape[0]+PAD*2) for a,_ in im];sc=1.
    while 1:
        s2=[(max(16,int(w*sc)),max(16,int(h*sc))) for w,h in sz]
        if max(w for w,_ in s2)<=W:
            pos,y=pack(s2,W)
            if y<=W:break
        sc*=.97
    A=np.zeros((W,W,4),np.uint8);A[...,:3]=128;mt={id(p['img']):p['mt'] for p in parts}
    for i,(a,al) in enumerate(im):
        w,h=s2[i];iw,ih=w-PAD*2,h-PAD*2;a=grade(a,mt[id(im[i][0])]);r=np.dstack([np.clip(a,0,1),al if al is not None else np.ones(a.shape[:2])]);r=Image.fromarray((r*255).astype(np.uint8),'RGBA');col=np.asarray(r.convert('RGB').resize((iw,ih),Image.LANCZOS));alp=np.asarray(r.split()[3].resize((iw,ih),Image.LANCZOS));q=np.dstack([col,alp]);q=np.pad(q,((PAD,PAD),(PAD,PAD),(0,0)),'edge');x,y0=pos[i];A[y0:y0+h,x:x+w]=q
    bn=list(c.b);bi={b:i for i,b in enumerate(bn)};P,N_,T,J,Wt,I,Fx=[],[],[],[],[],[],[];o=0;mo={}
    allm=sorted(set().union(*[p['mo'].keys() for p in parts])) if parts else[]
    for p in parts:
        i=key[id(p['img'])];x,y0=pos[i];w,h=s2[i];uv=np.clip(p['uv'],0,1)*[w-PAD*2,h-PAD*2]+[x+PAD,y0+PAD];P.append(p['pos']);N_.append(p['nor']);T.append(uv/W);J.append(np.vectorize(lambda n:bi[n])(p['jn']));Wt.append(p['w']);I.append(p['idx']+o);o+=len(p['pos']);Fx.append(np.tile([{'c':0,'s':1,'h':2,'e':3}[p['mt']],p['line']],(len(p['pos']),1)))
    P=np.concatenate(P);r=dict(P=P,N=np.concatenate(N_),T=np.concatenate(T),J=np.concatenate(J),W=np.concatenate(Wt),I=np.concatenate(I),X=np.concatenate(Fx));return A,r,sc
MORPH=['ALL_Joy','ALL_Angry','ALL_Sorrow','ALL_Surprised','ALL_Fun','EYE_Close','EYE_Joy','MTH_A','MTH_I','MTH_O']
def export(c,h):
    d=HERE+'out/';A,r,sc=build(c,d,c.parts,'b',c.sz);fA,fr,_=build(c,d,c.face,'f',1024 if c.sz>=1024 else 512)
    mo=[]
    for m in MORPH:mo.append(np.concatenate([p['mo'].get(m,np.zeros_like(p['pos'])) for p in c.face]))
    bn=list(c.b);js=dict(k=c.k,h=h,sex=c.sex,bones=[[b,(bn.index(c.par[b]) if c.par[b] else -1),*np.round(c.b[b],4).tolist()] for b in bn],ch=c.ch,**c.meta)
    pickle.dump(dict(js=js,body=r,face=fr,mo=mo),open(d+c.k+'.pkl','wb'));Image.fromarray(A).save(d+c.k+'_b.png');Image.fromarray(fA).save(d+c.k+'_f.png');print(c.k,'tris',len(r['I']),len(fr['I']),'bones',len(bn),'atlas scale',round(sc,2),flush=True)
