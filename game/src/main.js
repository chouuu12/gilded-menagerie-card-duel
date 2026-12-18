// main.js — boot and turn flow for The Gilded Menagerie: title, duels against
// four rival keepers, drafting between wins, and seeded screenshot states.

import { cardById, draftableCardIds } from './cards.js';
import { RELICS, createRun, shuffled, startDuel } from './state.js';
import { awardDuelWin, beginPlayerTurn, duelOutcome, playCardFromHand, tickVenom } from './rules.js';
import { executeRivalIntent, planRivalIntent } from './ai.js';
import { renderScreen } from './render.js';
import { bindKeyboard, bindPointer, fitStageToWindow } from './input.js';
import { burstConfetti, floatDamageNumber, flyCardToArena, pulseElement, shakeStage } from './animations.js';
import * as sfx from './audio.js';

const stage = document.getElementById('stage');
const screenRoot = document.getElementById('screen');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');
const seed = Number(params.get('seed')) || 20261218;

let state = createRun('standard', seed);

function paint() {
  screenRoot.innerHTML = renderScreen(state);
  statusLine.textContent = `${state.message || state.screen}. Score ${state.score}.`;
}

function announce(message) {
  state.message = message;
  statusLine.textContent = message;
}

function startRun(difficulty) {
  const muted = state.muted;
  state = createRun(difficulty || state.difficulty, seed + Math.floor(Math.random() * 100000));
  state.muted = muted;
  sfx.setMuted(muted);
  state.screen = 'table';
  startDuel(state);
  planRivalIntent(state);
  announce(state.message);
  paint();
  sfx.sfxDrawCard();
}

function finishDuelIfEnded() {
  const outcome = duelOutcome(state);
  if (!outcome) return false;
  if (outcome === 'lost') {
    state.screen = 'defeat';
    announce('Defeat. The menagerie keeps its keys.');
    paint();
    sfx.sfxLoseSting();
    return true;
  }
  awardDuelWin(state);
  if (state.rivalIndex >= 3) {
    state.screen = 'victory';
    announce('Victory! Champion of the Menagerie.');
    paint();
    burstConfetti(110, false);
    sfx.sfxWinFanfare();
    return true;
  }
  state.screen = 'draft';
  state.draftChoices = rollDraftChoices(state);
  announce('Duel won. Draft one of three.');
  paint();
  sfx.sfxDraft();
  return true;
}

function rollDraftChoices(run) {
  const cardIds = shuffled(draftableCardIds(), run.rng);
  const ownedRelics = new Set(run.relics.map((relic) => relic.id));
  const freeRelics = RELICS.filter((relic) => !ownedRelics.has(relic.id));
  const choices = [
    { kind: 'card', card: cardById(cardIds[0]) },
    { kind: 'card', card: cardById(cardIds[1]) },
  ];
  if (freeRelics.length > 0) {
    choices.push({ kind: 'relic', relic: freeRelics[Math.floor(run.rng() * freeRelics.length)] });
  } else {
    choices.push({ kind: 'card', card: cardById(cardIds[2]) });
  }
  return shuffled(choices, run.rng);
}

function chooseDraft(index) {
  const choice = state.draftChoices[index];
  if (!choice || state.screen !== 'draft') return;
  if (choice.kind === 'relic') {
    state.relics.push(choice.relic);
    announce(`Relic drafted: ${choice.relic.name}.`);
  } else {
    state.deckIds.push(choice.card.id);
    announce(`Drafted ${choice.card.name} into your deck.`);
  }
  state.rivalIndex += 1;
  state.screen = 'table';
  startDuel(state);
  planRivalIntent(state);
  paint();
  sfx.sfxPlayCard();
}

