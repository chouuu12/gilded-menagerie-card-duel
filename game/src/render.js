// render.js — every screen as HTML: the title with its rival ladder, the
// duel table (hands, intent, relics, log), the draft, victory and defeat.

import { SUITS, SUIT_ORDER, beastArtSvg, cardById, keeperPortraitSvg, rarityLabel } from './cards.js';
import { DIFFICULTIES, RIVALS } from './state.js';
import { comboForPlay, previewPlay, suitComboHint } from './rules.js';
import { intentThreatLevel, rivalFaceUpHand } from './ai.js';

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function cardFaceHtml(card, options) {
  const opts = options || {};
  const suit = SUITS[card.suit];
  const classes = ['card', `suit-${card.suit}`, `rarity-${card.rarity}`];
  if (opts.small) classes.push('card-small');
  if (opts.selected) classes.push('card-selected');
  if (opts.unaffordable) classes.push('card-dim');
  if (opts.static) classes.push('card-static');
  const keyBadge = opts.keyLabel ? `<span class="card-key">${opts.keyLabel}</span>` : '';
  const comboBadge = opts.comboName ? `<span class="card-combo">${escapeHtml(opts.comboName)}!</span>` : '';
  return `<article class="${classes.join(' ')}" ${opts.attrs || ''} style="--suit:${suit.color};--suit-deep:${suit.deep}">
    <div class="card-art">${beastArtSvg(card)}</div>
    <span class="card-cost" title="Energy cost">${card.cost}</span>
    <span class="card-suit" title="${suit.name}">${suit.shape}</span>
    ${keyBadge}${comboBadge}
    <div class="card-body">
      <h3 class="card-name">${escapeHtml(card.name)}</h3>
      <p class="card-kind">${suit.shape} ${suit.name} · ${rarityLabel(card.rarity)}</p>
      <p class="card-text">${escapeHtml(card.text)}</p>
    </div>
    <span class="card-power" title="Power">${card.power > 0 ? card.power : '✦'}</span>
  </article>`;
}

export function hpBarHtml(keeper, label) {
  const pct = Math.max(0, Math.min(100, (keeper.hp / keeper.maxHp) * 100));
  const danger = pct <= 30 ? ' hp-danger' : '';
  return `<div class="hp-block">
    <div class="hp-label"><span>${label}</span><strong>${keeper.hp} / ${keeper.maxHp}</strong></div>
    <div class="hp-track"><div class="hp-fill${danger}" style="width:${pct.toFixed(1)}%"></div></div>
  </div>`;
}

export function statusChipsHtml(keeper) {
  const chips = [];
  if (keeper.guard > 0) chips.push(`<span class="chip chip-guard">◆ Guard ${keeper.guard}</span>`);
  if (keeper.venom > 0) chips.push(`<span class="chip chip-venom">● Venom ${keeper.venom}</span>`);
  if (chips.length === 0) chips.push('<span class="chip chip-none">No guard · no venom</span>');
  return `<div class="chips">${chips.join('')}</div>`;
}

export function energyGemsHtml(player) {
  let gems = '';
  for (let i = 0; i < Math.max(player.maxEnergy, player.energy); i++) {
    gems += `<span class="gem${i < player.energy ? ' gem-full' : ''}"></span>`;
  }
  return `<div class="energy-row"><span class="energy-label">Energy</span><span class="gems">${gems}</span><strong>${player.energy}/${player.maxEnergy}</strong></div>`;
}

export function relicRowHtml(state) {
  if (state.relics.length === 0) {
    return '<div class="relics"><span class="relic-empty">Relics: none yet — win a duel to draft one</span></div>';
  }
  const items = state.relics.map((relic) =>
    `<span class="relic" title="${escapeHtml(relic.text)}"><b>${relic.glyph}</b> ${escapeHtml(relic.name)}</span>`).join('');
  return `<div class="relics"><span class="relics-label">Relics</span>${items}</div>`;
}

