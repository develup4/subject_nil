import sys,os;HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,HERE)
from bake import *
def neckline(P,w=.055,y=1.44,d=.22):
    """V opening on the chest: signed distance to its edge"""
    return (np.abs(P[...,0])-w*np.clip((P[...,1]-(y-d))/d,0,1))
def syu():
    c=C('syu','m',2048);IV,BL,NV,CR,GD=map(hx,('#f3efe6','#2f5fc4','#26314f','#b3222f','#d8b25a'))
    face(c,('#10306a','#2f74d8','#9fe0ff'),'#1c2c56','#f9dfcd',browk=1.15,browt=.10)
    hair(c,M,hs('#0e1a3e','#213f8a','#3f6cc4','#a9ccff'),st=.8)
    body(c,lambda q,t:((q[:,1]>1.42)&(np.abs(q[:,0])<.09)&(q[:,1]<1.56))|(np.abs(q[:,0])>.57),lambda a,P,N:np.where((np.abs(P[...,0])>.5)[...,None],cloth(np.ones_like(a)*hx('#2b2f42'),shade(a@[.3,.59,.11],.62,.95),np.array([.45,.45,.6]),.1),a*hx('#f9dfcd')/np.array([.975,.885,.8])),512)
    p=hoodie()
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*IV;fr=z>.0;e=neckline(P,.062,1.45,.40)
        r=mix(r,NV,fr&(e<0)&(ax<.1));r=mix(r,BL,fr&(e>=0)&(e<.016)&(y>1.03)&(ax<.12));r=mix(r,GD,fr&(e>=.020)&(e<.0235)&(y>1.03)&(ax<.12))
        for b,w,cc in((.592,.013,BL),(.572,.0022,GD),(.552,.0035,BL)):r=mix(r,cc,(np.abs(ax-b)<w))
        r=mix(r,IV*.78,(np.abs(ax-.165)<.0018)&(y>1.2));r=mix(r,BL,(np.abs(y-1.335)<.0045)&(z<0)&(ax<.15));q=(x+.02)*.66+(y-1.24)*.75;s_=(ax<.17)&(y>1.08);r=mix(r,hx('#5a3a26'),(np.abs(q)<.013)&s_);r=mix(r,hx('#2c1a12'),(np.abs(np.abs(q)-.0135)<.0016)&s_);r=mix(r,hx('#8a6242'),(np.abs(np.abs(q)-.0095)<.0009)&s_);return r
    garment(c,p,paint,1024)
    pants(c,'#33436e',cut=.43);boots(c,'#5a3a26',.45,'#6b4730','#38231a')
    coat(c,1.085,.47,(.128,.112),(.27,.25),'#f3efe6','#2f5fc4',.30,K=10,Rw=3,pat='dia',patc='#7ea2e6',n=10)
    u,v=grid(96,768);bi=cloth(np.ones((96,768,3))*CR,shade(.8+.2*np.cos(v*16+2*np.sin(u*25)),.5,1.02));bi=mix(bi,GD,np.abs(np.abs(v-.5)-.40)<.035);belt(c,1.075,.130,.114,.068,'',None,img=bi)
    for i,(l,x) in enumerate(((.34,.075),(.27,.105))):
        fp=lambda u,v,x=x,l=l:[x+(u-.5)*2*(.020+.014*v)+.02*v,1.06-l*v,.140+.05*v];g=hang(c,f'sa{i}_','hips',fp,1,3,4,8,.2,.35,.3,.02,col='legs');c.add(g,panel(96,384,'#b3222f','#d8b25a',.03,'b',2,20+i))
    c.add(box(.088,1.072,.128,.052,.056,.034,'hips'),cloth(np.ones((64,64,3))*CR,np.ones((64,64))*.8))
    scarf(c,'#c02634',2,len_=.72,dark='#d8b25a');export(c,.955)
def riel():
    c=C('riel','f',2048);WN,GD=hx('#8a1c36'),hx('#e0b860')
    face(c,('#0c4030','#22a878','#a8ffd8'),'#1f5a48','#fbe4d8',lash='#2a1420',browt=.12)
    hair(c,N,hs('#0d3a30','#1f7a62','#49b392','#c4ffe6'),flt=lambda q,p:not('HAIR_02'in p['mat']),st=.5)
    body(c,lambda q,t:((q[:,1]>1.32)&(np.abs(q[:,0])<.08)&(q[:,1]<1.44))|(np.abs(q[:,0])>.50)|(q[:,1]<.82),lambda a,P,N:np.where((P[...,1]<.9)[...,None],cloth(np.ones_like(a)*hx('#3a1a26'),shade(a@[.3,.59,.11],.62,.95)),np.clip(a*hx('#fbe4d8')/np.array([.975,.87,.8]),0,1)),512)
    p=merge(F.get('Tops'));p=tri(p,lambda q,t:~((q[:,1]<1.02)&(q[:,1]>.6)&(np.abs(q[:,0])<.4)&(t[:,1]>.52)))
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*WN;r=mix(r,hx('#3a1424'),(z>0)&(ax<.05)&(y<1.33));r=mix(r,GD,(z>0)&(np.abs(ax-.053)<.004)&(y<1.33));r=mix(r,GD,(ax>.548));r=mix(r,GD,np.abs(ax-.485)<.004);r=mix(r,GD,(y>1.378));q=(y-1.02)/.05;r=mix(r,GD,(z>0)&(ax<.04)&(((np.abs(q-np.floor(q)-.5)+ax/.05))<.34));return r
    garment(c,p,paint,1024)
    def fp(u,v):a=u*2*pi;k=v**.75;w=1+.05*v*math.sin(a*11);return[math.sin(a)*(.098+.245*k)*w,1.045-.985*v,.012+math.cos(a)*(.088+.235*k)*w]
    g=hang(c,'dr','hips',fp,10,4,72,18,.45,.2,.4,.02,wrap=True,col='legs');im=panel(1536,1024,'#8a1c36','#e0b860',.035,'b',15,31,1.,pat='leaf');u,v=grid(1024,1536);f=np.minimum(u,1-u);im2=panel(1536,1024,'#3a1424','#e0b860',.035,'b',22,33,.7,pat='dia');im=mix(im,im2,f<.055);im=mix(im,hx('#e0b860'),np.abs(f-.058)<.0035);c.add(g,im)
    belt(c,1.05,.100,.090,.05,'#5a1a2a','#e0b860',.012);shoes(c,'#3a1a20')
    y=c.y('neck');cape(c,y-.035,.98,.135,.33,'#8a1c36','#e0b860',pat='leaf',K=7,span=1.35,n=10)
    mantle(c,(y+.035,y+.0,y-.045,y-.11,y-.175),((.066,.066),(.088,.084),(.155,.125),(.200,.160),(.222,.180)),'#8a1c36','#e0b860',pat='dia',tw=.12,gap=.0)
    hoodup(c,'#8a1c36','#e0b860',1.0);c.add(box(0,y-.055,.128,.042,.052,.022,'uchest'),metal(64,64,'#48e0a8','#e0b860',.16));export(c,1.0)
def kisis():
    c=C('kisis','f',2048);PU,DK,GD,PK=map(hx,('#6a3fc0','#2a2040','#f2c84a','#ff7fae'))
    face(c,('#3a1470','#9a48e8','#ffc0ff'),'#c0507c','#fde2d4',lash='#3a1830',browt=.16)
    hair(c,F,hs('#8a2858','#e8649a','#ff9cc0','#fff0f6'),flt=lambda q,p:not(q[:,1].max()>.236)and not('HAIR_02'in p['mat']),st=.55)
    def pt(a,P,N):
        x,y=np.abs(P[...,0]),P[...,1];s=np.clip(a*hx('#fde2d4')/np.array([.975,.87,.8]),0,1);k=cloth(np.ones_like(a)*DK,shade(a@[.3,.59,.11],.62,.95),np.array([.5,.45,.65]),.14);s=np.where(((y<.66)&(x<.3))[...,None],k,s);s=mix(s,PU,(np.abs(y-.655)<.012)&(x<.3));s=mix(s,GD,(np.abs(y-.638)<.003)&(x<.3));return np.where((x>.42)[...,None]&(x<.62)[...,None],k,s)
    body(c,lambda q,t:((q[:,1]>1.30)&(q[:,1]<1.44)&(np.abs(q[:,0])<.09))|(np.abs(q[:,0])>.30)|(q[:,1]<.86),pt,1024)
    p=merge(F.get('Tops'));p=tri(p,lambda q,t:np.abs(q[:,0])<.335);q=p['pos'];m=(q[:,1]<1.0)&(np.abs(q[:,0])<.3);q[m,1]=1.0-(1.0-q[m,1])*.62;p['nor']=normals(q,p['idx'])
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*PU;r=mix(r,DK,(y<1.0));hem=y-.765;r=mix(r,GD,(y<1.0)&(hem<.018));r=mix(r,PU*1.1,(y<1.0)&(hem>.028)&(hem<.036));v=np.abs(x)-.06*np.clip((y-1.05)/.3,0,1);r=mix(r,DK,(z>0)&(v<0)&(y>1.03));r=mix(r,GD,(z>0)&(np.abs(v)<.005)&(y>1.03));r=mix(r,GD,ax>.322);r=mix(r,GD,(np.abs(y-1.372)<.006));return r
    garment(c,p,paint,1024)
    for i,(y,cc) in enumerate(((1.035,'#f2c84a'),)):belt(c,1.04,.103,.093,.045,'#4a2c1c','#f2c84a',.014)
    belt(c,.985,.128,.112,.03,'#4a2c1c',None,.004)
    for x,z in((.12,.05),(.135,-.02)):c.add(box(x,.93,z,.05,.075,.06,'hips',.4),leather(64,64,'#6b4226'))
    shoes(c,'#2a2040','#f2c84a');y=c.y('neck')
    cape(c,y-.03,.44,.125,.23,'#6a3fc0','#f2c84a',pat='wave',K=5,Rw=3,span=1.2,H=512,W=768,tw=.04,n=6)
    mantle(c,(y+.02,y-.01,y-.05,y-.105),((.070,.068),(.095,.088),(.158,.125),(.192,.152)),'#6a3fc0','#f2c84a',tw=.12,n=8)
    scarf(c,'#ff7fae',0,r=.92);export(c,.96)
def claude():
    c=C('claude','m',2048);GR,CM,GD,BR=map(hx,('#3f9460','#f6ead0','#e8c060','#7a4c2c'))
    face(c,('#0c4a2c','#38a868','#c4ffb0'),'#b08030','#fbdfca',browt=-.04,browk=1.05)
    hair(c,S,hs('#8a5a18','#d29a3c','#f0c464','#fff6cc'),st=.7,flt=lambda q,p:q[:,1].max()<.236)
    body(c,lambda q,t:((q[:,1]>1.40)&(np.abs(q[:,0])<.10)&(q[:,1]<1.56))|(np.abs(q[:,0])>.56),skin('#fbdfca'),512)
    p=hoodie(waist=.2,arm=.85)
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*CM;v=(ax<.158)&(y<1.6);r=mix(r,GR,v);e=neckline(P,.075,1.46,.26);r=mix(r,CM,(z>0)&(e<0)&(ax<.1));r=mix(r,GD,(z>0)&(np.abs(e-.006)<.006)&(ax<.1)&(y>1.19));r=mix(r,GD,np.abs(ax-.157)<.004);r=mix(r,GD,(z>0)&(ax<.0035)&(y<1.2));q=(y-1.0)/.045;r=mix(r,GD,(z>0)&(np.abs(ax-.10)<.016)&((np.abs(ax-.10)/.016+np.abs(q-np.floor(q)-.5)*2)<.8)&(y<1.36));r=mix(r,BR,ax>.555);return r
    garment(c,p,paint,1024);pants(c,'#8c6c48',cut=.36);boots(c,'#6b4228',.42,'#8a5a38','#4a2c1a')
    coat(c,1.085,.80,(.130,.114),(.20,.185),'#3f9460','#e8c060',.25,K=8,Rw=2,n=9,tw=.06,H=256,pat='leaf');belt(c,1.075,.132,.116,.045,'#5b3a24','#e8c060',.01)
    for s,x in((1,.135),(-1,-.13)):c.add(box(x,1.0,.03,.055,.08,.07,'hips',.2*s),leather(64,64,'#7a4c2c'))
    scarf(c,'#ee8a3a',1,r=.95,len_=.36,dark='#fff0c0');export(c,.94)
