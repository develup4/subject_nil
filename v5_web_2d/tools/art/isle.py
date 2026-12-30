import os
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
W,H=1040,720;k=2;w,h=W*k,H*k;r=np.random.RandomState(11)
def noise(s,o=5):
    a=np.zeros((h,w))
    for i in range(o):
        n=r.randn(max(3,int(h/(s/2**i)))+3,max(3,int(w/(s/2**i)))+3);a+=np.asarray(Image.fromarray(n.astype(np.float32)).resize((w,h),Image.BICUBIC))/2**i
    return a
Y,X=np.mgrid[0:h,0:w]/k;n=noise(240,7)
e=1.06-np.sqrt(((X-520)/430)**2+((Y-350)/290)**2)+.10*n-1.1*np.exp(-(((X-935)/60)**2+((Y-480)/52)**2));hgt=e
mt=np.exp(-(((X-250)/110)**2+((Y-200)/80)**2))*1.2+np.exp(-(((X-380)/90)**2+((Y-130)/50)**2))*.8+np.exp(-(((X-700)/120)**2+((Y-150)/50)**2))*.45
rg=1-np.abs(noise(90,6))*.9;land=e>0;z=np.clip(e,0,.35)*.5+mt*(.35+.5*np.clip(rg,0,1))*np.clip(e*3,0,1)+.02*noise(26,4)
gy,gx=np.gradient(nd.gaussian_filter(z,1.2)*150);sh=np.clip(.62+(-gx*.55-gy*.75)*.5,.15,1.5)
def L(a,b,t):return np.array(a)*(1-t[...,None])+np.array(b)*t[...,None]
c=L([.33,.50,.22],[.46,.58,.27],np.clip(.5+noise(60,4)*.3,0,1));c=np.where((e<.07)[...,None],L([.86,.78,.55],[.42,.55,.26],np.clip((e-.02)/.05,0,1)),c)
m=np.clip((mt*(.6+.5*rg)-.45)*4,0,1);c=c*(1-m[...,None])+np.array([.50,.44,.38])*m[...,None];sn=np.clip((mt*(.6+.5*rg)-.98)*6,0,1);c=c*(1-sn[...,None])+np.array([.93,.95,1.])*sn[...,None];c=c*sh[...,None]*1.12
dep=np.clip(-e*1.6,0,1);sea=L([.20,.52,.62],[.05,.17,.38],dep**.6);wv=np.sin((Y*.9+X*.18+noise(70,3)*7))*.5+.5;sea+=((wv>.93)*.10*(1-dep))[...,None];foam=np.exp(-((e+.018+.006*np.sin(X*.2))/.008)**2);sea=sea*(1-foam[...,None]*.8)+foam[...,None]*.8
a=np.where(land[...,None],c,sea);im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8));d=ImageDraw.Draw(im)
P=dict(home=(300,330),cem=(392,430),market=(560,440),plaza=(600,330),forest=(745,300),harbor=(835,455))
def road(p,q,b):
    m=((p[0]+q[0])/2+b[0],(p[1]+q[1])/2+b[1]);pt=[((1-t)**2*p[0]+2*t*(1-t)*m[0]+t*t*q[0],(1-t)**2*p[1]+2*t*(1-t)*m[1]+t*t*q[1]) for t in np.linspace(0,1,220)]
    for col,ww in(((92,70,40),13),((214,186,130),9)):
        for x,y in pt:d.ellipse([x*k-ww/2,y*k-ww/2,x*k+ww/2,y*k+ww/2],fill=col)
R=[('home','cem',(-20,24)),('cem','market',(0,34)),('market','plaza',(-28,0)),('plaza','forest',(0,-34)),('forest','harbor',(40,-10)),('market','harbor',(20,44))]
for q in R:road(P[q[0]],P[q[1]],q[2])
# trees, houses
e2=e[::1];occ=[(x,y,34) for x,y in P.values()]
road_m=np.asarray(im).astype(int);isroad=lambda x,y:np.abs(road_m[int(y*k),int(x*k)]-np.array([214,186,130])).sum()<30
T=[]
for i in range(5200):
    x,y=r.uniform(120,920),r.uniform(90,640);f=np.exp(-(((x-745)/120)**2+((y-300)/85)**2))*1.3+np.exp(-(((x-420)/70)**2+((y-300)/50)**2))*.7+np.exp(-(((x-650)/120)**2+((y-560)/40)**2))*.6+.05
    if r.rand()>f or e[int(y*k),int(x*k)]<.09 or mt[int(y*k),int(x*k)]>.42:continue
    if any((x-a)**2+(y-b)**2<(26 if (a,b)!=P['forest'] else 20)**2 for a,b,_ in occ):continue
    if any(isroad(x+i,y+j) for i in(-4,0,4) for j in(-2,2,6)):continue
    T.append((y,x))
