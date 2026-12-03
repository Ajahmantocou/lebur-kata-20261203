// The words Lebur Kata knows: a hand-curated deck of Indonesian root words and
// the compounds they fuse into. Every entry here was chosen by hand for this game:
// familiar roots, real compounds, and a short meaning the player learns on discovery.
// No word list was copied from a dictionary, a textbook or another game.

/** The deck: 33 cards. KUPU and HATI appear twice, because two of the fusions
 *  need a pair of the same word (KUPU-KUPU, HATI-HATI). */
export const BASE_WORDS = [
  'MATA', 'HARI', 'BINTANG', 'LAUT', 'KAKI', 'LIMA', 'RUMAH', 'SAKIT',
  'AIR', 'KUPU', 'KUPU', 'DAUN', 'PINTU', 'TANGAN', 'KANAN', 'BUNGA',
  'API', 'BATU', 'BARA', 'KUDA', 'TULANG', 'PUNGGUNG', 'KEPALA', 'HATI',
  'HATI', 'JANTUNG', 'MAKAN', 'TELINGA', 'UNGGUN', 'TERJUN', 'TANAH',
  'PISAU', 'GUNUNG',
];

/**
 * Every fusion the game knows. `rare` fusions are the surprising ones — a starfish,
 * a seahorse, a sidewalk — and pay more. `points` is the base score before the
 * combo multiplier. The meaning is shown the moment the fusion is discovered.
 */
export const FUSIONS = [
  { a: 'MATA', b: 'HARI', result: 'MATAHARI', meaning: 'Bintang yang menyinari bumi', rare: false, points: 100 },
  { a: 'AIR', b: 'MATA', result: 'AIR MATA', meaning: 'Tetesan dari mata saat sedih', rare: false, points: 100 },
  { a: 'RUMAH', b: 'SAKIT', result: 'RUMAH SAKIT', meaning: 'Tempat merawat orang sakit', rare: false, points: 100 },
  { a: 'RUMAH', b: 'MAKAN', result: 'RUMAH MAKAN', meaning: 'Tempat makan bersama', rare: false, points: 100 },
  { a: 'DAUN', b: 'PINTU', result: 'DAUN PINTU', meaning: 'Lembaran penutup pintu', rare: false, points: 100 },
  { a: 'BATU', b: 'BARA', result: 'BATU BARA', meaning: 'Batu yang dibakar jadi energi', rare: false, points: 100 },
  { a: 'API', b: 'UNGGUN', result: 'API UNGGUN', meaning: 'Api kecil penghangat malam', rare: false, points: 100 },
  { a: 'AIR', b: 'TERJUN', result: 'AIR TERJUN', meaning: 'Air yang jatuh dari tebing', rare: false, points: 100 },
  { a: 'TANAH', b: 'AIR', result: 'TANAH AIR', meaning: 'Negeri tempat kita lahir', rare: false, points: 100 },
  { a: 'MATA', b: 'KAKI', result: 'MATA KAKI', meaning: 'Tonjolan tulang di pergelangan', rare: false, points: 100 },
  { a: 'DAUN', b: 'TELINGA', result: 'DAUN TELINGA', meaning: 'Lipatan luar telinga', rare: false, points: 100 },
  { a: 'TANGAN', b: 'KANAN', result: 'TANGAN KANAN', meaning: 'Orang kepercayaan', rare: false, points: 100 },
  { a: 'KAKI', b: 'TANGAN', result: 'KAKI TANGAN', meaning: 'Anak buah; orang suruhan', rare: false, points: 100 },
  { a: 'TULANG', b: 'PUNGGUNG', result: 'TULANG PUNGGUNG', meaning: 'Penopang utama keluarga', rare: false, points: 100 },
  { a: 'KEPALA', b: 'BATU', result: 'KEPALA BATU', meaning: 'Keras kepala', rare: false, points: 100 },
  { a: 'MATA', b: 'PISAU', result: 'MATA PISAU', meaning: 'Sisi tajam pisau', rare: false, points: 100 },
  { a: 'KAKI', b: 'GUNUNG', result: 'KAKI GUNUNG', meaning: 'Lereng bawah gunung', rare: false, points: 100 },
  { a: 'BUNGA', b: 'API', result: 'BUNGA API', meaning: 'Percikan cahaya di langit malam', rare: false, points: 100 },
  { a: 'BINTANG', b: 'LAUT', result: 'BINTANG LAUT', meaning: 'Hewan laut berbentuk bintang', rare: true, points: 250 },
  { a: 'KAKI', b: 'LIMA', result: 'KAKI LIMA', meaning: 'Trotoar tempat pedagang berjualan', rare: true, points: 250 },
  { a: 'KUDA', b: 'LAUT', result: 'KUDA LAUT', meaning: 'Ikan kecil berbentuk kuda', rare: true, points: 250 },
  { a: 'KUPU', b: 'KUPU', result: 'KUPU-KUPU', meaning: 'Serangga bersayap warna-warni', rare: true, points: 250 },
  { a: 'HATI', b: 'HATI', result: 'HATI-HATI', meaning: 'Berhati-hati, waspada', rare: true, points: 250 },
  { a: 'JANTUNG', b: 'HATI', result: 'JANTUNG HATI', meaning: 'Orang yang paling disayang', rare: true, points: 250 },
];

/** The fusion for a pair of words, in either order; null when the two do not fuse. */
export function findFusion(first, second) {
  for (const fusion of FUSIONS) {
    if ((fusion.a === first && fusion.b === second) || (fusion.a === second && fusion.b === first)) return fusion;
  }
  return null;
}

/** How many fusions exist in all: the discovery book's denominator. */
export const FUSION_COUNT = FUSIONS.length;