export function comboTrackerHtml(state) {
  const shown = new Set(state.suitsThisTurn);
  const counts = {};
  state.suitsThisTurn.forEach((suit) => { counts[suit] = (counts[suit] || 0) + 1; });
  const pips = SUIT_ORDER.map((suitId) => {
    const suit = SUITS[suitId];
    const lit = shown.has(suitId) ? ' pip-lit' : '';
    const count = counts[suitId] > 1 ? `<small>×${counts[suitId]}</small>` : '';
    return `<span class="suit-pip${lit}" style="--suit:${suit.color}">${suit.shape} ${suit.name}${count}</span>`;
  }).join('');
  return `<div class="combo-tracker">
    <div class="combo-title">Suit combos — pair +2 · trio +5 · all four +8 &amp; draw 2</div>
    <div class="combo-pips">${pips}</div>
    <div class="combo-hint">${escapeHtml(suitComboHint(state))}</div>
  </div>`;
}

export function battleLogHtml(state) {
  const lines = state.log.slice(-5).map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  return `<div class="battle-log"><h4>Battle log</h4><ul>${lines}</ul></div>`;
}

export function intentBannerHtml(state) {
  const intent = state.intent;
  if (!intent) return '<div class="intent-banner intent-none">The rival is choosing…</div>';
  const threat = intentThreatLevel(intent);
  return `<div class="intent-banner threat-${threat}">
    <div class="intent-head"><span class="intent-icon">${intent.icon}</span> INTENT: ${escapeHtml(intent.label)}${intent.amount ? ` — ${intent.amount}` : ''}</div>
    <div class="intent-detail">${escapeHtml(intent.detail)}</div>
  </div>`;
}

export function ladderPipsHtml(state) {
  return RIVALS.map((rival, i) => {
    const suit = SUITS[rival.suit];
    const cls = i < state.rivalIndex ? 'ladder-done' : i === state.rivalIndex ? 'ladder-now' : 'ladder-next';
    const mark = i < state.rivalIndex ? '✓' : suit.shape;
    return `<span class="ladder-pip ${cls}" style="--suit:${suit.color}" title="${escapeHtml(rival.name)}">${mark}</span>`;
  }).join('<span class="ladder-link"></span>');
}

export function topBarHtml(state) {
  const diff = DIFFICULTIES[state.difficulty];
  return `<header id="top-bar">
    <div class="brand"><span class="brand-mark">✦</span> THE GILDED MENAGERIE</div>
    <div class="ladder" aria-label="Rival ladder">${ladderPipsHtml(state)}</div>
    <div class="top-stats">
      <span>Duel <strong>${Math.min(4, state.rivalIndex + 1)}/4</strong></span>
      <span>Turn <strong>${state.turn}</strong></span>
      <span>Score <strong>${state.score.toLocaleString('en-US')}</strong></span>
      <span class="diff-tag">${diff.label}</span>
      <button type="button" class="icon-btn" data-action="mute" title="Sound on/off">${state.muted ? '♪̸' : '♪'}</button>
      <button type="button" class="icon-btn" data-action="pause" title="Pause (Esc)">Ⅱ</button>
    </div>
  </header>`;
}

export function rivalPanelHtml(state) {
  const rival = state.rival;
  const def = rival.def;
  const suit = SUITS[def.suit];
  return `<aside class="panel rival-panel" style="--suit:${suit.color}">
    <div class="portrait" id="rival-portrait">${keeperPortraitSvg(def)}</div>
    <h2 class="rival-name">${escapeHtml(def.name)}</h2>
    <p class="rival-title">${suit.shape} ${escapeHtml(def.title)} · ${escapeHtml(def.deckNote)}</p>
    ${hpBarHtml(rival, 'Rival life')}
    ${statusChipsHtml(rival)}
    ${intentBannerHtml(state)}
    <div class="rival-facts">
      <span class="pile"><b>${def.bite}</b> Base bite</span>
      <span class="pile"><b>${suit.shape}</b> ${suit.name} deck</span>
      <span class="pile"><b>${state.rivalIndex + 1}/4</b> Ladder rung</span>
    </div>
    <div class="keeper-read"><b>Keeper\u2019s read:</b> ${{
      fang: 'Fang cubs bite fast and stack venom — guard early, then race.',
      wing: 'Wing flocks draw and surge — kill the owl before energy snowballs.',
      scale: 'Scale coils mend and poison — burst before the salve, venom through Guard.',
      antler: 'The Antler court hits like falling crowns — save Guard for rallied strikes.',
    }[def.suit]}</div>
    <p class="counter-tip">Counter it: Guard soaks strikes, Venom ignores Guard, a fast kill cancels a mend.</p>
  </aside>`;
}

