import numpy as np,json,sys,os
from PIL import Image
from scipy import ndimage as nd
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))+'/';BA=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
def go(k):
    j=json.load(open(R+f'raw/s_{k}.json'));w,h=j['w'],j['h'];n=len(j['meta']);raw=np.memmap(R+f'raw/s_{k}.raw',np.uint8,'r',shape=(n,h,w,4));q=4;W,H=w//q,h//q;fr=[]
    for i in range(n):
        a=raw[i][::-1].astype(np.float32)/255;c=a[...,:3]*a[...,3:];al=a[...,3];c=c[:H*q,:W*q].reshape(H,q,W,q,3).mean((1,3));al=al[:H*q,:W*q].reshape(H,q,W,q).mean((1,3));rgb=c/np.maximum(al,.02)[...,None];m=al>.42
        s=rgb+(rgb-nd.gaussian_filter(rgb,(.8,.8,0)))*.7;l=(s@[.3,.59,.11])[...,None];s=np.clip(l+(s-l)*1.08,0,1);s=np.clip((s-.5)*1.14+.5,0,1)
        # one-pixel ink edge
        ero=nd.binary_erosion(m);ed=m&~ero&nd.binary_dilation(ero,np.ones((3,3)));s=np.where(ed[...,None],s*.34,s);d=np.tile(BA,(H//4+1,W//4+1))[:H,:W,None];s=np.clip(s+d*.045,0,1);fr.append((s,m))
    px=np.concatenate([s[m] for s,m in fr]);px=px[np.random.RandomState(0).permutation(len(px))[:60000]];P=Image.fromarray((px[:len(px)//200*200].reshape(-1,200,3)*255).astype(np.uint8)).quantize(110,method=Image.MEDIANCUT)
    pal=np.array(P.getpalette()[:110*3]).reshape(-1,3)
    from scipy.spatial import cKDTree
    T=cKDTree(pal/255.);items=[]
    for (s,m),mt in zip(fr,j['meta']):
        ys,xs=np.where(m);
        if not len(ys):items.append((np.zeros((1,1),np.uint8),0,0,mt));continue
        y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;ix=np.zeros((H,W),np.uint8);ix[m]=T.query(s[m])[1]+1;items.append((ix[y0:y1,x0:x1],x0-W//2,y0-round(H*.86),mt))
    # shelf pack, identical frames share a slot
    order=sorted(range(n),key=lambda i:-items[i][0].shape[0]);AW=1024;x=y=sh=0;pos={};seen={}
    for i in order:
        a=items[i][0];key=a.tobytes()+bytes(a.shape[1:2][0:1]) if 0 else (a.shape,a.tobytes())
        if key in seen:pos[i]=seen[key];continue
        hh,ww=a.shape
        if x+ww>AW:x=0;y+=sh+1;sh=0
        pos[i]=seen[key]=(x,y);x+=ww+1;sh=max(sh,hh)
    A=np.zeros((y+sh,AW),np.uint8)
    for i in range(n):a=items[i][0];px,py=pos[i];A[py:py+a.shape[0],px:px+a.shape[1]]=a
    im=Image.fromarray(A,'P');im.putpalette([0,0,0]+pal.flatten().tolist());im.save(R+f'assets/s_{k}.png',transparency=0,optimize=True)
    fx={}
    for i in range(n):
        nme,d,fi=items[i][3];a=items[i][0];fx.setdefault(nme,[[] for _ in range(5)])[d].append([*pos[i],a.shape[1],a.shape[0],int(items[i][1]),int(items[i][2])])
    json.dump(fx,open(R+f'assets/s_{k}.json','w'),separators=(',',':'));print(k,n,A.shape,os.path.getsize(R+f'assets/s_{k}.png')//1024,'KB',flush=True)
for k in sys.argv[1:]:go(k)
