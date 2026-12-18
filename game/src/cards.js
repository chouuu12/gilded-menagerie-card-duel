// cards.js — the menagerie catalogue: four suits, every beast and trick card,
// and the illustrated inline-SVG scene painted on each card face.

export const SUITS = {
  fang:   { id: 'fang',   name: 'Fang',   shape: '▲', color: '#e5484d', deep: '#7c1d2e', sky: ['#ffd9a0', '#e5484d', '#5e1730'] },
  wing:   { id: 'wing',   name: 'Wing',   shape: '●', color: '#f0a832', deep: '#8a5a12', sky: ['#fff3c4', '#f0a832', '#7a4a16'] },
  scale:  { id: 'scale',  name: 'Scale',  shape: '◆', color: '#2bb3a3', deep: '#0f5f5c', sky: ['#c8f6e8', '#2bb3a3', '#0b3d4a'] },
  antler: { id: 'antler', name: 'Antler', shape: '■', color: '#9b6dd6', deep: '#4c2a7a', sky: ['#e6d4ff', '#9b6dd6', '#2c1a52'] },
  trick:  { id: 'trick',  name: 'Trick',  shape: '✦', color: '#f6ead2', deep: '#6b5a33', sky: ['#fff8e6', '#d9c48f', '#57482a'] },
};

export const SUIT_ORDER = ['fang', 'wing', 'scale', 'antler'];

// effect keys: guard, venom, draw, heal, energy, empower, parade (damage per suit shown)
export const CARD_POOL = [
  { id: 'bramble-wolf',    name: 'Bramble Wolf',    suit: 'fang',   cost: 1, power: 4,  rarity: 'common',    art: 'wolf',    text: 'A loyal first bite.' },
  { id: 'cinder-lynx',     name: 'Cinder Lynx',     suit: 'fang',   cost: 2, power: 6,  rarity: 'common',    art: 'lynx',    venom: 1, text: 'Venom 1. It never blinks.' },
  { id: 'velvet-boar',     name: 'Velvet Boar',     suit: 'fang',   cost: 2, power: 5,  rarity: 'common',    art: 'boar',    guard: 4, text: 'Guard 4. Tusks like gateposts.' },
  { id: 'old-mother-wolf', name: 'Old Mother Wolf', suit: 'fang',   cost: 3, power: 9,  rarity: 'legendary', art: 'wolf',    venom: 2, text: 'Venom 2. The pack remembers.' },
  { id: 'dawn-crane',      name: 'Dawn Crane',      suit: 'wing',   cost: 1, power: 3,  rarity: 'common',    art: 'crane',   draw: 1, text: 'Draw 1. First light, first move.' },
  { id: 'gilded-owl',      name: 'Gilded Owl',      suit: 'wing',   cost: 2, power: 5,  rarity: 'rare',      art: 'owl',     energy: 1, text: '+1 Energy. It budgets for you.' },
  { id: 'storm-moth',      name: 'Storm Moth',      suit: 'wing',   cost: 1, power: 4,  rarity: 'common',    art: 'moth',    venom: 1, text: 'Venom 1. Dust before thunder.' },
  { id: 'sun-herald-roc',  name: 'Sun Herald Roc',  suit: 'wing',   cost: 3, power: 8,  rarity: 'legendary', art: 'roc',     heal: 3, text: 'Heal 3. Morning, delivered.' },
  { id: 'river-turtle',    name: 'River Turtle',    suit: 'scale',  cost: 1, power: 2,  rarity: 'common',    art: 'turtle',  guard: 6, text: 'Guard 6. A living door.' },
  { id: 'glass-eel',       name: 'Glass Eel',       suit: 'scale',  cost: 2, power: 6,  rarity: 'common',    art: 'eel',     venom: 2, text: 'Venom 2. Clear as a threat.' },
  { id: 'pearl-serpent',   name: 'Pearl Serpent',   suit: 'scale',  cost: 2, power: 5,  rarity: 'rare',      art: 'serpent', heal: 3, text: 'Heal 3. It sheds yesterday.' },
  { id: 'abyss-leviathan', name: 'Abyss Leviathan', suit: 'scale',  cost: 4, power: 12, rarity: 'legendary', art: 'serpent', guard: 4, text: 'Guard 4. The deep stands up.' },
  { id: 'moon-goat',       name: 'Moon Goat',       suit: 'antler', cost: 1, power: 4,  rarity: 'common',    art: 'goat',    text: 'Headbutts first, asks later.' },
  { id: 'moss-stag',       name: 'Moss Stag',       suit: 'antler', cost: 2, power: 5,  rarity: 'common',    art: 'stag',    guard: 3, text: 'Guard 3. Old as the fence.' },
  { id: 'velvet-hart',     name: 'Velvet Hart',     suit: 'antler', cost: 3, power: 7,  rarity: 'rare',      art: 'stag',    draw: 1, text: 'Draw 1. Grace with antlers.' },
  { id: 'crowned-elk',     name: 'Crowned Elk',     suit: 'antler', cost: 4, power: 11, rarity: 'legendary', art: 'elk',     text: 'Every keeper bows. Briefly.' },
  { id: 'brass-whistle',   name: 'Brass Whistle',   suit: 'trick',  cost: 0, power: 0,  rarity: 'common',    art: 'whistle', energy: 1, draw: 1, text: '+1 Energy. Draw 1.' },
  { id: 'feeding-time',    name: 'Feeding Time',    suit: 'trick',  cost: 1, power: 0,  rarity: 'common',    art: 'bucket',  heal: 5, text: 'Heal 5. Buckets solve most things.' },
  { id: 'open-the-gate',   name: 'Open the Gate',   suit: 'trick',  cost: 1, power: 0,  rarity: 'common',    art: 'gate',    draw: 2, text: 'Draw 2. Something is coming.' },
  { id: 'velvet-leash',    name: 'Velvet Leash',    suit: 'trick',  cost: 1, power: 0,  rarity: 'rare',      art: 'leash',   empower: 4, text: 'Next beast this turn: +4 Power.' },
  { id: 'scent-bomb',      name: 'Scent Bomb',      suit: 'trick',  cost: 1, power: 0,  rarity: 'rare',      art: 'bomb',    venom: 3, text: 'Venom 3. Nobody asks twice.' },
  { id: 'grand-parade',    name: 'Grand Parade',    suit: 'trick',  cost: 2, power: 0,  rarity: 'legendary', art: 'parade',  parade: 3, text: 'Deal 3 per suit shown this turn.' },
];

