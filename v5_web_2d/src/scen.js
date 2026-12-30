import {G,Actor,cam,post,to,hold,tween,wait as W,part,burst,light,ring,pillar,slash,trail,rnd,clearFx,clamp,map,loadMap,project,fx,img,loadS,loadB,view} from './g.js';
import {sfx,playBgm} from './audio.js';
import {UI,setSkip,push,pop1,talkReset,clearPops} from './ui.js';
import {battle} from './battle.js';
export const flags={route:0};
const PT={슈린츠:'syu',리엘:'riel',괴한:'thug',괴한들:'thug',일행:'thug','어린 슈린츠':'kid',아버지:'father',상인:'merchant',노인:'oldman',키시스:'kisis',파크:'park',마엘:'mael',클로드:'claude',프랭크:'frank',로만:'roman',행인1:'man1',행인2:'woman1',마을사람1:'man2',마을사람2:'woman2'};
const PIT={syu:.8,riel:1.15,thug:.55,kid:1.6,father:.6,merchant:.72,oldman:.66,kisis:1.5,park:.7,mael:.55,claude:1.25,frank:.6,roman:.62};
let C={};
const A=(n,s,x,z,d=0,o={})=>{const a=new Actor(s,x,z,{dir:d,...o});a.name=n;C[n]=a;return a;};
const clear=()=>{for(const a of[...G.actors])a.remove();C={};clearFx();clearPops();talkReset();};
const out=(t=.8)=>to(post,{fade:1},t),inn=(t=.9)=>to(post,{fade:0},t);
const look=(x,z,d,t=1.2)=>{home=null;hold(cam,'x','z');return to(cam,{x,z},t);};
let home=null;
const cine=v=>{if(!v)setSkip(false);};const endShot=()=>{talkReset();if(home&&!G.skip){const h=home;home=null;hold(cam,'x','z');to(cam,h,.8);}home=null;};
async function stage(m,mood,o={}){clear();await loadMap(m,{mood,...o});hold(cam,'x','z');home=null;cam.x=o.x||0;cam.z=o.z||0;view.pad=view.padT=0;post.red=0;post.dim=0;setSkip(true);if(o.bgm)playBgm(o.bgm);}
const mood=(k,n,t)=>{if(k==='syu')return /!\?|뭐|우욱|정말/.test(t)?'wide':/!/.test(t)?'angry':'';if(k==='kid')return /울|가지마|헤어|싫|하지만/.test(t)?'sad':/와아|정말!/.test(t)?'smile':'';if(/이익|칫|쳇|이보라구|감히|에잇|네놈/.test(t))return'angry';if(/하하|허허|헤헤|헤에|후후|반가워|축하|~|고맙/.test(t))return'smile';if(/!\?|\?!|!!|뭐|이런|정말인가/.test(t))return'wide';if(/미안|불행|마지막|못할|힘들|울지/.test(t))return'sad';return'';};
const HP={kisis:'hips'};
// "이름|대사" one line per box. "이름@k|대사" picks another body. "*이름" is an inner monologue.
async function T(txt){for(const l of txt.trim().split('\n')){if(G.skip)break;const i=l.indexOf('|');let n=l.slice(0,i).trim(),t=l.slice(i+1).trim(),mono=false;if(n[0]==='*'){mono=true;n=n.slice(1);}let p=PT[n];const k=n.indexOf('@');if(k>0){p=n.slice(k+1);n=n.slice(0,k);}
  const a=C[n]||(k>0?Object.values(C).find(q=>q.k===p):null);if(a&&post.fade<.5&&!mono){if(!home)home={x:cam.x,z:cam.z};hold(cam,'x','z');to(cam,{x:a.x*.8+home.x*.2,z:a.z+(view.portrait?1.6:.9)},.5);}
  if(a&&HP[p]&&!a.path&&a.pose==='stand'&&!a.armed)a.pose=HP[p];
  await UI.say(n,t,{p,mono,pitch:PIT[p],emo:mood(p,n,t)});if(a&&HP[p]===a.pose)a.pose='stand';}endShot();}
