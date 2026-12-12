# KAYON — The Shadow Deck

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Rahullpc/best-roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Rahullpc/best-roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder of shadow puppets. You are **Raka of the Brass Strings**, a dalang
performing on a parchment kelir screen lit by a single oil lamp — and the puppets have
started fighting back.

## The one sharp mechanic: the lamp

The lamp burns at five heights — **Ember, Low, Centre, High, Blaze** — and its height sets
the **length of every shadow** on the screen (×3.0 down to ×0.25):

- **🌑 SHADOW cards** grow stronger as the lamp sinks (up to **+6** at Ember).
- **☀️ LIGHT cards** grow stronger as it rises (up to **+6** at Blaze).
- Cards, oils, relics — and **enemy intents** like *DIMS THE LAMP* or *RAISES THE LAMP* —
  all push the lamp around. You are always fighting over the light itself.

The lamp gauge, shadow length and both bonuses are always on screen in combat, next to
telegraphed enemy intents, so every turn is a readable puzzle: dim for your Midnight
Strike, or flare for Sunrise — before the Candle Thief snuffs you out.

## What's inside (all counts are read from the data tables at runtime)

- **48 card designs** — 10-card starter deck (5× String Slash, 4× Kelir Guard, 1× Kayon
  Rising) plus common/uncommon/rare reward pools; every card has an upgraded **+** form,
  Retain/Exhaust keywords, multi-hit, AoE, lamp-shifting and status effects.
- **18 foes** — 12 normal, **3 elites**, **3 bosses** (one per act), each with a named
  intent pattern (attack / block / buff / debuff / Shadow Rot / multi-hit / lamp-shift).
- **16 relics** with real hooks (starting lamp height, retained Block, 4-card drafts…),
  **8 Oils & Incense** consumables, **9 choice events**, **10 statuses** (Vulnerable,
  Weak, Shadow Rot, Strength, Dexterity, Regen, Splinter, Frail, Ritual, Retained Block).
- **3 acts** — The Village Screen, The Drowned Pendopo, The Court of the Last Lamp — each
  a branching map of **6 floors + a Boss Gate** (57 rooms per run): Battle, Elite, Event,
  Pendopo Rest, Night Market shop, Treasure, Boss. Beat **The Last Lamp** to win.
- Full deckbuilding loop: draft 1 of 3 cards (or skip) + gold after battles, relics from
  elites/bosses, shop buying and card removal, rest to heal or upgrade, event choices
  with consequences, 3 Energy / draw 5 / hand cap 10, discard–reshuffle, exhaust pile,
  clickable pile inspection, seeded runs (seed shown on screen), and a final screen with
  seed, floors, deck size, kills and run time.
- Original SVG shadow-puppet art (hero, 18 foe silhouettes, the Kayon tree), parchment
  kelir stage with batik trim, and synthesized gamelan-style WebAudio plucks and gongs.
  No network, no libraries, no external fonts — plain DOM/CSS/SVG + ES modules.

## How to play

- **Mouse:** click a card, then click an enemy if it needs a target (non-target cards play
  immediately). Click **END TURN**, piles to inspect them, oils to burn them.
- **Keyboard:** `1`–`9` play a card · `E` end turn · `H` help · `M` mute · `Esc` close/cancel.

## Run locally

```sh
node serve.ts            # then open http://localhost:8080
node serve.ts --port 8124
```

Screenshot scenes (deterministic): `?shot=cover`, `?shot=combat`, `?shot=map`,
`?shot=reward` — see `shots.json`. Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` + `screenshots/` and writes `dossier.json` via `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — stage, parchment styling, card/combat/map layout
- `game/src/data.js` — `CARD_LIBRARY_48`, `ENEMY_BESTIARY_18`, `RELIC_CABINET_16`,
  `EVENT_SCROLL_9`, `CONSUMABLE_TRAY_8`, `STATUS_LEDGER_10`, `ACT_ATLAS_3`
- `game/src/engine.js` — `ShadowDeckRun`, `LampAndShadow`, `IntentWeaver`,
  `MapOfThreeActs`, `RewardDraft`, effect-op interpreter, zone invariant audit
- `game/src/render.js` — combat stage, hand fan, intent bubbles, act map, reward draft,
  cover, original puppet/Kayon/lamp SVG
- `game/src/audio.js` — gamelan synth · `game/src/main.js` — input + shot scenes

## License

MIT — see [LICENSE](LICENSE). All names, puppets, cards and places are original.
