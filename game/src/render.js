// Drawing only: the game's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the
// backdrop colour. Flat shapes and canvas text: a cream hand of word cards, a gold
// crucible where two cards meet, and the discovery book on the right. Nothing here
// knows the rules; it only paints what the state says.
import { BOOK, BURST_SECONDS, CARD, CRUCIBLE, FIELD, FONT, HAND_SIZE, PALETTE } from './config.js';
import { cardRect, fuseButtonRect } from './input.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function rounded(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function formatTime(seconds) {
  const left = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}

function formatScore(value) {
  return value.toLocaleString('id-ID');
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, weight) {
    const key = `${weight ?? 400}:${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ?? 400} ${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  /** The largest size, at most `size`, at which `value` fits in `width`. */
  function fitText(value, width, size, weight) {
    let at = size;
    context.font = `${weight ?? 700} ${at}px ${FONT}`;
    while (at > 12 && context.measureText(value).width > width) {
      at -= 1;
      context.font = `${weight ?? 700} ${at}px ${FONT}`;
    }
    return at;
  }

  function drawBackdrop() {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.bgTop);
    gradient.addColorStop(1, PALETTE.bgBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.dots;
    for (let row = 0; row < 9; row += 1) {
      for (let col = 0; col < 16; col += 1) {
        context.beginPath();
        context.arc(40 + col * 80 + (row % 2) * 40, 36 + row * 80, 3, 0, Math.PI * 2);
        context.fill();
      }
    }
  }

  function drawTimer(state) {
    const width = 280;
    const x = FIELD.width / 2 - width / 2;
    text(formatTime(state.timeLeft), FIELD.width / 2, 34, 26, state.timeLeft <= 10 ? PALETTE.coral : PALETTE.text, 'center', 700);
    context.fillStyle = PALETTE.panel;
    rounded(context, x, 44, width, 12, 6);
    context.fill();
    const fraction = Math.max(0, state.timeLeft / 120);
    context.fillStyle = state.timeLeft <= 10 ? PALETTE.coral : PALETTE.teal;
    rounded(context, x, 44, Math.max(12, width * fraction), 12, 6);
    context.fill();
  }

  function drawTopBar(state) {
    text('LEBUR KATA', 40, 52, 34, PALETTE.gold, 'left', 800);
    drawTimer(state);
    text(`SKOR ${formatScore(state.score)}`, FIELD.width - 40, 40, 28, PALETTE.text, 'right', 700);
    if (state.combo >= 1) {
      const label = `KOMBO ×${Math.min(1 + state.combo, 5)}`;
      const width = 118;
      context.fillStyle = PALETTE.gold;
      rounded(context, FIELD.width - 40 - width, 50, width, 30, 15);
      context.fill();
      text(label, FIELD.width - 40 - width / 2, 71, 18, '#241d08', 'center', 800);
    }
  }

  function drawMiniCard(word, cx, cy) {
    const width = 132;
    const height = 66;
    context.fillStyle = PALETTE.card;
    rounded(context, cx - width / 2, cy - height / 2, width, height, 12);
    context.fill();
    context.strokeStyle = PALETTE.goldDeep;
    context.lineWidth = 2;
    context.stroke();
    const size = fitText(word, width - 16, 26, 700);
    text(word, cx, cy + size * 0.36, size, PALETTE.cardText, 'center', 700);
  }

  function drawCrucible(state) {
    const { x, y, radius } = CRUCIBLE;
    context.fillStyle = '#1d2140';
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 4;
    context.stroke();
    context.strokeStyle = 'rgba(232, 182, 76, 0.35)';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, y, radius - 12, 0, Math.PI * 2);
    context.stroke();
    // While a fusion burst is showing, the crucible stays empty: the burst owns
    // the space, and the label and the chosen cards would collide with its words.
    if (state.burst === null) {
      text('KAWAH LEBUR', x, y - radius - 14, 18, PALETTE.muted, 'center', 700);
      const picked = state.selected.map((index) => state.hand[index]);
      if (picked.length === 0) {
        text('Pilih dua kartu', x, y + 7, 20, PALETTE.faint, 'center', 400);
      } else if (picked.length === 1) {
        drawMiniCard(picked[0], x, y);
        text('?', x + 96, y + 8, 30, PALETTE.faint, 'center', 700);
      } else {
        drawMiniCard(picked[0], x - 82, y);
        text('+', x, y + 10, 30, PALETTE.gold, 'center', 700);
        drawMiniCard(picked[1], x + 82, y);
      }
    }
    const button = fuseButtonRect();
    context.fillStyle = state.selected.length === 2 ? PALETTE.gold : PALETTE.panelEdge;
    rounded(context, button.x, button.y, button.width, button.height, 14);
    context.fill();
    text('LEBUR!', button.x + button.width / 2, button.y + 36, 26, state.selected.length === 2 ? '#241d08' : PALETTE.muted, 'center', 800);
    text(state.feedback, x, 512, 21, state.feedback === 'Penemuan baru!' ? PALETTE.gold : PALETTE.muted, 'center', 400);
  }

  function drawHand(state) {
    for (let index = 0; index < state.hand.length; index += 1) {
      const rect = cardRect(index);
      const selected = state.selected.includes(index);
      const lift = selected ? -10 : 0;
      context.save();
      context.shadowColor = 'rgba(0, 0, 0, 0.45)';
      context.shadowBlur = selected ? 18 : 8;
      context.shadowOffsetY = 4;
      context.fillStyle = PALETTE.card;
      rounded(context, rect.x, rect.y + lift, rect.width, rect.height, 14);
      context.fill();
      context.restore();
      if (selected) {
        context.strokeStyle = PALETTE.gold;
        context.lineWidth = 4;
        rounded(context, rect.x, rect.y + lift, rect.width, rect.height, 14);
        context.stroke();
      } else {
        context.strokeStyle = PALETTE.cardEdge;
        context.lineWidth = 1.5;
        rounded(context, rect.x, rect.y + lift, rect.width, rect.height, 14);
        context.stroke();
      }
      text(String(index + 1), rect.x + 12, rect.y + lift + 20, 13, PALETTE.faint, 'left', 700);
      const size = fitText(state.hand[index], rect.width - 18, 25, 700);
      text(state.hand[index], rect.x + rect.width / 2, rect.y + lift + 60, size, PALETTE.cardText, 'center', 700);
    }
    text('Klik kartu atau tekan 1–8 · Enter untuk melebur', FIELD.width / 2, 668, 17, PALETTE.faint, 'center', 400);
  }

  function drawBook(state, total) {
    context.fillStyle = PALETTE.panel;
    rounded(context, BOOK.x, BOOK.y, BOOK.width, BOOK.height, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1.5;
    context.stroke();
    text('BUKU PENEMUAN', BOOK.x + 24, BOOK.y + 38, 22, PALETTE.gold, 'left', 800);
    text(`${state.discoveries.length} / ${total}`, BOOK.x + BOOK.width - 24, BOOK.y + 38, 20, PALETTE.muted, 'right', 700);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(BOOK.x + 24, BOOK.y + 54, BOOK.width - 48, 1);
    if (state.discoveries.length === 0) {
      text('Belum ada penemuan.', BOOK.x + 24, BOOK.y + 110, 19, PALETTE.muted, 'left', 400);
      text('Lebur dua kata dan', BOOK.x + 24, BOOK.y + 138, 19, PALETTE.muted, 'left', 400);
      text('temukan kata baru!', BOOK.x + 24, BOOK.y + 166, 19, PALETTE.muted, 'left', 400);
      return;
    }
    const shown = state.discoveries.slice(-6);
    shown.forEach((found, index) => {
      const y = BOOK.y + 92 + index * 52;
      text(found.result, BOOK.x + 24, y, 20, found.rare ? PALETTE.gold : PALETTE.text, 'left', 700);
      if (found.rare) text('LANGKA', BOOK.x + BOOK.width - 24, y, 14, PALETTE.coral, 'right', 800);
      text(found.meaning, BOOK.x + 24, y + 22, 15, PALETTE.muted, 'left', 400);
    });
    if (state.discoveries.length > shown.length) {
      text(`+${state.discoveries.length - shown.length} lagi di atas`, BOOK.x + 24, BOOK.y + BOOK.height - 24, 15, PALETTE.faint, 'left', 400);
    }
  }

  function drawBurst(state) {
    const burst = state.burst;
    if (burst === null) return;
    const progress = Math.min(1, burst.age / BURST_SECONDS);
    const alpha = progress > 0.75 ? 1 - (progress - 0.75) / 0.25 : 1;
    const scale = 0.92 + 0.08 * Math.min(1, burst.age / 0.25);
    const { x, y } = CRUCIBLE;
    context.save();
    context.globalAlpha = alpha * 0.5;
    const glow = context.createRadialGradient(x, y, 10, x, y, 240);
    glow.addColorStop(0, 'rgba(232, 182, 76, 0.55)');
    glow.addColorStop(1, 'rgba(232, 182, 76, 0)');
    context.fillStyle = glow;
    context.fillRect(x - 260, y - 260, 520, 520);
    context.restore();
    context.save();
    context.globalAlpha = alpha;
    context.translate(x, y - 40);
    context.scale(scale, scale);
    text('PENEMUAN BARU!', 0, -108, 26, PALETTE.gold, 'center', 800);
    const size = fitText(burst.fusion.result, 560, 62, 800);
    text(burst.fusion.result, 0, -38, size, PALETTE.text, 'center', 800);
    text(burst.fusion.meaning, 0, 2, 21, PALETTE.muted, 'center', 400);
    text(`+${formatScore(burst.points)}`, 0, 52, 34, PALETTE.coral, 'center', 800);
    context.restore();
  }

  function drawPanel(title, lines, prompt, best) {
    const width = 780;
    const height = 150 + lines.length * 34 + 84;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(20, 23, 42, 0.9)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    rounded(context, x, y, width, height, 20);
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 2;
    context.stroke();
    text(title, FIELD.width / 2, y + 82, 52, PALETTE.gold, 'center', 800);
    lines.forEach((line, index) => {
      text(line.text, FIELD.width / 2, y + 140 + index * 34, line.size ?? 21, line.color ?? PALETTE.muted, 'center', line.weight ?? 400);
    });
    text(prompt, FIELD.width / 2, y + height - 44, 23, PALETTE.coral, 'center', 700);
    if (best > 0) text(`Skor terbaik: ${formatScore(best)}`, FIELD.width / 2, y + height - 14, 17, PALETTE.faint, 'center', 400);
  }

  /** Paint one frame: the board, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best, total) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawBackdrop();
    if (screen === SCREEN_TITLE) {
      drawTopBar(state);
      drawCrucible(state);
      drawHand(state);
      drawBook(state, total);
      drawPanel('LEBUR KATA', [
        { text: 'Ramu dua kata jadi satu kata baru — dan pelajari artinya.', size: 23, color: PALETTE.text },
        { text: '1. Pilih dua kartu kata dari tanganmu.', size: 21 },
        { text: '2. Tekan LEBUR — kalau menyatu, kata baru masuk buku penemuan.', size: 21 },
        { text: '3. Rantai penemuan tanpa salah: kombo ×2, ×3, sampai ×5.', size: 21 },
        { text: 'Contoh: MATA + HARI = MATAHARI', size: 22, color: PALETTE.gold, weight: 700 },
        { text: 'Klik kartu atau tekan 1–8 · Enter untuk melebur · 120 detik per ronde', size: 19 },
      ], 'Klik atau tekan Spasi untuk mulai', best);
      return;
    }
    drawTopBar(state);
    drawCrucible(state);
    drawHand(state);
    drawBook(state, total);
    drawBurst(state);
    if (screen === SCREEN_OVER) {
      const lines = [
        { text: `Skor ${formatScore(state.score)}`, size: 30, color: PALETTE.text, weight: 700 },
        { text: `Penemuan ${state.discoveries.length} dari ${total} kata`, size: 22 },
        { text: state.discoveries.length > 0 ? state.discoveries.map((found) => found.result).slice(0, 6).join(' · ') : 'Belum ada yang menyatu — coba lagi!', size: 19, color: PALETTE.gold },
        { text: state.score >= best && state.score > 0 ? 'Skor terbaik baru!' : '', size: 21, color: PALETTE.teal, weight: 700 },
      ].filter((line) => line.text !== '');
      drawPanel('Waktu habis!', lines, 'Tekan Spasi untuk main lagi', best);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