const emo=(a,ch,c='')=>{if(!G.skip)UI.pop(a,ch,c||'say');};
const flashW=async(t=.5)=>{sfx('flash');post.fc='#fff';await to(post,{flash:1},.12);await W(t);};
const unflash=(t=1.2)=>to(post,{flash:0},t);
// the pendant, held up to the light
function pendantUp(a){let t=0;const u=dt=>t+=dt;G.updaters.add(u);const L=push({draw(g){const w=view.W,h=view.H,x=w/2,y=h*.4+Math.sin(t)*3;g.globalAlpha=1-post.fade;g.fillStyle='rgba(2,6,14,.82)';g.fillRect(0,0,w,h);g.save();g.globalCompositeOperation='lighter';const r=g.createRadialGradient(x,y,4,x,y,150);r.addColorStop(0,'rgba(90,255,170,.55)');r.addColorStop(.4,'rgba(30,140,90,.25)');r.addColorStop(1,'rgba(0,40,20,0)');g.fillStyle=r;g.fillRect(x-150,y-150,300,300);g.restore();g.strokeStyle='#d8b050';g.lineWidth=2;g.beginPath();g.moveTo(x,y-46);g.quadraticCurveTo(x-10,y-120,x-34,-4);g.moveTo(x,y-46);g.quadraticCurveTo(x+10,y-120,x+34,-4);g.stroke();g.lineWidth=5;g.beginPath();g.arc(x,y,45,0,7);g.stroke();g.strokeStyle='#fff2b0';g.lineWidth=1.5;g.beginPath();g.arc(x,y,45,3.4,5.2);g.stroke();const q=Math.cos(t*.8),P=[[0,-34],[20*q,0],[0,34],[-20*q,0]],f=(a,b,c,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x+a[0],y+a[1]);g.lineTo(x+b[0],y+b[1]);g.lineTo(x+c[0],y+c[1]);g.fill();},m=[-20*Math.sin(t*.8)*.6,0];f(P[0],P[1],m,'#8dffc4');f(P[1],P[2],m,'#1f9a63');f(P[2],P[3],m,'#127048');f(P[3],P[0],m,'#46d890');g.fillStyle='#fff';g.globalAlpha*=.5+.5*Math.sin(t*3);g.fillRect(x-7,y-20,2,10);g.fillRect(x-11,y-16,10,2);g.globalAlpha=1;}});return()=>{G.updaters.delete(u);pop1(L);};}
const KEYS=['syu','riel','thug','kid','father','merchant','oldman','kisis','park','mael','claude','frank','roman','man1','man2','woman1','woman2','girl','ghost','ghostred','slime','slimeb','mush','boss','mage'];
export async function preload(i){const src=CH[i][1].toString();const ks=KEYS.filter(k=>new RegExp('["\'`]'+k+'["\'`]').test(src));const b=new Set(ks.filter(k=>!/ghost|slime|mush|boss/.test(k)));for(const n in PT)if(src.includes(n))b.add(PT[n]);await Promise.all([...ks.map(loadS),...[...b].map(k=>loadB(k).catch(()=>0))]);}
async function s1(){ // S#1 집
  post.fade=1;await stage('house','indoor',{pendant:1,d:15,x:0,z:.4});playBgm(null);
  await W(.6);sfx('door');await W(.9);for(let i=0;i<5;i++){sfx('step');await W(.28);}
  await T(`리엘|흠... 아직 소년은 돌아오지 않았군요.`);await W(.4);await T(`리엘|자, 어서 일을 시작하도록 하죠.`);
  for(let i=0;i<4;i++){sfx('step');await W(.22);}
  const r=A('리엘','riel',1.2,-3,2),g1=A('괴한','thug',4.2,-1,2),g2=A('g2','thug',-5,2.4,3),g3=A('g3','thug',-2.6,4.2,2);const q=[3.6,4.7,5.8].map((x,i)=>A('q'+i,'thug',x,4.4,0));
  playBgm('tension');UI.place('르노 섬','슈린츠의 집');await inn(1.4);
  g1.go([[4.2,2.6]],1.3).then(()=>g1.dir=2);g2.go([[-5,-1.6]],1.3).then(()=>g2.dir=1);g3.go([[-5.4,4.2]],1.3).then(()=>g3.dir=1);
  await W(1.6);emo(g1,'...');await T(`괴한|......`);
  await r.go([[1.2,-1.7]],1.8);r.dir=0;look(.4,-.4,11);await W(.5);
  await T(`리엘|아, 여기 있군요... 이런! 이렇게 귀중한 물건을 거실에 방치해 두다니...`);
  r.pose='cast';r.emo='';look(.8,-.6,6.5,1.2);sfx('magic');r.glow(.3,1.6,.7);for(let k=0;k<26;k++){if(!G.skip){for(let i=0;i<4;i++){const a=rnd(6.28);part({x:.5+Math.cos(a)*1.3,y:1+rnd(-.5,.9),z:Math.sin(a)*.8,vx:-Math.cos(a)*1.5,vz:-Math.sin(a),vy:rnd(-.1,.5),l:.8,s:.3,r:.3,gg:2.2,b:.8,k:i%2?3:0});}light(.5,1.6,.2,0x60ff9a,22,.25);}await W(.08);}
  ring(.5,0,{c:[.6,4,1.6],s:5,d:.8});r.glow(0,0,0);r.pose='stand';look(.6,-.5,10,1);
  await W(.5);await T(`리엘|게다가... 장치라고는 찾아볼 수도 없군요...\n리엘|그 흔한 보호마법도 없다니... 너무 허술한걸요? ......설마!\n리엘|소년은 아직 아무것도 알지 못하는 건가!?`);
  {const m0=map;const im=await img('m_house0.webp');const g=m0.pl.getContext('2d');g.drawImage(im,0,0);m0.px=g.getImageData(0,0,m0.W,m0.H).data;}await UI.item('리엘, 펜던트 획득!');await out();
  r.x=2;r.z=2.9;r.dir=0;[g1,g2,g3].forEach((a,i)=>{a.path=null;a.walking=false;a.x=.2;a.z=1.6+i*1.2;a.dir=3;});q.forEach((a,i)=>{a.x=3.8;a.z=1.6+i*1.2;a.dir=2;});cam.x=2;cam.z=2.4;await W(.6);await inn();
  await T(`리엘|자... 여러분이 하셔야 할 일에 대해서는 잘 알고 계시겠지요?\n일행|......\n리엘|어쨌거나 일은 제대로 수행해 주시길...\n리엘|그다지 기대하지도 않지만 말이죠. 후후후...\n일행|......`);
  q.forEach((a,i)=>W(.5+i*.35).then(()=>a.go([[3.4,4.6],[2,6.4]],2)));await r.go([[2,4.7]],1.8);await W(.6);r.dir=1;await T(`리엘|쳇! 여전히 기분 나쁜 녀석들이군!`);r.dir=0;sfx('door');r.go([[2,7]],1.8);await out(1);for(let i=0;i<4;i++){sfx('step');await W(.3);}await W(.5);
  cine(false);clear();await UI.card('펜던트','1화');}
async function s2(){ // S#2 시장
  await stage('market','day',{d:13,x:-2,z:-1,bgm:'town'});const m=A('상인','merchant',2.2,-3.5,0),w=A('g','girl',7,-3.2,0),v1=A('v1','man1',-6.4,-2.4,1),v2=A('v2','woman1',-1.4,2.6,0,{speed:1.4}),v3=A('v3','man2',6.4,2.4,0,{speed:1.3});const s=A('슈린츠','syu',7.5,5.4,1);
  v2.go([[-7,2.6],[4,2.6],[-7,2.6]]);v3.go([[6.4,4],[-3,4],[6.4,4]]);
  UI.place('르노 섬','시장');cam.x=5;cam.z=1;await inn(1.2);look(2.6,-1.4,11.5,3);emo(w,'♪');await s.go([[7.5,1],[2.2,1],[2.2,-1.9]],2.6);s.dir=1;
  await T(`슈린츠|이스테니아산 민트가 떨어졌습니다만, 오늘이 보급품이 들어오는 날이라고 알고 있습니다.\n상인|오, 그래 또 청년 자넨가? 이스테니아산 민트를 찾는 게지? 이맘때쯤이면 항상 내게서 민트를 사가지 않았는가?\n상인|그런데 오늘은 조금 늦게 왔구만. 내 단골손님이 아니었다면 구경도 못했을걸세! 하하하하`);
  await UI.item('슈린츠, 돈을 건넸다.');s.dir=0;await s.go([[2.2,-.4]],2);await T(`상인|하하하하!! 여전히 말이 없는 청년이로군. 잠시만 기다려 보게나!\n슈린츠|......\n상인|아마도... 이번을 마지막으로 이스테니아산 민트를 찾아보기 어렵게 될 걸세...\n상인|그리고 다른 상인들에게서도 찾아보기는 힘들 게야...`);
  await s.go([[2.2,-1.9]],2);s.dir=1;emo(s,'?');await T(`슈린츠|......왜죠?\n상인|하하, 그런 표정 짓지 말게. 나라고 좋겠는가? 요즘 대륙 상황이 말이 아니거든...\n상인|수도를 중심으로 이곳저곳에서 마물들이 기승을 부린다구...\n상인|게다가 이스테니아산 민트같이 수도를 지나 산맥을 하나 더 넘어야 하는 상품은 평소에도 구하기 힘들었지만, 요즘 같은 때에는 더욱 힘들어졌지.\n상인|잘 팔리는 상품도 아니니 목숨 걸고 대륙 동쪽 끝으로 가려는 상인은 없을 게야. 아! 그리고 이건 선물일세.\n상인|내가 이 마을을 찾는 것도 이게 마지막이 될 테니까.`);
  await UI.item('슈린츠, 민트를 받았다!');await T(`슈린츠|이야기... 감사합니다. 그럼 전 이만...`);s.go([[2.2,1.6],[-9,1.6]],2.8);await W(2.2);look(2.2,-2.4,9.5,2.5);await W(1.2);
  await T(`상인|더 이상은 자네와의 약속을 지킬 수 없겠군...\n상인|솔직히 말하자면 난 아직도 자네가 무엇을 생각하는지 알 수가 없네... 허허!\n상인|자넨 그 아일 생각한다지만... 오히려 그 아이에겐 그것이 불행일지도...\n상인|이런! 시간이 벌써 이렇게 됐나... 그럼 나도 이제 돌아가 봐야겠군...\n상인|이제 이곳도 마지막인가?`);await out(1.2);
  // S#3 거리
  await stage('street','dusk',{d:14,z:-2,bgm:'tension'});const r=A('리엘','riel',-.7,-9.4,0),t=[-1.7,-.7,.3].map((x,i)=>A('t'+i,'thug',x,-10.8-(i%2)*.4,0)),p1=A('행인1','man1',-3.4,-.4,0),p2=A('행인2','woman1',-2.3,-.2,0),y=A('슈린츠','syu',1.1,9,1);
  UI.place('르노 섬','시장 거리');await inn();r.go([[-.7,-3.6]],1.7);t.forEach((a,i)=>a.go([[a.x,-5-(i%2)*.4]],1.7));await W(1);await T(`행인1|저 사람들은 누구지? 처음 보는데... 대륙에서 온 여행자들인가?\n행인2|글쎄요... 행색을 보아서는 여행자는 아닌 것 같고... 뭐하는 사람들일까?`);
  look(0,0,12,3);r.go([[-.7,-.2]],1.5);t.forEach((a,i)=>a.go([[a.x,-1.6-(i%2)*.4]],1.5));await y.go([[1.1,.3]],2.4);y.dir=1;await W(.7);G.speed=.55;y.dir=2;r.dir=3;look(.2,0,8.5,1.4);await W(1.6);G.speed=1;r.dir=0;
  await T(`리엘|이런이런... 배 시간에 늦어버리면 곤란해진다구요.\n리엘|계획이 틀어지기 전에 어서 서둘러야겠군요.`);r.go([[-.7,10]],3.4);t.forEach((a,i)=>W(.12*i).then(()=>a.go([[a.x,9.4]],3.6)));await W(1);y.dir=0;look(.6,1,11,1.5);await W(1.6);
  await T(`슈린츠|......이상한 놈들이군......`);y.go([[1.1,-10]],2.6);await W(2.2);await out(1.1);}