export function cardById(id) {
  return CARD_POOL.find((card) => card.id === id);
}

export function starterDeckIds() {
  return [
    'bramble-wolf', 'bramble-wolf', 'dawn-crane', 'river-turtle', 'moon-goat',
    'velvet-boar', 'gilded-owl', 'glass-eel', 'moss-stag', 'storm-moth',
    'brass-whistle', 'feeding-time', 'open-the-gate',
  ];
}

export function draftableCardIds() {
  return CARD_POOL.map((card) => card.id);
}

function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function starField(seed, count, width, height) {
  let s = seed || 1;
  const next = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  let dots = '';
  for (let i = 0; i < count; i++) {
    const x = (next() * width).toFixed(1);
    const y = (next() * height * 0.62).toFixed(1);
    const r = (0.9 + next() * 1.7).toFixed(1);
    dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8e6" opacity="${(0.35 + next() * 0.6).toFixed(2)}"/>`;
  }
  return dots;
}

// Beast silhouettes, drawn on a 200x140 stage. Each returns dark shapes plus
// a few lit details (eyes, rim light) so the animal reads at thumbnail size.
const BEAST_ART = {
  wolf: (ink, glow) => `
    <path d="M28 108 L52 74 L78 66 L96 44 L104 30 L112 46 L132 40 L158 54 L172 48 L164 66 L140 74 L128 96 L134 118 L120 118 L112 100 L84 102 L78 118 L64 118 L60 100 L38 116 Z" fill="${ink}"/>
    <path d="M96 44 L104 30 L112 46 L104 50 Z" fill="${ink}"/>
    <circle cx="150" cy="56" r="3.4" fill="${glow}"/>
    <path d="M52 74 L78 66 L96 44" stroke="${glow}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>`,
  lynx: (ink, glow) => `
    <path d="M40 112 L58 78 L86 68 L104 46 L100 28 L116 42 L136 38 L158 52 L146 66 L126 72 L118 96 L126 118 L110 118 L102 100 L76 102 L70 118 L56 118 L54 100 L34 118 Z" fill="${ink}"/>
    <path d="M100 28 L96 14 M116 42 L122 26" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="140" cy="54" r="3.4" fill="${glow}"/>
    <path d="M58 78 L86 68 L104 46" stroke="${glow}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>`,
  boar: (ink, glow) => `
    <path d="M34 104 L44 72 L78 58 L118 58 L146 70 L168 84 L160 100 L138 102 L134 118 L118 118 L114 104 L76 104 L72 118 L56 118 L52 102 L36 112 Z" fill="${ink}"/>
    <path d="M150 96 Q168 92 166 78 Q176 94 158 104 Z" fill="#fff3d6"/>
    <circle cx="140" cy="76" r="3.4" fill="${glow}"/>
    <path d="M44 72 L78 58 L118 58" stroke="${glow}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`,
  crane: (ink, glow) => `
    <path d="M52 84 Q84 52 122 62 L162 40 L170 48 L128 76 Q96 104 60 100 Z" fill="${ink}"/>
    <path d="M70 92 L96 44 L128 30 L104 84 Z" fill="${ink}" opacity="0.88"/>
    <path d="M84 100 L80 128 M96 100 L100 128" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="158" cy="44" r="3" fill="${glow}"/>
    <path d="M52 84 Q84 52 122 62" stroke="${glow}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>`,
  owl: (ink, glow) => `
    <path d="M100 22 L118 38 Q142 52 140 88 Q138 120 100 126 Q62 120 60 88 Q58 52 82 38 Z" fill="${ink}"/>
    <path d="M82 38 L74 18 L94 30 M118 38 L126 18 L106 30" stroke="${ink}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="84" cy="66" r="11" fill="#fff3d6"/><circle cx="116" cy="66" r="11" fill="#fff3d6"/>
    <circle cx="84" cy="66" r="5.5" fill="${ink}"/><circle cx="116" cy="66" r="5.5" fill="${ink}"/>
    <path d="M94 82 L106 82 L100 92 Z" fill="${glow}"/>
    <path d="M72 104 Q100 116 128 104" stroke="${glow}" stroke-width="3" fill="none" opacity="0.8"/>`,
  moth: (ink, glow) => `
    <path d="M100 62 Q52 22 30 44 Q16 66 52 84 Q78 96 100 84 Z" fill="${ink}"/>
    <path d="M100 62 Q148 22 170 44 Q184 66 148 84 Q122 96 100 84 Z" fill="${ink}"/>
    <path d="M100 84 Q66 92 62 112 Q84 124 100 104 Q116 124 138 112 Q134 92 100 84 Z" fill="${ink}" opacity="0.9"/>
    <ellipse cx="100" cy="82" rx="9" ry="34" fill="${ink}"/>
    <path d="M94 50 Q78 30 62 28 M106 50 Q122 30 138 28" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="58" cy="58" r="7" fill="${glow}"/><circle cx="142" cy="58" r="7" fill="${glow}"/>`,
  roc: (ink, glow) => `
    <path d="M100 78 L34 30 Q26 66 58 84 L44 104 Q78 108 92 94 L92 122 L100 108 L108 122 L108 94 Q122 108 156 104 L142 84 Q174 66 166 30 Z" fill="${ink}"/>
    <circle cx="100" cy="66" r="13" fill="${ink}"/>
    <path d="M100 74 L112 84 L100 90 L88 84 Z" fill="${glow}"/>
    <circle cx="95" cy="63" r="2.8" fill="#fff3d6"/><circle cx="105" cy="63" r="2.8" fill="#fff3d6"/>`,
  turtle: (ink, glow) => `
    <path d="M34 104 Q40 62 96 56 Q152 62 160 104 Z" fill="${ink}"/>
    <path d="M160 92 Q182 84 184 70 Q196 88 172 104 Z" fill="${ink}"/>
    <path d="M56 104 L50 120 L72 120 L74 104 M122 104 L124 120 L146 120 L140 104" fill="${ink}"/>
    <path d="M62 84 Q96 66 132 84 M76 98 Q96 86 118 98" stroke="${glow}" stroke-width="3.4" fill="none" opacity="0.85"/>
    <circle cx="176" cy="82" r="3" fill="${glow}"/>`,
  eel: (ink, glow) => `
    <path d="M26 116 Q70 70 104 96 Q138 122 160 66" stroke="${ink}" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M26 116 Q70 70 104 96 Q138 122 160 66" stroke="${glow}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.75"/>
    <circle cx="164" cy="60" r="11" fill="${ink}"/>
    <circle cx="168" cy="57" r="3.2" fill="#fff3d6"/>
    <path d="M172 66 L186 72 L170 76 Z" fill="${ink}"/>`,
  serpent: (ink, glow) => `
    <path d="M34 122 Q34 88 78 88 Q122 88 122 62 Q122 40 150 38" stroke="${ink}" stroke-width="19" fill="none" stroke-linecap="round"/>
    <path d="M34 122 Q34 88 78 88 Q122 88 122 62" stroke="${glow}" stroke-width="3.4" fill="none" opacity="0.7"/>
    <path d="M146 26 Q172 26 176 42 Q172 56 148 54 Q136 40 146 26 Z" fill="${ink}"/>
    <path d="M174 42 L192 36 M174 46 L190 52" stroke="#e5484d" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="160" cy="38" r="3.4" fill="#fff3d6"/>`,
  goat: (ink, glow) => `
    <path d="M44 108 L56 76 L96 66 L124 50 L148 54 L142 72 L122 78 L118 100 L126 118 L110 118 L102 102 L74 102 L68 118 L54 118 L54 100 L38 116 Z" fill="${ink}"/>
    <path d="M128 50 Q118 28 98 30 Q116 20 132 40 M140 52 Q138 28 120 24 Q140 18 148 42" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M138 72 L146 90 L132 84 Z" fill="${ink}"/>
    <circle cx="138" cy="62" r="3.2" fill="${glow}"/>`,
  stag: (ink, glow) => `
    <path d="M40 108 L54 78 L92 68 L120 52 L146 56 L140 74 L120 80 L116 100 L124 118 L108 118 L100 102 L72 102 L66 118 L52 118 L52 100 L34 116 Z" fill="${ink}"/>
    <path d="M126 52 Q112 24 88 22 M112 36 L96 30 M118 44 L104 34 M138 54 Q136 24 116 14 M134 36 L120 26" stroke="${ink}" stroke-width="5.4" fill="none" stroke-linecap="round"/>
    <circle cx="136" cy="64" r="3.2" fill="${glow}"/>
    <path d="M54 78 L92 68 L120 52" stroke="${glow}" stroke-width="3" fill="none" opacity="0.8"/>`,
  elk: (ink, glow) => `
    <path d="M36 110 L50 76 L92 64 L122 46 L152 52 L144 72 L122 78 L118 100 L128 120 L110 120 L102 102 L70 102 L64 120 L48 120 L48 100 L30 118 Z" fill="${ink}"/>
    <path d="M128 46 Q104 12 72 16 M108 28 L88 22 M116 38 L96 30 M144 50 Q140 14 112 6 M140 30 L122 20" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M92 64 L118 100 L84 104 L66 78 Z" fill="${ink}" opacity="0.85"/>
    <circle cx="140" cy="60" r="3.4" fill="${glow}"/>`,
  whistle: (ink, glow) => `
    <path d="M52 78 L128 62 L150 76 Q152 104 122 110 L84 112 Q52 110 50 92 Z" fill="${ink}"/>
    <rect x="128" y="52" width="34" height="16" rx="4" fill="${ink}"/>
    <circle cx="92" cy="88" r="13" fill="${glow}"/>
    <path d="M66 52 Q58 36 70 28 M92 48 Q84 30 98 22 M118 46 Q112 28 126 22" stroke="${glow}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`,
  bucket: (ink, glow) => `
    <path d="M62 58 L138 58 L128 122 L72 122 Z" fill="${ink}"/>
    <path d="M62 58 Q100 24 138 58" stroke="${ink}" stroke-width="6" fill="none"/>
    <ellipse cx="100" cy="58" rx="38" ry="8" fill="${glow}"/>
    <circle cx="84" cy="46" r="9" fill="${glow}"/><circle cx="106" cy="40" r="11" fill="${glow}"/><circle cx="122" cy="48" r="8" fill="${glow}"/>
    <path d="M70 84 L130 84" stroke="${glow}" stroke-width="4" opacity="0.8"/>`,
  gate: (ink, glow) => `
    <path d="M44 126 L44 44 Q100 18 156 44 L156 126 L140 126 L140 56 Q100 36 60 56 L60 126 Z" fill="${ink}"/>
    <path d="M76 126 L76 62 M100 126 L100 52 M124 126 L124 62" stroke="${ink}" stroke-width="7"/>
    <circle cx="100" cy="96" r="17" fill="${glow}"/>
    <path d="M88 96 L112 96 M100 84 L100 108" stroke="${ink}" stroke-width="4.4"/>`,
  leash: (ink, glow) => `
    <path d="M58 122 Q40 70 84 52 Q128 34 142 66 Q152 94 122 104" stroke="${ink}" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="58" cy="122" r="13" fill="none" stroke="${glow}" stroke-width="6"/>
    <path d="M122 104 L146 122 L128 128 L112 112 Z" fill="${glow}"/>
    <path d="M84 52 Q128 34 142 66" stroke="${glow}" stroke-width="3" fill="none" opacity="0.8"/>`,
  bomb: (ink, glow) => `
    <circle cx="96" cy="92" r="40" fill="${ink}"/>
    <path d="M96 52 Q96 34 116 28" stroke="${ink}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M124 14 L130 28 L144 22 L134 34 L146 42 L130 42 L132 56 L122 44 L110 52 L116 38 L102 36 L114 28 Z" fill="${glow}"/>
    <circle cx="82" cy="78" r="8" fill="#fff3d6" opacity="0.85"/>`,
  parade: (ink, glow) => `
    <path d="M24 34 L100 58 L176 34 L176 50 L100 74 L24 50 Z" fill="${ink}"/>
    <path d="M40 44 L40 84 M72 54 L72 92 M104 58 L104 96 M136 54 L136 92 M164 44 L164 84" stroke="${glow}" stroke-width="4"/>
    <circle cx="40" cy="94" r="9" fill="${glow}"/><circle cx="72" cy="102" r="9" fill="${glow}"/>
    <circle cx="104" cy="106" r="9" fill="${glow}"/><circle cx="136" cy="102" r="9" fill="${glow}"/>
    <circle cx="164" cy="94" r="9" fill="${glow}"/>`,
};

