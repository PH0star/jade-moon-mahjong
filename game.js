'use strict';
// Apply fallbacks only when the browser lacks a layout feature.
(function(){
 const root=document.documentElement;
 function supports(property,value){try{return !!(window.CSS&&CSS.supports&&(value===undefined?CSS.supports(property):CSS.supports(property,value)))}catch(e){return false}}
 if(!supports('selector(:has(*))'))root.classList.add('compat-no-has');
 if(!supports('aspect-ratio','1 / 1'))root.classList.add('compat-no-aspect');
})();
const $=s=>document.querySelector(s), names=['你','阿青','小蘭','阿墨'], winds=['東','南','西','北'];
let state, epoch=0, selected=-1, soundOn=true, musicOn=true, audio, musicTimer, musicBeat=0, gamePaused=false;
const tileName=t=>t<9?'一二三四五六七八九'[t]+'萬':t<18?'一二三四五六七八九'[t-9]+'筒':t<27?'一二三四五六七八九'[t-18]+'條':['東','南','西','北','中','發','白'][t-27];
// Draw the suits as vectors so every device gets the same readable mahjong faces.
// Explicit dot and bamboo layouts follow traditional tile arrangements. Each entry
// is one visible symbol: x, y, ink color, and (for bamboo) optional rotation.
const suitLayouts={
 dots:{
  2:[[20,17,'blue'],[20,43,'green']],
  3:[[9,15,'blue'],[20,30,'red'],[31,45,'green']],
  4:[[11,17,'blue'],[29,17,'green'],[11,43,'green'],[29,43,'blue']],
  5:[[11,16,'blue'],[29,16,'green'],[20,30,'red'],[11,44,'green'],[29,44,'blue']],
  6:[[13,13,'green'],[27,13,'green'],[13,31,'red'],[27,31,'red'],[13,45,'red'],[27,45,'red']],
  7:[[8,11,'green'],[20,18,'green'],[32,25,'green'],[13,40,'red'],[27,40,'red'],[13,51,'red'],[27,51,'red']],
  8:[[14,10,'blue'],[26,10,'blue'],[14,23,'blue'],[26,23,'blue'],[14,37,'blue'],[26,37,'blue'],[14,50,'blue'],[26,50,'blue']],
  9:[[8,16,'blue'],[20,16,'blue'],[32,16,'blue'],[8,30,'red'],[20,30,'red'],[32,30,'red'],[8,44,'green'],[20,44,'green'],[32,44,'green']]
 },
 bamboo:{
  2:[[20,16,'green'],[20,44,'green']],
  3:[[20,15,'green'],[10,43,'green'],[30,43,'green']],
  4:[[10,16,'green'],[30,16,'green'],[10,44,'green'],[30,44,'green']],
  5:[[10,15,'green'],[30,15,'green'],[20,30,'red'],[10,45,'green'],[30,45,'green']],
  6:[[8,16,'green'],[20,16,'green'],[32,16,'green'],[8,44,'green'],[20,44,'green'],[32,44,'green']],
  7:[[20,10,'red'],[8,28,'green'],[20,28,'blue'],[32,28,'green'],[8,47,'green'],[20,47,'blue'],[32,47,'green']],
  8:[[8,14,'green',0],[16,17,'green',-40],[24,17,'green',40],[32,14,'green',0],[8,43,'green',0],[16,40,'green',40],[24,40,'green',-40],[32,43,'green',0]],
  9:[[8,12,'blue'],[20,12,'red'],[32,12,'green'],[8,30,'blue'],[20,30,'red'],[32,30,'green'],[8,48,'blue'],[20,48,'red'],[32,48,'green']]
 }
};
const tileInk={blue:'#294e71',red:'#b43b35',green:'#187457'};
function tileArt(t){
 const open='<svg class="tile-art" viewBox="0 0 40 60" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">';
 if(t<9){const number='一二三四五六七八九'[t];return open+`<text x="20" y="25" text-anchor="middle" class="tile-number">${number}</text><text x="20" y="51" text-anchor="middle" class="tile-wan">萬</text></svg>`}
 if(t<18){
  const n=t-8;
  if(n===1)return open+`<g class="dot-pip"><circle cx="20" cy="30" r="15" fill="none" stroke="#187457" stroke-width="2.3"/><circle cx="20" cy="30" r="11.5" fill="none" stroke="#187457" stroke-width="1.4"/><circle cx="20" cy="30" r="7.2" fill="none" stroke="#187457" stroke-width="2"/><circle cx="20" cy="30" r="4" fill="#b43b35"/><path d="M20 16V22 M20 38V44 M6 30H12 M28 30H34 M10 20L15 25 M25 35L30 40 M30 20L25 25 M15 35L10 40" stroke="#187457" stroke-width="1.4"/></g></svg>`;
  const radius=n>=7?4.4:n===6?5.2:n>=4?6:6.8;
  return open+suitLayouts.dots[n].map(([x,y,color])=>`<g class="dot-pip"><circle cx="${x}" cy="${y}" r="${radius}" fill="none" stroke="${tileInk[color]}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="${radius*.58}" fill="none" stroke="${tileInk[color]}" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="${Math.max(1,radius*.18)}" fill="${tileInk[color]}"/></g>`).join('')+'</svg>';
 }
 if(t<27){
  const n=t-17;
  if(n===1)return open+`<g class="bamboo-bird"><path d="M12 49 Q4 38 10 24 Q14 14 25 17 Q32 19 31 26 Q28 23 23 25 Q21 30 23 35 L31 47 L23 43 L19 51 Z" fill="#187457" stroke="#164f3b" stroke-width="1.5"/><path d="M25 17 Q27 10 31 11 M28 18 Q32 13 35 15" fill="none" stroke="#b43b35" stroke-width="2"/><circle cx="25" cy="20" r="1.4" fill="#f6dc8a"/><path d="M10 31 Q5 28 6 22 M10 36 Q4 34 4 28" fill="none" stroke="#b43b35" stroke-width="2"/></g></svg>`;
  const half=n>=7?6:n===6?8.5:9.5;
  return open+suitLayouts.bamboo[n].map(([x,y,color,angle=0])=>`<g class="bamboo-stick" transform="translate(${x} ${y}) rotate(${angle})"><rect x="-2.7" y="-${half}" width="5.4" height="${2*half}" rx="2.5" fill="${tileInk[color]}"/><path d="M-2.8 -2.5 H2.8 M-2.8 2.5 H2.8" stroke="#f1e9d3" stroke-width="1.1"/><path d="M-3 -${half-1} H3 M-3 ${half-1} H3" stroke="${tileInk[color]}" stroke-width="1.5" stroke-linecap="round"/></g>`).join('')+'</svg>';
 }
 if(t===33)return open+`<rect x="7" y="8" width="26" height="44" rx="1" fill="none" stroke="#27536a" stroke-width="3"/><rect x="10" y="11" width="20" height="38" fill="none" stroke="#27536a" stroke-width="1"/></svg>`;
 const text=tileName(t),color=t===31?'#a52f2b':t===32?'#176649':'#253c34';return open+`<text x="20" y="44" text-anchor="middle" class="tile-honor" fill="${color}">${text}</text></svg>`;
}
function tile(t,small=false,idx=null){const b=document.createElement(idx===null?'span':'button');b.className='tile '+(small?'small ':'')+(t<9||t===31?'red':t>=18&&t<27||t===32?'green':t>=9&&t<18?'blue':'');b.innerHTML=tileArt(t);if(idx!==null){let drawn=state.lastDrawnIndex===idx&&state.turn===0&&state.phase==='turn'&&!state.over;b.setAttribute('aria-label',tileName(t)+(drawn?'，剛摸的牌':'')+(selected===idx?'，已選取':'，點兩次出牌'));if(drawn)b.classList.add('drawn');if(idx===selected)b.classList.add('selected');b.onclick=()=>selectTile(idx)}return b}
function tone(f,d=.1,type='sine',vol=.04,delay=0){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,now);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(vol,now+.01);g.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(g).connect(audio.destination);o.start(now);o.stop(now+d+.02)}
function fx(kind){if(!soundOn||!audio)return;if(kind==='tile'){tone(610,.08,'triangle',.07);tone(260,.1,'sine',.04,.025)}if(kind==='draw')tone(440,.06,'sine',.035);if(kind==='win')[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.05,i*.11));if(kind==='claim'){tone(490,.1,'triangle',.05);tone(740,.2,'triangle',.05,.1)}}
function initAudio(){if(!audio){try{audio=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}}if(audio.state==='suspended')audio.resume();startMusic()}
function startMusic(){clearInterval(musicTimer);if(!audio||!musicOn)return;const melody=[392,0,494,587,659,587,494,0,440,0,523,659,587,523,440,0,392,0,494,587,784,659,587,494,440,523,494,440,392,0,0,0];function beat(){if(!musicOn)return;let i=musicBeat++%32;if(melody[i])tone(melody[i],.32,'sine',.012);if(i%4===0)tone([196,164.81,174.61,146.83][Math.floor(i/8)],.8,'sine',.014);if(i%8===2)tone([293.66,329.63,349.23,293.66][Math.floor(i/8)],.65,'triangle',.007)}beat();musicTimer=setInterval(beat,300)}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(){epoch++;selected=-1;gamePaused=false;for(let p=1;p<=3;p++)names[p]=CHARACTERS[chosenCharacters[p-1]].name;state={lineup:chosenCharacters.slice(),wall:shuffle(Array.from({length:136},(_,i)=>i%34)),hands:[[],[],[],[]],melds:[[],[],[],[]],river:[],turn:0,phase:'turn',message:'你的回合，請選牌打出',lastDrawnIndex:-1,pending:null,over:false,reactions:[null,...Array.from({length:3},()=>({mood:'idle',speech:'',token:0}))]};for(let j=0;j<16;j++)for(let p=0;p<4;p++)state.hands[p].push(state.wall.pop());const firstDraw=state.wall.pop();state.hands[0].push(firstDraw);state.hands.forEach(h=>h.sort((a,b)=>a-b));state.lastDrawnIndex=state.hands[0].lastIndexOf(firstDraw);state.lastDraw={player:0,tile:firstDraw};$('#overlay').classList.add('hidden');render()}
function canWin(hand,meldCount){if(hand.length!==17-3*meldCount)return false;let c=Array(34).fill(0);hand.forEach(t=>c[t]++);function sets(){let i=c.findIndex(x=>x>0);if(i<0)return true;if(c[i]>=3){c[i]-=3;if(sets())return true;c[i]+=3}if(i<27&&i%9<=6&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;if(sets())return true;c[i]++;c[i+1]++;c[i+2]++}return false}for(let i=0;i<34;i++){if(c[i]>=2){c[i]-=2;if(sets())return true;c[i]+=2}}return false}
function chiOptions(h,t){if(t>=27)return [];let r=[];for(let s=t-2;s<=t;s++){if(s<0||s>=27||Math.floor(s/9)!==Math.floor(t/9)||s%9>6)continue;let group=[s,s+1,s+2],needs=group.filter(x=>x!==t);if(needs.every(x=>h.includes(x)))r.push(group)}return r}
// Each kong is one meld. Replacement tiles come from the opposite end of the wall.
function kongOptions(p){
 if(!state.wall.length)return [];
 let h=state.hands[p],options=[];
 for(let t=0;t<34;t++)if(h.filter(x=>x===t).length===4)options.push({type:'concealed',t});
 state.melds[p].forEach((g,i)=>{if(g.length===3&&g.every(t=>t===g[0])&&h.includes(g[0]))options.push({type:'added',t:g[0],index:i})});
 return options;
}
function kongBack(){let b=document.createElement('span');b.className='tile small tile-back';b.setAttribute('aria-hidden','true');return b}
function meldLabel(group,hidden=false){return hidden?'暗槓，四張蓋牌':(group.kongType==='concealed'?'暗槓：':group.length===4?'槓牌：':'')+group.map(tileName).join('、')}
// Each player has their own tone; the subject is selected from the real hand and table.
const dialogue={
 drawMatch:[
  ['來得正好！','這張有搭檔了。','這手牌越來越順！','好像有戲喔！'],
  ['剛好可以搭配～','這張來得真巧！','手牌漸漸成形了。','哎呀，這張不錯～'],
  ['這張有用。','有了新的組合。','牌路漸漸清晰。','時機還不錯。']],
 drawLoose:[
  ['唔，還要再想想。','這張有點難安排。','先看看怎麼搭。','再找找機會！'],
  ['這張先放著看看。','還差一點點呢。','讓我想個辦法～','牌還得再整理。'],
  ['還需調整。','先觀察牌勢。','暫時沒有搭配。','這手要耐心些。']],
 discardReady:[
  ['節奏來了！','感覺越來越近！','這回有點期待。','接下來可有看頭！'],
  ['好像越來越順了～','接下來要小心囉。','嗯，有點期待呢。','牌型漸漸完整了。'],
  ['牌路已經明朗。','接下來靜候時機。','局勢逐漸清楚。','好戲快開始了。']],
 discardHonor:[
  ['這張字牌先走！','風往哪邊吹呢？','字牌先放出去。','看看有沒有人要！'],
  ['字牌先跟大家見面。','這張先請出去～','這張字牌讓給你。','換個方向試試。'],
  ['字牌先捨。','這張暫且放下。','先整理字牌。','留下更有用的牌。']],
 discardEdge:[
  ['邊邊先打出去！','這張邊牌先走。','換個機會吧！','這張先交給你。'],
  ['邊牌先放一放～','這張先讓出來。','從邊邊開始整理。','這張暫時用不上。'],
  ['先捨這張邊牌。','邊張暫且放下。','調整一下牌路。','先把邊張送走。']],
 discardGeneral:[
  ['這張先出去！','整理一下牌型。','試試這一步！','希望下一張更好。','我來出這張！'],
  ['我想想，先打這張。','換個方式試試～','這張先放到牌河。','再等等好牌吧。','慢慢整理，不著急。'],
  ['這一步先如此。','先調整手牌。','此牌暫無用處。','一步一步來。','再觀察下一巡。']],
 discardLate:[
  ['牌快摸完了！','時間不多，加把勁！','最後幾張很關鍵！','這局越來越緊張！'],
  ['牌牆不多了呢。','剩下的牌要珍惜。','最後機會要來了～','有點緊張起來了。'],
  ['牌牆將盡，謹慎。','尾局更要沉住氣。','所剩不多了。','最後幾巡見分曉。']],
 claim:[
  ['碰！機會來了！','碰！這手有進展。','碰！接得漂亮！','碰！繼續努力。'],
  ['碰！剛好等到～','這張我碰，謝謝！','碰！順利多了。','碰！真是好時機。'],
  ['碰，正合我意。','這張碰了。','碰，牌型更完整。','碰，時機剛好。']],
 kong:[
  ['槓！再補一張！','槓牌！好機會！','這手牌有看頭了！'],
  ['槓牌囉，補一張～','這張我槓！','來看看補到什麼。'],
  ['槓，補牌。','這手可以槓。','槓後再觀察牌勢。']],
 win:[
  ['胡啦！承讓！','哈哈，這局我收下！','等到好牌，胡了！'],
  ['胡牌囉！好開心～','終於等到了，胡！','這局運氣真好！'],
  ['好牌，胡了。','承讓，這局拿下。','時機到了，胡。']],
 lose:[
  ['打得漂亮！','哇，被你搶先了！','好牌！再來一局。'],
  ['哇，你贏了！','恭喜，真是好牌！','下一局我會加油～'],
  ['精彩的一局。','好牌，佩服。','這局承讓了。']]
};
function handReady(p){
 const h=state.hands[p], m=state.melds[p].length;if(h.length!==16-3*m)return false;
 const seen=Array(34).fill(0);h.forEach(t=>seen[t]++);state.river.forEach(x=>seen[x.t]++);state.melds.forEach((groups,owner)=>groups.forEach(group=>{if(group.kongType!=='concealed'||owner===p)group.forEach(t=>seen[t]++)}));
 return seen.some((n,t)=>n<4&&canWin([...h,t],m));
}
function drawnConnects(p,t){const h=state.hands[p].slice(),i=h.indexOf(t);if(i<0)return false;h.splice(i,1);return h.includes(t)||(t<27&&h.some(x=>x<27&&Math.floor(x/9)===Math.floor(t/9)&&Math.abs(x-t)<=2));}
function dialogueCategory(p,kind,ctx={}){
 if(kind==='draw')return drawnConnects(p,ctx.tile)?'drawMatch':'drawLoose';
 if(kind==='discard'){if(handReady(p))return 'discardReady';if(state.wall.length<=12)return 'discardLate';if(ctx.tile>=27)return 'discardHonor';if(ctx.tile<27&&(ctx.tile%9===0||ctx.tile%9===8))return 'discardEdge';return 'discardGeneral';}
 return kind;
}
function characterAt(p){return CHARACTERS[state.lineup[p-1]]}
function avatarMarkup(character,mood='idle',extra=''){return `<div class="character-avatar mood-${mood} ${extra}" style="--portrait-image:url('${character.img}');--portrait-row:${character.row}%" role="img" aria-label="${character.name}，${mood==='think'?'思考中':mood==='happy'?'開心':'微笑'}"><span class="character-head" aria-hidden="true"></span></div>`}
function reaction(p,mood,kind,duration=2600,ctx={}){if(!state||p<1||p>3)return;let r=state.reactions[p],token=++r.token,e=epoch,character=characterAt(p);let key=dialogueCategory(p,kind,ctx),base=dialogue[key]?.[character.voice]||[],own=character.lines[key]||[],pool=[...base,...own,...own],recent=r.recent||[],options=pool.filter(line=>!recent.includes(line));if(!options.length)options=pool.filter(line=>line!==recent[recent.length-1]);if(!options.length)options=pool;let line=options.length?options[Math.floor(Math.random()*options.length)]:'';if(line){recent.push(line);if(recent.length>3)recent.shift();r.recent=recent}r.mood=mood;r.speech=line;if(duration)setTimeout(()=>{if(epoch!==e||!state||state.over||state.reactions[p].token!==token)return;state.reactions[p].mood='idle';state.reactions[p].speech='';opponent(p)},duration)}
function opponent(p){
 let el=$('#op'+p),r=state.reactions[p],character=characterAt(p),groups=state.melds[p];
 el.innerHTML=`${avatarMarkup(character,r.mood)}<div class="op-info"><div class="op-name">${character.name}<small>${winds[p]}位 · 手牌 ${state.hands[p].length} 張</small></div>${r.speech?`<div class="character-speech">${r.speech}</div>`:''}</div>`;
 if(groups.length){
  let box=document.createElement('div');box.className='op-melds';box.setAttribute('aria-label',character.name+'的明牌');
  let label=document.createElement('span');label.className='op-meld-label';label.textContent='明牌';box.append(label);
  let rail=document.createElement('div');rail.className='op-meld-rail';rail.setAttribute('role','group');rail.setAttribute('aria-label',character.name+'的明牌');
  groups.forEach(group=>{let meld=document.createElement('span'),hidden=group.kongType==='concealed';meld.className='op-meld';meld.setAttribute('aria-label',meldLabel(group,hidden));group.forEach(t=>meld.append(hidden?kongBack():tile(t,true)));rail.append(meld)});box.append(rail);el.append(box);
 }
}

