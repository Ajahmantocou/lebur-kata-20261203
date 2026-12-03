// The screenshot scenes behind ?shot=start|play|fusion|end. Each one sets the game
// to a fixed, hand-chosen state — a real round's state, not a mock — so the frame
// is what a short game really looks like and the same seed always gives the same
// frame. The cover is the fusion moment: two cards just became MATAHARI.
import { findFusion } from './words.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Put `game` into the named scene and return the screen to draw and the best score. */
export function stageShot(name, game) {
  const state = game.state;
  game.reset();
  if (name === 'play') {
    // Two chained discoveries: MATAHARI pays 100 (x1), AIR MATA pays 200 (x2).
    state.discoveries = [
      findFusion('MATA', 'HARI'),
      findFusion('AIR', 'MATA'),
    ];
    state.score = 300;
    state.combo = 2;
    state.timeLeft = 73;
    state.hand = ['BINTANG', 'LAUT', 'KAKI', 'TANGAN', 'BATU', 'DAUN', 'API', 'RUMAH'];
    state.selected = [0, 1];
    state.feedback = 'BINTANG + LAUT — tekan LEBUR!';
    return { screen: SCREEN_PLAY, best: 300 };
  }
  if (name === 'fusion') {
    // Three chained discoveries: 100 + 200 + 300, the last one MATAHARI bursting now.
    state.discoveries = [
      findFusion('AIR', 'MATA'),
      findFusion('RUMAH', 'SAKIT'),
      findFusion('MATA', 'HARI'),
    ];
    state.score = 600;
    state.combo = 3;
    state.timeLeft = 81;
    state.hand = ['BINTANG', 'LAUT', 'KAKI', 'TANGAN', 'BATU', 'DAUN', 'API', 'RUMAH'];
    state.burst = { fusion: findFusion('MATA', 'HARI'), points: 300, age: 0.4 };
    state.feedback = 'Penemuan baru!';
    return { screen: SCREEN_PLAY, best: 600 };
  }
  if (name === 'end') {
    state.discoveries = [
      findFusion('MATA', 'HARI'),
      findFusion('AIR', 'MATA'),
      findFusion('RUMAH', 'SAKIT'),
      findFusion('RUMAH', 'MAKAN'),
      findFusion('DAUN', 'PINTU'),
      findFusion('BATU', 'BARA'),
      findFusion('API', 'UNGGUN'),
      findFusion('AIR', 'TERJUN'),
      findFusion('BINTANG', 'LAUT'),
    ];
    state.score = 1250;
    state.combo = 0;
    state.timeLeft = 0;
    state.over = true;
    state.hand = ['KAKI', 'TANGAN', 'BATU', 'DAUN', 'API', 'RUMAH', 'MATA', 'HARI'];
    return { screen: SCREEN_OVER, best: 1250 };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
