// Every tuning number, colour and layout constant for Lebur Kata, in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds in one round. */
export const ROUND_SECONDS = 120;

/** Cards in the player's hand. */
export const HAND_SIZE = 8;

/** Card geometry: one row of eight across the bottom. */
export const CARD = { width: 140, height: 96, gap: 12, y: 528 };

/** The crucible: where two chosen cards meet and fuse. */
export const CRUCIBLE = { x: 470, y: 292, radius: 108 };

/** The discovery book: the panel on the right listing found words. It ends above
 *  the hand row, so no card ever hides behind it. */
export const BOOK = { x: 892, y: 96, width: 352, height: 404 };

/** Combo multiplier caps at x5; each chained success adds one step. */
export const COMBO_CAP = 5;

/** How long the fusion burst stays on screen, in seconds. */
export const BURST_SECONDS = 2.2;

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'lebur-kata.best';

export const PALETTE = {
  backdrop: '#14172a',
  bgTop: '#1d2140',
  bgBottom: '#14172a',
  dots: 'rgba(232, 182, 76, 0.07)',
  panel: '#232847',
  panelEdge: '#39406b',
  card: '#f6ead2',
  cardEdge: '#d9c49a',
  cardText: '#2b2a26',
  cardBack: '#3a4066',
  gold: '#e8b64c',
  goldDeep: '#c98f2b',
  coral: '#e2604d',
  teal: '#2fa39a',
  text: '#f2ede0',
  muted: '#9aa0b8',
  faint: '#6d7390',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
