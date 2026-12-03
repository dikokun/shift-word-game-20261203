/* main.js — SHIFT's state machine: screens, the 90-second clock, the
   deck, and the CHAIN — the word you bend into becomes the next target,
   consecutive clean bends raise the multiplier, a wrong lock or a dead
   end closes the chain (a chain of 3+ bends pays a closing bonus). */
(() => {
  const ROUND_SECONDS = 90;
  const MAX_MULT = 5;
  const CHAIN_BONUS_PER_BEND = 25;
  const HINT_COST = 20;

  let screen = 'howto';
  let score = 0;
  let chainBends = 0;              // clean bends in the current chain
  let chainWords = [];             // the chain's words, target first
  let longestChain = 0;
  let lockedCount = 0;
  let bestBend = null;             // { label, points }
  let lockedPairs = [];
  let usedWords = new Set();
  let currentEntry = null;
  let hintUsed = false;
  let endsAt = 0;
  let timerId = 0;
  let lastTickSecond = -1;
  let playing = false;

  const $ = (id) => document.getElementById(id);
  const byWord = (w) => TARGETS.find((t) => t.w === w);
  const multiplier = () => Math.min(chainBends + 1, MAX_MULT);

  function show(name) {
    screen = name;
    for (const s of document.querySelectorAll('.screen')) {
      s.classList.toggle('active', s.id === `screen-${name}`);
    }
  }

  /* ---------------- deck ---------------- */
  function bucketOf(entry) {
    if (entry.s.length >= 2 || entry.w.length === 3) return 'easy';
    if (entry.w.length >= 5) return 'hard';
    return 'medium';
  }

  function pickTarget(elapsed) {
    const phase = elapsed < 25 ? 'easy' : elapsed < 60 ? 'medium' : 'hard';
    for (const b of [phase, 'easy', 'medium', 'hard']) {
      const pool = TARGETS.filter((t) => bucketOf(t) === b && !usedWords.has(t.w));
      if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
    }
    usedWords.clear();             // every word seen: reshuffle the deck
    return pickTarget(elapsed);
  }

  /* ---------------- HUD ---------------- */
  function renderHud() {
    $('hud-score').textContent = score.toLocaleString('en-US');
    $('hud-streak').textContent = multiplier();
  }

  function renderRibbon() {
    const el = $('chain-ribbon');
    el.innerHTML = '';
    if (!chainWords.length) return;
    const tag = document.createElement('span');
    tag.className = 'clue-tag';
    tag.textContent = 'CHAIN';
    el.appendChild(tag);
    chainWords.forEach((w, i) => {
      if (i > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'chain-arrow';
        arrow.textContent = '→';
        el.appendChild(arrow);
      }
      const chip = document.createElement('span');
      chip.className = 'chip' + (i === chainWords.length - 1 ? ' now' : '');
      chip.textContent = w;
      el.appendChild(chip);
    });
  }

  function renderTime(left) {
    $('hud-time').textContent = Math.max(0, Math.ceil(left));
    $('timebar-fill').style.width = `${Math.max(0, (left / ROUND_SECONDS) * 100)}%`;
    const low = left <= 10;
    $('timebar-fill').classList.toggle('low', low);
    document.querySelector('.hud-box.time').classList.toggle('low', low);
  }

  /* ---------------- game flow ---------------- */
  function deal(entry) {
    currentEntry = entry;
    usedWords.add(entry.w);
    if (!chainWords.length) chainWords = [entry.w];
    hintUsed = false;
    Target.setTarget(entry);
    Ring.reset();
    renderRibbon();
  }

  function dealFromDeck() {
    const elapsed = ROUND_SECONDS - Math.max(0, (endsAt - performance.now()) / 1000);
    deal(pickTarget(playing ? elapsed : 0));
  }

  function closeChain() {
    if (chainBends >= 3) {
      const bonus = chainBends * CHAIN_BONUS_PER_BEND;
      score += bonus;
      Feedback.popup(`CHAIN BONUS +${bonus}`);
      renderHud();
    }
    chainBends = 0;
    chainWords = [];
  }

  function startGame() {
    score = 0;
    chainBends = 0;
    chainWords = [];
    longestChain = 0;
    lockedCount = 0;
    bestBend = null;
    lockedPairs = [];
    usedWords = new Set();
    playing = true;
    renderHud();
    show('play');
    endsAt = performance.now() + ROUND_SECONDS * 1000;
    renderTime(ROUND_SECONDS);
    dealFromDeck();
    clearInterval(timerId);
    lastTickSecond = -1;
    timerId = setInterval(tick, 100);
  }

  function tick() {
    const left = (endsAt - performance.now()) / 1000;
    renderTime(left);
    const whole = Math.ceil(left);
    if (left <= 5.2 && whole !== lastTickSecond && left > 0) {
      lastTickSecond = whole;
      Feedback.tickSound();
    }
    if (left <= 0) endGame();
  }

  function endGame() {
    clearInterval(timerId);
    playing = false;
    Feedback.endSound();
    $('final-score').textContent = score.toLocaleString('en-US');
    $('stat-words').textContent = lockedCount;
    $('stat-chain').textContent = longestChain;
    $('stat-best').textContent = bestBend ? bestBend.label : '—';
    const list = $('locked-list');
    list.innerHTML = '';
    for (const p of lockedPairs) {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = p;
      list.appendChild(chip);
    }
    show('end');
  }

  /* ---------------- moves ---------------- */
  function lock() {
    if (!playing) return;
    const k = Ring.getOffset();
    const view = Target.renderMorph(k);
    if (view.solution) {
      const sol = view.solution;
      const points = sol.word.length * 10 * multiplier();
      score += points;
      lockedCount++;
      chainBends++;
      longestChain = Math.max(longestChain, chainBends);
      chainWords.push(sol.word);
      const label = `${Target.word} → ${sol.word}`;
      lockedPairs.push(`${label} (+${k})`);
      if (!bestBend || points > bestBend.points) bestBend = { label, points };
      Feedback.lockSound();
      Feedback.popup(`+${points}`);
      Target.flashGold();
      renderHud();
      renderRibbon();
      setTimeout(() => {
        if (!playing) return;
        const next = byWord(sol.word);
        if (next && !usedWords.has(next.w)) {
          deal(next);              // the chain grows onto the made word
        } else {
          closeChain();            // dead end: bank the bonus, fresh word
          dealFromDeck();
        }
      }, 540);
    } else {
      chainBends = 0;
      chainWords = [Target.word]; // the chain restarts from this target
      renderHud();
      renderRibbon();
      Target.shakeMorph();
      Feedback.wrongSound();
      Feedback.popup('CHAIN BROKEN', true);
    }
  }

  function skip() {
    if (!playing) return;
    closeChain();
    dealFromDeck();
  }

  function hint() {
    if (!playing || hintUsed) return;
    hintUsed = true;
    score = Math.max(0, score - HINT_COST);
    renderHud();
    const first = [...Target.solutions.values()][0];
    Target.showHint(`Psst — one answer starts with ${first.word[0]} and runs ${first.word.length} letters. (−${HINT_COST})`);
  }

  /* ---------------- how-to example ---------------- */
  function fillExample() {
    const mk = (id, text, gold) => {
      const el = $(id);
      for (const ch of text) {
        const d = document.createElement('div');
        d.className = 'tile' + (gold ? ' gold' : '');
        d.textContent = ch;
        el.appendChild(d);
      }
    };
    mk('ex-target', 'COLD', false);
    mk('ex-result', 'FROG', true);
  }

  /* ---------------- demo states for the maker's screenshots ----------------
     ?shot=early | late | end freezes a real state of the game so the
     screenshots show actual play, not a mock-up. */
  function demoState() {
    const shot = new URLSearchParams(location.search).get('shot');
    if (!shot) return;
    document.body.dataset.shot = shot;
    if (shot === 'early') {
      playing = true;
      show('play');
      renderHud();
      renderTime(84);
      deal(byWord('COLD'));
      Ring.jumpTo(3);
    } else if (shot === 'late') {
      playing = true;
      score = 860;
      chainBends = 2;
      chainWords = ['APE', 'LAP', 'PET'];
      usedWords = new Set(chainWords);
      renderHud();
      show('play');
      renderTime(9);
      currentEntry = byWord('PET');
      Target.setTarget(currentEntry);
      renderRibbon();
      Ring.jumpTo(11);
      Feedback.popup('+60');
    } else if (shot === 'end') {
      score = 485;
      lockedCount = 8;
      longestChain = 3;
      bestBend = { label: 'BUNNY → SLEEP', points: 50 };
      lockedPairs = [
        'APE → LAP (+11)', 'LAP → PET (+4)', 'PET → APE (+11)',
        'GOD → OWL (+8)', 'OWL → WET (+8)', 'COLD → FROG (+3)',
        'BUNNY → SLEEP (+17)', 'PECAN → TIGER (+4)',
      ];
      endGame();
    }
  }

  /* ---------------- wiring ---------------- */
  function init() {
    fillExample();
    Ring.init((k) => {
      $('offset-badge').textContent = `+${k}`;
      if (screen === 'play') Target.renderMorph(k);
    });
    $('btn-play').addEventListener('click', () => { Feedback.armAudio(); startGame(); });
    $('btn-again').addEventListener('click', () => { Feedback.armAudio(); startGame(); });
    $('btn-lock').addEventListener('click', lock);
    $('btn-skip').addEventListener('click', skip);
    $('btn-hint').addEventListener('click', hint);
    $('btn-left').addEventListener('click', () => Ring.nudge(-1));
    $('btn-right').addEventListener('click', () => Ring.nudge(1));
    window.addEventListener('pointerdown', () => Feedback.armAudio(), { once: true });
    window.addEventListener('keydown', (e) => {
      Feedback.armAudio();
      if (screen !== 'play') {
        if (e.code === 'Enter' && screen === 'howto') startGame();
        return;
      }
      if (e.code === 'ArrowLeft') { e.preventDefault(); Ring.nudge(-1); }
      else if (e.code === 'ArrowRight') { e.preventDefault(); Ring.nudge(1); }
      else if (e.code === 'Enter') { e.preventDefault(); lock(); }
      else if (e.code === 'KeyS') { skip(); }
      else if (e.code === 'KeyH') { hint(); }
    });
    demoState();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
