// LEXICON LAB — the word reactor: every tuning number in one place.
// A round lasts 90 seconds or until every hidden word is found or the sparks run out.
// A game is 3 rounds. After every 3 correct words one core letter MUTATES.
export const ROUND_SECONDS = 90;
export const ROUNDS_PER_GAME = 3;
export const SPARKS_PER_ROUND = 3;
export const MUTATION_EVERY = 3;
export const CORE_SIZE = 7;
export const MIN_WORD = 3;
export const MAX_WORD = 7;

// Scoring: a word earns length x 10, doubled when it uses the round's catalyst
// letter, plus a streak bonus of 5 per correct word already in the streak.
export const POINTS_PER_LETTER = 10;
export const CATALYST_MULTIPLIER = 2;
export const STREAK_BONUS = 5;
export const GOLD_WORD_BONUS = 50;

// The core-letter sets a round can start from. Each set is 7 distinct letters
// chosen so the reactor holds a healthy hidden-word list in every round.
export const CORE_SETS = [
  'MASTERS',
  'PLANETS',
  'COASTER',
  'GARDENS',
  'SHOUTED',
  'FLIGHTS',
  'FRIENDS',
  'WINTERS',
];

// Letters a mutation can turn a core letter into. Vowels and common consonants
// only, so the reactor never mutates into a dead set of letters.
export const MUTATION_POOL = 'AEIOUNRSTLCDMPGHBF';

// End-of-game titles by total score.
export const TITLES = [
  { min: 0, name: 'Novice Brewer' },
  { min: 300, name: 'Word Mixer' },
  { min: 600, name: 'Reaction Master' },
  { min: 900, name: 'Word Alchemist' },
];

export const COLORS = {
  background: '#0d1526',
  panel: '#16223a',
  panelEdge: '#2b3d63',
  ink: '#eef3ff',
  dim: '#9db1d6',
  accent: '#58e6c8',
  gold: '#ffc94d',
  good: '#5ee87a',
  bad: '#ff6b6b',
  core: '#22345c',
  coreEdge: '#4d6db3',
};

// The fixed logical stage the renderer lays out for; screenshots are 1280x720.
export const STAGE = { width: 1280, height: 720 };
