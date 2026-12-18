// ai.js — the rival keeper's brain: a telegraphed intent every turn that the
// player can read and counter, plus the face-up hand the rival shows off.

import { CARD_POOL } from './cards.js';
import { DIFFICULTIES, pushLog } from './state.js';
import { dealDamageToPlayer } from './rules.js';

export const INTENT_KINDS = {
  maul:   { kind: 'maul',   label: 'Mauling Swipe', icon: '▲', verb: 'will strike you' },
  guard:  { kind: 'guard',  label: 'Gate Stance',   icon: '◆', verb: 'will raise Guard' },
  venom:  { kind: 'venom',  label: 'Venom Spit',    icon: '●', verb: 'will poison you' },
  mend:   { kind: 'mend',   label: 'Keeper\u2019s Salve', icon: '✦', verb: 'will recover life' },
  rally:  { kind: 'rally',  label: 'Rallying Roar', icon: '■', verb: 'will strike twice as hard next' },
};

export function planRivalIntent(state) {
  const rival = state.rival;
  const diff = DIFFICULTIES[state.difficulty];
  const bite = Math.max(3, rival.def.bite + diff.rivalBite + Math.floor(state.turn / 4));
  const hurt = rival.hp <= rival.maxHp * 0.35;
  const roll = state.rng();
  let intent;
  if (hurt && roll < 0.34) {
    intent = { ...INTENT_KINDS.mend, amount: 6, detail: `Recover 6 life. Finish ${rival.def.name} now!` };
  } else if (roll < 0.58) {
    intent = { ...INTENT_KINDS.maul, amount: bite, detail: `Deal ${bite} damage to you. Guard up or race it.` };
  } else if (roll < 0.74) {
    intent = { ...INTENT_KINDS.guard, amount: 7, detail: 'Gain 7 Guard. Venom ignores Guard.' };
  } else if (roll < 0.9) {
    intent = { ...INTENT_KINDS.venom, amount: 2, detail: 'Give you Venom 2. It ticks every turn.' };
  } else {
    intent = { ...INTENT_KINDS.rally, amount: bite + 4, detail: `Next strike hits for ${bite + 4}. End it fast.` };
    intent.rallyNext = true;
  }
  if (state.rival.rallyBonus) {
    intent = { ...INTENT_KINDS.maul, amount: bite + state.rival.rallyBonus, detail: `Rallied strike for ${bite + state.rival.rallyBonus} damage!` };
    state.rival.rallyBonus = 0;
  }
  state.intent = intent;
  return intent;
}

export function executeRivalIntent(state) {
  const intent = state.intent;
  if (!intent) return null;
  const rival = state.rival;
  let result = { intent, damage: 0, blocked: 0 };
  if (intent.kind === 'maul') {
    const hit = dealDamageToPlayer(state, intent.amount, intent.label);
    result = { ...result, damage: hit.through, blocked: hit.blocked };
    pushLog(state, `${rival.def.name}: ${intent.label} for ${intent.amount}.`);
  } else if (intent.kind === 'guard') {
    rival.guard += intent.amount;
    pushLog(state, `${rival.def.name} raises Guard to ${rival.guard}.`);
  } else if (intent.kind === 'venom') {
    state.player.venom += intent.amount;
    pushLog(state, `${rival.def.name} spits venom. Your Venom: ${state.player.venom}.`);
  } else if (intent.kind === 'mend') {
    rival.hp = Math.min(rival.maxHp, rival.hp + intent.amount);
    pushLog(state, `${rival.def.name} recovers ${intent.amount} life.`);
  } else if (intent.kind === 'rally') {
    rival.rallyBonus = 4;
    pushLog(state, `${rival.def.name} rallies the beasts. Next strike +4.`);
  }
  return result;
}

// The rival's hand is face-up on purpose: you plan against what you can see.
// It is drawn from beasts of the rival's own suit, strongest first.
export function rivalFaceUpHand(state) {
  const suit = state.rival.def.suit;
  const themed = CARD_POOL.filter((card) => card.suit === suit);
  const others = CARD_POOL.filter((card) => card.suit !== suit && card.suit !== 'trick');
  const offset = state.turn % themed.length;
  const rotated = [...themed.slice(offset), ...themed.slice(0, offset)];
  return [...rotated.slice(0, 3), others[(state.turn + state.rivalIndex) % others.length]];
}

export function intentThreatLevel(intent) {
  if (!intent) return 'none';
  if (intent.kind === 'maul' && intent.amount >= 11) return 'deadly';
  if (intent.kind === 'maul' || intent.kind === 'rally') return 'danger';
  return 'watch';
}
