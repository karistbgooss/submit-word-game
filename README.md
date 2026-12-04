[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/karistbgooss/submit-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/karistbgooss/submit-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# LEXICON LAB — the word reactor

A small, complete, original word game. You run a word reactor: each round the
core holds 7 letters and hides a list of words that can be built from them.
Type words from the core letters to make them react, score points and build a
streak.

## The twist: the reactor is unstable

After every 3 correct words, one core letter **MUTATES** into a new letter and
the hidden word list is rebuilt on the spot. The puzzle shifts mid-round — a
gold word can change, a plan can break, and you have to adapt. No commercial
anagram game does this.

## Rules

- **Brew words**: type words of 3–7 letters using only the glowing core
  letters. Every real word you find reacts: +10 points per letter, plus a
  streak bonus.
- **Catalyst**: each round has one gold catalyst letter. Any word using it
  scores **double**. The ★ GOLD WORD (the longest hidden word) pays a +50
  bonus.
- **Sparks**: a wrong word costs 1 spark. 3 sparks per round.
- **Rounds**: 3 rounds of 90 seconds each. A round ends when the timer runs
  out, every hidden word is found, or the sparks run out.
- **End**: total score, best word, accuracy, best streak, mutations survived,
  and a title — Novice Brewer, Word Mixer, Reaction Master, Word Alchemist.

## Controls

- Keyboard: type letters, **Enter** submit, **Backspace** delete, **Esc** clear.
- Mouse: click core tiles to type, click SUBMIT / CLEAR.
- **Enter** or click the button to start / play again.

## Tech

- Static browser game, DOM + CSS (no canvas), no external assets, no network.
- 420 common English words in the reactor's own list (`game/src/words.js`),
  written for this game; the hidden set is computed at runtime from the
  current core letters.
- Source is split by job: `config.js` (tuning), `words.js` (word list +
  validation), `reactor.js` (state + rules), `input.js` (keyboard + mouse),
  `render.js` (DOM), `main.js` (boot + loop), `shots.js` (screenshot scenes).

## Play locally

```sh
node serve.ts
# open http://localhost:8080
```

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game in a browser:
`1-start.jpg` (how-to), `2-play.jpg` (a round mid-mutation, catalyst
glowing), `3-end.jpg` (final score and title).