def armour(c,p,col,rim,y0=1.13,y1=1.40,off=.016):
    q=shell(fixj(c,p),lambda q,t:(np.abs(q[:,0])<.185)&(q[:,1]>y0-.05)&(q[:,1]<y1+.05),off);P,Nn,Mk=raster(q,512);x,y,z=P[...,0],P[...,1],P[...,2];L=.62+.30*Nn[...,0]*-1+.25*Nn[...,1]+.18*np.cos(x*40);L+=.35*np.exp(-((x+.05+(y-1.3)*.4)/.012)**2)*(z>0);d=np.minimum(np.minimum(.150-np.abs(x),y-y0),y1-y);al=np.ones(P.shape)*hx(col);al=mix(al,hx(rim),d<.013);L=np.where((d>.013)&(d<.017),L-.4,L);L=np.where((z>0)&(np.abs(x)<.002),L-.3,L);c.add(q,fill(np.clip(cloth(al,np.clip(L,0,1),np.array([.36,.4,.58]),0)+np.clip(L-.9,0,1)[...,None],0,1),Mk),al=(d>0)*1.)
def facehair(rgb,P,N,col,k=.8,hd=1.545,line=0.,goatee=False):
    x,y,z=np.abs(P[...,0]),P[...,1]-hd,P[...,2];lip=np.exp(-((x/.026)**2+((y-.003)/.0085)**2)**2);m=sm(.036+x*.35,.012+x*.30,y)*sm(-.02,.02,z+.02);mu=np.exp(-((x-.012)/.026)**2-((y-.021)/.0055)**2);m=np.clip(m+mu*1.2,0,1)*(1-np.clip(lip*1.5,0,1));m=m*(.82+.35*(noise(m.shape,5,3)-.5)*2);return mix(rgb,hx(col),np.clip(m,0,1)*k)
def jaw(k=.06,ey=.9,nose=1.):
    def f(p,nm,hd=1.545):
        y=p[:,1]-hd;w=1+k*sm(.07,.0,y);p[:,0]*=w
        if nm=='face':p[:,2]+=.004*sm(.02,-.01,y)*(p[:,2]>.05)
        return p
    return f
def park():
    c=C('park','m',2048);TL,GD=hx('#2f8494'),hx('#e0b050')
    face(c,('#3a2010','#8a5428','#e8b070'),'#4a2a18','#e9b795',browk=1.7,browt=.02,def_=jaw(.11),paint=lambda r,P,N:facehair(r,P,N,'#6b4028',.35))
    hair(c,S,hs('#2e180e','#5e3820','#86552f','#c89868'),st=1.,sc=1.02,flt=lambda q,p:q[:,1].max()<.236)
    body(c,lambda q,t:((q[:,1]>1.40)&(np.abs(q[:,0])<.10)&(q[:,1]<1.56))|(np.abs(q[:,0])>.56),lambda a,P,N:np.where((np.abs(P[...,0])>.5)[...,None],cloth(np.ones_like(a)*hx('#5a3a28'),shade(a@[.3,.59,.11],.62,.95)),a*hx('#e9b795')/np.array([.975,.885,.8])),512)
    p=hoodie(waist=.12);q=p['pos'];k=sm(.40,.47,np.abs(q[:,0]))*.42;q[:,1]+=(1.394-q[:,1])*k;q[:,2]+=(.015-q[:,2])*k;beard(c,hs('#2e180e','#5e3820','#86552f','#c89868'))
    def paint(P,N,a):x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*hx('#e6d8ba');r=mix(r,TL,(ax<.162));r=mix(r,GD,np.abs(ax-.162)<.004);r=mix(r,hx('#5a3a28'),ax>.50);r=mix(r,GD,np.abs(ax-.50)<.005);return r
    garment(c,p,paint,1024);armour(c,p,'#a9b6c6','#e0b050');pants(c,'#5a4a40',cut=.43);boots(c,'#5a3a28',.46,'#a9b6c6','#3a2418',1.08)
    for s in'LR':pauldron(c,s,'#a9b6c6','#e0b050',1.12);sg=1 if s=='L'else-1;g=lathe(c,[(0,0,0)]*2,'fore'+s);h=c.b['fore'+s];e=c.b['hand'+s]
    for s in'LR':
        sg=1 if s=='L'else-1;h,e=c.b['fore'+s],c.b['hand'+s]
        def fp(u,v,h=h,e=e,sg=sg):a=u*2*pi;r=.060-.012*v+.006*(v<.08)+.005*(v>.92);return[h[0]+(e[0]-h[0])*(.38+.55*v),h[1]+math.cos(a)*r,h[2]+(e[2]-h[2])*(.38+.55*v)+math.sin(a)*r*1.05]
        c.add(sheet(20,8,fp,one('fore'+s),flip=sg>0),metal(256,128,'#a9b6c6','#e0b050',.09))
    coat(c,1.085,.70,(.140,.122),(.235,.215),'#2f8494','#e0b050',.22,K=8,Rw=2,n=10,tw=.05,H=384,pat='key');belt(c,1.075,.143,.125,.06,'#5a3a28','#e0b050',.01);y=c.y('neck');mantle(c,(y+.05,y+.02,y-.01),((.064,.064),(.078,.080),(.100,.094)),'#e6d8ba',None,n=5);c.meta['wide']=1.09;export(c,1.0)
def mael():
    c=C('mael','m',2048);BK,RD,SV=hx('#34343f'),hx('#a02638'),hx('#c0c8d8')
    face(c,('#2a3048','#7a88b4','#e4ecff'),'#9aa0b4','#f3d9cd',browk=1.2,browt=.18,def_=jaw(.03))
    hair(c,N,hs('#5a6078','#aab2c8','#dfe5f2','#ffffff'),flt=lambda q,p:not('HAIR_02'in p['mat']),st=.45,sc=1.03,off=(0,.004,.008))
    body(c,lambda q,t:((q[:,1]>1.40)&(np.abs(q[:,0])<.10)&(q[:,1]<1.56))|(np.abs(q[:,0])>.57),lambda a,P,N:np.where((np.abs(P[...,0])>.5)[...,None],cloth(np.ones_like(a)*hx('#202028'),shade(a@[.3,.59,.11],.62,.95),np.array([.45,.45,.6]),.15),a*hx('#f3d9cd')/np.array([.975,.885,.8])),512)
    p=hoodie()
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*BK;e=neckline(P,.05,1.45,.42);r=mix(r,hx('#5a1822'),(z>0)&(e<0)&(ax<.08));r=mix(r,SV,(z>0)&(np.abs(e-.003)<.004)&(ax<.1));q=(y-1.06)/.055
        for k in(-1,1):r=mix(r,SV,(z>0)&(np.hypot(x-k*(.055+.03*np.clip((y-1.05)/.35,0,1)),(q-np.floor(q)-.5)*.055)<.0075)&(y<1.40)&(y>1.06))
        r=mix(r,RD,(np.abs(ax-.58)<.02));r=mix(r,SV,np.abs(ax-.555)<.003);return r
    garment(c,p,paint,1024,sh=np.array([.45,.45,.62]));pants(c,'#24242c',cut=.43);boots(c,'#202026',.48,'#34343f','#a02638')
    coat(c,1.085,.24,(.130,.114),(.33,.31),'#34343f','#a02638',.24,K=11,Rw=4,n=12,tw=.022,H=768,pat='key');belt(c,1.075,.132,.116,.055,'#5e1f2c','#c0c8d8',.01);pauldron(c,'L','#7d889e','#c0c8d8',1.12)
    y=c.y('neck');mantle(c,(y+.075,y+.06,y+.02,y-.02,y-.05),((.088,.086),(.092,.090),(.082,.082),(.105,.098),(.140,.112)),'#34343f','#a02638',n=5,tw=.14);export(c,1.02)
# his hair was dyed black afterwards: python3 char/hair.py father 62 58 64, and scholar 50 48 58
def father():
    c=C('father','m',1536);D=hx('#404860')
    face(c,('#142848','#4a72ac','#bcdcff'),'#1c2640','#edcdb4',browk=1.45,browt=-.03,def_=jaw(.07),paint=lambda r,P,N:facehair(r,P,N,'#3a4056',.26))
    hair(c,M,hs('#0c1226','#222f54','#465a8c','#a4b8e4'),st=.8,sc=1.02)
    for k,(x,z) in enumerate(((0,0),(.022,-.004),(-.022,-.004))):
        h=c.hd;f=lambda u,v:None;n=[f'pt{k}_{r}' for r in range(3)];P0=[h[0]+x,h[1]+.05,h[2]-.115]
        for r in range(3):c.bone(n[r],[P0[0]*(1+r*.2),P0[1]-.10*r,P0[2]-.012*r],n[r-1] if r else'head')
        c.ch.append(dict(b=n,e=[P0[0]*1.4,P0[1]-.34,P0[2]-.02],s=.3,g=.2,d=.3,r=.015,c='body'));g=strand([[P0[0]*.4,P0[1]+.02,P0[2]+.02],[P0[0],P0[1]-.05,P0[2]-.03],[P0[0]*1.3,P0[1]-.2,P0[2]-.03],[P0[0]*1.5,P0[1]-.34-.03*k,P0[2]-.02]],.026,.018,lambda t,n=n:[(n[min(2,int(t*3))],1.)],[0,0,1],10);c.add(g,hairimg(merge(M.get('_HAIR'))['tex'].resize((128,256)),hs('#0c1226','#222f54','#465a8c','#a4b8e4')),mat='h')
    body(c,lambda q,t:((q[:,1]>1.40)&(np.abs(q[:,0])<.10)&(q[:,1]<1.56))|(np.abs(q[:,0])>.57),lambda a,P,N:np.where((np.abs(P[...,0])>.5)[...,None],cloth(np.ones_like(a)*hx('#4a3024'),shade(a@[.3,.59,.11],.62,.95)),a*hx('#edcdb4')/np.array([.975,.885,.8])),512)
    p=hoodie()
    def paint(P,N,a):x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*D;e=neckline(P,.05,1.45,.3);r=mix(r,hx('#d8ccb8'),(z>0)&(e<0)&(ax<.08));r=mix(r,hx('#d9b45a'),(z>0)&(np.abs(e-.003)<.004)&(ax<.1)&(y>1.15));r=mix(r,hx('#6a4a30'),ax>.50);r=mix(r,hx('#d9b45a'),np.abs(ax-.5)<.004);return r
    garment(c,p,paint,768);pants(c,'#40383c',cut=.43);boots(c,'#4a3024',.46,'#6a4a30','#2e1c14');coat(c,1.085,.72,(.130,.114),(.215,.20),'#404860','#d9b45a',.26,K=8,Rw=2,n=9,tw=.045,H=384,W=768,pat=None);belt(c,1.075,.132,.116,.055,'#6a4a30','#d9b45a',.01)
    y=c.y('neck');cape(c,y-.03,1.16,.145,.36,'#8a2232','#d9b45a',pat='key',K=7,span=1.25,n=9);mantle(c,(y+.03,y,y-.04,y-.10,y-.15),((.075,.075),(.100,.094),(.172,.132),(.222,.170),(.245,.190)),'#8a2232','#d9b45a',pat='dia',tw=.12);export(c,1.03)