function playHandCard(index, cardElement) {
  if (state.screen !== 'table' || state.busy || state.paused) return;
  const cardId = state.player.hand[index];
  if (!cardId) return;
  const card = cardById(cardId);
  if (state.player.energy < card.cost) {
    announce(`Not enough Energy for ${card.name} (cost ${card.cost}).`);
    pulseElement('.energy-row');
    sfx.sfxClick();
    return;
  }
  if (cardElement) flyCardToArena(cardElement);
  const events = playCardFromHand(state, index);
  if (!events) return;
  sfx.sfxPlayCard();
  paint();
  if (events.damage > 0 || events.blocked > 0) {
    floatDamageNumber(events.damage > 0 ? `-${events.damage}` : 'BLOCKED', '#rival-portrait', events.damage >= 10 ? 'big' : 'hit');
    sfx.sfxBite(events.damage >= 10);
    if (events.damage >= 8) shakeStage(events.damage);
  }
  if (events.combo) {
    floatDamageNumber(events.combo.name.toUpperCase(), '#arena-strip', 'combo');
    sfx.sfxCombo();
  }
  if (card.venom) sfx.sfxVenom();
  if (card.guard) sfx.sfxGuard();
  announce(`${card.name} played. Rival life ${state.rival.hp}.`);
  window.setTimeout(() => { if (!finishDuelIfEnded()) paint(); }, 420);
}

function endTurn() {
  if (state.screen !== 'table' || state.busy || state.paused) return;
  state.busy = true;
  state.selected = -1;
  paint();
  window.setTimeout(() => {
    tickVenom(state, 'rival');
    paint();
    if (finishDuelIfEnded()) { state.busy = false; return; }
    const result = executeRivalIntent(state);
    paint();
    if (result && result.damage > 0) {
      floatDamageNumber(`-${result.damage}`, '.keeper-panel', result.damage >= 10 ? 'big' : 'hurt');
      sfx.sfxHurt();
      if (result.damage >= 8) shakeStage(result.damage);
    }
    if (result && result.intent.kind === 'venom') sfx.sfxVenom();
    if (result && result.intent.kind === 'guard') sfx.sfxGuard();
    window.setTimeout(() => {
      tickVenom(state, 'player');
      if (finishDuelIfEnded()) { state.busy = false; return; }
      state.rival.guard = 0;
      beginPlayerTurn(state);
      planRivalIntent(state);
      state.busy = false;
      announce(`Turn ${state.turn}. Intent: ${state.intent.label}.`);
      paint();
      sfx.sfxDrawCard();
    }, 650);
  }, 450);
}

function onAction(action, dataset) {
  sfx.ensureAudio();
  if (action === 'difficulty') { state.difficulty = dataset.diff; sfx.sfxClick(); paint(); }
  else if (action === 'start') startRun(state.difficulty);
  else if (action === 'play-again') { state.screen = 'title'; paint(); }
  else if (action === 'end-turn') endTurn();
  else if (action === 'pause') { state.paused = true; paint(); }
  else if (action === 'resume') { state.paused = false; paint(); }
  else if (action === 'quit-title') { state.paused = false; state.screen = 'title'; paint(); }
  else if (action === 'mute') {
    state.muted = !state.muted;
    sfx.setMuted(state.muted);
    paint();
  }
}

function onNumberKey(index) {
  sfx.ensureAudio();
  if (state.screen === 'draft') chooseDraft(index);
  else if (state.screen === 'table') {
    const el = document.querySelector(`[data-hand-index="${index}"]`);
    playHandCard(index, el);
  }
}

function onConfirmKey() {
  sfx.ensureAudio();
  if (state.screen === 'title') startRun(state.difficulty);
  else if (state.screen === 'table' && !state.paused) endTurn();
  else if (state.screen === 'victory' || state.screen === 'defeat') { state.screen = 'title'; paint(); }
  else if (state.paused) { state.paused = false; paint(); }
}

function onEscapeKey() {
  if (state.screen === 'table') { state.paused = !state.paused; paint(); }
  else if (state.screen !== 'title') { state.screen = 'title'; paint(); }
}