async function s4(){ // S#4 묘지
  await stage('cemetery','gray',{d:14,z:3,bgm:'tension'});const s=A('슈린츠','syu',0,8.4,1);UI.place('르노 섬','묘지');await inn(1.4);look(0,1,12.5,3);await s.go([[0,3]],2.2);s.dir=1;await W(.7);await T(`슈린츠|......`);
  s.dir=2;await W(.7);s.dir=3;await W(.7);s.dir=1;await W(.3);emo(s,'!','warn');await W(.8);await s.go([[0,1.4]],1.3);s.dir=1;await T(`슈린츠|...귀찮게 하지 말고 그만, 정체를 드러내라!`);
  sfx('tele');const g=[[-2.6,-1.8],[0,-3],[2.6,-1.6]].map(([x,z],i)=>{const a=A('괴한'+i,'thug',x,z,0);a.appear(.6);pillar(x,z,{c:[1.2,.6,3],s:.7,h:4});return a;});const h=A('gh','ghost',-4,-.4,0);h.appear(1);await W(1);
  await T(`괴한들|......\n슈린츠|그놈들과 한패인가.`);await out(.5);clear();cine(false);
  await battle({map:'cemetery',mood:'gray',lv:0,title:'묘지의 매복',tut:1,noRage:true,allies:[['syu',6,8]],waves:[[['thug',4,4],['thug',8,4]],[['mage',6,2],['ghost',3,5]],[['thug',5,3],['ghost',8,4],['mage',9,2]]]});}
async function s5(){ // S#5 집 앞
  await stage('hill','dusk',{d:14,z:1,bgm:'tension'});const s=A('슈린츠','syu',0,7.4,1),g=[[-1.8,-2.6],[0,-3.2],[1.8,-2.6]].map(([x,z],i)=>A('괴한'+(i||''),'thug',x,z,0));UI.place('르노 섬','슈린츠의 집 앞');await inn(1.2);look(0,-.4,12,2.4);await s.go([[0,1]],2.8);
  await T(`슈린츠|네놈들은 누구냐!?\n괴한들|......\n슈린츠|흥! 끝까지 아무 말 하지 않을 셈인가!`);await out(.5);clear();cine(false);
  await battle({map:'hill',mood:'dusk',lv:1,title:'집을 지켜라',allies:[['syu',6,8]],waves:[[['thug',4,3],['thug',7,3],['ghost',2,5]],[['mage',3,1],['mage',9,1],['thug',6,2],['ghostred',6,0]]]});
  // interrogation, night
  await stage('hill','night',{d:11,z:-.6});playBgm(null);const y=A('슈린츠','syu',0,2,1),k=A('괴한','thug',0,-1.6,0);k.pose='kneel';await inn(1.6);
  await T(`슈린츠|다시 한번 묻겠다. 네놈들은 누구고 무엇 때문에 나의 집을 침입한 거냐!?\n괴한|......`);await y.go([[0,.2]],1.6);await T(`슈린츠|네놈! 어차피 너희의 계획은 실패했다.\n슈린츠|어째서 나를 공격하는지는 알 수 없지만, 바른대로 말해라. 네놈은 너의 목숨이 아깝지도 않느냔 말이다.\n괴한|훗훗! ...우리의... 계획은... 실패하지... 않았다.\n슈린츠|뭐라고!?\n괴한|나의 목숨이 아깝지 않느냐고 물었나... 소년?\n괴한|'그'를 위해서라면... 이까짓 목숨은...!`);
  k.pose='stand';k.arm(true);y.arm(true);endShot(1);look(0,-.2,6.5,.3);k.play('smash',.45);k.go([[0,-.7]],7);y.play('guard',.8);sfx('swing');await W(.16);slash(0,1,-.2,{s:3,c:[4,1.6,1]});sfx('parry');G.shake=.7;light(0,1,-.2,0xffe0b0,46,.3);burst(0,1.1,-.2,24,{r:3,gg:2.2,b:1,k:1,s:.07,v:6});await W(.5);
  await T(`슈린츠|어리석은 짓!\n괴한|훗... 그럴지도...\n슈린츠|!?`);const b=A('괴한2','thug',0,1.6,1);b.appear(.15);sfx('tele');await W(.35);b.arm(true);b.play('smash',.4);b.go([[0,.9]],9);slash(0,1,.6,{s:3.6,c:[4,.6,.5]});await W(.1);await flashW(.5);
  // S#6 회상 1
  await stage('mountain','memory',{d:13,x:0,z:.4,});playBgm('memory');const c=A('어린 슈린츠','kid',-2.6,.8,3,{scale:.62}),f=A('아버지','father',2.2,.8,3,{});unflash(1.8);UI.place('회상','어느 산');await W(1);
  await c.go([[.6,.8]],3);await T(`어린 슈린츠|아빠! 가지마!... 가지마 아빠!`);f.dir=2;await W(.3);
  await T(`아버지|하하! 난 아직 가지 않는단다.\n어린 슈린츠|저... 정말?\n아버지|그렇단다. 그리고 슈린츠, 이제 아빠라고 부르지 마렴. 너도 다 컸잖니?\n어린 슈린츠|하지만... 하지만... 내가 아버지라고 부르면 아빠는 가 버릴 거잖아!\n아버지|응?... 어째서 그런 생각을 했니?\n어린 슈린츠|...아빠는 항상 내가 크면 언젠가는 헤어져야 한다고 혼자서 말했잖아? 내가 그런 것도 모를 줄 알아?\n아버지|하하!... 하지만 슈린츠, 언제까지나 내가 네 곁에 있을 순 없잖니?\n어린 슈린츠|하지만... 그래도 그냥 나랑 살아... 가지마 아빠, 응?`);
  emo(c,'훌쩍','cyan');await f.go([[1.5,.8]],1.2);await T(`아버지|아가야, 울지 마렴. 헤어지더라도 곧 다시 만나게 될 거란다... 언젠가는...\n어린 슈린츠|......\n아버지|하하! 슈린츠, 오늘은 네 생일이잖니? 이제 기분 풀거라. 언젠가 헤어진다 하더라도 지금은 아니란다.\n아버지|그리고 이건 네 선물이란다.\n어린 슈린츠|...선물?\n아버지|자! ...받으렴. 생일 축하한다, 아들아!`);
  await UI.item('어린 슈린츠, 사탕을 받았다.');await T(`어린 슈린츠|...에게... 겨우 사탕이야?... 난 이미 5살인걸......\n아버지|하지만 이건 보통 사탕이 아닌걸?\n어린 슈린츠|응?... 그럼 뭐야?`);look(1,.4,8.5,3);await T(`아버지|그건... 슬픔을... 잊게... 해... 준단다......`);c.emo='smile';c.jump(.4,.4);
  await T(`어린 슈린츠|와아~! 정말!? 그럼 나 더 이상 울지 않아도 되는 거야? 아빠처럼 강해질 수 있는 거야?\n아버지|응? 강해지다니?\n어린 슈린츠|그치만... 아빠는 울지 않는걸...\n아버지|하하... 그럴지도 모르겠구나.`);await flashW(.6);
  await stage('hill','night',{d:10,z:0});playBgm(null);const z=A('슈린츠','syu',0,.4,0);z.lean=1.4;z.eyes=0;const d1=A('d1','thug',-1.9,-.4,3),d2=A('d2','thug',2.0,.4,2);d1.lean=-1.45;d2.lean=1.5;unflash(2);await W(1);
  await T(`*슈린츠|나는... 그 후로 슬픔을 잊을 수 있었지만, 기억 또한 잊혀져 간다.\n*슈린츠|스스로 무너져 내리는 고통 속에서, 나는 나 자신의 슬픔을 잃어버리는 것이다. 나의 의지와는 관계없이...\n*슈린츠|내가 나를 잊는 순간, 더 이상의 나는 이 세상에 존재하지 않을지도 모르는 두려움 속에서...\n*슈린츠|나는 이 세상에서 잊혀져 가는 것이다.`);
  z.lean=0;z.eyes=1;z.pose='down';await W(1.1);z.pose='stand';await W(.5);z.dir=2;await W(.6);z.dir=3;await W(.6);z.dir=0;await T(`슈린츠|우욱!... 이 느낌은 영원히 익숙해질 것 같지는 않군!`);z.go([[0,-4.6]],2);await W(1.6);sfx('door');await out(1);}
