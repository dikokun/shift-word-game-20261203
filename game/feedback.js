/* feedback.js — everything the player feels: floating score popups over
   the morph zone and small WebAudio blips (no audio files, so the game
   stays fully self-contained). The audio context is armed on the first
   real gesture, the only way browsers allow it to start. */
const Feedback = (() => {
  let ctx = null;

  function armAudio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, at, dur, type, gain) {
    if (!ctx) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function lockSound() {
    tone(660, 0, 0.12, 'triangle', 0.16);
    tone(880, 0.07, 0.14, 'triangle', 0.16);
    tone(1320, 0.14, 0.2, 'triangle', 0.12);
  }

  function wrongSound() {
    tone(160, 0, 0.22, 'square', 0.08);
    tone(110, 0.05, 0.26, 'square', 0.07);
  }

  function tickSound() {
    tone(1180, 0, 0.05, 'sine', 0.07);
  }

  function endSound() {
    tone(523, 0, 0.16, 'triangle', 0.14);
    tone(659, 0.12, 0.16, 'triangle', 0.14);
    tone(784, 0.24, 0.3, 'triangle', 0.14);
  }

  // A floating label over the morph zone: "+150" for a lock, words for a miss.
  function popup(text, bad) {
    const layer = document.getElementById('popup-layer');
    const zone = document.getElementById('morph-tiles');
    const stage = document.getElementById('stage');
    const zr = zone.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'popup' + (bad ? ' bad' : '');
    el.textContent = text;
    el.style.left = `${zr.left - sr.left + zr.width - 24}px`;
    el.style.top = `${zr.top - sr.top - 38}px`;
    if (document.body.dataset.shot) {
      el.style.animation = 'none';   // frozen for the maker's screenshots
    } else {
      setTimeout(() => el.remove(), 1100);
    }
    layer.appendChild(el);
  }

  return { armAudio, lockSound, wrongSound, tickSound, endSound, popup };
})();
