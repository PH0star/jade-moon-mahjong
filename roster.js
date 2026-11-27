'use strict';
// The weights affect only the computer player's own concealed hand and visible tiles.
const CHARACTERS = [
 {name:'阿青',tag:'爽朗・積極',desc:'主動碰牌，喜歡快速組牌。',voice:0,img:'characters.png',row:0,pair:2.7,adj:1.45,gap:.35,honor:0,edge:-.1,safe:.1,suit:.0,pong:.84,lines:{drawMatch:['這手愈來愈有勁！','好，趁勢追上！'],drawLoose:['別急，我再拚一張！'],discardGeneral:['快節奏走起！','大膽試試這張！'],claim:['碰！我先出手！']}},
 {name:'小蘭',tag:'親切・靈活',desc:'重視相連牌，碰牌較隨機。',voice:1,img:'characters.png',row:50,pair:2.8,adj:1.9,gap:.9,honor:-.1,edge:-.3,safe:.15,suit:.05,pong:.53,lines:{drawMatch:['這張搭起來真順～'],drawLoose:['讓我再找找搭檔。'],discardGeneral:['先替下一步留空間～'],claim:['碰！這回合交給我～']}},
 {name:'阿墨',tag:'沉穩・防守',desc:'留意場上明牌，謹慎碰牌。',voice:2,img:'characters.png',row:100,pair:3.0,adj:1.5,gap:.6,honor:.1,edge:0,safe:1.65,suit:0,pong:.22,lines:{drawMatch:['這一步有了轉機。'],drawLoose:['先留意桌上動向。'],discardGeneral:['走一張較穩妥的。'],claim:['碰，這次可以出手。']}},
 {name:'阿晴',tag:'活潑・快攻',desc:'熱衷碰牌，偏好保留對子。',voice:1,img:'atlas1.png',row:0,pair:4.3,adj:1.0,gap:.35,honor:.2,edge:-.2,safe:.05,suit:0,pong:.94,lines:{drawMatch:['好耶，這下有伴了！'],drawLoose:['再來一張，快快快～'],discardGeneral:['我先衝一波！'],claim:['碰！阿晴來了！']}},
 {name:'柏叔',tag:'敦厚・刻子',desc:'珍惜對子與字牌，積極碰牌。',voice:2,img:'atlas1.png',row:50,pair:4.8,adj:.8,gap:.25,honor:1.25,edge:.1,safe:.2,suit:0,pong:.79,lines:{drawMatch:['嗯，這張能湊一組。'],drawLoose:['不急，慢慢來。'],discardGeneral:['牌要留有價值的。'],claim:['碰！這組叔收下。']}},
 {name:'小紫',tag:'細膩・順牌',desc:'偏好相連與間隔牌，不輕易碰。',voice:1,img:'atlas1.png',row:100,pair:2.1,adj:2.6,gap:1.3,honor:-.6,edge:-.5,safe:.4,suit:.1,pong:.19,lines:{drawMatch:['這幾張很合拍呢。'],drawLoose:['還能再排得更好。'],discardGeneral:['順著牌勢慢慢走。'],claim:['這一碰正好。']}},
 {name:'阿烈',tag:'熱血・冒險',desc:'積極碰牌，偏愛保留中張。',voice:0,img:'atlas2.png',row:0,pair:2.4,adj:1.65,gap:.5,honor:-.4,edge:-1.0,safe:0,suit:0,pong:.9,lines:{drawMatch:['來啦！手感正熱！'],drawLoose:['這局還有機會翻盤！'],discardGeneral:['不猶豫，就這張！'],claim:['碰！火力全開！']}},
 {name:'芷姨',tag:'沉著・守勢',desc:'優先考慮場上出現過的牌。',voice:2,img:'atlas2.png',row:50,pair:3.2,adj:1.25,gap:.45,honor:0,edge:0,safe:2.7,suit:0,pong:.14,lines:{drawMatch:['這張倒是剛好。'],drawLoose:['先看看牌河吧。'],discardGeneral:['穩穩走，比較安心。'],claim:['碰，這回不錯過。']}},
 {name:'小葵',tag:'溫柔・均衡',desc:'均衡保留對子與順子。',voice:1,img:'atlas2.png',row:100,pair:3.4,adj:1.6,gap:.75,honor:.15,edge:-.15,safe:.45,suit:.1,pong:.43,lines:{drawMatch:['這張好像很合適～'],drawLoose:['沒關係，慢慢來。'],discardGeneral:['這張先送給大家。'],claim:['碰！剛剛好呢。']}},
 {name:'雲飛',tag:'瀟灑・一色',desc:'傾向保留目前較多的花色。',voice:0,img:'atlas3.png',row:0,pair:2.7,adj:1.4,gap:.5,honor:-.35,edge:-.15,safe:.25,suit:2.4,pong:.45,lines:{drawMatch:['這張挺有我的風格。'],drawLoose:['換條路，也不錯。'],discardGeneral:['牌路要走得漂亮。'],claim:['碰！順勢而為。']}},
 {name:'朵朵',tag:'俏皮・多變',desc:'出牌較有變化，常試著碰牌。',voice:1,img:'atlas3.png',row:50,pair:2.4,adj:1.5,gap:.6,honor:.1,edge:-.2,safe:.1,suit:.3,pong:.72,noise:1.0,lines:{drawMatch:['嘿嘿，驚喜來了！'],drawLoose:['這張好像在捉迷藏～'],discardGeneral:['猜猜我接下來怎麼走？'],claim:['碰！被我逮到了～']}},
 {name:'龍叔',tag:'老練・策略',desc:'注重對子、牌型與場上明牌。',voice:2,img:'atlas3.png',row:100,pair:3.8,adj:1.65,gap:.8,honor:.45,edge:-.15,safe:1.2,suit:.4,pong:.34,lines:{drawMatch:['局勢漸漸有趣了。'],drawLoose:['這盤棋還得再看。'],discardGeneral:['穩中求變，先打這張。'],claim:['碰，時機成熟了。']}}
];
let chosenCharacters=[0,1,2];
