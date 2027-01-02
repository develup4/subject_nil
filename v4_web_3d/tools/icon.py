# the icon of the Android app: Riel of the credits (tools/sprite_riel.py, then tools/sprite_dress.py) in whole dots on four grounds.
# usage: python3 tools/icon.py RIEL.png OUT_DIR            draws every idea and a sheet to choose from
#        python3 tools/icon.py RIEL.png android a|b|c|d    writes the chosen one into android/res
from PIL import Image,ImageDraw,ImageFilter
import math,sys,os
S=Image.open(sys.argv[1]).convert('RGBA');N=432  # adaptive icon: 108 dp at 4x; the phone shows the middle 288, a circle of 264 is always safe
front,left=S.crop((0,0,55,90)),S.crop((55*8,0,55*9,90))
up=lambda im,k:im.resize((im.width*k,im.height*k),Image.NEAREST)
def shade(im,c,r=10,a=.5,d=6):
    o=Image.new('RGBA',(N,N));m=im.split()[3].filter(ImageFilter.GaussianBlur(r)).point(lambda v:int(v*a));o.paste(Image.new('RGBA',(N,N),c),(0,d),m);o.alpha_composite(im);return o
def put(im,x,y):o=Image.new('RGBA',(N,N));o.paste(im,(int(x),int(y)),im);return o
def radial(a,b,cx=.5,cy=.5,r=.75):
    o=Image.new('RGB',(N//4,N//4));p=o.load()
    for y in range(N//4):
        for x in range(N//4):
            t=min(1,math.hypot(x/(N/4)-cx,y/(N/4)-cy)/r);p[x,y]=tuple(int(u+(v-u)*t) for u,v in zip(a,b))
    return o.resize((N,N),Image.BICUBIC).convert('RGBA')
def dots(rows,pal,k):
    o=Image.new('RGBA',(max(map(len,rows)),len(rows)))
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c in pal:o.putpixel((x,y),pal[c]+(255,))
    return up(o,k)
FL=dots(['.ww.ww.','wwwwwww','.wwyww.','wwyyyww','.wwyww.','wwwwwww','.ww.ww.'],{'w':(250,255,250),'y':(250,208,84)},5)
LF=dots(['..gg...','.gGGg..','gGGGGg.','gGGlGGg','.gGlGg.','..gGg..','...g...'],{'g':(40,128,96),'G':(92,196,148),'l':(188,244,214)},6)
def a(): # the purple rays the app has now, so whoever has it installed still finds it
    bg=radial((150,112,196),(40,22,62));d=Image.new('RGBA',(N,N));q=ImageDraw.Draw(d)
    for i in range(18):
        t=i/18*math.tau;q.polygon([(N/2,N/2),(N/2+400*math.cos(t),N/2+400*math.sin(t)),(N/2+400*math.cos(t+.17),N/2+400*math.sin(t+.17))],fill=(255,255,255,26))
    bg.alpha_composite(d);return bg,shade(put(up(front.crop((0,0,55,62)),5),N/2-5*29,92),(20,6,30))
def b(): # the mint field of the seventh chapter
    bg=radial((214,250,226),(78,176,138),.5,.35,.8);q=ImageDraw.Draw(bg)
    for i,(x,y) in enumerate([(122,118),(318,120),(100,206),(336,204),(104,282),(330,280)]):bg.alpha_composite(LF if i%3 else FL,(x-20,y-20))
    fg=shade(put(up(front.crop((0,0,55,62)),5),N/2-5*29,92),(16,84,64),10,.55)
    for x,y in[(84,322),(300,330),(140,346),(250,350)]:fg.alpha_composite(FL,(x,y))
    return bg,fg
def c(): # an empty square, the one the title and every missing name leave behind, and the girl who fills it in
    bg=radial((26,34,66),(6,8,20));q=ImageDraw.Draw(bg);r=92;q.rectangle((N/2-r,N/2-r+8,N/2+r,N/2+r+8),outline=(250,252,255),width=9)
    return bg,shade(put(up(front,3),N/2-3*29,N/2-3*46),(0,0,0),8,.6)
def e(): # from the side, looking at the light of the pendant
    bg=radial((112,236,196),(14,30,62),.32,.55,.62);g=dots(['...w...','..wGG..','.wGGGg.','wGGGGGg','.GGGGg.','..GGg..','...g...'],{'w':(240,255,250),'G':(84,232,178),'g':(24,140,110)},6)
    k=5;fg=shade(put(up(left.crop((0,0,55,62)),k),N/2-k*17,96),(4,14,30));h=put(up(g,1),104,216);gl=Image.new('RGBA',(N,N),(150,255,214,0));gl.putalpha(h.split()[3].filter(ImageFilter.GaussianBlur(20)).point(lambda v:min(255,v*3)));bg.alpha_composite(gl);fg.alpha_composite(h);return bg,fg
I={'a':a,'b':b,'c':c,'d':e}
def view(bg,fg,shape,sz):
    m=bg.copy();m.alpha_composite(fg);m=m.crop((72,72,360,360));k=Image.new('L',(1152,1152));q=ImageDraw.Draw(k);q.ellipse((0,0,1151,1151),fill=255) if shape=='o' else q.rounded_rectangle((0,0,1151,1151),radius=330,fill=255);m.putalpha(k.resize((288,288),Image.LANCZOS));return m.resize((sz,sz),Image.LANCZOS)
if sys.argv[2]=='android':
    bg,fg=I[sys.argv[3]]();R=os.path.dirname(os.path.abspath(__file__))+'/../android/res/';bg.convert('RGB').save(R+'mipmap-xxxhdpi/ic_bg.png');fg.save(R+'mipmap-xxxhdpi/ic_fg.png');view(bg,fg,'r',192).save(R+'mipmap-xxxhdpi/ic_launcher.png');view(bg,fg,'r',96).save(R+'mipmap-xhdpi/ic_launcher.png')
else:
    from PIL import ImageFont
    F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',s);O=sys.argv[2];os.makedirs(O,exist_ok=True);W=Image.new('RGB',(1080,1500),(20,26,40));q=ImageDraw.Draw(W)
    for i,(k,t) in enumerate([('a','1. 지금 배경 그대로'),('b','2. 민트 꽃밭'),('c','3. 빈 네모 □'),('d','4. 펜던트의 빛')]):
        bg,fg=I[k]();x,y=40+i%2*520,40+i//2*730;q.rounded_rectangle((x,y,x+480,y+690),radius=36,fill=(34,42,62));m=view(bg,fg,'r',400);W.paste(m,(x+40,y+36),m)
        for s,z,X in(('r',120,60),('o',120,200),('r',72,344)):m=view(bg,fg,s,z);W.paste(m,(x+X,y+474+(120-z)//2),m)
        q.text((x+240,y+644),t,font=F(34),fill=(240,244,255),anchor='mm')
    W.save(O+'/icons.png')
