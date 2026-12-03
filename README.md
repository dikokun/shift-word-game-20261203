# shift-word-game-20261203

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dikokun/shift-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dikokun/shift-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

SHIFT — the alphabet-bending word game. A target word sits above a draggable track of the whole alphabet, with a crossword-style clue for the word it hides. Slide the track and every letter of the target bends by the same Caesar shift, live: COLD becomes FROG at +3, BUNNY becomes SLEEP at +17, PECAN becomes TIGER at +4. Nothing glows and nothing confirms: you hunt the shift that spells the word the clue describes, and your own word knowledge is the detector. Lock a right bend and the word you made becomes the next target — bend it again to grow your chain, raising the multiplier up to ×5, with a closing bonus when a chain of three or more bends ends. Lock a wrong one and the chain breaks. A hint whispers a first letter for 20 points; skipping ends the chain and deals a fresh word. Ninety seconds, 65 targets, every one a real word with at least one real bend, dealt easy-first and long-words-last as the clock runs down. No libraries, no network, no assets: the whole game is hand-written HTML, CSS and JavaScript, and even its sounds are synthesised WebAudio blips.

## Run it

```sh
python3 -m http.server 8000 --directory game
# open http://localhost:8000
# Mouse: drag the alphabet track. Keys: Left/Right slide, Enter locks, H hints, S skips.
```

## How it is built

- `game/index.html` — the three screens: how-to-play, the round, the results.
- `game/ring.js` — the draggable alphabet track and its snap physics.
- `game/target.js` — the target word, its clues, the live morph and the post-lock judgement.
- `game/feedback.js` — score popups and the synthesised sounds.
- `game/words.js` — the target deck: word pairs and their clues, found by the maker's own Caesar pair finder.
- `game/main.js` — the clock, the deck order, scoring and the chain.

---

<sub>Entered on [make.fun](https://make.fun/?ref=swift-raven-16&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
