// LEXICON LAB — the reactor: all game state and rules in one place.
// The reactor holds 7 core letters per round. Every word the player finds must
// be built from those letters, and the hidden word list is recomputed from the
// list in words.js whenever the core changes. After every 3 correct words one
// core letter MUTATES into a new letter, so the puzzle shifts mid-round.
import {
  CATALYST_MULTIPLIER,
  CORE_SETS,
  GOLD_WORD_BONUS,
  MIN_WORD,
  MUTATION_EVERY,
  MUTATION_POOL,
  POINTS_PER_LETTER,
  ROUNDS_PER_GAME,
  ROUND_SECONDS,
  SPARKS_PER_ROUND,
  STREAK_BONUS,
  TITLES,
} from './config.js';
import { canForm, findValid, goldWord, WORDS } from './words.js';

/** A small deterministic generator (mulberry32) so a seed replays the same game. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** The verdicts a submitted word can get. */
export const VERDICT = {
  CORRECT: 'correct',
  DUPLICATE: 'duplicate',
  NOT_FROM_CORE: 'not-from-core',
  NOT_A_WORD: 'not-a-word',
  TOO_SHORT: 'too-short',
};

export function createReactor(seed) {
  const random = createRandom(seed);
  const state = {
    seed,
    screen: 'howto', // howto | play | end
    round: 1,
    timeLeft: ROUND_SECONDS,
    score: 0,
    roundScore: 0,
    totalScore: 0,
    sparks: SPARKS_PER_ROUND,
    streak: 0,
    bestStreak: 0,
    correct: 0,
    wrong: 0,
    correctSinceMutation: 0,
    core: [],
    catalyst: '',
    found: [],
    valid: [],
    gold: null,
    bestWord: null,
    bestWordPoints: 0,
    feedback: '',
    feedbackKind: '',
    mutation: null, // { from, to } shown big while it is fresh
    mutationCount: 0,
    typed: '',
    roundScores: [],
    title: '',
  };

  /** The hidden words for the current core, and the gold (longest) word. */
  function refreshValid() {
    state.valid = findValid(WORDS, state.core.join(''));
    state.gold = goldWord(WORDS, state.core.join(''));
  }

  /** How many hidden words of each length are still unfound. */
  function hiddenCounts() {
    const counts = {};
    for (const word of state.valid) {
      if (!state.found.includes(word)) counts[word.length] = (counts[word.length] ?? 0) + 1;
    }
    return counts;
  }

  function startRound(round) {
    state.round = round;
    state.timeLeft = ROUND_SECONDS;
    state.roundScore = 0;
    state.sparks = SPARKS_PER_ROUND;
    state.streak = 0;
    state.correctSinceMutation = 0;
    state.found = [];
    state.feedback = '';
    state.feedbackKind = '';
    state.mutation = null;
    state.typed = '';
    const set = CORE_SETS[(seed + round * 3) % CORE_SETS.length];
    state.core = set.split('');
    state.catalyst = state.core[Math.floor(random() * state.core.length)];
    refreshValid();
  }

  function startGame() {
    state.score = 0;
    state.totalScore = 0;
    state.correct = 0;
    state.wrong = 0;
    state.bestStreak = 0;
    state.bestWord = null;
    state.bestWordPoints = 0;
    state.mutationCount = 0;
    state.roundScores = [];
    state.screen = 'play';
    startRound(1);
  }

  /** Swap one non-catalyst core letter for a fresh letter and rebuild the hidden list. */
  function mutate() {
    const pool = MUTATION_POOL.split('').filter((letter) => !state.core.includes(letter));
    if (pool.length === 0) return;
    const swappable = state.core
      .map((letter, index) => ({ letter, index }))
      .filter((entry) => entry.letter !== state.catalyst);
    const pick = swappable[Math.floor(random() * swappable.length)];
    const to = pool[Math.floor(random() * pool.length)];
    const from = pick.letter;
    state.core[pick.index] = to;
    state.mutation = { from, to };
    state.mutationCount += 1;
    state.correctSinceMutation = 0;
    refreshValid();
  }

  /** Score one correct word: length x 10, doubled on the catalyst, plus streak. */
  function scoreWord(word) {
    const usesCatalyst = word.toUpperCase().includes(state.catalyst);
    let points = word.length * POINTS_PER_LETTER;
    if (usesCatalyst) points *= CATALYST_MULTIPLIER;
    points += state.streak * STREAK_BONUS;
    if (word === state.gold) points += GOLD_WORD_BONUS;
    return { points, usesCatalyst };
  }

  /** End the current round: bank its score, then open the next round or the end screen. */
  function endRound(reason) {
    state.roundScores.push({ round: state.round, score: state.roundScore, reason });
    state.totalScore += state.roundScore;
    state.score = state.totalScore;
    if (state.round >= ROUNDS_PER_GAME) {
      state.screen = 'end';
      state.title = titleFor(state.totalScore);
    } else {
      startRound(state.round + 1);
    }
  }

  function titleFor(score) {
    let title = TITLES[0].name;
    for (const entry of TITLES) if (score >= entry.min) title = entry.name;
    return title;
  }

  /** Judge one typed word and apply its result. Returns its verdict. */
  function submitWord(raw) {
    const word = raw.trim().toLowerCase();
    if (word.length < MIN_WORD) {
      state.feedback = `"${word.toUpperCase()}" is too short — words need ${MIN_WORD}+ letters.`;
      state.feedbackKind = 'bad';
      return VERDICT.TOO_SHORT;
    }
    if (state.found.includes(word)) {
      state.feedback = `"${word.toUpperCase()}" already found — try another one.`;
      state.feedbackKind = 'bad';
      return VERDICT.DUPLICATE;
    }
    if (!WORDS.includes(word)) {
      return wrongGuess(`"${word.toUpperCase()}" is not in the reactor's word list.`, VERDICT.NOT_A_WORD);
    }
    if (!canForm(word, state.core.join(''))) {
      return wrongGuess(`"${word.toUpperCase()}" can't be built from these core letters.`, VERDICT.NOT_FROM_CORE);
    }
    state.found.push(word);
    state.correct += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const { points, usesCatalyst } = scoreWord(word);
    state.roundScore += points;
    if (points > state.bestWordPoints) {
      state.bestWord = word;
      state.bestWordPoints = points;
    }
    const catalystNote = usesCatalyst ? ' CATALYST x2!' : '';
    const goldNote = word === state.gold ? ' GOLD WORD! +' + GOLD_WORD_BONUS : '';
    state.feedback = `+${points} — "${word.toUpperCase()}" reacts!${catalystNote}${goldNote}`;
    state.feedbackKind = 'good';
    state.correctSinceMutation += 1;
    if (state.correctSinceMutation >= MUTATION_EVERY) mutate();
    if (state.found.length >= state.valid.length) endRound('all words found');
    return VERDICT.CORRECT;
  }

  /** A wrong guess costs one spark; losing the last spark ends the round. */
  function wrongGuess(message, verdict) {
    state.wrong += 1;
    state.streak = 0;
    state.sparks -= 1;
    state.feedback = `${message} Spark lost — ${Math.max(state.sparks, 0)} left.`;
    state.feedbackKind = 'bad';
    if (state.sparks <= 0) endRound('sparks out');
    return verdict;
  }

  /** One second of round time; the round ends when the timer hits zero. */
  function tick(seconds) {
    if (state.screen !== 'play') return;
    state.timeLeft = Math.max(0, state.timeLeft - seconds);
    if (state.timeLeft <= 0) endRound('time up');
  }

  function accuracy() {
    const total = state.correct + state.wrong;
    return total === 0 ? 100 : Math.round((state.correct / total) * 100);
  }

  return {
    state,
    startGame,
    startRound,
    submitWord,
    mutate,
    tick,
    hiddenCounts,
    accuracy,
    titleFor,
  };
}
