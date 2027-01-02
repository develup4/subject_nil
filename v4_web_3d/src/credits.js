// The ending roll of the 2003-2005 game: black, three STAFF pages with a picture and the walkers, then "Fin".
// The pictures are now small scenes played live by the 3D cast.
import {G,cam,post,to,hold,clearFx} from './engine.js';import {opt,el,$} from './ui.js';import {playBgm,nowPlaying} from './audio.js';
import {A,stage,clear,KEYS} from './scenario.js';import {OLD,DOTS,FIN,GUEST,WALK} from './dots.js';
const K='Kim Seong Hoo',Y='Yu, Hwan-Guk';
const shot=(a,b,t=9)=>{if(innerHeight>innerWidth){a={...a,dist:a.dist*2};b=b.dist?{...b,dist:b.dist*2}:b;}hold(cam,...KEYS);Object.assign(cam,{fov:30,raw:1,...a});to(cam,b,t,k=>k);post.ap=.15;post.focus=null;};
const people=(l)=>l.map(([k,x,z,d],i)=>A('c'+i,k,x,z,d));
const SC={
 async market(){await stage('market','day',{d:9});const p=people([['syu',-3.6,1.6,3],['claude',-4.7,2,3],['merchant',.6,-1.6,0],['girl',3.4,2.2,2],['woman1',4.6,1.4,2]]);p[0].go([[4.4,1.5]],1.1);p[1].go([[3.4,2]],1.1);p[3].go([[-3.6,2.8]],1.4);p[4].go([[-1.4,.6]],.8);shot({x:-.6,z:.4,y:1.1,dist:8.4,pitch:.14,yaw:.2},{x:.8,yaw:-.12});},
 async snow(){await stage('snow','snow',{d:9});people([['syu',-.4,1],['riel',-1.5,1.4],['fils',-2.7,.8],['kisis',-3.8,1.5],['rena',-4.8,1]].map(q=>[...q,3])).forEach((a,i)=>a.go([[a.x+9,a.z]],1));shot({x:-1.6,z:.8,y:1.1,dist:8.6,pitch:.1,yaw:-.2},{x:1.6,yaw:.12});},
 async mint(){await stage('mint','spring',{d:9,far:1});const p=people([['syu',-.5,1.4,1],['riel',.6,1.5,1]]);p[0].aim=2.9;p[1].aim=-2.9;shot({x:0,z:.8,y:1.15,dist:7.4,pitch:.05,yaw:.22},{yaw:-.14,dist:6.4});},
 async deck(){await stage('deck','dusk',{d:9});const p=people([['syu',-5.3,2.4,1],['roman',-3.7,1.6,2],['fils',-2.6,2.4,2]]);p[0].aim=3;shot({x:-4,z:1.4,y:1.2,dist:8,pitch:.05,yaw:.2},{yaw:-.1,dist:7});}};
const CAST=[['슈린츠','syu'],['리엘','riel'],['클로드','claude'],['키시스','kisis'],['필스','fils'],['레나 프리아스','rena'],['슈마르트 카르반','shmar'],['파크','park'],['마엘','mael'],['로만 필립','roman'],['트레일','trail'],['벤','ben'],['류미','ryumi'],['아버지','father'],['어린 슈린츠','kid']];
const PAGES=[
 {t:'STAFF',s:'market',l:[['Programmers'],['Lead Programmer',K],['Battle Programmer',K],['Designers'],['Scenario Writer',Y],['Battle Designer',Y]]},
 {t:'STAFF',s:'snow',l:[['Artists'],['Character Dot',K],['Interface Artist',K],['Creation'],['Event Creation',Y],['Background Creation',Y]]},
 {t:'STAFF',s:'mint',l:[['Production'],['Producer',Y],['Game Tester',K],['Developed by'],['*','팀 유통기한']]}];
