// Rendering and bilingual text for Last Train Broadcast.
// renderAll() paints engine state: stations, monster, intent, hand, stats, log.
"use strict";
const $ = (id) => document.getElementById(id);
let LANG = "en";
const TEXT = {
  titleDesc: {
    en: "You are the announcer on the last metro train. Every card is dual-faced: Broadcast for energy, Soothe to calm the emotion monster riding with you. Clear 3 stops before your Calm runs out. About 5 minutes.",
    zh: "你是末班地铁的广播员。每张牌都是双面的：广播面得能量，安抚面哄好同车的情绪怪。镇定耗光前过完 3 站，约 5 分钟一局。",
  },
  start: { en: "▶ Depart", zh: "▶ 发车" },
  tutorial: { en: "How to play", zh: "玩法教程" },
  howTitle: { en: "How to play", zh: "玩法" },
  how: {
    en: [
      "Each turn: draw 5 cards, start with 2 energy.",
      "Every card is dual-faced — 📻 Broadcast gains energy for free; 💛 Soothe spends energy to calm the monster.",
      "Alternate Broadcast → Soothe → Broadcast to build Resonance: every 3rd link soothes +3 for free.",
      "The monster shows its Intent a turn ahead. Soothe 9+ in one turn to weaken or cancel it.",
      "Fill the Soothe meter before the stop arrives. Between stops, pick 1 of 3 blessings.",
      "Keys: 1–5 Broadcast, Shift+1–5 Soothe, Space end turn, U undo, M mute.",
    ],
    zh: [
      "每回合抽 5 张，能量从 2 开始。",
      "每张牌双面二选一：📻 广播面免费得能量，💛 安抚面花能量安抚情绪怪。",
      "广播→安抚→广播交替打出攒共鸣：每满 3 连免费安抚 +3。",
      "情绪怪提前亮出意图；本回合安抚满 9 就能削弱或取消它。",
      "到站前把安抚进度打满；站间三选一拿祝福。",
      "按键：1–5 广播，Shift+1–5 安抚，空格结束回合，U 撤销，M 静音。",
    ],
  },
  gotIt: { en: "Got it", zh: "知道了" },
  endTurn: { en: "🔔 Announce · End turn", zh: "🔔 报站 · 结束回合" },
  undo: { en: "↩ Undo", zh: "↩ 撤销" },
  restart: { en: "Restart", zh: "重新发车" },
  keys: { en: "1–5 Broadcast · Shift+1–5 Soothe · Space end turn", zh: "1–5 广播 · Shift+1–5 安抚 · 空格结束回合" },
  calm: { en: "Calm", zh: "镇定" }, energy: { en: "Energy", zh: "能量" },
  deck: { en: "Deck", zh: "牌堆" }, turn: { en: "Turn", zh: "回合" },
  shield: { en: "Shield", zh: "屏蔽" }, score: { en: "Score", zh: "分数" },
  resonance: { en: "🎵 Resonance", zh: "🎵 共鸣" },
  resHint: { en: "alternate faces · 3rd link soothes +3", zh: "交替翻面 · 满3连安抚+3" },
  intent: { en: "Intent", zh: "意图" },
  countered: { en: "✓ Countered — weakened!", zh: "✓ 已压制，意图削弱！" },
  counterHint: { en: "Soothe 9+ this turn to counter", zh: "本回合安抚满9可压制" },
  oppHand: { en: "Intent deck", zh: "意图牌堆" },
  turnsLeft: { en: "turns to stop", zh: "回合到站" },
  sootheFace: { en: "Soothe", zh: "安抚面" }, castFace: { en: "Broadcast", zh: "广播面" },
  emptyHand: { en: "Hand empty — announce the stop to end the turn.", zh: "手牌打完了，报站结束回合吧。" },
  blessingTitle: { en: "🚉 It got off with a wave. Choose a blessing", zh: "🚉 它挥挥手下车了，选一个祝福" },
  blessingDesc: { en: "Blessings last the whole run and stack.", zh: "祝福整局有效，可以叠加。" },
  winTitle: { en: "🌙 Terminus reached", zh: "🌙 终点站到了" },
  loseTitle: { en: "🚧 Missed the last train home", zh: "🚧 这一趟没能到家" },
  winDesc: {
    en: "All three emotion monsters got off calm. The last announcement says: “Good night. See you tomorrow.”",
    zh: "三只情绪怪都安心下车了。广播最后说：「晚安，明天见。」",
  },
  loseCalm: {
    en: "Your Calm ran out; the speaker faded to static. Rest — the next train is yours.",
    zh: "镇定耗光了，广播里只剩下电流声。休息一下，下一班车再来。",
  },
  loseMissed: {
    en: "The train arrived before it was soothed; it slipped into the platform crowd. One more run?",
    zh: "到站时还没安抚好，它跟着人群消失在站台。再坐一趟？",
  },
  again: { en: "Ride again", zh: "再坐一趟末班车" },
  best: { en: "Best score", zh: "最高分" },
  opening: {
    en: "📻 “Passengers, the last train is departing. Set your worries down — we ride home, stop by stop.”",
    zh: "📻「各位乘客，末班车即将发车。请把心事放好，我们一站一站回家。」",
  },
};
const t = (key) => TEXT[key][LANG];
const pick = (obj, zhKey, enKey) => (LANG === "zh" ? obj[zhKey] : obj[enKey]);

