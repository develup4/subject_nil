import struct,json,io,os,pickle,numpy as np
from PIL import Image
from scipy import ndimage as nd
import os
V=os.environ.get('VRM_DIR',os.path.dirname(os.path.abspath(__file__))+'/vrm')+'/'
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
MAP={'C_Hips':'hips','C_Spine':'spine','C_Chest':'chest','C_UpperChest':'uchest','C_Neck':'neck','C_Head':'head'}
for s in'LR':MAP.update({f'{s}_Shoulder':'sh'+s,f'{s}_UpperArm':'arm'+s,f'{s}_LowerArm':'fore'+s,f'{s}_Hand':'hand'+s,f'{s}_UpperLeg':'leg'+s,f'{s}_LowerLeg':'shin'+s,f'{s}_Foot':'foot'+s,f'{s}_ToeBase':'toe'+s})
def bname(n):
    if n.startswith('J_Bip_'):
        k=n[6:]
        if k in MAP:return MAP[k]
        s=k[0]
        if 'Thumb' in k:return 'th'+('1' if k.endswith('1') else '2')+s
        return 'fi'+('1' if '1' in k else '2')+s
    if 'FaceEye' in n:return 'eye'+('L' if '_L_' in n else 'R')
    return n
class Model:
    def __init__(s,f):
        d=open(V+f+'.vrm','rb').read();L=struct.unpack('<I',d[12:16])[0];g=s.g=json.loads(d[20:20+L]);b=d[28+L:]
        def acc(i):
            a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);n=NC[a['type']];t=CT[a['componentType']];st=v.get('byteStride') or 0
            if st and st!=n*np.dtype(t).itemsize:return np.stack([np.frombuffer(b,t,n,o+st*k) for k in range(a['count'])])
            return np.frombuffer(b,t,a['count']*n,o).reshape(a['count'],n)
        def img(i):
            v=g['bufferViews'][g['images'][i]['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGBA')
        N=g['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])};s.wp={}
        def w(i):
            if i in s.wp:return s.wp[i]
            t=np.array(N[i].get('translation',[0,0,0]),float);s.wp[i]=t+(w(par[i]) if i in par else 0);return s.wp[i]
        s.flip=np.array([-1,1,-1.]);s.bones={}
        for i,n in enumerate(N):
            k=bname(n['name']);p=n
            if k not in s.bones:s.bones[k]=dict(p=w(i)*s.flip,par=bname(N[par[i]]['name']) if i in par else None)
        s.pr=[];mn=[n for n in N if 'mesh' in n]
        for n in mn:
            me=g['meshes'][n['mesh']];sk=[bname(N[j]['name']) for j in g['skins'][n['skin']]['joints']] if 'skin' in n else None
            tn=(me.get('extras') or {}).get('targetNames') or (me['primitives'][0].get('extras') or {}).get('targetNames') or []
            for p in me['primitives']:
                a=p['attributes'];ix=acc(p['indices']).ravel().astype(int);u,iv=np.unique(ix,return_inverse=True);m=g['materials'][p['material']]
                ti=m.get('pbrMetallicRoughness',{}).get('baseColorTexture',{}).get('index')
                q=dict(mat=m['name'],mesh=me['name'],pos=acc(a['POSITION'])[u]*s.flip,nor=acc(a['NORMAL'])[u]*s.flip,uv=acc(a['TEXCOORD_0'])[u].astype(float),idx=iv.reshape(-1,3),jn=np.array(sk,object)[acc(a['JOINTS_0'])[u]] if sk else None,w=acc(a['WEIGHTS_0'])[u].astype(float),tex=img(g['textures'][ti]['source']) if ti is not None else None,mo={})
                for k,t in enumerate(p.get('targets',[])):
                    if 'POSITION' in t:
                        nm=tn[k].split('Fcl_')[-1] if k<len(tn) else str(k);q['mo'][nm]=acc(t['POSITION'])[u]*s.flip
                s.pr.append(q)
        s.sec=[dict(b=[bname(N[j]['name']) for j in x['bones']],st=x['stiffiness'],g=x['gravityPower'],d=x['dragForce'],r=x['hitRadius']) for x in g['extensions']['VRM']['secondaryAnimation']['boneGroups']]
    def get(s,sub):return [cp(p) for p in s.pr if sub in p['mat']]
def load(f):
    c=f'/tmp/m_{f}.pkl'
    if os.path.exists(c):return pickle.load(open(c,'rb'))
    m=Model(f);pickle.dump(m,open(c,'wb'));return m
def cp(p):
    q=dict(p)
    for k in('pos','nor','uv','idx','w'):q[k]=p[k].copy()
    q['jn']=p['jn'].copy();q['mo']={k:v.copy() for k,v in p['mo'].items()};return q
def merge(l):
    o=0;ix=[];mk=set().union(*[p['mo'].keys() for p in l])
    for p in l:ix.append(p['idx']+o);o+=len(p['pos'])
    r=dict(l[0]);
    for k in('pos','nor','uv','w'):r[k]=np.concatenate([p[k] for p in l])
    r['jn']=np.concatenate([p['jn'] for p in l]);r['idx']=np.concatenate(ix);r['mo']={m:np.concatenate([p['mo'].get(m,np.zeros_like(p['pos'])) for p in l]) for m in mk};return r
def keep(p,tm):
    ix=p['idx'][tm];u,iv=np.unique(ix.ravel(),return_inverse=True);q=dict(p)
    for k in('pos','nor','uv','w','jn'):q[k]=p[k][u]
    q['mo']={k:v[u] for k,v in p['mo'].items()};q['idx']=iv.reshape(-1,3);return q
def normals(pos,idx,weld=True):
    n=np.zeros_like(pos);a,b,c=(pos[idx[:,i]] for i in range(3));f=np.cross(b-a,c-a)
    for i in range(3):np.add.at(n,idx[:,i],f)
    if weld:
        k=np.round(pos*1e4).astype(np.int64);_,iv=np.unique(k,axis=0,return_inverse=True);iv=iv.ravel();s=np.zeros((iv.max()+1,3));np.add.at(s,iv,n);n=s[iv]
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def raster(p,W,H=None):
    """texture-space maps of rest position and normal"""
    H=H or W;P=np.zeros((H,W,3),np.float32);N=np.zeros((H,W,3),np.float32);M=np.zeros((H,W),bool);uv=p['uv']*[W,H]-.5
    for t in p['idx']:
        q=uv[t];x0,y0=np.floor(q.min(0)).astype(int)-1;x1,y1=np.ceil(q.max(0)).astype(int)+1;x0=max(x0,0);y0=max(y0,0);x1=min(x1,W-1);y1=min(y1,H-1)
        if x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));a,b,c=q;d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9:continue
        l0=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d;l1=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d;l2=1-l0-l1;e=.75/np.sqrt(abs(d)+1);m=(l0>=-e)&(l1>=-e)&(l2>=-e)
        if not m.any():continue
        L=np.stack([l0[m],l1[m],l2[m]],1);P[Y[m],X[m]]=L@p['pos'][t];N[Y[m],X[m]]=L@p['nor'][t];M[Y[m],X[m]]=1
    i=nd.distance_transform_edt(~M,return_distances=False,return_indices=True);return P[i[0],i[1]],N[i[0],i[1]],M