def kid():
    # a mountain child: laced linen tunic, short blue mantle, belt and soft boots; the same ivory, blue and gold his grown-up coat has
    c=C('kid','m',1280);IV,BL,NV,GD,LE=map(hx,('#f1ead8','#2f5fc4','#26314f','#d8b25a','#6b4730'));face(c,('#10306a','#3a88f0','#b4ecff'),'#20386e','#fde3d2',browt=-.02,def_=lambda p,nm:child(p,nm))
    hair(c,M,hs('#10204e','#2a50a8','#4f84e0','#c0deff'),st=.8);body(c,lambda q,t:((q[:,1]>1.40)&(np.abs(q[:,0])<.10)&(q[:,1]<1.56))|(np.abs(q[:,0])>.57),skin('#fde3d2'),512);p=hoodie()
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*IV;e=neckline(P,.034,1.45,.20);fr=z>0
        r=mix(r,hx('#fde3d2')*.93,fr&(e<0)&(ax<.06)&(y>1.25));r=mix(r,BL,fr&(e>=0)&(e<.012)&(y>1.24)&(ax<.07))
        for k in range(4):
            yy=1.27+k*.034;w=.010+.007*k;r=mix(r,LE,fr&(ax<w+.012)&(np.abs(y-yy-np.where(k%2,1,-1)*x*.6)<.0035))
        r=mix(r,LE,ax>.500);r=mix(r,LE*.6,(ax>.500)&(np.abs((ax*46+y*30)%1-.5)<.10));r=mix(r,GD,np.abs(ax-.500)<.0035);r=mix(r,BL,np.abs(ax-.335)<.010);r=mix(r,GD,np.abs(np.abs(ax-.335)-.014)<.0018);return r
    garment(c,p,paint,768);pants(c,'#33436e',size=512,cut=.43);boots(c,'#5a3a26',.40,'#6b4730','#38231a')
    robe(c,'#f1ead8','#2f5fc4',1.085,.72,.235,pat='dia',K=8,Rw=2,W=1024,H=384,n=10,r0=(.130,.114),tw=.09)
    belt(c,1.075,.136,.120,.052,'#6b4730','#d8b25a',.012)
    y=c.y('neck');mantle(c,(y+.030,y+.002,y-.04,y-.095,y-.145),((.075,.075),(.098,.092),(.165,.130),(.212,.165),(.232,.182)),'#2f5fc4','#d8b25a',pat='dia',tw=.13)
    c.add(box(0,y-.045,.128,.036,.036,.020,'uchest'),metal(64,64,'#d8b25a','#f4dc98',.16));c.meta['headK']=1.42;export(c,.90)
def child(p,nm):
    return p
def robe(c,base,trim,y0,y1,r1,pat='dia',K=9,Rw=3,W=1024,H=640,n=12,seed=41,name='rb',z=.01,r0=(.128,.112),tw=.04):
    def fp(u,v):a=u*2*pi;k=v**.8;w=1+.04*v*math.sin(a*9);return[math.sin(a)*(r0[0]+(r1-r0[0])*k)*w,y0+(y1-y0)*v,z+math.cos(a)*(r0[1]+(r1*.94-r0[1])*k)*w]
    g=hang(c,name,'hips',fp,K,Rw,60,14,.45,.2,.4,.02,wrap=True,col='legs');c.add(g,panel(W,H,base,trim,tw,'b',n,seed,1.,pat=pat))
def bandana(c,col,dark,seed=3):
    """a cloth tied tight over the skull: low on the forehead, down to the nape, a knot at the side of the head and two loose ends"""
    h=c.hd;ys=np.array([0,.02,.06,.12,.17,.20,.226]);rx=np.array([.100,.103,.106,.104,.092,.070,.0]);zb=np.array([-.092,-.104,-.114,-.112,-.094,-.066,-.012]);zf=np.array([.116,.122,.124,.118,.098,.070,-.012])
    def fp(u,v):
        a=u*2*pi;f=(1+math.cos(a))/2;y0=.055+.060*f**.8;y=y0+(.226-y0)*v;R=np.interp(y,ys,rx);F=np.interp(y,ys,zf);B=np.interp(y,ys,zb);cz=(F+B)/2;rz=(F-B)/2;k=1+.018*math.exp(-((v-.03)/.06)**2)+.010*math.sin(a*7+v*9)*(1-v)
        return[math.sin(a)*R*k,h[1]+y,h[2]+cz+math.cos(a)*rz*k]
    g=sheet(44,14,fp,one('head'),flip=True);u,v=grid(384,768);L=.80+.16*np.cos(v*20+2.4*np.sin(u*6.28*2+1)+5*np.abs(u-.5))+.10*(noise((384,768),40,seed)-.5);im=cloth(np.ones((384,768,3))*hx(col),shade(L,.5,1.02));im=mix(im,hx(dark),v<.075);im=mix(im,hx('#e9d9b4'),(((u*30)%1-.5)**2*2.2+((v*7+.5*(np.floor(u*30)%2))%1-.5)**2<.018)&(v>.14)&(v<.93));c.add(g,im)
    K=np.array([-.098,h[1]+.070,h[2]-.062]);c.add(box(K[0],K[1],K[2],.034,.034,.040,'head',.5,.3,.4),cloth(np.ones((64,64,3))*hx(col),np.ones((64,64))*.85))
    for i,(dx,dz,l,w) in enumerate(((-.030,-.030,.165,.026),(-.006,-.052,.20,.022))):
        n=[f'bt{i}_{r}' for r in range(3)]
        for r in range(3):c.bone(n[r],[K[0]+dx*r*.5,K[1]-l*.33*r,K[2]+dz*r*.5],n[r-1] if r else'head')
        c.ch.append(dict(b=n,e=[K[0]+dx*1.5,K[1]-l,K[2]+dz*1.5],s=.35,g=.2,d=.35,r=.012,c='body'))
        tx=panel(96,256,col,dark,.10,'b',2,seed+i);c.add(strand([K.tolist(),[K[0]+dx*.8,K[1]+.004,K[2]+dz*.7],[K[0]+dx*1.2,K[1]-l*.5,K[2]+dz],[K[0]+dx*1.5,K[1]-l,K[2]+dz*1.5]],w,.007,lambda t,n=n:[(n[min(2,int(t*3))],1.)],[0,0,1],10),tx)
def beard(c,cols,long=False,w=1.):
    h=c.hd;tx=hairimg(merge(S.get('_HAIR_01'))['tex'].resize((256,512)),cols);L=[]
    if long:
        for x in np.linspace(-1,1,9):L.append((([x*.060,h[1]+.022-.0*abs(x),.088-.050*x*x],[x*.066,h[1]-.03,.115-.045*x*x],[x*.058,h[1]-.13,.125-.03*x*x],[x*.030,h[1]-.27+.07*abs(x),.110]),.019,.014))
        for x in(-.6,-.2,.2,.6):L.append((([x*.055,h[1]+.012,.100-.035*x*x],[x*.055,h[1]-.03,.128],[x*.05,h[1]-.11,.135],[x*.03,h[1]-.21,.122]),.017,.012))
    else:
        for x in np.linspace(-1,1,13):L.append((([x*.074,h[1]+.040-.030*(1-x*x)-.0*abs(x),.092-.075*x*x],[x*.077,h[1]+.010-.02*(1-x*x),.108-.075*x*x],[x*.070,h[1]-.018-.02*(1-x*x),.106-.070*x*x],[x*.052*w,h[1]-.030-.032*(1-x*x),.092-.05*x*x]),.0145,.010))
    for s in(-1,1):L.append((([s*.002,h[1]+.017,.112],[s*.014,h[1]+.021,.116],[s*.030,h[1]+.012,.106],[s*(.044 if not long else .056),h[1]+(-.008 if not long else -.045),.094]),.0065,.006))
    for q,a,b in L:c.add(strand(q,a,b,'head',[0,0,1],8,uvx=(.05,.45)),tx,mat='h',line=.7)
def simple(k,h,**o):
    c=C(k,'m',1536);sk=o.get('skin','#f3d0b6');face(c,o['iris'],o['brow'],sk,browk=o.get('bk',1.4),browt=o.get('bt',0),def_=o.get('df')or jaw(o.get('jaw',.05)),paint=o.get('fp'))
    if o.get('hair'):src,st,kw=o['hair'];hair(c,src,st,**kw)
    gl=o.get('glove');body(c,lambda q,t:((q[:,1]>1.40)&(np.abs(q[:,0])<.10)&(q[:,1]<(1.56 if not o.get('bald')else 1.56)))|(np.abs(q[:,0])>o.get('hx',.56)),lambda a,P,N:np.where((np.abs(P[...,0])>.5)[...,None],cloth(np.ones_like(a)*hx(gl),shade(a@[.3,.59,.11],.62,.95)),a*hx(sk)/np.array([.975,.885,.8])) if gl else np.clip(a*hx(sk)/np.array([.975,.885,.8]),0,1),512);return c
def aged(k=.08,sq=.24,bag=.0022,chin=0.):
    """an old man's face: narrower eyes, heavier jaw and cheeks, a broader nose"""
    f0=jaw(k)
    def f(p,nm,hd=1.545):
        p=f0(p,nm);x=np.abs(p[:,0]);y=p[:,1]-hd;g=np.exp(-((x-.036)/.030)**2-((y-.050)/.026)**2)
        p[:,1]-=(y-.050)*sq*g+(x-.036)*.22*g
        if nm=='brow':p[:,2]+=.0035;p[:,1]-=.002
        if nm=='face':
            p[:,0]*=1+chin*np.exp(-((y+.030)/.026)**2)*(p[:,2]>.0)
            n=np.exp(-(x/.012)**2-((y-.026)/.010)**2)*(p[:,2]>.06);p[:,2]+=.0045*n;p[:,0]*=1+.45*n
            p[:,2]+=bag*np.exp(-((x-.040)/.016)**2-((y-.018)/.010)**2)*(p[:,2]>.03)
        return p
    return f
def weathered(r,P,N):
    """forehead, crow's feet, bags under the eyes and the folds beside the mouth, a little red on nose and cheeks"""
    r=oldface(oldface(r,P,N),P,N);x,y,z=np.abs(P[...,0]),P[...,1]-1.545,P[...,2];k=np.zeros(x.shape)
    for d in(-.55,0.,.55):
        u=(x-.062);k+=np.exp(-((y-.047-d*u)/.0014)**2)*(u>0)*(u<.020)*.8
    k+=np.exp(-((y-.0275-(x-.038)**2*7)/.0016)**2)*np.exp(-((x-.038)/.013)**2)*.9
    r=mix(r,hx('#8f4c36'),np.clip(k,0,1)*.42);b=np.exp(-((x-.050)/.018)**2-((y-.020)/.012)**2)*.30+np.exp(-(x/.012)**2-((y-.027)/.011)**2)*.34
    return mix(r,hx('#d0705a'),np.clip(b,0,1)*(z>.03))
