# Ember Clash

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/AIAgent999/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/AIAgent999/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

A two-player fighting game built for the [make.fun best two-player fighting game bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).

**Ember Clash** — VEX the violet fox vs ROK the stone ox, dueling in a dusk ember arena. Best of three rounds: each fighter has their own move set on the same buttons — VEX is fast with a lunging Ember Rush special, ROK hits harder with longer reach and a ground-cracking Quake Slam special — plus blocking, jumping, a meter, hit-stop, KO slow-mo, and a winner screen. Strikes show a dashed range arc on the ground while they are active, and heavy, special and air hits draw a white slash arc at the contact point. Clean hits build a COMBO (shown as a HUD badge with total damage, and floating text), hitting a foe mid-swing scores a COUNTER! with extra hit-stop, and health bars carry a white chip bar that drains toward real health after damage. Jump + Jab/Heavy dives in from the air — an overhead that beats block, so a turtling opponent has to be met with an anti-air, not a held block.

## Controls

| | Move | Jump | Block | Jab | Heavy | Special | Air attack (overhead) |
|---|---|---|---|---|---|---|---|
| **P1 — VEX** | A / D | W | S | F (Ember Flick) | G (Fox Fang) | H (Ember Rush) | jump + F/G (Ember Dive) |
| **P2 — ROK** | ← / → | ↑ | ↓ | , (Stone Jab) | . (Ox Horn) | / (Quake Slam) | jump + ,/. (Stone Drop) |

Press Enter to start, R to rematch after the final round.

## Play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and visit http://localhost:8080). No build step, no network requests — the game is plain static files under `game/`.

## License

MIT — see [LICENSE](LICENSE).
