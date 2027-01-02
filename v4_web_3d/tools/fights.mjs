// a few fights copied from the story, for tools/arena.mjs
const P=[['syu',3,5],['claude',2,6],['park',4,3],['mael',3,2]];
export const FIGHTS={
 grave:{map:'cemetery',mood:'twilight',lv:0,title:'묘지의 매복',tut:1,noRage:true,wake:1,allies:[['syu',6,8]],waves:[[['thug',4,4],['thug',8,4]],[['mage',6,2],['ghost',3,5]],[['thug',5,5,{hp:.7}],['thug',7,5,{hp:.7}],['thug',6,4,{hp:.7}],['ghost',4,6,{hp:.7}],['ghost',8,6,{hp:.7}],['thug',6,8,{hp:.7}]]]},
 market:{map:'market',mood:'day',lv:4,title:'난장판이 된 시장',surge:2,allies:[['syu',5,7]],waves:[[['slime',4,3],['slimeb',9,3],['ghost',12,4],['mush',3,2]],[['slimeb',5,2],['ghostred',8,3],['ghostred',12,2],['ghost',2,4],['ghost',13,4]]]},
 deck:{map:'deck',mood:'night',lv:8,title:'갑판의 난동',goal:'해적을 모두 물리치세요',allies:[['syu',10,4],['roman',8,5]],waves:[[['pirate',5,3],['pirate',4,5],['pirate',6,6]],[['bomber',2,2],['pirate',3,4],['pirate',14,3],['bomber',2,6]],[['pirate',4,2],['bomber',1,4],['pirate',5,6],['bomber',14,6],['pirate',13,2]]]},
 forest:{map:'forest',mood:'forest',lv:6,title:'숲의 잔존 세력',allies:P,waves:[[['slimeb',9,3],['slimeb',9,6],['mush',10,5],['ghost',11,2],['ghostred',13,3],['ghostred',13,7],['slimeb',11,8]]]},
 boss:{map:'forest',mood:'night',lv:7,title:'망령의 우두머리',bgm:'boss',goal:'우두머리를 물리치세요',allies:P,waves:[[['boss',11,5,{hp:.60,atk:.54}],['ghost',9,2],['ghost',9,8]]]},
 fair:{map:'bazaar',mood:'day',lv:9,title:'장날의 소동',allies:[['syu',7,5],['filsA',5,6],['kisisA',9,6]],waves:[[['thug',4,2],['thug',8,2],['thug',12,3]],[['mage',2,2],['mage',14,2],['thug',6,1],['thug',11,1]],[['thug',1,4],['thug',15,4],['shield',8,1],['ghostred',5,1]]]},
 guard:{map:'street',mood:'rain',lv:10,title:'비 오는 밤의 손님',goal:'리엘을 지키며 괴한을 물리치세요',guard:['riel'],allies:[['syu',5,5],['riel',6,6],['filsA',7,5],['kisisA',4,6]],waves:[[['thug',3,1],['thug',6,1],['thug',9,2]],[['mage',2,2],['shield',9,2],['stab',1,6],['thug',10,6]],[['mage',4,1],['mage',7,1],['shield',5,1],['ghostred',2,3],['stab',9,3]]]},
 ice:{map:'snow',mood:'snow',lv:11,title:'걸어오는 눈보라',allies:[['syu',3,4],['riel',2,5],['filsA',4,5],['rena',2,3]],waves:[[['ghostice',9,2],['ghostice',10,6],['slimeice',8,4]],[['slimeice',11,3],['slimeice',11,6],['ghostice',12,4],['ghostice',9,7]],[['ghostice',12,2],['ghostice',12,7],['slimeice',10,4],['slimeice',9,1],['ghost',11,5]]]},
 warden:{map:'mint',mood:'spring',lv:12,title:'연구소의 파수',bgm:'boss',goal:'연구소의 파수를 물리치세요',allies:[['syu',7,7],['riel',8,8],['filsA',5,7],['kisisA',9,7]],waves:[[['warden',7,2],['ghost',4,3],['mush',10,3]]]},
 ben:{map:'hall',mood:'hall',lv:14,title:'궁정마법사 벤',spare:1,bgm:'boss',goal:'벤을 물리치세요',allies:[['syu',6,8],['riel',7,9],['filsA',4,8],['kisisA',8,8]],waves:[[['ben',6,3],['mage',3,3,{hp:.8}],['waker',9,3,{hp:.8}]]]},
 sorrow:{map:'blank',mood:'blank',lv:15,title:'□',bgm:'resolve',goal:'이름 없는 슬픔과 마주하세요',allies:[['syu',6,7],['riel',7,8]],waves:[[['sorrow',6,2]]]},
 night:{map:'mill',mood:'indoorNight',lv:9,title:'방앗간의 밤손님',goal:'키시스를 도와 밤손님을 물리치세요',guard:['kisisA'],allies:[['kisisA',5,5],['syu',4,4],['filsA',2,3],['rena',3,5]],waves:[[['thug',5,1],['thug',8,3]],[['thug',9,5],['stab',1,1],['mage',9,2]],[['shield',5,1],['thug',9,4],['mage',1,1],['stab',6,6]]]},
};
