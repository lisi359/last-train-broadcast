// Last Train Broadcast — data: 32 dual-faced cards, 10 relics, 6 encounters,
// 6 passengers who ride with you, per-stop quests and between-stop events.
// Every card has two faces. SOOTHE (top) spends energy to damage/status the
// emotion monster. BROADCAST (bottom, usually free) gains energy/block/draw.
// Alternating faces builds Resonance; repeating a face builds Static.
"use strict";
const SUITS = {
  breath:{icon:"💨",color:"#2dd4bf",zh:"呼吸",en:"Breath"},
  warmth:{icon:"🔥",color:"#fb923c",zh:"暖意",en:"Warmth"},
  light:{icon:"✨",color:"#a78bfa",zh:"灯光",en:"Light"},
  rest:{icon:"🌙",color:"#60a5fa",zh:"休憩",en:"Rest"},
};
// dmg/hits/echo/vuln/weak = soothe face. b* = broadcast face.
const CARDS = [
 {id:"breath",n:"深呼吸",en:"Deep Breath",suit:"breath",icon:"🫧",rar:0,cost:1,dmg:6,bEnergy:1,txt:"安抚6 / 广播:能量+1",txtEn:"Soothe 6 / Cast: +1 Energy"},
 {id:"milk",n:"热豆浆",en:"Warm Soy Milk",suit:"warmth",icon:"🥛",rar:0,cost:1,dmg:5,block:4,bBlock:6,txt:"安抚5,格挡4 / 广播:格挡6",txtEn:"Soothe 5, Block 4 / Cast: Block 6"},
 {id:"window",n:"窗外夜色",en:"Night Window",suit:"light",icon:"🪟",rar:0,cost:1,dmg:4,echo:2,bDraw:1,txt:"安抚4,回声2 / 广播:抽1",txtEn:"Soothe 4, Echo 2 / Cast: Draw 1"},
 {id:"announce",n:"轻声报站",en:"Soft Announcement",suit:"breath",icon:"📻",rar:0,cost:1,dmg:5,vuln:1,bEnergy:1,txt:"安抚5,脆弱1 / 广播:能量+1",txtEn:"Soothe 5, Vulnerable 1 / Cast: +1 Energy"},
 {id:"song",n:"耳机里的歌",en:"A Familiar Song",suit:"rest",icon:"🎧",rar:0,cost:1,dmg:4,draw:1,bDraw:2,bCost:1,txt:"安抚4,抽1 / 广播1费:抽2",txtEn:"Soothe 4, Draw 1 / Cast 1: Draw 2"},
 {id:"seat",n:"让个座",en:"Offer a Seat",suit:"warmth",icon:"💺",rar:0,cost:1,dmg:3,block:7,bHeal:3,txt:"安抚3,格挡7 / 广播:镇定+3",txtEn:"Soothe 3, Block 7 / Cast: Heal 3"},
 {id:"count",n:"数站牌",en:"Count the Stops",suit:"light",icon:"🔢",rar:0,cost:0,dmg:3,bEnergy:2,txt:"0费安抚3 / 广播:能量+2",txtEn:"0-cost Soothe 3 / Cast: +2 Energy"},
 {id:"warmwind",n:"车厢暖风",en:"Warm Air",suit:"warmth",icon:"♨️",rar:1,cost:1,dmg:4,weak:1,block:5,bBlock:9,txt:"安抚4,虚弱1,格挡5 / 广播:格挡9",txtEn:"Soothe 4, Weak 1, Block 5 / Cast: Block 9"},
 {id:"goodnight",n:"一句晚安",en:"Good Night",suit:"rest",icon:"🌛",rar:1,cost:2,dmg:13,bEnergy:1,bDraw:1,txt:"安抚13 / 广播:能量+1,抽1",txtEn:"Soothe 13 / Cast: +1 Energy, Draw 1"},
 {id:"nap",n:"靠窗小憩",en:"Window Nap",suit:"rest",icon:"😴",rar:1,cost:1,dmg:3,heal:4,bHeal:6,exhaust:1,exhaustB:1,txt:"安抚3,镇定+4,消耗 / 广播:镇定+6,消耗",txtEn:"Soothe 3, Heal 4, Exhaust / Cast: Heal 6, Exhaust"},
 {id:"terminus",n:"终点站的灯",en:"Terminus Light",suit:"light",icon:"🏮",rar:1,cost:2,dmg:9,vuln:2,bVuln:2,txt:"安抚9,脆弱2 / 广播:脆弱2",txtEn:"Soothe 9, Vulnerable 2 / Cast: Vulnerable 2"},
 {id:"luggage",n:"把心事放下",en:"Set It Down",suit:"breath",icon:"🧳",rar:1,cost:1,dmg:7,block:6,bBlock:5,bEnergy:1,txt:"安抚7,格挡6 / 广播:格挡5,能量+1",txtEn:"Soothe 7, Block 6 / Cast: Block 5, +1 Energy"},
 {id:"crane",n:"纸鹤",en:"Paper Crane",suit:"light",icon:"🕊️",rar:1,cost:1,dmg:5,echo:3,draw:1,bEcho:3,txt:"安抚5,回声3,抽1 / 广播:回声3",txtEn:"Soothe 5, Echo 3, Draw 1 / Cast: Echo 3"},
 {id:"tea",n:"热茶",en:"Hot Tea",suit:"warmth",icon:"🍵",rar:1,cost:2,dmg:11,heal:2,bPower:1,txt:"安抚11,镇定+2 / 广播:柔音+1(本场安抚+1)",txtEn:"Soothe 11, Heal 2 / Cast: +1 Power this fight"},
 {id:"echoes",n:"隧道回声",en:"Tunnel Echo",suit:"breath",icon:"🔊",rar:1,cost:1,dmg:2,hits:3,bEcho:2,bDraw:1,txt:"安抚2×3 / 广播:回声2,抽1",txtEn:"Soothe 2×3 / Cast: Echo 2, Draw 1"},
 {id:"sticker",n:"贴纸攻势",en:"Sticker Barrage",suit:"light",icon:"🌟",rar:1,cost:1,dmg:3,hits:2,echo:1,bEnergy:2,txt:"安抚3×2,回声1 / 广播:能量+2",txtEn:"Soothe 3×2, Echo 1 / Cast: +2 Energy"},
 {id:"blanket",n:"小毯子",en:"Little Blanket",suit:"rest",icon:"🧣",rar:1,cost:1,dmg:4,block:10,bBlock:7,bDraw:1,txt:"安抚4,格挡10 / 广播:格挡7,抽1",txtEn:"Soothe 4, Block 10 / Cast: Block 7, Draw 1"},
 {id:"melody",n:"哼一段旋律",en:"Hum a Tune",suit:"breath",icon:"🎵",rar:2,cost:1,dmg:6,echo:4,bPower:1,bDraw:1,txt:"安抚6,回声4 / 广播:柔音+1,抽1",txtEn:"Soothe 6, Echo 4 / Cast: +1 Power, Draw 1"},
 {id:"sunrise",n:"第一班地铁",en:"First Train Dawn",suit:"light",icon:"🌅",rar:2,cost:3,dmg:24,exhaust:1,bEnergy:3,exhaustB:1,txt:"安抚24,消耗 / 广播:能量+3,消耗",txtEn:"Soothe 24, Exhaust / Cast: +3 Energy, Exhaust"},
 {id:"embrace",n:"一个拥抱",en:"One Hug",suit:"warmth",icon:"🤗",rar:2,cost:2,dmg:10,weak:2,heal:3,bWeak:2,bHeal:4,txt:"安抚10,虚弱2,镇定+3 / 广播:虚弱2,镇定+4",txtEn:"Soothe 10, Weak 2, Heal 3 / Cast: Weak 2, Heal 4"},
 {id:"loop",n:"循环广播",en:"Loop Broadcast",suit:"breath",icon:"🔁",rar:2,cost:1,dmg:5,draw:2,bDraw:2,bEnergy:1,bCost:1,txt:"安抚5,抽2 / 广播1费:抽2,能量+1",txtEn:"Soothe 5, Draw 2 / Cast 1: Draw 2, +1 Energy"},
 {id:"fireworks",n:"窗外烟花",en:"Window Fireworks",suit:"light",icon:"🎆",rar:2,cost:2,dmg:5,hits:3,bVuln:1,bEnergy:1,txt:"安抚5×3 / 广播:脆弱1,能量+1",txtEn:"Soothe 5×3 / Cast: Vulnerable 1, +1 Energy"},
 {id:"home",n:"到家了",en:"You're Home",suit:"rest",icon:"🏠",rar:2,cost:2,dmg:14,block:8,bHeal:8,exhaustB:1,txt:"安抚14,格挡8 / 广播:镇定+8,消耗",txtEn:"Soothe 14, Block 8 / Cast: Heal 8, Exhaust"},
 {id:"choir",n:"全车合唱",en:"Whole-Car Choir",suit:"warmth",icon:"🎤",rar:2,cost:2,dmg:8,echo:3,vuln:1,bPower:2,exhaustB:1,txt:"安抚8,回声3,脆弱1 / 广播:柔音+2,消耗",txtEn:"Soothe 8, Echo 3, Vuln 1 / Cast: +2 Power, Exhaust"},
 {id:"timetable",n:"末班时刻表",en:"Last-Train Timetable",suit:"light",icon:"🕐",rar:1,cost:1,dmg:5,draw:1,bDraw:1,bEnergy:1,bCost:1,txt:"安抚5,抽1 / 广播1费:抽1,能量+1",txtEn:"Soothe 5, Draw 1 / Cast 1: Draw 1, +1 Energy"},
 {id:"scarf",n:"借来的围巾",en:"Borrowed Scarf",suit:"warmth",icon:"🧶",rar:1,cost:1,dmg:6,block:6,bHeal:5,bBlock:4,txt:"安抚6,格挡6 / 广播:镇定+5,格挡4",txtEn:"Soothe 6, Block 6 / Cast: Heal 5, Block 4"},
 {id:"stargaze",n:"隔窗看星星",en:"Window Stargazing",suit:"rest",icon:"🔭",rar:1,cost:1,dmg:4,echo:4,bPower:1,txt:"安抚4,回声4 / 广播:柔音+1",txtEn:"Soothe 4, Echo 4 / Cast: +1 Power"},
 {id:"platform",n:"站台广播",en:"Platform Announcement",suit:"breath",icon:"📢",rar:1,cost:1,dmg:3,hits:2,vuln:1,bEnergy:2,txt:"安抚3×2,脆弱1 / 广播:能量+2",txtEn:"Soothe 3×2, Vuln 1 / Cast: +2 Energy"},
 {id:"postcard",n:"没寄出的明信片",en:"Unsent Postcard",suit:"light",icon:"💌",rar:1,cost:1,dmg:8,echo:2,bEcho:4,txt:"安抚8,回声2 / 广播:回声4",txtEn:"Soothe 8, Echo 2 / Cast: Echo 4"},
 {id:"dumpling",n:"一盒热饺子",en:"Box of Hot Dumplings",suit:"warmth",icon:"🥟",rar:1,cost:2,dmg:12,heal:4,bHeal:7,txt:"安抚12,镇定+4 / 广播:镇定+7",txtEn:"Soothe 12, Heal 4 / Cast: Heal 7"},
 {id:"lullaby",n:"跑调的摇篮曲",en:"Off-Key Lullaby",suit:"rest",icon:"🎶",rar:2,cost:2,dmg:10,weak:2,bWeak:2,bDraw:1,txt:"安抚10,虚弱2 / 广播:虚弱2,抽1",txtEn:"Soothe 10, Weak 2 / Cast: Weak 2, Draw 1"},
 {id:"dawnchorus",n:"晨光合唱",en:"Dawn Chorus",suit:"breath",icon:"🌇",rar:2,cost:3,dmg:18,echo:5,exhaust:1,bPower:2,bEnergy:2,exhaustB:1,txt:"安抚18,回声5,消耗 / 广播:柔音+2,能量+2,消耗",txtEn:"Soothe 18, Echo 5, Exhaust / Cast: +2 Power, +2 Energy, Exhaust"},
];
const CARD_BY_ID = Object.fromEntries(CARDS.map(c=>[c.id,c]));
const STARTER = ["breath","breath","milk","milk","window","announce","song","seat","count","luggage"];
const RELICS = [
 {id:"ticket",icon:"🎫",zh:"热印车票",en:"Warm Ticket",desc:"回声每回合额外+2伤害",descEn:"Echo ticks for +2 more"},
 {id:"strap",icon:"🪢",zh:"暖汽吊环",en:"Warm Strap",desc:"每场开始格挡8,回合结束保留一半格挡",descEn:"Start fights with 8 Block; keep half your Block"},
 {id:"cocoa",icon:"☕",zh:"半罐热可可",en:"Half a Cocoa",desc:"每场第一次安抚+9",descEn:"First Soothe each fight +9"},
 {id:"splitter",icon:"🎧",zh:"耳机分线",en:"Earphone Splitter",desc:"共鸣爆发时额外抽1、能量+1",descEn:"Resonance burst: also Draw 1, +1 Energy"},
 {id:"candy",icon:"🍬",zh:"橘子糖纸",en:"Tangerine Candy",desc:"每场开始敌人脆弱2;到站镇定+4",descEn:"Enemies start Vulnerable 2; heal 4 per stop"},
 {id:"badge",icon:"🏅",zh:"站员纪念章",en:"Conductor Badge",desc:"镇定上限+12并回复12;第一回合能量+1",descEn:"+12 max Calm, heal 12; +1 Energy on turn 1"},
 {id:"umbrella",icon:"☂️",zh:"共享雨伞",en:"Shared Umbrella",desc:"每场第一次广播额外抽1",descEn:"First Cast each fight: Draw 1"},
 {id:"thermos",icon:"🍶",zh:"保温杯",en:"Thermos",desc:"乘客应援更频繁且镇定+3",descEn:"Passenger cheers come sooner, +3 Calm"},
 {id:"map",icon:"🗺️",zh:"手绘线路图",en:"Hand-Drawn Map",desc:"每场开局多抽1张",descEn:"Draw 1 extra card at fight start"},
 {id:"radio",icon:"📻",zh:"老收音机",en:"Old Radio",desc:"共鸣爆发伤害8→12",descEn:"Resonance burst deals 12 instead of 8"},
];
const RELIC_BY_ID = Object.fromEntries(RELICS.map(r=>[r.id,r]));

