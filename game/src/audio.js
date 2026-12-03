// Sound only: three short synthesized blips from the Web Audio API — a soft tick
// for selecting a card, a rising two-note chime for a fusion, a low thud for a
// pair that does not fuse. No audio files, no network, and nothing plays until
// the player has pressed something, so a silent browser simply stays silent.
export function createAudio() {
  let context = null;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, at, dur, gainValue) {
    const audio = ensure();
    if (audio === null) return;
    try {
      if (audio.state === 'suspended') void audio.resume();
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, audio.currentTime + at);
      gain.gain.exponentialRampToValueAtTime(gainValue, audio.currentTime + at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + at + dur);
      osc.connect(gain).connect(audio.destination);
      osc.start(audio.currentTime + at);
      osc.stop(audio.currentTime + at + dur + 0.05);
    } catch {
      // Sound is garnish: a browser that refuses it still plays the game.
    }
  }

  return {
    select() {
      tone(660, 0, 0.09, 0.08);
    },
    fused() {
      tone(523, 0, 0.14, 0.1);
      tone(784, 0.1, 0.22, 0.1);
    },
    missed() {
      tone(196, 0, 0.16, 0.07);
    },
  };
}
