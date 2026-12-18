# 末班车广播 Last Train Broadcast

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
![rank](https://make.fun/badge/best-card-game-20261218-0000/lisi359/last-train-broadcast/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/lisi359/last-train-broadcast/reward.svg)

Entry for [Make the best card game on make.fun](https://make.fun/bounty/best-card-game-20261218-0000).

**Every monster on this train is just someone who missed their stop.**

A roguelike deckbuilder on the last metro train. You are the announcer;
six stops, six emotion monsters, one deck of **32 dual-faced cards**.
Every card has two faces: **♥ Soothe** spends Energy to damage/status the
monster, **📻 Cast** is (usually) free — Energy, Block, Draw. Alternating
faces builds **Resonance** (every 3rd link bursts for 8); the same face
three times feeds **Static** (+1 enemy Strength), so every play is a real choice.

- **Passengers**: soothe a monster and its human self boards your carriage.
  Cards matching a passenger's suit hit harder and build **Bond** — fill it
  and the whole carriage cheers (heal + draw). You finish the run with a
  carriage full of people you helped.
- **A quest every stop** (resonance ×2, echo total, block total, alternate
  faces, swift soothe, bond plays) with instant payouts, plus **story
  events** between stops — a forgotten umbrella, a glowing vending machine,
  a busker, a quiet carriage — each a real trade-off.
- **Deckbuilding run**: draft 1 of 3 cards after each stop (or upgrade /
  heal), collect **10 relics**, choose the safe route or the **Elite**
  (Rush-Hour Wrath) for a guaranteed relic.
- **Adaptive enemy AI**, honestly telegraphed: it pierces big Block,
  cleanses heavy Echo, interrupts your Resonance, heavies low Calm, and
  the boss **Loneliness kills the lights** below half HP (Static blocks
  your Cast Energy).
- **Status engine**: Echo (ticks after the enemy acts, ignores its Block),
  Vulnerable (+50% Soothe), Weak, Power, multi-hits, Exhaust.
- **Juice**: hand-drawn SVG monsters that change mood, floating damage,
  screen shake, particles, card fan with rarity frames, route map,
  synthesised WebAudio (chimes, pads, static, station bell).
- Guided first run: the Resonance-building face glows, coach line on board.
- 3 difficulties, English/中文 toggle, undo, deck viewer, keyboard play
  (1–9 / Shift+1–9 / Space / U / M), star-rated ending, best score.
- Balance: greedy bot over 800 seeds per difficulty —
  Cozy 97.6% / Normal 82.3% / Last-Minute 63.4% bot win rate (~20–24 turns/run;
  humans who read intents and quests do better).

Open `game/index.html` in desktop Chrome; fully offline, no dependencies.
Source split by job: `game/js/cards.js` (data), `engine.js` (pure logic +
adaptive AI + balance bot), `audio.js` (sound), `ui.js` (rendering + juice),
`main.js` (boot + input).
Run dossier check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
