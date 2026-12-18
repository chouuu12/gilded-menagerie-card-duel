// input.js — keyboard and mouse: number keys play cards, Enter confirms or
// ends the turn, Esc pauses; clicks are delegated from the stage root.

export function bindKeyboard(handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key >= '1' && key <= '8') {
      handlers.onNumberKey(Number(key) - 1);
      event.preventDefault();
    } else if (key === 'Enter' || key === ' ') {
      handlers.onConfirmKey();
      event.preventDefault();
    } else if (key === 'Escape') {
      handlers.onEscapeKey();
      event.preventDefault();
    } else if (key === 'm' || key === 'M') {
      handlers.onMuteKey();
    }
  });
}

export function bindPointer(root, handlers) {
  root.addEventListener('click', (event) => {
    const actionEl = event.target.closest('[data-action]');
    if (actionEl) {
      handlers.onAction(actionEl.dataset.action, actionEl.dataset, actionEl);
      return;
    }
    const draftEl = event.target.closest('[data-draft-index]');
    if (draftEl) {
      handlers.onDraftChoice(Number(draftEl.dataset.draftIndex));
      return;
    }
    const cardEl = event.target.closest('[data-hand-index]');
    if (cardEl) handlers.onHandCard(Number(cardEl.dataset.handIndex), cardEl);
  });
  root.addEventListener('mouseover', (event) => {
    const cardEl = event.target.closest('[data-hand-index]');
    if (cardEl) handlers.onHoverCard(Number(cardEl.dataset.handIndex));
  });
}

export function fitStageToWindow(stage) {
  const fit = () => {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
  };
  window.addEventListener('resize', fit);
  fit();
  return fit;
}