export function keeperPanelHtml(state) {
  const player = state.player;
  return `<aside class="panel keeper-panel">
    <h2 class="keeper-name">You, the Keeper</h2>
    ${hpBarHtml(player, 'Your life')}
    ${statusChipsHtml(player)}
    ${energyGemsHtml(player)}
    ${relicRowHtml(state)}
    <div class="piles">
      <span class="pile"><b>${player.deck.length}</b> Draw pile</span>
      <span class="pile"><b>${player.discard.length}</b> Discard</span>
      <span class="pile"><b>${state.deckIds.length}</b> Deck size</span>
    </div>
    ${battleLogHtml(state)}
    <button type="button" id="end-turn-btn" data-action="end-turn" ${state.busy ? 'disabled' : ''}>
      End Turn <small>Enter</small>
    </button>
    <p class="keys-hint">Keys 1–8 play a card · Enter ends turn · Esc pauses</p>
  </aside>`;
}

export function tableHtml(state) {
  const rivalCards = rivalFaceUpHand(state).map((card) =>
    cardFaceHtml(card, { small: true, static: true })).join('');
  const handCards = state.player.hand.map((cardId, i) => {
    const card = cardById(cardId);
    const preview = previewPlay(state, card);
    const combo = comboForPlay(state, card);
    return cardFaceHtml(card, {
      keyLabel: String(i + 1),
      selected: state.selected === i,
      unaffordable: !preview.affordable,
      comboName: combo && state.selected === i ? combo.name : '',
      attrs: `data-hand-index="${i}" role="button" tabindex="0" aria-label="Play ${escapeHtml(card.name)}, cost ${card.cost}, power ${card.power}"`,
    });
  }).join('');
  const last = state.lastPlayedId ? cardById(state.lastPlayedId) : null;
  const arenaNote = last
    ? `Last played: <strong>${escapeHtml(last.name)}</strong>${state.empower ? ` · next beast +${state.empower}` : ''}`
    : 'Play beasts, chain suits, then end your turn.';
  return `${topBarHtml(state)}
  <main id="table-grid">
    ${rivalPanelHtml(state)}
    <section id="arena">
      <div class="rival-hand-label">${escapeHtml(state.rival.def.name)}\u2019s hand — face up, plan against it</div>
      <div class="rival-hand">${rivalCards}</div>
      <div id="arena-strip">
        ${comboTrackerHtml(state)}
        <div class="arena-note">${arenaNote}</div>
      </div>
      <div class="player-hand-label">Your hand — click a card or press its number</div>
      <div class="player-hand">${handCards}</div>
    </section>
    ${keeperPanelHtml(state)}
  </main>
  ${state.paused ? pauseOverlayHtml(state) : ''}`;
}

export function pauseOverlayHtml(state) {
  return `<div class="overlay"><div class="overlay-card">
    <h2>Paused</h2>
    <p>The beasts wait, politely. Score ${state.score.toLocaleString('en-US')} · Duel ${state.rivalIndex + 1} of 4 · Turn ${state.turn}.</p>
    <button type="button" class="big-btn" data-action="resume">Resume duel</button>
    <button type="button" class="ghost-btn" data-action="quit-title">Abandon run</button>
  </div></div>`;
}

export function suitLegendHtml() {
  const rows = SUIT_ORDER.map((suitId) => {
    const suit = SUITS[suitId];
    const blurb = {
      fang: 'bites and venom', wing: 'draw and energy',
      scale: 'guard and healing', antler: 'heavy crowns',
    }[suitId];
    return `<span class="legend-suit" style="--suit:${suit.color}"><b>${suit.shape} ${suit.name}</b> ${blurb}</span>`;
  }).join('');
  return `<div class="suit-legend">${rows}<span class="legend-suit" style="--suit:#f6ead2"><b>✦ Trick</b> keeper\u2019s tools</span></div>`;
}