export async function credits(from){
  playBgm(null);const cv=$('#c'),o=el('div');o.id='credit';const win=el('div','win'),pg=el('div','pg'),veil=el('div','veil');o.append(win,pg,veil);$('#ui').append(o);let go=null,out=false;o.onclick=e=>{e.stopPropagation();go&&go();};
  const f=opt.fast,rest=(s,tap=1)=>new Promise(r=>{const id=setTimeout(d,f?30:s*1000);function d(){clearTimeout(id);go=null;r();}if(tap)go=d;}),// the roll keeps time with the song of the original and ends when it ends (190.98 s). cue(s): stay until the song is s seconds in. A tap goes on at once, and everything after it comes that much earlier; only the last picture always waits for the last note
    END=190.9,T0={w:0,off:0},clock=()=>{const q=nowPlaying();return q&&q.k==='credit'&&q.t>=0&&!q.err?q.t:(performance.now()-T0.w)/1000;},cue=(s,tap=1,last=0)=>new Promise(r=>{const id=setInterval(()=>{if(f||clock()>=s-(last?0:T0.off))d();},f?30:80);function d(k){clearInterval(id);go=null;if(k&&!last)T0.off+=Math.max(0,s-T0.off-clock());r();}if(tap)go=()=>d(1);}),
    fade=async v=>{veil.style.opacity=v;await new Promise(r=>setTimeout(r,f?20:1150));};
  // the whole 3D view is shrunk into the picture frame; the frame's shadow blacks out the rest
  const lay=()=>{if(out)return;const W=innerWidth,H=innerHeight,P=H>W,u=Math.min(W/100,H*1.5/100);const w=P?W*.86:u*39,h=P?H*.27:u*30,x=P?W*.07:W/2+u*4.5,y=P?H*.145:u*21;Object.assign(win.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});const k=Math.max(w/W,h/H);cv.style.transformOrigin='50% 50%';cv.style.transform=`translate(${x+w/2-W/2}px,${y+h/2-H/2}px) scale(${k})`;for(const c of pg.querySelectorAll('.cap'))Object.assign(c.style,{left:x+'px',width:w+'px',top:y+h+(P?10:u*1.2)+'px'});
    // the list takes what is left between the picture (or the title) and whatever stands below it, and shrinks if that is not enough
    const l=pg.querySelector('.l');if(l){const cp=pg.querySelector('.cap'),an=pg.querySelector('.and'),dt=pg.querySelector('.dots');l.style.transform='';l.style.top=P?y+h+(cp?W*.115:H*.022)+'px':'';const top=l.offsetTop,end=(an?an.offsetTop:P?dt.offsetTop:H-u*2)-(P?W*.035:u),s=Math.min(1,(end-top)/l.offsetHeight);l.style.transformOrigin=P?'50% 0':'0 0';if(s<1)l.style.transform=`scale(${s})`;else if(P)l.style.top=top+(end-top-l.offsetHeight)*.4+'px';}};
  const dots=()=>{const d=el('div','dots');for(let i=0;i<5;i++){const e=el('i');e.style.backgroundImage=`url(${OLD})`;e.style.backgroundPositionY=i*25+'%';e.style.animationDelay=-i*.13+'s';d.append(e);}return d;};
  const page=(t,l,x=[])=>{const b=el('div','l');for(const[a,c]of l)if(c===undefined)b.append(el('h3','',a));else if(a==='*')b.append(el('div','team',c));else{const p=el('p');p.append(el('span','',a),el('b','',c));p.lastChild.style.fontWeight=400;b.append(p);}pg.replaceChildren(el('h1','',t),b,...x,dots());lay();};
  const ready=[OLD,DOTS,WALK,GUEST].map(u=>{const m=el('img');m.src=u;m.decode&&m.decode().catch(()=>0);return m;}); // so that no change of clothes ever shows an empty place
  addEventListener('resize',lay);G.skip=false;veil.style.opacity=1;await rest(1.5,0);playBgm('credit');T0.w=performance.now();
  // 등장인물: one after another in the frame, their names gathering on the left
  const cap=el('div','cap');page('CAST',[['Characters']],[cap]);const list=pg.querySelector('.l');const nm=el('div','cs');list.append(nm);
  for(let i=from==='end'?99:0;i<CAST.length;i++){const[n,k]=CAST[i];await stage('blank','blank',{d:8});const a=A(n,k,0,.6,0,k==='kid'?{scale:.62}:{});a.yaw=-1.1;a.aim=.12;const h=k==='kid'?.62:.95;shot({x:0,z:.6,y:h,dist:k==='kid'?3.4:4.7,pitch:.03,yaw:.14},{yaw:-.1},4);post.fade=0;cap.textContent=n;nm.append(el('span','',n));lay();if(i===0)await fade(0);if(['syu','fils','ryumi','shmar','mael','roman','kisis','claude'].includes(k)){setTimeout(()=>{if(G.actors.has(a)){a.arm(true);a.play(['atk0','atk1','strikeH'][i%3],.7);}},f?5:900);}else if(['riel','rena','ben'].includes(k))setTimeout(()=>{if(G.actors.has(a))a.play('cast',1.1);},f?5:900);await cue(4+(i+1)*4.95);}
  await fade(1);
  for(const[n,p]of(from==='end'?[]:PAGES).entries()){await SC[p.s]();post.fade=0;page(p.t,p.l,p.and?[el('div','and',p.and)]:[]);await fade(0);await cue([99.5,120.5,141.5][n]);await fade(1);}
  // two dates with twenty years between them: the old walkers alone, one word, then today, and a guest who joins the walkers
  out=true;clear();win.style.cssText='left:0;top:0;width:0;height:0;box-shadow:0 0 0 200vmax #000';
  const yr=el('div','yr'),a=el('div','old','2003-2005'),w=el('div','andw','...그리고'),n=el('div','now'),to=el('div','you','이 게임을 플레이 해주신 모든 유저 여러분'),dd=dots();n.append(el('b','','2026'));yr.append(a,w,n,to);pg.replaceChildren(yr,dd);
  // at the very end the three on the right fade, Claude walks in from that side, and Shurintz and Riel turn and walk a place over to make room: three in a row, standing still
  const g=el('i','guest');g.style.backgroundImage=`url(${GUEST})`;dd.append(g);
  const meet=()=>{const k=dd.children,w=g.offsetWidth||55,pl=(k[1].offsetLeft-k[0].offsetLeft)/w||1.12,d=innerWidth/2+w*(.5-pl),v=w/55*106,T=Math.min(6,Math.max(1.8,d/v)),n=Math.max(1,Math.round(d/(w/55*52)*2)/2),q=f?.01:1; // one turn of the four frames carries him about 52 of his own dots, which is what the legs of these walkers reach
    dd.style.setProperty('--p',pl*100+'%');g.style.transitionDuration=T*q+'s';g.style.animationDuration=T/n*q+'s';const at=(s,c)=>setTimeout(()=>dd.classList.add(c),s*q*1000);at(0,'bye');at(.6,'in');at(.6+T-1.1,'shift');at(.6+T,'still');
    setTimeout(()=>[0,1].forEach(i=>Object.assign(k[i].style,{backgroundImage:`url(${WALK})`,backgroundSize:'400% 200%',backgroundPositionY:i*100+'%',animationDelay:'0s'})),(.6+T-1.1)*q*1000);setTimeout(()=>[0,1].forEach(i=>Object.assign(k[i].style,{backgroundImage:`url(${DOTS})`,backgroundSize:'',backgroundPositionY:i*25+'%'})),(.6+T)*q*1000);};
  // as 2026 lights up the walkers put on what they wear today, one after another from the left; the step they are in goes on
  const turn=()=>[...dd.children].slice(0,5).forEach((e,i)=>setTimeout(()=>{if(!f&&e.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)e.animate([{filter:'none'},{filter:'brightness(1.75) drop-shadow(0 0 5px rgba(150,214,255,.85))',offset:.4},{filter:'none'}],{duration:620,easing:'ease-out'});setTimeout(()=>e.style.backgroundImage=`url(${ready[1].src})`,f?0:200);},f?0:700+i*300));
  const on=(e,s)=>{e.classList.add('on');return rest(s,0);};// the song stops for a breath at 2:39 and comes back whole: that is where today lights up
  await fade(0);if(from==='end'){await on(a,3.4);a.classList.add('dim');await on(w,3);turn();setTimeout(meet,f?1:4700);await on(n,4.4);await rest(1.2,0);await on(to,8.2);}else{const lit=(e,s)=>{e.classList.add('on');return cue(s,0);};await lit(a,150);a.classList.add('dim');await lit(w,157.6);turn();await cue(159.4,0);setTimeout(meet,f?1:4700);await lit(n,167.5);await lit(to,178);}await fade(1);
  const im=el('img','fin');im.src=FIN;im.alt='Fin';pg.replaceChildren(im);await fade(0);if(from==='end')await rest(5);else await cue(END,1,1);await fade(1);
  removeEventListener('resize',lay);cv.style.transform='';clearFx();playBgm(null);o.remove();}
