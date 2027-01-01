# the walkers of 2003, gone over once more: the same pictures with a few dots changed, never more than a tenth of a frame. Faces, eyes, shapes, steps and
# colours stay. What changes is the clothes: the light comes from the upper left everywhere, white cloth has a little shade, the sleeves have a line
# around them, folds run to the hem; and what was left over from cutting out is gone: black behind the arms, pale strips under the shoes, loose dots.
# The originals (v1_vb_dx7, v3_android_reboot) are only read.
# usage: python3 tools/sprite_polish.py DIR [RIEL.png]   writes syu, riel (16 frames), girl, merchant (1), ghost (4) .png; RIEL.png: what sprite_riel.py made
from PIL import Image
import numpy as np,os,sys
OUT=os.path.abspath(sys.argv[1]);RP=os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else None
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..');A3='v3_android_reboot/game/assets/';V='v1_vb_dx7/resources/final/'
def cut(bmp,png):im=Image.open(V+bmp).convert('RGB').convert('RGBA');im.putalpha(Image.open(A3+png).convert('RGBA').split()[3]);return im
W,H=55,90;near=lambda c,q,t=9:all(abs(int(a)-b)<t for a,b in zip(c,q));isin=lambda c,L,t=9:any(near(c,q,t) for q in L)
class F: # one frame: get, put, and what it was
    def __init__(s,im):s.a=np.array(im.convert('RGBA'));s.o=s.a.copy()
    def g(s,x,y):return tuple(int(v) for v in s.a[y,x,:3]) if 0<=x<W and 0<=y<H and s.a[y,x,3] else None
    def was(s,x,y):return tuple(int(v) for v in s.o[y,x,:3]) if 0<=x<W and 0<=y<H and s.o[y,x,3] else None
    def put(s,x,y,c):
        if 0<=x<W and 0<=y<H:s.a[y,x]=tuple(c)+(255,) if c else(0,0,0,0)
    def all(s,f):return[(x,y) for y in range(H) for x in range(W) if s.a[y,x,3] and s.o[y,x,3] and f(s.was(x,y),x,y)]
    def im(s):return Image.fromarray(s.a,'RGBA')
def four(x,y):return((x-1,y),(x+1,y),(x,y-1),(x,y+1))
# ---- Shurintz
def sole_syu(f,n):
    # the sole of the foot that comes forward was left pale and see-through: a sole like that of the other foot
    for x,y in f.all(lambda c,x,y:y>80 and isin(c,[(182,141,121),(170,157,144),(172,158,148),(180,142,124)],12) and n<4):
        b=f.was(x,y+1) is None
        f.put(x,y,K if b else(116,42,20) if f.was(x,y+2) is not None else(180,142,124))