export function titleHtml(state) {
  const showcase = ['old-mother-wolf', 'sun-herald-roc', 'abyss-leviathan', 'crowned-elk']
    .map((id) => cardFaceHtml(cardById(id), { small: true, static: true })).join('');
  const rivals = RIVALS.map((rival, i) => {
    const suit = SUITS[rival.suit];
    return `<div class="rival-card" style="--suit:${suit.color}">
      <div class="rival-card-art">${keeperPortraitSvg(rival)}</div>
      <div class="rival-card-body">
        <strong>${i + 1}. ${escapeHtml(rival.name)}</strong>
        <span>${suit.shape} ${escapeHtml(rival.title)} · ${rival.hp} life</span>
        <small>${escapeHtml(rival.deckNote)}</small>
      </div></div>`;
  }).join('');
  const diffButtons = Object.values(DIFFICULTIES).map((diff) =>
    `<button type="button" class="diff-btn${state.difficulty === diff.id ? ' diff-on' : ''}" data-action="difficulty" data-diff="${diff.id}">
      <strong>${diff.label}</strong><small>${escapeHtml(diff.note)}</small></button>`).join('');
  return `<main id="title-screen">
    <section class="title-left">
      <p class="title-kicker">A BEAST-KEEPER CARD DUEL</p>
      <h1>THE GILDED<br>MENAGERIE</h1>
      <p class="title-sub">Four rival keepers. Four suits of beasts. Chain pairs, trios and the
      Full Menagerie, read each rival\u2019s telegraphed intent, and draft a stronger menagerie after every win.</p>
      <div class="diff-row">${diffButtons}</div>
      <button type="button" class="big-btn start-btn" data-action="start">Open the Gates — Start Duel 1</button>
      <div class="how-to">
        <h3>How to play</h3>
        <ul>
          <li><b>Play beasts</b> with Energy (click, or keys 1–8). Power is damage; the gem is cost.</li>
          <li><b>Chain suits:</b> pair +2, trio +5, all four suits +8 and draw 2.</li>
          <li><b>Read the intent</b> banner, then Guard, race, or poison through it. Enter ends your turn.</li>
          <li><b>Draft 1 of 3</b> after each win — a new beast, a trick, or a relic.</li>
        </ul>
      </div>
      ${suitLegendHtml()}
    </section>
    <section class="title-right">
      <h2 class="ladder-title">The Rival Ladder</h2>
      <div class="rival-ladder">${rivals}</div>
      <div class="showcase-label">Legendary beasts of the four suits</div>
      <div class="showcase">${showcase}</div>
    </section>
  </main>`;
}

export function draftHtml(state) {
  const beaten = RIVALS[state.rivalIndex];
  const next = RIVALS[state.rivalIndex + 1];
  const choices = state.draftChoices.map((choice, i) => {
    if (choice.kind === 'relic') {
      const relic = choice.relic;
      return `<div class="draft-choice" data-draft-index="${i}" role="button" tabindex="0">
        <div class="relic-card"><span class="relic-glyph">${relic.glyph}</span>
        <h3>${escapeHtml(relic.name)}</h3><p class="card-kind">Relic · permanent</p>
        <p>${escapeHtml(relic.text)}</p></div>
        <span class="draft-key">Press ${i + 1}</span></div>`;
    }
    return `<div class="draft-choice" data-draft-index="${i}" role="button" tabindex="0">
      ${cardFaceHtml(choice.card, { static: true })}
      <span class="draft-key">Press ${i + 1}</span></div>`;
  }).join('');
  return `${topBarHtml(state)}
  <main id="draft-screen">
    <h1>${escapeHtml(beaten.name)} bows out!</h1>
    <p class="draft-sub">Score ${state.score.toLocaleString('en-US')} · You recover 8 life · Next: <strong>${escapeHtml(next.name)}</strong>, ${escapeHtml(next.title)} (${next.hp} life).
    Draft <strong>1 of 3</strong> for your menagerie:</p>
    ${relicRowHtml(state)}
    <div class="draft-row">${choices}</div>
    <p class="keys-hint">Click a choice or press 1–3</p>
    <div class="draft-reminder">Remember the chains: <b>pair +2 · trio +5 · all four suits +8 and draw 2</b>.
    A draft that completes a suit your deck lacks is often worth more than raw Power.</div>
  </main>`;
}

