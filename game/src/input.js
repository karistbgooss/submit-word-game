// LEXICON LAB — input: keyboard and mouse, nothing else.
// Typing letters builds the current word, Enter submits it, Backspace deletes
// one letter, Escape clears it. Clicking a core tile types that letter;
// clicking SUBMIT or CLEAR does what the buttons say.
export const ACTION_CONFIRM = 1;
export const ACTION_START = 2;

export function createInput(reactor, render) {
  const state = reactor.state;
  let confirmQueued = false;
  let startQueued = false;

  /** Type one letter into the current word, if the core still has it spare. */
  function typeLetter(letter) {
    if (state.screen !== 'play') return;
    const upper = letter.toUpperCase();
    if (!/^[A-Z]$/.test(upper)) return;
    const counts = {};
    for (const coreLetter of state.core) counts[coreLetter] = (counts[coreLetter] ?? 0) + 1;
    for (const typedLetter of state.typed) counts[typedLetter] -= 1;
    if (!(counts[upper] > 0)) return;
    state.typed += upper;
    render.draw();
  }

  function backspace() {
    if (state.screen !== 'play') return;
    state.typed = state.typed.slice(0, -1);
    render.draw();
  }

  function clearTyped() {
    if (state.screen !== 'play') return;
    state.typed = '';
    render.draw();
  }

  function submit() {
    if (state.screen !== 'play' || state.typed.length === 0) return;
    reactor.submitWord(state.typed);
    state.typed = '';
    render.draw();
  }

  function onKeyDown(event) {
    if (event.key === 'Enter') {
      if (state.screen === 'howto' || state.screen === 'end') startQueued = true;
      else confirmQueued = true;
      event.preventDefault();
      return;
    }
    if (state.screen !== 'play') return;
    if (event.key === 'Backspace') {
      backspace();
      event.preventDefault();
    } else if (event.key === 'Escape') {
      clearTyped();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      typeLetter(event.key);
    }
  }

  function onTileClick(event) {
    const tile = event.target.closest('[data-letter]');
    if (tile) typeLetter(tile.dataset.letter);
  }

  function onButtonClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'submit') submit();
    else if (action === 'clear') clearTyped();
    else if (action === 'start') startQueued = true;
    else if (action === 'restart') startQueued = true;
  }

  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('click', onTileClick);
  document.addEventListener('click', onButtonClick);

  /** Actions queued since the last read, as a bitmask the loop consumes. */
  function takeActions() {
    let actions = 0;
    if (confirmQueued) actions |= ACTION_CONFIRM;
    if (startQueued) actions |= ACTION_START;
    confirmQueued = false;
    startQueued = false;
    return actions;
  }

  return { typeLetter, backspace, clearTyped, submit, takeActions };
}
