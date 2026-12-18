# 末班车广播 Last Train Broadcast

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
![rank](https://make.fun/badge/best-card-game-20261218-0000/lisi359/last-train-broadcast/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/lisi359/last-train-broadcast/reward.svg)

Entry for [Make the best card game on make.fun](https://make.fun/bounty/best-card-game-20261218-0000).
Original dual-faced card game for make.fun best-card-game-20261218-0000.
You are the announcer on the last metro train. Each of 14 cards is dual-faced:
play the Broadcast face for energy, or spend energy on the Soothe face to calm
the emotion monster riding with you. Alternate faces to build Resonance
(every 3rd link soothes +3), read the monster's Intent a turn ahead and
counter it by soothing 9+ in a turn, and pick 1 of 3 blessings between stops.
Clear 3 stations (Anxiety 44 / Fatigue 54 / Loneliness 72) before your Calm
runs out. Three difficulties, English/中文 toggle, synthesised WebAudio sound,
keyboard play (1–5 / Shift+1–5 / Space / U / M), undo, star-rated ending.
~5 minutes per run. Balance checked with a greedy bot over 3,000 seeds per
difficulty (Cozy 99.9% / Normal 90% / Last-Minute 57.5% bot win rate).
Open game/index.html in desktop Chrome; fully offline, no dependencies.
Source split by job: game/js/cards.js (data), engine.js (pure logic),
audio.js (sound), ui.js (rendering + bilingual text), main.js (boot + input).
Run dossier check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
