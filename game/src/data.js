// KAYON — The Shadow Deck. All names, puppets, cards and places below are
// original inventions for this game. The data tables are the single source
// of truth: every count printed on the cover and in the README is read from
// these arrays at runtime, never typed twice.
//
// The one sharp mechanic: THE LAMP. Five heights (Ember, Low, Centre, High,
// Blaze) set the length of every shadow on the kelir screen. SHADOW cards
// grow stronger as the lamp sinks; LIGHT cards grow stronger as it rises.
// Cards, relics, oils and enemy intents all push the lamp around, so the
// player is always fighting over the light itself.

export const LAMP_LEVELS = [
  { name: 'Ember',  shadowLength: '×3.0', shadowBonus: 6,  lightBonus: -4 },
  { name: 'Low',    shadowLength: '×2.0', shadowBonus: 3,  lightBonus: -2 },
  { name: 'Centre', shadowLength: '×1.0', shadowBonus: 0,  lightBonus: 0 },
  { name: 'High',   shadowLength: '×0.5', shadowBonus: -2, lightBonus: 3 },
  { name: 'Blaze',  shadowLength: '×0.25', shadowBonus: -4, lightBonus: 6 },
];

// Card opcodes understood by the effect interpreter in engine.js:
// dmg, dmgAll, hits (per-hit, count), block, draw, energy, heal, lamp
// (shift), lampSet, vuln, weak, rot, frail, str, dex, regen, splinter,
// ritual, exhaustHand (random), gold, maxhp, retainBlock, copyDraw.
// A card: id, name, cost, type, rarity, tag (SHADOW/LIGHT/NEUTRAL), target
// (needs an enemy), text, ops, upgraded text, upgraded ops, keywords.
const C = (id, name, cost, type, rarity, tag, target, text, ops, upText, upOps, kw = []) =>
  ({ id, name, cost, type, rarity, tag, target, text, ops, upText, upOps, kw });