// A full illustrated scene for one card: gradient sky in its suit colours, a
// moon or sun, stars, layered hills or waves, then the beast silhouette.
export function beastArtSvg(card) {
  const suit = SUITS[card.suit];
  const seed = hashSeed(card.id);
  const gid = `sky-${card.id}`;
  const moonX = 34 + (seed % 5) * 30;
  const watery = card.suit === 'scale';
  const foreground = watery
    ? `<path d="M0 116 Q25 104 50 116 T100 116 T150 116 T200 116 L200 140 L0 140 Z" fill="${suit.deep}" opacity="0.92"/>
       <path d="M0 128 Q25 118 50 128 T100 128 T150 128 T200 128" stroke="#c8f6e8" stroke-width="3" fill="none" opacity="0.75"/>`
    : `<path d="M0 122 Q40 104 84 118 T200 112 L200 140 L0 140 Z" fill="${suit.deep}" opacity="0.94"/>
       <path d="M14 130 l4 -12 M30 132 l3 -10 M168 130 l4 -12 M184 132 l3 -10" stroke="${suit.color}" stroke-width="3" stroke-linecap="round"/>`;
  const beast = (BEAST_ART[card.art] || BEAST_ART.wolf)('#221133', suit.color);
  return `<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${suit.sky[0]}"/><stop offset="0.55" stop-color="${suit.sky[1]}"/>
      <stop offset="1" stop-color="${suit.sky[2]}"/></linearGradient></defs>
    <rect width="200" height="140" fill="url(#${gid})"/>
    ${starField(seed, 16, 200, 140)}
    <circle cx="${moonX}" cy="34" r="19" fill="#fff3d6" opacity="0.95"/>
    <circle cx="${moonX + 9}" cy="29" r="16" fill="${suit.sky[1]}" opacity="0.55"/>
    <path d="M0 96 Q50 70 104 88 T200 80 L200 140 L0 140 Z" fill="${suit.deep}" opacity="0.45"/>
    ${beast}
    ${foreground}
  </svg>`;
}

