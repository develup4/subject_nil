# the small guest beside "2026" in the credits: an apricot spirit with a mint sprout and a red scarf. Original art, four walking frames
from PIL import Image,ImageDraw
import base64,io
W,H=55,90;S=Image.new('RGBA',(W*4,H),(0,0,0,0))
O=(74,34,20,255);A=[(255,226,190),(250,196,146),(232,160,108),(196,116,72)]
def ell(d,b,f):d.ellipse(b,fill=f)
for n in range(4):
    im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);up=[0,2,0,2][n];y=-up
    # feet
    fl,fr=[(0,0),(-1,3),(0,0),(3,-1)][n]
    for x,l in((16,fl),(30,fr)):
        ell(d,(x,77-max(l,0),x+10,85-max(l,0)),O);ell(d,(x+1,78-max(l,0),x+9,84-max(l,0)),(150,84,48));ell(d,(x+2,78-max(l,0),x+6,81-max(l,0)),(190,116,70))
    # body, shaded in flat steps
    b=(6,38+y,49,81+y);ell(d,b,O)
    for k,(i,c) in enumerate(((1,A[3]),(2,A[2]),(4,A[1]))):ell(d,(b[0]+i,b[1]+i,b[2]-i-k,b[3]-i-k*2),c)
    ell(d,(12,43+y,30,55+y),A[0])
    # arms
    for x,l in((3,[0,2,0,-2][n]),(44,[0,-2,0,2][n])):
        ell(d,(x,60+y+l,x+8,69+y+l),O);ell(d,(x+1,61+y+l,x+7,68+y+l),A[1])
    # eyes, large and dark like the others
    for x in(17,32):
        ell(d,(x,50+y,x+7,61+y),(20,14,18));d.rectangle((x+1,51+y,x+3,54+y),fill=(255,255,255));d.point((x+5,58+y),fill=(150,150,170));d.point((x+4,59+y),fill=(150,150,170))
    for x in(12,38):d.rectangle((x,61+y,x+4,62+y),fill=(246,140,112))
    d.line((26,61+y,27,62+y),fill=O);d.line((28,62+y,29,61+y),fill=O)
    # scarf
    R,R2,R3=(150,20,34),(206,38,48),(240,92,84)
    d.polygon([(9,66+y),(46,66+y),(44,72+y),(28,75+y),(11,72+y)],fill=O);d.polygon([(10,67+y),(45,67+y),(43,71+y),(28,74+y),(12,71+y)],fill=R2);d.line((12,68+y,42,68+y),fill=R3)
    t=[0,2,3,1][n];d.polygon([(40,69+y),(47,70+y),(52,78+y-t),(46,80+y-t)],fill=O);d.polygon([(41,70+y),(46,71+y),(50,77+y-t),(46,79+y-t)],fill=R)
    # sprout
    q=[0,1,0,-1][n];d.line((27,39+y,27+q,30+y),fill=(30,92,56),width=2)
    for s in(-1,1):
        c=27+q;d.polygon([(c,31+y),(c+s*4,24+y),(c+s*12,22+y),(c+s*11,29+y),(c+s*5,32+y)],fill=(24,78,48));d.polygon([(c+s,30+y),(c+s*5,25+y),(c+s*11,23+y),(c+s*10,28+y),(c+s*5,31+y)],fill=(84,204,130));d.line((c+s*2,29+y,c+s*9,24+y),fill=(178,246,196))
    S.paste(im,(W*n,0))
b=io.BytesIO();S.save(b,'WEBP',lossless=True);p='src/dots.js';s=open(p).read();i=s.find('// the small guest');s=s[:i] if i>=0 else s.rstrip()+'\n'
open(p,'w').write(s+'// the small guest from tools/sprite_guest.py\nexport const GUEST="data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+'";\n');S.resize((W*16,H*4),0).save('/tmp/guest.png')
