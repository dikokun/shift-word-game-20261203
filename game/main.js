/* main.js — SHIFT's state machine: screens, the 90-second clock, the
   deck of targets (easy bends first, long words last), scoring with the
   streak multiplier, and the results screen. Also fills the how-to
   example and the deterministic demo states the screenshots use. */
(() => {
  const ROUND_SECONDS = 90;
  const MAX_MULT = 5;

  let screen = 'howto';
  let score = 0;
  let streak = 1;                  // multiplier the NEXT lock pays at
  let bestStreak = 1;
  let lockedCount = 0;
  let bestBend = null;             // { label, points }
  let lockedPairs = [];
  let usedWords = new Set();
  let endsAt = 0;
  let timerId = 0;
  let lastTickSecond = -1;
  let playing = false;

  const $ = (id) => document.getElementById(id);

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
    const order = [phase, 'easy', 'medium', 'hard'];
    for (const b of order) {
      const pool = TARGETS.filter((t) => bucketOf(t) === b && !usedWords.has(t.w));
      if (pool.length) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        usedWords.add(pick.w);
        return pick;
      }
    }
    usedWords.clear();             // every word seen: reshuffle the deck
    return pickTarget(elapsed);
  }

  /* ---------------- HUD ---------------- */
  function renderHud() {
    $('hud-score').textContent = score.toLocaleString('en-US');
    $('hud-streak').textContent = `×${Math.min(streak, MAX_MULT)}`;
  }

  function renderTime(left) {
    $('hud-time').textContent = Math.max(0, Math.ceil(left));
    $('timebar-fill').style.width = `${Math.max(0, (left / ROUND_SECONDS) * 100)}%`;
    const low = left <= 10;
    $('timebar-fill').classList.toggle('low', low);
    document.querySelector('.hud-box.time').classList.toggle('low', low);
  }

  /* ---------------- game flow ---------------- */
  function nextTarget() {
    const elapsed = ROUND_SECONDS - Math.max(0, (endsAt - performance.now()) / 1000);
    Target.setTarget(pickTarget(playing ? elapsed : 0));
    Ring.reset();
  }

  function startGame() {
    score = 0;
    streak = 1;
    bestStreak = 1;
    lockedCount = 0;
    bestBend = null;
    lockedPairs = [];
    usedWords = new Set();
    playing = true;
    renderHud();
    show('play');
    endsAt = performance.now() + ROUND_SECONDS * 1000;
    renderTime(ROUND_SECONDS);
    nextTarget();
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
    $('stat-streak').textContent = `×${Math.min(bestStreak, MAX_MULT)}`;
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
    if (view.isNew) {
      const mult = Math.min(streak, MAX_MULT);
      const points = Target.word.length * 10 * mult;
      score += points;
      lockedCount++;
      streak++;
      bestStreak = Math.max(bestStreak, streak);
      const label = `${Target.word} → ${view.solved}`;
      lockedPairs.push(`${label} (+${k})`);
      if (!bestBend || points > bestBend.points) bestBend = { label, points };
      Feedback.lockSound();
      Feedback.popup(`+${points}`);
      renderHud();
      if (Target.bank(k)) setTimeout(() => { if (playing) nextTarget(); }, 520);
    } else if (view.solved !== undefined) {
      // Already banked this shift: renderMorph's status line says so.
    } else {
      streak = 1;
      renderHud();
      Target.shakeMorph();
      Feedback.wrongSound();
      Feedback.popup('NOT A WORD', true);
    }
  }

  function skip() {
    if (!playing) return;
    nextTarget();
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
    mk('ex-target', 'CHEER', false);
    mk('ex-result', 'JOLLY', true);
  }

  /* ---------------- demo states for the maker's screenshots ----------------
     ?shot=early | late | end freezes a real state of the game so the
     screenshots show actual play, not a mock-up. */
  function demoState() {
    const shot = new URLSearchParams(location.search).get('shot');
    if (!shot) return;
    document.body.dataset.shot = shot;
    const entry = (w) => TARGETS.find((t) => t.w === w);
    if (shot === 'early') {
      playing = true;
      show('play');
      renderHud();
      renderTime(84);
      Target.setTarget(entry('COLD'));
      Ring.jumpTo(3);
    } else if (shot === 'late') {
      playing = true;
      score = 1240;
      streak = 5;
      renderHud();
      show('play');
      renderTime(9);
      Target.setTarget(entry('BUNNY'));
      Ring.jumpTo(17);
      Feedback.popup('+250');
    } else if (shot === 'end') {
      score = 1490;
      lockedCount = 9;
      bestStreak = 6;
      bestBend = { label: 'PECAN → TIGER', points: 250 };
      lockedPairs = [
        'ADD → BEE (+1)', 'COLD → FROG (+3)', 'BAR → ONE (+13)',
        'APE → LAP (+11)', 'FUR → SHE (+13)', 'LAWN → PEAR (+4)',
        'OPEN → STIR (+4)', 'PECAN → TIGER (+4)', 'MEET → WOOD (+10)',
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
    });
    demoState();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