// Rival keeper portraits: hat, face and coat in the rival's suit colours,
// with the suit shape worn like a brooch. Original, geometric, readable small.
export function keeperPortraitSvg(rival) {
  const suit = SUITS[rival.suit];
  const gid = `portrait-${rival.id}`;
  const hats = {
    cap: `<path d="M52 52 Q100 14 148 52 L156 62 L44 62 Z" fill="${suit.deep}"/><circle cx="100" cy="34" r="9" fill="${suit.color}"/>`,
    hood: `<path d="M48 96 Q40 30 100 22 Q160 30 152 96 L132 96 Q138 48 100 42 Q62 48 68 96 Z" fill="${suit.deep}"/>`,
    veil: `<path d="M52 118 L58 44 Q100 18 142 44 L148 118 L128 118 L124 56 Q100 40 76 56 L72 118 Z" fill="${suit.deep}"/><circle cx="100" cy="34" r="8" fill="${suit.color}"/><path d="M58 44 Q100 18 142 44" stroke="${suit.color}" stroke-width="4" fill="none"/>`,
    crown: `<path d="M58 58 L66 26 L86 46 L100 20 L114 46 L134 26 L142 58 Z" fill="#e8b64c"/><circle cx="100" cy="42" r="6" fill="${suit.color}"/>`,
  };
  return `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${suit.sky[1]}"/><stop offset="1" stop-color="${suit.sky[2]}"/></linearGradient></defs>
    <rect width="200" height="150" fill="url(#${gid})"/>
    ${starField(hashSeed(rival.id), 12, 200, 150)}
    <circle cx="168" cy="30" r="15" fill="#fff3d6" opacity="0.9"/>
    <path d="M40 150 Q46 108 100 104 Q154 108 160 150 Z" fill="${suit.deep}"/>
    <path d="M84 108 L100 132 L116 108 L108 104 L100 116 L92 104 Z" fill="#f6ead2"/>
    <ellipse cx="100" cy="76" rx="34" ry="38" fill="#f2c79b"/>
    <circle cx="87" cy="74" r="4" fill="#2a1a33"/><circle cx="113" cy="74" r="4" fill="#2a1a33"/>
    <path d="M88 94 Q100 101 112 94" stroke="#8a4a3a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="76" cy="88" r="6" fill="${suit.color}" opacity="0.45"/>
    <circle cx="124" cy="88" r="6" fill="${suit.color}" opacity="0.45"/>
    ${hats[rival.hat] || hats.cap}
    <circle cx="100" cy="140" r="11" fill="${suit.color}"/>
    <text x="100" y="146" text-anchor="middle" font-size="15" font-weight="bold" fill="#221133">${suit.shape}</text>
  </svg>`;
}

export function rarityLabel(rarity) {
  return { common: 'Common', rare: 'Rare', legendary: 'Legendary' }[rarity] || 'Common';
}