// Seeded screenshot states (?shot=table|title|victory|defeat): real renders of
// the game's own screens at their richest, used for the entry screenshots.
function seedShotState(kind) {
  state = createRun('standard', 20261218);
  document.body.classList.add('shot-mode');
  if (kind === 'title') {
    state.screen = 'title';
    return;
  }
  if (kind === 'table') {
    state.screen = 'table';
    state.rivalIndex = 2;
    state.turn = 6;
    state.score = 1240;
    state.relics = [RELICS[0], RELICS[2], RELICS[4]];
    state.deckIds = [...state.deckIds, 'cinder-lynx', 'velvet-hart', 'scent-bomb'];
    startDuel(state);
    state.turn = 6;
    state.player.hp = 24;
    state.player.guard = 6;
    state.player.energy = 3;
    state.player.maxEnergy = 4;
    state.player.hand = ['old-mother-wolf', 'dawn-crane', 'moon-goat', 'pearl-serpent', 'grand-parade'];
    state.player.deck = state.player.deck.slice(0, 7);
    state.player.discard = ['bramble-wolf', 'river-turtle', 'storm-moth', 'glass-eel', 'moss-stag', 'brass-whistle', 'velvet-boar', 'gilded-owl', 'open-the-gate'];
    state.rival.hp = 18;
    state.rival.guard = 4;
    state.rival.venom = 3;
    state.suitsThisTurn = ['fang', 'wing', 'scale'];
    state.playedThisTurn = ['cinder-lynx', 'storm-moth', 'glass-eel'];
    state.lastPlayedId = 'glass-eel';
    state.selected = 2;
    state.intent = {
      kind: 'maul', label: 'Mauling Swipe', icon: '▲', amount: 9,
      detail: 'Deal 9 damage to you. Guard up or race it.',
    };
    state.log = [
      'Turn 6. Energy 4, drew 2.',
      'Cinder Lynx strikes for 6. Venom 1.',
      'Storm Moth strikes for 4. Wing shown.',
      'Glass Eel strikes for 6. Madame Silt gains Venom 2 (total 3).',
      'Three suits shown — Moon Goat completes the Full Menagerie!',
    ];
    state.message = 'Duel 3 of 4 — Madame Silt. Intent: Mauling Swipe 9.';
    return;
  }
  if (kind === 'draft') {
    state.screen = 'draft';
    state.rivalIndex = 1;
    state.score = 980;
    state.relics = [RELICS[0]];
    state.draftChoices = rollDraftChoices(state);
    state.message = 'Duel won. Draft one of three.';
    return;
  }
  if (kind === 'victory') {
    state.screen = 'victory';
    state.rivalIndex = 3;
    state.score = 2840;
    state.relics = [RELICS[0], RELICS[2], RELICS[4]];
    state.deckIds = [...state.deckIds, 'cinder-lynx', 'velvet-hart', 'abyss-leviathan'];
    state.stats = { damageDealt: 131, cardsPlayed: 34, combos: 9, duelsWon: 4, biggestHit: 19 };
    state.message = 'Victory! Champion of the Menagerie.';
    return;
  }
  if (kind === 'defeat') {
    state.screen = 'defeat';
    state.rivalIndex = 3;
    state.score = 1715;
    state.relics = [RELICS[1], RELICS[3]];
    state.deckIds = [...state.deckIds, 'storm-moth', 'velvet-leash'];
    state.stats = { damageDealt: 96, cardsPlayed: 27, combos: 6, duelsWon: 3, biggestHit: 14 };
    startDuel(state);
    state.rival.hp = 7;
    state.player.hp = 0;
    state.screen = 'defeat';
    state.message = 'Defeat against Countess Vey.';
  }
}

function bootGame() {
  fitStageToWindow(stage);
  bindKeyboard({
    onNumberKey,
    onConfirmKey,
    onEscapeKey,
    onMuteKey: () => onAction('mute', {}),
  });
  bindPointer(screenRoot, {
    onAction,
    onDraftChoice: (index) => { sfx.ensureAudio(); chooseDraft(index); },
    onHandCard: (index, el) => { sfx.ensureAudio(); playHandCard(index, el); },
    onHoverCard: (index) => {
      if (state.screen === 'table' && state.selected !== index && !shotMode) {
        state.selected = index;
        paint();
      }
    },
  });
  if (shotMode) {
    seedShotState(shotMode);
    paint();
    if (shotMode === 'victory') burstConfetti(64, true);
  } else {
    state.screen = 'title';
    paint();
  }
}

bootGame();