def merchant():
    # after the 2000s sprite (v1_vb_dx7 Map2/MerchantFront.bmp): thick blue hair, big blue moustache, heavy lids, lined cheeks,
    # white shirt over a belly, open crimson vest, brown belt with a yellow buckle, green trousers, red-brown boots
    BU=hs('#08164a','#12307c','#214c9e','#6d98e0')
    c=simple('merchant',1,iris=('#1c100c','#4a2c1c','#9a7454'),brow='#1c3a80',skin='#dfa878',jaw=.13,bk=2.1,bt=-.40,fp=weathered,hair=(S,BU,dict(st=1.,sc=1.03,flt=lambda q,p:'HairBack'in p['mat'] or q[:,2].max()<.062 and q[:,1].max()<.23)),df=aged(.20,chin=.55))
    h=c.hd;tx=hairimg(merge(S.get('_HAIR_01'))['tex'].resize((256,512)),BU)
    # the hair is combed up off the forehead and back over the crown, in three overlapping rows
    for n,a0,y0,r0,up,bk,w in((15,1.75,.128,.106,.075,-.02,.030),(11,1.35,.165,.090,.070,-.06,.030),(7,.95,.198,.060,.050,-.09,.030)):
        for a in np.linspace(-a0,a0,n):
            t=a+.10;sn,cs=math.sin(t),math.cos(t);y=h[1]+y0-.050*(1-cs)*(y0<.15)+.010*math.sin(a*9);o=h[2]-.004;R=r0
            c.add(strand([[sn*R*.86,y+.006,o+cs*R*.93],[sn*R*1.26,y-.004+up*.45,o+cs*R*1.42],[sn*R*.98,h[1]+.150+up*1.45*(.6+.4*cs),o+cs*R*.5+bk*.4],[sn*R*.62+.01,h[1]+.185+up*.42,o+bk-.045]],w,.017,'head',[sn,.5,cs],10,uvx=(.05,.45)),tx,mat='h',line=.8)
    for s in(-1,1):
        for q,a,b in((([s*.001,h[1]+.022,.112],[s*.015,h[1]+.021,.122],[s*.032,h[1]+.008,.114],[s*.047,h[1]-.016,.098]),.0135,.012),(([s*.001,h[1]+.017,.114],[s*.012,h[1]+.014,.124],[s*.026,h[1]+.002,.117],[s*.036,h[1]-.013,.104]),.0125,.011)):c.add(strand(q,a,b,'head',[0,0,1],10,uvx=(.05,.45)),tx,mat='h',line=.7)
    p=hoodie(waist=.0,cut=0,arm=1.14);RD=hx('#a01832')
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*hx('#f6f0e2');o=.082+.02*np.clip((1.40-y)/.4,0,1);v=(ax<.165)&~((z>0)&(ax<o));r=mix(r,RD,v);e=((np.abs(ax-.165)<.005))|((z>0)&(np.abs(ax-o)<.005));return mix(r,hx('#5c0c1e'),e)
    q=p['pos'];b=np.exp(-((q[:,1]-1.10)/.15)**2)*(np.abs(q[:,0])<.2);q[:,2]+=.095*b*(q[:,2]>0);q[:,0]*=1+.17*b;p['nor']=normals(q,p['idx']);garment(c,p,paint,1024);pants(c,'#2c6a30',cut=.36,full=1.32);boots(c,'#8a4028',.36,'#b0644a')
    belt(c,1.00,.188,.215,.055,'#7a4a28','#f0cc30',.03);c.meta['wide']=1.10;export(c,.93)
def oldface(r,P,N):
    x,y,z=np.abs(P[...,0]),P[...,1]-1.545,P[...,2];k=np.zeros(x.shape)
    for a,b,w,s in((.040,.040,.010,.0018),(.045,.034,.011,.0016)):k+=np.exp(-((y-b+ (x-a)**2*9)/s)**2)*np.exp(-((x-a)/w)**2/2)*.5
    for b in(.118,.130,.141):k+=np.exp(-((y-b+x*x*2.2)/.0016)**2)*(x<.05)*.42*(z>0)
    k+=np.exp(-((x-(.030+(.045-y)*.42))/.0022)**2)*(y>.0)*(y<.045)*(z>0)*.6;return mix(r,hx('#a05c44'),np.clip(k,0,1)*.65)
def oldman():
    c=simple('oldman',1,iris=('#2c2c38','#6a6a80','#c8c8dc'),brow='#f0f0ee',skin='#edc7aa',jaw=.02,bk=2.2,bt=-.16,fp=oldface,hair=(S,hs('#8c8a88','#d2d0cc','#f0efec','#ffffff'),dict(st=1.,flt=lambda q,p:'HairBack'in p['mat'] or(q[:,1].max()<.17 and q[:,2].min()<.045 and q[:,2].max()<.09))))
    beard(c,hs('#a8a6a2','#dcdad6','#f4f3f0','#ffffff'),True);p=hoodie(waist=.12,arm=1.25);GN=hx('#54786c')
    def paint(P,N,a):x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*hx('#8a7258');r=mix(r,hx('#efe4cc'),(z>0)&(ax<.05));r=mix(r,hx('#c8a468'),((z>0)&(np.abs(ax-.053)<.004))|(ax>.585));return r
    garment(c,p,paint,768);pants(c,'#4a4038',cut=.3);shoes(c,'#4a3020');robe(c,'#8a7258','#c8a468',1.09,.16,.27);belt(c,1.075,.134,.118,.06,'#c8a468',None,.01);y=c.y('neck');mantle(c,(y+.05,y+.02,y-.03,y-.10,y-.17),((.068,.068),(.095,.090),(.168,.130),(.218,.168),(.238,.186)),'#54786c','#c8a468',pat='dia',tw=.11);export(c,.88)
def frank():
    c=simple('frank',1,iris=('#1c2c3c','#4a6a86','#b0d0e8'),brow='#2c1c14',skin='#d8a584',jaw=.13,bk=1.9,bt=.10,fp=lambda r,P,N:facehair(r,P,N,'#3a261c',.4),hair=(M,hs('#1a100c','#3e2a20','#6a4a38','#b08c74'),dict(st=1.,flt=lambda q,p:q[:,1].max()<.23)))
    beard(c,hs('#1c110c','#402b20','#6c4c3a','#a88870'));p=hoodie(waist=.03,cut=0);NV=hx('#2c4a74')
    def paint(P,N,a):x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*NV;k=(y-.9)/.028;r=mix(r,NV*.82,(np.abs((x*28+.0)-np.round(x*28))<.12)&(ax<.16));r=mix(r,hx('#e8e0d0'),(np.abs(y-1.30)<.012)&(ax<.25));r=mix(r,NV*.7,(ax>.56)|(y<.915));return r
    garment(c,p,paint,768);pants(c,'#50505c',cut=.43);boots(c,'#2c2824',.44,'#403a34',None,1.08);y=c.y('neck');mantle(c,(y+.075,y+.07,y+.03,y-.01,y-.035),((.070,.070),(.082,.082),(.084,.084),(.088,.088),(.112,.098)),'#2c4a74',None,n=14,amp=.6);headwrap(c,'#8a2f2a','#6a201c',1.05);belt(c,1.0,.150,.135,.05,'#3a2418','#c0c0c0',.008);c.meta['wide']=1.08;export(c,1.0)
def roman():
    c=simple('roman',1,iris=('#1c3450','#4a7ca8','#c0e4ff'),brow='#8a909c',skin='#e6bb9a',jaw=.10,bk=1.8,bt=0,glove='#f4f0e8',fp=lambda r,P,N:facehair(oldface(r,P,N),P,N,'#8c929e',.35),hair=(S,hs('#4a505c','#8e96a4','#c2c8d4','#ffffff'),dict(st=1.,flt=lambda q,p:q[:,1].max()<.20)))
    beard(c,hs('#5a606c','#969daa','#c8ced8','#ffffff'));p=hoodie();NV,GD=hx('#22386e'),hx('#e8bc58')
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*NV;r=mix(r,hx('#f4efe4'),(z>0)&(ax<.045)&(y>1.05));r=mix(r,GD,(z>0)&(np.abs(ax-.049)<.004)&(y>1.0));q=(y-1.06)/.062;r=mix(r,GD,(z>0)&(np.hypot(ax-.082,(q-np.floor(q)-.5)*.062)<.0095)&(y<1.40)&(y>1.06));r=mix(r,GD,(z>0)&(np.abs((q-np.floor(q)-.5)*.062)<.0022)&(ax>.05)&(ax<.105)&(y<1.4)&(y>1.06));r=mix(r,hx('#b02c34'),ax>.565);r=mix(r,GD,(np.abs(ax-.563)<.004)|(np.abs(ax-.60)<.004));return r
    garment(c,p,paint,1024);pants(c,'#efe8da',cut=.43,sh=SH);boots(c,'#24201e',.50,'#3a3430');coat(c,1.085,.50,(.132,.116),(.26,.24),'#22386e','#e8bc58',.36,K=9,Rw=3,n=10,tw=.03,W=768,H=512,pat='key');belt(c,1.075,.134,.118,.05,'#f4efe4','#e8bc58',.01)
    y=c.y('neck');mantle(c,(y+.07,y+.05,y+.01,y-.02),((.064,.064),(.072,.074),(.082,.084),(.100,.094)),'#f8f4ea',None,n=8)
    for s in'LR':
        sg=1 if s=='L'else-1;a=c.b['arm'+s];fp=lambda u,v,a=a,sg=sg:[a[0]+sg*(-.045+.115*math.sin(u*pi)*(.6+.4*v)-.0),a[1]+.062-.012*v-.045*v*v,a[2]-.07+.14*u];im=metal(256,64,'#e8bc58',None);u,v=grid(64,256);im=mix(im,hx('#a87a28'),(v>.45)&(np.sin(u*150)>.2));c.add(sheet(16,5,fp,lambda u,v,p,s=s:[('sh'+s,.7),('arm'+s,.3)],flip=sg>0),im)
    h=c.hd
    def crown(u,v):a=u*2*pi;return[math.sin(a)*(.132 if v>.4 else .122*(v/.4)**.5),h[1]+.208-.085*max(0,(v-.4)/.6)+.004*(1-min(1,v/.4)),h[2]-.012+math.cos(a)*(.146 if v>.4 else .136*(v/.4)**.5)]
    c.add(sheet(36,10,crown,one('head')),cloth(np.ones((64,64,3))*NV,np.ones((64,64))*.85))
    def brim(u,v):a=u*2*pi;t=math.cos(a*3);r=1+v*(.62+.10*t);up=v*v*(.095-.075*t);return[math.sin(a)*.128*r,h[1]+.128+up,h[2]-.012+math.cos(a)*.142*r]
    im=cloth(np.ones((128,512,3))*NV,np.ones((128,512))*.8);u,v=grid(128,512);im=mix(im,GD,v>.88);c.add(sheet(48,6,brim,one('head')),im);c.add(box(0,h[1]+.182,h[2]+.168,.05,.05,.012,'head'),metal(64,64,'#e8bc58','#fff0c0',.14));c.meta['wide']=1.05;export(c,1.0)
