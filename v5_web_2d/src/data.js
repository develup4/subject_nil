// characters, enemies, abilities, equipment. Numbers are tuned for this game.
export const CHR={
 syu:{n:'슈린츠',job:'검사',hp:1080,atk:262,dep:34,dex:142,stp:34,hit:92,eva:12,tp:230,ctp:60,g:[92,19,2.6,1.6],con:['망각','맞거나 때릴 때 소울이 빨리 차지만, 가득 차면 폭주합니다'],ab:['chain','dash','spin','nil']},
 claude:{n:'클로드',job:'마을 청년',hp:900,atk:206,dep:28,dex:160,stp:38,hit:94,eva:20,tp:220,ctp:50,g:[74,15,2,2],con:['순풍','같은 TP로 더 멀리 걷습니다'],ab:['aid','wind','haste','gale']},
 park:{n:'파크',job:'자경단 대표',hp:1420,atk:214,dep:62,dex:112,stp:28,hit:86,eva:4,tp:240,ctp:60,g:[118,14,4,1],con:['수호','곁에 선 동료가 받는 피해를 줄입니다'],ab:['shield','ward','taunt','hammer']},
 mael:{n:'마엘',job:'대검사',hp:1240,atk:296,dep:40,dex:118,stp:27,hit:84,eva:6,tp:250,ctp:80,g:[100,22,2.8,1.1],con:['냉혈','반격 피해가 큽니다'],ab:['cleave','quake','focus','abyss']}};
export const FOE={
 thug:{n:'괴한',hp:620,atk:176,dep:20,dex:128,stp:25,hit:84,eva:8,tp:210,ab:['stab'],xp:46,gold:60},
 mage:{n:'괴한 술사',hp:500,atk:196,dep:12,dex:108,stp:23,hit:92,eva:6,tp:210,ab:['fire','hell'],xp:58,gold:80,keep:4},
 ghost:{n:'유령',hp:480,atk:160,dep:10,dex:136,stp:28,hit:82,eva:22,tp:200,ab:[],xp:36,gold:30},
 ghostred:{n:'화염 유령',hp:540,atk:178,dep:12,dex:124,stp:25,hit:86,eva:16,tp:210,ab:['fire'],xp:48,gold:46,keep:3},
 slime:{n:'슬라임',hp:440,atk:142,dep:16,dex:104,stp:25,hit:82,eva:4,tp:200,ab:['leap'],xp:30,gold:24},
 slimeb:{n:'용암 슬라임',hp:640,atk:176,dep:26,dex:108,stp:25,hit:84,eva:4,tp:200,ab:['leap'],xp:46,gold:42},
 mush:{n:'독버섯',hp:700,atk:150,dep:30,dex:82,stp:22,hit:88,eva:0,tp:210,ab:['spore'],xp:44,gold:36},
 kisis:{n:'키시스',hp:3100,atk:196,dep:30,dex:170,stp:37,hit:95,eva:20,tp:240,ab:['daggers','zap','night'],xp:320,gold:600,boss:1,sum:'ghost'},
 boss:{n:'망령의 우두머리',hp:6400,atk:250,dep:36,dex:96,stp:28,hit:92,eva:0,tp:250,ab:['crush','wave','roar'],xp:520,gold:900,boss:1,big:1,sum:'ghostred'}};