async function s7(){ // S#7 집 + S#8 회상 2
  await stage('house','indoorNight',{d:13,z:1});playBgm('tension');const s=A('슈린츠','syu',2,4.8,1);await inn(1.2);look(.8,-.2,10,2.6);await s.go([[2,2],[1.4,1.6]],2);s.dir=1;await W(.8);emo(s,'...');
  await T(`슈린츠|과연... 그놈들의 목적은 펜던트였군. 더 이상...`);await out(.4);const pc=pendantUp(s);playBgm('memory');sfx('magic');await inn(.6);await W(1.2);await UI.say('','품 안에서, 그곳에 놓여 있던 것과 똑같은 모양의 펜던트를 꺼내 든다.',{mono:true});await out(.4);pc();await inn(.5);
  await T(`슈린츠|이곳도 안전한 곳은 아니군.`);await s.go([[4.4,1.6],[4.6,.8]],1.8);s.dir=3;await W(.4);await out(1.4);await W(.6);
  await stage('mountain','memory',{d:12,z:.4,});playBgm('memory');const c=A('슈린츠','kid',-1,.8,3,{scale:.86}),f=A('아버지','father',1.4,.8,3,{});UI.place('회상','12번째 생일');await inn(1.4);
  await T(`슈린츠@kid|아버지... 이제 떠나시는 건가요?`);f.dir=2;await T(`아버지|그래, 이제 가 보아야겠지.\n슈린츠@kid|그렇군요.\n아버지|슈린츠.\n슈린츠@kid|네?\n아버지|12번째 생일... 축하한다.\n슈린츠@kid|네.\n아버지|더 이상 슬퍼하지 않는구나...\n슈린츠@kid|......\n아버지|난, 이제 가 보아야겠다. 슈린츠, 이건 네 선물이란다.`);await UI.item('슈린츠, 두 개의 펜던트를 받았다.');
  await T(`슈린츠@kid|똑같은 모양의 두 개의 펜던트?\n아버지|하나는 어머니의 유품이고, 또 하나는 어머니의 유품을 본뜬 펜던트란다.\n슈린츠@kid|어머니의?... 나의 어머니의 펜던트?... 유품?\n아버지|그렇단다, 슈린츠. 너의 어머니의 유품이니 항상 몸에 지니고 다니거라.\n아버지|그리고 본뜬 펜던트는 내가 가지고 다니던 것이란다. 이제는 내게 필요 없어졌으니 네게 모두 맡겨 두겠다. 내 것은 집에다 보관해 두거라.\n아버지|언젠가 이것을 빼앗으러 오는 놈들이 있을지도 모른다. 만약 내 펜던트를 빼앗기는 경우가 생긴다면, 빨리 이 집을 떠나는 것이 좋을 것이다.\n아버지|'적'은 금세 가짜라는 것을 알고 너를 뒤쫓을 테니 말이다. 알겠느냐, 슈린츠? 명심하거라.\n슈린츠@kid|어째서 적은 어머니의 유품을 노리는 것이죠?\n아버지|펜던트가... 사라지면, 너는 대륙으로 가거라. 그렇다면 알게 되겠지.\n아버지|하지만 아직은 아니야. 슈린츠, 대륙으로 갈 그날까지 단련을 게을리하지 말거라.\n슈린츠@kid|대륙...\n아버지|슈린츠... 내가 네게 못할 짓을 한 걸까?\n슈린츠@kid|저는 아버지의 결정을 따를 뿐입니다. 저는... 후회하지 않습니다.\n아버지|고맙구나! 슈린츠, 이제 헤어질 시간이다. 잘 있거라, 슈린츠.\n슈린츠@kid|......`);
  f.go([[9,.8]],1.5);look(2.4,.2,14,5);await W(2.4);
  await T(`*슈린츠|내 머릿속에 자리 잡고 있는 슬픈 기억...... 하지만 더 이상 나에게는 '슬픔'이란 느낌은 자리 잡고 있지 않다.\n*슈린츠|단지... 내가 기억하고 있는... 하나의 영상처럼, 사실만을 받아들일 뿐...\n*슈린츠|나는 12살 때 아버지와 헤어졌지만, 더 이상 아버지가 나에게서 떠난다는 사실에서 슬픔을 느낄 수 없었다.\n*슈린츠|나는 그 이유를 알고 있지만... 아버지를 원망할 수는 없다.\n*슈린츠|떠나는 아버지의 등을 보면서도... 나는... 아무것도 느낄 수 없었기 때문이 아니었을까?`);await out(2);}
