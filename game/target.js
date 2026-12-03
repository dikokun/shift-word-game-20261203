/* target.js — the word on the table: renders the TARGET tiles and the
   live SHIFTED morph, knows which shifts solve this target, and keeps the
   chips of the shifts already banked. Pure view + word maths; the score
   and the clock live in main.js. */
const Target = (() => {
  let word = '';
  let solutions = new Map();       // offset -> resulting word
  let found = new Set();           // offsets already locked

  const targetEl = () => document.getElementById('target-tiles');
  const morphEl = () => document.getElementById('morph-tiles');
  const statusEl = () => document.getElementById('morph-status');
  const chipsEl = () => document.getElementById('found-chips');
  const progressEl = () => document.getElementById('target-progress');

  function shiftWord(w, k) {
    let out = '';
    for (const ch of w) {
      out += String.fromCharCode(((ch.charCodeAt(0) - 65 + k) % 26) + 65);
    }
    return out;
  }

  function tiles(el, text, gold) {
    el.innerHTML = '';
    for (const ch of text) {
      const d = document.createElement('div');
      d.className = 'tile' + (gold ? ' gold' : '');
      d.textContent = ch;
      el.appendChild(d);
    }
  }

  function setTarget(entry) {
    word = entry.w;
    solutions = new Map(entry.s.map(([k, w]) => [k, w]));
    found = new Set();
    tiles(targetEl(), word, false);
    chipsEl().innerHTML = '';
    updateProgress();
    renderMorph(0);
  }

  function updateProgress() {
    const total = solutions.size;
    progressEl().textContent = total > 1
      ? `— ${found.size} OF ${total} SHIFTS FOUND`
      : '— 1 SHIFT HIDES HERE';
  }

  // Repaint the morph for an offset; returns what the player is looking at.
  function renderMorph(k) {
    const morphed = shiftWord(word, k);
    const solved = solutions.get(k);
    const isNew = solved !== undefined && !found.has(k);
    tiles(morphEl(), morphed, isNew);
    const status = statusEl();
    status.className = 'status';
    if (k === 0) {
      status.textContent = 'Slide the track…';
    } else if (isNew) {
      status.textContent = `${solved} — a real word! LOCK it!`;
      status.classList.add('gold');
    } else if (solved !== undefined) {
      status.textContent = `${solved} — already banked. Find the other shift!`;
    } else {
      status.textContent = `${morphed} — not a word. Keep sliding…`;
    }
    return { morphed, solved, isNew };
  }

  // Bank the current offset: chip it, pop the tiles, report completion.
  function bank(k) {
    found.add(k);
    const solved = solutions.get(k);
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = `${word} → ${solved} (+${k})`;
    chipsEl().appendChild(chip);
    for (const t of morphEl().children) t.classList.add('pop');
    updateProgress();
    return found.size >= solutions.size;
  }

  function shakeMorph() {
    const el = morphEl();
    el.classList.remove('shake');
    void el.offsetWidth;           // restart the animation
    el.classList.add('shake');
    const status = statusEl();
    status.className = 'status bad';
    status.textContent = 'Not a word — streak reset!';
  }

  return {
    setTarget,
    renderMorph,
    bank,
    shakeMorph,
    shiftWord,
    get word() { return word; },
    get solutionCount() { return solutions.size; },
  };
})();
