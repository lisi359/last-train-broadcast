// Card, station, intent and blessing data for Last Train Broadcast.
// Every card is dual-faced: a Broadcast face that gains energy and a
// Soothe face that spends energy. Suits are told apart by colour + shape.
"use strict";
const SUITS = {
  breath: { icon: "💨", color: "#2dd4bf", zh: "呼吸", en: "Breath" },
  warmth: { icon: "🔥", color: "#f59e0b", zh: "暖意", en: "Warmth" },
  light:  { icon: "✨", color: "#a78bfa", zh: "灯光", en: "Light" },
  rest:   { icon: "🌙", color: "#60a5fa", zh: "休憩", en: "Rest" },
};
const CARDS = [
  { n:"深呼吸", en:"Deep Breath", suit:"breath", icon:"🫧", soothe:4, cost:1, energy:1,
    txt:"慢慢呼气，肩膀放下来。", txtEn:"Breathe out. Shoulders down." },
  { n:"热豆浆", en:"Warm Soy Milk", suit:"warmth", icon:"🥛", soothe:4, cost:1, energy:1,
    txt:"捧在手里，暖意先到。", txtEn:"Warmth arrives before the sip." },
  { n:"窗外夜色", en:"Night Window", suit:"light", icon:"🪟", soothe:3, cost:1, energy:2,
    txt:"城市的灯一盏盏往后退。", txtEn:"City lights slide backwards." },
  { n:"轻声报站", en:"Soft Announcement", suit:"breath", icon:"📻", soothe:3, cost:1, energy:2,
    txt:"下一站，快到了。", txtEn:"Next stop, almost there." },
  { n:"耳机里的歌", en:"A Familiar Song", suit:"rest", icon:"🎧", soothe:3, cost:1, energy:2, draw:1,
    txt:"前奏一响，心就慢了。抽1张。", txtEn:"The intro slows the heart. Draw 1." },
  { n:"让个座", en:"Offer a Seat", suit:"warmth", icon:"💺", soothe:4, cost:1, energy:1, calm:1,
    txt:"坐下吧。镇定+1。", txtEn:"Take my seat. Calm +1." },
  { n:"数站牌", en:"Count the Stops", suit:"light", icon:"🔢", soothe:2, cost:1, energy:3,
    txt:"一站，两站，就快到家了。", txtEn:"One stop, two stops, home." },
  { n:"车厢暖风", en:"Warm Air", suit:"warmth", icon:"♨️", soothe:2, cost:1, energy:3, shield:2,
    txt:"暖风挡住冷意。屏蔽+2。", txtEn:"Warm air blocks the chill. Shield +2." },
  { n:"一句晚安", en:"Good Night", suit:"rest", icon:"🌛", soothe:6, cost:2, energy:1,
    txt:"广播里轻轻的一句。", txtEn:"One soft line over the speaker." },
  { n:"靠窗小憩", en:"Window Nap", suit:"rest", icon:"😴", soothe:2, cost:1, energy:2, calm:2,
    txt:"眯五分钟。镇定+2。", txtEn:"Five quiet minutes. Calm +2." },
  { n:"终点站的灯", en:"Terminus Light", suit:"light", icon:"🏮", soothe:6, cost:2, energy:2,
    txt:"看，终点站亮着灯。", txtEn:"Look — the terminus is lit." },
  { n:"把心事放下", en:"Set It Down", suit:"breath", icon:"🧳", soothe:3, cost:1, energy:3, shield:1,
    txt:"先放在座位边，明天再说。屏蔽+1。", txtEn:"Leave it by the seat. Shield +1." },
  { n:"纸鹤", en:"Paper Crane", suit:"light", icon:"🕊️", soothe:3, cost:1, energy:2, draw:1, shield:1,
    txt:"折一只，愿望就有了翅膀。抽1，屏蔽+1。", txtEn:"A wish with wings. Draw 1, Shield +1." },
  { n:"热茶", en:"Hot Tea", suit:"warmth", icon:"🍵", soothe:5, cost:2, energy:2, calm:1,
    txt:"茶香漫开，车厢安静下来。镇定+1。", txtEn:"Steam, then quiet. Calm +1." },
];
// Monster intents: shown a turn ahead so the player can read and counter them.
// Counter rule: soothe 9+ in a turn and the intent is weakened / cancelled.
const INTENTS = {
  rush:   { icon:"⚡", zh:"催促", en:"Rush",   desc:"回合结束镇定 -{x}", descEn:"Calm -{x} at end of turn" },
  static: { icon:"🔇", zh:"电流杂音", en:"Static", desc:"镇定 -{x}，且下回合广播能量-1", descEn:"Calm -{x}; Broadcasts give -1 energy next turn" },
  gloom:  { icon:"🌧️", zh:"阴云", en:"Gloom",  desc:"镇定 -{x}，且随机弃1张手牌", descEn:"Calm -{x} and discard a random card" },
};
const STOPS = [
  { st:"第1站 · 霓虹广场", stEn:"Stop 1 · Neon Square", name:"焦虑怪", nameEn:"Anxiety",
    faces:["😰","😟","🙂","😌"], need:44, turns:3,
    intents:[["rush",2],["static",1],["rush",3]],
    desc:"它不停看表，怕赶不上明天的事。", descEn:"It keeps checking the time, afraid of tomorrow.",
    lines:["「会不会来不及……」","「广播声……好像没那么吵了。」","「原来还有时间啊。」"],
    linesEn:["“Will I make it in time…?”","“Your voice… is calmer than I thought.”","“Oh. There is still time.”"] },
  { st:"第2站 · 河畔公园", stEn:"Stop 2 · Riverside Park", name:"疲惫怪", nameEn:"Fatigue",
    faces:["🥱","😪","🙂","😴"], need:54, turns:3,
    intents:[["gloom",3],["rush",3],["static",2]],
    desc:"它靠在扶手上，眼皮直打架。", descEn:"It leans on the rail, eyelids sinking.",
    lines:["「好累……不想动了。」","「暖风……好舒服。」","「我眯一会儿，到站叫我。」"],
    linesEn:["“So tired… can’t move.”","“Warm air… so nice.”","“Wake me at my stop.”"] },
  { st:"第3站 · 终点站 · 家", stEn:"Stop 3 · Terminus · Home", name:"孤独怪", nameEn:"Loneliness",
    faces:["🥺","😢","🙂","🥰"], need:72, turns:4,
    intents:[["rush",3],["static",2],["gloom",3],["rush",4]],
    desc:"整节车厢只剩它，和你的广播。", descEn:"Only it remains in the carriage — and your voice.",
    lines:["「整节车厢……只有我吗？」","「你在跟我说话吗？」","「有人陪着，真好。」"],
    linesEn:["“Is it… only me in here?”","“Are you talking to me?”","“Company feels good.”"] },
];
// Between stops the player picks one blessing; blessings stack for the run.
const BLESSINGS = [
  { id:"voice", icon:"🎙️", zh:"广播柔音", en:"Soft Voice",
    desc:"所有安抚面 +1", descEn:"Every Soothe face +1" },
  { id:"seat", icon:"💺", zh:"座椅余温", en:"Warm Seat",
    desc:"镇定 +4，每站开始屏蔽 +2", descEn:"Calm +4; Shield +2 at each stop" },
  { id:"lamp", icon:"🏮", zh:"隧道软灯", en:"Tunnel Lamp",
    desc:"每回合能量 +1", descEn:"+1 energy every turn" },
];
const DIFFS = {
  cozy:   { zh:"治愈", en:"Cozy",   calm:18, needMul:0.85, scoreMul:1 },
  normal: { zh:"标准", en:"Normal", calm:14, needMul:1,    scoreMul:1.5 },
  rush:   { zh:"末班冲刺", en:"Last-Minute", calm:12, needMul:1.1, scoreMul:2 },
};
if (typeof module !== "undefined") module.exports = { SUITS, CARDS, INTENTS, STOPS, BLESSINGS, DIFFS };