def fils():
    c=C('fils','m',2048);BR,TQ,GD,SH_,DK=map(hx,('#6b2f2c','#2f9a94','#e0b050','#efe2c8','#2c2430'))
    def sc(r,P,N):
        x,y,z=P[...,0],P[...,1]-1.545,P[...,2];q=(x-.034)+(y-.012)*.55;return mix(facehair(r,P,N,'#6a4a30',.22),hx('#b8604c'),(np.abs(q)<.0016)&(y>-.016)&(y<.040)&(z>.03))
    face(c,('#3a2410','#c07a28','#ffd890'),'#7a5228','#eebf9a',browk=1.35,browt=.14,def_=jaw(.05),paint=sc)
    hair(c,S,hs('#5a3416','#b07a3a','#dcae68','#fff0c0'),st=.75,sc=1.02)
    body(c,lambda q,t:((q[:,1]>1.36)&(np.abs(q[:,0])<.11)&(q[:,1]<1.56))|(np.abs(q[:,0])>.55),lambda a,P,N:np.where(((np.abs(P[...,0])>.5)&(np.abs(P[...,0])<.66))[...,None],leather_like(a),np.clip(a*hx('#eebf9a')/np.array([.975,.885,.8]),0,1)),512)
    p=hoodie()
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*BR;e=neckline(P,.085,1.45,.44);r=mix(r,SH_,(z>0)&(e<0)&(ax<.10));r=mix(r,SH_*.72,(z>0)&(np.abs(ax-.002-.022*np.clip((y-1.22)/.2,0,1))<.0022)&(e<0)&(y>1.12));r=mix(r,GD,(z>0)&(np.abs(e-.004)<.005)&(ax<.12))
        r=mix(r,DK,(ax>.505)&(ax<.60));r=mix(r,GD,(np.abs(ax-.505)<.004)|(np.abs(ax-.60)<.004));r=mix(r,hx('#f08aa0'),(np.abs(ax-.30)<.011)&(x>0));return r
    garment(c,p,paint,1024);pants(c,'#3a4258',cut=.43);boots(c,'#4a2c1e',.47,'#6b4230','#22140e')
    coat(c,1.085,.36,(.130,.114),(.27,.26),'#6b2f2c','#e0b050',.34,K=10,Rw=3,n=10,tw=.03,H=640,pat='wave')
    belt(c,1.065,.133,.117,.085,'#2f9a94',None,.01);belt(c,1.005,.142,.126,.035,'#3a2418','#e0b050',.008)
    for i,(l,x) in enumerate(((.40,-.085),(.32,-.115))):
        fp=lambda u,v,x=x,l=l:[x+(u-.5)*2*(.022+.016*v)-.02*v,1.05-l*v,.135+.05*v];g=hang(c,f'sa{i}_','hips',fp,1,3,4,8,.2,.35,.3,.02,col='legs');c.add(g,panel(96,384,'#2f9a94','#f0e0b0',.03,'b',2,20+i))
    y=c.y('neck');mantle(c,(y+.055,y+.03,y-.01,y-.045),((.090,.090),(.108,.102),(.118,.108),(.150,.118)),'#6b2f2c','#e0b050',n=6,tw=.12);export(c,1.03)
def leather_like(a):return cloth(np.ones_like(a)*hx('#3a2418'),shade(a@[.3,.59,.11],.62,.95))
def pirate():
    """a deck hand: tanned and scarred, short thick beard, rough hair under a tied cloth, open leather vest over a striped shirt, wide sash"""
    c=C('pirate','m',1536);SKN='#c48a62';HR=hs('#120b0a','#261814','#3e2a22','#6a4c3c')
    def fp(r,P,N):
        r=facehair(r,P,N,'#3a281e',.42);x,y,z=P[...,0],P[...,1]-1.545,P[...,2];q=(x+.050)+(y-.045)*.34
        r=mix(r,hx('#8e4a3a'),(np.abs(q)<.0021)&(y>.008)&(y<.092)&(z>.03));r=mix(r,hx('#dd9a80'),(np.abs(q-.0028)<.0008)&(y>.010)&(y<.090)&(z>.03))
        ck=np.exp(-((np.abs(x)-.045)/.02)**2-((y-.030)/.012)**2)+np.exp(-(x/.012)**2-((y-.034)/.012)**2)*.8;return mix(r,hx('#b05a40'),np.clip(ck,0,1)*.22)
    face(c,('#1e1a18','#6a5030','#d8b070'),'#2a1a14',SKN,browk=1.75,browt=.10,def_=jaw(.13),paint=fp)
    hair(c,S,HR,st=.9,sc=.985,flt=lambda q,p:q[:,1].max()<.190 and not((q[:,1]>.03)&(np.hypot(q[:,0]/.112,(q[:,2]-.004)/.128)>1.06)).any())
    beard(c,HR,w=1.15)
    body(c,lambda q,t:((q[:,1]>1.33)&(np.abs(q[:,0])<.13)&(q[:,1]<1.56))|(np.abs(q[:,0])>.40),lambda a,P,N:np.clip(a*hx(SKN)/np.array([.975,.885,.8]),0,1),512)
    p=hoodie(waist=.12,arm=1.);q0=p['pos'];p=keep(p,np.abs(q0[p['idx']].mean(1)[:,0])<.44)
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);IV=hx('#eadfc6');BL=hx('#33586e');r=a*IV;k=y/.046;r=mix(r,BL,((k-np.floor(k))<.40)&(ax<.185));k2=ax/.046;r=mix(r,BL,((k2-np.floor(k2))<.40)&(ax>=.185));r=mix(r,IV*.86,ax>.425)
        e=neckline(P,.052,1.45,.13);r=mix(r,hx(SKN)*.90,(z>0)&(e<0)&(ax<.09)&(y>1.31));r=mix(r,IV*.8,(z>0)&(np.abs(e-.003)<.004)&(ax<.09)&(y>1.31));return r
    garment(c,p,paint,1024)
    # the vest is its own layer, open at the front
    vp=shell(fixj(c,hoodie(waist=.12,arm=1.)),lambda q,t:(np.abs(q[:,0])<.26)&(q[:,1]>1.03)&(q[:,1]<1.52)&~((q[:,2]>.02)&(np.abs(q[:,0])<.012)),.011)
    P,Nn,Mk=raster(vp,768);x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);L=np.clip(.66+.22*Nn[...,1]-.20*Nn[...,0]+.10*np.sin(y*60+x*24)+.12*(noise(x.shape,26,5)-.5),0,1);al=np.ones(P.shape)*hx('#5a3826');ed=(ax-(.034+.045*np.clip((y-1.18)/.28,0,1)));al=mix(al,hx('#c79a4e'),(z>0)&(ed<.012)&(ed>.004));al=mix(al,hx('#c79a4e'),np.abs(ax-.203)<.004)
    for yy in(1.10,1.16,1.22,1.28):al=mix(al,hx('#e8c878'),(z>0)&(np.hypot(ed-.024,y-yy)<.0075))
    e2=np.minimum(np.where(z>0,ed,1.),.208-ax);c.add(vp,fill(cloth(al,L),Mk),al=(e2>0)*1.)
    pants(c,'#4c4650',cut=.40,wide=1.06);boots(c,'#3a2820',.42,'#5a3c2c','#1e1410',1.05)
    coat(c,1.075,.80,(.140,.122),(.215,.200),'#5a3826','#c79a4e',.62,K=7,Rw=2,n=8,tw=.05,H=320,W=768,pat=None)
    belt(c,1.062,.146,.128,.098,'#b03a2c',None,.010);belt(c,1.010,.150,.132,.036,'#2c1c14','#d8b060',.012)
    for i,(l,x0) in enumerate(((.34,-.080),(.27,-.108))):
        f=lambda u,v,x0=x0,l=l:[x0+(u-.5)*2*(.024+.020*v)-.02*v,1.045-l*v,.140+.05*v];g=hang(c,f'sa{i}_','hips',f,1,3,4,8,.2,.35,.3,.02,col='legs');c.add(g,panel(96,384,'#b03a2c','#e8c878',.03,'b',2,20+i))
    for s in'LR':
        # the sleeve is rolled up just below the elbow
        sg=1 if s=='L'else-1;P=p['pos'];m=(P[:,0]*sg>.405)&(P[:,0]*sg<.445);yc=(P[m,1].max()+P[m,1].min())/2;zc=(P[m,2].max()+P[m,2].min())/2;ry=(P[m,1].max()-P[m,1].min())/2;rz=(P[m,2].max()-P[m,2].min())/2
        for l in range(2):
            def rf(u,v,l=l,sg=sg,yc=yc,zc=zc,ry=ry,rz=rz):t=u*2*pi;b_=math.sin(v*pi);k=1.02+.10*b_+.05*l;return[sg*(.408+.022*l+.034*v),yc+math.cos(t)*ry*k,zc+math.sin(t)*rz*k]
            c.add(sheet(22,6,rf,one('fore'+s),flip=sg>0),cloth(np.ones((96,256,3))*hx('#d8ccb0'),shade(.72+.2*np.cos(np.linspace(0,1,96)[:,None]*6.28+2)+.08*(noise((96,256),18,4)-.5),.55,1.)))
        a,b=c.b['fore'+s],c.b['hand'+s]
        def cf(u,v,a=a,b=b):t=u*2*pi;r=.045-.007*v+.003*(v<.1);k=.62+.32*v;return[a[0]+(b[0]-a[0])*k,a[1]+math.cos(t)*r,a[2]+(b[2]-a[2])*k+math.sin(t)*r]
        c.add(sheet(18,6,cf,one('fore'+s),flip=sg>0),leather(192,96,'#5a3826'))
    h=c.hd;er=[];n=14
    def ear(u,v):a=u*2*pi;b=v*2*pi;R=.0125+.0028*math.cos(b);return[.112+.0028*math.sin(b),h[1]+.012+math.cos(a)*R,h[2]+.002+math.sin(a)*R]
    c.add(sheet(14,6,ear,one('head')),metal(64,32,'#e8c060'))
    bandana(c,'#b03a2c','#7a2218');export(c,1.03)
def fem(k,iris,brow,skin_,src,hs_,top,trim,front,flt=None,legs='#2a2430',size=2048,sleeve=None,st=.55,lash='#2a1c26'):
    """shared base for the women drawn after riel: fitted bodice, painted trims"""
    c=C(k,'f',size);T_,GD,FR=hx(top),hx(trim),hx(front);face(c,iris,brow,skin_,lash=lash,browt=.08);hair(c,src,hs_,flt=flt,st=st)
    body(c,lambda q,t:((q[:,1]>1.32)&(np.abs(q[:,0])<.08)&(q[:,1]<1.44))|(np.abs(q[:,0])>.50)|(q[:,1]<.82),lambda a,P,N:np.where((P[...,1]<.9)[...,None],cloth(np.ones_like(a)*hx(legs),shade(a@[.3,.59,.11],.62,.95)),np.clip(a*hx(skin_)/np.array([.975,.87,.8]),0,1)),512)
    p=merge(F.get('Tops'));p=tri(p,lambda q,t:~((q[:,1]<1.02)&(q[:,1]>.6)&(np.abs(q[:,0])<.4)&(t[:,1]>.52)))
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*T_
        if sleeve:r=mix(r,hx(sleeve),ax>.20)
        r=mix(r,FR,(z>0)&(ax<.05)&(y<1.35));r=mix(r,GD,(z>0)&(np.abs(ax-.053)<.004)&(y<1.35));r=mix(r,GD,(ax>.548)|(np.abs(ax-.485)<.004)|(y>1.378));return r
    garment(c,p,paint,1024);return c
