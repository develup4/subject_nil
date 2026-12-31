/* Node에서 three.js(WebGL2)를 그리는 가짜 브라우저 조각: headless-gl + Skia 캔버스 */
const createGL=require('gl');const NC=require('@napi-rs/canvas');const fs=require('fs');
const isC=o=>o&&(o instanceof NC.Canvas||o instanceof NC.Image||(o.constructor&&/Canvas|Image$/.test(o.constructor.name)&&!o.data));
function px(o){const c=o.getContext?o:(()=>{const k=NC.createCanvas(o.width,o.height);k.getContext('2d').drawImage(o,0,0);return k})();const d=c.getContext('2d').getImageData(0,0,c.width,c.height);return {width:c.width,height:c.height,data:new Uint8Array(d.data.buffer,d.data.byteOffset,d.data.length)}}
function flip(p){const {width:w,height:h,data}=p,o=new Uint8Array(data.length);for(let y=0;y<h;y++)o.set(data.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4);return {width:w,height:h,data:o}}
exports.canvas=function(w,h,al){const gl=createGL(w,h,{preserveDrawingBuffer:true,antialias:false,alpha:!!al},{contextType:'webgl2'});if(!gl)throw new Error('no gl');let fy=false;
 const ps=gl.pixelStorei.bind(gl);gl.pixelStorei=(k,v)=>{if(k===gl.UNPACK_FLIP_Y_WEBGL){fy=!!v;return}if(k===gl.UNPACK_COLORSPACE_CONVERSION_WEBGL||k===gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL)return;ps(k,v)};
 const t2=gl.texImage2D.bind(gl),s2=gl.texSubImage2D.bind(gl);
 const I=o=>{let p=isC(o)?px(o):{width:o.width,height:o.height,data:o.data instanceof Uint8Array?o.data:new Uint8Array(o.data.buffer)};return fy?flip(p):p};
 gl.texImage2D=(...a)=>{if(a.length===6){const p=I(a[5]);return t2(a[0],a[1],a[2],p.width,p.height,0,a[3],a[4],p.data)}return t2(...a)};
 gl.texSubImage2D=(...a)=>{if(a.length===7){const p=I(a[6]);return s2(a[0],a[1],a[2],a[3],p.width,p.height,a[4],a[5],p.data)}if(a.length===9&&a[8]&&a[8].width){const p=I(a[8]);return s2(a[0],a[1],a[2],a[3],p.width,p.height,a[6],a[7],p.data)}return s2(...a)};
 const el={width:w,height:h,style:{},addEventListener(){},removeEventListener(){},getContext(){return gl},gl};return el};
exports.save=function(el,f,al){const gl=el.gl,w=el.width,h=el.height,b=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);const c=NC.createCanvas(w,h),x=c.getContext('2d'),im=x.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(b.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);if(!al)for(let i=3;i<im.data.length;i+=4)im.data[i]=255;x.putImageData(im,0,0);if(f)fs.writeFileSync(f,c.toBuffer('image/png'));return c};
exports.install=function(dir){const g=globalThis;g.window=g.window||g;g.self=g;g.innerWidth=800;g.innerHeight=600;g.document=g.document||{createElement:t=>t==='canvas'?NC.createCanvas(4,4):{},createElementNS:(n,t)=>t==='canvas'?NC.createCanvas(4,4):{}};
 g.createImageBitmap=async(b,o)=>{const im=await NC.loadImage(Buffer.from(await b.arrayBuffer()));const w=o&&o.resizeWidth||im.width,h=o&&o.resizeHeight||im.height;const c=NC.createCanvas(w,h);c.getContext('2d').drawImage(im,0,0,w,h);c.close=()=>{};return c};
 if(dir)g.fetch=async u=>{const f=dir+'/'+String(u).split('?')[0].split('/').pop();const ok=fs.existsSync(f);return {ok,status:ok?200:404,arrayBuffer:async()=>{const b=fs.readFileSync(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}}};
