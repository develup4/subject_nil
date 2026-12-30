import numpy as np,json,sys,os
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))+'/'
def paint(a,ink=1.,seed=0,fm=None):
    """render -> brush-and-ink illustration: heavy contour, airbrushed two-tone planes, glossy lights"""
    c,al=a[...,:3],a[...,3];H,W=al.shape;c=c/np.maximum(al,.02)[...,None]*(al>.02)[...,None];l=c@np.array([.3,.59,.11])
    # smooth planes, keep edges
    from pmap import kuwa
    ii=nd.distance_transform_edt(al<.5,return_distances=False,return_indices=True);f=c[ii[0],ii[1]];k=kuwa(f,8);fa=(fm if fm is not None else np.zeros(al.shape))[...,None];k=(k*.72+f*.28)*(1-fa*.72)+f*fa*.72;L=k@np.array([.3,.59,.11])
    # contour: silhouette plus colour breaks
    s=nd.gaussian_filter(f,(1.1,1.1,0));gx=np.sqrt((nd.sobel(s,1)**2).sum(-1)+(nd.sobel(s,0)**2).sum(-1));w=np.clip((gx-.22)/.55,0,1);den=nd.gaussian_filter(w,9);w=w*np.clip(1.25-den*3.2,.12,1);w=nd.maximum_filter(nd.gaussian_filter(w,.7),2)*.9*(1-fa[...,0]*.80)
    d=nd.distance_transform_edt(al>.5);bg=nd.gaussian_filter(np.random.RandomState(seed).randn(H,W),26);bg/=bg.std();sil=np.clip((3.1+bg*.9-d)/1.4,0,1)
    # contrast curve with deep warm shadows and creamy lights
    sat=(k.max(-1)-k.min(-1));t=np.clip((L-.02)/.95,0,1);g=np.where(t<.5,.5*(2*t)**1.32,1-.5*(2*(1-t))**1.18);g=g*(1-fa[...,0]*.75)+t*1.04*fa[...,0]*.75;g=np.where(L<.35,g*.75+t*.25,g);o=k*(g/np.maximum(L,.03))[...,None];o=np.clip(o,0,1.1)
    sh=np.clip((.46-L)/.4,0,1)[...,None];o=o*(1-sh*.30)+o*np.array([1.06,.88,.98])*sh*.30
    li=np.clip((L-.70)/.28,0,1)[...,None]**1.4;o=o+(np.array([1,.985,.93])-o)*li*.26
    # skin glows warm
    hu=np.asarray(Image.fromarray((np.clip(k,0,1)*255).astype(np.uint8)).convert('HSV')).astype(float);h=hu[...,0]/255*360;sk=np.exp(-((h-24)/13)**2)*np.clip((L-.30)*3,0,1)*np.clip(1-np.abs(hu[...,1]/255-.26)/.26,0,1);o=o*(1-.62*sk[...,None])+np.clip(o*np.array([1.02,.925,.79]),0,1)*.62*sk[...,None]
    # brush grain follows the form a little
    r=np.random.RandomState(seed+1).randn(H,W);st=nd.gaussian_filter(r,(4,1.2));st/=st.std();o=o*(1+st[...,None]*.009)
    G=(o@np.array([.3,.59,.11]))[...,None];o=G+(o-G)*1.06
    m=np.maximum(np.clip(w*ink,0,.92),sil)[...,None];o=o*(1-m)+np.array([.075,.05,.06])*m
    return np.dstack([np.clip(o,0,1),np.clip(nd.gaussian_filter((al>.5).astype(float),.6),0,1)])
