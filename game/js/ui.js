// UI rendering + juice: SVG monsters, floating numbers, particles, shake.
"use strict";
const $=id=>document.getElementById(id);
let lang="en";
const T={
 en:{title:"Last Train Broadcast",start:"▶ Board the Last Train",howBtn:"How to play",close:"Got it",
  endTurn:"End Turn ⏭",undo:"↩ Undo",restart:"↻ Restart",deck:"Your Deck",conductor:"You · Announcer",
  energy:"ENERGY",calm:"Calm",block:"Block",power:"Power",weak:"Weak",static:"Static",
  echo:"Echo",vuln:"Vulnerable",str:"Strength",soothe:"♥ Soothe",cast:"📻 Cast",
  resonance:"Resonance",resHint:"Alternate faces ×3 = burst 8. Same face ×3 feeds Static (+1 enemy Strength).",
  piles:(d,x,e)=>`Draw ${d} · Discard ${x} · Exhaust ${e}`,
  keys:"Keys: 1–9 Soothe · Shift+1–9 Cast · Space End Turn · U Undo · M Mute",
  titleDesc:"Every monster on this train is just someone who missed their stop. You are the announcer on the last metro train: six stops, six emotion monsters, one deck of dual-faced cards. Soothe each monster and its human self rides with you — draft cards, clear quests, brave the elite, and bring everyone home.",
  features:["🃏 32 dual-faced cards","🧑‍🤝‍🧑 Passengers ride with you","🎯 A quest every stop","☂️ Story events","🏺 10 relics","👑 3-phase Boss"],
  how:["Every card has two faces: ♥ Soothe spends Energy to damage and status the monster; 📻 Cast is (usually) free — Energy, Block, Draw.",
   "Alternate faces to build Resonance: every 3rd link bursts for 8. Play the same face three times in a row and Static feeds the monster +1 Strength.",
   "Read the Intent bubble: the monster adapts — it pierces big Block, cleanses heavy Echo, interrupts your Resonance, and finishes low Calm.",
   "Echo ticks after the enemy acts and ignores its Block. Vulnerable = +50% Soothe. Weak = enemy hits softer.",
   "After each stop: draft 1 of 3 cards (or upgrade / heal), collect relics, and choose the safe route or the Elite for better loot.",
   "Soothe a monster and its human self boards as a Passenger: their suit cards hit harder and build Bond — fill it and the carriage cheers. Every stop also has a Quest, and between stops, small story events offer real trade-offs.",
   "Survive all 6 stops. Loneliness kills the lights at half HP — and below a quarter, it makes its final stand."],
  rewardCard:"🎁 Choose a card",rewardCardDesc:"Add it to your deck for the rest of the run.",
  rewardRelic:"🏺 Choose a relic",rewardRelicDesc:"Relics last the whole run.",
  branch:"🗺️ The line forks",branchDesc:"Safe route, or the Elite for a guaranteed relic?",
  safe:"🌙 Safe: Insomnia",safeDesc:"A gentler fight. Keep your Calm for the tunnel ahead.",
  elite:"🔥 ELITE: Rush-Hour Wrath",eliteDesc:"Much tougher — but drops a relic.",
  skipHeal:"Skip · Heal 5",upgrade:"⬆ Upgrade a card instead",back:"↩ Back",
  headline:"♥ SOOTHE IT — OR 📻 CAST IT. ALTERNATE ×3 = RESONANCE BURST!",
  coach:"👉 Alternate ♥ Soothe and 📻 Cast — the glowing face builds Resonance. End Turn when out of Energy.",
  win:"🌅 Everyone's Home",lose:"🌑 The Train Goes Dark",
  winDesc:"The last monster steps off smiling. The carriage is quiet, and so are you.",
  loseDesc:"Your voice fades into static. The train rolls on without you… this time.",
  again:"▶ Ride Again",best:s=>s?`Best score: ${s}`:"",
  intent:{attack:(x)=>[`⚔️ Attack ${x}`,"It will hit you for this much."],
   heavy:x=>[`💥 Heavy ${x}`,"It smells weakness. Block up!"],
   pierce:x=>[`🗡️ Pierce ${x}`,"Ignores your Block — it read your defence."],
   multi:(x,h)=>[`⚔️⚔️ ${x} × ${h}`,"Two quick hits."],
   buff:()=>[`📈 Gathering itself`,"+Strength and Block. Burst it down."],
   cleanse:x=>[`🧹 Shake off · ${x}`,"Halves its Echo, then hits."],
   interrupt:x=>[`🔇 Interrupt · ${x}`,"Hits, discards a card, breaks Resonance."],
   static:x=>[`📡 Static ${x}`,"Hits; your Casts give no Energy for 2 turns."],
   debuff:x=>[`🌧️ Gloom ${x}`,"Hits; your Soothes weaken for 2 turns."],
   lightsout:()=>[`🌑 LIGHTS OUT`,"Static 2 turns, +2 Strength, +12 Block."],
   finale:x=>[`🌌 FINAL STAND ${x}`,"Static, +3 Strength, +16 Block — and it hits."]},
  log:{resonance:"✨ Resonance burst!",staticBuild:"📡 Static! The monster grows stronger…",
   phase:"🌑 Loneliness kills the lights!",station:"🚉 Stop cleared!",echoTick:v=>`🔊 Echo rings for ${v}!`,
   hurt:v=>`💢 You take ${v}.`,blocked:"🛡️ Fully blocked!",castBlocked:"📡 Static ate your Energy!",
   quest:"🎯 Quest complete!",adapt:"👁️ It adapts to your board!",cheer:"🧑‍🤝‍🧑 The carriage cheers for you!",passenger:"🚪 A passenger boards!",phase3:"🌌 Loneliness makes its final stand!"}},
 zh:{title:"末班车广播",start:"▶ 登上末班车",howBtn:"玩法说明",close:"知道了",
  endTurn:"结束回合 ⏭",undo:"↩ 撤销",restart:"↻ 重开",deck:"你的牌组",conductor:"你 · 广播员",
  energy:"能量",calm:"镇定",block:"格挡",power:"柔音",weak:"虚弱",static:"杂音",
  echo:"回声",vuln:"脆弱",str:"力量",soothe:"♥ 安抚",cast:"📻 广播",
  resonance:"共鸣",resHint:"交替出面×3=爆发8。连出同面三次喂杂音(敌人力量+1)。",
  piles:(d,x,e)=>`抽牌堆 ${d} · 弃牌 ${x} · 消耗 ${e}`,
  keys:"按键:1–9安抚 · Shift+1–9广播 · 空格结束回合 · U撤销 · M静音",
  titleDesc:"这趟车上的每只怪,都只是错过站的人。你是末班地铁的广播员:6站、6只情绪怪、一副双面牌。安抚一只怪,它的人类模样就上车陪你——选牌构筑、完成每站任务、挑战精英,把所有人送回家。",
  features:["🃏 32张双面牌","🧑‍🤝‍🧑 乘客陪你坐完全程","🎯 每站一个小任务","☂️ 站间故事事件","🏺 10件遗物","👑 首领三阶段"],
  how:["每张牌两面:♥安抚花能量打怪上状态;📻广播通常免费,得能量/格挡/抽牌。",
   "交替出面攒共鸣:第3连爆发8。连出同面三次,杂音让怪力量+1。",
   "看意图气泡:怪会适应——你格挡高它穿透,回声高它清除,共鸣将满它打断,你残血它重击。",
   "回声在怪行动后结算且无视其格挡。脆弱=安抚+50%。虚弱=怪打人更轻。",
   "每站后:三选一拿牌(或升级/回血)、拿遗物,选安全路线或精英拿更好奖励。",
   "安抚一只怪,它的人类模样就会上车成为乘客:同花色牌更强并攒羁绊,满了全车应援。每站还有小任务,站间有故事事件二选一。",
   "活过6站。孤独怪半血关灯,四分之一血时做最后抵抗。"],
  rewardCard:"🎁 选一张牌",rewardCardDesc:"加入牌组,陪你跑完全程。",
  rewardRelic:"🏺 选一件遗物",rewardRelicDesc:"遗物全程生效。",
  branch:"🗺️ 线路分叉",branchDesc:"走安全路线,还是打精英拿遗物?",
  safe:"🌙 安全:失眠怪",safeDesc:"更温和的一战,留镇定给后面的隧道。",
  elite:"🔥 精英:早高峰之怒",eliteDesc:"难得多——但必掉遗物。",
  skipHeal:"跳过 · 镇定+5",upgrade:"⬆ 改为升级一张牌",back:"↩ 返回",
  headline:"♥ 安抚它——还是 📻 广播它?交替×3 = 共鸣爆发!",
  coach:"👉 交替点 ♥安抚 和 📻广播——发光的那个面攒共鸣。能量用完就结束回合。",
  win:"🌅 大家都到家了",lose:"🌑 车厢暗了下来",
  winDesc:"最后一只怪笑着下车。车厢安静下来,你也是。",
  loseDesc:"你的声音消散在杂音里。列车继续向前……这一次没有你。",
  again:"▶ 再坐一次",best:s=>s?`最高分:${s}`:"",
  intent:{attack:x=>[`⚔️ 攻击 ${x}`,"回合结束打你这么多。"],
   heavy:x=>[`💥 重击 ${x}`,"它闻到了虚弱。快格挡!"],
   pierce:x=>[`🗡️ 穿透 ${x}`,"无视格挡——它看穿了你的防御。"],
   multi:(x,h)=>[`⚔️⚔️ ${x} × ${h}`,"快速两连击。"],
   buff:()=>[`📈 蓄势`,"力量+、格挡+。爆发打它。"],
   cleanse:x=>[`🧹 抖落 · ${x}`,"回声减半,然后攻击。"],
   interrupt:x=>[`🔇 打断 · ${x}`,"攻击、弃你一张牌、断共鸣。"],
   static:x=>[`📡 杂音 ${x}`,"攻击;2回合内广播不得能量。"],
   debuff:x=>[`🌧️ 阴云 ${x}`,"攻击;2回合内安抚变弱。"],
   lightsout:()=>[`🌑 关灯`,"杂音2回合,力量+2,格挡+12。"],
   finale:x=>[`🌌 最后抵抗 ${x}`,"杂音、力量+3、格挡+16,还会攻击。"]},
  log:{resonance:"✨ 共鸣爆发!",staticBuild:"📡 杂音!怪变强了……",
   phase:"🌑 孤独怪关掉了所有灯!",station:"🚉 到站!",echoTick:v=>`🔊 回声响了 ${v} 点!`,
   hurt:v=>`💢 你受到 ${v} 点。`,blocked:"🛡️ 完全挡下!",castBlocked:"📡 杂音吃掉了能量!",
   quest:"🎯 任务完成!",adapt:"👁️ 它看穿了你的打法!",cheer:"🧑‍🤝‍🧑 全车为你应援!",passenger:"🚪 新乘客上车!",phase3:"🌌 孤独怪做最后抵抗!"}},
};
function monsterSVG(stop,mood){ // mood 0 angry .. 2 calm; shape varies per stop
 const c=stop.color,sh=stop.shape;
 const mouth=mood===2?"M70 118 Q100 140 130 118":mood===1?"M78 126 Q100 132 122 126":"M74 132 Q100 112 126 132";
 const brow=mood===0?`<path d="M52 66 L84 78 M148 66 L116 78" stroke="#1a1033" stroke-width="7" stroke-linecap="round"/>`:"";
 const extras=[
  `<circle cx="100" cy="26" r="14" fill="#fff" stroke="#1a1033" stroke-width="4"/><path d="M100 26 L100 16 M100 26 L108 30" stroke="#1a1033" stroke-width="4" stroke-linecap="round"/>`,
  `<path d="M138 30 q14-16 26-4 q-14 4-12 16 q-10-2-14-12" fill="#ffe9a8"/>`,
  `<path d="M40 44 l10 10 M60 30 l8 12 M150 36 l-9 11" stroke="#ddd6fe" stroke-width="5" stroke-linecap="round"/>`,
  `<path d="M58 34 L74 8 L92 32 L108 6 L124 32 L142 10 L146 40" fill="#f43f5e" stroke="#881337" stroke-width="3"/>`,
  `<path d="M100 6 L84 40 L104 40 L88 72" fill="none" stroke="#fef08a" stroke-width="7" stroke-linejoin="round"/>`,
  `<rect x="56" y="18" width="88" height="26" rx="6" fill="#e2e8f0" stroke="#475569" stroke-width="3"/><path d="M66 31 h68" stroke="#94a3b8" stroke-width="4"/>`,
  `<path d="M52 40 Q100 2 148 40 L138 22 Q100 0 62 22 Z" fill="#312e81"/><circle cx="100" cy="14" r="7" fill="#c7d2fe"/>`,
 ][sh]||"";
 return `<svg viewBox="0 0 200 200">
  <defs><radialGradient id="mg" cx="42%" cy="32%"><stop offset="0%" stop-color="#ffffff" stop-opacity=".55"/>
  <stop offset="45%" stop-color="${c}"/><stop offset="100%" stop-color="${c}" stop-opacity=".72"/></radialGradient></defs>
  <ellipse cx="100" cy="182" rx="58" ry="10" fill="#000" opacity=".35"/>
  <path d="M100 34 C146 34 168 72 166 112 C164 152 138 178 100 178 C62 178 36 152 34 112 C32 72 54 34 100 34Z" fill="url(#mg)"/>
  <circle cx="58" cy="118" r="13" fill="#ffffff" opacity=".28"/><circle cx="142" cy="118" r="13" fill="#ffffff" opacity=".28"/>
  ${extras}${brow}
  <circle cx="72" cy="94" r="11" fill="#fff"/><circle cx="128" cy="94" r="11" fill="#fff"/>
  <circle cx="72" cy="96" r="5.5" fill="#1a1033"/><circle cx="128" cy="96" r="5.5" fill="#1a1033"/>
  <path d="${mouth}" fill="none" stroke="#1a1033" stroke-width="6" stroke-linecap="round"/>
 </svg>`;
}
function cardHTML(inst,opts){
 opts=opts||{};const c=CARD_BY_ID[inst.id],suit=SUITS[c.suit];
 const name=lang==="zh"?c.n:c.en,txt=lang==="zh"?c.txt:c.txtEn;
 const rar=["","◆ ","★ "][c.rar];
 const upLine=inst.up?`<br><b class="up-line">⬆ ${[c.dmg?"♥+4":"",c.block||c.bBlock?"🛡️+4":"",c.echo||c.bEcho?"🔊+3":"",c.heal||c.bHeal?"💚+3":""].filter(Boolean).join(" ")}</b>`:"";
 return `<div class="card rar${c.rar}" style="--suit:${suit.color};--tilt:${opts.tilt||0}deg;--lift:${opts.lift||0}px" ${opts.attrs||""}>
  <div class="cost">${c.cost}</div>${inst.up?'<div class="up-badge">⬆+</div>':""}
  <div class="art">${c.icon}</div><h3>${name}</h3>
  <div class="suitline">${rar}${suit.icon} ${lang==="zh"?suit.zh:suit.en}</div>
  <p>${txt}${upLine}</p>${opts.buttons||""}</div>`;
}
let logLines=[];
const _sig={};
function setHTML(id,html){if(_sig[id]===html)return;_sig[id]=html;$(id).innerHTML=html;}
function setLog(s){logLines=[s];$("log").textContent=s;}
function floater(text,cls,x,y){
 const f=document.createElement("div");f.className="floater "+(cls||"");f.textContent=text;
 f.style.left=x+"%";f.style.top=y+"%";$("fx").appendChild(f);
 setTimeout(()=>f.remove(),1100);
}
function sparks(x,y,n){
 for(let i=0;i<(n||12);i++){const s=document.createElement("div");s.className="spark";
  s.style.left=x+"%";s.style.top=y+"%";
  s.style.setProperty("--dx",((Math.random()-0.5)*220)+"px");
  s.style.setProperty("--dy",((Math.random()-0.7)*200)+"px");
  $("fx").appendChild(s);setTimeout(()=>s.remove(),850);}
}
function playEvents(g){
 const t=T[lang];let delay=0;
 for(const ev of g.events){
  // Multi-hit: stagger floaters/animation/sound 90ms apart instead of stacking.
  if((ev.type==="hit"||ev.type==="hurt")&&delay>0){
   const copy=ev,d=delay;delay+=90;
   setTimeout(()=>playEvents({events:[copy]}),d);continue;}
  if(ev.type==="hit"||ev.type==="hurt")delay+=90;
  if(ev.type==="hit"&&ev.value>0){floater("-"+ev.value,"",16+Math.random()*10,26+Math.random()*14);
   sparks(22,38,10);const m=$("monster");m.classList.remove("hit");void m.offsetWidth;m.classList.add("hit");
   Sound.hit(ev.value);}
  else if(ev.type==="echoTick"){floater("🔊 -"+ev.value,"echo",20,18);setLog(t.log.echoTick(ev.value));Sound.echo();}
  else if(ev.type==="hurt"){if(ev.value>0){floater("-"+ev.value,"hurt",30,68);
    const sc=$("scene");sc.classList.remove("shake","hurt-flash");void sc.offsetWidth;
    sc.classList.add("shake","hurt-flash");setTimeout(()=>sc.classList.remove("hurt-flash"),450);
    setLog(t.log.hurt(ev.value));Sound.hurt();}
   else setLog(t.log.blocked);}
  else if(ev.type==="intentExec"){const m=$("monster");m.classList.remove("lunge");void m.offsetWidth;m.classList.add("lunge");}
  else if(ev.type==="resonance"){floater("✨ RESONANCE","good",34,30);sparks(30,40,22);
   setLog(t.log.resonance);Sound.resonance();}
  else if(ev.type==="staticBuild"){floater("📡 STATIC","hurt",24,20);setLog(t.log.staticBuild);Sound.staticNoise();}
  else if(ev.type==="cast"){Sound.cast();if(ev.blockedByStatic)setLog(t.log.castBlocked);}
  else if(ev.type==="soothe")Sound.soothe();
  else if(ev.type==="phase"){setLog(t.log.phase);Sound.phase();}
  else if(ev.type==="phase3"){setLog(t.log.phase3);Sound.phase();sparks(24,30,26);}
  else if(ev.type==="adapt"){floater("👁️ ADAPT","hurt",30,14);setLog(t.log.adapt);Sound.staticNoise();}
  else if(ev.type==="quest"){floater("🎯 QUEST!","good",36,16);setLog(t.log.quest);Sound.resonance();}
  else if(ev.type==="cheer"){floater("🧑‍🤝‍🧑 CHEER!","good",40,58);setLog(t.log.cheer);Sound.bell();}
  else if(ev.type==="passenger"){const ps=PASSENGERS[ev.idx];
   floater(ps.icon+" "+(lang==="zh"?ps.zh:ps.en),"good",30,44);setLog(t.log.passenger);Sound.bell();}
  else if(ev.type==="station"){setLog(t.log.station);sparks(50,30,30);Sound.bell();}
  else if(ev.type==="win")Sound.win();
  else if(ev.type==="lose")Sound.lose();
 }
}
function render(g){
 const t=T[lang],s=g.stop(),e=g.enemy;
 $("t-title").textContent=t.title;$("headline").textContent=t.headline;$("score").textContent=g.score;
 $("deckCount").textContent=g.masterDeck.length;
 $("langBtn").textContent=lang==="en"?"中文":"EN";
 // route
 const routeNames=ROUTE.map((r,i)=>{
  if(r==="branch")return g.branch==="elite"?STOPS[3]:(g.branch==="safe"?STOPS[2]:null);
  return STOPS[r];});
 setHTML("route",routeNames.map((st,i)=>{
  const cls=i<g.routeIdx?"done":i===g.routeIdx?"on":"";
  const label=st?(lang==="zh"?st.st:st.stEn):(lang==="zh"?"分叉?":"Fork?");
  const sub=st?(lang==="zh"?st.name:st.nameEn):(lang==="zh"?"精英/安全":"Elite / Safe");
  const kind=st&&st.elite?"elite":st&&st.boss?"boss":"";
  return `<div class="st ${cls} ${kind}">${i<g.routeIdx?"✓ ":""}${label}<small>${sub}</small></div>`;
 }).join(""));
 // enemy
 const frac=Math.max(0,e.hp/e.maxHp);
 const mood=frac>0.55?0:frac>0.25?1:2;
 setHTML("monster",monsterSVG(s,mood));
 $("mname").textContent=(lang==="zh"?s.name:s.nameEn)+(e.phase===2?" 🌑":"");
 const lines=lang==="zh"?s.lines:s.linesEn;
 $("speech").textContent=lines[mood];
 $("mdesc").textContent=lang==="zh"?s.desc:s.descEn;
 $("mbar").style.width=(frac*100)+"%";
 $("mprog").textContent=`❤️ ${Math.max(0,e.hp)} / ${e.maxHp}`+(e.block?` · 🛡️ ${e.block}`:"");
 const chips=[];
 if(e.echo)chips.push(`<span class="chip echo">🔊 ${t.echo} ${e.echo}</span>`);
 if(e.vuln)chips.push(`<span class="chip bad">💔 ${t.vuln} ${e.vuln}</span>`);
 if(e.weak)chips.push(`<span class="chip good">🌧️ ${t.weak} ${e.weak}</span>`);
 if(e.str)chips.push(`<span class="chip bad">💪 ${t.str} +${e.str}</span>`);
 setHTML("enemyStatus",chips.join(""));
 const it=g.intent,effX=e.weak>0&&it.x?Math.round(it.x*0.75):it.x,[itTitle,itDesc]=t.intent[it.kind](effX,it.hits);
 $("intent").className="intent"+(it.kind==="buff"||it.kind==="lightsout"?" buff":"");
 $("intent").innerHTML=`${itTitle}<small>${itDesc}</small>`;
 // player
 $("conductorLabel").textContent=t.conductor;
 $("calmBar").style.width=Math.max(0,g.calm/g.maxCalm*100)+"%";
 $("calmTxt").textContent=`💚 ${t.calm} ${Math.max(0,g.calm)} / ${g.maxCalm}`;
 const pchips=[];
 if(g.block)pchips.push(`<span class="chip good">🛡️ ${t.block} ${g.block}</span>`);
 if(g.power)pchips.push(`<span class="chip good">🎙️ ${t.power} +${g.power}</span>`);
 if(g.playerWeak)pchips.push(`<span class="chip bad">🌧️ ${t.weak} ${g.playerWeak}</span>`);
 if(g.static)pchips.push(`<span class="chip bad">📡 ${t.static} ${g.static}</span>`);
 setHTML("playerStatus",pchips.join(""));
 setHTML("relics",g.relics.map(id=>{const r=RELIC_BY_ID[id];
  return `<div class="relic" title="${lang==="zh"?r.zh+" — "+r.desc:r.en+" — "+r.descEn}">${r.icon}</div>`;}).join(""));
 $("energyOrb").innerHTML=`<div>⚡${g.energy}<br><small>${t.energy}</small></div>`;
 $("resonance").innerHTML=`${t.resonance} ${"●".repeat(g.chain)}${"○".repeat(Math.max(0,3-g.chain))}
  <div class="chain">${[0,1,2].map(i=>`<i class="${i<g.chain?"on":""}"></i>`).join("")}</div>
  <small>${t.resHint}</small>`;
 // quest + passengers
 const q=g.quest;
 setHTML("questBar",q?`<span class="quest ${q.done?"done":""}">${q.icon} ${lang==="zh"?"本站任务":"Quest"}: ${lang==="zh"?q.zh:q.en} <b>${q.id==="swift"?(lang==="zh"?"第"+g.turn+"回合":"turn "+g.turn):Math.min(q.prog,q.goal)+"/"+q.goal}</b>${q.done?" ✓":""}</span>`:"");
 setHTML("passengers",g.passengers.length?
  `<span class="pax-label">${lang==="zh"?"车厢乘客":"Passengers"}</span>`+
  g.passengers.map(i=>{const ps=PASSENGERS[i],su=SUITS[ps.suit];
   return `<span class="pax-chip" style="--suit:${su.color}" title="${lang==="zh"?ps.line:ps.lineEn}"><span class="pax">${ps.icon}<small>${su.icon}</small></span><b>${(lang==="zh"?ps.zh:ps.en).split(" · ")[0]}</b></span>`;}).join("")+
  `<span class="bond">${lang==="zh"?"羁绊":"Bond"} ${"♥".repeat(g.bond)}${"♡".repeat(Math.max(0,(g.has("thermos")?8:10)-g.bond))} ${g.bond}/${g.has("thermos")?8:10}</span>`
  :`<span class="pax-label dim">${lang==="zh"?"车厢还空着——安抚第一只怪,就会有人上车":"The carriage is empty — soothe a monster and someone boards"}</span>`);
 // hand
 const n=g.hand.length;
 setHTML("hand",g.hand.map((inst,i)=>{
  const tilt=n>1?(i-(n-1)/2)*2.4:0,lift=n>1?Math.abs(i-(n-1)/2)*5:0;
  const sug=side=>g.chain>=1&&g.lastFace&&g.lastFace!==side?' class="suggest"':"";
  const buttons=`<div class="face-btns">
   <button class="btn-soothe${sug("soothe")?' suggest':''}" data-play="${i}:soothe" ${g.canPlay(i,"soothe")?"":"disabled"}>${t.soothe}</button>
   <button class="btn-cast${sug("cast")?' suggest':''}" data-play="${i}:cast" ${g.canPlay(i,"cast")?"":"disabled"}>${t.cast}${CARD_BY_ID[inst.id].bCost?" ⚡"+CARD_BY_ID[inst.id].bCost:""}</button></div>`;
  const html=cardHTML(inst,{tilt,lift,buttons});
  return g.suitBond(CARD_BY_ID[inst.id].suit)?html.replace('class="card','class="card bonded').replace('<div class="art">',`<div class="bond-badge">♥ ${lang==="zh"?"羁绊+":"Bond+"}</div><div class="art">`):html;
 }).join(""));
 $("endBtn").textContent=t.endTurn;$("endBtn").disabled=g.over||!!g.reward;
 $("undoBtn").textContent=t.undo;$("undoBtn").disabled=!g.history.length||g.over||!!g.reward;
 $("restartBtn").textContent=t.restart;
 $("piles").textContent=t.piles(g.deck.length,g.discard.length,g.exhaustPile.length);
 $("keysHint").textContent=t.keys;
 renderReward(g);renderEnd(g);
}
function renderReward(g){
 const t=T[lang],ov=$("rewardOv");
 if(!g.reward){ov.classList.remove("show");return;}
 ov.classList.add("show");
 const r=g.reward;
 if(r.stage==="event"){
  const ev=EVENTS[r.event];
  $("rewardTitle").textContent=ev.icon+" "+(lang==="zh"?ev.zh:ev.en);
  $("rewardDesc").textContent=lang==="zh"?ev.desc:ev.descEn;
  $("rewardRow").innerHTML=ev.choices.map((ch,i)=>
   `<div class="choice-card event-card" tabindex="0" data-event="${i}"><div class="big-icon">${["🌙","⭐"][i]}</div>
    <h3>${lang==="zh"?ch.zh:ch.en}</h3><p><b>${lang==="zh"?ch.fxZh:ch.fxEn}</b></p></div>`).join("");
  $("rewardActions").innerHTML="";
 }else if(r.stage==="event-pick"){
  $("rewardTitle").textContent=r.fx==="upgrade"?(lang==="zh"?"⬆ 选一张牌升级":"⬆ Pick a card to upgrade")
   :(lang==="zh"?"🧹 选一张基础牌移除":"🧹 Pick a starter card to remove");
  $("rewardDesc").textContent=lang==="zh"?"你来选,不是系统替你选。":"Your choice — not the game's.";
  $("rewardRow").innerHTML=r.cand.map(i=>cardHTML(g.masterDeck[i],{attrs:`tabindex="0" data-event-card="${i}"`})).join("");
  $("rewardActions").innerHTML="";
 }else if(r.stage==="card"){
  $("rewardTitle").textContent=t.rewardCard;$("rewardDesc").textContent=t.rewardCardDesc;
  $("rewardRow").innerHTML=r.cards.map(id=>cardHTML({id,up:0},{attrs:`tabindex="0" data-reward-card="${id}"`})).join("");
  $("rewardActions").innerHTML=
   `<button class="ghost" data-reward-skip="1">${t.skipHeal}</button>
    <button class="ghost" data-reward-upgrade="1">${t.upgrade}</button>`;
 }else if(r.stage==="upgrade"){
  $("rewardTitle").textContent=t.upgrade;$("rewardDesc").textContent="";
  $("rewardRow").innerHTML=g.masterDeck.map((inst,i)=>inst.up?"":
   cardHTML(inst,{attrs:`tabindex="0" data-upgrade-idx="${i}"`})).join("");
  $("rewardActions").innerHTML=`<button class="ghost" data-reward-back="1">${t.back}</button>`;
 }else if(r.stage==="relic"){
  $("rewardTitle").textContent=t.rewardRelic;$("rewardDesc").textContent=t.rewardRelicDesc;
  $("rewardRow").innerHTML=r.relics.map(id=>{const rl=RELIC_BY_ID[id];
   return `<div class="choice-card" tabindex="0" data-reward-relic="${id}"><div class="big-icon">${rl.icon}</div>
    <h3>${lang==="zh"?rl.zh:rl.en}</h3><p>${lang==="zh"?rl.desc:rl.descEn}</p></div>`;}).join("");
  $("rewardActions").innerHTML="";
 }else if(r.stage==="branch"){
  $("rewardTitle").textContent=t.branch;$("rewardDesc").textContent=t.branchDesc;
  $("rewardRow").innerHTML=
   `<div class="choice-card" tabindex="0" data-branch="safe"><div class="big-icon">🌙</div><h3>${t.safe}</h3><p>${t.safeDesc}</p></div>
    <div class="choice-card elite" tabindex="0" data-branch="elite"><div class="big-icon">🔥</div><h3>${t.elite}</h3><p>${t.eliteDesc}</p></div>`;
  $("rewardActions").innerHTML="";
 }
}
function renderEnd(g){
 const t=T[lang],ov=$("endOv");
 if(!g.over){ov.classList.remove("show");return;}
 ov.classList.add("show");
 $("endArt").textContent=g.won?"🌅🚇":"🌑🚇";
 $("endTitle").textContent=g.won?t.win:t.lose;
 $("endStars").textContent="★".repeat(g.stars())+"☆".repeat(3-g.stars());
 $("endDesc").textContent=g.won?t.winDesc:t.loseDesc;
 $("endStats").innerHTML=
  `⭐ ${g.score} · 💚 ${Math.max(0,g.calm)}/${g.maxCalm} · 🃏 ${g.masterDeck.length} · 🏺 ${g.relics.length}<br>`+
  `✨ ×${g.stats.resonances} · 🎯 ${g.stats.quests} · 🧑‍🤝‍🧑 ${g.passengers.length} · 📣 ×${g.stats.cheers} · ⚔️ ${g.stats.damage} · ⏱️ ${g.stats.turns}`;
 $("againBtn").textContent=t.again;
}
function renderTitle(diff,best){
 const t=T[lang];
 $("titleDesc").textContent=t.titleDesc;
 $("featureRow").innerHTML=t.features.map(f=>`<span>${f}</span>`).join("");
 $("diffRow").innerHTML=Object.entries(DIFFS).map(([k,d])=>
  `<button class="diff-btn ${k===diff?"on":""}" data-diff="${k}">${lang==="zh"?d.zh:d.en}</button>`).join("");
 $("startBtn").textContent=t.start;$("tutorialBtn").textContent=t.howBtn;
 $("bestLine").textContent=t.best(best);
 $("howTitle").textContent=t.howBtn;
 $("howList").innerHTML=t.how.map(h=>`<li>${h}</li>`).join("");
 $("howClose").textContent=t.close;
}