export const CARD_LIBRARY_48 = [
  // ---- Starter deck: 5 String Slash, 4 Kelir Guard, 1 Kayon Rising ----
  C('string-slash', 'String Slash', 1, 'Attack', 'starter', 'NEUTRAL', true,
    'Deal 6 damage.', [['dmg', 6]], 'Deal 9 damage.', [['dmg', 9]]),
  C('kelir-guard', 'Kelir Guard', 1, 'Skill', 'starter', 'NEUTRAL', false,
    'Gain 5 Block.', [['block', 5]], 'Gain 8 Block.', [['block', 8]]),
  C('kayon-rising', 'Kayon Rising', 1, 'Skill', 'starter', 'SHADOW', false,
    'Lower the lamp by 1. Draw 1 card.', [['lamp', -1], ['draw', 1]],
    'Lower the lamp by 1. Draw 2 cards.', [['lamp', -1], ['draw', 2]]),
  // ---- Common reward pool ----
  C('long-shadow', 'Long Shadow', 1, 'Attack', 'common', 'SHADOW', true,
    'Deal 7 damage. SHADOW: stronger in a low lamp.', [['dmg', 7]],
    'Deal 10 damage. SHADOW.', [['dmg', 10]]),
  C('candle-jab', 'Candle Jab', 0, 'Attack', 'common', 'LIGHT', true,
    'Deal 4 damage. LIGHT: stronger in a high lamp.', [['dmg', 4]],
    'Deal 6 damage. LIGHT.', [['dmg', 6]]),
  C('brass-string', 'Brass String', 1, 'Attack', 'common', 'NEUTRAL', true,
    'Deal 5 damage twice.', [['hits', 5, 2]], 'Deal 7 damage twice.', [['hits', 7, 2]]),
  C('screen-veil', 'Screen Veil', 1, 'Skill', 'common', 'NEUTRAL', false,
    'Gain 7 Block.', [['block', 7]], 'Gain 10 Block.', [['block', 10]]),
  C('dim-the-wick', 'Dim the Wick', 0, 'Skill', 'common', 'SHADOW', false,
    'Lower the lamp by 1. Gain 3 Block.', [['lamp', -1], ['block', 3]],
    'Lower the lamp by 1. Gain 6 Block.', [['lamp', -1], ['block', 6]]),
  C('raise-the-flame', 'Raise the Flame', 0, 'Skill', 'common', 'LIGHT', false,
    'Raise the lamp by 1. Gain 3 Block.', [['lamp', 1], ['block', 3]],
    'Raise the lamp by 1. Gain 6 Block.', [['lamp', 1], ['block', 6]]),
  C('puppet-step', 'Puppet Step', 1, 'Skill', 'common', 'NEUTRAL', false,
    'Gain 4 Block. Draw 1 card.', [['block', 4], ['draw', 1]],
    'Gain 7 Block. Draw 1 card.', [['block', 7], ['draw', 1]]),
  C('ink-dart', 'Ink Dart', 1, 'Attack', 'common', 'SHADOW', true,
    'Deal 4 damage. Apply 2 Shadow Rot.', [['dmg', 4], ['rot', 2]],
    'Deal 6 damage. Apply 3 Shadow Rot.', [['dmg', 6], ['rot', 3]]),
  C('gong-tap', 'Gong Tap', 1, 'Attack', 'common', 'NEUTRAL', false,
    'Deal 5 damage to ALL enemies.', [['dmgAll', 5]],
    'Deal 8 damage to ALL enemies.', [['dmgAll', 8]]),
  C('soft-hands', 'Soft Hands', 1, 'Skill', 'common', 'NEUTRAL', true,
    'Apply 2 Weak. Gain 4 Block.', [['weak', 2], ['block', 4]],
    'Apply 3 Weak. Gain 6 Block.', [['weak', 3], ['block', 6]]),
  C('oil-slick', 'Oil Slick', 1, 'Skill', 'common', 'NEUTRAL', true,
    'Apply 2 Vulnerable.', [['vuln', 2]], 'Apply 3 Vulnerable.', [['vuln', 3]]),
  C('night-rehearsal', 'Night Rehearsal', 1, 'Skill', 'common', 'NEUTRAL', false,
    'Draw 2 cards. Exhaust.', [['draw', 2]], 'Draw 3 cards. Exhaust.', [['draw', 3]], ['exhaust']),
  C('rod-and-string', 'Rod and String', 2, 'Attack', 'common', 'NEUTRAL', true,
    'Deal 13 damage.', [['dmg', 13]], 'Deal 17 damage.', [['dmg', 17]]),
  C('parchment-wall', 'Parchment Wall', 2, 'Skill', 'common', 'NEUTRAL', false,
    'Gain 12 Block.', [['block', 12]], 'Gain 16 Block.', [['block', 16]]),
  C('ember-kick', 'Ember Kick', 1, 'Attack', 'common', 'LIGHT', true,
    'Deal 8 damage. Raise the lamp by 1.', [['dmg', 8], ['lamp', 1]],
    'Deal 11 damage. Raise the lamp by 1.', [['dmg', 11], ['lamp', 1]]),
  C('umbra-lunge', 'Umbra Lunge', 1, 'Attack', 'common', 'SHADOW', true,
    'Deal 8 damage. Lower the lamp by 1.', [['dmg', 8], ['lamp', -1]],
    'Deal 11 damage. Lower the lamp by 1.', [['dmg', 11], ['lamp', -1]]),
  C('held-breath', 'Held Breath', 0, 'Skill', 'common', 'NEUTRAL', false,
    'Gain 4 Block. Retain.', [['block', 4]], 'Gain 7 Block. Retain.', [['block', 7]], ['retain']),
  // ---- Uncommon reward pool ----
  C('shadow-of-the-tree', 'Shadow of the Tree', 2, 'Attack', 'uncommon', 'SHADOW', false,
    'Deal 10 damage to ALL enemies. SHADOW.', [['dmgAll', 10]],
    'Deal 14 damage to ALL enemies. SHADOW.', [['dmgAll', 14]]),
  C('blinding-flare', 'Blinding Flare', 1, 'Skill', 'uncommon', 'LIGHT', false,
    'Set the lamp to Blaze. Apply 1 Weak to ALL enemies.',
    [['lampSet', 4], ['weakAll', 1]],
    'Set the lamp to Blaze. Apply 2 Weak to ALL enemies.',
    [['lampSet', 4], ['weakAll', 2]]),
  C('total-eclipse', 'Total Eclipse', 1, 'Skill', 'uncommon', 'SHADOW', false,
    'Set the lamp to Ember. Gain 6 Block.',
    [['lampSet', 0], ['block', 6]],
    'Set the lamp to Ember. Gain 10 Block.',
    [['lampSet', 0], ['block', 10]]),
  C('dalang-fingers', "Dalang's Fingers", 1, 'Skill', 'uncommon', 'NEUTRAL', false,
    'Gain 1 Energy. Draw 1 card. Exhaust.', [['energy', 1], ['draw', 1]],
    'Gain 1 Energy. Draw 2 cards. Exhaust.', [['energy', 1], ['draw', 2]], ['exhaust']),
  C('splintered-rod', 'Splintered Rod', 1, 'Power', 'uncommon', 'NEUTRAL', false,
    'Gain 3 Splinter (attackers take 3).', [['splinter', 3]],
    'Gain 5 Splinter.', [['splinter', 5]]),
  C('slow-rot', 'Slow Rot', 1, 'Skill', 'uncommon', 'SHADOW', true,
    'Apply 5 Shadow Rot.', [['rot', 5]], 'Apply 7 Shadow Rot.', [['rot', 7]]),
  C('twin-puppets', 'Twin Puppets', 2, 'Attack', 'uncommon', 'NEUTRAL', true,
    'Deal 4 damage 3 times.', [['hits', 4, 3]], 'Deal 6 damage 3 times.', [['hits', 6, 3]]),
  C('golden-thread', 'Golden Thread', 1, 'Skill', 'uncommon', 'NEUTRAL', false,
    'Gain 2 Dexterity.', [['dex', 2]], 'Gain 3 Dexterity.', [['dex', 3]]),
  C('iron-voice', 'Iron Voice', 1, 'Power', 'uncommon', 'NEUTRAL', false,
    'Gain 2 Strength.', [['str', 2]], 'Gain 3 Strength.', [['str', 3]]),
  C('second-act', 'Second Act', 1, 'Skill', 'uncommon', 'NEUTRAL', false,
    'Draw 3 cards. Discard a random card.', [['draw', 3], ['discardRandom', 1]],
    'Draw 4 cards. Discard a random card.', [['draw', 4], ['discardRandom', 1]]),
  C('lamp-keeper-stance', "Lamp-Keeper's Stance", 2, 'Power', 'uncommon', 'NEUTRAL', false,
    'Your Block is retained between turns.', [['retainBlock', 1]],
    'Retained Block, and gain 8 Block now.', [['retainBlock', 1], ['block', 8]]),
  C('mirror-puppet', 'Mirror Puppet', 1, 'Skill', 'uncommon', 'NEUTRAL', false,
    'Add a copy of a random card in hand to your hand. Exhaust.',
    [['copyDraw', 1]], 'Add 2 copies. Exhaust.', [['copyDraw', 2]], ['exhaust']),
  C('feast-of-ash', 'Feast of Ash', 1, 'Attack', 'uncommon', 'SHADOW', true,
    'Deal 9 damage. Heal 3 HP.', [['dmg', 9], ['heal', 3]],
    'Deal 12 damage. Heal 5 HP.', [['dmg', 12], ['heal', 5]]),
  C('sunrise-strike', 'Sunrise Strike', 2, 'Attack', 'uncommon', 'LIGHT', true,
    'Deal 16 damage. LIGHT.', [['dmg', 16]], 'Deal 21 damage. LIGHT.', [['dmg', 21]]),
  C('midnight-strike', 'Midnight Strike', 2, 'Attack', 'uncommon', 'SHADOW', true,
    'Deal 16 damage. SHADOW.', [['dmg', 16]], 'Deal 21 damage. SHADOW.', [['dmg', 21]]),
  C('incense-cloud', 'Incense Cloud', 1, 'Skill', 'uncommon', 'NEUTRAL', false,
    'Apply 1 Frail and 1 Weak to ALL enemies.',
    [['frailAll', 1], ['weakAll', 1]],
    'Apply 2 Frail and 1 Weak to ALL enemies.',
    [['frailAll', 2], ['weakAll', 1]]),
  // ---- Rare reward pool ----
  C('the-last-lamp-falls', 'The Last Lamp Falls', 3, 'Attack', 'rare', 'SHADOW', false,
    'Deal 22 damage to ALL enemies. Set the lamp to Ember.',
    [['dmgAll', 22], ['lampSet', 0]],
    'Deal 30 damage to ALL enemies. Set the lamp to Ember.',
    [['dmgAll', 30], ['lampSet', 0]]),
  C('dawn-of-the-court', 'Dawn of the Court', 3, 'Attack', 'rare', 'LIGHT', false,
    'Deal 22 damage to ALL enemies. Set the lamp to Blaze.',
    [['dmgAll', 22], ['lampSet', 4]],
    'Deal 30 damage to ALL enemies. Set the lamp to Blaze.',
    [['dmgAll', 30], ['lampSet', 4]]),
  C('grand-kayon', 'Grand Kayon', 2, 'Power', 'rare', 'NEUTRAL', false,
    'At the start of your turn, draw 1 extra card and gain 4 Block.',
    [['ritualDraw', 1]], 'Draw 1 extra and gain 7 Block each turn.',
    [['ritualDraw', 1], ['block', 3]]),
  C('puppet-master', 'Puppet Master', 2, 'Skill', 'rare', 'NEUTRAL', false,
    'Gain 2 Energy. Draw 2 cards. Exhaust.',
    [['energy', 2], ['draw', 2]],
    'Gain 2 Energy. Draw 3 cards. Exhaust.',
    [['energy', 2], ['draw', 3]], ['exhaust']),
  C('thousand-strings', 'Thousand Strings', 2, 'Attack', 'rare', 'NEUTRAL', true,
    'Deal 3 damage 6 times.', [['hits', 3, 6]], 'Deal 4 damage 6 times.', [['hits', 4, 6]]),
  C('heart-of-brass', 'Heart of Brass', 2, 'Power', 'rare', 'NEUTRAL', false,
    'Gain 4 Strength and 4 Dexterity.', [['str', 4], ['dex', 4]],
    'Gain 6 Strength and 6 Dexterity.', [['str', 6], ['dex', 6]]),
  C('burning-screen', 'Burning Screen', 1, 'Attack', 'rare', 'LIGHT', true,
    'Deal 12 damage. Apply 3 Vulnerable. Exhaust.',
    [['dmg', 12], ['vuln', 3]],
    'Deal 16 damage. Apply 4 Vulnerable. Exhaust.',
    [['dmg', 16], ['vuln', 4]], ['exhaust']),
  C('shadow-royalty', 'Shadow Royalty', 2, 'Skill', 'rare', 'SHADOW', false,
    'Gain Block equal to 10 plus your shadow bonus, twice over.',
    [['blockShadowDouble', 10]],
    'Gain Block equal to 14 plus your shadow bonus, twice over.',
    [['blockShadowDouble', 14]]),
  C('offering-bowl', 'Offering Bowl', 0, 'Skill', 'rare', 'NEUTRAL', false,
    'Exhaust a random card in hand. Gain 2 Energy. Draw 2.',
    [['exhaustRandom', 1], ['energy', 2], ['draw', 2]],
    'Exhaust a random card in hand. Gain 2 Energy. Draw 3.',
    [['exhaustRandom', 1], ['energy', 2], ['draw', 3]]),
  C('eternal-rehearsal', 'Eternal Rehearsal', 1, 'Power', 'rare', 'NEUTRAL', false,
    'Gain 2 Regen. Your Shadow Rot also heals you.',
    [['regen', 2], ['rotHeal', 1]],
    'Gain 4 Regen. Your Shadow Rot also heals you.',
    [['regen', 4], ['rotHeal', 1]]),
  C('final-bow', 'Final Bow', 2, 'Attack', 'rare', 'NEUTRAL', true,
    'Deal 10 damage. Gain gold equal to the damage dealt. Exhaust.',
    [['dmgGold', 10]], 'Deal 16 damage. Gain gold equal to damage. Exhaust.',
    [['dmgGold', 16]], ['exhaust']),
  C('two-moons', 'Two Moons', 1, 'Skill', 'rare', 'NEUTRAL', false,
    'Move the lamp to the opposite end. Draw 2 cards.',
    [['lampFlip', 1], ['draw', 2]],
    'Move the lamp to the opposite end. Draw 3 cards.',
    [['lampFlip', 1], ['draw', 3]]),
];
export const CARD_BY_ID = Object.fromEntries(CARD_LIBRARY_48.map(c => [c.id, c]));
export const STARTER_DECK_10 = [
  'string-slash', 'string-slash', 'string-slash', 'string-slash', 'string-slash',
  'kelir-guard', 'kelir-guard', 'kelir-guard', 'kelir-guard', 'kayon-rising',
];

