import base64,re,os,subprocess,shutil
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
shutil.copytree('assets','dist/a',dirs_exist_ok=True)
shutil.copytree('music','dist/m',dirs_exist_ok=True)
src=''.join(open('src/'+f).read() for f in os.listdir('src'));txt=set(src)|set(map(chr,range(32,127)))
def rng(u):
    for a in u.split(','):
        p=a.strip()[2:].split('-');yield int(p[0],16),int(p[-1],16)
def fam(pkg,name,ws,txt=txt):
    o=''
    for w in ws:
        css=open(f'node_modules/@fontsource/{pkg}/{w}.css').read()
        for b in re.findall(r'@font-face\s*{[^}]*}',css):
            u=re.search(r'unicode-range:\s*([^;]+);',b);f=re.search(r'url\(\./files/([^)]+\.woff2)\)',b)
            if not f or not u:continue
            use=[c for c in txt if c.strip() and any(x<=ord(c)<=y for x,y in rng(u[1]))]
            if not use:continue
            open('/tmp/s.txt','w').write(''.join(use)+' ')
            if os.system(f"pyftsubset node_modules/@fontsource/{pkg}/files/{f[1]} --text-file=/tmp/s.txt --flavor=woff2 --layout-features='' --output-file=/tmp/s.woff2 2>/dev/null"):continue
            o+=f"@font-face{{font-family:{name};font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open('/tmp/s.woff2','rb').read()).decode()});unicode-range:{u[1]}}}\n"
    return o
k='/tmp/fcache';sig=str(hash(''.join(sorted(txt))))
import hashlib;sig=hashlib.md5((''.join(sorted(txt))+open('src/credits.js').read()+open('src/battle.js').read()).encode()).hexdigest()
if not(os.path.exists(k) and open(k).read(32)==sig): open(k,'w').write(sig+fam('hahmlet','Hah',[400,700])+fam('ibm-plex-sans-kr','Plex',[400,600])+fam('noto-serif-kr','Hj',[700],set(c for c in open('src/battle.js').read() if '\u4e00'<=c<='\u9fff' or '\uf900'<=c<='\ufaff'))+fam('iceland','Ice',[400],set(map(chr,range(33,127))))+fam('nanum-myeongjo','Myeong',[400],set(map(chr,range(33,127)))|set(re.sub(r'\s','',re.sub(r'//.*','',open('src/credits.js').read())))))
import sys;sys.path.insert(0,'tools');from dots import dots
fonts=open(k).read()[32:]+dots('ibm-plex-sans-kr','PlexD')+dots('hahmlet','HahD')
subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--format=iife','--target=es2020','--outfile=/tmp/w.js','--log-level=warning'],check=True)
js=open('/tmp/w.js').read().replace('</script','<\\/script')
h='<!DOCTYPE html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Subject Nil</title>\n<meta name="claude:search" content="Subject Nil(제목 없음), 브라우저에서 바로 하는 한국어 3D 실시간 SRPG. 칸을 눌러 움직이며 파이어볼을 피하고 받아치는 전투와, 슬픔을 잊은 검사 슈린츠의 이야기를 즐기는 게임. 2003년 학생 게임의 웹 리부트. Real-time tactical RPG, web game remake.">\n<style>'+fonts+open('src/style.css').read()+'</style></head><body><canvas id="c"></canvas>'+open('src/body.html').read()+'<script>/*A*/window.AV="'+hashlib.md5(b''.join(open('dist/a/'+f,'rb').read() for f in sorted(os.listdir('dist/a')))).hexdigest()[:8]+'";'+js+'</script></body></html>'
os.makedirs('dist',exist_ok=True);open('dist/index.html','w').write(h);print(len(h)//1024,'KB, fonts',len(fonts)//1024)
# the list the Android app compares with its own copy: version, then hash, size and path of every file
import json
def one_(p):
    b=open('dist/'+p,'rb').read();return f'{hashlib.sha256(b).hexdigest()} {len(b)} {p}'
v=[int(x) for x in json.load(open('package.json'))['version'].split('.')]
open('dist/files.txt','w').write('\n'.join([str(v[0]*10000+v[1]*100+v[2])]+[one_(p) for p in ['index.html']+[d+'/'+f for d in'am' for f in sorted(os.listdir('dist/'+d))]])+'\n')

import json
one=h.replace('/*A*/','window.ASSETS='+json.dumps({f[:-4]:base64.b64encode(open('dist/a/'+f,'rb').read()).decode() for f in sorted(os.listdir('dist/a'))})+';',1)
os.makedirs('one',exist_ok=True);open('one/index.html','w').write(one);print('single',len(one)/1048576)