def fill(rgb,M):
    i=nd.distance_transform_edt(~M,return_distances=False,return_indices=True);return rgb[i[0],i[1]]
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
def lum(im):a=np.asarray(im.convert('RGB'),float)/255;return a@[.3,.59,.11]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a+1e-12),0,1))
def shade(L,lo,hi,g=1.):return np.clip((L-lo)/(hi-lo),0,1)**g
SH=np.array([.60,.60,.80])
def cloth(alb,s,sh=SH,hi=.05):
    """albedo x painted shading: cool shadow, slight highlight"""
    s=s[...,None];return np.clip(alb*(sh+(1-sh)*s)+hi*np.clip(s-.8,0,1)*5*(1-alb)*.6,0,1)
def ramp(t,stops):
    t=np.clip(t,0,1);xs=[s[0] for s in stops];cs=np.array([hx(s[1]) for s in stops]);return np.stack([np.interp(t,xs,cs[:,i]) for i in range(3)],-1)
def mix(a,b,m):m=np.asarray(m)[...,None];return a*(1-m)+b*m
_r=np.random.RandomState(3)
def noise(sh,sc,seed=0):
    r=np.random.RandomState(seed);h=max(2,int(sh[0]/sc)+2);w=max(2,int(sh[1]/sc)+2);a=r.rand(h,w);return nd.zoom(a,(sh[0]/(h-1)+.01,sh[1]/(w-1)+.01),order=3)[:sh[0],:sh[1]]
def folds(H,W,n=7,seed=0,amp=1.,top=.25,bend=.06):
    """painted drapery for a hanging sheet: soft ridges that deepen toward the hem"""
    y,x=np.mgrid[0:H,0:W]/np.array([H,W]).reshape(2,1,1);r=np.random.RandomState(seed);wx=x+bend*(noise((H,W),H/2.2,seed)-.5)*(.3+y)*1.6;s=np.zeros((H,W))
    for k,a in((n,1.),(n*1.9,.45),(n*3.3,.2)):s+=a*np.cos(6.283*(wx*k+r.rand()))*.5
    s=s/1.3;dep=(top+(1-top)*sm(0,1,y))*amp;L=.80+.26*s*dep;c=np.clip((-s-.55)*2.2,0,1)*dep;L-=c*.22;L-=.10*sm(.12,0,y);return np.clip(L+.03*(noise((H,W),H/9,seed+5)-.5),0,1)