// Enemy moves: kind attack/block/buff/debuff/lamp/multi/rot; amt scales by act.
// intentLabel is what the bubble shows the player, worded exactly.
const M = (name, kind, amt, label) => ({ name, kind, amt, label });
const E = (id, name, act, tier, hp, shape, hue, moves, blurb) =>
  ({ id, name, act, tier, hp, shape, hue, moves, blurb });

export const ENEMY_BESTIARY_18 = [
  // Act I — The Village Screen (4 normal, 1 elite, 1 boss)
  E('rice-puppet', 'Rice-Sack Puppet', 1, 'normal', [26, 32], 'round', '#8a5a2b', [
    M('Sack Slap', 'attack', 6, 'ATTACK 6'), M('Brace', 'block', 6, 'BLOCK +6'),
    M('Sack Slap', 'attack', 7, 'ATTACK 7')], 'Stuffed with last harvest. Smells of rain.'),
  E('lantern-moth', 'Lantern Moth', 1, 'normal', [22, 28], 'moth', '#b07d2b', [
    M('Wing Buffet', 'attack', 5, 'ATTACK 5'), M('Chase the Flame', 'lamp', 1, 'RAISES THE LAMP'),
    M('Dust Scales', 'debuff', 1, 'APPLIES FRAIL')], 'It loves the lamp more than you do.'),
  E('bamboo-sentry', 'Bamboo Sentry', 1, 'normal', [30, 38], 'tall', '#5d7a35', [
    M('Spear Thrust', 'attack', 8, 'ATTACK 8'), M('Bamboo Wall', 'block', 9, 'BLOCK +9'),
    M('Spear Thrust', 'attack', 8, 'ATTACK 8')], 'Carved from one stalk, jointed at every knuckle.'),
  E('ink-sprite', 'Ink Sprite', 1, 'normal', [20, 26], 'sprite', '#3d3d5c', [
    M('Ink Spit', 'rot', 3, 'SHADOW ROT 3'), M('Smudge', 'debuff', 1, 'APPLIES WEAK'),
    M('Ink Spit', 'rot', 3, 'SHADOW ROT 3')], 'A blot that learned to walk off the page.'),
  E('gong-keeper', 'The Gong-Keeper', 1, 'elite', [62, 70], 'gong', '#7a3b2e', [
    M('Gong Crash', 'attack', 11, 'ATTACK 11'), M('Resonance', 'buff', 2, 'GAINS STRENGTH'),
    M('Double Beat', 'multi', 5, 'ATTACK 5×2'), M('Deep Breath', 'block', 12, 'BLOCK +12')],
    'Every beat it keeps is a debt you owe.'),
  E('village-elder', 'Elder of the Village Screen', 1, 'boss', [105, 115], 'elder', '#6b4a8a', [
    M('Cane of Office', 'attack', 12, 'ATTACK 12'), M('Dim the Village', 'lamp', -1, 'DIMS THE LAMP'),
    M('Summon the Choir', 'buff', 3, 'GAINS STRENGTH'), M('Cane of Office', 'attack', 14, 'ATTACK 14'),
    M('Old Parchment', 'block', 16, 'BLOCK +16')],
    'He has watched ten thousand nights of plays. He is done watching.'),
  // Act II — The Drowned Pendopo (4 normal, 1 elite, 1 boss)
  E('drowned-dancer', 'Drowned Dancer', 2, 'normal', [42, 52], 'dancer', '#2e6b7a', [
    M('Wet Silk Slash', 'attack', 10, 'ATTACK 10'), M('Slow Current', 'debuff', 1, 'APPLIES WEAK'),
    M('Wet Silk Slash', 'attack', 11, 'ATTACK 11')], 'Her fans still open under water.'),
  E('mud-colossus', 'Mud Colossus', 2, 'normal', [58, 70], 'colossus', '#5c4a33', [
    M('Mud Fist', 'attack', 13, 'ATTACK 13'), M('Settle', 'block', 14, 'BLOCK +14'),
    M('Mud Fist', 'attack', 13, 'ATTACK 13')], 'The riverbank, standing up to object.'),
  E('candle-thief', 'Candle Thief', 2, 'normal', [38, 46], 'thief', '#a34d28', [
    M('Snuff', 'lamp', -1, 'DIMS THE LAMP'), M('Quick Knives', 'multi', 4, 'ATTACK 4×2'),
    M('Pocket the Light', 'attack', 9, 'ATTACK 9')], 'Steals flames. Sells them back to the dark.'),
  E('mirror-twin', 'Mirror Twin', 2, 'normal', [44, 54], 'twin', '#4a5d8a', [
    M('Reflected Cut', 'attack', 10, 'ATTACK 10'), M('Reflected Guard', 'block', 10, 'BLOCK +10'),
    M('Two Faces', 'buff', 2, 'GAINS STRENGTH')], 'Your shadow, rehearsed without you.'),
  E('flood-priest', 'Priest of the Flood', 2, 'elite', [95, 108], 'priest', '#2b5c4a', [
    M('Drowning Chant', 'rot', 5, 'SHADOW ROT 5'), M('Wave Wall', 'block', 18, 'BLOCK +18'),
    M('Tide Hammer', 'attack', 16, 'ATTACK 16'), M('Raise the Waters', 'lamp', -2, 'DIMS THE LAMP ×2')],
    'He baptises the screen, nightly, against its will.'),
  E('pendopo-queen', 'Queen of the Drowned Pendopo', 2, 'boss', [150, 165], 'queen', '#7a2e5c', [
    M('Sceptre of Reeds', 'attack', 16, 'ATTACK 16'), M('Court of Bubbles', 'block', 20, 'BLOCK +20'),
    M('Drown the Lamp', 'lamp', -2, 'DIMS THE LAMP ×2'), M('Reed Volley', 'multi', 7, 'ATTACK 7×2'),
    M('Royal Rot', 'rot', 6, 'SHADOW ROT 6')],
    'Her court applauds with wet hands.'),
  // Act III — The Court of the Last Lamp (4 normal, 1 elite, 1 boss)
  E('ash-courtier', 'Ash Courtier', 3, 'normal', [62, 76], 'courtier', '#6e6e6e', [
    M('Ashen Bow', 'attack', 14, 'ATTACK 14'), M('Powdered Wig', 'debuff', 1, 'APPLIES FRAIL'),
    M('Ashen Bow', 'attack', 15, 'ATTACK 15')], 'Polite to the point of arson.'),
  E('brass-executioner', 'Brass Executioner', 3, 'normal', [78, 92], 'executioner', '#8a6d2b', [
    M('Verdict', 'attack', 18, 'ATTACK 18'), M('Sharpen', 'buff', 3, 'GAINS STRENGTH'),
    M('Verdict', 'attack', 18, 'ATTACK 18')], 'The axe is ceremonial. The ceremony is not.'),
  E('flame-herald', 'Herald of the Flame', 3, 'normal', [58, 70], 'herald', '#b04a1e', [
    M('Fan the Blaze', 'lamp', 2, 'RAISES THE LAMP ×2'), M('Trumpet Blast', 'attack', 13, 'ATTACK 13'),
    M('Banner Wall', 'block', 15, 'BLOCK +15')], 'Announces a dawn nobody asked for.'),
  E('shadow-librarian', 'Shadow Librarian', 3, 'normal', [66, 80], 'librarian', '#33334d', [
    M('Overdue Rot', 'rot', 6, 'SHADOW ROT 6'), M('Shush', 'debuff', 2, 'APPLIES WEAK 2'),
    M('Heavy Tome', 'attack', 15, 'ATTACK 15')], 'Every book is a puppet that stopped moving.'),
  E('twin-lamplighters', 'The Twin Lamplighters', 3, 'elite', [135, 150], 'twinlamp', '#94501f', [
    M('Crossed Poles', 'multi', 8, 'ATTACK 8×2'), M('One Up, One Down', 'lamp', 1, 'RAISES THE LAMP'),
    M('Oil and Wick', 'buff', 3, 'GAINS STRENGTH'), M('Crossed Poles', 'multi', 9, 'ATTACK 9×2')],
    'They light the court. They decide how bright you die.'),
  E('the-last-lamp', 'The Last Lamp', 3, 'boss', [210, 230], 'lastlamp', '#c9862b', [
    M('Final Flare', 'attack', 20, 'ATTACK 20'), M('Blaze Eternal', 'lamp', 2, 'RAISES THE LAMP ×2'),
    M('Waxen Court', 'block', 26, 'BLOCK +26'), M('Seven Wicks', 'multi', 6, 'ATTACK 6×3'),
    M('Snuff the Dalang', 'rot', 7, 'SHADOW ROT 7'), M('Final Flare', 'attack', 24, 'ATTACK 24')],
    'When it goes out, the play — and the player — end.'),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMY_BESTIARY_18.map(e => [e.id, e]));

