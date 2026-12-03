// Boot and the one loop: input is read every frame, the game advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between three screens: title, play and game over.
//
// ?seed=N fixes the dealt hand. ?shot=start|play|fusion|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame } from './fusion.js';
import { ACTION_FUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
const total = game.fusionCount;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, scene.screen, scene.best, total);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const offsetX = (rect.width - 1280 * scale) / 2;
    const offsetY = (rect.height - 720 * scale) / 2;
    return { x: (clientX - rect.left - offsetX) / scale, y: (clientY - rect.top - offsetY) / scale };
  });
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each fusion.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    game.reset();
    screen = SCREEN_PLAY;
    announce('Bermain. Pilih dua kartu, lalu lebur.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (game.state.score > best) {
      best = game.state.score;
      saveBest(best);
    }
    announce(`Waktu habis. Skor ${game.state.score}. ${game.state.discoveries.length} penemuan. Terbaik ${best}.`);
  }

  function handleClicks() {
    const click = input.takeClick();
    if (click === null) return;
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      startGame();
      return;
    }
    if (click.card !== undefined) {
      game.selectCard(click.card);
      audio.select();
    } else if (click.fuse) {
      const fused = game.fuse();
      if (fused !== null) {
        audio.fused();
        announce(`Penemuan baru: ${fused.result}. ${fused.meaning}.`);
      } else {
        audio.missed();
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_FUSE && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_FUSE && screen === SCREEN_PLAY) {
      const fused = game.fuse();
      if (fused !== null) {
        audio.fused();
        announce(`Penemuan baru: ${fused.result}. ${fused.meaning}.`);
      } else {
        audio.missed();
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClicks();
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        game.tick(STEP);
        accumulator -= STEP;
        if (game.state.over) endGame();
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game.state, screen, best, total);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      last = performance.now();
      accumulator = 0;
    }
  });

  announce('Lebur Kata. Pilih dua kartu dan lebur menjadi kata baru. Tekan Spasi untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
