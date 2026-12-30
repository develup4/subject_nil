import sys,glob,os
import numpy as np
from PIL import Image, ImageDraw
from collections import deque
R=sys.argv[1]; O=sys.argv[2]; F=R+'/v1_vb_dx7/resources/final/'
import colorsys
def load(p): return np.array(Image.open(F+p).convert('RGB')).astype(int)
def key(a,th):
    h,w=a.shape[:2]; dark=a.max(2)<=th; bg=np.zeros((h,w),bool); q=deque()
    for x in range(w):
        for y in (0,h-1):
            if dark[y,x]: bg[y,x]=1;q.append((y,x))
    for y in range(h):
        for x in (0,w-1):
            if dark[y,x] and not bg[y,x]: bg[y,x]=1;q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            Y,X=y+dy,x+dx
            if 0<=Y<h and 0<=X<w and dark[Y,X] and not bg[Y,X]: bg[Y,X]=1;q.append((Y,X))
    out=np.zeros((h,w,4),np.uint8); out[...,:3]=a; out[...,3]=np.where(bg,0,255); return out
def sheet(p,th=6):
    a=load(p); n=a.shape[1]//55
    return np.concatenate([key(a[:90,i*55:i*55+55],th) for i in range(n)],1)
def save(n,a): Image.fromarray(a).save(f'{O}/{n}.png'); print(n,a.shape)
def hsv(a):
    r=a[...,:3]/255.; mx=r.max(2); mn=r.min(2); d=mx-mn+1e-9
    h=np.where(mx==r[...,0],((r[...,1]-r[...,2])/d)%6,np.where(mx==r[...,1],(r[...,2]-r[...,0])/d+2,(r[...,0]-r[...,1])/d+4))/6
    return h,np.where(mx>0,d/(mx+1e-9),0),mx
def tint(a,mask,col,gain=1.0,gam=1.0,lift=0.):
    """map brightness of masked pixels on a ramp of colour col"""
    _,_,v=hsv(a); o=a.copy().astype(float); v=np.clip(v**gam*gain+lift,0,1.5)
    c=np.array(col)/255.
    ramp=np.where(v[...,None]<.7, c*v[...,None]/.7, c+(1-c)*np.clip((v[...,None]-.7)/.8,0,1))
    o[...,:3]=np.where(mask[...,None],np.clip(ramp,0,1)*255,o[...,:3]); return o.astype(np.uint8)
syu=sheet('Battle/Syurin.bmp'); riel=sheet('Map1/Riel.bmp'); thug=sheet('Map1/GoiHan.bmp')
save('syu',syu);save('riel',riel);save('thug',thug)
cast=key(load('Map1/RielCast.bmp')[:90,:55],6); save('rielcast',cast)
Y=np.arange(90)[:,None]
def reg(a):
    h,s,v=hsv(a); op=a[...,3]>0
    blue=(h>.52)&(h<.75)&(s>.25)&op
    return dict(hair=blue&(Y<52),pants=blue&(Y>=52),
      shirt=op&(Y>40)&(Y<68)&(v>.72)&(s<.28), sleeve=op&(Y>34)&(Y<66)&(s<.2)&(v<=.5)&(v>.12),
      red=op&(((h<.03)|(h>.95))&(s>.55)&(v>.2)&(v<.75)))
def man(name,hair,shirt,pants,sleeve=None,red=None,hg=1.9,pg=1.15):
    r=reg(syu); a=tint(syu,r['hair'],hair,hg,.8); a=tint(a,r['pants'],pants,pg); a=tint(a,r['shirt'],shirt,.78)
    if sleeve: a=tint(a,r['sleeve'],sleeve,2.0)
    if red: a=tint(a,r['red'],red,1.3)
    save(name,a); return a