// Passengers: soothe a monster and its human self rides with you. Playing a
// card of a passenger's suit deals +1 Soothe / gains +1 Block on Cast and
// builds Bond; every 10 Bond the carriage cheers (Heal 2, Draw 1).
const PASSENGERS = [
 {stop:0,icon:"🧑‍💼",suit:"breath",zh:"小满 · 赶末班的上班族",en:"Xiaoman · the late commuter",line:"「还有时间,慢慢来。」",lineEn:"“There's still time.”"},
 {stop:1,icon:"👵",suit:"rest",zh:"陈奶奶 · 抱着菜篮子",en:"Granny Chen · with her basket",line:"「靠着睡会儿,到站我叫你。」",lineEn:"“Rest. I'll wake you.”"},
 {stop:2,icon:"🎒",suit:"light",zh:"阿澈 · 背书包的学生",en:"A-Che · the student",line:"「这道题,我陪你一起想。」",lineEn:"“We'll solve it together.”"},
 {stop:3,icon:"🧑‍🍳",suit:"warmth",zh:"老周 · 下夜班的厨师",en:"Chef Zhou · off the night shift",line:"「先吃口热的,再赶路。」",lineEn:"“Eat something warm first.”"},
 {stop:4,icon:"🎧",suit:"breath",zh:"小电 · 戴耳机的调音师",en:"Xiaodian · the sound tech",line:"「杂音里,也能听见人声。」",lineEn:"“Voices hide inside static.”"},
 {stop:5,icon:"✉️",suit:"light",zh:"阿言 · 写信的人",en:"A-Yan · the letter writer",line:"「没说出口的,现在说。」",lineEn:"“Say it now, out loud.”"},
 {stop:6,icon:"🌅",suit:"warmth",zh:"孤独怪 · 终于有人陪",en:"Loneliness · no longer alone",line:"「有人陪着,真好。」",lineEn:"“Company feels good.”"},
];
// Per-stop quest: one visible objective per fight, paid out the moment it lands.
const QUESTS = [
 {id:"resonance",icon:"✨",goal:2,zh:"触发2次共鸣爆发",en:"Trigger Resonance burst ×2",reward:"heal6"},
 {id:"echo",icon:"🔊",goal:12,zh:"回声累计响12点",en:"Echo ticks for 12 total",reward:"score"},
 {id:"block",icon:"🛡️",goal:30,zh:"累计获得30点格挡",en:"Gain 30 Block total",reward:"heal6"},
 {id:"alternate",icon:"🔀",goal:8,zh:"交替出面8次",en:"Alternate faces 8 times",reward:"energy"},
 {id:"swift",icon:"⏱️",goal:5,zh:"5回合内安抚成功",en:"Soothe it within 5 turns",reward:"heal8"},
 {id:"bond",icon:"🤝",goal:4,zh:"打出4张乘客羁绊牌",en:"Play 4 passenger-suit cards",reward:"heal6"},
];
// Between-stop events: a small story choice with a real trade-off.
const EVENTS = [
 {id:"umbrella",icon:"☂️",zh:"站台上有人落了伞",en:"A forgotten umbrella",
  desc:"雨声敲着棚顶。伞柄上挂着一张湿了的便签:「谁需要谁拿走。」",descEn:"Rain on the shelter roof. A wet note: “Whoever needs it, take it.”",
  choices:[{zh:"撑开它,慢慢走",en:"Open it, walk slow",fx:"heal10",fxZh:"镇定+10",fxEn:"Heal 10"},
           {zh:"把伞留给下一个人",en:"Leave it for the next person",fx:"upgrade",fxZh:"升级一张牌",fxEn:"Upgrade a card"}]},
 {id:"vending",icon:"🥤",zh:"自动售货机还亮着",en:"The vending machine glows",
  desc:"最后一罐热饮在玻璃后冒着气。投币口旁边,有人用粉笔写:「请全车。」",descEn:"One hot drink left behind glass. Chalk beside the slot: “For the whole carriage.”",
  choices:[{zh:"买下来分给大家",en:"Buy it, share it round",fx:"maxcalm",fxZh:"镇定上限+6并回复6",fxEn:"+6 max Calm, heal 6"},
           {zh:"只买自己的那份",en:"Just your own share",fx:"score",fxZh:"分数+400,镇定+4",fxEn:"+400 score, heal 4"}]},
 {id:"busker",icon:"🎸",zh:"隧道口的街头歌手",en:"A busker at the tunnel mouth",
  desc:"他唱的正是你耳机里那首。唱完他说:「下一段,你来起头?」",descEn:"He's playing your song. “You start the next verse?”",
  choices:[{zh:"跟着唱,放声唱",en:"Sing along, out loud",fx:"power",fxZh:"下一场柔音+1",fxEn:"+1 Power next fight"},
           {zh:"安静听完,整理牌组",en:"Listen quietly, tidy your deck",fx:"thin",fxZh:"移除一张基础牌",fxEn:"Remove a starter card"}]},
 {id:"quiet",icon:"🤫",zh:"静音车厢",en:"The quiet carriage",
  desc:"整节车厢的人都在打盹,呼吸声此起彼伏。广播键就在你手边。",descEn:"Everyone is dozing, breathing in turns. The broadcast key is by your hand.",
  choices:[{zh:"什么都不播,让他们睡",en:"Broadcast nothing. Let them sleep",fx:"heal12",fxZh:"镇定+12",fxEn:"Heal 12"},
           {zh:"轻声报下一站",en:"Whisper the next stop",fx:"energy2",fxZh:"下两场开局能量+1",fxEn:"+1 Energy, next 2 fights"}]},
];
// Encounters: hp, base attack, color/shape for the SVG monster, AI flavour.
const STOPS = [
 {st:"霓虹广场",stEn:"Neon Square",name:"焦虑怪",nameEn:"Anxiety",hp:95,atk:12,color:"#f59e0b",shape:0,
  desc:"不停看表,怕赶不上明天。",descEn:"Keeps checking the time, afraid of tomorrow.",
  lines:["「会不会来不及……」","「广播……没那么吵了。」","「原来还有时间。」"],linesEn:["“Will I make it…?”","“Your voice is calmer than I thought.”","“Oh. There is still time.”"]},
 {st:"河畔公园",stEn:"Riverside Park",name:"疲惫怪",nameEn:"Fatigue",hp:125,atk:13,color:"#60a5fa",shape:1,
  desc:"靠在扶手上,眼皮直打架。",descEn:"Leans on the rail, eyelids sinking.",
  lines:["「好累……不想动。」","「暖风……好舒服。」","「到站叫我。」"],linesEn:["“So tired…”","“Warm air… nice.”","“Wake me at my stop.”"]},
 {st:"换乘大厅",stEn:"Transfer Hall",name:"失眠怪",nameEn:"Insomnia",hp:140,atk:14,color:"#a78bfa",shape:2,
  desc:"数了一夜的站牌,越数越清醒。",descEn:"Counted stops all night, wider awake than ever.",
  lines:["「一站,两站……睡不着。」","「这首歌……有点困了。」","「晚安。」"],linesEn:["“One stop, two… can't sleep.”","“That song… sleepy now.”","“Good night.”"]},
 {st:"换乘大厅 · 精英",stEn:"Transfer Hall · ELITE",name:"早高峰之怒",nameEn:"Rush-Hour Wrath",hp:180,atk:16,color:"#f43f5e",shape:3,elite:1,
  desc:"被挤了一整天的怒气,全堵在这节车厢。",descEn:"A whole day of being shoved, bottled in one carriage.",
  lines:["「别挤了!!」","「……我只是想坐下。」","「谢谢你的座位。」"],linesEn:["“STOP PUSHING!!”","“…I just want to sit.”","“Thanks for the seat.”"]},
 {st:"旧隧道",stEn:"Old Tunnel",name:"电流杂音怪",nameEn:"Static Phantom",hp:160,atk:15,color:"#2dd4bf",shape:4,
  desc:"广播里的杂音有了形状,专掐你的声音。",descEn:"Broadcast static given shape. It hunts your voice.",
  lines:["「滋——滋滋——」","「滋……听得见了。」","「信号,满格。」"],linesEn:["“Kzzzt— kzzzt—”","“Kzz… I can hear you.”","“Signal: full bars.”"]},
 {st:"记忆站台",stEn:"Memory Platform",name:"遗憾怪",nameEn:"Regret",hp:195,atk:16,color:"#94a3b8",shape:5,
  desc:"抱着没说出口的话,坐过了很多站。",descEn:"Carrying unsaid words, many stops past its own.",
  lines:["「要是当时说了就好……」","「现在说,还来得及吗?」","「说出来了。谢谢。」"],linesEn:["“If only I'd said it…”","“Is it too late to say it now?”","“I said it. Thank you.”"]},
 {st:"终点站 · 家",stEn:"Terminus · Home",name:"孤独怪 · 首领",nameEn:"Loneliness · BOSS",hp:280,atk:17,color:"#818cf8",shape:6,boss:1,
  desc:"整节车厢只剩它,和你的广播。半血后它会关掉所有灯。",descEn:"Only it remains — and your voice. Below half HP it kills the lights.",
  lines:["「整节车厢……只有我吗?」","「你在跟我说话吗?」","「有人陪着,真好。」"],linesEn:["“Is it… only me in here?”","“Are you talking to me?”","“Company feels good.”"]},
];
// Route: indices into STOPS; stop 3 is a branch (2 = safe, 3 = elite).
const ROUTE = [0,1,"branch",4,5,6];
const DIFFS = {
 cozy:{zh:"治愈",en:"Cozy",calm:84,hpMul:0.95,atkMul:0.90,scoreMul:1},
 normal:{zh:"标准",en:"Normal",calm:80,hpMul:1.12,atkMul:1.08,scoreMul:1.5},
 rush:{zh:"末班冲刺",en:"Last-Minute",calm:74,hpMul:1.18,atkMul:1.14,scoreMul:2},
};
if (typeof module!=="undefined") module.exports={SUITS,CARDS,CARD_BY_ID,STARTER,RELICS,RELIC_BY_ID,PASSENGERS,QUESTS,EVENTS,STOPS,ROUTE,DIFFS};