// =====================================================================  2화
async function s9(){
  cine(false);clear();await UI.card('대륙으로','2화');
  await stage('house','indoor',{d:12,z:.6,bgm:'title'});const s=A('슈린츠','syu',4.6,.8,2);UI.place('다음 날 아침','슈린츠의 집');await inn(1.2);await s.go([[4.2,2],[1.2,2]],2);s.dir=1;await W(.5);await T(`슈린츠|더 이상 이곳도 안전한 곳은 아니군. 항구로 나가 배편을 알아봐야겠어...`);s.go([[2,3.6],[2,7]],2.4);await W(1.3);sfx('door');await out();
  await stage('hill','day',{d:13,z:0,bgm:'tension'});const y=A('슈린츠','syu',0,-4,0);['slime','slime','mush'].forEach((k,i)=>A('m'+i,k,[-3,2.6,-1][i],[2,1.4,4.2][i],0));UI.place('르노 섬','슈린츠의 집 앞');await inn();await y.go([[0,-1.6]],2.2);emo(y,'!','warn');await T(`슈린츠|어제 그놈들이 부리던 몬스터들인가...`);await out(.5);clear();cine(false);
  await battle({map:'hill',mood:'day',lv:2,title:'아침의 불청객',allies:[['syu',6,2]],waves:[[['slime',3,6],['slime',8,6],['mush',6,8]],[['slime',2,8],['slimeb',9,8],['mush',4,9],['slime',7,10]]]});
  await stage('cemetery','gray',{d:14,z:-2,bgm:'tension'});const z=A('슈린츠','syu',0,-7.4,0);['slime','ghost','slimeb','ghost','mush'].forEach((k,i)=>A('m'+i,k,[-3,-1.4,1.6,3.4,.2][i],[1,2.6,1.4,3,4.4][i],1));UI.place('르노 섬','묘지');await inn();await z.go([[0,-2.6]],2.8);await T(`슈린츠|이런! 숫자가 너무 많군. 설마 마을에도? 빨리 처리하고 마을로 가봐야겠군.`);await out(.5);clear();cine(false);
  await battle({map:'cemetery',mood:'gray',lv:3,title:'마을로 가는 길',allies:[['syu',6,2]],waves:[[['ghost',4,6],['slime',7,6],['slime',5,8]],[['ghostred',2,8],['ghostred',9,8],['mush',6,7]],[['slimeb',4,9],['ghost',7,9],['ghostred',6,10]]]});}
async function s12(){ // S#12 시장, S#13 항구
  await stage('market','day',{d:14,z:0,bgm:'battle'});const a=A('마을사람1','man2',-3,-2,0),b=A('마을사람2','woman2',-1,-2.6,0),c=A('m1','man1',4,-2.4,0),s=A('슈린츠','syu',-9.4,1,3);['slime','slimeb','ghost'].forEach((k,i)=>A('x'+i,k,[-4.4,1.4,5][i],-3.4+(i%2)*.4,0));UI.place('르노 섬','시장');await inn(.6);a.go([[-2,1],[1,7.6]],3.8);b.go([[0,1],[3,7.6]],3.8);c.go([[4,8]],3.8);
  await T(`마을사람1|몬스터다! 몬스터가 나타났다!\n마을사람2|사람 살려!`);await s.go([[-3.4,1.4]],3.4);s.dir=1;await T(`슈린츠|이런, 난장판이 따로 없군. 다행히 아직 부상자는 없는 모양이다. 항구 쪽으로 도망갈 생각인가?\n슈린츠|하지만 지금 르노에 정박해 있는 배는 없어. 항구로 도망친다 해도 위험하긴 마찬가지일 텐데...`);await out(.5);clear();cine(false);
  await battle({map:'market',mood:'day',lv:4,title:'난장판이 된 시장',allies:[['syu',5,7]],waves:[[['slime',4,3],['slimeb',9,3],['ghost',12,4]],[['mush',3,2],['ghostred',7,2],['ghostred',12,2],['slime',10,5]],[['slimeb',5,2],['slimeb',10,2],['ghostred',8,3],['ghost',2,4],['ghost',13,4]]]});
  await stage('harbor','day',{d:15,x:1.4,z:-.2,p:.52,bgm:'sea'});const K=A('???','kisis',0,1.4,3),o=A('노인','oldman',3,1.4,2),v=[[4.4,.4,'man1'],[4.6,2.5,'woman2'],[5.6,1.4,'man2'],[6,3,'woman1']].map(([x,z,k],i)=>A('v'+i,k,x,z,2)),y=A('슈린츠','syu',-9,1.6,3);UI.place('르노 섬','항구');sfx('wave');await inn(1.2);
  await T(`???@kisis|이보라구!! 노인장! 그 꼬맹이는 어디다 숨겼냐니까!?\n노인|도, 도대체 무슨?\n???@kisis|이 마을에 혼자 산다는 그 꼬맹이지 누군 누구야! 왜 그 있잖아, 슈린츠라고 하는 녀석 말야. 그 녀석 어딨어?\n노인|그 아이라면 알고는 있지만 그 애를 왜 찾는 게요?\n???@kisis|내가 그걸 어떻게 알아! 난 그저 돈 받고 일하는 성실한 사람이라구!\n노인|용병이오?... 끄응... 제국의 용병들은 질이 안 좋다더니... 쯧쯧......\n???@kisis|......뭐... 뭐!!? 누구더러 용병이래!? 이래봬도 이시리아에서 이 키시스님 이름을 대면 모르는 사람이 없을 정도로 유명한 사람이라구!\n노인|호오... 그런가? 아가씨가 그 이시리아의 좀도둑이신가?`);
  K.name='키시스';C['키시스']=K;K.emo='angry';K.jump(.4,.3);await T(`키시스|이익!!`);K.go([[1.8,1.4]],2.4);await W(.4);await T(`슈린츠|그만둬!`);look(-1,.4,13,1);await y.go([[-2,1.4]],4);K.dir=2;await T(`키시스|넌 또 뭐야?... 혹시? 너 이름이 뭐야?\n슈린츠|예의 없는 여자군. 당신 같은 자에게 내 이름 같은 걸 알려주고 싶진 않은데?\n키시스|칫! 이놈이나 저놈이나, 사내놈들이 입만 나불거리는 건 굉장히 꼴사납다는 걸 알아야지!\n슈린츠|언제까지 나불거릴 거요?\n키시스|이... 이익!!`);await out(.5);clear();cine(false);
  await battle({map:'harbor',mood:'day',lv:5,title:'이시리아의 키시스',bgm:'boss',goal:'키시스를 물리치세요',allies:[['syu',3,4]],waves:[[['kisis',11,4],['ghost',9,2]]]});
  await stage('harbor','day',{d:13.5,x:1,z:.2,p:.52,bgm:'sea'});const k=A('키시스','kisis',.8,1.4,2);k.pose='kneel';const n=A('슈린츠','syu',-2,1.4,3),e=A('노인','oldman',4,1.6,2);[[5.4,.8,'man1'],[5.6,2.4,'woman2'],[6.6,1.4,'man2']].forEach(([x,z,q],i)=>A('v'+i,q,x,z,2));await inn();
  await T(`키시스|칫!\n슈린츠|이제 그만 항복하시죠?\n키시스|이익! 혼자 잘난 척하지 말란 말야!`);k.pose='cast';sfx('magic');k.glow(1.6,1.4,3);await T(`슈린츠|스크롤!?\n키시스|흥! 다음에 보자고, 꼬마야.`);sfx('tele');pillar(.8,1.4,{c:[2.4,1,4],s:1,h:7,d:1});burst(.8,1,1.4,50,{r:1.8,gg:.7,b:2.8,v:4,g:-1,k:3});await k.dissolve(.6);k.remove();delete C['키시스'];await W(.6);await e.go([[.2,1.5]],2.2);
  await T(`노인|슈린츠 군! 구해줘서 고맙네. 그나저나 꽤 시끄러운 아가씨군 그래?... 허허, 이제 안전한 건가?\n슈린츠|아직, 아닐 겁니다. 스크롤로 도망갔다고는 하지만 여기서 대륙까지 한 번에 텔레포트했다고는 믿기 힘들죠. 아직 이 르노 섬 안에 있을 겁니다.\n슈린츠|때를 봐서 다시 공격하거나 대륙으로 가는 배를 타겠죠.\n노인|크흠... 이런, 이런. 이래서야 불안해서 살겠나, 허허.\n슈린츠|걱정하지 마십시오. 항구까지 오면서 몬스터들을 퇴치했으니 적도 더 이상의 공격은 없을 것 같습니다.\n슈린츠|그러니 모두들 마을로 돌아가셔도 될 것 같습니다. 그리고 저도 한동안 마을에서 지내면서 마을을 지키도록 하죠.\n노인|정말인가? 마을에 있던 마물까지 혼자 다 처리했단 말인가?\n슈린츠|아... 예......\n노인|대단하군... 슈린츠 군이 우리 마을을 지켜준다면 더 이상의 걱정은 없겠군... 허허.\n슈린츠|그리 오래 마을에 머물 수는 없습니다.\n노인|...아니, 왜 그러는가?\n슈린츠|대륙으로 떠날 생각입니다.\n노인|뭐!? 하지만 지금 대륙은...\n슈린츠|예, 위험한 것은 알고 있습니다만, 떠나야 할 이유가 있습니다.\n노인|그런가?... 그럼 어쩔 수 없겠군. 그런데 슈린츠 군, 대륙에는 어떻게 갈 텐가?\n슈린츠|예, 배를 탈 생각입니다.\n노인|알겠네. 슈린츠 군이 마을을 지켜주었으니 작은 보답이라도 해야겠지. 대륙으로 갈 배편은 내가 알아보겠네. 그러니 사양하지 말게나.\n슈린츠|사양하지 않겠습니다.\n노인|솔직한 젊은이로군. 허허...\n슈린츠|......`);await out(1);}
