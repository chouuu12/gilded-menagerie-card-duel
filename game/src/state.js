// state.js — run state: the four rival keepers, relics, seeded shuffling,
// and starting a fresh duel. No rendering and no rules live here.

import { starterDeckIds } from './cards.js';

export const RIVALS = [
  { id: 'pippa-vale',   name: 'Pippa Vale',   title: 'Cub Tender',      suit: 'fang',   hat: 'cap',   hp: 22, bite: 6,  deckNote: 'Fang cubs, quick bites' },
  { id: 'brother-ansel', name: 'Brother Ansel', title: 'Aviary Keeper', suit: 'wing',   hat: 'hood',  hp: 27, bite: 7,  deckNote: 'Wing flock, sudden gusts' },
  { id: 'madame-silt',  name: 'Madame Silt',  title: 'River Keeper',    suit: 'scale',  hat: 'veil',  hp: 32, bite: 8,  deckNote: 'Scale coils, slow venom' },
  { id: 'countess-vey', name: 'Countess Vey', title: 'Antler Sovereign', suit: 'antler', hat: 'crown', hp: 38, bite: 10, deckNote: 'Antler court, heavy crowns' },
];

export const RELICS = [
  { id: 'brass-bell',    name: 'Brass Bell',    glyph: '◉', text: '+1 Energy on turn 1 of each duel.' },
  { id: 'velvet-leash-relic', name: 'Padded Leash', glyph: '▲', text: 'Pair Bond deals +1 more.' },
  { id: 'moonwater',     name: 'Moonwater Flask', glyph: '●', text: 'Heal 2 at the start of your turn.' },
  { id: 'iron-muzzle',   name: 'Iron Muzzle',   glyph: '◆', text: 'Start each duel with 5 Guard.' },
  { id: 'gilded-cage',   name: 'Gilded Cage',   glyph: '■', text: 'Full Menagerie deals +4 more.' },
  { id: 'scented-ribbon', name: 'Scented Ribbon', glyph: '✦', text: 'Draw 1 extra card each turn.' },
];

export const DIFFICULTIES = {
  gentle:   { id: 'gentle',   label: 'Gentle',   rivalHp: -4, rivalBite: -2, note: 'A friendly first visit' },
  standard: { id: 'standard', label: 'Standard', rivalHp: 0,  rivalBite: 0,  note: 'The keeper\u2019s honest test' },
  fierce:   { id: 'fierce',   label: 'Fierce',   rivalHp: 6,  rivalBite: 2,  note: 'The beasts are hungry' },
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(ids, rng) {
  const pile = [...ids];
  for (let i = pile.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pile[i], pile[j]] = [pile[j], pile[i]];
  }
  return pile;
}

export function createRun(difficultyId, seed) {
  return {
    screen: 'title',
    difficulty: DIFFICULTIES[difficultyId] ? difficultyId : 'standard',
    seed: seed || 20261218,
    rng: mulberry32(seed || 20261218),
    rivalIndex: 0,
    turn: 1,
    score: 0,
    deckIds: starterDeckIds(),
    relics: [],
    log: [],
    message: '',
    selected: -1,
    paused: false,
    muted: false,
    busy: false,
    draftChoices: [],
    stats: { damageDealt: 0, cardsPlayed: 0, combos: 0, duelsWon: 0, biggestHit: 0 },
    player: freshKeeper(32),
    rival: freshKeeper(22),
    intent: null,
    suitsThisTurn: [],
    playedThisTurn: [],
    empower: 0,
    lastPlayedId: null,
  };
}

function freshKeeper(maxHp) {
  return { hp: maxHp, maxHp, guard: 0, venom: 0, energy: 3, maxEnergy: 3, hand: [], deck: [], discard: [] };
}

export function hasRelic(state, relicId) {
  return state.relics.some((relic) => relic.id === relicId);
}

export function startDuel(state) {
  const rivalDef = RIVALS[state.rivalIndex];
  const diff = DIFFICULTIES[state.difficulty];
  state.turn = 1;
  state.suitsThisTurn = [];
  state.playedThisTurn = [];
  state.empower = 0;
  state.selected = -1;
  state.lastPlayedId = null;
  const carriedHp = state.player.hp;
  const carriedMax = state.player.maxHp;
  state.player = freshKeeper(carriedMax);
  state.player.hp = state.rivalIndex === 0 ? carriedMax : Math.min(carriedMax, carriedHp + 8);
  state.player.deck = shuffled(state.deckIds, state.rng);
  state.player.energy = 3 + (hasRelic(state, 'brass-bell') ? 1 : 0);
  state.player.maxEnergy = 3;
  state.player.guard = hasRelic(state, 'iron-muzzle') ? 5 : 0;
  const rivalHp = Math.max(10, rivalDef.hp + diff.rivalHp);
  state.rival = freshKeeper(rivalHp);
  state.rival.def = rivalDef;
  state.log = [`${rivalDef.name}, ${rivalDef.title}, opens the gate.`];
  state.message = `Duel ${state.rivalIndex + 1} of 4 — ${rivalDef.name}`;
  drawCards(state, 5);
  return state;
}

export function drawCards(state, count) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    if (state.player.hand.length >= 8) break;
    if (state.player.deck.length === 0) {
      if (state.player.discard.length === 0) break;
      state.player.deck = shuffled(state.player.discard, state.rng);
      state.player.discard = [];
      state.log.push('The discard pile is shuffled back in.');
    }
    const id = state.player.deck.pop();
    state.player.hand.push(id);
    drawn.push(id);
  }
  return drawn;
}

export function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 7) state.log = state.log.slice(-7);
}
