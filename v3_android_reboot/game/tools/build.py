import base64,glob,json,os,subprocess,sys
os.chdir(sys.argv[1]);entry=sys.argv[2];out=sys.argv[3]
a={}
for f in sorted(glob.glob('assets/*')):
    n,e=os.path.splitext(os.path.basename(f))
    if e in('.png','.webp') and n!='cg_syu': a[n]=f'data:image/{e[1:]};base64,'+base64.b64encode(open(f,'rb').read()).decode()
subprocess.run(['npx','esbuild',entry,'--bundle','--minify','--format=iife','--target=es2020','--outfile=/tmp/b.js','--log-level=warning'],check=True)
js=open('/tmp/b.js').read().replace('</script','<\\/script')
css=open('src/style.css').read() if os.path.exists('src/style.css') else ''
fonts=open('/tmp/fonts.css').read() if os.path.exists('/tmp/fonts.css') else ''
body=open('src/body.html').read() if os.path.exists('src/body.html') else ''
h='<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Subject Nil</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}#c{position:fixed;inset:0;width:100%;height:100%;display:block}'+fonts+css+'</style></head><body><canvas id="c"></canvas>'+body+'<script>window.ASSETS='+json.dumps(a)+'</script><script>'+js+'</script></body></html>'
open(out,'w').write(h);print(out,len(h)//1024,'KB')