man('claude',(236,190,84),(92,170,104),(196,164,116),(60,110,80),(120,80,50))
man('park',(128,78,44),(70,120,140),(110,84,62),(60,60,70),(90,60,40))
man('mael',(196,204,222),(74,72,92),(58,58,78),(40,40,52),(140,40,50),2.3)
man('father',(44,58,104),(120,42,54),(56,52,66),(40,36,44),(200,160,80),1.7)
man('kid',(40,86,190),(244,230,200),(86,124,200),(240,190,150),(240,222,190),1.5)
h,s,v=hsv(thug); op=thug[...,3]>0
robe=op&(s<.18)&(v>.1)&~((Y>28)&(Y<46)&(v>.9))
red=op&((h<.04)|(h>.94))&(s>.6)&(v<.75)
k=tint(thug,robe&(v<.8),(150,76,196),1.05); k=tint(k,red,(255,120,170),1.7); save('kisis',k)
k=tint(thug,robe&(v<.8),(92,40,44),1.05); k=tint(k,red,(255,180,70),1.6); save('mage',k)
m=key(load('Map2/MerchantFront.bmp')[:90,:55],6); g=key(load('Map2/GirlFront.bmp')[:90,:55],6)
save('merchant',m);save('girl',g)
def reg2(a):
    h,s,v=hsv(a); op=a[...,3]>0
    return dict(hair=op&(h>.52)&(h<.75)&(s>.3)&(Y<34),lip=op&(h>.52)&(h<.75)&(s>.3)&(Y>=34)&(Y<46),vest=op&((h<.03)|(h>.93))&(s>.5)&(v<.7),pants=op&(h>.22)&(h<.5)&(s>.3))
def mer(name,hair,vest,pants,lip=None,hg=1.25):
    r=reg2(m);a=tint(m,r['hair'],hair,hg,.7);a=tint(a,r['vest'],vest,1.6);a=tint(a,r['pants'],pants,1.5)
    a=tint(a,r['lip'],lip or hair,hg,.7); return a
save('oldman',mer('o',(226,226,232),(116,84,60),(92,82,74),None,1.5))
save('frank',mer('f',(70,50,42),(40,70,120),(60,60,70)))
save('man1',mer('m1',(150,92,48),(60,120,90),(110,80,60)))
save('man2',mer('m2',(60,60,66),(170,120,50),(70,80,120)))
ro=mer('r',(170,176,190),(34,44,92),(38,42,70),None,1.4)
im=Image.fromarray(ro);d=ImageDraw.Draw(im)
O_=(18,16,34,255);N=(38,48,104,255);N2=(66,84,160,255);G=(240,196,80,255);W=(240,240,246,255)
d.polygon([(8,14),(12,5),(26,1),(42,5),(47,14),(40,17),(15,17)],fill=N,outline=O_);d.line([(14,7),(26,3),(38,6)],fill=N2,width=2)
d.rectangle([12,14,42,18],fill=W,outline=O_);d.polygon([(10,19),(45,19),(40,23),(15,23)],fill=O_)
d.rectangle([24,8,30,13],fill=G,outline=O_);save('roman',np.array(im))
hg,sg,vg=hsv(g);opg=g[...,3]>0;hr=opg&(hg>.02)&(hg<.1)&(sg>.5)&(Y<44)
save('woman1',tint(g,hr,(70,52,60),1.15)); 
w2=tint(g,hr,(230,190,96),1.1);save('woman2',w2)
# ghost atlas: 0-2 front 3-5 back 6-8 left 9-11 right 12-22 attack 23-25 die 26 damage
G_='Ghost작업장/Ghost'
names=['Front1','Front2','Front3','Back1','Back2','Back3','Left1','Left2','Left3','Right1','Right2','Right3']+[f'Attack{i}' for i in range(1,12)]+['Die1','Die2','Die3','Damage']
fr=[]
for n in names:
    a=load(G_+n+'.bmp')[:90,:55]
    # border sometimes has frame noise -> kill edge
    a[:3]=0;a[-1:]=0;a[:,:1]=0;a[:,-1:]=0
    fr.append(key(a,58))