async function s14(){ // S#14~17
  await stage('plaza','day',{d:13,z:1.6,bgm:'town'});const o=A('노인','oldman',1,2.4,2),s=A('슈린츠','syu',-1,2.4,3);A('v','girl',-4.6,3.6,0);A('v2','man1',5,3.4,0);UI.place('르노 섬','마을 광장');await inn(1.2);
  await T(`노인|확실히 마을의 마물은 전멸했지만 숲 속에는 아직 일부 잔존 세력이 남아 있는 것 같네.\n노인|자네가 마을 청년들을 인솔해서 처리해 주었으면 하는데 자네 생각은 어떤가? 강요하지는 않겠지만, 그들과 합류하는 것이?`);
  flags.route=await UI.choose(['합류한다','거절한다']);
  if(flags.route===0)await T(`슈린츠|그쪽이 괜찮다면야 합류하도록 하겠습니다.\n노인|그럼 부탁하네...`);else await T(`슈린츠|아뇨... 전 혼자 다니는 것이 더 편합니다.\n노인|그럼 부탁하네...`);await out(1);
  const meet=async()=>{await T(`파크|슈린츠라 했나? 나는 파크라고 하네. 이들의 대표로 인사하도록 하지. 내 왼쪽의 녀석은 마엘, 오른쪽은 클로드라네.\n파크|아! 이 녀석은 자네와 동갑이라지? 어쨌든 잘 부탁하네.\n슈린츠|슈린츠입니다. 잘 부탁드립니다.\n마엘|내가 마엘이다.\n클로드|네가 슈린츠니? 만나서 반가워! 내 이름은 클로드. 나와 동갑이지? 잘 부탁해.\n클로드|마을에 젊은 사람이 많이 부족해서 3명밖에 오지 못했어. 네가 이해해 줬으면 해.\n파크|클로드의 말대로네. 대부분의 젊은이들은 부서진 건물들이나 가족들을 지키기 위해 마을에 남아 있고, 그중 전투에 능한 사람들을 몇몇 모아 보았지만 이 정도가 다지...\n클로드|그건 그렇고 슈린츠, 이제 우린 뭘 하면 되니?\n슈린츠|아무리 몬스터라고는 하지만 그들에게도 서열이란 것이 존재할 겁니다. 아마도, 우리가 해야 할 일은 그 우두머리를 찾아내어 제거하는 일이 되겠지요.\n마엘|과연......\n슈린츠|그 전에 팀을 나누도록 하겠습니다. 싸우다 보면 서로 위험한 경우가 생길 테니 항상 붙어 다니면서 보조할 사람을 두면서 가도록 하죠. 저는 클로드 씨와 함께하겠습니다.\n파크|그럼 나는 마엘과 함께하지.`);};
  const four=()=>{A('슈린츠','syu',-2.4,.6,3);A('파크','park',.6,.5,2,{});A('마엘','mael',2.3,-.6,2,{});A('클로드','claude',2,1.7,2);};
  if(flags.route===1){await stage('forest','forest',{d:13,bgm:'tension'});const y=A('슈린츠','syu',-8,.6,3);UI.place('르노 섬','숲');await inn(1.2);await y.go([[-2,.6]],2.4);await T(`슈린츠|어서 일을 처리하고 돌아가야겠군. 흠... 역시 몬스터라 해도 우두머리가 있을 것이다. 그 녀석을 되도록 빨리 제거한다면 일이 쉬워지겠군.`);await out(.5);clear();cine(false);
    await battle({map:'forest',mood:'forest',lv:6,title:'홀로 숲으로',allies:[['syu',3,5]],waves:[[['mush',8,4],['slimeb',9,6],['ghost',11,3]],[['ghostred',12,3],['mush',11,7],['ghostred',13,6]]]});
    await stage('forest','forest',{d:13,bgm:'town'});four();[C['파크'],C['마엘'],C['클로드']].forEach(a=>a.x+=7);await inn();await T(`클로드|헤에~?\n슈린츠|누구냐!?`);[C['파크'],C['마엘'],C['클로드']].forEach(a=>a.go([[a.x-7,a.z]],3.2));await T(`파크|경계하지 말게. 우리는 마을에서 파견된 사람들이니까.\n클로드|그럼, 그럼~\n마엘|상황이 좋지 않군. 슈린츠 군이겠지? 자네도 혼자 싸워서인지 힘들어 보이는군. 잠시 후퇴한 뒤에 다시 오는 게 좋을 것 같군.\n슈린츠|그러죠...`);await meet();}
  else{await stage('forest','forest',{d:13,bgm:'town'});four();UI.place('르노 섬','숲');await inn(1.2);await meet();}
  for(const n of['슈린츠','클로드','파크','마엘'])C[n].go([[C[n].x+13,C[n].z]],4);await W(1);await out(.7);clear();cine(false);
  const P=[['syu',3,5],['claude',2,6],['park',4,3],['mael',3,2]];
  await battle({map:'forest',mood:'forest',lv:6,title:'숲의 잔존 세력',allies:P,waves:[[['slimeb',9,3],['slimeb',9,6],['mush',10,5],['ghost',11,2]],[['ghostred',13,3],['ghostred',13,7],['mush',11,4],['ghost',12,5],['slimeb',11,8]]]});
  await stage('forest','night',{d:14,x:1,bgm:'tension'});four();const b=A('b','boss',6,.4,2,{scale:1.8});b.appear(1.4);await inn();sfx('rage');G.shake=.8;await T(`슈린츠|저 녀석이 우두머리인 것 같군요.\n파크|그런가. 어서 해치우고 돌아가도록 하지.\n클로드|아아~ 이제 지겹다구~ 어서 끝을 내자구, 슈린츠~\n마엘|......`);await out(.5);clear();cine(false);
  await battle({map:'forest',mood:'night',lv:7,title:'망령의 우두머리',bgm:'boss',goal:'우두머리를 물리치세요',allies:P,waves:[[['boss',11,5],['ghost',9,2],['ghost',9,8]]]});}
