import base64,re,os,subprocess,hashlib,json,sys,shutil
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src=''.join(open('src/'+f).read() for f in os.listdir('src'));txt=''.join(sorted(set(src)|set(map(chr,range(32,127)))|set('…×→□')))
sig=hashlib.md5(txt.encode()).hexdigest();ck='/tmp/f2cache'
if not(os.path.exists(ck) and open(ck).read(32)==sig):
    open('/tmp/s2.txt','w').write(txt);o=''
    def rng(u):
        for a in u.split(','):
            p=a.strip()[2:].split('-');yield int(p[0],16),int(p[-1],16)
    for pkg,name,ws in (('hahmlet','Hah',[700,800]),('ibm-plex-sans-kr','Plex',[400,600])):
        for w in ws:
            for b in re.findall(r'@font-face\s*{[^}]*}',open(f'node_modules/@fontsource/{pkg}/{w}.css').read()):
                u=re.search(r'unicode-range:\s*([^;]+);',b);f=re.search(r'url\(\./files/([^)]+\.woff2)\)',b)
                if not f or not u:continue
                use=[c for c in txt if c.strip() and any(x<=ord(c)<=y for x,y in rng(u[1]))]
                if not use:continue
                open('/tmp/s2.txt','w').write(''.join(use)+' ')
                if subprocess.run(['pyftsubset',f'node_modules/@fontsource/{pkg}/files/{f[1]}','--text-file=/tmp/s2.txt','--flavor=woff2','--layout-features=','--output-file=/tmp/s2.woff2'],stderr=subprocess.DEVNULL).returncode:continue
                o+=f"@font-face{{font-family:{name};font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open('/tmp/s2.woff2','rb').read()).decode()});unicode-range:{u[1]}}}\n"
    open(ck,'w').write(sig+o)
fonts=open(ck).read()[32:]
subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--format=iife','--target=es2020','--outfile=/tmp/w2.js','--log-level=warning'],check=True)
js=open('/tmp/w2.js').read().replace('</script','<\\/script')
css="html,body{margin:0;height:100%;background:#000;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}canvas{display:block;position:fixed;inset:0}#safe{position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}#load{position:fixed;inset:0;display:grid;place-items:center;color:#cfe0ff;font:15px sans-serif}"
v=hashlib.md5(b''.join(open('assets/'+f,'rb').read() for f in sorted(os.listdir('assets')))).hexdigest()[:8]
h='<!DOCTYPE html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Subject Nil 2D</title>\n<meta name="description" content="2003년 학생 게임 Subject Nil의 2D 턴제 SRPG 버전. TP로 걷고 베며, 소울을 모아 오의를 쓰는 전투.">\n<style>'+fonts+css+'</style></head><body><canvas id="c" aria-label="Subject Nil 2D 게임 화면"></canvas><div id="safe"></div><div id="load">읽는 중</div><script>/*A*/window.AV="'+v+'";'+js+'</script></body></html>'
os.makedirs('dist',exist_ok=True);open('dist/index.html','w').write(h)
shutil.copytree('assets','dist/a',dirs_exist_ok=True)
print(len(h)//1024,'KB fonts',len(fonts)//1024)
if 'one' in sys.argv:
    E={};J={};mt={'webp':'image/webp','png':'image/png'}
    for f in sorted(os.listdir('assets')):
        x=f.split('.')[-1]
        if x=='json':J[f]=json.load(open('assets/'+f))
        else:E[f]='data:'+mt[x]+';base64,'+base64.b64encode(open('assets/'+f,'rb').read()).decode()
    os.makedirs('one',exist_ok=True);o=h.replace('/*A*/','window.EMB='+json.dumps(E)+';window.EMJ='+json.dumps(J,separators=(',',':'))+';',1);open('one/index.html','w').write(o);print('one',len(o)/1048576)
