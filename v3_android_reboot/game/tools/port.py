import sys,numpy as np
from PIL import Image
def s2(a):
    h,w=a.shape[:2];p=np.pad(a,((1,1),(1,1),(0,0)),'edge').astype(int);c=p[1:-1,1:-1];u=p[:-2,1:-1];d=p[2:,1:-1];l=p[1:-1,:-2];r=p[1:-1,2:]
    e=lambda x,y:(np.abs(x-y).sum(2)<40)[...,None]
    o=np.zeros((h*2,w*2,4),int)
    o[::2,::2]=np.where(e(l,u)&~e(l,d)&~e(u,r),l,c);o[::2,1::2]=np.where(e(u,r)&~e(u,l)&~e(r,d),r,c)
    o[1::2,::2]=np.where(e(d,l)&~e(d,r)&~e(l,u),l,c);o[1::2,1::2]=np.where(e(r,d)&~e(r,u)&~e(d,l),r,c);return o.astype(np.uint8)
for n in 'syu riel thug claude park mael father kid kisis merchant oldman frank man1 man2 woman1 woman2 roman girl boss'.split():
    a=np.array(Image.open(f'assets/{n}.png'))[:,:55];a=a[:66];a[a[...,3]==0]=0
    for _ in range(3):a=s2(a)
    im=Image.fromarray(a);im=im.resize((330,396),Image.LANCZOS);im.save(f'assets/p_{n}.webp',quality=88)
im=Image.open('assets/cg_syu.png');im=im.crop(im.getbbox());im.thumbnail((900,1250));im.save('assets/cg.webp',quality=88);print(im.size)