def go(k):
    j=json.load(open(R+f'raw/b_{k}.json'));w,h=j['w'],j['h'];fr=[];rw=[np.frombuffer(open(R+f'raw/b_{k}_{i}.raw','rb').read(),np.uint8).reshape(h,w,4)[::-1] for i in range(j['n'])]
    fm=np.zeros((h,w))
    for q in rw[1:]:fm=np.maximum(fm,(np.abs(q.astype(int)-rw[0]).max(-1)>14)*1.)
    fm=nd.binary_opening(fm>0,iterations=2);fr_=nd.binary_dilation(fm,iterations=16);fm=np.clip(nd.gaussian_filter(nd.binary_dilation(fm,iterations=9).astype(float),6),0,1)
    for i in range(j['n']):
        a=rw[i]/255.;a=np.where(fr_[...,None],a,rw[0]/255.);fr.append(Image.fromarray((paint(a,seed=3,fm=fm)*255).astype(np.uint8),'RGBA').resize((w//2,h//2),Image.LANCZOS))
    A=np.asarray(fr[0]).astype(int);al=A[...,3]>8;ys,xs=np.where(al);bx=(max(0,xs.min()-2),max(0,ys.min()-2),min(w//2,xs.max()+3),h//2)
    # expressions as one patch around the face
    df=np.zeros(al.shape,bool)
    for f in fr[1:]:df|=np.abs(np.asarray(f).astype(int)-A).max(-1)>16
    fr[0].crop(bx).save(R+f'assets/b_{k}.webp',quality=90,method=6);m=dict(w=bx[2]-bx[0],h=bx[3]-bx[1],ox=bx[0]-w//4)
    if len(fr)>1:
        df=nd.binary_opening(df,iterations=1);ys,xs=np.where(df);p=(max(bx[0],xs.min()-3),max(bx[1],ys.min()-3),min(bx[2],xs.max()+4),min(bx[3],ys.max()+4));pw,ph=p[2]-p[0],p[3]-p[1];S=Image.new('RGBA',(pw*5,ph*((len(fr)+3)//5)))
        for i,f in enumerate(fr[1:]):S.paste(f.crop(p),(i%5*pw,i//5*ph))
        S.save(R+f'assets/f_{k}.webp',quality=90,method=6);m.update(fx=int(p[0]-bx[0]),fy=int(p[1]-bx[1]),fw=int(pw),fh=int(ph))
    json.dump({a:int(b) for a,b in m.items()},open(R+f'assets/b_{k}.json','w'));print(k,m,os.path.getsize(R+f'assets/b_{k}.webp')//1024,flush=True)
def full(k):
    j=json.load(open(R+f'raw/a_{k}.json'));w,h=j['w'],j['h'];a=np.frombuffer(open(R+f'raw/a_{k}.raw','rb').read(),np.uint8).reshape(h,w,4)[::-1]/255.;im=Image.fromarray((paint(a,seed=5)*255).astype(np.uint8),'RGBA').resize((w//2,h//2),Image.LANCZOS);A=np.asarray(im)[...,3]>8;ys,xs=np.where(A);im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)).save(R+f'assets/a_{k}.webp',quality=88,method=6)
    # the shouting close-up: hard ink over a two-colour wash
    w,h=j['fw'],j['fh'];a=np.frombuffer(open(R+f'raw/c_{k}.raw','rb').read(),np.uint8).reshape(h,w,4)[::-1]/255.;p=paint(a,1.25,seed=9);c,al=p[...,:3],p[...,3:];l=c@np.array([.3,.59,.11]);tn=np.array(j['tone']);wash=np.where((l>.62)[...,None],np.array([1,.97,.86]),np.where((l>.34)[...,None],tn*.55+np.array([1,.93,.7])*.45,tn*.62));o=c*.42+wash*.58;o=np.where((l<.16)[...,None],np.array([.07,.05,.06]),o);o=o*al+np.array([1,1,1.])*(1-al);Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).resize((w//2,h//2),Image.LANCZOS).save(R+f'assets/c_{k}.webp',quality=86,method=6);print('full',k,im.size)
if __name__=='__main__':
    for k in sys.argv[1:]:(full(k[1:]) if k[0]=='+' else go(k))
