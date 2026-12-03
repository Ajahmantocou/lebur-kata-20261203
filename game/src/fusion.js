// The game's rules and state, with no drawing and no browser in it: the deck, the
// hand, the two-card selection, fusing, the combo chain, the timer, the discovery
// book and the score. A fusion is a pure question to words.js; this file only
// decides what a right or wrong answer does to the round.
import { BASE_WORDS, FUSION_COUNT, findFusion } from './words.js';
import { BURST_SECONDS, COMBO_CAP, HAND_SIZE, ROUND_SECONDS } from './config.js';

export const FEEDBACK = {
  pickTwo: 'Pilih dua kartu, lalu tekan LEBUR.',
  notFused: 'Belum menyatu — coba pasangan lain.',
  alreadyFound: 'Sudah ada di buku penemuan.',
  fused: 'Penemuan baru!',
};

/** Shuffle a copy of `items` with the game's own seeded random. */
function shuffled(items, random) {
  const copy = items.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const held = copy[index];
    copy[index] = copy[other];
    copy[other] = held;
  }
  return copy;
}

export function createGame(random) {
  const state = {
    hand: [],
    deck: [],
    discard: [],
    selected: [],
    discoveries: [],
    score: 0,
    combo: 0,
    timeLeft: ROUND_SECONDS,
    over: false,
    feedback: FEEDBACK.pickTwo,
    /** The fusion burst on screen, or null: { fusion, points, age }. */
    burst: null,
  };

  function drawCards(count) {
    for (let n = 0; n < count; n += 1) {
      if (state.deck.length === 0) {
        if (state.discard.length === 0) return;
        state.deck = shuffled(state.discard, random);
        state.discard = [];
      }
      state.hand.push(state.deck.pop());
    }
  }

  function reset() {
    state.deck = shuffled(BASE_WORDS, random);
    state.discard = [];
    state.hand = [];
    state.selected = [];
    state.discoveries = [];
    state.score = 0;
    state.combo = 0;
    state.timeLeft = ROUND_SECONDS;
    state.over = false;
    state.feedback = FEEDBACK.pickTwo;
    state.burst = null;
    drawCards(HAND_SIZE);
  }

  /** Toggle a hand card in or out of the two-card selection. */
  function selectCard(index) {
    if (state.over || index < 0 || index >= state.hand.length) return;
    const at = state.selected.indexOf(index);
    if (at !== -1) {
      state.selected.splice(at, 1);
      return;
    }
    if (state.selected.length === 2) state.selected.shift();
    state.selected.push(index);
  }

  function isDiscovered(result) {
    return state.discoveries.some((found) => found.result === result);
  }

  /** Fuse the two selected cards. Returns the fusion on success, else null. */
  function fuse() {
    if (state.over) return null;
    if (state.selected.length !== 2) {
      state.feedback = FEEDBACK.pickTwo;
      return null;
    }
    const first = state.hand[state.selected[0]];
    const second = state.hand[state.selected[1]];
    const fusion = findFusion(first, second);
    if (fusion === null) {
      state.combo = 0;
      state.feedback = FEEDBACK.notFused;
      state.selected = [];
      return null;
    }
    if (isDiscovered(fusion.result)) {
      state.feedback = FEEDBACK.alreadyFound;
      state.selected = [];
      return null;
    }
    const multiplier = Math.min(1 + state.combo, COMBO_CAP);
    const points = fusion.points * multiplier;
    state.score += points;
    state.combo += 1;
    state.discoveries.push(fusion);
    state.feedback = FEEDBACK.fused;
    state.burst = { fusion, points, age: 0 };
    const used = state.selected.slice().sort((a, b) => b - a);
    for (const index of used) state.discard.push(state.hand.splice(index, 1)[0]);
    state.selected = [];
    drawCards(used.length);
    return fusion;
  }

  /** One fixed step: the clock and the burst's age. */
  function tick(dt) {
    if (state.over) return;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.burst !== null) {
      state.burst.age += dt;
      if (state.burst.age >= BURST_SECONDS) state.burst = null;
    }
    // A 1/60 s step is not exact in binary, so the clock can sit a hair above
    // zero after exactly 120 seconds of steps; anything under a millisecond is zero.
    if (state.timeLeft <= 0.001) {
      state.timeLeft = 0;
      state.over = true;
      state.selected = [];
    }
  }

  reset();
  return {
    state,
    reset,
    selectCard,
    fuse,
    tick,
    isDiscovered,
    fusionCount: FUSION_COUNT,
  };
}