// Expand only when the full-size characters and wrapped sets actually need room.
let tableLayoutFrame=0;
function queueTableLayout(){
 if(typeof requestAnimationFrame!=='function'||tableLayoutFrame)return;
 tableLayoutFrame=requestAnimationFrame(()=>{tableLayoutFrame=0;layoutTable()});
}
function layoutTable(){
 const wrap=$('.board-wrap'),board=$('.board'),hand=$('#hand'),zone=$('.player-zone');
 if(!window.matchMedia('(min-width:981px) and (min-height:600px)').matches){wrap.style.removeProperty('--board-extra');board.style.removeProperty('--north-safe-top');zone.style.removeProperty('--hand-width');zone.style.removeProperty('--status-fixed-width');return}
 const tiles=hand.children;if(tiles.length){let w=tiles[0].getBoundingClientRect().width,gap=parseFloat(getComputedStyle(hand).columnGap)||0;zone.style.setProperty('--hand-width',Math.ceil(w*tiles.length+gap*Math.max(0,tiles.length-1))+'px');zone.style.setProperty('--status-fixed-width',Math.ceil(w*16+gap*15)+'px')}
 const north=$('.north .op-melds'),boardRect=board.getBoundingClientRect(),safeTop=north?Math.ceil(north.getBoundingClientRect().bottom-boardRect.top+8):0;
 if(board.style.getPropertyValue('--north-safe-top')!==safeTop+'px')board.style.setProperty('--north-safe-top',safeTop+'px');
 const extra=parseFloat(wrap.style.getPropertyValue('--board-extra'))||0;
 const obstacles=['.west','.east','.center'].map(s=>$(s)).filter(Boolean);
 const targets=['.board-foot','.status-bar','#melds','.hand-scroll','#actions'].map(s=>$(s)).filter(Boolean);
 let needed=0;
 for(const obstacle of obstacles){const a=obstacle.getBoundingClientRect();if(!a.width||!a.height)continue;for(const target of targets){const b=target.getBoundingClientRect();if(!b.width||!b.height||a.right<=b.left||b.right<=a.left)continue;needed=Math.max(needed,extra+a.bottom+8-b.top)}}
 needed=Math.max(0,Math.ceil(needed));if(Math.abs(needed-extra)>1)wrap.style.setProperty('--board-extra',needed+'px');
}
if(typeof ResizeObserver==='function'){
 const tableObserver=new ResizeObserver(queueTableLayout);
 ['.board-wrap','.north','.west','.east','.center','.player-zone'].forEach(s=>{let el=$(s);if(el)tableObserver.observe(el)});
}
if(typeof window.addEventListener==='function')window.addEventListener('resize',queueTableLayout);