def gown(c,base,trim,front,ftrim,r1=.245,pat='leaf',seed=15,y1=.985):
    def fp(u,v):a=u*2*pi;k=v**.75;w=1+.05*v*math.sin(a*11);return[math.sin(a)*(.098+r1*k)*w,1.045-y1*v,.012+math.cos(a)*(.088+(r1-.01)*k)*w]
    g=hang(c,'dr','hips',fp,10,4,72,18,.45,.2,.4,.02,wrap=True,col='legs');im=panel(1536,1024,base,trim,.035,'b',seed,31,1.,pat=pat);u,v=grid(1024,1536);f=np.minimum(u,1-u);im2=panel(1536,1024,front,ftrim,.035,'b',22,33,.7,pat='dia');im=mix(im,im2,f<.055);im=mix(im,hx(ftrim),np.abs(f-.058)<.0035);c.add(g,im)
def rena():
    c=fem('rena',('#3a4a10','#8ab038','#f0ffb0'),'#8a6030','#fde6d8',U,hs('#6a3c1c','#b8783c','#e0aa68','#fff0cc'),'#f6f1e6','#e0b860','#8ec0e0',flt=lambda q,p:'HAIR_02'not in p['mat'],legs='#e8e0d4',lash='#4a2c1c')
    gown(c,'#f6f1e6','#e0b860','#8ec0e0','#e0b860',pat='dia',seed=13);belt(c,1.05,.100,.090,.045,'#8ec0e0','#e0b860',.012);shoes(c,'#8a6a4c');y=c.y('neck')
    mantle(c,(y+.03,y-.005,y-.05,y-.105,y-.15),((.066,.066),(.088,.084),(.150,.122),(.190,.152),(.208,.168)),'#8ec0e0','#e0b860',pat='leaf',tw=.12);c.add(box(0,y-.06,.124,.040,.050,.02,'uchest'),metal(64,64,'#f0c850','#fff4c8',.16))
    h=c.hd
    def veil(u,v):a=(u-.5)*3.5+pi;t=min(1,v*2.2);r=math.sin(t*pi*.5)**.8;d=max(0,v-.45)/.55;return[math.sin(a)*(.130*r+.05*d),h[1]+.118+math.cos(t*pi*.5)*.118-.36*d,h[2]-.014+math.cos(a)*(.146*r+.05*d)-.02*d]
    u,v=grid(384,512);im=cloth(np.ones((384,512,3))*hx('#fbf8f0'),.86+.12*np.cos(u*60)*np.clip(v*2-.6,0,1));im=mix(im,hx('#e0b860'),(np.minimum(np.minimum(u,1-u),1-v)<.03));c.add(sheet(28,14,veil,one('head')),im);export(c,.93)
def trail():
    c=fem('trail',('#0c4030','#22a878','#a8ffd8'),'#1f5a48','#fbe4d8',U,hs('#0a3028','#1a6a56','#3fa386','#b8f8dc'),'#2c3564','#c8d0e4','#e8e4f0',flt=lambda q,p:'HAIR_02'not in p['mat'],size=1536)
    gown(c,'#2c3564','#c8d0e4','#e8e4f0','#c8d0e4',pat='wave');belt(c,1.05,.100,.090,.05,'#1c2040','#c8d0e4',.012);shoes(c,'#1c2040');y=c.y('neck')
    mantle(c,(y+.035,y,y-.045,y-.11),((.066,.066),(.088,.084),(.155,.125),(.195,.155)),'#2c3564','#c8d0e4',pat='dia',tw=.12);export(c,1.03)
def ryumi():
    c=fem('ryumi',('#1a2440','#6878a0','#c8d4ec'),'#1c2c56','#f4dccf',U,hs('#0e1a3e','#213f8a','#3f6cc4','#a9ccff'),'#22242e','#c0c8d8','#5a1a28',legs='#1c1c24',sleeve='#2c2f3c',st=.8)
    coat(c,1.06,.20,(.108,.096),(.31,.29),'#22242e','#c0c8d8',.30,K=11,Rw=4,n=12,tw=.022,H=768,pat='key',zc=.01);shoes(c,'#1c1c24','#5a1a28');belt(c,1.05,.104,.094,.055,'#5a1a28','#c0c8d8',.012);pauldron(c,'L','#8c96ac','#d8e0f0',1.0);pauldron(c,'R','#8c96ac','#d8e0f0',.9)
    y=c.y('neck');mantle(c,(y+.065,y+.045,y+.01,y-.03),((.074,.074),(.078,.078),(.080,.080),(.118,.102)),'#22242e','#c0c8d8',n=5,tw=.14);cape(c,y-.03,1.02,.120,.30,'#5a1a28','#c0c8d8',pat='key',K=7,span=1.2,n=9);export(c,1.02)
def shmar():
    c=C('shmar','m',2048);WH,BL,GD,SV=map(hx,('#eef0f4','#2c4c9c','#d8b25a','#aab4c8'));face(c,('#3a2810','#a8782c','#ffe098'),'#6a3a1c','#fbdfca',browk=1.2,browt=.06)
    hair(c,S,hs('#4a1c10','#a04a28','#d8804c','#ffd8b0'),st=.75);body(c,lambda q,t:((q[:,1]>1.40)&(np.abs(q[:,0])<.10)&(q[:,1]<1.56))|(np.abs(q[:,0])>.57),lambda a,P,N:np.where((np.abs(P[...,0])>.5)[...,None],cloth(np.ones_like(a)*SV,shade(a@[.3,.59,.11],.62,.95)),a*hx('#fbdfca')/np.array([.975,.885,.8])),512);p=hoodie()
    def paint(P,N,a):x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*BL;r=mix(r,WH,(ax<.085)&(y>1.0));r=mix(r,GD,np.abs(ax-.088)<.004);r=mix(r,SV,ax>.40);r=mix(r,GD,(np.abs(ax-.40)<.004)|(np.abs(ax-.55)<.004));return r
    garment(c,p,paint,1024);armour(c,p,'#c4ccdc','#d8b25a');pants(c,'#e4e2dc',cut=.43);boots(c,'#8c96ac',.50,'#c4ccdc','#d8b25a');coat(c,1.085,.52,(.130,.114),(.25,.24),'#2c4c9c','#d8b25a',.34,K=10,Rw=3,n=10,tw=.03,pat='dia');belt(c,1.075,.134,.118,.055,'#6a4a30','#d8b25a',.01)
    for s in'LR':pauldron(c,s,'#c4ccdc','#d8b25a',1.12)
    y=c.y('neck');cape(c,y-.03,1.05,.140,.33,'#eef0f4','#2c4c9c',pat='key',K=7,span=1.2,n=9);mantle(c,(y+.06,y+.04,y,y-.035),((.076,.076),(.084,.084),(.092,.090),(.130,.108)),'#2c4c9c','#d8b25a',n=5,tw=.14);export(c,.97)
def ben():
    c=simple('ben',1,iris=('#2a1c3c','#7a5ca8','#dcc8ff'),brow='#e4e2ea',skin='#ecc8ae',jaw=.03,bk=1.9,bt=-.04,fp=oldface,hair=(S,hs('#77748a','#bcb8cc','#e6e3ee','#ffffff'),dict(st=1.)))
    beard(c,hs('#8c899c','#c8c5d4','#ecebf2','#ffffff'));p=hoodie(waist=.12,arm=1.2);PU=hx('#2c2348')
    def paint(P,N,a):x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*PU;r=mix(r,hx('#e8e0ec'),(z>0)&(ax<.05));r=mix(r,hx('#d8b25a'),((z>0)&(np.abs(ax-.053)<.004))|(ax>.585));return r
    garment(c,p,paint,768);pants(c,'#2a2434',cut=.3);shoes(c,'#241c2c');robe(c,'#2c2348','#d8b25a',1.09,.08,.30,pat='key',W=1536);belt(c,1.075,.134,.118,.05,'#6a4c9c','#d8b25a',.01);y=c.y('neck')
    cape(c,y-.03,1.22,.145,.40,'#4a3678','#d8b25a',pat='leaf',K=8,span=1.3,n=10);mantle(c,(y+.075,y+.05,y-.01,y-.08,y-.16),((.080,.080),(.092,.090),(.150,.125),(.222,.172),(.262,.202)),'#4a3678','#d8b25a',pat='dia',tw=.11);c.add(box(0,y-.05,.128,.046,.058,.022,'uchest'),metal(64,64,'#48e0a8','#d8b25a',.16));export(c,1.02)
def man1():
    c=simple('man1',1,iris=('#3a2416','#7e5636','#d8b088'),brow='#6a4224',skin='#f0c9a8',hair=(S,hs('#4a2a14','#8e5c34','#c08c58','#f0d0a4'),dict(st=1.)));p=hoodie(waist=.12,arm=.9,cut=0);GN=hx('#5f9474')
    def paint(P,N,a):x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*hx('#f0e4c8');r=mix(r,GN,(ax<.16)&~((z>0)&(neckline(P,.07,1.45,.25)<0)));r=mix(r,GN*.6,np.abs(ax-.16)<.003);return r
    garment(c,p,paint,768);pants(c,'#62748a',cut=.36);boots(c,'#6b4228',.36);belt(c,1.075,.140,.122,.05,'#5b3a24','#c8b070',.01);y=c.y('neck');mantle(c,(y+.03,y+.01,y-.02),((.064,.064),(.080,.080),(.108,.096)),'#f0e4c8',None,n=4);export(c,.96)
def man2():
    c=simple('man2',1,iris=('#1c1c24','#4c4c5c','#b0b0c4'),brow='#24222a',skin='#e2b592',jaw=.08,bk=1.7,bt=.08,fp=lambda r,P,N:facehair(r,P,N,'#3a3438',.2),hair=(M,hs('#141218','#34303a','#5c5664','#a49cb0'),dict(st=1.)));p=hoodie(waist=.12,cut=0);OC=hx('#c8903f')
    def paint(P,N,a):x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*OC;r=mix(r,hx('#f0e4c8'),(z>0)&(neckline(P,.06,1.45,.2)<0));r=mix(r,hx('#5b3a24'),ax>.48);r=mix(r,hx('#5b3a24'),(z>0)&(np.abs(neckline(P,.06,1.45,.2)-.004)<.004)&(y>1.25)&(ax<.08));return r
    garment(c,p,paint,768);pants(c,'#4c4240',cut=.36);boots(c,'#4a3020',.38);belt(c,1.075,.140,.122,.05,'#4a3020','#c8b070',.01);y=c.y('neck');mantle(c,(y+.03,y+.01,y-.02),((.064,.064),(.080,.080),(.108,.096)),'#c8903f',None,n=4);export(c,.99)
