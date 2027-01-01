# Riel's 2003 walker (v1_vb_dx7/resources/final/Map1/Riel.bmp: front 4, back 4, left 4, right 4, each 55x90) with a few dots changed by hand:
# softer brows, a lash at the corner of each eye, two locks of hair beside the face, and at the side and the back the hair coming out from under
# the hood. Nothing is redrawn and no colour is added: every dot put down here is one of the colours already in the picture.
# usage: python3 tools/sprite_riel.py OUT.png ; prints how many dots of each frame differ
from PIL import Image
import numpy as np,os,sys
OUT=os.path.abspath(sys.argv[1]);os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..')
src=Image.open('v1_vb_dx7/resources/final/Map1/Riel.bmp').convert('RGB');al=Image.open('v3_android_reboot/game/assets/riel.png').convert('RGBA').split()[3] # the same picture, cut out
S=src.convert('RGBA');S.putalpha(al);O=S.copy()
K=(4,2,4);H0,H1,H2,H3,H4=(12,34,4),(12,66,12),(20,90,36),(68,126,76),(100,166,116);S1,S2,S3,S4,PK=(148,70,28),(204,118,68),(244,186,124),(252,214,164),(236,158,124)
C={'k':K,'0':H0,'1':H1,'2':H2,'3':H3,'4':H4,'a':S1,'b':S2,'c':S3,'d':S4,'p':PK,'e':(116,42,20)}
def put(f,x,y,c):
    if 0<=x<55 and 0<=y<90:S.putpixel((55*f+x,y),C[c]+(255,))
def art(f,x,y,rows,flip=False):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c!='.':put(f,54-(x+i) if flip else x+i,y+j,c)
def dots(f,t,i=0,j=0):
    for c,ps in t.items():
        for x,y in ps:put(f,x+i,y+j,c)
# ---- front. Where the head of each frame is, against the first
b=O.crop((0,0,55,90));ref=[(x,y) for y in range(27,39) for x in range(15,42) if b.getpixel((x,y))[:3] in((252,254,252),S4,K)];off=[]
for f in range(4):
    g=O.crop((55*f,0,55*f+55,90));off.append(max((sum(g.getpixel((x+i,y+j))==b.getpixel((x,y)) for x,y in ref if 0<=x+i<55),i,j) for i in range(-6,7) for j in range(-1,6))[1:])
LOCK=['.23','.23','023','023','034','034','023','023','022','022','012','012','.12','.12','.02','.02','.01','..0','..0']
for f in range(4):
    i,j=off[f]
    for x in range(16,26):
        for y in range(23,28): # the heavy brow, drawn down to the nose, comes off
            p=S.getpixel((55*f+x+i,y+j))[:3]
            if p==K and (y<26 or x>23):put(f,x+i,y+j,'b' if y==24 and x<21 else 'c')
    dots(f,{'e':[(18,24),(19,24),(20,24),(21,24)]},i,j)
    for x in range(31,40):
        for y in range(23,27):
            if S.getpixel((55*f+x+i,y+j))[:3]==K:put(f,x+i,y+j,'0' if x%3==0 else '1')
    dots(f,{'k':[(15,28),(16,28),(15,27),(40,28),(41,28),(41,27)],'p':[(20,37),(21,37),(34,37),(35,37)],'b':[(27,37),(28,37)]},i,j)
    art(f,14+i,26+j,LOCK);art(f,54-(44+i),26+j,LOCK,True)
# ---- back: a short fall of hair from under the hood, over the collar
def fall(f,x0,ends,top,flip=False):
    """columns of hair from top(x) down to ends[x]; the tones run in strands like those of the fringe"""
    for n,e in enumerate(ends):
        x=x0+n;t=top(x);q='223211232112231'[n%15]
        for y in range(t,e+1):
            c='0' if y==t or y>=e-1 or n in(0,len(ends)-1) else q
            if c=='3':c='4' if t+2<=y<=t+4 else '3' if y<t+9 else '2'
            if c=='2' and y>e-4:c='1'
            put(f,54-x if flip else x,y,c)
def edge(f,x,lo,hi): # the lowest dot of the hood in this column: the line of the collar is just under it
    for y in range(hi,lo,-1):
        if O.getpixel((55*f+x,y))[3] and O.getpixel((55*f+x,y))[:3] in((156,18,20),(180,38,52),(212,66,60),(252,150,156),(108,14,20)):return y
    return None
for f in range(4,8):
    xs=[x for x in range(55) if edge(f,x,30,48)];a,z=min(xs),max(xs);c=(a+z)//2;j=edge(f,c,30,48)
    E=[45,48,47,51,50,53,49,52,55,51,54,50,53,49,52,47,49,45];E=[e+j-41 for e in E];x0=c-len(E)//2+1
    fall(f,x0,E,lambda x:j-5+round(abs(x-c)**2/42))
# ---- side: one lock along the edge of the hood, and the rest behind, out from under it
for f in range(8,16):
    R=f>=12;g=(f-12) if R else f-8;F=8+g
    im=O.crop((55*f,0,55*f+55,90));P=lambda x,y:im.getpixel((54-x if R else x,y))
    lb=[y for y in range(28,48) for x in range(18,34) if P(x,y)[:3]==(180,38,52)];j=min(lb) if lb else 36
    sk=[x for x in range(8,30) if P(x,j-9)[:3] in(S3,S4)];fx=max(sk)+1
    art(f,fx-1,j-18,['23','23','234','023','023','034','034','023','023','022','.22','.12','.12','.02','.02','.01','..0','..0'],R)
    be=max(x for x in range(20,55) if P(x,j+4)[3]);E=[46,49,52,50,53,49,51,47,48,44];E=[e+j-36 for e in E]
    fall(f,be-5,E,lambda x:max(y for y in range(10,j+2) if P(x,y)[3] and P(x,y)[0]<121 and P(x,y)[1]<3)-2 if any(P(x,y)[3] for y in range(10,j+2)) else j-4,R)
S.save(OUT)
n=np.array(S).astype(int);o=np.array(O).astype(int)
for f in range(16):
    a,c=n[:,55*f:55*f+55],o[:,55*f:55*f+55];d=(a!=c).any(2)&((a[...,3]>0)|(c[...,3]>0));print(f,int(d.sum()),'of',int((c[...,3]>0).sum()),f'{100*d.sum()/(c[...,3]>0).sum():.1f}%')
