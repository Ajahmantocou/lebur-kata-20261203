// Input only: where the pointer is, what was clicked, which keys were pressed.
// It knows the card and button rectangles the renderer draws, and turns raw events
// into the game's verbs — select a card, fuse, start, play again — without knowing
// what any of them does to the score.
import { BOOK, CARD, CRUCIBLE, FIELD, HAND_SIZE } from './config.js';

export const ACTION_FUSE = 1;

const FUSE_BUTTON = { x: CRUCIBLE.x - 90, y: CRUCIBLE.y + CRUCIBLE.radius + 18, width: 180, height: 54 };

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/** The rectangle of hand card `index` in the 1280x720 playfield. */
export function cardRect(index) {
  const rowWidth = HAND_SIZE * CARD.width + (HAND_SIZE - 1) * CARD.gap;
  const x0 = (FIELD.width - rowWidth) / 2;
  return { x: x0 + index * (CARD.width + CARD.gap), y: CARD.y, width: CARD.width, height: CARD.height };
}

export function fuseButtonRect() {
  return FUSE_BUTTON;
}

export function createInput(canvas, toField) {
  let clicked = null;
  let actions = 0;

  canvas.addEventListener('pointerdown', (event) => {
    clicked = toField(event.clientX, event.clientY);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key >= '1' && event.key <= '8') {
      clicked = { card: Number(event.key) - 1 };
    } else if (event.key === 'Enter' || event.key === ' ') {
      actions |= ACTION_FUSE;
      event.preventDefault();
    }
  });

  /** The click since the last call, as { card } or { fuse } or { anywhere }; null when none. */
  function takeClick() {
    if (clicked === null) return null;
    const at = clicked;
    clicked = null;
    if (at.card !== undefined) return { card: at.card };
    if (inside(at.x, at.y, FUSE_BUTTON)) return { fuse: true };
    if (inside(at.x, at.y, BOOK)) return { book: true };
    for (let index = 0; index < HAND_SIZE; index += 1) {
      if (inside(at.x, at.y, cardRect(index))) return { card: index };
    }
    return { anywhere: true };
  }

  function takeActions() {
    const held = actions;
    actions = 0;
    return held;
  }

  return { takeClick, takeActions };
}
