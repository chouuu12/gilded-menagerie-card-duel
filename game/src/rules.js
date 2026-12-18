// rules.js — how a turn resolves: suit combos, playing a card, venom ticks,
// guard absorbing hits, scoring, and checking whether a duel has ended.

import { cardById, SUITS } from './cards.js';
import { drawCards, hasRelic, pushLog } from './state.js';

export const COMBO_RULES = [
  { name: 'Pair Bond', need: '2 of a suit in one turn', bonus: '+2 damage' },
  { name: 'Trio Chorus', need: '3 of a suit in one turn', bonus: '+5 damage' },
  { name: 'Full Menagerie', need: 'all 4 suits in one turn', bonus: '+8 damage, draw 2' },
];

export function suitCountThisTurn(state, suit) {
  return state.suitsThisTurn.filter((shown) => shown === suit).length;
}

export function distinctSuitsThisTurn(state) {
  return [...new Set(state.suitsThisTurn)];
}

// The combo a card would trigger if played right now, for preview and play.
export function comboForPlay(state, card) {
  if (!card || card.suit === 'trick') return null;
  const already = suitCountThisTurn(state, card.suit);
  const distinctAfter = new Set([...state.suitsThisTurn, card.suit]).size;
  if (distinctAfter === 4 && distinctSuitsThisTurn(state).length === 3) {
    return { name: 'Full Menagerie', bonus: 8 + (hasRelic(state, 'gilded-cage') ? 4 : 0), draw: 2 };
  }
  if (already === 2) return { name: 'Trio Chorus', bonus: 5, draw: 0 };
  if (already === 1) return { name: 'Pair Bond', bonus: 2 + (hasRelic(state, 'velvet-leash-relic') ? 1 : 0), draw: 0 };
  return null;
}

export function previewPlay(state, card) {
  const combo = comboForPlay(state, card);
  let damage = card.power || 0;
  if (card.power > 0 && state.empower > 0) damage += state.empower;
  if (combo) damage += combo.bonus;
  if (card.parade) damage += card.parade * distinctSuitsThisTurn(state).length;
  return { damage, combo, affordable: state.player.energy >= card.cost };
}

export function dealDamageToRival(state, amount, sourceName) {
  const blocked = Math.min(state.rival.guard, amount);
  state.rival.guard -= blocked;
  const through = amount - blocked;
  state.rival.hp = Math.max(0, state.rival.hp - through);
  state.stats.damageDealt += through;
  state.stats.biggestHit = Math.max(state.stats.biggestHit, through);
  state.score += through * 10;
  if (blocked > 0) pushLog(state, `${sourceName}: ${blocked} soaked by Guard, ${through} through.`);
  return { blocked, through };
}

export function dealDamageToPlayer(state, amount, sourceName) {
  const blocked = Math.min(state.player.guard, amount);
  state.player.guard -= blocked;
  const through = amount - blocked;
  state.player.hp = Math.max(0, state.player.hp - through);
  if (blocked > 0) pushLog(state, `${sourceName}: your Guard soaks ${blocked}.`);
  return { blocked, through };
}

export function playCardFromHand(state, handIndex) {
  const cardId = state.player.hand[handIndex];
  const card = cardById(cardId);
  if (!card || state.player.energy < card.cost) return null;
  const preview = previewPlay(state, card);
  state.player.energy -= card.cost;
  state.player.hand.splice(handIndex, 1);
  state.player.discard.push(cardId);
  state.playedThisTurn.push(cardId);
  state.lastPlayedId = cardId;
  state.stats.cardsPlayed += 1;
  if (card.suit !== 'trick') state.suitsThisTurn.push(card.suit);

  const events = { card, combo: preview.combo, damage: 0, blocked: 0 };
  if (preview.damage > 0) {
    const hit = dealDamageToRival(state, preview.damage, card.name);
    events.damage = hit.through;
    events.blocked = hit.blocked;
    pushLog(state, `${card.name} strikes for ${preview.damage}.`);
  } else {
    pushLog(state, `${card.name} is played.`);
  }
  if (card.power > 0 && state.empower > 0) state.empower = 0;
  if (preview.combo) {
    state.stats.combos += 1;
    state.score += preview.combo.bonus * 15;
    pushLog(state, `${preview.combo.name}! +${preview.combo.bonus} damage.`);
    if (preview.combo.draw) drawCards(state, preview.combo.draw);
  }
  if (card.guard) { state.player.guard += card.guard; pushLog(state, `Guard +${card.guard} (now ${state.player.guard}).`); }
  if (card.venom) { state.rival.venom += card.venom; pushLog(state, `${state.rival.def.name} gains Venom ${card.venom} (total ${state.rival.venom}).`); }
  if (card.heal) {
    const healed = Math.min(card.heal, state.player.maxHp - state.player.hp);
    state.player.hp += healed;
    pushLog(state, `You recover ${healed} life.`);
  }
  if (card.energy) { state.player.energy += card.energy; pushLog(state, `Energy +${card.energy}.`); }
  if (card.empower) { state.empower += card.empower; pushLog(state, `Next beast: +${card.empower} Power.`); }
  if (card.draw) { const drawn = drawCards(state, card.draw); pushLog(state, `Drew ${drawn.length} card${drawn.length === 1 ? '' : 's'}.`); }
  state.selected = -1;
  return events;
}

export function tickVenom(state, who) {
  const keeper = who === 'rival' ? state.rival : state.player;
  if (keeper.venom <= 0) return 0;
  const amount = keeper.venom;
  keeper.hp = Math.max(0, keeper.hp - amount);
  keeper.venom = Math.max(0, keeper.venom - 1);
  if (who === 'rival') { state.stats.damageDealt += amount; state.score += amount * 10; }
  pushLog(state, `Venom bites ${who === 'rival' ? state.rival.def.name : 'you'} for ${amount}.`);
  return amount;
}

export function beginPlayerTurn(state) {
  state.turn += 1;
  state.suitsThisTurn = [];
  state.playedThisTurn = [];
  state.empower = 0;
  state.player.guard = 0;
  state.player.maxEnergy = Math.min(5, 3 + Math.floor((state.turn - 1) / 3));
  state.player.energy = state.player.maxEnergy;
  if (hasRelic(state, 'moonwater')) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 2);
    pushLog(state, 'Moonwater Flask restores 2 life.');
  }
  const drawCount = 2 + (hasRelic(state, 'scented-ribbon') ? 1 : 0);
  drawCards(state, drawCount);
  pushLog(state, `Turn ${state.turn}. Energy ${state.player.energy}, drew ${drawCount}.`);
}

export function duelOutcome(state) {
  if (state.rival.hp <= 0) return 'won';
  if (state.player.hp <= 0) return 'lost';
  return null;
}

export function awardDuelWin(state) {
  state.stats.duelsWon += 1;
  const bonus = 300 + state.player.hp * 10 + Math.max(0, 12 - state.turn) * 25;
  state.score += bonus;
  pushLog(state, `Duel won. Bonus +${bonus} score.`);
  return bonus;
}

export function suitComboHint(state) {
  const shown = distinctSuitsThisTurn(state);
  if (shown.length === 0) return 'Show suits this turn: pair +2, trio +5, all four +8.';
  const names = shown.map((suit) => `${SUITS[suit].shape} ${SUITS[suit].name}`).join('  ');
  if (shown.length === 3) return `Shown: ${names} — one more suit completes the Full Menagerie!`;
  return `Shown: ${names}`;
}
