// animations.js — feel: floating damage numbers, screen shake on big hits,
// a played card flying to the arena, and confetti when the menagerie cheers.

export function stageElement() {
  return document.getElementById('stage');
}

export function fxLayer() {
  return document.getElementById('fx-layer');
}

export function floatDamageNumber(text, anchorSelector, tone) {
  const layer = fxLayer();
  const anchor = document.querySelector(anchorSelector);
  if (!layer || !anchor) return;
  const stage = stageElement();
  const stageBox = stage.getBoundingClientRect();
  const box = anchor.getBoundingClientRect();
  const scale = stageBox.width / 1280 || 1;
  const el = document.createElement('div');
  el.className = `float-number tone-${tone || 'hit'}`;
  el.textContent = text;
  el.style.left = `${(box.left - stageBox.left + box.width / 2) / scale}px`;
  el.style.top = `${(box.top - stageBox.top) / scale}px`;
  layer.appendChild(el);
  window.setTimeout(() => el.remove(), 1150);
}

export function shakeStage(strength) {
  const stage = stageElement();
  if (!stage) return;
  stage.classList.remove('shake-small', 'shake-big');
  void stage.offsetWidth;
  stage.classList.add(strength >= 10 ? 'shake-big' : 'shake-small');
  window.setTimeout(() => stage.classList.remove('shake-small', 'shake-big'), 480);
}

export function flyCardToArena(cardElement) {
  const layer = fxLayer();
  const arena = document.getElementById('arena-strip');
  if (!layer || !cardElement || !arena) return;
  const stage = stageElement();
  const stageBox = stage.getBoundingClientRect();
  const scale = stageBox.width / 1280 || 1;
  const from = cardElement.getBoundingClientRect();
  const to = arena.getBoundingClientRect();
  const ghost = cardElement.cloneNode(true);
  ghost.className = 'card-ghost';
  ghost.style.left = `${(from.left - stageBox.left) / scale}px`;
  ghost.style.top = `${(from.top - stageBox.top) / scale}px`;
  ghost.style.width = `${from.width / scale}px`;
  ghost.style.height = `${from.height / scale}px`;
  layer.appendChild(ghost);
  requestAnimationFrame(() => {
    ghost.style.transform = `translate(${(to.left + to.width / 2 - from.left - from.width / 2) / scale}px, ${(to.top + to.height / 2 - from.top - from.height / 2) / scale}px) scale(0.55) rotate(-4deg)`;
    ghost.style.opacity = '0.15';
  });
  window.setTimeout(() => ghost.remove(), 460);
}

const CONFETTI_COLORS = ['#e5484d', '#f0a832', '#2bb3a3', '#9b6dd6', '#f6ead2', '#e8b64c'];

export function burstConfetti(count, seedStatic) {
  const layer = fxLayer();
  if (!layer) return;
  const total = count || 90;
  for (let i = 0; i < total; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const drift = seedStatic ? (i * 137) % 1280 : Math.random() * 1280;
    piece.style.left = `${drift}px`;
    if (seedStatic) piece.style.top = `${(i * 53) % 640}px`;
    piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    piece.style.animationDelay = `${seedStatic ? -(i % 12) * 0.22 : Math.random() * 0.5}s`;
    piece.style.transform = `rotate(${(i * 47) % 360}deg)`;
    if (i % 3 === 0) piece.style.borderRadius = '50%';
    layer.appendChild(piece);
    if (!seedStatic) window.setTimeout(() => piece.remove(), 3400);
  }
}

export function pulseElement(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  el.classList.remove('pulse-once');
  void el.offsetWidth;
  el.classList.add('pulse-once');
}