WH,WS=(252,254,252),(216,210,220);SL,SB,K=(61,61,61),(92,90,92),(4,6,4);RD,RK=(148,2,4),(60,5,5);SK,SE=(244,186,124),(172,86,52)
def syu(f,n):
    white=lambda c:c and min(c)>225 and c[2]>225
    back=4<=n<8;side=n>=8
    # one tone of shade on the white tunic: along its right side, and under the strap and the belt
    w=set(f.all(lambda c,x,y:y>37 and white(c) and y<68));strap=lambda x,y:isin(f.was(x,y) or(99,99,99),[RD,RK],14);belt=lambda x,y:isin(f.was(x,y) or(9,9,9),[(122,54,58),(150,110,104)],14)
    sh=set()
    for x,y in w:
        r=1
        while(x+r,y) in w:r+=1
        l=1
        while(x-l,y) in w:l+=1
        if r==1 and l>=3 or r==2 and l>=6:sh.add((x,y))
        if not back and strap(x,y-1) and not strap(x+1,y) :sh.add((x,y))
        if belt(x,y-1):sh.add((x,y))
    # two short folds that gather at the belt
    for y in range(44,62):
        run=[x for x in range(W) if(x,y) in w and belt(x,y+1)]
        if len(run)>=5:
            for q,d in((.3,-1),(.72,1)):
                x=run[int(len(run)*q)]
                for i in range(4):
                    p=(x+d*(i//2),y-i)
                    if p in w:sh.add(p)
    for x,y in w:f.put(x,y,WS if(x,y) in sh and any(q in sh for q in four(x,y)) else WH)
    # sleeves: a line around them where there was only the black of the ground, and a little light on the left
    s=[(x,y) for x,y in f.all(lambda c,x,y:near(c,SL,3) and 44<y<62)]
    blob=[];left=set(s)
    while left:
        b=[left.pop()]
        for p in b:
            for q in four(*p):
                if q in left:left.remove(q);b.append(q)
        if len(b)>=5 and min(p[1] for p in b)>44:blob.append(b)
    for b in blob:
        B=set(b);x0=min(p[0] for p in b)
        for x,y in b:
            for q in four(x,y):
                if f.g(*q) is None:f.put(*q,K)
        ys=sorted({p[1] for p in b})
        for y in ys[1:max(2,len(ys)*2//3)]:
            row=sorted(p[0] for p in b if p[1]==y)
            if len(row)>=4:f.put(row[1],y,SB);len(row)>=7 and y<ys[len(ys)//2] and f.put(row[2],y,SB)
    # the strap is one dot dark in the middle and red at the sides; the scabbard on the back was speckled: now it is wound
    if back:
        c={(x,y) for x,y in f.all(lambda c,x,y:44<y<80 and isin(c,[RD,RK,(58,6,5)],14))}
        for y in range(47,78):
            row=sorted(x for x,yy in c if yy==y and 18<=x<=44)
            # the widest run is the scabbard
            runs=[];[runs[-1].append(x) if runs and x==runs[-1][-1]+1 else runs.append([x]) for x in row]
            runs=[r for r in runs if len(r)>=6]
            if not runs:continue
            r=max(runs,key=len)[:11]
            for i,x in enumerate(r):
                dark=i in(0,len(r)-1) or (y*2+i)%9 in(0,1) # the cord goes round and round
                c0=f.was(x,y)
                if dark!=(c0[0]<100):f.put(x,y,RK if dark else RD)
    sole_syu(f,n)
    # loose dots
    for x,y in f.all(lambda c,x,y:n in(1,3) and 50<y<54 and isin(c,[(60,5,5)],14) and not any(strap(*q) and q[1]!=y for q in four(x,y) if q[1]<50 or q[1]>53)):
        if f.was(x-1,y) is None or f.was(x+1,y) is None:f.put(x,y,None)
    for x,y in f.all(lambda c,x,y:y>40 and isin(c,[(252,250,212),(116,118,116),(76,74,76),(244,206,116),(140,74,76),(68,26,44)],4)):f.put(x,y,SK if side and y<50 else SE)
    for x,y in f.all(lambda c,x,y:side and y>62 and isin(c,[(20,54,108),(12,22,28)],5)):f.put(x,y,(20,26,108))
# ---- Riel
def sole_riel(f,n):
    for x,y in f.all(lambda c,x,y:y>80 and isin(c,[(228,195,232),(227,182,209)],8)):f.put(x,y,(116,42,20))
    for x,y in f.all(lambda c,x,y:y>77 and isin(c,[(182,141,121),(170,157,144),(151,108,89),(196,174,172)],12)):
        b=f.was(x,y+1) is None;f.put(x,y,(52,10,4) if b else(116,42,20))
R0,R1,R2,R3=(69,0,1),(84,0,1),(99,0,2),(120,0,1);robe=lambda c:c and isin(c,[R0,R1,R2,R3],5)
def riel(f,n):
    back=4<=n<8;side=n>=8;right=n>=12
    rope=lambda x,y:isin(f.was(x,y) or(9,9,9),[(252,254,252),(222,169,169)],6)
    rows=[y for y in range(56,70) if sum(rope(x,y) for x in range(W))>=6];top=max(rows) if rows else 64
    # the skirt: folds from the hem up, each a dark line with light to the right of it
    xs=[x for x in range(W) if robe(f.was(x,top+6))];a,z=min(xs),max(xs)
    for q,L in((.17,7),(.36,10),(.56,8),(.78,10)):
        x=a+(z-a)*q;hem=max((y for y in range(top+4,H) if robe(f.was(round(x),y))),default=0);lean=(q-.5)*-.55
        for i in range(1,L):
            xx=round(x+lean*i);y=hem-i
            if y>top+2 and robe(f.was(xx,y)):
                T=[R0,R1,R2,R3];k=lambda c:min(range(4),key=lambda q:abs(T[q][0]-c[0]))
                f.put(xx,y,T[max(0,k(f.was(xx,y))-(2 if i<4 else 1))])
                if 2<i<L-1 and robe(f.was(xx+1,y)):f.put(xx+1,y,T[min(3,k(f.was(xx+1,y))+1)])
    # shade from the rope
    for x in range(a,z+1):
        for y in range(top-4,top+3):
            if rope(x,y) and robe(f.was(x,y+1)) and f.was(x,y+1)[0]>90:f.put(x,y+1,R1)
    # what is left of the ground: black at the book and in the loops of the ribbon; pale strips under the shoes; white dots on the hands
    for x,y in f.all(lambda c,x,y:y>40 and max(c)<10):f.put(x,y,R0)
    sole_riel(f,n)
    for x,y in f.all(lambda c,x,y:50<y<66 and min(c)>245 and not any(rope(*q) or isin(f.was(*q) or(0,0,0),[(12,42,116)]) for q in four(x,y))):f.put(x,y,(252,214,164))
# ---- the girl
def girl(f,n):
    for x,y in f.all(lambda c,x,y:47<y<59 and max(c)<6):f.put(x,y,None)
    f.put(31,41,f.was(30,41))
    G,GD=(196,194,196),(108,106,108)
    # the bodice was lit from both sides; now from the left
    for x,y in f.all(lambda c,x,y:42<y<59 and isin(c,[WH,G],4)):
        r=next((k for k in range(1,30) if not isin(f.was(x+k,y) or(0,0,0),[WH,G],4)),0);l=next((k for k in range(1,30) if not isin(f.was(x-k,y) or(0,0,0),[WH,G],4)),0)
        if y<48:f.put(x,y,G if r<=2 and y>43 else WH)
        elif y<56 and l<=2+(y-48)//3 and isin(f.was(x,y),[G],4):f.put(x,y,WH)
        elif y>=56 and r<=3:f.put(x,y,G)
    for x,y in((24,58),(24,57),(25,56),(25,55),(31,59),(31,58),(30,57),(30,56)):f.put(x,y,G) if isin(f.was(x,y) or(0,0,0),[WH,G],4) else None
    # boots: the shade is on the right of each
    for a,z in((14,24),(29,40)):
        for y in range(65,78):
            r=[x for x in range(a,z+1) if isin(f.was(x,y) or(0,0,0),[WH,G],4)]
            if len(r)<5:continue
            for i,x in enumerate(r):
                if i in(0,1) and a>20 and y<78 and isin(f.was(x,y),[G],4) and i==1:f.put(x,y,WH)
                if i>=len(r)-2:f.put(x,y,G)
# ---- the merchant
def merchant(f,n):
    C,CS=(250,250,248),(241,208,167)
    for x,y in f.all(lambda c,x,y:near(c,(249,246,233),4) and y>40):f.put(x,y,C)
    f.put(33,30,(37,6,5));f.put(19,40,f.was(20,40)) # two loose dots
    for y in range(44,60): # the shirt: shade along the vest on the right, and folds to the belt
        r=[x for x in range(18,38) if isin(f.was(x,y) or(0,0,0),[C,(249,246,233)],5)]
        if len(r)>6:f.put(r[-1],y,CS);y>50 and f.put(r[-2],y,CS)
    for x,y in((22,44),(23,44),(24,44),(25,44),(26,44),(27,44),(28,44),(29,44),(30,44),(31,44)):f.put(x,y,CS)
    # the vest: light on the left of each half, shade on the right, a seam
    for x,y in f.all(lambda c,x,y:42<y<62 and near(c,(171,2,43),12)):
        if not near(f.was(x+1,y) or(0,0,0),(171,2,43),12):f.put(x,y,(136,2,26))
    # trousers: one fold at each knee; boots: a dark line under them, as the others have
    for x,y in((19,71),(20,71),(21,72),(22,72),(35,71),(36,71),(37,72),(38,72)):near(f.was(x,y) or(0,0,0),(49,134,43),12) and f.put(x,y,(31,89,20))
    for x,y in f.all(lambda c,x,y:y>76 and near(c,(165,59,37),8)):
        if f.was(x,y+1) is None or f.was(x+1,y) is None and x%55>20 or y>=84:f.put(x,y,(108,52,26))
# ---- the ghost
def ghost(f,n):
    for y in range(H):f.put(0,y,None)
    for y in range(78,H): # the thread that hangs at the left: what is thin and has nothing beside it
        x=next((x for x in range(W) if f.g(x,y)),99);k=next((k for k in range(1,9) if f.g(x+k,y) is None),9)
        if k<=3 and x<14:
            for q in range(k):f.put(x+q,y,None)
    # the line around it came and went, black and then nothing; now it is one thin grey line
    dark=[p for p in f.all(lambda c,x,y:max(c)<70) if any(f.was(*q) is None for q in four(*p))]
    for x,y in dark:
        if f.g(x,y):f.put(x,y,(112,112,112))
    for x,y in f.all(lambda c,x,y:max(c)>=70):
        if any(f.g(*q) is None for q in four(x,y)) and y<80:f.put(x,y,(150,150,150) if x>25 else(176,176,176))
def run(name,src,fn,k):
    o=Image.new('RGBA',(W*k,H),(0,0,0,0));R=[]
    for n in range(k):
        f=F(src.crop((W*n,0,W*n+W,H)));fn(f,n);o.paste(f.im(),(W*n,0))
        d=(np.abs(f.a.astype(int)-f.o).max(2)>6)&((f.a[...,3]>0)|(f.o[...,3]>0));R.append(f'{100*d.sum()/(f.o[...,3]>0).sum():.1f}')
    o.save(f'{OUT}/{name}.png');print(name,' '.join(R))
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    import re,base64,io
    D=Image.open(io.BytesIO(base64.b64decode(re.search(r'DOTS="data:image/webp;base64,([^"]+)',open('v4_web_3d/src/dots.js').read())[1]))).convert('RGBA')
    run('syu',cut('Map2/Syu.bmp','syu.png'),syu,16);run('riel',Image.open(RP).convert('RGBA') if RP else cut('Map1/Riel.bmp','riel.png'),riel,16)
    run('girl',Image.open(A3+'girl.png'),girl,1);run('merchant',Image.open(A3+'merchant.png'),merchant,1);run('ghost',D.crop((0,360,220,450)),ghost,4)