def lady(k,h,hs_,src,iris,brow,dress,trim,apron=None,skin_='#fbe0cf',cut=0,flt=None,hem=1.,bow=None):
    c=C(k,'f',1536);face(c,iris,brow,skin_);hair(c,src,hs_,flt=flt,st=.6);D,T_=hx(dress),hx(trim)
    body(c,lambda q,t:((q[:,1]>1.30)&(q[:,1]<1.44)&(np.abs(q[:,0])<.09))|(np.abs(q[:,0])>.50)|(q[:,1]<.70),lambda a,P,N:np.where(((P[...,1]<.60)&(np.abs(P[...,0])<.3))[...,None],cloth(np.ones_like(a)*hx('#4a3a3a'),shade(a@[.3,.59,.11],.62,.95)),np.clip(a*hx(skin_)/np.array([.975,.87,.8]),0,1)),512)
    p=merge(F.get('Tops'));q=p['pos'];m=(q[:,1]<1.0)&(np.abs(q[:,0])<.4);q[m,1]=1.0-(1.0-q[m,1])*hem;p['nor']=normals(q,p['idx']);ye=1.0-.37*hem
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*D;r=mix(r,T_,((ax>.17)&(y>1.05)));r=mix(r,T_,(y<ye+.03));r=mix(r,T_,np.abs(y-ye-.05)<.005);r=mix(r,T_,(z>0)&(ax<.045)&(y>1.05)&(y<1.36));r=mix(r,D*.6,(z>0)&(np.abs(ax-.047)<.003)&(y>1.05));return r
    garment(c,p,paint,768);shoes(c,'#7a4c34','#3a2418')
    if apron:
        fp=lambda u,v:[(u-.5)*2*(.075+.07*v),1.0-.30*hem*v,.105+.155*v**.8-.5*(u-.5)**2*(.5+v)];g=hang(c,'ap','hips',fp,3,2,14,10,.4,.3,.35,.02,col='legs');c.add(g,panel(512,512,apron,trim,.03,'bs',5,61,.8))
    export(c,h)
def woman1():lady('woman1',.98,hs('#2c1614','#5a3430','#8a5a50','#d8a898'),U,('#3a1c10','#8a4c34','#ecb894'),'#4a2a26','#a84a5e','#f6ecd8','#fbf6ea',hem=1.45,flt=lambda q,p:'HAIR_02'not in p['mat'])
def woman2():lady('woman2',1.0,hs('#8a5c1c','#d8a44c','#f4d084','#fffbe4'),N,('#103a58','#3a86b4','#b4ecff'),'#a87c34','#4a80a8','#f6ecd8',None,hem=1.55,flt=lambda q,p:'HAIR_02'not in p['mat'])
def girl():lady('girl',.86,hs('#7a2c0c','#cc5f28','#f29454','#ffe4c0'),F,('#28480c','#68a034','#dcff9c'),'#94441c','#ee9a4a','#fdf4de','#fffaf0',hem=1.1,flt=lambda q,p:not(q[:,1].max()>.236)and'HAIR_02'not in p['mat'])
def masked(k,base,trim,mask,mark,eye,robe_=False):
    c=C(k,'m',1536);face(c,('#200808','#802020','#ff6040'),'#1c1c20','#34343e');B_,T_=hx(base),hx(trim)
    body(c,lambda q,t:(np.abs(q[:,0])>.57)|((q[:,1]>1.40)&(np.abs(q[:,0])<.1)&(q[:,1]<1.56)),lambda a,P,N:cloth(np.ones_like(a)*hx('#22242c'),shade(a@[.3,.59,.11],.62,.95),np.array([.45,.45,.6]),.12),512);p=hoodie(arm=1.2 if robe_ else .95)
    def paint(P,N,a):x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*B_;r=mix(r,hx('#262830'),(z>0)&(ax<.05));r=mix(r,T_,(z>0)&(np.abs(ax-.053)<.004));r=mix(r,(T_ if robe_ else hx('#2c2620')),ax>(.585 if robe_ else .47));r=mix(r,T_,np.abs(ax-.468)<.004);return r
    garment(c,p,paint,768)
    if robe_:pants(c,'#2a2024',cut=.3);shoes(c,'#2a1c1c');robe(c,base,trim,1.09,.10,.29,pat='key')
    else:pants(c,'#2a2c36',cut=.43);boots(c,'#22242c',.46,'#33363f',trim);coat(c,1.085,.40,(.130,.114),(.27,.25),base,trim,.30,K=9,Rw=3,n=11,tw=.03,W=768,H=512,pat=None)
    belt(c,1.075,.132,.116,.055,'#4a2420','#a8a090',.01);y=c.y('neck');mantle(c,(y+.04,y+.0,y-.045,y-.11,y-.17),((.085,.085),(.112,.104),(.172,.134),(.222,.172),(.242,.190)),base,trim,tw=.10,pat='key' if robe_ else None);hoodup(c,base,trim,.96)
    h=c.hd
    def fm(u,v):a=(u-.5)*2;b=(v-.5)*2;x=a*.102*math.sqrt(max(0,1-b*b*.55))*(1-.30*max(0,b)**1.6);yy=h[1]+.084-b*.124;return[x,yy,.138-.38*x*x/.09-.030*b*b+.016*math.exp(-(a/.16)**2-((b-.12)/.30)**2)]
    u,v=grid(512,512);x=(u-.5)*2;yv=(v-.5)*2;im=np.ones((512,512,3))*hx(mask);L=np.clip(1.0-.32*x*x-.18*np.clip(yv,0,1)**2+.10*np.exp(-(x/.12)**2-((yv-.05)/.35)**2),0,1);im=cloth(im,L,np.array([.55,.55,.72]),.02);ax=np.abs(x)
    e=((ax-.40)/.24)**2+((yv+.10+(ax-.40)*.42)/(.085-.05*np.clip((ax-.4)/.24,0,1)))**2;im=mix(im,hx('#0a0a10'),sm(1.15,.95,e));im=mix(im,hx(eye),sm(.12,.03,((ax-.38)/.5)**2+((yv+.09)/.17)**2));im=mix(im,hx(mark),(np.abs(x)<.035*(1-np.abs(yv+.62)/.3))&(np.abs(yv+.62)<.3));im=mix(im,hx(mark),(np.abs(ax-.40)<.05*(1-(yv-.12)/.55))&(yv>.12)&(yv<.67));im=mix(im,hx('#0a0a10'),(np.abs(yv-.56)<.008)&(ax<.20))
    c.add(sheet(24,24,fm,one('head')),im,line=.8,mat='s');export(c,1.0)
def thug():masked('thug','#525c70','#8c2a30','#f2efe8','#a82630','#20202a')
def mage():masked('mage','#6a2426','#e08a34','#6e463c','#f0a040','#ffc050',True)
def syu2():
    """after the credits: no sword, no battle coat. Rolled linen sleeves, a navy waistcoat, and the red scarf worn thin"""
    c=C('syu2','m',2048);IV,NV,NL,GD,LE=map(hx,('#f7f2e6','#2a3860','#4a64a4','#d8b25a','#6b4730'));sk='#f9dfcd'
    face(c,('#10306a','#2f74d8','#9fe0ff'),'#1c2c56',sk,browk=1.10,browt=.04);hair(c,M,hs('#0e1a3e','#213f8a','#3f6cc4','#a9ccff'),st=.8)
    body(c,lambda q,t:((q[:,1]>1.38)&(np.abs(q[:,0])<.11)&(q[:,1]<1.56))|(np.abs(q[:,0])>.385),skin(sk),768)
    p=tri(hoodie(arm=.92),lambda q,t:np.abs(q[:,0])<.415)
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*IV;fr=z>0;e=neckline(P,.085,1.47,.24);v=(ax<.150)&(y<1.425)&~(fr&(e<0));r=mix(r,NV,v);r=mix(r,NL,v&(np.abs(ax-.143)<.0035));r=mix(r,GD,fr&(np.abs(e-.004)<.0028)&(ax<.1)&(y>1.23));r=mix(r,IV*.70,fr&(e<0)&(ax<.0022)&(y>1.25));r=mix(r,NV*.55,fr&(ax<.0024)&(y<1.23))
        q=(y-1.09)/.042;r=mix(r,GD,fr&((ax/.0085)**2+((q-np.floor(q)-.5)*.042/.0085)**2<1)&(y<1.225));r=mix(r,NL,fr&(np.abs(y-1.13)<.004)&(np.abs(ax-.088)<.034));r=mix(r,IV*.80,np.abs(ax-.372)<.0028);r=mix(r,IV*.9,ax>.374);return r
    garment(c,p,paint,1024);pants(c,'#7a5c40',cut=.34);boots(c,'#5a3a26',.40,'#7a5638','#38231a');belt(c,1.065,.130,.114,.040,'#5a3a26','#d8b25a',.012);scarf(c,'#c02634',1,r=.86,len_=.34,dark='#d8b25a');export(c,.955)
