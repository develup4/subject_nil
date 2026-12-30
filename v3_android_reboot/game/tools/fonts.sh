cat src/*.js src/*.html | python3 -c "import sys;s=set(sys.stdin.read());s|=set(map(chr,range(32,127)));open('/tmp/ch.txt','w').write(''.join(sorted(c for c in s if ord(c)>=32)))"
G=node_modules/galmuri/dist;ls node_modules/@fontsource/gowun-batang/files | head -3 >/dev/null
pyftsubset $G/Galmuri11-Bold.ttf --text-file=/tmp/ch.txt --flavor=woff2 --output-file=/tmp/gal.woff2
python3 - <<'P'
import base64,re,os
css=open('node_modules/@fontsource/gowun-batang/400.css').read();txt=set(open('/tmp/ch.txt').read());o='@font-face{font-family:Gal;src:url(data:font/woff2;base64,'+base64.b64encode(open('/tmp/gal.woff2','rb').read()).decode()+')}'
n=0
def rng(u):
    for a in u.split(','):
        a=a.strip()[2:];p=a.split('-');yield int(p[0],16),int(p[-1],16)
for b in re.findall(r'@font-face\s*{[^}]*}',css):
    u=re.search(r'unicode-range:\s*([^;]+);',b);f=re.search(r'url\(\./files/([^)]+\.woff2)\)',b)
    if not f:continue
    use=[c for c in txt if not u or any(x<=ord(c)<=y for x,y in rng(u[1]))]
    if len([c for c in use if c.strip()])<1:continue
    open('/tmp/s.txt','w').write(''.join(use));os.system(f"pyftsubset node_modules/@fontsource/gowun-batang/files/{f[1]} --text-file=/tmp/s.txt --flavor=woff2 --output-file=/tmp/s.woff2 2>/dev/null")
    o+='@font-face{font-family:Bat;src:url(data:font/woff2;base64,'+base64.b64encode(open('/tmp/s.woff2','rb').read()).decode()+')'+(';unicode-range:'+u[1] if u else '')+'}';n+=1
open('/tmp/fonts.css','w').write(o);print(n,len(o)//1024,'KB fonts')
P
