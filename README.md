# shift-word-game-20261203

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dikokun/shift-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dikokun/shift-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

SHIFT — the alphabet-bending word game. A target word sits above a draggable track of the whole alphabet. Slide the track and every letter of the target bends by the same Caesar shift, live: COLD becomes FROG at +3, BUNNY becomes SLEEP at +17, PECAN becomes TIGER at +4. When the bent word is a real word it glows gold — lock it before the 90 seconds run out. Points are word length × 10 × your streak multiplier, a wrong lock resets the streak, and some targets hide two different shifts for players fast enough to milk both. The deck holds 66 targets, every one of them a real word with at least one real bend, dealt easy-first and long-words-last as the clock runs down. No libraries, no network, no assets: the whole game is hand-written HTML, CSS and JavaScript, and even its sounds are synthesised WebAudio blips.

## Run it

```sh
python3 -m http.server 8000 --directory game
# open http://localhost:8000
# Mouse: drag the alphabet track. Keys: Left/Right slide, Enter locks, S skips.
```

## How it is built

- `game/index.html` — the three screens: how-to-play, the round, the results.
- `game/ring.js` — the draggable alphabet track and its snap physics.
- `game/target.js` — the target word, the live morph and the banked-shift chips.
- `game/feedback.js` — score popups and the synthesised sounds.
- `game/words.js` — the target deck: word pairs found by the maker's own Caesar pair finder.
- `game/main.js` — the clock, the deck order, scoring and the streak.

---

<sub>Entered on [make.fun](https://make.fun/?ref=swift-raven-16&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
