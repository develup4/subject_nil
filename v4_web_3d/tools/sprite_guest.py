# the small guest beside "2026" in the credits: young Shurintz, his head taken from the 2003 walker, wearing Claude (an apricot
# spirit with a mint sprout) for a hat. Four walking frames
from PIL import Image,ImageDraw
import base64,io,re,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');p='src/dots.js';src=open(p).read()
old=Image.open(io.BytesIO(base64.b64decode(re.search(r'DOTS="data:image/webp;base64,([^"]+)',src)[1]))).convert('RGBA').crop((0,0,55,90));hd=Image.new('RGBA',(55,38),(0,0,0,0))
for y in range(38):
    for x in range(55):
        if x<(45 if y<21 else 44 if y<28 else 41 if y<33 else 39) and not(y>34 and(x<14 or x>36)):hd.putpixel((x,y),old.getpixel((x,y)))
W,H=55,90;S=Image.new('RGBA',(W*4,H),(0,0,0,0));O=(74,34,20,255);A=[(255,226,190),(250,196,146),(232,160,108),(196,116,72)];IV,IVs=(250,244,230),(214,200,180);BL,BLd,BLl=(47,95,196),(24,48,120),(110,156,236);GD=(226,184,92);LE,LEd=(120,76,48),(66,38,24)
for n in range(4):
    im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);E=lambda b,f:d.ellipse(b,fill=f);R=lambda b,f:d.rectangle(b,fill=f);up=[0,1,0,1][n];y=-up;l,r=[(0,0),(3,0),(0,0),(0,3)][n]
    for x,k in((17,l),(26,r)): # boots
        R((x,76-k,x+7,83-k),LEd);R((x+1,76-k,x+6,82-k),LE);R((x+1,79-k,x+6,79-k),(156,104,70));E((x-1,80-k,x+8,86-k),LEd);E((x,81-k,x+7,85-k),LE)
    a=[0,1,0,-1][n] # sleeves and hands
    for x,k in((9,a),(35,-a)):
        E((x,63+y+k,x+8,75+y+k),LEd);E((x+1,64+y+k,x+7,74+y+k),IV);R((x+1,70+y+k,x+7,72+y+k),LE);E((x+2,72+y+k,x+7,77+y+k),(226,150,96));E((x+3,73+y+k,x+6,76+y+k),(255,218,170))
    d.polygon([(17,62+y),(34,62+y),(38,78+y),(13,78+y)],fill=LEd);d.polygon([(18,62+y),(33,62+y),(36,77+y),(15,77+y)],fill=IV);d.polygon([(30,66+y),(33,66+y),(36,77+y),(31,77+y)],fill=IVs);R((16,75+y,35,76+y),BL);R((16,69+y,34,71+y),LE);R((24,69+y,27,71+y),GD)
    d.polygon([(15,59+y),(36,59+y),(42,67+y),(9,67+y)],fill=BLd);d.polygon([(16,60+y),(35,60+y),(40,66+y),(11,66+y)],fill=BL);d.line((11,66+y,40,66+y),fill=GD);d.line((16,61+y,33,61+y),fill=BLl);R((24,61+y,26,63+y),GD)
    im.alpha_composite(hd,(1,24+y))
    # the hat
    h=y+2-[0,1,0,1][n];b=(9,11+h,42,39+h);m=Image.new('L',(W,H),0);ImageDraw.Draw(m).rectangle((0,0,W,33+h),fill=255);t=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(t);E(b,O)
    for i,c in((1,A[3]),(2,A[2]),(4,A[1])):E((b[0]+i,b[1]+i,b[2]-i-(i>1),b[3]-i),c)
    E((14,14+h,27,22+h),A[0]);d.line((9,33+h,42,33+h),fill=O)
    for x in(17,30):
        E((x,21+h,x+4,28+h),(20,14,18));R((x+1,22+h,x+1,23+h),(255,255,255))
    for x in(13,34):R((x,28+h,x+3,29+h),(246,140,112))
    d.point([(24,28+h),(25,29+h),(26,29+h),(27,28+h)],fill=O);im.paste(t,(0,0),Image.composite(t.split()[3],Image.new('L',(W,H),0),m));d=ImageDraw.Draw(im)
    q=[0,1,0,-1][n];d.line((25,11+h,25+q,6+h),fill=(30,92,56),width=2)
    for s in(-1,1):
        c=25+q;d.polygon([(c,7+h),(c+s*4,2+h),(c+s*10,1+h),(c+s*9,6+h),(c+s*4,8+h)],fill=(24,78,48));d.polygon([(c+s,6+h),(c+s*5,3+h),(c+s*9,2+h),(c+s*8,5+h),(c+s*4,7+h)],fill=(84,204,130))
    S.paste(im,(W*n,0))
b=io.BytesIO();S.save(b,'WEBP',lossless=True);i=src.find('// the small guest');src=src[:i] if i>=0 else src.rstrip()+'\n'
open(p,'w').write(src+'// the small guest from tools/sprite_guest.py\nexport const GUEST="data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+'";\n');S.resize((W*16,H*4),0).save('/tmp/guest.png')