const R = (id, name, icon, text) => ({ id, name, icon, text });
export const RELIC_CABINET_16 = [
  R('brass-oil-lamp', 'Brass Oil Lamp', '🪔', 'Start each combat with the lamp at Low. Your shadows begin long.'),
  R('ivory-rod', 'Ivory Rod', '🦴', 'Start each combat with 8 Block.'),
  R('gamelan-heart', 'Gamelan Heart', '🔔', 'Gain 1 extra Energy on the first turn of each combat.'),
  R('batik-cloth', 'Batik Cloth', '🧣', 'Heal 6 HP after each combat.'),
  R('extra-string', 'Extra String', '🧵', 'Draw 1 extra card on the first turn of each combat.'),
  R('splinter-crown', 'Splinter Crown', '👑', 'Start each combat with 3 Splinter.'),
  R('coin-of-the-market', 'Coin of the Night Market', '🪙', 'Gain 25% more gold. Shop prices are 20% lower.'),
  R('stone-screen', 'Stone Screen', '🪨', 'Your Block is retained between turns.'),
  R('war-drum', 'War Drum', '🥁', 'Start each combat with 2 Strength.'),
  R('turtle-shell', 'Turtle Shell', '🐢', 'Gain 12 Max HP. Heal 12 HP.'),
  R('fourth-card', 'The Fourth Card', '🃏', 'Card rewards offer 4 choices instead of 3.'),
  R('deep-tray', 'Deep Incense Tray', '🛖', 'Carry 2 extra Oils & Incense.'),
  R('pendopo-pillow', 'Pendopo Pillow', '🛏️', 'Resting heals 50% of Max HP instead of 30%.'),
  R('cracked-mirror', 'Cracked Mirror', '🪞', 'Enemies start each combat with 1 Vulnerable.'),
  R('ash-pouch', 'Ash Pouch', '👝', 'Whenever you Exhaust a card, draw 1 card.'),
  R('second-wick', 'Second Wick', '🕯️', 'Start each combat with the lamp at High. Your light begins bright.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELIC_CABINET_16.map(r => [r.id, r]));

const O = (id, name, icon, text, ops, target) => ({ id, name, icon, text, ops, target: !!target });
export const CONSUMABLE_TRAY_8 = [
  O('shadow-oil', 'Shadow Oil', '🌑', 'Set the lamp to Ember.', [['lampSet', 0]]),
  O('sun-oil', 'Sun Oil', '☀️', 'Set the lamp to Blaze.', [['lampSet', 4]]),
  O('healing-incense', 'Healing Incense', '🌿', 'Heal 12 HP.', [['heal', 12]]),
  O('energy-incense', 'Energy Incense', '⚡', 'Gain 2 Energy.', [['energy', 2]]),
  O('block-oil', 'Stone Oil', '🪨', 'Gain 15 Block.', [['block', 15]]),
  O('fire-oil', 'Fire Oil', '🔥', 'Deal 15 damage to an enemy.', [['dmg', 15]], true),
  O('rot-oil', 'Rot Oil', '🧪', 'Apply 6 Shadow Rot to an enemy.', [['rot', 6]], true),
  O('draw-incense', 'Clarity Incense', '💨', 'Draw 3 cards.', [['draw', 3]]),
];
export const CONSUMABLE_BY_ID = Object.fromEntries(CONSUMABLE_TRAY_8.map(o => [o.id, o]));

const EV = (id, name, scene, choices) => ({ id, name, scene, choices });
const CH = (label, result, fx) => ({ label, result, fx });
export const EVENT_SCROLL_9 = [
  EV('old-dalang', 'The Old Dalang', 'A retired dalang mends a puppet by firelight. "Your strings are loose, child. Let me look."', [
    CH('Let him re-string your deck (upgrade a random card)', 'His fingers are faster than your eyes. A card gleams.', [['upgradeRandom', 1]]),
    CH('Ask for a story instead (gain 40 gold)', 'The story is about you. The coins are real.', [['gold', 40]]),
    CH('Bow and walk on', 'He nods, unsurprised.', [])]),
  EV('river-offering', 'Offering on the River', 'A woven tray of flowers and coins drifts toward you, against the current.', [
    CH('Take the coins (+60 gold, lose 6 HP)', 'The river keeps a little of you in exchange.', [['gold', 60], ['loseHp', 6]]),
    CH('Add your own offering (pay 30 gold, heal 14)', 'The water warms around your ankles.', [['payGold', 30], ['heal', 14]]),
    CH('Let it pass', 'It drifts on, patient as debt.', [])]),
  EV('cracked-screen', 'The Cracked Screen', 'An abandoned kelir screen, torn down the middle. Something glints in the tear.', [
    CH('Reach into the tear (gain a relic, lose 8 HP)', 'Splinters. Then treasure.', [['relic', 1], ['loseHp', 8]]),
    CH('Mend the screen (heal 10 HP)', 'The mending mends something in you too.', [['heal', 10]])]),
  EV('moth-swarm', 'A Swarm of Moths', 'A thousand moths orbit a lamp nobody is holding. They seem to be waiting.', [
    CH('Raise the lamp high (gain a LIGHT card)', 'The swarm writes a bright card in the air.', [['cardTag', 'LIGHT']]),
    CH('Snuff the lamp (gain a SHADOW card)', 'In the dark, the swarm becomes one long shadow.', [['cardTag', 'SHADOW']]),
    CH('Walk through them (lose 5 HP, gain 35 gold)', 'They were carrying coins. Of course they were.', [['loseHp', 5], ['gold', 35]])]),
  EV('night-rehearsal-ev', 'The Night Rehearsal', 'Puppets rehearse alone on an empty stage, arguing about the ending.', [
    CH('Direct them (upgrade 2 random cards)', 'They accept your notes. Grudgingly. Brilliantly.', [['upgradeRandom', 2]]),
    CH('Join the cast (gain a random rare card, lose 7 HP)', 'The role fits. The costume bites.', [['cardRare', 1], ['loseHp', 7]]),
    CH('Applaud and leave', 'They bow to nobody, perfectly.', [])]),
  EV('flooded-shrine', 'The Flooded Shrine', 'Water laps at a shrine of the lamp-keepers. Candles burn beneath the surface.', [
    CH('Wade in (heal 18 HP)', 'The underwater candles lean toward you, kindly.', [['heal', 18]]),
    CH('Take a drowned candle (gain 2 Oils)', 'It lights itself in your hand.', [['oil', 2]]),
    CH('Pray from the bank (gain 25 gold)', 'A coin surfaces. Then another.', [['gold', 25]])]),
  EV('string-seller', 'The String Seller', '"Strings for every fate," the seller whispers. "Yours looks frayed."', [
    CH('Buy a golden string (pay 50 gold, gain a relic)', 'It hums when danger is near. And at breakfast.', [['payGold', 50], ['relic', 1]]),
    CH('Sell a memory (remove a random card, gain 45 gold)', 'You cannot recall what you sold. That was the point.', [['removeRandom', 1], ['gold', 45]]),
    CH('Decline politely', '"Frayed, then," she shrugs.', [])]),
  EV('two-lamps', 'Two Lamps, One Screen', 'Two lamps burn before one screen. Your shadow splits in two and both look back at you.', [
    CH('Follow the long shadow (Max HP +8)', 'It leads somewhere roomier inside you.', [['maxhp', 8]]),
    CH('Follow the short shadow (gain a random card)', 'It was hiding a card under its heel.', [['cardAny', 1]]),
    CH('Blow out both lamps (heal 12, gain 30 gold)', 'Darkness, then dawn, then pockets heavier.', [['heal', 12], ['gold', 30]])]),
  EV('last-audience', 'The Last Audience', 'One old woman sits before your screen, clapping slowly. "Again," she says. "From the top."', [
    CH('Perform again (lose 10 HP, upgrade a random card, gain 50 gold)', 'Your finest show. She weeps. She pays.', [['loseHp', 10], ['upgradeRandom', 1], ['gold', 50]]),
    CH('Rest beside her (heal 15 HP)', 'She tells you how it ends. You almost believe her.', [['heal', 15]])]),
];

const ST = (id, name, icon, text) => ({ id, name, icon, text });
export const STATUS_LEDGER_10 = [
  ST('vulnerable', 'Vulnerable', '💢', 'Takes 50% more damage from attacks.'),
  ST('weak', 'Weak', '🌫️', 'Deals 25% less attack damage.'),
  ST('rot', 'Shadow Rot', '🌑', 'Takes damage equal to Rot at the start of its turn, then Rot falls by 1.'),
  ST('strength', 'Strength', '💪', 'Attacks deal that much extra damage.'),
  ST('dexterity', 'Dexterity', '🖐️', 'Block cards grant that much extra Block.'),
  ST('regen', 'Regen', '🌱', 'Heals that much HP at the start of its turn.'),
  ST('splinter', 'Splinter', '🌵', 'Attackers take that much damage back.'),
  ST('frail', 'Frail', '🥀', 'Gains 25% less Block.'),
  ST('ritual', 'Ritual', '🕯️', 'Gains Strength at the start of its turn (Grand Kayon: draw and Block).'),
  ST('retain-block', 'Retained Block', '🛡️', 'Block is not lost at the start of the turn.'),
];
export const STATUS_BY_ID = Object.fromEntries(STATUS_LEDGER_10.map(s => [s.id, s]));

export const ACT_ATLAS_3 = [
  { act: 1, name: 'Act I — The Village Screen', short: 'The Village Screen',
    sky: '#f3d9a4', ink: '#4a2c14', accent: '#b3541e', boss: 'village-elder',
    intro: 'A village screen, a borrowed lamp, and puppets that will not stay still.' },
  { act: 2, name: 'Act II — The Drowned Pendopo', short: 'The Drowned Pendopo',
    sky: '#bcd8d2', ink: '#173f3a', accent: '#1e7a6b', boss: 'pendopo-queen',
    intro: 'The flood took the hall. The court kept dancing anyway.' },
  { act: 3, name: 'Act III — The Court of the Last Lamp', short: 'The Court of the Last Lamp',
    sky: '#e8c9a8', ink: '#3a1c2e', accent: '#a31e4d', boss: 'the-last-lamp',
    intro: 'One lamp left in the world, and it does not want to be carried.' },
];

export const ROOM_TYPES = {
  battle:   { icon: '⚔️', label: 'Battle' },
  elite:    { icon: '👹', label: 'Elite' },
  event:    { icon: '❓', label: 'Event' },
  rest:     { icon: '🛖', label: 'Pendopo Rest' },
  shop:     { icon: '🏮', label: 'Night Market' },
  treasure: { icon: '🎁', label: 'Treasure' },
  boss:     { icon: '👑', label: 'Boss Gate' },
};

export const HERO = {
  name: 'Raka of the Brass Strings',
  title: 'Dalang of the Borrowed Lamp',
  maxHp: 82, startGold: 99, energy: 3, drawPerTurn: 5, handCap: 10, oilSlots: 3,
};

export const SYSTEM_COUNTS = {
  cards: CARD_LIBRARY_48.length,
  foes: ENEMY_BESTIARY_18.length,
  elites: ENEMY_BESTIARY_18.filter(e => e.tier === 'elite').length,
  bosses: ENEMY_BESTIARY_18.filter(e => e.tier === 'boss').length,
  relics: RELIC_CABINET_16.length,
  oils: CONSUMABLE_TRAY_8.length,
  events: EVENT_SCROLL_9.length,
  statuses: STATUS_LEDGER_10.length,
  acts: ACT_ATLAS_3.length,
};
