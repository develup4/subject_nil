// What is kept. From the fourth chapter on, the day ends with three lines and only one of them can stay; it stays as a small strength in
// the fights that follow, and comes back at the very end. A finger still tapping through the talk must not choose: the lines wait until all three can be read. The answers given along the way are kept here too.
import {G} from './engine.js';import {$,el,opt} from './ui.js';import {sfx} from './audio.js';
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
export const flags=Object.assign({route:0},rd('snw_fl',{}));export const mark=(k,v)=>{if(G.recall)return v;flags[k]=v;wr('snw_fl',flags);return v;};
export const PAGE={
 4:[['우편배달부가 웃었다. 잘 웃는 사람에게, 라고만 적었을 뿐인데.','letter','싸움을 TP가 가득한 채로 시작해요'],['키시스가 지갑을 돌려주었다. 조금 줄어 있었다.','purse','민트를 하나 더 가지고 싸워요'],['레나가 말했다. 그 이름을 꼭 붙잡고 있으라고.','hold','앞장선 사람이 싸움마다 한 번, 쓰러지지 않고 버텨요']],
 5:[['나는 감자를 두 개 먹었다고 한다.','potato','모두의 체력이 늘어요'],['젖은 사람에게 수건을 건넸다.','towel','곁에 동료가 있으면 덜 다쳐요'],['그 사람의 언니는 노래를 못한다고 한다.','song','스킬을 쓰면 MP를 조금 돌려받아요']],
 6:[['눈이 많았다. 세 번째로 하는 말이라고 한다.','snow','피할 때 TP를 더 돌려받아요'],['필스 씨가 국을 엎었다. 그녀가 웃었다.','soup','연계로 차오르는 TP가 늘어요'],['물고기를 놓아주었다. 배가 고팠는데도.','fish','쉴 때 두 배로 회복해요']],
 7:[['민트 꽃을 같이 보았다. 다행이었다.','same','모두의 공격이 세져요'],['민트 꽃은 하얗다.','white','폭주가 천천히 차고, 민트가 더 많이 낫게 해요'],['마구간의 말에게 이름을 물었다. 대답이 없었다. 나와 같았다.','horse','받아치기가 쉬워져요']],
 8:[['필스 씨가 내 몫까지 울어 주었다.','owed','많이 다쳤을 때 덜 아파요'],['빵집이 둘이었고, 서로 사이가 나빴다.','bread','적이 쓰러질 때마다 모두의 MP가 차요'],['엘시는 그 창이 아직도 무섭다고 했다.','elsie','치명타가 자주 나와요']]};
export const mem=rd('snw_mem',{});export const has=k=>Object.keys(mem).some(n=>PAGE[n]&&PAGE[n][mem[n]]&&PAGE[n][mem[n]][1]===k);
export const lines=()=>Object.keys(PAGE).filter(n=>mem[n]!==undefined).map(n=>PAGE[n][mem[n]][0]);
export const pack=()=>({m:mem,f:flags});export const unpack=d=>{if(d.m&&typeof d.m==='object'){const m={};for(const n in PAGE)if([0,1,2].includes(d.m[n]))m[n]=d.m[n];wr('snw_mem',m);}if(d.f&&typeof d.f==='object'){const f={};for(const k of['route','claude','fils'])if([0,1].includes(d.f[k]))f[k]=d.f[k];wr('snw_fl',f);}};
export async function keep(n){if(G.recall)return;G.skip=false;$('#skip').classList.remove('v');const o=el('div','');o.id='book';o.className='keep';const d=el('div'),pg=el('div','pg');d.append(pg);o.append(d);pg.append(el('small','','하나만 남길 수 있다면'));if(!Object.keys(mem).length){const p=el('p','tip','오늘 가운데 하나만 남고, 나머지는 잊힌다.');p.append(el('br'),'남긴 것은 앞으로의 싸움에 힘이 된다.');pg.append(p);}sfx('page');const t0=performance.now();
  const i=await new Promise(r=>{PAGE[n].forEach(([t,,e],i)=>{const b=el('button','');b.append(el('b','',t),el('span','',e));b.style.animationDelay=opt.fast?'0s':.3+i*.35+'s';b.onclick=ev=>{ev.stopPropagation();if(o.dataset.p||!opt.fast&&performance.now()-t0<1400)return;o.dataset.p=1;b.classList.add('pick');sfx('get');setTimeout(()=>r(i),opt.fast?0:1500);};pg.append(b);});$('#ui').append(o);});
  mem[n]=i;wr('snw_mem',mem);o.classList.add('out');setTimeout(()=>o.remove(),600);$('#skip').classList.add('v');}
