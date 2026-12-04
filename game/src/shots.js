// LEXICON LAB — the screenshot scenes behind ?shot=start|play|end.
// Each scene plays the real rules forward from a fresh reactor with a
// deterministic autopilot, so the frame is what a short game really looks like
// and the same seed always gives the same frame.
//
// start: the how-to screen over a fresh round 1 core.
// play:  the autopilot finds three real words (a catalyst word, the gold word
//         and one more), which triggers a MUTATION, then starts typing a fourth
//         word — a round in full swing, mid-mutation, catalyst glowing.
// end:   the autopilot plays every round to its end (finding words until the
//         list runs dry, then spending sparks on wrong guesses) and lands on
//         the end screen with the real final score and title.
import { findValid } from './words.js';

const PLAY_TIME_LEFT = 47;

/** The next valid word the reactor has not found yet, preferring one that uses the catalyst. */
function nextWord(reactor) {
  const state = reactor.state;
  const open = findValidWords(reactor).filter((word) => !state.found.includes(word));
  if (open.length === 0) return null;
  const catalystWord = open.find((word) => word.toUpperCase().includes(state.catalyst));
  return catalystWord ?? open[0];
}

function findValidWords(reactor) {
  return reactor.state.valid;
}

/** Submit `word` through the real submit path and return whether it was correct. */
function playWord(reactor, word) {
  return reactor.submitWord(word) === 'correct';
}

/**
 * Set `reactor` to the named scene (start, play or end; any other name is
 * start) and return a short label for the scene.
 */
export function stageShot(name, reactor) {
  const state = reactor.state;
  if (name !== 'play' && name !== 'end') {
    reactor.startGame();
    state.screen = 'howto';
    return 'how-to screen';
  }

  reactor.startGame();
  if (name === 'play') {
    // Three correct words in a row — the third trips the mutation, so the
    // banner is on screen in the shot. Prefer the gold word second so the
    // feedback also shows the +50 gold bonus.
    let correct = 0;
    let guard = 0;
    while (correct < 3 && guard < 20) {
      guard += 1;
      const word = nextWord(reactor);
      if (!word) break;
      if (playWord(reactor, word)) correct += 1;
    }
    // Start typing a fourth word without submitting, so the typed row reads.
    const fourth = nextWord(reactor);
    if (fourth) state.typed = fourth.slice(0, 3).toUpperCase();
    state.timeLeft = PLAY_TIME_LEFT;
    return 'round in progress, just mutated';
  }

  // end: play every round to its end through the real rules.
  let guard = 0;
  while (state.screen === 'play' && guard < 2000) {
    guard += 1;
    const word = nextWord(reactor);
    if (word) playWord(reactor, word);
    else reactor.submitWord('zzz');
  }
  return 'end screen';
}
