# The Gilded Menagerie

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/chouuu12/gilded-menagerie-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/chouuu12/gilded-menagerie-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A beast-keeper card duel for the browser. You are the new keeper of a gilded
menagerie, and four rival keepers hold its keys: Pippa Vale, Brother Ansel,
Madame Silt, and Countess Vey. Beat them in order, drafting a stronger
menagerie after every win.

## How to play

- **Play beasts with Energy.** Click a card in your hand, or press its number
  key (1–8). The blue gem is the Energy cost; the big red number is Power,
  dealt as damage to the rival keeper.
- **Four suits, told by colour and shape:** Fang ▲ (bites and venom),
  Wing ● (draw and energy), Scale ◆ (guard and healing), Antler ■ (heavy
  crowns), plus keeper's Tricks ✦.
- **Chain suits in one turn:** a pair of one suit deals +2 (Pair Bond), a trio
  +5 (Trio Chorus), and showing all four suits deals +8 and draws 2
  (Full Menagerie). The combo tracker above your hand shows what you have shown.
- **Read the intent.** The rival's next move is telegraphed in a red banner —
  a mauling strike, a guard stance, venom, a mend, or a rallying roar — and
  their hand is face up, so every turn is a decision: guard up, race the mend,
  or poison through their guard (venom ignores Guard and ticks every turn).
- **Draft 1 of 3 after each win:** a new beast, a trick, or a permanent relic
  (Brass Bell, Moonwater Flask, Gilded Cage, and friends).
- Win all four duels to become Champion of the Menagerie. Score rewards
  damage, combos, fast wins, and life kept.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Play a card, draft a choice, press buttons |
| Keys 1–8 | Play the card in that hand slot (1–3 drafts) |
| Enter / Space | End turn / confirm |
| Esc | Pause |
| M | Mute |

Difficulty (Gentle / Standard / Fierce) is chosen on the title screen.
All sound is synthesised live with WebAudio; all card art is original
inline SVG painted by the game itself. No network requests, no build step.

## Run it

```sh
node serve.ts            # serves game/ — open the printed localhost address
```

Or serve the `game/` folder with any static file server and open
`game/index.html` in desktop Chrome.

Hand-in check (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot states used for the entry images: `?shot=table`, `?shot=title`,
`?shot=victory`, `?shot=defeat` (seeded, real renders of the game's screens).

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | Page shell: stage, screen root, live status line |
| `game/src/cards.js` | Suits, the 22-card catalogue, illustrated SVG card art, keeper portraits |
| `game/src/state.js` | Rival ladder, relics, difficulties, seeded shuffle, starting a duel |
| `game/src/rules.js` | Suit combos, playing a card, venom, guard, scoring, duel outcome |
| `game/src/ai.js` | Rival intent planning/execution and the face-up rival hand |
| `game/src/render.js` | Every screen: title, table, draft, victory, defeat |
| `game/src/animations.js` | Damage numbers, screen shake, card flight, confetti |
| `game/src/audio.js` | WebAudio synth: snaps, bites, hisses, fanfares |
| `game/src/input.js` | Keyboard/mouse binding and stage fitting |
| `game/src/main.js` | Boot, turn flow, draft flow, seeded screenshot states |
| `game/src/style.css` | Plum-and-gold table, big legible cards, all screen layouts |
| `main.ts` | Hand-in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `serve.ts` | Tiny static server for local play |

MIT licensed — see `LICENSE`.