// s: soul needed, u: soul consumed. shapes: t target cell, l line, d dash, o around self, a ally
export const AB={
 atk:{n:'공격',tp:80,s:0,sh:'t',r:2,pow:1},
 chain:{n:'연참',tp:115,s:0,sh:'t',r:2,pow:.5,hits:3,cost:0,d:'빠르게 연달아 벱니다. 단계를 올리면 베는 횟수가 늘어납니다'},
 dash:{n:'일섬',tp:100,s:50,sh:'d',r:4,pow:1.45,cost:0,d:'직선 4칸을 꿰뚫고 지나갑니다'},
 spin:{n:'회천참',tp:110,s:60,sh:'o',r:0,a:1,pow:1.35,kb:1,cost:260,d:'주위 여덟 칸을 베고 밀어냅니다'},
 nil:{n:'무제(無題)',tp:140,s:120,u:100,sh:'t',r:4,a:1,pow:4.1,ult:1,cost:420,d:'이름 없는 오의. 3×3칸의 적을 모두 벱니다'},
 aid:{n:'응급처치',tp:80,s:0,sh:'a',r:4,heal:.34,cost:0,d:'동료 한 명의 상처를 치료합니다'},
 wind:{n:'바람 가르기',tp:95,s:45,sh:'l',r:6,pow:1.25,cost:0,d:'직선 6칸을 꿰뚫는 바람 칼날'},
 haste:{n:'순풍',tp:70,s:40,sh:'a',r:4,give:80,cost:240,d:'동료 한 명의 TP를 80 채워 줍니다'},
 gale:{n:'질풍난무',tp:130,s:120,u:100,sh:'t',r:5,a:1,pow:3.5,ult:1,cost:420,d:'3×3칸에 칼바람을 몰아칩니다'},
 shield:{n:'방패 치기',tp:90,s:0,sh:'t',r:2,pow:1.1,tpd:70,kb:1,cost:0,d:'적을 밀어내고 TP를 70 깎습니다'},
 ward:{n:'수호진',tp:80,s:45,sh:'b',r:0,a:2,buff:'def',cost:0,d:'두 칸 안의 동료가 두 턴 동안 단단해집니다'},
 taunt:{n:'도발',tp:55,s:0,sh:'b',r:0,a:0,taunt:1,cost:160,d:'두 턴 동안 적의 공격을 자신에게 모읍니다'},
 hammer:{n:'철벽 강타',tp:140,s:120,u:100,sh:'t',r:2,a:1,pow:3.6,tpd:80,ult:1,cost:420,d:'3×3칸을 내리찍고 TP를 80 깎습니다'},
 cleave:{n:'내려베기',tp:130,s:0,sh:'t',r:2,pow:1.8,cost:0,d:'온 힘을 실은 한 번의 베기'},
 quake:{n:'대지 가르기',tp:110,s:55,sh:'l',r:5,pow:1.45,cost:0,d:'땅을 갈라 직선 5칸을 공격합니다'},
 focus:{n:'집중',tp:60,s:0,sh:'b',r:0,a:0,soul:35,cost:160,d:'숨을 골라 소울을 35 모읍니다'},
 abyss:{n:'단죄',tp:150,s:120,u:100,sh:'t',r:3,a:1,pow:4.3,ult:1,cost:420,d:'대검에 모든 것을 실어 3×3칸을 가릅니다'},
 stab:{n:'암습',tp:120,s:60,sh:'t',r:3,pow:1.5},fire:{n:'파이어볼',tp:120,s:0,sh:'t',r:6,a:.5,pow:1.1,el:'fire'},hell:{n:'업화',tp:150,s:110,u:110,sh:'t',r:6,a:1,pow:2.1,ult:1,el:'fire'},
 leap:{n:'덮치기',tp:115,s:0,sh:'t',r:4,pow:1.2},spore:{n:'독 포자',tp:120,s:0,sh:'o',r:0,a:1,pow:.8,poison:1},
 daggers:{n:'단검 난무',tp:120,s:0,sh:'t',r:2,pow:.42,hits:4},zap:{n:'번개 스크롤',tp:130,s:0,sh:'t',r:7,a:1,pow:1.05,el:'bolt'},night:{n:'이시리아의 밤',tp:150,s:120,u:120,sh:'t',r:6,a:1,pow:2.4,ult:1},
 crush:{n:'짓누르기',tp:130,s:0,sh:'t',r:3,a:1,pow:1.25},wave:{n:'어둠의 파동',tp:140,s:0,sh:'o',r:0,a:2,pow:1.05},roar:{n:'망각의 포효',tp:160,s:110,u:110,sh:'o',r:0,a:4,pow:1.9,ult:1}};
export const abPow=(id,lv)=>1+.12*((lv||1)-1);
export const upCost=lv=>[0,120,240,420,680][lv]||0;
export const WPN={syu:['낡은 검','철검','은세공 검','북해 강철검'],claude:['나무꾼 단검','사냥 단검','바람무늬 단검','쌍날 단검'],park:['손도끼 자루','철퇴','가시 철퇴','수호자의 철퇴'],mael:['녹슨 대검','대검','참마도','흑철 대검']};
export const ARM={syu:['흰 외투','가죽 안감 외투','사슬 외투','푸른 별 외투'],claude:['녹색 조끼','가죽 조끼','사슬 조끼','바람 조끼'],park:['반판금 갑옷','보강한 갑옷','전신 갑옷','성벽 갑옷'],mael:['검은 군복','가죽 군복','사슬 군복','흑철 군복']};
export const WV=[0,34,74,122],AV=[0,9,19,31],PRC=[0,400,1100,2400];
export const ITEM={mint:{n:'이스테니아산 민트',d:'HP 30% 회복, 폭주 진정',p:120},band:{n:'붕대',d:'HP 45% 회복',p:80},tonic:{n:'각성 물약',d:'TP를 100 채웁니다',p:200},stone:{n:'소울 조각',d:'소울을 40 채웁니다',p:260}};
export const xpNeed=lv=>90+lv*45;
