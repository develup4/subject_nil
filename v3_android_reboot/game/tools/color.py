import sys,numpy as np
from PIL import Image,ImageFilter
from skimage.segmentation import watershed
from scipy import ndimage as nd
im=Image.open(sys.argv[1]).convert('RGB').resize((715*2,1000*2),Image.LANCZOS)
A=np.array(im).astype(float);H,W=A.shape[:2];g=A.mean(2)
sat=A.max(2)-A.min(2); yy0,xx0=np.mgrid[:H,:W]; redm=(sat>85)&(A[...,0]>120)&(xx0<2*235)&(yy0>2*350)
gs=nd.gaussian_filter(g,1.2); g2=gs.copy(); g2[redm]=235
cost=255-np.clip(g2,60,245)
cost=nd.maximum_filter(cost,3)
mk=np.zeros((H,W),int)
S={ # label:(seed points in 715x1000 space)
1:[(5,60),(60,300),(120,150),(650,200),(600,400),(100,900),(690,900),(680,600),(180,640),(500,60),(20,980),(220,240),(500,250),(650,700),(130,380),(100,560),(395,985),(620,460),(230,600),(60,640),(560,700),(520,330),(200,350),(90,520),(190,700),(200,300),(180,40),(185,85)], # bg
2:[(280,75),(330,70),(400,90),(440,110),(220,110),(230,150),(250,190),(265,220),(300,120),(360,110),(410,150),(455,170),(430,200),(440,235),(340,120),(380,130),(270,150),(210,165),(255,240),(460,130),(320,90),(350,150),(410,120),(285,250),(420,240),(300,155),(475,150),(280,190),(385,150),(240,75),(200,62),(215,66),(190,60)], # hair
3:[(340,220),(330,190),(350,240),(300,235),(385,235),(365,262),(345,205),(405,215),(318,240),(379,205),(368,195),(390,198),(380,190),(372,212),(392,212)], #face
4:[(320,330),(420,340),(330,450),(420,450),(250,400),(500,440),(200,440),(230,360),(480,390),(190,500),(300,300),(450,300),(330,490),(420,500),(250,440),(520,470),(290,420),(460,440),(160,430),(210,520)], #jacket
5:[(350,285),(372,320),(395,283),(364,340),(378,340)], #collar trim
6:[(320,600),(420,600),(300,780),(450,780),(260,820),(520,790),(340,860),(430,880),(320,540),(420,540),(500,840),(290,650),(400,700),(350,750),(240,780)], #pants
7:[(240,900),(320,910),(480,920),(550,900),(260,930),(560,870),(450,930),(220,900),(350,900)], #shoes
8:[(130,470),(140,480),(150,470),(565,470),(570,480),(550,480)], #hands
9:[(80,465),(60,465),(105,465),(33,467)], #hilt
10:[(30,600),(45,680),(70,740),(25,520),(110,680),(115,740),(125,620),(140,560),(115,780),(130,700),(100,740)], #blade
11:[(250,500),(270,460),(245,525),(275,520),(500,560),(540,510),(590,500),(620,540),(600,570),(560,540),(630,500),(575,520),(615,580),(520,540)], #sheath wrap
12:[(300,510),(420,515),(340,508)], #hem
13:[(180,365),(178,355)],
}
for k,p in S.items():
    for x,y in p:
        X,Y=int(x*2),int(y*2); mk[max(0,Y-3):Y+4,max(0,X-3):X+4]=k
mk[:3]=1;mk[-3:]=1;mk[:,:3]=1;mk[:,-3:]=1
L=watershed(cost,mk,compactness=0)
np.save('/tmp/L.npy',L)
C={2:(46,74,150),3:(255,226,204),4:(250,244,232),5:(158,30,44),6:(74,104,184),7:(142,78,44),8:(255,218,190),9:(222,176,84),10:(214,224,240),11:(150,34,44),12:(158,30,44),13:(214,224,240)}
SH={2:(22,30,86),3:(236,160,140),4:(176,170,206),5:(90,12,34),6:(38,46,118),7:(74,34,30),8:(226,150,128),9:(140,90,40),10:(120,136,176),11:(84,14,34),12:(90,12,34),13:(120,136,176)}
out=np.zeros((H,W,3));fg=L>1
yy,xx=np.mgrid[:H,:W]
soft=nd.gaussian_filter(fg.astype(float),30)
for k in C:
    m=L==k
    if not m.any():continue
    ins=nd.distance_transform_edt(m); xs=xx[m];ys=yy[m]
    # light from upper right; per-component gradient plus inner-edge occlusion
    lab,n=nd.label(m);t=np.zeros((H,W))
    bm=nd.gaussian_filter(m.astype(float),22 if k!=3 else 14);gx=nd.sobel(bm,1);gy=nd.sobel(bm,0)
    s=np.clip(.5+(-gx*.0+(-gx)*-1.0*.6*8+ (gy)*.8*8),0,1)
    lineocc=nd.gaussian_filter(np.clip((235-gs)/160,0,1),9)
    t=np.clip(s*1.0+.28-lineocc*1.7,0,1)
    t=np.clip((t-.30)*2.6+.5,0,1) # cel edge, slightly soft
    c=np.array(SH[k])*(1-t[...,None])+np.array(C[k])*t[...,None]
    if k==2:
        cx,cy=330*2,140*2;r=np.hypot((xx-cx)/1.25,yy-cy-70)
        band=np.exp(-((r-150)/16)**2)*(.55+.45*np.sin(xx*.16+yy*.03))
        c=c+band[...,None]*np.array([120,150,120])
    if k==7 or k==6: c*= (1-.18*np.clip((yy-1500)/500,0,1))[...,None]
    out[m]=c[m]
# eyes
for cx,cy in((306,205),(379,196)):
    d=np.hypot((xx/2-cx)/12,(yy/2-cy)/15)
    e=(d<1)&(np.abs(L-3)<2);a=np.clip((1-d)*6,0,1)[...,None]*.8
    ec=np.array([40,70,190])*(1-np.clip((yy/2-cy+15)/30,0,1))[...,None]+np.array([120,210,255])*np.clip((yy/2-cy+15)/30,0,1)[...,None]
    out=np.where(e[...,None],out*(1-a)+ec*a,out)
for cx,cy in((312,224),(372,222)):
    b=np.exp(-(((xx/2-cx-(-6 if cx<340 else 10))/11)**2+((yy/2-cy-6)/5)**2))*(L==3)
    out=out+b[...,None]*(np.array([255,130,130])-out)*.4
line=np.clip((228-nd.gaussian_filter(g,.6))/140,0,1)
line[redm]=0
line*=nd.gaussian_filter(fg.astype(float),1.5)>.15
lc=np.array([26,20,48])
out=out*(1-line[...,None])+lc*line[...,None]
rl=np.clip((sat-50)/90,0,1)*redm
out=out*(1-rl[...,None])+np.array([200,24,44])*rl[...,None]
fgd=nd.binary_closing(nd.binary_opening(fg,iterations=3),iterations=2)
alpha=np.maximum(nd.gaussian_filter(fgd.astype(float),1.3),np.maximum(line*(nd.gaussian_filter(fgd.astype(float),6)>.12),rl*(yy<1400)*(xx<460)))
rgba=np.dstack([np.clip(out,0,255),np.clip(alpha,0,1)*255]).astype(np.uint8)
Image.fromarray(rgba).save(sys.argv[2])
bg=Image.new('RGBA',(W,H),(70,60,110,255));bg.alpha_composite(Image.fromarray(rgba));bg.convert('RGB').resize((W//2,H//2)).save('/home/claude/work/sheets/col.png')
