# the guest who joins the walkers at the end of the credits: Claude, the boy from the island. He is the 2003 walker of Shurintz
# (v1_vb_dx7/resources/final/Map2/Syu.bmp: front 4, back 4, left 4, right 4, each 55x90) in other colours: fair hair, a green tunic, cream sleeves,
# the collar for an orange scarf, no sword. The eyes, the skin, the hands, the folds and the boots are dot for dot as they were.
# On his head sits the apricot spirit with a mint sprout that young Shurintz wore in this place before him.
# ten frames of 55x114, feet on the same line as the walkers' 55x90: four of a walk, standing with a smile, the same with the eyes closed, four of a walk to the left
# usage: python3 tools/sprite_guest.py [OUT.png|-] [DIR] [dress]   with OUT.png only the guest is written there; else everything goes into src/dots.js: the five
# of DOTS, the guest, and the sideways walk of Shurintz and Riel. Riel is the one of sprite_riel.py. DIR: take the walkers that sprite_polish.py wrote there; with dress, those of
# sprite_dress.py (and a ghost.png), and the guest wears what his model wears
from PIL import Image,ImageDraw
import base64,io,re,os,sys,subprocess,tempfile
OUT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1]!='-' else None;POL=os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else None;DR=len(sys.argv)>3;RT=os.path.abspath(os.path.dirname(__file__))+'/sprite_riel.py'
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..');V='v1_vb_dx7/resources/final/';A3='v3_android_reboot/game/assets/'
def cut(bmp,png):im=Image.open(V+bmp).convert('RGB').convert('RGBA');im.putalpha(Image.open(A3+png).convert('RGBA').split()[3]);return im
SYU=Image.open(POL+'/syu.png') if POL and not DR else cut('Map2/Syu.bmp','syu.png')
if DR:sys.path.insert(0,os.path.dirname(RT));from sprite_dress import syu_d,F
W,H,HT=55,90,24;S=Image.new('RGBA',(W*10,H+HT),(0,0,0,0))
near=lambda c,L,t=14:any(abs(c[0]-q[0])<t and abs(c[1]-q[1])<t and abs(c[2]-q[2])<t for q in L)
HAIR=[((12,2,84),(184,130,50)),((0,12,48),(156,104,38)),((4,14,52),(156,104,38)),((21,52,105),(232,184,86)),((4,38,76),(206,152,64)),((84,114,180),(255,234,154)),((92,106,164),(252,222,130)),((4,4,4),(108,66,24)),((20,26,108),(184,130,50)),((60,74,140),(232,184,86))]
LEG=[((20,26,108),(70,54,36)),((60,74,140),(132,106,70)),((84,114,180),(176,148,106)),((21,52,105),(70,54,36)),((12,2,84),(70,54,36))]
BELT=[((120,55,57),(104,62,36)),((148,110,100),(158,108,62))]
SWORD=[(60,2,4),(148,2,4),(212,146,42),(239,183,58),(212,146,14),(114,73,75),(180,142,124),(172,158,148),(204,170,140),(108,103,90),(103,108,90)]
SC=[(140,70,24),(204,114,44),(236,154,76),(250,190,120)];GREEN=(56,164,108);CREAM,CR2=(244,234,214),(198,170,138);M=(172,86,52)
to=lambda c,T:min(T,key=lambda q:sum((a-b)**2 for a,b in zip(c,q[0])))[1]
def body(f,kind=''):
    o=SYU.crop((W*f,0,W*f+W,H));side=f>=8;g=lambda x,y:o.getpixel((x,y)) if 0<=x<W and 0<=y<H else (0,0,0,0)
    dy=0 if f%2==0 else(2 if side else 1);chin=37+dy if side else 38+dy
    if f in(0,2): # one leg stands in front of the scabbard; its pair shows how it goes
        for y in range(66,H):
            for x in range(0,25):o.putpixel((x,y),g(50-x,y))
    blade=lambda x,y:g(x,y)[3] and (side or y<79) and near(g(x,y)[:3],SWORD,9) and not(near(g(x,y)[:3],[(60,2,4)],9) and y>=72+dy and not(x>=36 if side else x<11 and f%2))
    tip={(x,y) for y in range(62,H) for x in range(W) if g(x,y)[3] and (x>=35 and y<80 if side else x<(11 if f==1 else 14) and f%2) and near(g(x,y)[:3],[(60,62,60),(60,2,4),(108,103,90)]+([(52,10,4),(84,2,12)] if x<11 else []),12)}
    cutp={(x,y) for y in range(H) for x in range(W) if blade(x,y)}|({q for q in tip if not side or q[1]<79 and q[0]>=(35 if f%2==0 else 43)})
    im=Image.new('RGBA',(W,H),(0,0,0,0));put=lambda x,y,c:im.putpixel((x,y),tuple(c)+(255,)) if 0<=x<W and 0<=y<H else None
    ok=lambda x,y:g(x,y)[3] and (x,y) not in cutp
    for y in range(H):
        for x in range(W):
            X,Y=x,y
            if not g(x,y)[3]:continue
            if (x,y) in cutp: # the strap: what it crosses goes on under it
                p=next(((x-k,y-k) for k in range(1,5) if ok(x-k,y-k)),None);q=next(((x+k,y+k) for k in range(1,5) if ok(x+k,y+k)),None)
                if not p or not q:continue
                X,Y=p if near(g(*p)[:3],[(252,254,252)],6) else q
            c=g(X,Y)[:3]
            if DR:put(x,y,c);continue
            eye=(14<=x<=22 and 25+dy<=y<=35+dy) if side else (12<=x<=21 or 28<=x<=38) and 27+dy<=y<=36+dy
            if near(c,[(216,210,220)],3) and y>=chin:c=(40,128,86)
            elif near(c,[(92,90,92)],3) and y>=chin:c=(252,248,236)
            elif y<chin:
                if c[2]>c[0]+20:c=to(c,HAIR)
                elif y>33 and near(c,[(61,61,61)],8):c=SC[2]
                elif not side and y>35 and (x<11 or x>38) and min(c)>225:c=GREEN
                elif max(c)<16 and not eye:c=HAIR[7][1]
            elif max(c)<16 or near(c,[(61,61,61)],6): # the dark shirt: its collar is the scarf now, its sleeves are cream
                if y<(47 if side else 50)+dy and (16<=x<=34):c=SC[1] if max(c)<16 else SC[2]
                elif near(c,[(61,61,61)],6):c=CREAM
                elif side and y<62 or POL and y<64:c=CR2 if side and not POL else(132,92,56)
            elif near(c,[(252,254,252),(241,240,242)],8) and y<66:c=GREEN
            elif near(c,[q[0] for q in BELT],9) and y<62:c=to(c,BELT)
            elif c[2]>c[0]+20:c=to(c,LEG)
            put(x,y,c)
    if DR: # in the clothes of his model, then the hair and the legs in his colours
        q=F(im);syu_d(q,f,True);im=q.im();px=im.load()
        for y in range(H):
            for x in range(W):
                if not px[x,y][3]:continue
                c=px[x,y][:3];eye=(14<=x<=22 and 25+dy<=y<=35+dy) if side else(12<=x<=21 or 28<=x<=38) and 27+dy<=y<=36+dy
                if c[1]>c[2]+8:continue
                if y<chin+1 and c[2]>c[0]+20:put(x,y,to(c,HAIR))
                elif y<chin and max(c)<16 and not eye:put(x,y,HAIR[7][1])
                elif y<chin+3 and near(c,[(61,61,61),(4,4,4)],8) and not eye:put(x,y,(140,70,24))
                elif y>=chin and c[2]>c[0]+20:put(x,y,to(c,LEG))
    # the sleeves had no line around them on black; give the pale ones a shade where they end
    for y in range(40,66) if not DR else():
        for x in range(1,W-1):
            if im.getpixel((x,y))[:3]==CREAM and im.getpixel((x,y))[3] and (not im.getpixel((x+1,y))[3] or not im.getpixel((x,y+1))[3]):put(x,y,CR2)
    # one end of the scarf
    k=[0,1,0,-1][f%4]
    T=['OOO...','OyyO..','OoyyO.','.OoyO.','.OoyO.','.OoyyO','..OoyO','..OoyO','..OooO','...OO.'] if not side else ['OOOOO......','yyyyyOOO...','oooyyyyyOO.','OOOoooyyyyO','...OOOoooO.','......OOO..']
    for j,r in enumerate(T if not DR else()):
        for i,z in enumerate(r):
            if z!='.':put((32 if not side else 33)+i+(k if not side and j>5 else 0),(41 if not side else 38)+j+dy+(k if side and i>6 else 0),{'O':SC[0],'o':SC[1],'y':SC[2]}[z])
    if kind: # the smile
        for x,y in((22,35),(28,35)):put(x,y,M)
        for x in range(23,28):put(x,36,M)
        if kind=='shut':
            for x0,fl in((13,0),(28,1)):
                for y in range(27,36):
                    for x in range(x0,x0+(9 if not fl else 11)):
                        c=im.getpixel((x,y))[:3]
                        if max(c)<16 or min(c)>225:put(x,y,(252,214,164) if y>29 else(244,186,124))
                x1=x0+(0 if not fl else 1)
                for i,y in enumerate((33,32,31,31,31,31,32,33)):put(x1+i,y,(4,6,4));put(x1+i,y+1,(4,6,4)) if i in(1,6) else None
    return im,dy