async function s18(){
  await stage('plaza','dusk',{d:13,z:1.8,bgm:'town'});A('노인','oldman',2.2,2.4,2);A('슈린츠','syu',-1.4,2.4,3);A('클로드','claude',-2.8,3.2,3);A('파크','park',-2.8,1.6,3,{});A('마엘','mael',-4.2,2.4,3,{});UI.place('르노 섬','마을 광장');await inn(1.2);
  await T(`노인|수고들 했네. 어서 돌아오게. 이제 마을 안의 정리도 거의 다 되어 가네. 그건 그렇고 슈린츠 군, 그들의 실력은 어떻던가?\n슈린츠|제가 더 이상 이 마을에 머물지 않아도 될 만큼 좋았습니다.\n노인|그런가? 다행이군...\n클로드|슈린츠, 마을에 머물지 않는다니? 네가 숲에서 살고 있었다는 건 알고 있지만 그곳도 마을 안이잖아?`);C['슈린츠'].dir=2;
  await T(`슈린츠|더 이상 이 마을에 머물러 있을 순 없어.\n클로드|응? 어째서?\n슈린츠|이번 일도 나 때문에 일어난 일이지. 그들은 나와 나의 물건을 노리고 왔던 거였어.\n슈린츠|이번 일도 그들이 계획했던 것이겠지. 키시스라는 여자도 나를 노렸었으니까.\n클로드|그들이라면 저번의 그 검은 복장의 사람들 말야?\n파크|그렇군. 어쩐지 수상하다 했더니 역시 그들의 소행이었군.\n슈린츠|그렇습니다. 제가 무사하다는 것을 알면 또 찾아오겠죠. '물건'도 가짜였으니 말입니다.\n노인|물건이라니, 슈린츠 군, 무슨 말인가?`);C['슈린츠'].dir=3;
  await T(`슈린츠|개인적인 일입니다.\n노인|...알겠네.\n클로드|헤에~ 만난 지 얼마 안 됐는데 벌써 헤어져야 하는 거니?\n슈린츠|노려지고 있으니까... 더 이상 지체할 수 없어.\n노인|이제 모두들 해산하도록 하게나. 모두들 피곤할 테니 말이야. 슈린츠 군도 떠날 준비를 해야겠지. 언제 떠날 텐가?\n슈린츠|내일 곧장 떠날 수 있겠습니까?\n클로드|엄청 빨리도 가네...\n노인|알겠네. 배는 내가 알아보겠네. 내일 아침에 선착장으로 나오게나.\n슈린츠|감사합니다.\n노인|이것이 나의 일일 테니까... 그럼 몸조심하게.\n슈린츠|......`);await out(1);
  await stage('house','indoorNight',{d:12,z:.8});playBgm(null);const s=A('슈린츠','syu',4.6,.8,3);UI.place('그날 밤','슈린츠의 집');await inn(1.2);await W(.6);sfx('knock');emo(s,'!');await W(.8);s.dir=0;await T(`슈린츠|누구십니까?\n클로드|나야, 클로드.`);await s.go([[4.2,2],[2,3.4]],2.2);s.dir=0;sfx('door');const c=A('클로드','claude',2,5.6,1);await T(`슈린츠|무슨 일이지?\n클로드|저기... 할 말이 있어서 들어가도 될까?`);c.go([[2,4.5]],1.6);await T(`슈린츠|......\n클로드|......? 안 되니?\n슈린츠|...이미 들어와 있잖아.\n클로드|헤헤~ 고마워.`);
  c.go([[3,3.6],[3,2.2],[1.4,2.2]],2.2);await s.go([[.2,3],[-.6,2.2]],2.2);s.dir=3;await W(.6);c.dir=2;await T(`슈린츠|무슨 일이지?`);playBgm('memory');await T(`클로드|사실은......\n슈린츠|......?\n클로드|나도 따라가면 안 될까? 나를 동료로 받아주지 않을래?\n슈린츠|글쎄......`);
  const k=await UI.choose(['받아들인다','거절한다']);const joke=()=>{playBgm('comic');c.emo='smile';c.jump(.4,.35);};
  if(k===0){await T(`슈린츠|좋다. 어차피 혼자 다니는 것보단 둘이 낫겠지. 받아들이도록 하지.`);joke();await T(`클로드|농담이야!\n슈린츠|뭐?\n클로드|뭐야? 정말 믿은 거야? 난 그냥 해본 소린데... 그게 아니라 네가 여행을 떠난다기에 이것저것 도움이 될 만한 걸 구해왔을 뿐이야.\n슈린츠|그런가... 고맙군.`);}
  else{await T(`슈린츠|거절한다. 내 일에 다른 사람은 끌어들이고 싶진 않으니까. 그리고 넌 마을을 지켜야 할 텐데?`);joke();await T(`클로드|아~ 농담이라고, 뭘 그렇게 심각하게 말하는 거야? 항상 진지해 보여서 장난 좀 쳐본 거래두? 하여간 재미없는 녀석이라니까. 그걸 믿었던 거야?\n슈린츠|......\n클로드|뭐야!? 정말 믿은 거야?\n클로드|난 그냥 해본 소린데... 그 말하려던 게 아니라 네가 떠난다길래 이것저것 도움이 될 만한 걸 구해왔을 뿐이야.\n슈린츠|그런가... 고맙군.`);}
  await UI.item('슈린츠, 여행 도구를 받았다!');await T(`클로드|그럼 다음에 보자구!\n슈린츠|잘 가라.`);await out(1.4);}
