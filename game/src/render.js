// LEXICON LAB — render: everything the player sees, as DOM and CSS.
// The game is DOM, not canvas, so every letter, word and line of feedback stays
// sharp when the screenshots shrink. draw() rebuilds the stage from the reactor
// state; it is called on every keystroke, click and timer tick.
import { CORE_SIZE, MIN_WORD, ROUND_SECONDS, ROUNDS_PER_GAME, SPARKS_PER_ROUND } from './config.js';
import { WORDS } from './words.js';

export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** Escape text the player typed before it reaches the page. */
function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function mmss(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function createRenderer(root, reactor) {
  const state = reactor.state;

  function sparksRow() {
    let out = '';
    for (let i = 0; i < SPARKS_PER_ROUND; i += 1) {
      out += i < state.sparks ? '<span class="spark on">⚡</span>' : '<span class="spark off">⚡</span>';
    }
    return out;
  }

  function coreTiles() {
    return state.core.map((letter) => {
      const used = (state.typed.match(new RegExp(letter, 'g')) ?? []).length;
      const spare = state.core.filter((l) => l === letter).length - used;
      const catalyst = letter === state.catalyst ? ' catalyst' : '';
      const dim = spare <= 0 ? ' used' : '';
      return `<button class="tile${catalyst}${dim}" data-letter="${letter}" aria-label="letter ${letter}">${letter}</button>`;
    }).join('');
  }

  function typedSlots() {
    let out = '';
    for (let i = 0; i < CORE_SIZE; i += 1) {
      const letter = state.typed[i] ?? '';
      out += `<span class="slot${letter ? ' filled' : ''}">${letter}</span>`;
    }
    return out;
  }

  function reactionList() {
    const counts = reactor.hiddenCounts();
    const lengths = [3, 4, 5, 6, 7];
    const rows = lengths.map((len) => {
      const hidden = counts[len] ?? 0;
      const found = state.found.filter((w) => w.length === len);
      const total = hidden + found.length;
      if (total === 0) return '';
      const words = found.map((w) => `<span class="found-word">${w.toUpperCase()}</span>`).join(' ');
      const blanks = Array.from({ length: hidden }, () => '<span class="hidden-word">????</span>').join(' ');
      return `<div class="len-row"><div class="len-head"><b>${len} letters</b><span>${found.length}/${total} found</span></div><div class="len-words">${words} ${blanks}</div></div>`;
    }).join('');
    return rows || '<p class="dim">No hidden words in this core.</p>';
  }

  function mutationBanner() {
    if (!state.mutation) return '';
    return `<div class="mutation">⚗ MUTATION: ${state.mutation.from} → ${state.mutation.to}! The core shifted — the hidden words just changed.</div>`;
  }

  function howtoScreen() {
    return `<section class="overlay">
      <div class="card howto">
        <p class="kicker">A WORD GAME WITH A REACTOR THAT FIGHTS BACK</p>
        <h1>LEXICON LAB</h1>
        <p class="tagline">the word reactor — brew words from 7 core letters before the core mutates.</p>
        <div class="rules">
          <div><b>1 · BREW WORDS</b><span>Type words of ${MIN_WORD}–7 letters using only the glowing core letters. Every real word you find reacts: +points, streak up.</span></div>
          <div><b>2 · THE CORE MUTATES</b><span>After every 3 correct words one core letter MUTATES into a new letter and the hidden word list is rebuilt on the spot. Adapt or stall.</span></div>
          <div><b>3 · CATALYST = DOUBLE</b><span>The gold letter is the round's catalyst — any word using it scores DOUBLE. The ★ GOLD WORD (longest hidden word) pays a +50 bonus.</span></div>
          <div><b>4 · DON'T BLOW THE SPARKS</b><span>A wrong word costs 1 spark. ${SPARKS_PER_ROUND} sparks per round. ${ROUNDS_PER_GAME} rounds of ${ROUND_SECONDS} seconds each — find every hidden word or run the clock out.</span></div>
        </div>
        <div class="controls"><b>CONTROLS</b><span>Type letters · <b>Enter</b> submit · <b>Backspace</b> delete · <b>Esc</b> clear · or click the core tiles and SUBMIT with the mouse.</span></div>
        <button class="big-btn" data-action="start">▶ &nbsp;START THE REACTOR</button>
        <p class="fine">No install, no network, no account. ${WORDS.length} words in the reactor's own list. Best title: Word Alchemist.</p>
      </div>
    </section>`;
  }

  function endScreen() {
    const rounds = state.roundScores.map((r) => `<div class="round-line"><span>Round ${r.round} — ${esc(r.reason)}</span><b>${r.score} pts</b></div>`).join('');
    return `<section class="overlay">
      <div class="card end">
        <p class="kicker">REACTION COMPLETE</p>
        <h1>${esc(state.title.toUpperCase())}</h1>
        <p class="tagline">The reactor cools. Here is what you brewed.</p>
        <div class="final-score">${state.totalScore}<span>POINTS</span></div>
        <div class="stats">
          <div><b>${state.correct}</b><span>words found</span></div>
          <div><b>${reactor.accuracy()}%</b><span>accuracy</span></div>
          <div><b>${state.bestStreak}</b><span>best streak</span></div>
          <div><b>${state.mutationCount}</b><span>mutations survived</span></div>
          <div><b>${state.bestWord ? state.bestWord.toUpperCase() : '—'}</b><span>best word · ${state.bestWordPoints} pts</span></div>
        </div>
        <div class="rounds">${rounds}</div>
        <button class="big-btn" data-action="restart">↻ &nbsp;RUN IT AGAIN</button>
        <p class="fine">Press Enter or click to play again.</p>
      </div>
    </section>`;
  }

  function playScreen() {
    const lowTime = state.timeLeft <= 15 ? ' low' : '';
    return `<header class="hud">
      <div class="brand">⚗ LEXICON LAB</div>
      <div class="hud-stat"><span>ROUND</span><b>${state.round} / ${ROUNDS_PER_GAME}</b></div>
      <div class="hud-stat"><span>TIME</span><b class="time${lowTime}">${mmss(state.timeLeft)}</b></div>
      <div class="hud-stat"><span>SCORE</span><b>${state.roundScore}</b><i>total ${state.totalScore + state.roundScore}</i></div>
      <div class="hud-stat"><span>SPARKS</span><b>${sparksRow()}</b></div>
      <div class="hud-stat"><span>STREAK</span><b>×${state.streak}</b></div>
    </header>
    <main class="board">
      <section class="left">
        <div class="core-label">REACTOR CORE — click a tile or type</div>
        <div class="core">${coreTiles()}</div>
        <div class="catalyst-line">★ CATALYST: <b class="gold-letter">${state.catalyst}</b> — words using it score <b>DOUBLE</b> &nbsp;·&nbsp; ★ GOLD WORD: <b>${state.gold ? state.gold.length : '—'} letters</b> (+50)</div>
        ${mutationBanner()}
        <div class="typed">${typedSlots()}</div>
        <div class="actions">
          <button class="btn submit" data-action="submit">SUBMIT ⏎</button>
          <button class="btn" data-action="clear">CLEAR ⎋</button>
        </div>
        <div class="feedback ${state.feedbackKind}">${state.feedback ? esc(state.feedback) : 'Type a word from the core letters and press Enter.'}</div>
      </section>
      <aside class="right">
        <div class="list-label">REACTION LIST — hidden words in this core</div>
        ${reactionList()}
      </aside>
    </main>`;
  }

  function draw() {
    root.innerHTML = state.screen === SCREEN_HOWTO
      ? howtoScreen()
      : state.screen === SCREEN_END
        ? endScreen()
        : playScreen();
  }

  return { draw };
}