function render(){if(!state)return;$('.player-zone').classList.toggle('has-player-meld',state.melds[0].length>0);queueTableLayout();for(let p=1;p<4;p++)opponent(p);$('#wall').textContent=state.wall.length;$('#status').textContent=state.message;let h=$('#hand');h.innerHTML='';state.hands[0].forEach((t,i)=>h.append(tile(t,false,i)));let d=$('#discards'),oldTop=d.scrollTop,atBottom=d.scrollHeight-d.clientHeight-oldTop<5;d.innerHTML='';state.river.forEach(x=>{let el=tile(x.t,true);el.title=names[x.p]+'打出 '+tileName(x.t);d.append(el)});d.scrollTop=atBottom?d.scrollHeight:oldTop;$('#riverCount').textContent=state.river.length+' 張';d.setAttribute('aria-label','牌河，共 '+state.river.length+' 張，可上下捲動查看');$('#riverControls').hidden=d.scrollHeight<=d.clientHeight+1;let m=$('#melds');m.innerHTML='';state.melds[0].forEach(group=>{let box=document.createElement('div');box.className='meld';box.setAttribute('aria-label',meldLabel(group));group.forEach(t=>box.append(tile(t,true)));m.append(box)});let a=$('#actions');a.innerHTML='';if(state.over)return;if(state.phase==='turn'&&state.turn===0){if(canWin(state.hands[0],state.melds[0].length))addAction('自摸！',()=>end(0,'自摸'));kongOptions(0).forEach(o=>addAction((o.type==='concealed'?'暗槓 ':'加槓 ')+tileName(o.t),()=>ownKong(0,o)));if(selected>=0)addAction('打出 '+tileName(state.hands[0][selected]),()=>discard(0,selected),true)}if(state.phase==='claim'){let x=state.pending;if(x.win)addAction('胡牌！',()=>end(0,'胡牌'));if(x.kong)addAction('槓 '+tileName(x.t),()=>claim(0,[x.t,x.t,x.t,x.t],x.t));if(x.pong)addAction('碰',()=>claim(0,[x.t,x.t,x.t],x.t));x.chis.forEach(g=>addAction('吃 '+g.map(tileName).join('・'),()=>claim(0,g,x.t)));addAction('過',pass,true)}}
function addAction(label,fn,secondary=false){let b=document.createElement('button');b.className='action'+(secondary?' secondary':'');b.textContent=label;b.onclick=fn;$('#actions').append(b)}
function selectTile(i){if(!state||state.over||state.turn!==0||state.phase!=='turn')return;if(selected===i){discard(0,i);return}selected=i;fx('draw');render()}
function after(ms,fn){let e=epoch;function run(){if(e!==epoch||!state||state.over)return;if(gamePaused){setTimeout(run,200);return}fn()}setTimeout(run,ms)}
function discard(p,idx){if(state.over||state.phase!=='turn'||state.turn!==p)return;let t=state.hands[p].splice(idx,1)[0];if(p===0)state.lastDrawnIndex=-1;selected=-1;state.river.push({p,t});state.phase='resolve';state.message=names[p]+'打出 '+tileName(t);if(p!==0)reaction(p,'idle','discard',2600,{tile:t});fx('tile');render();after(400,()=>resolve(p,t))}
function resolve(p,t,skipHuman=false){if(p!==0&&!skipHuman){let h=state.hands[0],win=canWin([...h,t],state.melds[0].length),pong=h.filter(x=>x===t).length>=2,kong=h.filter(x=>x===t).length>=3&&state.wall.length>0,chis=p===3?chiOptions(h,t):[],otherWinner=-1;for(let k=1;k<4;k++){let q=(p+k)%4;if(q!==0&&canWin([...state.hands[q],t],state.melds[q].length)){otherWinner=q;break}}if(otherWinner>=0&&!win){end(otherWinner,'胡牌');return}if(otherWinner>=0&&win){pong=false;kong=false;chis=[]}if(win||pong||kong||chis.length){state.phase='claim';state.pending={p,t,win,pong,kong,chis};state.message=names[p]+'打出 '+tileName(t)+'，請選擇';render();return}}
for(let k=1;k<4;k++){let q=(p+k)%4;if(q!==0&&canWin([...state.hands[q],t],state.melds[q].length)){end(q,'胡牌');return}}
for(let k=1;k<4;k++){let q=(p+k)%4;if(q!==0&&state.hands[q].filter(x=>x===t).length>=2&&Math.random()<characterAt(q).pong){let count=state.hands[q].filter(x=>x===t).length;claim(q,count>=3&&state.wall.length?[t,t,t,t]:[t,t,t],t);return}}
next((p+1)%4)}
function pass(){let {p,t}=state.pending;state.phase='resolve';state.pending=null;resolve(p,t,true)}
function claim(p,group,t){
 let isKong=group.length===4,h=state.hands[p],remove=group.slice();
 if(isKong&&!state.wall.length)return;
 remove.splice(remove.indexOf(t),1);remove.forEach(x=>h.splice(h.indexOf(x),1));state.river.pop();
 if(isKong)group.kongType='exposed';if(p===0)state.lastDrawnIndex=-1;state.melds[p].push(group);state.turn=p;state.phase='turn';state.pending=null;selected=-1;
 if(isKong){if(p!==0)reaction(p,'happy','kong',2800);fx('claim');replacementDraw(p,'明槓');return}
 state.message=names[p]+(new Set(group).size===1?' 碰牌':' 吃牌')+'，請出牌';if(p!==0)reaction(p,'happy','claim',2800);fx('claim');render();if(p!==0)after(1400,()=>aiDiscard(p))
}
function ownKong(p,option){
 if(!state||state.over||state.phase!=='turn'||state.turn!==p||!state.wall.length)return;
 let valid=kongOptions(p).find(o=>o.type===option.type&&o.t===option.t&&o.index===option.index);if(!valid)return;
 let h=state.hands[p];if(option.type==='concealed'){for(let n=0;n<4;n++)h.splice(h.indexOf(option.t),1);let g=[option.t,option.t,option.t,option.t];g.kongType='concealed';state.melds[p].push(g)}
 else{h.splice(h.indexOf(option.t),1);let group=state.melds[p][option.index];group.push(option.t);group.kongType='added'}
 selected=-1;if(p!==0)reaction(p,'happy','kong',2800);fx('claim');replacementDraw(p,option.type==='concealed'?'暗槓':'加槓');
}
function replacementDraw(p,kind){
 let drawn=state.wall.shift();state.lastDraw={player:p,tile:drawn};state.hands[p].push(drawn);state.hands[p].sort((a,b)=>a-b);if(p===0)state.lastDrawnIndex=state.hands[p].lastIndexOf(drawn);state.message=names[p]+' '+kind+'，補了一張牌'+(p===0?(canWin(state.hands[p],state.melds[p].length)?'，可自摸或出牌':'，請出牌'):'');fx('draw');render();
 if(p!==0)after(1000,()=>aiTurn(p));
}
function aiTurn(p){
 if(!state||state.over||state.phase!=='turn'||state.turn!==p)return;
 if(canWin(state.hands[p],state.melds[p].length)){end(p,'自摸');return}
 let choices=kongOptions(p);if(choices.length&&Math.random()<characterAt(p).pong){ownKong(p,choices[0]);return}aiDiscard(p);
}
function next(p){if(!state.wall.length){end(-1,'流局');return}state.turn=p;state.phase='turn';let h=state.hands[p],drawn=state.wall.pop();state.lastDraw={player:p,tile:drawn};h.push(drawn);h.sort((a,b)=>a-b);if(p===0)state.lastDrawnIndex=h.lastIndexOf(drawn);state.message=p===0?'你的回合，請選牌打出':names[p]+'正在思考…';if(p!==0)reaction(p,'think','draw',2600,{tile:drawn});fx('draw');render();if(p!==0)after(900,()=>aiTurn(p))}
function aiDiscard(p){
 const h=state.hands[p],c=characterAt(p),visible=Array(34).fill(0),suits=[0,0,0];
 state.river.forEach(x=>visible[x.t]++);state.melds.forEach((groups,owner)=>groups.forEach(group=>{if(group.kongType!=='concealed'||owner===p)group.forEach(t=>visible[t]++)}));
 h.forEach(t=>{if(t<27)suits[Math.floor(t/9)]++});const dominant=suits.indexOf(Math.max(...suits));
 const dangerPhase=state.wall.length<24?1:.45;
 let scored=h.map((t,i)=>{let count=h.filter(x=>x===t).length,score=(count-1)*c.pair;
  if(t<27){for(let d of [-2,-1,1,2]){let n=t+d;if(n>=0&&n<27&&Math.floor(n/9)===Math.floor(t/9)&&h.includes(n))score+=Math.abs(d)===1?c.adj:c.gap}if(t%9===0||t%9===8)score+=c.edge;if(Math.floor(t/9)===dominant)score+=c.suit}
  else score+=c.honor;
  score-=visible[t]*c.safe*dangerPhase;return {i,score:score+Math.random()*(c.noise||.3)}
 });scored.sort((a,b)=>a.score-b.score);discard(p,scored[0].i)
}
// Return one valid decomposition; a hand can have more than one valid arrangement.
function winningPattern(hand,meldCount){
 if(hand.length!==17-3*meldCount)return null;
 const counts=Array(34).fill(0);hand.forEach(t=>counts[t]++);
 function findSets(){
  const t=counts.findIndex(n=>n>0);if(t<0)return [];
  if(counts[t]>=3){counts[t]-=3;const tail=findSets();counts[t]+=3;if(tail)return [{type:'triplet',tiles:[t,t,t]},...tail]}
  if(t<27&&t%9<=6&&counts[t+1]&&counts[t+2]){counts[t]--;counts[t+1]--;counts[t+2]--;const tail=findSets();counts[t]++;counts[t+1]++;counts[t+2]++;if(tail)return [{type:'sequence',tiles:[t,t+1,t+2]},...tail]}
  return null;
 }
 for(let t=0;t<34;t++)if(counts[t]>=2){counts[t]-=2;const groups=findSets();counts[t]+=2;if(groups)return {pair:t,groups}}
 return null;
}
function resultMeldType(group){return group.length===4?(group.kongType==='concealed'?'暗槓':group.kongType==='added'?'加槓':'明槓'):new Set(group).size===1?'碰牌':'吃牌'}
function resultContext(winner,type){
 const lastDiscard=type==='胡牌'&&state.river.length?state.river[state.river.length-1]:null;
 const source=lastDiscard&&lastDiscard.p!==winner?lastDiscard:null;
 const drawn=type==='自摸'&&state.lastDraw?.player===winner?state.lastDraw.tile:null;
 return {winner,type,source,winningTile:source?source.t:drawn};
}
function resultName(player){return player===0?'你':names[player]}
function resultSeat(player,ctx){
 const isWinner=ctx.winner===player,isSource=ctx.source?.p===player;
 const card=document.createElement('section');card.className='result-seat'+(isWinner?' is-winner':'')+(isSource?' is-source':'');
 card.setAttribute('aria-label',winds[player]+'位 '+resultName(player)+(isWinner?'，贏家':isSource?'，出牌者':''));
 const head=document.createElement('div');head.className='result-seat-head';
 const portrait=player===0?'<span class="result-you-avatar">你</span>':avatarMarkup(characterAt(player),isWinner?'happy':'idle','result-avatar');
 head.innerHTML=`${portrait}<div class="result-person"><strong>${resultName(player)}</strong><span>${winds[player]}位</span></div>${isWinner?'<span class="result-badge winner">贏家</span>':isSource?'<span class="result-badge source">出牌者</span>':''}`;
 card.append(head);
 const handLabel=document.createElement('div');handLabel.className='result-line-label';handLabel.textContent='手牌';card.append(handLabel);
 const hand=document.createElement('div');hand.className='result-tiles';hand.setAttribute('role','group');hand.setAttribute('aria-label',resultName(player)+'的手牌');
 const tiles=state.hands[player].slice();const drawnIndex=isWinner&&ctx.type==='自摸'&&ctx.winningTile!=null?tiles.lastIndexOf(ctx.winningTile):-1;
 tiles.forEach((t,i)=>{const el=tile(t,true);el.setAttribute('role','img');el.setAttribute('aria-label',tileName(t)+(i===drawnIndex?'，自摸胡牌':''));if(i===drawnIndex){el.classList.add('result-winning-tile');el.title='自摸：'+tileName(t)}hand.append(el)});
 if(isWinner&&ctx.source){const el=tile(ctx.source.t,true);el.setAttribute('role','img');el.classList.add('result-winning-tile');el.setAttribute('aria-label','胡牌：'+tileName(ctx.source.t));el.title='胡牌：'+tileName(ctx.source.t);hand.append(el)}
 if(!tiles.length&&!isWinner){const empty=document.createElement('span');empty.className='result-empty';empty.textContent='無手牌';hand.append(empty)}card.append(hand);
 if(state.melds[player].length){
  const label=document.createElement('div');label.className='result-line-label';label.textContent='明牌與槓牌';card.append(label);
  const groups=document.createElement('div');groups.className='result-melds';
  state.melds[player].forEach(group=>{const box=document.createElement('div');box.className='result-meld';const tag=document.createElement('span');tag.className='result-meld-type';tag.textContent=resultMeldType(group);box.append(tag);const row=document.createElement('span');row.className='result-meld-tiles';row.setAttribute('role','group');row.setAttribute('aria-label',resultMeldType(group)+'：'+group.map(tileName).join('、'));group.forEach(t=>row.append(tile(t,true)));box.append(row);groups.append(box)});card.append(groups);
 }
 return card;
}
function resultAnalysis(ctx){
 const fragments=[];
 if(ctx.winner<0){fragments.push('牌牆已摸完，本局流局，沒有玩家胡牌。')}
 else{
  const hand=state.hands[ctx.winner].slice();if(ctx.source)hand.push(ctx.source.t);
  const pattern=winningPattern(hand,state.melds[ctx.winner].length);
  if(pattern){let sequences=pattern.groups.filter(g=>g.type==='sequence').length,triplets=pattern.groups.filter(g=>g.type==='triplet').length,kongs=0;
   state.melds[ctx.winner].forEach(g=>{if(g.length===4)kongs++;else if(new Set(g).size===1)triplets++;else sequences++});
   const parts=[];if(sequences)parts.push(sequences+' 組順子');if(triplets)parts.push(triplets+' 組刻子');if(kongs)parts.push(kongs+' 組槓牌');
   fragments.push('牌型拆解（其中一種）：'+parts.join('、')+'，搭配一對'+tileName(pattern.pair)+'作將。');
  }else fragments.push('本局已結束，請參考下方牌面。');
  const melds=state.melds[ctx.winner];fragments.push(melds.length?`${resultName(ctx.winner)}本局亮出 ${melds.length} 組吃、碰或槓牌（含暗槓）。`:`${resultName(ctx.winner)}本局沒有吃、碰或槓牌。`);
 }
 fragments.push('牌河現存 '+state.river.length+' 張，牌牆剩餘 '+state.wall.length+' 張。');return fragments;
}
function end(p,type){
 const ctx=resultContext(p,type);state.over=true;state.phase='over';state.message=type;
 if(p>0)reaction(p,'happy','win',0);else if(p===0)for(let i=1;i<=3;i++)reaction(i,'think','lose',0);fx('win');render();
 const title=p<0?'這一局，平手收場':p===0?'好牌！你贏了！':names[p]+' 胡牌了';
 let outcome=ctx.source?`${resultName(p)}胡了${resultName(ctx.source.p)}打出的 ${tileName(ctx.source.t)}`:p<0?'牌牆已摸完，本局流局':type==='自摸'?`${resultName(p)}自摸${ctx.winningTile==null?'':' '+tileName(ctx.winningTile)}，無人出牌`:`${resultName(p)}胡牌`;
 $('#overlay').innerHTML=`<div class="modal result-modal" role="dialog" aria-modal="true" aria-labelledby="resultTitle" tabindex="-1"><div class="result-header"><span class="eyebrow">ROUND SUMMARY</span><h2 id="resultTitle">${title}</h2><p class="result-outcome">${outcome}</p></div><div class="result-content"><section class="result-analysis"><h3>這局怎麼打？</h3><div id="resultAnalysis"></div></section><div class="result-section-title"><h3>四家牌面</h3><span>包含暗槓，胡牌以金框標示</span></div><div class="result-grid" id="resultGrid"></div></div><div class="result-footer"><button class="primary" id="again">和原班牌友再玩一局 ✦</button><button class="text-btn" id="againChoose">更換牌友</button></div></div>`;
 const analysis=$('#resultAnalysis');resultAnalysis(ctx).forEach(text=>{const p=document.createElement('p');p.textContent=text;analysis.append(p)});
 const grid=$('#resultGrid');for(let seat=0;seat<4;seat++)grid.append(resultSeat(seat,ctx));
 $('#overlay').classList.remove('hidden');$('#again').onclick=start;$('#againChoose').onclick=()=>showRoster();$('.result-modal').focus();
}
function help(){let wasHidden=$('#overlay').classList.contains('hidden');$('#overlay').innerHTML=`<div class="modal"><div class="modal-ornament">✦</div><span class="eyebrow">HOW TO PLAY</span><h2>入座前的小提醒</h2><ul class="rule-list"><li>採台式 16 張手牌，每次摸牌後打出一張。</li><li>完成 5 組順子或刻子，加上一對將牌即可胡牌；可自摸或胡別人打出的牌。</li><li>上家打出的牌可吃；其他玩家打出的牌，可在符合條件時碰、槓或胡。</li><li>手中有三張相同牌，別人打出第四張時可明槓；摸到四張相同牌可暗槓；碰過後摸到第四張可加槓。槓後從牌牆另一端補一張牌，再決定是否出牌或自摸。</li><li>點選手牌後再點一次，或點「打出」按鈕；電腦版可按 Enter 出牌。</li><li>休閒簡化版：不含花牌、搶槓胡、台數與金錢計分；電腦不會吃牌。牌牆無牌可補時不可槓。</li><li>手機直式手牌會自動分列顯示。音樂與音效可於上方分別開關。</li></ul><button class="primary" id="closeHelp">${wasHidden?'回到牌桌':'開始遊戲'}</button></div>`;$('#overlay').classList.remove('hidden');$('#closeHelp').onclick=()=>{if(wasHidden)$('#overlay').classList.add('hidden');else{initAudio();showRoster()}}}
function showRoster(){
 let draft=chosenCharacters.slice(),hadActive=!!state&&!state.over;if(hadActive)gamePaused=true;
 function draw(){let prior=$('#rosterGrid')?.scrollTop||0;$('#overlay').innerHTML=`<div class="modal roster-modal"><div class="roster-header"><span class="eyebrow">MEET YOUR OPPONENTS</span><h2>挑選你的牌友</h2><p>選擇 3 位牌友依序入座；額滿時點新角色可替換北位。</p><div class="roster-summary"><span>已選 <b>${draft.length}</b> / 3 位</span><button class="roster-random" id="randomRoster">✦ 隨機挑選</button></div></div><div class="roster-grid" id="rosterGrid">${CHARACTERS.map((c,i)=>{let seat=draft.indexOf(i);return `<button class="roster-card ${seat>=0?'is-selected':''}" data-roster="${i}" aria-pressed="${seat>=0}">${avatarMarkup(c,'idle','roster-avatar')}<span class="roster-card-copy"><strong>${c.name}</strong><span class="roster-tag">${c.tag}</span><small>${c.desc}</small></span>${seat>=0?`<span class="roster-seat">${['南','西','北'][seat]}</span>`:''}</button>`}).join('')}</div><div class="roster-footer"><div class="seats-display">${draft.length?draft.map((id,i)=>`${['南','西','北'][i]}：${CHARACTERS[id].name}`).join('　'):'請選擇三位牌友'}</div><button id="confirmRoster" class="primary" ${draft.length!==3?'disabled':''}>開始對局 ✦</button>${hadActive?'<button id="cancelRoster" class="text-btn">返回目前牌局</button>':''}</div></div>`;$('#overlay').classList.remove('hidden');$('#rosterGrid').scrollTop=prior;document.querySelectorAll('[data-roster]').forEach(button=>button.onclick=()=>{let id=Number(button.dataset.roster),i=draft.indexOf(id);if(i>=0)draft.splice(i,1);else if(draft.length<3)draft.push(id);else draft.splice(2,1,id);draw()});$('#randomRoster').onclick=()=>{draft=shuffle(CHARACTERS.map((_,i)=>i)).slice(0,3);draw()};$('#confirmRoster').onclick=()=>{if(draft.length!==3)return;chosenCharacters=draft.slice();initAudio();start()};if(hadActive)$('#cancelRoster').onclick=()=>{gamePaused=false;$('#overlay').classList.add('hidden')}}
 draw();
}
$('#riverUp').onclick=()=>$('#discards').scrollBy({top:-Math.max(45,$('#discards').clientHeight-20),behavior:'smooth'});$('#riverDown').onclick=()=>$('#discards').scrollBy({top:Math.max(45,$('#discards').clientHeight-20),behavior:'smooth'});
$('#start').onclick=()=>{initAudio();showRoster()};$('#chooseOpponents').onclick=()=>showRoster();$('#introHelp').onclick=help;$('#help').onclick=help;$('#restart').onclick=()=>{initAudio();start()};$('#music').onclick=()=>{musicOn=!musicOn;$('#music').classList.toggle('off',!musicOn);if(musicOn)initAudio();else clearInterval(musicTimer)};$('#sound').onclick=()=>{soundOn=!soundOn;$('#sound').classList.toggle('off',!soundOn);if(soundOn){initAudio();fx('tile')}};document.addEventListener('keydown',e=>{if(e.key==='Enter'&&state&&state.phase==='turn'&&state.turn===0&&selected>=0&&$('#overlay').classList.contains('hidden'))discard(0,selected)});