async function s20(){
  await stage('plaza','day',{d:12.5,z:1.8,bgm:'town'});A('노인','oldman',1.4,2.4,2);const s=A('슈린츠','syu',-6,2.4,3);UI.place('다음 날 아침','마을 광장');await inn(1.2);await s.go([[-.8,2.4]],2.6);
  await T(`노인|슈린츠 군, 일찍 일어났군. 어서 오게.\n슈린츠|안녕하십니까?\n노인|흠... 선착장에서 만나기로 되어 있었는데... 이거 미안하게 되었네...\n슈린츠|...?\n노인|더 이상 자네에게 마을을 위해 싸워달라는 부탁은 하지 않겠네. 하지만 말이네, 자네가 탈 배를 구하긴 했는데 그게 지금...\n노인|항구까지 가는 데에 사방에 적이 깔려 있다는 전보를 항구 쪽에서 받았다네... 우리로서는 더 이상 자네를 도와줄 수가 없게 되었네.\n슈린츠|괜찮습니다. 혼자라도 가겠습니다.\n노인|만약 항구에 가거든 프랭크를 찾아가게. 아마 선착장에서 쉽게 볼 수 있을 게야.\n노인|그가 표를 들고 있으니 그자에게 가서 슈린츠라고 밝히면 안내해 줄 것이네.\n슈린츠|감사합니다.`);await out(1);
  await stage('forest','forest',{d:13,bgm:'tension'});const y=A('슈린츠','syu',-7,.6,3);['slimeb','ghostred','thug'].forEach((k,i)=>A('e'+i,k,5+i*1.2,[-1,.8,2.4][i],2));UI.place('르노 섬','숲');await inn();await y.go([[-1.4,.6]],2.6);await T(`슈린츠|아직도 적이 남아 있단 말인가... 흠... 그때 다 처리한 게 아니었나 보군.\n클로드|이봐~ 슈린츠~ 기다리라구~`);const c=A('클로드','claude',-9,1.6,3);y.dir=2;await c.go([[-2.6,1.4]],4.6);await T(`슈린츠|클로드? 여긴 웬일이지?\n클로드|웬일이긴, 널 도우러 왔지!\n슈린츠|그런가? 고맙군.\n클로드|그럼 출발해 볼까?`);await out(.5);clear();cine(false);
  await battle({map:'forest',mood:'forest',lv:8,title:'항구로 가는 길',goal:'적을 뚫고 항구로 가세요',allies:[['syu',3,5],['claude',2,4]],waves:[[['thug',8,4],['slimeb',9,6],['ghostred',11,3]],[['mage',12,3],['mage',12,7],['thug',10,5],['thug',10,3]],[['ghostred',13,4],['mage',13,6],['thug',11,4],['slimeb',11,7],['ghost',12,2]]]});
  await stage('harbor','day',{d:14,x:-.6,z:0,p:.52,bgm:'sea'});const a=A('슈린츠','syu',-9,1.6,3),b=A('클로드','claude',-10.2,1.8,3),f=A('프랭크','frank',5.4,1.2,2);UI.place('르노 섬','항구');sfx('wave');await inn(1.2);b.go([[-3.4,1.8]],2.8);await a.go([[-2.2,1.6]],2.8);
  await T(`클로드|휴우~ 드디어 도착했군. 이제 정말 작별이네.`);a.dir=2;await T(`슈린츠|그렇군, 고마웠다.\n클로드|제발 인상 좀 펴라구. 그럼 여행 잘 하라구, 난 이만 돌아가도록 해야겠어.\n슈린츠|...위험할 텐데?\n클로드|이봐! 날 뭘로 보는 거야? 내 몸 하나는 지킬 수 있다구. 여차하면 도망치면 되겠지만.\n슈린츠|그런가... 그럼 잘 가라!\n클로드|...냉정한 녀석. 그럼 다음에 보자구!`);b.go([[-11,1.8]],2.8);await W(1.4);look(4.4,-.6,13,2.6);await a.go([[4,1.2]],2.4);a.dir=3;
  await T(`슈린츠|프랭크 씨 맞습니까?\n프랭크|그렇다, 내가 프랭크다. 무슨 일이지?\n슈린츠|슈린츠라 합니다.\n프랭크|...따라와라.`);f.go([[6,.4],[6,-2.6]],1.9);await W(.7);a.dir=1;a.go([[6,.4],[6,-1.9]],1.9);sfx('wave');await W(1.8);await out(2);}
async function s23(){
  await stage('cabin','indoorNight',{d:10.5,z:.2,bgm:'sea'});const s=A('슈린츠','syu',-3.2,-1.55,0);s.lean=1.4;s.y=.55;s.eyes=0;sfx('wave');UI.place('바다 위, 밤','선실, 슈린츠의 방');await inn(1.6);emo(s,'Zzz','cyan');await W(1.2);sfx('knock');await W(1);emo(s,'Zzz','cyan');await W(1);sfx('knock');emo(s,'!');s.eyes=1;await W(.7);s.y=0;s.dir=0;s.pose='stand';s.lean=0;s.eyes=1;s.x=-1.9;s.z=-1;s.jump(.25,.3);await W(.4);s.dir=1;await T(`슈린츠|누구십니까?\n???@roman|나는 이 배의 선장 로만 필립이라고 한다. 잠깐 할 말이 있으니 문 좀 열어줄 수 있겠는가?`);await s.go([[-.6,-1],[-.6,-2]],2);s.dir=1;sfx('door');await W(.5);s.go([[-1.2,-.2]],2).then(()=>s.dir=3);const r=A('로만','roman',0,-3,0);await r.go([[.8,-.2]],1.8);s.dir=3;r.dir=2;
  await T(`로만|고맙네. 자네가 슈린츠 맞는가?\n슈린츠|그렇습니다만...\n로만|자네가 그 슈린츠라니... 사실 자네에 대한 소문은 익히 들었네. 르노의 항구도시에서 큰 활약을 했더군! 촌주의 말은 들어서 어리다는 사실은 알고 있었지만...\n슈린츠|그 말을 하려고 이 밤중에 찾아오신 겁니까?\n로만|아! 미안하네. 사실 자네에게 부탁이 있어서 찾아온 거라네.\n슈린츠|...부탁?`);playBgm('tension');
  await T(`로만|그렇네. 사실 이번 일정에 우리 배에 해적이 잠입해 있다는 정보를 입수했다네.\n로만|우리 쪽에서 먼저 손을 써 보긴 했지만, 이번 일정에는 선원마저 변동이 심해서 누가 누구인지 구분을 할 수가 없더군... 해적들이 아마 미리 손을 써 놓은 것일 테지...\n로만|그들은 이미 선내에서 활동을 시작했을 걸세. 우리도 뻔히 알면서 앉아서 당할 순 없네!\n로만|믿을 수 있는 선원이 몇 있긴 하지만 그들은 전사가 아니야. 뱃사람들이라 일반 사람보다야 힘은 세겠지만 해적들을 상대로는 승산이 없다네.\n로만|그렇다고 승객들에게 이 사실을 말했다간 일은 더욱 커질 테고, 지금 상황에선 믿을 사람이라곤 자네뿐이네.\n로만|그들이 이 배 안에서 전투를 하게 된다면 난투전이 될 텐데... 그렇게 되면 선원들은 오래 버티지 못할 걸세.\n슈린츠|같이 싸워 달라는 말입니까?\n로만|하하! 젊은 친구, 눈치가 빠른걸?\n슈린츠|제가 여러분들을 도와드려야 하는 이유라도 있습니까?\n로만|물론! 이 배가 해적들 손에 들어간다면 아무리 자네 실력이 뛰어나다 하더라도 이 바다 한가운데에서 어떻게 할 텐가? 대륙으로 헤엄이라도 쳐 갈 텐가?\n슈린츠|그렇다고 무작정 몇 명인지도, 누가 적인지도 모르는 적진 한가운데서 싸우란 말입니까!?\n로만|누가 적진 한가운데서 싸우라고 했는가? 그들이 움직이면 우리가 갑판 위에서 한바탕 뛰겠다는 거지. 자네는 숨어 있다가 기회를 봐서 우두머리만 제거해 주면 되네.\n로만|아무리 무법자들이 모여서 결성된 그들이라 해도 엄연한 위계질서는 존재할 테니까.\n슈린츠|흠... 좋습니다. 협조하도록 하겠습니다.\n로만|잘 결정했네! 그럼 자네는 내일 밤, 나는 선원 몇 명을 데리고 난동을 벌이겠네. 그러는 동안 자네는 우두머리를 찾아 제거해 주게나.\n슈린츠|알겠습니다.\n로만|부탁하네!`);
  await r.go([[0,-1.4],[0,-3.2]],2);sfx('door');r.remove();delete C['로만'];await W(.6);s.dir=0;look(-1,0,8,4);await W(2);await out(2.4);G.skip=false;cine(false);clear();}
export const CH=[['프롤로그. 펜던트',s1],['시장의 오후',s2],['묘지의 매복',s4],['집 앞의 결투',s5],['두 개의 펜던트',s7],['2화. 대륙으로',s9],['키시스',s12],['숲의 우두머리',s14],['클로드의 부탁',s18],['항구로',s20],['선장 로만',s23]];

export const cleanup=()=>{clear();cine(false);};