def hat(big,h,side,w):
    K=(74,34,20);t=Image.new('RGBA',big.size,(0,0,0,0));d=ImageDraw.Draw(t);E=lambda b,f:d.ellipse(b,fill=f);c=27;b=(10,8+h,43,36+h) if not side else(9,8+h,42,36+h);E(b,K)
    for i,k in((1,(196,116,72)),(2,(232,160,108)),(4,(250,196,146))):E((b[0]+i,b[1]+i,b[2]-i-(i>1),b[3]-i),k)
    E((b[0]+5,11+h,b[0]+18,19+h),(255,226,190))
    for x,r in((18,4),(31,4)) if not side else((11,3),(22,4)):E((x,18+h,x+r,25+h),(20,14,18));d.rectangle((x+1,19+h,x+1,20+h),fill=(255,255,255))
    for x in(14,35) if not side else(26,):d.rectangle((x,25+h,x+3,26+h),fill=(246,140,112))
    d.line((26,26+h,27,26+h) if not side else(17,26+h,18,26+h),fill=K)
    fr=[29,29,30,31,31,32,32,31,30,31,32,32,32,31,30,29,30,31,32,32,32,31,30,31,32,32,32,31,31,31,30,29,29,29]
    for i,x in enumerate(range(b[0],b[2]+1)):
        e=fr[i]+h
        if t.getpixel((x,e))[3]:t.putpixel((x,e),K+(255,))
        for y in range(e+1,H+HT):t.putpixel((x,y),(0,0,0,0))
    big.alpha_composite(t);d=ImageDraw.Draw(big);d.line((26,8+h,26+w,4+h),fill=(30,92,56),width=2)
    for s in(-1,1):
        x=26+w;v=-1+h;d.polygon([(x,6+v),(x+s*4,2+v),(x+s*10,1+v),(x+s*9,6+v),(x+s*4,8+v)],fill=(24,78,48));d.polygon([(x+s,6+v),(x+s*5,3+v),(x+s*9,2+v),(x+s*8,5+v),(x+s*4,7+v)],fill=(84,204,130))
