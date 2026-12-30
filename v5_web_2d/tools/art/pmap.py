import numpy as np,json,sys,os
from PIL import Image
from scipy import ndimage as nd
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))+'/'
def kuwa(a,r):
    """painterly smoothing that keeps edges: each pixel takes the calmest of four neighbouring patches"""
    H,W,_=a.shape;l=a@np.array([.3,.59,.11]);n=r+1;best=None;out=None
    f=lambda x,o:nd.uniform_filter(x,n,origin=o,mode='nearest')
    for oy in(-1,1):
        for ox in(-1,1):
            o=(oy*(r//2),ox*(r//2));m=f(l,o);v=f(l*l,o)-m*m;c=np.stack([f(a[...,i],o) for i in range(3)],-1)
            if best is None:best=v;out=c
            else:k=v<best;best=np.where(k,v,best);out=np.where(k[...,None],c,out)
    return out
def go(id):
    j=json.load(open(R+f'raw/{id}.json'));w,h=j['w'],j['h'];a=np.frombuffer(open(R+f'raw/{id}.rgb','rb').read(),np.uint8).reshape(h,w,4)[::-1,:,:3]/255.;d=np.frombuffer(open(R+f'raw/{id}.dep','rb').read(),np.uint8).reshape(h,w,4)[::-1].astype(int)
    y=(d[...,0]*256+d[...,1])/65535*14-2;z=(d[...,2]*256+d[...,3])/65535*36-16
    k=j['k'];W,H=round(w/k),round(h/k)
    r=np.random.RandomState(7);x0,x1,z0,z1=j['o']['rect']
    # surface detail the way period plates were painted: blades on greens, chips on stone, grain on timber
    hsv=np.asarray(Image.fromarray((a*255).astype(np.uint8)).convert('HSV')).astype(float);hu,sa,va=hsv[...,0]/255*360,hsv[...,1]/255,hsv[...,2]/255
    fl=(y<.25);gn=np.exp(-((hu-115)/42)**2)*np.clip(sa*3,0,1);st=np.clip(1-sa*3.2,0,1);wd=np.exp(-((hu-26)/20)**2)*np.clip(sa*2.4,0,1)
    n0=r.randn(h,w);bl=nd.gaussian_filter(n0,(k*1.6,k*.28));bl=np.where(np.roll(np.arange(w),0)[None]%2==0,bl,bl);bl/=bl.std();b2=nd.rotate(np.tile(nd.gaussian_filter(r.randn(512,512),(k*1.8,k*.3)),(1,1)),18,reshape=False,mode='wrap');b2=np.tile(b2,(h//512+1,w//512+1))[:h,:w];b2/=b2.std()
    sp=nd.gaussian_filter(r.randn(h,w),k*.42);sp/=sp.std();cr=nd.gaussian_filter(r.randn(h,w),k*2.2);cr/=cr.std();cr=np.exp(-(cr/.10)**2)
    gr=nd.gaussian_filter(r.randn(h,w),(k*.35,k*4));gr/=gr.std();big=nd.gaussian_filter(r.randn(h//8+1,w//8+1),5);big/=big.std();big=np.asarray(Image.fromarray(big.astype(np.float32)).resize((w,h),Image.BICUBIC))
    m=1+gn*(.16*np.maximum(bl,b2)-.10+.05*big)+st*(.055*sp-.17*cr+.05*big)+wd*(.10*gr+.03*sp-.07*cr)+(1-gn-st-wd).clip(0,1)*.04*sp
    p=np.clip(a*m[...,None].clip(.35,1.6),0,1);p=p**1.10
    im=Image.fromarray((p*255).astype(np.uint8)).resize((W,H),Image.LANCZOS);b=np.asarray(im)/255.;b=np.clip(b+(b-nd.gaussian_filter(b,(1,1,0)))*.8,0,1)
    l=(b@[.3,.59,.11])[...,None];b=np.clip(l+(b-l)*1.12,0,1);b=np.clip((b-.5)*1.16+.455,0,1)
    if id.startswith('harbor'): # SEA
        yy=np.asarray(Image.fromarray(y.astype(np.float32)).resize((W,H),Image.NEAREST));zz0=np.asarray(Image.fromarray(z.astype(np.float32)).resize((W,H),Image.NEAREST));hs=np.asarray(Image.fromarray((b*255).astype(np.uint8)).convert('HSV')).astype(float);sea=(yy<-.05)&(zz0<-1.0)
        X,Y=np.meshgrid(np.arange(W),np.arange(H));rr=np.random.RandomState(3);nn=nd.gaussian_filter(rr.randn(H,W),(5,16));nn/=nn.std();n2=nd.gaussian_filter(rr.randn(H,W),(2.2,8));n2/=n2.std();dk=np.clip(Y/300.,0,1)[...,None];dusk=id.endswith('d');c0,c1=((.10,.20,.40),(.42,.34,.48)) if dusk else ((.06,.28,.52),(.16,.52,.70));col=np.array(c0)*(1-dk)+np.array(c1)*dk;wv=np.sin(Y*.42+nn*1.9+X*.015);col=col*(1+.10*nn[...,None]*.6)+np.clip(wv-.80,0,1)[...,None]*2.0*np.array([.5,.42,.36] if dusk else [.34,.44,.46])+np.clip(n2-2.1,0,1)[...,None]*np.array([.9,.8,.6] if dusk else [.8,.9,.9]);b=np.where(nd.binary_opening(sea,iterations=1)[...,None],np.clip(col,0,1),b)
    if j['o'].get('in'):
        cx=np.linspace(x0,x1,w)[None];mw,mh=j['map']['w']/2,j['map']['h']/2;ins=((np.abs(cx)<mw+.28)|((np.abs(cx)<mw+.75)&(y>.3)))&(z<mh+.35)&(z>-mh-1.6);hole=ins&((y<-.12)|((a.min(-1)>.7)&(sa<.08)&(y<.02)&(z>-mh+.6)));HO=np.asarray(Image.fromarray(nd.binary_dilation(hole,iterations=k)).resize((W,H),Image.NEAREST));ii=nd.distance_transform_edt(HO,return_distances=False,return_indices=True);b=b[ii[0],ii[1]];ins=np.asarray(Image.fromarray(ins).resize((W,H),Image.NEAREST));ins=nd.binary_opening(ins,iterations=2);b*=ins[...,None]
    d8=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47;D=np.tile(d8,(H//4+1,W//4+1))[:H,:W,None];q=np.array([31,63,31.]);b=np.clip(np.floor(b*q+.5+D*.8)/q,0,1)
    Image.fromarray((b*255).astype(np.uint8)).save(R+f'assets/m_{id}.webp',quality=88,method=6)
    # occluder rows: anything standing above the floor, by the row its foot is in (half cells)
    ys=np.asarray(Image.fromarray(y.astype(np.float32)).resize((W,H),Image.NEAREST));zs=np.asarray(Image.fromarray(z.astype(np.float32)).resize((W,H),Image.NEAREST));q=np.clip(np.floor((zs+16)*4)+1,1,250).astype(np.uint8);q[ys<.22]=0;q=nd.median_filter(q,3);Image.fromarray(q,'L').save(R+f'assets/z_{id}.png',optimize=True)
    js=dict(id=id,W=W,H=H,r=j['o']['rect'],top=j['o']['top'],inn=j['o'].get('in',0),**j['map']);json.dump(js,open(R+f'assets/m_{id}.json','w'));print(id,W,H,os.path.getsize(R+f'assets/m_{id}.webp')//1024,os.path.getsize(R+f'assets/z_{id}.png')//1024)
if __name__=='__main__':
    for k in sys.argv[1:]:go(k)
