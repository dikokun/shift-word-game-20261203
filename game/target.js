/* target.js — the word on the table: renders the TARGET tiles, the
   crossword-style CLUE(S) the player hunts by, and the live SHIFTED
   morph. Deliberately reveals NOTHING about whether the morph is right:
   the player's own word knowledge is the detector, and the game only
   confirms after the player commits with LOCK. */
const Target = (() => {
  let word = '';
  let solutions = new Map();       // offset -> { word, clue }

  const targetEl = () => document.getElementById('target-tiles');
  const morphEl = () => document.getElementById('morph-tiles');
  const statusEl = () => document.getElementById('morph-status');
  const clueEl = () => document.getElementById('clue-box');

  function shiftWord(w, k) {
    let out = '';
    for (const ch of w) {
      out += String.fromCharCode(((ch.charCodeAt(0) - 65 + k) % 26) + 65);
    }
    return out;
  }

  function tiles(el, text) {
    el.innerHTML = '';
    for (const ch of text) {
      const d = document.createElement('div');
      d.className = 'tile';
      d.textContent = ch;
      el.appendChild(d);
    }
  }

  function setTarget(entry) {
    word = entry.w;
    solutions = new Map(entry.s.map(([k, w, clue]) => [k, { word: w, clue }]));
    tiles(targetEl(), word);
    clueEl().innerHTML = '';
    const list = [...solutions.values()];
    list.forEach((sol, i) => {
      const row = document.createElement('div');
      row.className = 'clue-line';
      const tag = document.createElement('span');
      tag.className = 'clue-tag';
      tag.textContent = list.length > 1 ? `CLUE ${i + 1}` : 'CLUE';
      const text = document.createElement('span');
      text.textContent = sol.clue;
      row.append(tag, text);
      clueEl().appendChild(row);
    });
    const hint = document.createElement('div');
    hint.className = 'hint-line';
    hint.id = 'hint-line';
    clueEl().appendChild(hint);
    renderMorph(0);
  }

  // Repaint the morph for an offset. Neutral by design: no gold, no
  // verdict — the status only asks the question the player must answer.
  function renderMorph(k) {
    const morphed = shiftWord(word, k);
    tiles(morphEl(), morphed);
    const status = statusEl();
    status.className = 'status';
    status.textContent = k === 0
      ? 'Slide the track…'
      : `${morphed} — the clue's word? LOCK it and find out.`;
    return { morphed, solution: solutions.get(k) || null };
  }

  // The judgement, shown only AFTER a lock: gold pop for a right bend.
  function flashGold() {
    for (const t of morphEl().children) {
      t.classList.add('gold', 'pop');
    }
  }

  function shakeMorph() {
    const el = morphEl();
    el.classList.remove('shake');
    void el.offsetWidth;           // restart the animation
    el.classList.add('shake');
    const status = statusEl();
    status.className = 'status bad';
    status.textContent = 'Not the clue\u2019s word — chain broken!';
  }

  function showHint(text) {
    const el = document.getElementById('hint-line');
    if (el) el.textContent = text;
  }

  return {
    setTarget,
    renderMorph,
    flashGold,
    shakeMorph,
    showHint,
    shiftWord,
    get word() { return word; },
    get solutions() { return solutions; },
  };
})();