for n,(f,kind) in enumerate([(0,''),(1,''),(2,''),(3,''),(0,'open'),(0,'shut'),(8,''),(9,''),(10,''),(11,'')]):
    im,dy=body(f,kind);big=Image.new('RGBA',(W,H+HT),(0,0,0,0));big.paste(im,(2,HT));hat(big,dy,f>=8,[0,1,0,-1][f%4] if f<8 else[1,2,1,2][f%4]);S.paste(big,(W*n,0))
if OUT:S.save(OUT)
else:
    t=tempfile.mkdtemp()+'/riel.png'
    if not POL:subprocess.run([sys.executable,RT,t],check=True,stdout=subprocess.DEVNULL)
    RIEL=Image.open(POL+'/riel.png' if POL else t).convert('RGBA')
    if DR:SYU=Image.open(POL+'/syu.png').convert('RGBA') # Claude is made from the old one, the game takes the one in new clothes
    K=Image.new('RGBA',(W*4,H*2),(0,0,0,0));K.paste(SYU.crop((W*12,0,W*16,H)),(0,0));K.paste(RIEL.crop((W*12,0,W*16,H)),(0,H))
    def url(im):b=io.BytesIO();im.save(b,'WEBP',lossless=True);return'"data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+'"'
    p='v4_web_3d/src/dots.js';src=open(p).read();m=re.search(r'export const DOTS="data:image/webp;base64,([^"]+)"',src);D=Image.open(io.BytesIO(base64.b64decode(m[1]))).convert('RGBA');was=D.copy()
    D.paste(RIEL.crop((0,0,W*4,H)),(0,H))
    if POL:
        D.paste(SYU.crop((0,0,W*4,H)),(0,0));D.paste(Image.open(POL+'/ghost.png'),(0,H*4))
        for r,n in((2,'girl'),(3,'merchant')):[D.paste(Image.open(f'{POL}/{n}.png'),(W*i,H*r)) for i in range(4)]
    if D.tobytes()!=was.tobytes():src=src.replace(m[0],'export const DOTS='+url(D))
    i=src.find('// the small guest');src=src[:i] if i>=0 else src.rstrip()+'\n';open(p,'w').write(src+'// the small guest, and two walkers going to the right, from tools/sprite_guest.py\nexport const GUEST='+url(S)+';\nexport const WALK='+url(K)+';\n')
