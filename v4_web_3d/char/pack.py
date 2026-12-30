import os;HERE=os.path.dirname(os.path.abspath(__file__))+'/'
import sys,json,gzip,struct,io,pickle,os,subprocess,numpy as np
from PIL import Image
D=HERE+'out/';O=HERE+'../dist/a/';os.makedirs(O,exist_ok=True)
def oct(n):
    n=n/(np.abs(n).sum(1,keepdims=True)+1e-9);x,y,z=n.T;m=z<0;a=np.where(m,(1-np.abs(y))*np.where(x>=0,1,-1),x);b=np.where(m,(1-np.abs(x))*np.where(y>=0,1,-1),y);return np.stack([a,b],1)
def lod(P,I,r):
    open('/tmp/lp','wb').write(P.astype('<f4').tobytes());open('/tmp/li','wb').write(I.astype('<u4').tobytes())
    subprocess.run(['node',HERE+'lod.mjs',str(r)],check=True);return np.fromfile('/tmp/lo','<u4').reshape(-1,3)
def geom(g,parts,r=None,face=False,hd=None):
    P=g['P'];lo,hi=P.min(0),P.max(0);q=np.round((P-lo)/(hi-lo)*65535).astype('<u2');N=g['N'].copy();N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    if face:
        s=P-(np.array(hd)+[0,.07,-.01]);s/=np.linalg.norm(s,axis=1,keepdims=True);N=N*.4+s*.6;N/=np.linalg.norm(N,axis=1,keepdims=True)
    w=g['W']/g['W'].sum(1,keepdims=True);wi=np.floor(w*255+.5).astype(int);wi[np.arange(len(wi)),wi.argmax(1)]+=255-wi.sum(1)
    I=g['I'].astype('<u2');assert len(P)<65536
    A=[q.tobytes(),np.round(oct(N)*32767).astype('<i2').tobytes(),np.round(np.clip(g['T'],0,1)*65535).astype('<u2').tobytes(),g['J'].astype('u1').tobytes(),wi.astype('u1').tobytes(),np.round(np.clip(g['X']*[1,100],0,255)).astype('u1').tobytes(),I.tobytes()]
    m=dict(n=len(P),i=I.size,lo=lo.round(5).tolist(),hi=hi.round(5).tolist())
    if r:L=lod(P,g['I'],r).astype('<u2');m['i2']=L.size;A.append(L.tobytes())
    return m,A
tot=0
for k in sys.argv[1:]:
    d=pickle.load(open(D+k+'.pkl','rb'));js=d['js'];assert len(js['bones'])<256
    bm,ba=geom(d['body'],0,.42);hd=[b for b in js['bones'] if b[0]=='head'][0][2:]
    # draw order on the face: skin, mouth, white, iris, highlight, liner, lash, brow
    f=d['face'];fm,fa=geom(f,0,None,True,hd);mo=np.stack(d['mo']);s=np.abs(mo).max();ma=np.round(mo/s*32767).astype('<i2').tobytes()
    js['b']=bm;js['f']=fm;js['ms']=float(s);js['mn']=len(d['mo']);raw=b''.join(ba)
    if len(raw)%2:raw+=b'\0'
    js['fo']=len(raw);raw+=b''.join(fa)
    if len(raw)%2:raw+=b'\0'
    js['mo']=len(raw);raw+=ma;z=gzip.compress(raw,9,mtime=0)
    def wp(p,sz,q):
        im=Image.open(p)
        if im.width>sz:im=im.resize((sz,sz),Image.LANCZOS)
        b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);return b.getvalue()
    B=wp(D+k+'_b.png',2048,82);F=wp(D+k+'_f.png',1024,88);js['tw']=min(2048,Image.open(D+k+'_b.png').width);js['s']=[len(z),len(B),len(F)];j=json.dumps(js,separators=(',',':')).encode()
    o=struct.pack('<I',len(j))+j+z+B+F;open(O+k+'.bin','wb').write(o);tot+=len(o);print(k,len(o)//1024,'KB geo',len(z)//1024,'tex',len(B)//1024,len(F)//1024,'verts',bm['n'],'tris',bm['i']//3,bm['i2']//3)
print('total',tot//1024)
