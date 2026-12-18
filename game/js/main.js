// Boot and input for Last Train Broadcast: wires engine events to UI + sound.
"use strict";
let game = null;
let difficulty = "normal";

function bestScore() {
  try { return Number(localStorage.getItem("ltb-best") || 0); } catch (e) { return 0; }
}
function saveBest(score) {
  try {
    if (score > bestScore()) localStorage.setItem("ltb-best", String(score));
  } catch (e) { /* private mode: ignore */ }
}
function renderDiffRow() {
  $("diffRow").innerHTML = Object.entries(DIFFS).map(([id, d]) =>
    `<button class="diff-btn ${id === difficulty ? "on" : ""}" data-diff="${id}">${
      pick(d, "zh", "en")}</button>`).join("");
  const best = bestScore();
  $("bestLine").textContent = best ? `⭐ ${t("best")}: ${best}` : "";
}
function newGame() {
  game = new Engine((Math.random() * 1e9) | 0, difficulty);
  $("titleOv").classList.remove("show");
  $("endOv").classList.remove("show");
  $("blessingOv").classList.remove("show");
  setLog(t("opening"));
  renderAll(game);
}
function describeEvents(g) {
  for (const ev of g.events) {
    if (ev.type === "soothe") {
      Sound.soothe(); floatNum("💛 +" + ev.value);
      $("face").classList.remove("happy"); void $("face").offsetWidth;
      $("face").classList.add("happy");
      setLog(LANG === "zh"
        ? `💛 安抚面「${ev.card.n}」：${ev.card.txt} 安抚 +${ev.value}。`
        : `💛 Soothe “${ev.card.en}”: ${ev.card.txtEn} Soothe +${ev.value}.`);
    } else if (ev.type === "cast") {
      Sound.cast(); floatNum("🔋 +" + ev.value, "#ffd479");
      setLog(LANG === "zh"
        ? `🔊 广播面「${ev.card.n}」：能量 +${ev.value}，广播声在车厢里荡开。`
        : `🔊 Broadcast “${ev.card.en}”: energy +${ev.value}. Your voice fills the carriage.`);
    } else if (ev.type === "resonance") {
      Sound.resonance(); floatNum("🎵 Resonance +3", "#a78bfa");
      setLog(LANG === "zh"
        ? "🎵 共鸣！广播与安抚接上了，安抚 +3。"
        : "🎵 Resonance! Broadcast and Soothe connect — Soothe +3.");
    } else if (ev.type === "intent") {
      if (ev.dmg > 0) { Sound.hurt(); floatNum("❤️ -" + ev.dmg, "#ff8fa3"); }
      const def = INTENTS[ev.intent.kind];
      setLog(LANG === "zh"
        ? `🔔 报站。${pick(def, "zh", "en")}让你镇定 -${ev.dmg}${ev.blocked ? `（屏蔽挡下 ${ev.blocked}）` : ""}。`
        : `🔔 Announcement. ${pick(def, "zh", "en")} costs you ${ev.dmg} Calm${ev.blocked ? ` (Shield blocked ${ev.blocked})` : ""}.`);
    } else if (ev.type === "discard") {
      setLog(LANG === "zh" ? "🌧️ 阴云卷走了一张手牌。" : "🌧️ Gloom swept a card from your hand.");
    } else if (ev.type === "station") {
      Sound.bell();
    } else if (ev.type === "win") {
      Sound.win(); confetti();
    } else if (ev.type === "lose") {
      Sound.lose();
    }
  }
}
function afterAction() {
  describeEvents(game);
  renderAll(game);
  if (game.awaitingBlessing) showBlessings();
  if (game.over) showEnd();
}
function showBlessings() {
  $("blessingRow").innerHTML = BLESSINGS.map((b) =>
    `<button class="blessing" data-blessing="${b.id}">
       <div class="art">${b.icon}</div><h3>${pick(b, "zh", "en")}</h3>
       <p>${LANG === "zh" ? b.desc : b.descEn}</p></button>`).join("");
  renderStaticText();
  $("blessingOv").classList.add("show");
}
function showEnd() {
  saveBest(game.score);
  $("endArt").textContent = game.won ? "🌙🚇" : "🚧";
  $("endTitle").textContent = game.won ? t("winTitle") : t("loseTitle");
  $("endStars").textContent = game.won
    ? "★".repeat(game.stars()) + "☆".repeat(3 - game.stars()) : "";
  $("endDesc").textContent = game.won ? t("winDesc")
    : game.loseReason === "calm" ? t("loseCalm") : t("loseMissed");
  const stats = [
    ["⭐", t("score"), game.score], ["❤️", t("calm"), Math.max(0, game.calm)],
    ["🂠", LANG === "zh" ? "打出" : "Played", game.played],
    ["🎵", LANG === "zh" ? "共鸣" : "Resonances", game.resonances],
    ["↩️", t("turn"), game.turn],
  ];
  $("endStats").innerHTML = stats.map(([icon, label, v]) =>
    `<span class="stat">${icon} ${label} <b>${v}</b></span>`).join("");
  renderStaticText();
  $("endOv").classList.add("show");
}
function playCard(i, side) {
  Sound.ensure();
  if (game && game.play(i, side)) afterAction();
}
document.addEventListener("click", (e) => {
  const playBtn = e.target.closest("[data-play]");
  if (playBtn) {
    const [i, side] = playBtn.dataset.play.split(":");
    playCard(Number(i), side);
    return;
  }
  const diffBtn = e.target.closest("[data-diff]");
  if (diffBtn) { difficulty = diffBtn.dataset.diff; renderDiffRow(); return; }
  const blessBtn = e.target.closest("[data-blessing]");
  if (blessBtn) {
    Sound.ensure(); Sound.bell();
    if (game.pickBlessing(blessBtn.dataset.blessing)) {
      $("blessingOv").classList.remove("show");
      const m = STOPS[game.station];
      setLog(LANG === "zh"
        ? `🚉 下一站：${m.st}，${m.name}上车了。`
        : `🚉 Next: ${m.stEn}. ${m.nameEn} boards the train.`);
      renderAll(game);
    }
  }
});
$("startBtn").onclick = () => { Sound.ensure(); Sound.bell(); newGame(); };
$("againBtn").onclick = () => { Sound.ensure(); newGame(); };
$("restartBtn").onclick = () => { Sound.ensure(); newGame(); };
$("endBtn").onclick = () => { Sound.ensure(); if (game && game.endTurn()) afterAction(); };
$("undoBtn").onclick = () => { if (game && game.undo()) { renderAll(game); } };
$("howBtn").onclick = () => { renderStaticText(); $("howOv").classList.add("show"); };
$("tutorialBtn").onclick = () => { renderStaticText(); $("howOv").classList.add("show"); };
$("howClose").onclick = () => $("howOv").classList.remove("show");
$("muteBtn").onclick = () => {
  Sound.ensure();
  $("muteBtn").textContent = Sound.toggleMute() ? "🔇" : "🔊";
};
$("langBtn").onclick = () => {
  LANG = LANG === "en" ? "zh" : "en";
  renderStaticText(); renderDiffRow();
  if (game) renderAll(game);
};
document.addEventListener("keydown", (e) => {
  if (!game || game.over || game.awaitingBlessing) return;
  if ($("titleOv").classList.contains("show")) return;
  const n = Number(e.key);
  if (n >= 1 && n <= 5) playCard(n - 1, e.shiftKey ? "soothe" : "cast");
  else if (e.key === " ") { e.preventDefault(); if (game.endTurn()) afterAction(); }
  else if (e.key === "u" || e.key === "U") { if (game.undo()) renderAll(game); }
  else if (e.key === "m" || e.key === "M") $("muteBtn").click();
});
// Idle preview behind the title screen so the table is never blank.
game = new Engine(20261218, difficulty);
renderStaticText(); renderDiffRow(); renderAll(game);
setLog(t("opening"));