def tree(x,y,s):
    d.ellipse([(x-s*.9)*k,(y-s*.2)*k,(x+s*1.3)*k,(y+s*.55)*k],fill=(24,48,26));g=r.randint(-14,14)
    for q,c0 in((1,(28,70,34)),(.78,(48,104,44)),(.45,(98,150,62))):d.ellipse([(x-s*q-(1-q)*s*.35)*k,(y-s*1.5-(q-1)*s*.0-s*q*.9+(1-q)*-s*.2)*k,(x+s*q-(1-q)*s*.35)*k,(y-s*1.5+s*q*1.1)*k],fill=tuple(int(np.clip(v+g,0,255)) for v in c0))
for y,x in sorted(T):tree(x,y,r.uniform(5,8.5))
def house(x,y,s,c1=(168,70,52)):
    q=lambda *p:[(a*k,b*k) for a,b in p];d.polygon(q((x-s,y),(x+s*1.5,y),(x+s*2,y+s*.35),(x-s*.4,y+s*.35)),fill=(40,54,34));d.polygon(q((x-s,y-s*.9),(x+s*.2,y-s*.9),(x+s*.2,y),(x-s,y)),fill=(232,216,180));d.polygon(q((x+s*.2,y-s*.9),(x+s,y-s*1.1),(x+s,y-s*.2),(x+s*.2,y)),fill=(176,154,126));d.polygon(q((x-s*1.15,y-s*.85),(x-s*.5,y-s*1.75),(x+s*.5,y-s*1.9),(x+s*.3,y-s*.85)),fill=c1);d.polygon(q((x+s*.3,y-s*.85),(x+s*.5,y-s*1.9),(x+s*1.12,y-s*1.02)),fill=tuple(int(v*.62) for v in c1));d.rectangle([(x-s*.65)*k,(y-s*.5)*k,(x-s*.3)*k,y*k],fill=(84,56,38))
for x,y,s in((268,316,11),):house(x,y,s,(66,92,140))
for x,y in((534,420),(590,424),(566,468),(526,458),(604,458),(578,306),(626,310),(634,346),(568,338),(646,452),(800,430),(866,436)):house(x,y,9 if x<700 else 8,[(168,70,52),(150,96,48),(120,62,60)][int(x)%3])
for i in range(9):x,y=372+i%5*11,412+i//5*14;d.rectangle([x*k,(y-7)*k,(x+5)*k,y*k],fill=(178,184,190));d.rectangle([(x+3.5)*k,(y-7)*k,(x+5)*k,y*k],fill=(112,118,130))
for y in(462,476):d.line([(848*k,y*k),(906*k,(y+4)*k)],fill=(122,86,52),width=8)
def ship(x,y,s):
    q=lambda *p:[(a*k,b*k) for a,b in p];d.polygon(q((x-s,y),(x+s,y),(x+s*.7,y+s*.45),(x-s*.7,y+s*.45)),fill=(96,60,38));d.polygon(q((x-s*.1,y-s*1.4),(x-s*.1,y-s*.1),(x+s*.8,y-s*.15)),fill=(244,238,220));d.polygon(q((x-s*.2,y-s*1.2),(x-s*.2,y-s*.1),(x-s*.8,y-s*.12)),fill=(214,204,186))
ship(930,478,15);ship(150,560,12);ship(960,180,10)
b=np.asarray(im.resize((W,H),Image.LANCZOS))/255.;b=np.clip(b+(b-nd.gaussian_filter(b,(1,1,0)))*.7,0,1);l=(b@[.3,.59,.11])[...,None];b=np.clip(l+(b-l)*1.1,0,1)
d8=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47;D=np.tile(d8,(H//4+1,W//4+1))[:H,:W,None];q=np.array([31,63,31.]);b=np.clip(np.floor(b*q+.5+D*.8)/q,0,1)
Image.fromarray((b*255).astype(np.uint8)).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','isle.webp'),quality=88,method=6)
