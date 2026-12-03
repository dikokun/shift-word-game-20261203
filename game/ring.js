/* ring.js — the alphabet track: a looping strip of A-Z cells the player
   drags under a fixed needle. The needle frames the letter that A slides
   to, so the strip's position IS the Caesar offset: when the needle frames
   H, every target letter advances by 7. The strip is driven by one float,
   shiftFloat (in letter units); the rendered offset is its rounded value. */
const Ring = (() => {
  const CELL = 56;                 // px per letter cell (matches style.css)
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const SPAN = CELL * 26;          // one full alphabet in px

  let strip = null;
  let viewport = null;
  let shiftFloat = 0;              // continuous offset, kept inside 0..26
  let offset = 0;                  // last reported integer offset
  let onShift = null;

  let dragging = false;
  let dragStartX = 0;
  let dragStartShift = 0;
  let lastX = 0;
  let lastT = 0;
  let velocity = 0;                // letter units per ms at release
  let animId = 0;

  function build() {
    strip = document.getElementById('track-strip');
    viewport = document.getElementById('track-viewport');
    let html = '';
    for (let copy = 0; copy < 3; copy++) {
      for (const ch of LETTERS) html += `<div class="cell">${ch}</div>`;
    }
    strip.innerHTML = html;
    apply();

    viewport.addEventListener('pointerdown', (e) => {
      cancelAnimationFrame(animId);
      dragging = true;
      dragStartX = lastX = e.clientX;
      dragStartShift = shiftFloat;
      velocity = 0;
      lastT = performance.now();
      viewport.setPointerCapture(e.pointerId);
    });
    viewport.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const now = performance.now();
      velocity = -(e.clientX - lastX) / CELL / Math.max(1, now - lastT);
      lastX = e.clientX;
      lastT = now;
      // Dragging the strip left brings later letters under the needle.
      shiftFloat = wrapShift(dragStartShift - (e.clientX - dragStartX) / CELL);
      apply();
      report();
    });
    const release = () => {
      if (!dragging) return;
      dragging = false;
      glide();
    };
    viewport.addEventListener('pointerup', release);
    viewport.addEventListener('pointercancel', release);
    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      nudge(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
  }

  // The strip repeats every 26 letters, so the float can wrap freely.
  function wrapShift(s) {
    while (s >= 26) s -= 26;
    while (s < 0) s += 26;
    return s;
  }

  function apply() {
    // Position the strip so the middle copy's cell for the current float
    // sits exactly under the needle at the viewport's centre.
    const centre = viewport.clientWidth / 2 - CELL / 2;
    const pos = centre - SPAN - shiftFloat * CELL;
    strip.style.transform = `translateX(${pos}px)`;
  }

  function currentOffset() {
    return ((Math.round(shiftFloat) % 26) + 26) % 26;
  }

  function report() {
    const o = currentOffset();
    if (o !== offset) {
      offset = o;
      if (onShift) onShift(o);
    }
  }

  // After a drag: a breath of inertia, then ease onto the nearest letter.
  function glide() {
    const from = shiftFloat;
    const near = Math.round(from + velocity * 130);
    animateTo(near, 240);
  }

  function animateTo(targetInt, ms) {
    // Choose the representative of targetInt closest to the float, so a
    // nudge from 25 to 0 slides forward one cell instead of back 25.
    let target = targetInt;
    while (target - shiftFloat > 13) target -= 26;
    while (target - shiftFloat < -13) target += 26;
    const from = shiftFloat;
    const start = performance.now();
    cancelAnimationFrame(animId);
    const tick = (now) => {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 3);
      shiftFloat = wrapShift(from + (target - from) * eased);
      apply();
      report();
      if (t < 1) animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
  }

  function nudge(dir) {
    animateTo(Math.round(shiftFloat) + dir, 150);
  }

  function snapTo(targetOffset) {
    animateTo(targetOffset, 180);
  }

  // Instant, animation-free positioning — the demo states use this so a
  // screenshot can never catch the ring mid-glide.
  function jumpTo(targetOffset) {
    cancelAnimationFrame(animId);
    shiftFloat = ((targetOffset % 26) + 26) % 26;
    apply();
    offset = -1;                 // force the report below
    report();
  }

  function reset() {
    cancelAnimationFrame(animId);
    shiftFloat = 0;
    offset = 0;
    apply();
    if (onShift) onShift(0);
  }

  return {
    init(cb) { onShift = cb; build(); },
    nudge,
    snapTo,
    jumpTo,
    reset,
    getOffset: currentOffset,
  };
})();