export function statsGridHtml(state) {
  const s = state.stats;
  const rows = [
    ['Final score', state.score.toLocaleString('en-US')],
    ['Duels won', `${s.duelsWon} / 4`],
    ['Damage dealt', String(s.damageDealt)],
    ['Biggest hit', String(s.biggestHit)],
    ['Cards played', String(s.cardsPlayed)],
    ['Suit combos', String(s.combos)],
    ['Deck size', String(state.deckIds.length)],
    ['Relics held', String(state.relics.length)],
  ];
  return `<div class="stats-grid">${rows.map(([k, v]) =>
    `<div class="stat-cell"><span>${k}</span><strong>${v}</strong></div>`).join('')}</div>`;
}

export function endLadderHtml(state, wonRun) {
  const items = RIVALS.map((rival, i) => {
    const beaten = wonRun || i < state.rivalIndex;
    const mark = beaten ? '<span class="mark">✓</span>' : '<span class="mark mark-lost">✕</span>';
    const note = beaten ? 'Bowed out' : i === state.rivalIndex ? 'Kept the keys' : 'Still waiting';
    return `<div class="end-ladder-item">
      <span class="thumb">${keeperPortraitSvg(rival)}</span>
      <span><strong>${escapeHtml(rival.name)}</strong><span>${escapeHtml(rival.title)} · ${note}</span></span>
      ${mark}</div>`;
  }).join('');
  return `<div class="end-ladder">${items}</div>`;
}

export function victoryHtml(state) {
  const championCard = cardFaceHtml(cardById('crowned-elk'), { static: true });
  return `<main id="end-screen" class="end-victory">
    <div class="end-rays" aria-hidden="true"></div>
    <p class="title-kicker">ALL FOUR KEEPERS BOW</p>
    <h1 class="end-title">CHAMPION OF<br>THE MENAGERIE</h1>
    <div class="end-layout">
      <div class="end-card">${championCard}</div>
      <div class="end-side">
        <p class="end-sub">Countess Vey lowers her crown. The beasts parade past your gate,
        ribbons flying, and the gilded keys are yours.</p>
        ${statsGridHtml(state)}
        ${relicRowHtml(state)}
        <button type="button" class="big-btn" data-action="play-again">Play Again — New Run</button>
        <p class="keys-hint">Press Enter to play again</p>
      </div>
    </div>
    ${endLadderHtml(state, true)}
  </main>`;
}

export function defeatHtml(state) {
  const rival = RIVALS[state.rivalIndex];
  const suit = SUITS[rival.suit];
  return `<main id="end-screen" class="end-defeat">
    <p class="title-kicker">THE GATES CLOSE, FOR NOW</p>
    <h1 class="end-title">THE MENAGERIE<br>KEEPS ITS KEYS</h1>
    <div class="end-layout">
      <div class="end-portrait" style="--suit:${suit.color}">
        ${keeperPortraitSvg(rival)}
        <strong>${escapeHtml(rival.name)}</strong>
        <span>${suit.shape} ${escapeHtml(rival.title)} · ${state.rival.hp} life left</span>
      </div>
      <div class="end-side">
        <p class="end-sub">${escapeHtml(rival.name)} locks the last gate and feeds your beasts an extra supper.
        Study the intent banner, guard the big strikes, and chain all four suits.</p>
        ${statsGridHtml(state)}
        <div class="tip-box"><b>Keeper\u2019s tip:</b> Venom ignores Guard, a pair is worth +2, and the
        Full Menagerie (+8, draw 2) wins races against a mend.</div>
        <button type="button" class="big-btn" data-action="play-again">Try Again — New Run</button>
        <p class="keys-hint">Press Enter to try again</p>
      </div>
    </div>
    ${endLadderHtml(state, false)}
  </main>`;
}

export function renderScreen(state) {
  if (state.screen === 'title') return titleHtml(state);
  if (state.screen === 'draft') return draftHtml(state);
  if (state.screen === 'victory') return victoryHtml(state);
  if (state.screen === 'defeat') return defeatHtml(state);
  return tableHtml(state);
}