gh=np.concatenate(fr,1);save('ghost',gh)
def mul(a,c,add=(0,0,0)):
    o=a.astype(float);o[...,:3]=np.clip(o[...,:3]*np.array(c)+np.array(add),0,255);return o.astype(np.uint8)
save('ghostred',mul(gh,(1,.5,.42),(10,0,0)))
b=mul(gh,(.40,.30,.62),(6,0,14)); 
im=Image.fromarray(b);d=ImageDraw.Draw(im)
_,_,vv=hsv(gh)
arr=np.array(im)
for i in range(27):
    if i<3 or 5<i<23 or i==26:
        x0=i*55;c=vv[:,x0:x0+55];eye=(gh[:,x0:x0+55,3]>0)&(c<.52)&(Y>14)&(Y<42)
        arr[:,x0:x0+55][eye]=(255,60,70,255)
save('boss',arr)
# slime & mushroom 4 frames, drawn to match the 2003 dot shading
def blob(draws):
    fs=[]
    for f in range(4):
        fs.append(draws(f))
    return np.concatenate(fs,1)
def shade(mask,base,lx=.35,ly=.25,levels=6):
    ys,xs=np.nonzero(mask);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    out=np.zeros(mask.shape+(4,),np.uint8);yy,xx=np.mgrid[:mask.shape[0],:mask.shape[1]]
    u=(xx-x0)/(x1-x0+1)-lx;v=(yy-y0)/(y1-y0+1)-ly;d=np.sqrt(u*u+v*v)
    t=np.clip(1.15-d*1.1,0.25,1.15);t=np.round(t*levels)/levels
    c=np.array(base)/255.;t3=t[...,None]
    col=np.where(t3<.9,c*t3/.9,c+(1-c)*(t3-.9)/.4)
    out[...,:3]=np.clip(col,0,1)*255;out[...,3]=mask*255
    er=mask.copy();er[1:-1,1:-1]=mask[1:-1,1:-1]&mask[:-2,1:-1]&mask[2:,1:-1]&mask[1:-1,:-2]&mask[1:-1,2:]
    out[mask&~er]=(int(base[0]*.22),int(base[1]*.22),int(base[2]*.3),255);return out
def ell(cx,cy,rx,ry):
    yy,xx=np.mgrid[:90,:55];return ((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1
def over(a,b): a[b[...,3]>0]=b[b[...,3]>0];return a
def eyes(a,y,dx=9,col=(20,16,30,255)):
    for s_ in(-1,1):
        e=ell(27+s_*dx,y,3.6,5);a[e]=col;a[int(y)-3:int(y)-1,27+s_*dx-1:27+s_*dx+1]=(255,255,255,255)
    return a
def slime(base):
    def f(i):
        sq=[0,3,0,-3][i];cy=70+sq/2;m=ell(27,cy,23+sq*.8,18-sq)|(ell(27,cy-14+sq,8,10-sq*.5));m[89:]=False
        a=shade(m,base);a[ell(18,cy-7,4,3)]=(255,255,255,255);eyes(a,cy+1);a[int(cy)+8:int(cy)+10,24:31]=(20,16,30,255);return a
    return blob(f)
save('slime',slime((84,196,150)));save('slimeb',slime((226,120,90)))
def mush(i):
    o=[0,2,0,-1][i];stem=ell(27,70,12,19);a=shade(stem,(240,216,178),.3,.1)
    cap=ell(27,48+o,26,20)&(np.arange(90)[:,None]<56+o);c=shade(cap,(190,60,72));
    for x,y,r in((16,42,5),(33,36,6),(43,49,4),(25,51,3)):
        q=ell(x,y+o,r,r*.8)&cap;c[q]=(250,234,206,255)
    over(a,c);eyes(a,70+o*.5,5);
    for s_ in(-1,1):a[ell(27+s_*7,87,6,3)]=(120,70,40,255)
    return a
save('mush',blob(mush))