class Hair:
    """hand-built hair: waves, braids, ribbons and blossoms, each hung on its own spring bones"""
    def __init__(s,c,H,seed=11):s.c,s.H,s.h=c,H,c.hd;s.rr=np.random.RandomState(seed);s.src=merge(N.get('_HAIR_01'))['tex'].resize((256,512));s.tx=s.tint('#c4ccc8','#fffcea',.8);s.tb=s.tint('#eef4f0','#fffdf0');s.nb=0
    def tint(s,lo,hi,p=1.):
        """root to tip: deep at the scalp, light and warm where the sun has been"""
        a=hairimg(s.src,s.H);v=np.linspace(0,1,a.shape[0])[:,None]**p;return np.clip((a*(1+.55*v[...,None]*np.clip(1-a,0,1)))*(hx(lo)*(1-v)[...,None]+hx(hi)*v[...,None])+.10*v[...,None]**2*hx('#bff5e0'),0,1)
    def chain(s,name,P,s_=.42,g_=.22,d_=.38,r_=.030,par='head'):
        b=[]
        for j,q in enumerate(P[:-1]):n=f'{name}_{j}';s.c.bone(n,[float(x) for x in q],b[-1] if b else par);b.append(n)
        s.c.ch.append(dict(b=b,e=[float(x) for x in P[-1]],s=s_,g=g_,d=d_,r=r_,c='body'));return b
    def along(s,b,lead=.08,root='head'):
        n=len(b)
        def f(k):
            if k<=lead:return[(root,1.)]
            y=(k-lead)/(1-lead)*n;j=int(min(n-1,y));t=min(1,y-j);o=[(b[j],1-.5*t if j<n-1 else 1.)]+([(b[j+1],.5*t)] if j<n-1 else[])
            if j==0:o=[(root,1-t)]+[(m,w*t) for m,w in o]
            return o
        return f
    def lock(s,at,w,t,f,ref,n=20,uv=None,g0=.55,g1=.62,im=None):
        P=[np.array(at(i/n),float) for i in range(n+1)];V_,T_,J,W,I=[],[],[],[],[];S_=6;u0=uv if uv is not None else .02+.45*s.rr.rand();ref=np.array(ref,float)
        for i,q in enumerate(P):
            k=i/n;d=P[min(n,i+1)]-P[max(0,i-1)];d/=np.linalg.norm(d)+1e-9;rf=ref if ref.ndim==1 else ref[i];u=np.cross(d,rf);u/=np.linalg.norm(u)+1e-9;m=np.cross(u,d);g=max(.04,min(1,g0+k*1.8)*(1-max(0,(k-g1)/(1-g1+1e-6))**2.2))
            for z in range(S_+1):x=z/S_*2*pi;V_.append(q+u*math.cos(x)*w*g+m*math.sin(x)*t*g);T_.append((u0+.42*z/S_,.04+.92*k));jj,ww=W4(f(k));J.append(jj);W.append(ww)
        for i in range(n):
            for z in range(S_):x=i*(S_+1)+z;I+=[(x,x+S_+1,x+1),(x+1,x+S_+1,x+S_+2)]
        g=geo(V_,T_,I,J,W);C_=np.repeat(np.array(P),S_+1,0)
        if np.einsum('ij,ij->i',g['nor'],g['pos']-C_).mean()<0:g['idx']=g['idx'][:,::-1];g['nor']=normals(g['pos'],g['idx'])
        s.c.add(g,s.tx if im is None else im,mat='h')
    @staticmethod
    def curve(C_):
        C_=[np.array(q,float) for q in C_]
        def cv(k):
            x=np.clip(k,0,1)*(len(C_)-1);i=int(min(len(C_)-2,x));t=x-i;p0,p1,p2,p3=C_[max(0,i-1)],C_[i],C_[i+1],C_[min(len(C_)-1,i+2)];return .5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)
        return cv
    def braid(s,cv,out,bf,n,wd,taper=.38):
        """three strands: pairs of lobes that cross in front of one another. out(k): which way the braid faces"""
        for i in range(n):
            for t in(-1,1):
                k0=(i+(.5 if t>0 else 0))/(n+.4);k1=min(1.02,k0+1.9/n);p,q=cv(k0),cv(k1);T_=q-p;T_/=np.linalg.norm(T_);O=np.array(out(k0),float);O-=T_*(O@T_);O/=np.linalg.norm(O);S_=np.cross(T_,O);w=wd*(1-taper*k0)*(.62+.38*min(1,k0*7));A_=p+S_*t*w*.92-O*.004;E_=q-S_*t*w*.30+O*.004;ln=np.linalg.norm(E_-A_)
                s.c.add(strand([A_,A_+S_*t*w*.42+T_*ln*.24+O*w*.62,E_+S_*t*w*.42-T_*ln*.30+O*w*.60,E_],w*.60,w*.56,lambda k,a=k0,b=k1:bf(a+(b-a)*k),O,8,8,uvx=(.06+.1*(i%3),.44+.1*(i%3))),s.tb,mat='h')
    def bow(s,p,b,k,ang=0.,tail=.27,col='#8e2644',trim='#e0b860',tilt=0.):
        rb=cloth(np.ones((96,96,3))*hx(col),.70+.30*np.cos(np.linspace(0,9,96))[None,:]*np.ones((96,1)));ca,sa,ct,st=math.cos(ang),math.sin(ang),math.cos(tilt),math.sin(tilt);s.nb+=1
        def rot(v):x,y=v[0]*ct-v[1]*st,v[0]*st+v[1]*ct;return[p[0]+x*ca+v[2]*sa,p[1]+y,p[2]-x*sa+v[2]*ca]
        for q in(-1,1):
            def loop(u,v,q=q):a=u*2*pi;return rot([q*(.006+.060*k*v*(1-.10*math.cos(a))),math.sin(a)*(.005+.027*k*math.sin(min(1,v*1.15)*pi*.62))+.014*k*v,.010+math.cos(a)*.010*(1-.4*v)])
            s.c.add(sheet(14,8,loop,one(b),flip=q>0),rb)
            fp=lambda u,v,q=q:rot([q*(.008+.034*k*v)+(u-.5)*(.018+.016*v)*max(.7,k),-.008-tail*v,.012+.022*v]);g=hang(s.c,f'bw{s.nb}{"L" if q>0 else "R"}_',b,fp,1,3,4,9,.25,.3,.35,.010);s.c.add(g,panel(64,256,col,trim,.05,'b',2,40+q))
        s.c.add(box(*rot([0,0,.014]),.020*k+.004,.022*k+.004,.018,b,ang),rb)
    def bloom(s,p,n,sz,b):
        pw=cloth(np.ones((32,32,3))*hx('#fffdf6'),np.linspace(.70,1.05,32)[:,None]*np.ones((32,32)));n=np.array(n,float);n/=np.linalg.norm(n);u=np.cross(n,[0,1,.02]);u/=np.linalg.norm(u);v=np.cross(n,u);p=np.array(p,float);r0=s.rr.uniform(0,6)
        for i in range(5):a=r0+i*2*pi/5;d=u*math.cos(a)+v*math.sin(a);s.c.add(strand([p,p+d*sz*.4+n*sz*.10,p+d*sz*.8+n*sz*.22,p+d*sz+n*sz*.20],sz*.40,sz*.09,b,n,5,6),pw)
        s.c.add(box(*(p+n*sz*.16),sz*.34,sz*.34,sz*.24,b),flatimg('#f0c24c'))
RIELHAIR=('#0d3f34','#1f7f66','#46b496','#c8ffe8')
def riel2():
    """after the credits: the hood is gone. All the hair is drawn up behind and plaited once, thick, over her left shoulder"""
    H=hs(*RIELHAIR);c=C('riel2','f',2048);IV,WN,GD,MT=map(hx,('#f8f1e2','#8e2644','#e0b860','#8fd4b8'))
    face(c,('#0c4030','#22a878','#a8ffd8'),'#1f5a48','#fbe4d8',lash='#2a1420',browt=.12)
    hair(c,N,H,flt=lambda q,p:not('HAIR_02'in p['mat'])and('HairBack'in p['mat']or q[:,2].min()>-.03 and np.abs(q[:,0]).max()<.115),st=.95)
    k_=Hair(c,H);h=c.hd;rr=k_.rr;TIE=np.array([0,h[1]+.168,h[2]-.122])
    # drawn back over the skull, from the hairline to the tie
    O_=np.array([0,h[1]+.100,h[2]-.006]);R_=np.array([.1035,.1270,.1200]);line=Hair.curve([[0,h[1]-.014,h[2]-.098],[.050,h[1]-.004,h[2]-.092],[.086,h[1]+.034,h[2]-.058],[.103,h[1]+.090,h[2]-.012],[.102,h[1]+.142,h[2]+.034],[.082,h[1]+.186,h[2]+.052],[.044,h[1]+.214,h[2]+.050],[0,h[1]+.224,h[2]+.048]])
    def swept(q,r,vol):
        a=(np.array(q)-O_)/R_;la=np.linalg.norm(a);a=a/la;b=(TIE-O_)/R_;lb=np.linalg.norm(b);b=b/lb;w=math.acos(np.clip(a@b,-1,1))
        def at(k):d=(a*math.sin((1-k)*w)+b*math.sin(k*w))/math.sin(w);return O_+d*R_*(r+vol*math.sin(pi*k)+(lb-1)*k**3)
        return at
    for lay,(n,r,vol,w) in enumerate(((21,.985,.030,.0205),(20,1.012,.052,.0165))):
        for sd in(-1,1):
            for i in range(n):
                k=(i+(.5 if lay else 0))/(n-(0 if lay else 1));p=line(k)*[sd,1,1];at=swept(p,r,vol);P=np.array([at(j/14)-O_ for j in range(15)]);k_.lock(at,w,.0062,lambda q:[('head',1.)],P,14,g0=.72 if k<.75 else .35,g1=.86,im=k_.tb,uv=.03+.44*((i*7%n)/n))
    # thin locks in front of the ears
    for s in(-1,1):
        for m,(x0,z0,L,w,am,ph) in enumerate(((.086,.056,.30,.0105,.013,.4),(.090,.040,.21,.0085,.010,1.9))):
            R0=np.array([s*x0,h[1]+.150,h[2]+z0]);at=lambda k,R0=R0,L=L,am=am,ph=ph,s=s:R0+np.array([s*(.024*math.sin(min(1,k*2.6)*pi/2)-.012*k+am*k**.7*math.sin(ph+k*7.5)),-(L+.04)*k,.028*k+am*.6*k*math.cos(ph+k*7.5)]);b=k_.chain(f'fr{"L" if s>0 else "R"}{m}',[at(f) for f in(.16,.45,.74,1.)],.55,.16,.40,.012);k_.lock(at,w,.006,k_.along(b,.20),[s*.6,0,.8],18,g0=.10,im=k_.tb)
    # the plait: up out of the tie, down behind, forward over the shoulder
    X=lambda x,y,z:[x,h[1]+y,h[2]+z];cv=Hair.curve([X(0,.168,-.128),X(.012,.150,-.196),X(.052,.062,-.216),X(.108,-.022,-.158),X(.142,-.052,-.040),X(.130,-.118,.078),X(.108,-.205,.142),X(.098,-.300,.160),X(.092,-.385,.172),X(.090,-.455,.182)])
    B=k_.chain('br',[cv(q) for q in(.26,.40,.53,.66,.79,1.03)],.66,.24,.46,.032);bf=k_.along(B,.24)
    def out(k):
        # the face of the plait turns from the back of the head to the front of the chest
        t=np.clip((k-.22)/.36,0,1);t=t*t*(3-2*t);return np.array([.35,.25,-1.])*(1-t)+np.array([.55,.10,1.])*t+np.array([.9,.5,0])*4*t*(1-t)*.6
    k_.braid(cv,out,bf,19,.0345,.40);e0=cv(1.)+[0,0,.004];b_=B[-1]
    for i in range(10):a=i/10*2*pi;d=np.array([math.cos(a),0,math.sin(a)*.7]);c.add(strand([e0+d*.004+[0,.012,0],e0+d*.020-[0,.03,0],e0+d*.022-[0,.075,0],e0+d*(.006+.012*rr.rand())-[0,.115+.02*rr.rand(),-.004]],.0110,.0075,b_,[d[0],0,d[2]+1e-3],7,uvx=(.1,.5)),k_.tx,mat='h')
    k_.bow(X(0,.172,-.146),'head',1.12,pi,.24);k_.bow([e0[0],e0[1]+.004,e0[2]+.014],b_,.60,.25,.10)
    for x,y,z,sz in((.070,.206,-.092,.024),(.086,.178,-.076,.019),(.052,.226,-.080,.016)):k_.bloom(X(x,y,z),[1,.75,.15],sz,'head')
    # spring dress, short wine bolero
    body(c,lambda q,t:((q[:,1]>1.30)&(np.abs(q[:,0])<.09)&(q[:,1]<1.44))|(np.abs(q[:,0])>.50)|(q[:,1]<.82),lambda a,P,N:np.where((P[...,1]<.9)[...,None],cloth(np.ones_like(a)*hx('#efe2d2'),shade(a@[.3,.59,.11],.62,.95)),np.clip(a*hx('#fbe4d8')/np.array([.975,.87,.8]),0,1)),512)
    p=merge(F.get('Tops'));p=tri(p,lambda q,t:~((q[:,1]<1.02)&(q[:,1]>.6)&(np.abs(q[:,0])<.4)&(t[:,1]>.52)))
    def paint(P,N,a):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);r=a*IV;ed=.052+.62*np.clip(1.31-y,0,1)**1.6;bo=((z<0)|(ax>ed))&(y>1.155);r=mix(r,WN,bo);r=mix(r,GD,bo&(((z>0)&(ax<ed+.007))|(np.abs(y-1.160)<.0045)));r=mix(r,IV,ax>.500);r=mix(r,GD,np.abs(ax-.497)<.0035);r=mix(r,MT,np.abs(ax-.520)<.003)
        fr=(z>0)&(ax<ed);q=(y-1.03)/.04;r=mix(r,MT*.85,fr&((ax/.007)**2+((q-np.floor(q)-.5)*.04/.007)**2<1)&(y<1.33));r=mix(r,IV*.82,fr&(np.abs(ax-.026)<.0014)&(y<1.36));return r
    garment(c,p,paint,1024);gown(c,'#f8f1e2','#8e2644','#eaf6ee','#8fd4b8',r1=.215,pat='leaf',seed=19,y1=.86);fs=c.fits;c.fits=[];belt(c,1.050,.112,.101,.036,'#8e2644',None,.012);c.fits=fs;shoes(c,'#6a4632')
    y=c.y('neck');c.add(box(0,y-.050,.096,.024,.030,.014,'uchest'),metal(64,64,'#48e0a8','#e0b860',.16));export(c,1.0)
if __name__=='__main__':
    for n in sys.argv[1:]:globals()[n]()
