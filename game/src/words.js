// LEXICON LAB — the word list, written by the game's author in this session.
// About four hundred common English words, 3 to 7 letters long. The reactor
// never shows this list: at runtime it only counts the words that can be built
// from the current core letters, so the hidden set shifts with every mutation.

export const WORDS = [
  // 3 letters
  'act', 'age', 'aid', 'aim', 'air', 'ale', 'all', 'and', 'ant', 'ape',
  'arc', 'are', 'arm', 'art', 'ash', 'ask', 'ate', 'bad', 'bag', 'ban',
  'bar', 'bat', 'bay', 'bed', 'bee', 'beg', 'bet', 'bid', 'big', 'bin',
  'bit', 'bow', 'box', 'boy', 'bug', 'bun', 'bus', 'but', 'buy', 'cab',
  'can', 'cap', 'car', 'cat', 'cod', 'cog', 'cop', 'cow', 'cry', 'cup',
  'cut', 'dad', 'dam', 'day', 'den', 'dew', 'did', 'die', 'dig', 'dim',
  'dip', 'dog', 'dot', 'dry', 'due', 'ear', 'eat', 'eel', 'egg', 'elf',
  'elm', 'end', 'era', 'eye', 'fan', 'far', 'fat', 'fed', 'fee', 'few',
  'fig', 'fin', 'fir', 'fit', 'fix', 'flu', 'fly', 'fog', 'for', 'fun',
  'fur', 'gap', 'gas', 'gem', 'get', 'gig', 'gin', 'god', 'got', 'gum',
  'gun', 'gut', 'guy', 'ham', 'has', 'hat', 'hay', 'hen', 'her', 'hey',
  'hid', 'him', 'hip', 'his', 'hit', 'hog', 'hop', 'hot', 'how', 'hub',
  'hug', 'hum', 'hut', 'ice', 'ill', 'ink', 'inn', 'ion', 'jam', 'jan',
  'jar', 'jaw', 'jet', 'job', 'joy', 'jug', 'keg', 'key', 'kid', 'kin',
  'kit', 'lab', 'lad', 'lag', 'lap', 'law', 'lay', 'leg', 'let', 'lid',
  'lie', 'lip', 'lit', 'log', 'lot', 'low', 'mad', 'man', 'map', 'mat',
  'may', 'men', 'met', 'mix', 'mom', 'mud', 'mug', 'nap', 'net', 'new',
  'nod', 'nor', 'not', 'now', 'nut', 'oak', 'oar', 'odd', 'off', 'oil',
  'old', 'one', 'opt', 'orb', 'ore', 'our', 'out', 'owe', 'owl', 'own',
  'pad', 'pal', 'pan', 'pat', 'paw', 'pay', 'pea', 'pen', 'per', 'pet',
  'pie', 'pig', 'pin', 'pit', 'ply', 'pod', 'pop', 'pot', 'pro', 'put',
  'rag', 'ram', 'ran', 'rat', 'raw', 'ray', 'red', 'rib', 'rid', 'rig',
  'rim', 'rip', 'rob', 'rod', 'rot', 'row', 'rub', 'rug', 'rum', 'run',
  'sad', 'sag', 'sap', 'saw', 'say', 'sea', 'see', 'set', 'sew', 'sex',
  'she', 'shy', 'sin', 'sir', 'sit', 'six', 'ski', 'sky', 'sly', 'sob',
  'son', 'sow', 'soy', 'spa', 'spy', 'sub', 'sun', 'tab', 'tag', 'tan',
  'tap', 'tar', 'tax', 'tea', 'ten', 'the', 'tie', 'tin', 'tip', 'toe',
  'ton', 'too', 'top', 'tow', 'toy', 'try', 'tub', 'tug', 'two', 'use',
  'van', 'vet', 'via', 'wet', 'win', 'wit',
  // 4 letters
  'acre', 'aged', 'apes', 'arts', 'care', 'cart', 'case', 'cast', 'cats', 'coat',
  'core', 'cost', 'dare', 'dear', 'dens', 'dine', 'does', 'dose', 'dots', 'drag',
  'dues', 'dust', 'earn', 'east', 'eats', 'fern', 'find', 'fine', 'fire', 'fish',
  'fist', 'gear', 'gift', 'host', 'lane', 'last', 'late', 'lean', 'lens', 'lift',
  'list', 'mass', 'mate', 'meat', 'mess', 'near', 'news', 'pale', 'past', 'plan',
  'race', 'rate', 'read', 'rent', 'rest', 'ride', 'rise', 'rose', 'sale', 'salt',
  'same', 'sand', 'seat', 'send', 'shoe', 'shut', 'side', 'site', 'sort', 'star',
  'stem', 'step', 'stir', 'tale', 'tape', 'team', 'tear', 'term', 'this', 'thus',
  'tire', 'twin', 'used', 'west', 'wine', 'wire', 'wise',
  // 5 letters
  'actor', 'anger', 'asset', 'coast', 'fight', 'grade', 'grand', 'house', 'least', 'light',
  'panel', 'plane', 'plant', 'plate', 'range', 'react', 'scare', 'score', 'shift', 'shout',
  'sight', 'smart', 'south', 'stare', 'steal', 'steam', 'store', 'those', 'trace', 'write',
  // 6 letters
  'danger', 'flight', 'friend', 'garden', 'master', 'planet', 'slight', 'stream', 'winter',
  // 7 letters
  'coaster', 'flights', 'friends', 'gardens', 'masters', 'planets', 'shouted', 'winters',
];



// Words longer than 3 letters that are also in the list are kept; the list is
// intentionally broad so the reactor's hidden set is the interesting subset.

/** Count how many times each letter appears in `letters`. */
export function letterCounts(letters) {
  const counts = {};
  for (const letter of letters) counts[letter] = (counts[letter] ?? 0) + 1;
  return counts;
}

/** True when `word` can be built from `letters`, each letter used at most as often as it appears. */
export function canForm(word, letters) {
  const counts = letterCounts(letters);
  for (const letter of word.toUpperCase()) {
    if (!counts[letter]) return false;
    counts[letter] -= 1;
  }
  return true;
}

/** Every word in the list that can be built from `letters`, longest first. */
export function findValid(words, letters) {
  const upper = letters.toUpperCase();
  return words
    .filter((word) => word.length >= 3 && canForm(word, upper))
    .sort((a, b) => b.length - a.length || a.localeCompare(b));
}

/** The longest valid word in the current set: the reactor's gold word. */
export function goldWord(words, letters) {
  const valid = findValid(words, letters);
  return valid.length > 0 ? valid[0] : null;
}