function faceFor(g) {
  const m = STOPS[g.station];
  const r = g.prog / g.need();
  return m.faces[r >= 1 ? 3 : r >= 0.66 ? 2 : r >= 0.33 ? 1 : 0];
}
function speechFor(g) {
  const m = STOPS[g.station];
  const r = g.prog / g.need();
  const lines = LANG === "zh" ? m.lines : m.linesEn;
  return lines[r >= 0.66 ? 2 : r >= 0.33 ? 1 : 0];
}
function renderStations(g) {
  $("stations").innerHTML = STOPS.map((s, i) =>
    `<div class="st ${i < g.station ? "done" : i === g.station ? "on" : ""}">${
      i < g.station ? "✅ " : i === g.station ? "🚇 " : ""}${pick(s, "st", "stEn")}</div>`).join("");
}
function renderMonster(g) {
  const m = STOPS[g.station];
  $("face").textContent = faceFor(g);
  $("mname").textContent = pick(m, "name", "nameEn");
  $("speech").textContent = speechFor(g);
  $("mdesc").textContent = pick(m, "desc", "descEn");
  $("mbar").style.width = Math.min(100, (g.prog / g.need()) * 100) + "%";
  $("mprog").textContent =
    `💛 ${g.prog} / ${g.need()} · ⏳ ${g.turnsLeft} ${t("turnsLeft")}`;
  $("resLabel").textContent = t("resonance");
  $("resHint").textContent = t("resHint");
  $("chain").innerHTML = [0, 1, 2].map((i) =>
    `<i class="${i < g.chain ? "on" : ""}"></i>`).join("");
}
function renderIntent(g) {
  const it = g.intent(), def = INTENTS[it.kind];
  const desc = (LANG === "zh" ? def.desc : def.descEn).replace("{x}", it.x);
  $("oppHand").innerHTML =
    `<span>${t("oppHand")}</span>` +
    STOPS[g.station].intents.map((_, i) =>
      `<span class="opp-card ${i === STOPS[g.station].turns - g.turnsLeft ? "face-up" : ""}">${
        i === STOPS[g.station].turns - g.turnsLeft ? def.icon : "🌙"}</span>`).join("");
  const box = $("intent");
  box.className = "intent" + (it.countered ? " countered" : "");
  box.innerHTML = `${def.icon} ${t("intent")}: ${pick(def, "zh", "en")} ${it.x}` +
    `<small>${desc} · ${it.countered ? t("countered") : `${t("counterHint")} (${g.sootheThisTurn}/9)`}</small>`;
}
function renderStats(g) {
  const items = [
    ["❤️", t("calm"), g.calm, g.calm <= 4],
    ["🔋", t("energy"), g.energy, false],
    ["🂠", t("deck"), g.deck.length, false],
    ["↩️", t("turn"), g.turn, false],
  ];
  if (g.shield) items.push(["🛡️", t("shield"), g.shield, false]);
  if (g.blessings.length)
    items.push(["🎁", "", g.blessings.map((id) =>
      BLESSINGS.find((b) => b.id === id).icon).join(""), false]);
  $("stats").innerHTML = items.map(([icon, label, v, low]) =>
    `<span class="stat ${low ? "low" : ""}">${icon} ${label} <b>${v}</b></span>`).join("");
  $("score").textContent = g.score;
}
function cardHtml(g, ci, i) {
  const c = CARDS[ci], suit = SUITS[c.suit];
  const name = LANG === "zh" ? c.n : c.en;
  const sub = LANG === "zh" ? c.en : c.n;
  const txt = LANG === "zh" ? c.txt : c.txtEn;
  return `<div class="card" style="--suit:${suit.color};animation-delay:${i * 70}ms">
    <span class="suit-tag" title="${pick(suit, "zh", "en")}">${suit.icon}</span>
    <h3>${name}</h3><div class="en">${sub} · ${pick(suit, "zh", "en")}</div>
    <div class="art">${c.icon}</div>
    <button class="face-btn" ${g.canSoothe(i) ? "" : "disabled"} data-play="${i}:soothe">
      <span class="cost">-${c.cost}🔋</span>💛 <b>${t("sootheFace")}</b>
      <span class="big">+${g.sootheValue(c)}</span><br><small>${txt}</small></button>
    <button class="face-btn" data-play="${i}:cast">
      <span class="gain">+${g.castValue(c)}🔋</span>🔊 <b>${t("castFace")}</b>
      <span class="big">+${g.castValue(c)}</span></button>
  </div>`;
}
function renderHand(g) {
  $("hand").innerHTML = g.hand.length
    ? g.hand.map((ci, i) => cardHtml(g, ci, i)).join("")
    : `<p style="color:#b9c4ee">${t("emptyHand")}</p>`;
}
function renderControls(g) {
  $("endBtn").textContent = t("endTurn");
  $("undoBtn").textContent = t("undo");
  $("undoBtn").disabled = !g.history.length || g.over;
  $("restartBtn").textContent = t("restart");
  $("keysHint").textContent = t("keys");
}
function renderAll(g) {
  renderStations(g); renderMonster(g); renderIntent(g);
  renderStats(g); renderHand(g); renderControls(g);
}
function setLog(html) { $("log").innerHTML = html; }
function floatNum(text, color) {
  const el = document.createElement("div");
  el.className = "float-num"; el.textContent = text;
  if (color) el.style.color = color;
  const r = $("face").getBoundingClientRect();
  el.style.left = r.left + r.width / 2 + "px";
  el.style.top = r.top + "px";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}
function confetti() {
  const icons = ["⭐", "🌙", "🎵", "💛", "🚇"];
  for (let i = 0; i < 36; i++) {
    const el = document.createElement("div");
    el.className = "confetti";
    el.textContent = icons[i % icons.length];
    el.style.left = Math.random() * 100 + "vw";
    el.style.animationDuration = 2.2 + Math.random() * 2 + "s";
    el.style.animationDelay = Math.random() * 0.7 + "s";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 5200);
  }
}
function renderStaticText() {
  $("t-title").textContent = LANG === "zh" ? "末班车广播" : "Last Train Broadcast";
  $("langBtn").textContent = LANG === "zh" ? "EN" : "中文";
  $("titleDesc").textContent = t("titleDesc");
  $("startBtn").textContent = t("start");
  $("tutorialBtn").textContent = t("tutorial");
  $("howTitle").textContent = t("howTitle");
  $("howList").innerHTML = t("how").map((s) => `<li>${s}</li>`).join("");
  $("howClose").textContent = t("gotIt");
  $("blessingTitle").textContent = t("blessingTitle");
  $("blessingDesc").textContent = t("blessingDesc");
  $("againBtn").textContent = t("again");
}
