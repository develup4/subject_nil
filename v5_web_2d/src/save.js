import {CHR,AB} from './data.js';
const KEY='sn2_save';
const fresh=()=>({ch:0,gold:300,it:{mint:2,band:2,tonic:0,stone:0},p:{}});
let d=fresh();
export const S={get ch(){return d.ch;},set ch(v){d.ch=v;},get gold(){return d.gold;},set gold(v){d.gold=v;},get it(){return d.it;},get p(){return d.p;},
 join(k,lv){if(d.p[k])return;const ab={};for(const id of CHR[k].ab)if(AB[id].cost===0)ab[id]=1;const L=lv||(k==='syu'?1:Math.max(1,d.p.syu?d.p.syu.lv:1));d.p[k]={lv:L,xp:0,ep:60*(L-1),w:k==='syu'?0:Math.min(2,Math.floor(L/4)),a:k==='syu'?0:Math.min(2,Math.floor(L/4)),ab};}};
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}};
export const has=()=>{try{return !!localStorage.getItem(KEY);}catch(e){return false;}};
export const load=()=>{try{const j=JSON.parse(localStorage.getItem(KEY));if(j){d={...fresh(),...j};return true;}}catch(e){}return false;};
export const reset=()=>{d=fresh();S.join('syu');};
S.join('syu');
