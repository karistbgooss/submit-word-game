// LEXICON LAB — boot and the one loop.
// The game moves between three screens: how-to, play and end. The loop ticks
// the round timer once a second and redraws; typing is handled by input.js.
//
// ?seed=N fixes the core sets, catalyst and mutations. ?shot=start|play|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { ACTION_CONFIRM, ACTION_START, createInput } from './input.js';
import { createReactor } from './reactor.js';
import { createRenderer, SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const root = document.getElementById('app');
const status = document.getElementById('status');
const reactor = createReactor(seed);
const render = createRenderer(root, reactor);

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, reactor);
  let painted = 0;
  function paint() {
    render.draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
  announce(`Lexicon Lab — ${scene}.`);
}

function runGame() {
  const input = createInput(reactor, render);
  let lastTick = performance.now();

  function startGame() {
    reactor.startGame();
    render.draw();
    announce(`Round 1. ${reactor.state.core.join(' ')}. Find the hidden words.`);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const actions = input.takeActions();
    if (actions & ACTION_START && (reactor.state.screen === SCREEN_HOWTO || reactor.state.screen === SCREEN_END)) {
      startGame();
    }
    if (actions & ACTION_CONFIRM && reactor.state.screen === SCREEN_PLAY) {
      input.submit();
    }
    if (reactor.state.screen === SCREEN_PLAY) {
      if (now - lastTick >= 1000) {
        const before = reactor.state.round;
        reactor.tick(Math.floor((now - lastTick) / 1000));
        lastTick = now;
        render.draw();
        if (reactor.state.screen === SCREEN_END) {
          announce(`Game over. ${reactor.state.totalScore} points. ${reactor.state.title}.`);
        } else if (reactor.state.round !== before) {
          announce(`Round ${reactor.state.round}. Core ${reactor.state.core.join(' ')}.`);
        }
      }
    } else {
      lastTick = now;
    }
  }

  document.addEventListener('visibilitychange', () => {
    lastTick = performance.now();
  });

  render.draw();
  announce('Lexicon Lab. Press Enter or click Start the Reactor to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
