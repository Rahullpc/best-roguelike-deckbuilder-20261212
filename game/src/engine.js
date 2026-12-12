// KAYON engine: pure game logic, no DOM. The render layer reads state and
// sends intents (playCard, endTurn, chooseNode...). Everything random flows
// through one seeded RNG so a run seed fully determines a run.

import {
  CARD_LIBRARY_48, CARD_BY_ID, STARTER_DECK_10, ENEMY_BESTIARY_18, ENEMY_BY_ID,
  RELIC_CABINET_16, CONSUMABLE_TRAY_8, EVENT_SCROLL_9, ACT_ATLAS_3,
  LAMP_LEVELS, HERO,
} from './data.js';

// ---------- Seeded RNG (mulberry32) + Fisher–Yates shuffle ----------
export class SeededRng {
  constructor(seed) { this.state = (seed >>> 0) || 0x9e3779b9; }
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
  pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
  chance(p) { return this.next() < p; }
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}
export function seedFromString(s) {
  let h = 2166136261;
  for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// ---------- The lamp: five heights, one shadow length ----------
export class LampAndShadow {
  constructor() { this.level = 2; } // Centre
  get name() { return LAMP_LEVELS[this.level].name; }
  get shadowLength() { return LAMP_LEVELS[this.level].shadowLength; }
  bonusFor(tag) {
    if (tag === 'SHADOW') return LAMP_LEVELS[this.level].shadowBonus;
    if (tag === 'LIGHT') return LAMP_LEVELS[this.level].lightBonus;
    return 0;
  }
  shift(delta) {
    const before = this.level;
    this.level = Math.max(0, Math.min(4, this.level + delta));
    return this.level - before;
  }
  set(level) { const b = this.level; this.level = Math.max(0, Math.min(4, level)); return this.level - b; }
  flip() { return this.set(4 - this.level); }
}

// ---------- Map: 3 acts × (6 branching floors + boss gate) ----------
export class MapOfThreeActs {
  constructor(rng) {
    this.acts = ACT_ATLAS_3.map(atlas => this.buildAct(rng, atlas));
  }
  buildAct(rng, atlas) {
    const floors = [];
    let serial = 0;
    for (let f = 0; f < 6; f++) {
      const width = 3;
      const floor = [];
      for (let i = 0; i < width; i++) {
        floor.push({
          id: `a${atlas.act}f${f}n${i}`, act: atlas.act, floor: f, col: i,
          type: this.roomType(rng, f, i), next: [], visited: false, serial: serial++,
        });
      }
      floors.push(floor);
    }
    // Guarantee one shop and one rest per act, on sensible floors.
    floors[2][rng.int(0, 2)].type = 'shop';
    floors[4][rng.int(0, 2)].type = 'rest';
    floors[5][rng.int(0, 2)].type = 'rest';
    const boss = { id: `a${atlas.act}boss`, act: atlas.act, floor: 6, col: 1,
      type: 'boss', next: [], visited: false, serial: serial++ };
    // Wire edges: every node reaches 1–2 nodes on the next floor, and every
    // node on the next floor is reachable from at least one node below.
    for (let f = 0; f < 6; f++) {
      const nextFloor = f < 5 ? floors[f + 1] : [boss];
      for (const node of floors[f]) {
        const targets = new Set();
        targets.add(nextFloor[Math.min(node.col, nextFloor.length - 1)].id);
        if (rng.chance(0.55)) targets.add(rng.pick(nextFloor).id);
        node.next = [...targets];
      }
      for (const target of nextFloor) {
        if (!floors[f].some(n => n.next.includes(target.id))) {
          rng.pick(floors[f]).next.push(target.id);
        }
      }
    }
    return { atlas, floors, boss, nodes: [...floors.flat(), boss] };
  }
  roomType(rng, floor, col) {
    if (floor === 0) return 'battle';
    const roll = rng.next();
    if (floor === 1) return roll < 0.62 ? 'battle' : roll < 0.85 ? 'event' : 'treasure';
    if (floor === 2) return roll < 0.45 ? 'battle' : roll < 0.65 ? 'elite' : roll < 0.85 ? 'event' : 'shop';
    if (floor === 3) return roll < 0.5 ? 'battle' : roll < 0.7 ? 'event' : roll < 0.85 ? 'treasure' : 'elite';
    if (floor === 4) return roll < 0.4 ? 'battle' : roll < 0.6 ? 'elite' : roll < 0.8 ? 'rest' : 'shop';
    return roll < 0.55 ? 'battle' : roll < 0.8 ? 'rest' : 'event';
  }
  nodeById(id) {
    for (const act of this.acts) {
      const n = act.nodes.find(x => x.id === id);
      if (n) return n;
    }
    return null;
  }
  get totalNodes() { return this.acts.reduce((s, a) => s + a.nodes.length, 0); }
}

// ---------- Intent weaving: named enemy patterns ----------
export class IntentWeaver {
  constructor(rng) { this.rng = rng; }
  firstIntent(enemy) {
    enemy.moveIndex = this.rng.int(0, enemy.def.moves.length - 1);
    return enemy.def.moves[enemy.moveIndex];
  }
  nextIntent(enemy) {
    // Mostly march through the named pattern; sometimes repeat the threat.
    if (!this.rng.chance(0.18)) enemy.moveIndex = (enemy.moveIndex + 1) % enemy.def.moves.length;
    return enemy.def.moves[enemy.moveIndex];
  }
}

// ---------- Reward draft: pick 1 of 3 (or 4), or skip ----------
export class RewardDraft {
  constructor(rng, run) { this.rng = rng; this.run = run; }
  rollCard(rarityBoost = 0) {
    const roll = this.rng.next() + rarityBoost;
    const rarity = roll > 0.93 ? 'rare' : roll > 0.62 ? 'uncommon' : 'common';
    const pool = CARD_LIBRARY_48.filter(c => c.rarity === rarity);
    return this.rng.pick(pool).id;
  }
  draft(count, rarityBoost = 0) {
    const out = [];
    let guard = 0;
    while (out.length < count && guard++ < 200) {
      const id = this.rollCard(rarityBoost);
      if (!out.includes(id)) out.push(id);
    }
    return out;
  }
  rollRelic() {
    const owned = new Set(this.run.relics);
    const pool = RELIC_CABINET_16.filter(r => !owned.has(r.id));
    return pool.length ? this.rng.pick(pool).id : null;
  }
  rollOil() { return this.rng.pick(CONSUMABLE_TRAY_8).id; }
}

// ---------- The run itself ----------
let instanceSerial = 1;
export function makeCardInstance(cardId, upgraded = false) {
  return { uid: instanceSerial++, cardId, upgraded };
}

export class ShadowDeckRun {
  constructor(seed) {
    this.seed = seed >>> 0;
    this.rng = new SeededRng(this.seed);
    this.screen = 'cover'; // cover|map|combat|reward|shop|rest|event|treasure|over|victory
    this.hp = HERO.maxHp; this.maxHp = HERO.maxHp; this.gold = HERO.startGold;
    this.deck = STARTER_DECK_10.map(id => makeCardInstance(id));
    this.relics = []; this.oils = ['shadow-oil', 'healing-incense'];
    this.map = new MapOfThreeActs(this.rng);
    this.actIndex = 0; this.currentNodeId = null; this.floorsCleared = 0;
    this.kills = 0; this.turnsTotal = 0; this.startedAt = Date.now();
    this.combat = null; this.reward = null; this.shop = null;
    this.event = null; this.treasure = null; this.log = [];
    this.removeCost = 75; this.seenEvents = new Set();
    this.draft = new RewardDraft(this.rng, this);
    this.weaver = new IntentWeaver(this.rng);
  }
  hasRelic(id) { return this.relics.includes(id); }
  oilCapacity() { return HERO.oilSlots + (this.hasRelic('deep-tray') ? 2 : 0); }
  say(line) { this.log.push(line); if (this.log.length > 40) this.log.shift(); }

  startRun() {
    this.screen = 'map';
    this.say(`${ACT_ATLAS_3[0].name}. Choose your first room.`);
  }
  availableNodes() {
    const act = this.map.acts[this.actIndex];
    if (!this.currentNodeId) return act.floors[0];
    const cur = this.map.nodeById(this.currentNodeId);
    if (!cur || cur.act !== act.atlas.act) return act.floors[0];
    return cur.next.map(id => this.map.nodeById(id)).filter(Boolean);
  }

  chooseNode(nodeId) {
    const node = this.map.nodeById(nodeId);
    if (!node || !this.availableNodes().some(n => n.id === nodeId)) return false;
    node.visited = true;
    this.currentNodeId = nodeId;
    this.floorsCleared = Math.max(this.floorsCleared, this.actIndex * 7 + node.floor + 1);
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      this.beginCombat(node);
    } else if (node.type === 'shop') { this.openShop(); }
    else if (node.type === 'rest') { this.screen = 'rest'; }
    else if (node.type === 'event') { this.openEvent(); }
    else if (node.type === 'treasure') { this.openTreasure(); }
    return true;
  }

  // ----- combat setup -----
  encounterFor(node) {
    const act = node.act;
    if (node.type === 'boss') return [ACT_ATLAS_3[act - 1].boss];
    if (node.type === 'elite') {
      return [this.rng.pick(ENEMY_BESTIARY_18.filter(e => e.act === act && e.tier === 'elite')).id];
    }
    const normals = ENEMY_BESTIARY_18.filter(e => e.act === act && e.tier === 'normal');
    const roll = this.rng.next();
    const count = node.floor === 0 ? 1 : roll < 0.07 ? 3 : roll < 0.45 ? 2 : 1;
    const group = [];
    for (let i = 0; i < count; i++) group.push(this.rng.pick(normals).id);
    return group;
  }
  beginCombat(node) {
    const lamp = new LampAndShadow();
    if (this.hasRelic('brass-oil-lamp')) lamp.set(1);
    if (this.hasRelic('second-wick')) lamp.set(3);
    const enemies = this.encounterFor(node).map((id, i) => {
      const def = ENEMY_BY_ID[id];
      const hp = this.rng.int(def.hp[0], def.hp[1]);
      const enemy = {
        slot: i, def, hp, maxHp: hp, block: 0, alive: true,
        statuses: {}, moveIndex: 0, intent: null,
      };
      enemy.intent = this.weaver.firstIntent(enemy);
      if (this.hasRelic('cracked-mirror')) enemy.statuses.vulnerable = 1;
      return enemy;
    });
    this.combat = {
      node, lamp, enemies, turn: 0, energy: 0, maxEnergy: HERO.energy,
      drawPile: this.rng.shuffle(this.deck.slice()),
      hand: [], discardPile: [], exhaustPile: [],
      playerBlock: 0, statuses: {}, over: false, won: false,
    };
    if (this.hasRelic('ivory-rod')) this.combat.playerBlock += 8;
    if (this.hasRelic('splinter-crown')) this.combat.statuses.splinter = 3;
    if (this.hasRelic('war-drum')) this.combat.statuses.strength = 2;
    if (this.hasRelic('stone-screen')) this.combat.statuses['retain-block'] = 1;
    this.screen = 'combat';
    this.say(`${enemies.map(e => e.def.name).join(' and ')} step onto the screen.`);
    this.startPlayerTurn(true);
  }
  startPlayerTurn(first = false) {
    const c = this.combat;
    c.turn++; this.turnsTotal++;
    if (!first && !c.statuses['retain-block']) c.playerBlock = 0;
    // Regen / ritual at turn start.
    if (c.statuses.regen) this.heal(c.statuses.regen);
    if (c.statuses.ritualDraw) { this.drawCards(1); this.gainBlock(c.statuses.ritualDraw >= 2 ? 7 : 4); }
    c.energy = c.maxEnergy + (first && this.hasRelic('gamelan-heart') ? 1 : 0);
    const drawCount = HERO.drawPerTurn + (first && this.hasRelic('extra-string') ? 1 : 0);
    this.drawCards(drawCount);
  }
  drawCards(n) {
    const c = this.combat;
    for (let i = 0; i < n; i++) {
      if (c.hand.length >= HERO.handCap) break;
      if (c.drawPile.length === 0) {
        if (c.discardPile.length === 0) break;
        c.drawPile = this.rng.shuffle(c.discardPile);
        c.discardPile = [];
        this.say('The discard pile is shuffled back into the deck.');
      }
      c.hand.push(c.drawPile.pop());
    }
  }
  heal(n) { this.hp = Math.min(this.maxHp, this.hp + n); }
  gainBlock(n) {
    const c = this.combat;
    let amt = n + (c.statuses.dexterity || 0);
    if (c.statuses.frail) amt = Math.floor(amt * 0.75);
    c.playerBlock += Math.max(0, amt);
    return Math.max(0, amt);
  }

  // ----- the effect interpreter: every card, oil and event speaks ops -----
  cardDef(inst) { return CARD_BY_ID[inst.cardId]; }
  cardOps(inst) { const d = this.cardDef(inst); return inst.upgraded ? d.upOps : d.ops; }
  cardText(inst) { const d = this.cardDef(inst); return inst.upgraded ? d.upText : d.text; }
  previewDamage(inst, base) {
    const c = this.combat;
    let dmg = base + (c.statuses.strength || 0) + c.lamp.bonusFor(this.cardDef(inst).tag);
    if (c.statuses.weak) dmg = Math.floor(dmg * 0.75);
    return Math.max(0, dmg);
  }
  damageEnemy(enemy, raw, sourceTag = 'NEUTRAL', inst = null) {
    if (!enemy.alive) return 0;
    let dmg = raw;
    if (inst) dmg = this.previewDamage(inst, raw);
    if (enemy.statuses.vulnerable) dmg = Math.floor(dmg * 1.5);
    const blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked;
    const dealt = dmg - blocked;
    enemy.hp -= dealt;
    if (enemy.hp <= 0 && enemy.alive) {
      enemy.alive = false; enemy.hp = 0; this.kills++;
      this.say(`${enemy.def.name} folds flat and is still.`);
    }
    return dealt;
  }
  damagePlayer(raw, attacker = null) {
    const c = this.combat;
    let dmg = raw;
    if (attacker && attacker.statuses.weak) dmg = Math.floor(dmg * 0.75);
    if (c.statuses.vulnerable) dmg = Math.floor(dmg * 1.5);
    const blocked = Math.min(c.playerBlock, dmg);
    c.playerBlock -= blocked;
    const dealt = dmg - blocked;
    this.hp -= dealt;
    if (attacker && c.statuses.splinter && attacker.alive) {
      attacker.hp -= c.statuses.splinter;
      if (attacker.hp <= 0) { attacker.alive = false; attacker.hp = 0; this.kills++; }
    }
    if (this.hp <= 0) { this.hp = 0; this.endRun(false); }
    return dealt;
  }
  applyStatus(target, status, amt) {
    target.statuses[status] = (target.statuses[status] || 0) + amt;
  }
  runOps(ops, targetEnemy, inst) {
    const c = this.combat;
    let goldFromDamage = 0;
    for (const [op, a, b] of ops) {
      switch (op) {
        case 'dmg': if (targetEnemy) this.damageEnemy(targetEnemy, a, 'NEUTRAL', inst); break;
        case 'dmgGold': if (targetEnemy) goldFromDamage += this.damageEnemy(targetEnemy, a, 'NEUTRAL', inst); break;
        case 'dmgAll': for (const e of c.enemies) if (e.alive) this.damageEnemy(e, a, 'NEUTRAL', inst); break;
        case 'hits': if (targetEnemy) for (let i = 0; i < b; i++) this.damageEnemy(targetEnemy, a, 'NEUTRAL', inst); break;
        case 'block': this.gainBlock(a + (inst ? c.lamp.bonusFor(this.cardDef(inst).tag) : 0)); break;
        case 'blockShadowDouble': this.gainBlock((a + c.lamp.bonusFor('SHADOW')) * 2); break;
        case 'draw': this.drawCards(a); break;
        case 'energy': c.energy += a; break;
        case 'heal': this.heal(a); break;
        case 'lamp': {
          const moved = c.lamp.shift(a);
          this.say(moved < 0 ? `The lamp sinks to ${c.lamp.name}. Shadows stretch ${c.lamp.shadowLength}.`
            : moved > 0 ? `The lamp rises to ${c.lamp.name}. Shadows shrink ${c.lamp.shadowLength}.`
            : 'The lamp can go no further that way.');
          break;
        }
        case 'lampSet': c.lamp.set(a); this.say(`The lamp is set to ${c.lamp.name}. Shadow length ${c.lamp.shadowLength}.`); break;
        case 'lampFlip': c.lamp.flip(); this.say(`The lamp swings to ${c.lamp.name}. Shadow length ${c.lamp.shadowLength}.`); break;
        case 'vuln': if (targetEnemy) this.applyStatus(targetEnemy, 'vulnerable', a); break;
        case 'weak': if (targetEnemy) this.applyStatus(targetEnemy, 'weak', a); break;
        case 'rot': if (targetEnemy) this.applyStatus(targetEnemy, 'rot', a); break;
        case 'frail': if (targetEnemy) this.applyStatus(targetEnemy, 'frail', a); break;
        case 'weakAll': for (const e of c.enemies) if (e.alive) this.applyStatus(e, 'weak', a); break;
        case 'frailAll': for (const e of c.enemies) if (e.alive) this.applyStatus(e, 'frail', a); break;
        case 'str': this.applyStatus(c, 'strength', a); break;
        case 'dex': this.applyStatus(c, 'dexterity', a); break;
        case 'regen': this.applyStatus(c, 'regen', a); break;
        case 'splinter': this.applyStatus(c, 'splinter', a); break;
        case 'ritualDraw': c.statuses.ritualDraw = (c.statuses.ritualDraw || 0) + a; this.applyStatus(c, 'ritual', a); break;
        case 'retainBlock': c.statuses['retain-block'] = 1; break;
        case 'rotHeal': c.statuses.rotHeal = 1; break;
        case 'discardRandom': {
          const pool = c.hand.filter(h => h !== inst);
          if (pool.length) {
            const victim = this.rng.pick(pool);
            c.hand = c.hand.filter(h => h !== victim);
            c.discardPile.push(victim);
          }
          break;
        }
        case 'exhaustRandom': {
          const pool = c.hand.filter(h => h !== inst);
          if (pool.length) {
            const victim = this.rng.pick(pool);
            c.hand = c.hand.filter(h => h !== victim);
            c.exhaustPile.push(victim);
            if (this.hasRelic('ash-pouch')) this.drawCards(1);
          }
          break;
        }
        case 'copyDraw': {
          const pool = c.hand.filter(h => h !== inst);
          for (let i = 0; i < a && pool.length && c.hand.length < HERO.handCap; i++) {
            const src = this.rng.pick(pool);
            c.hand.push(makeCardInstance(src.cardId, src.upgraded));
          }
          break;
        }
        default: break;
      }
    }
    if (goldFromDamage > 0) { this.gold += goldFromDamage; this.say(`The crowd throws ${goldFromDamage} gold.`); }
    this.checkCombatEnd();
  }

  playCard(uid, targetSlot = null) {
    const c = this.combat;
    if (!c || c.over || this.screen !== 'combat') return { ok: false, why: 'no combat' };
    const inst = c.hand.find(h => h.uid === uid);
    if (!inst) return { ok: false, why: 'not in hand' };
    const def = this.cardDef(inst);
    if (def.cost > c.energy) return { ok: false, why: 'not enough energy' };
    let target = null;
    if (def.target) {
      target = c.enemies.find(e => e.slot === targetSlot && e.alive)
        || c.enemies.find(e => e.alive);
      if (!target) return { ok: false, why: 'no target' };
    }
    c.energy -= def.cost;
    c.hand = c.hand.filter(h => h !== inst);
    this.say(`Raka plays ${def.name}${inst.upgraded ? '+' : ''}.`);
    this.runOps(this.cardOps(inst), target, inst);
    if (def.kw.includes('exhaust') || def.type === 'Power') {
      c.exhaustPile.push(inst);
      if (this.hasRelic('ash-pouch')) this.drawCards(1);
    } else {
      c.discardPile.push(inst);
    }
    this.checkCombatEnd();
    return { ok: true };
  }
  useOil(index, targetSlot = null) {
    const c = this.combat;
    if (!c || c.over || this.screen !== 'combat') return { ok: false };
    const oilId = this.oils[index];
    if (!oilId) return { ok: false };
    const oil = CONSUMABLE_TRAY_8.find(o => o.id === oilId);
    let target = null;
    if (oil.target) {
      target = c.enemies.find(e => e.slot === targetSlot && e.alive) || c.enemies.find(e => e.alive);
      if (!target) return { ok: false };
    }
    this.oils.splice(index, 1);
    this.say(`Raka burns ${oil.name}.`);
    this.runOps(oil.ops, target, null);
    return { ok: true };
  }

  endTurn() {
    const c = this.combat;
    if (!c || c.over || this.screen !== 'combat') return;
    // Discard hand except Retain cards.
    const kept = [];
    for (const inst of c.hand) {
      if (this.cardDef(inst).kw.includes('retain')) kept.push(inst);
      else c.discardPile.push(inst);
    }
    c.hand = kept;
    // Enemies act on their telegraphed intents.
    for (const enemy of c.enemies) {
      if (!enemy.alive || this.screen !== 'combat') continue;
      // Shadow Rot ticks before the enemy moves.
      if (enemy.statuses.rot) {
        enemy.hp -= enemy.statuses.rot;
        if (c.statuses.rotHeal) this.heal(1);
        enemy.statuses.rot = Math.max(0, enemy.statuses.rot - 1);
        if (enemy.hp <= 0) { enemy.alive = false; enemy.hp = 0; this.kills++; this.say(`${enemy.def.name} rots away into shadow.`); continue; }
      }
      if (enemy.statuses.regen) enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.statuses.regen);
      if (enemy.statuses.ritual) this.applyStatus(enemy, 'strength', enemy.statuses.ritual);
      enemy.block = 0;
      const move = enemy.intent;
      this.say(`${enemy.def.name}: ${move.name}.`);
      const str = enemy.statuses.strength || 0;
      switch (move.kind) {
        case 'attack': this.damagePlayer(move.amt + str, enemy); break;
        case 'multi': {
          const times = move.label.includes('×3') ? 3 : 2;
          for (let i = 0; i < times; i++) this.damagePlayer(move.amt + str, enemy);
          break;
        }
        case 'block': enemy.block += move.amt; break;
        case 'buff': this.applyStatus(enemy, 'strength', move.amt); break;
        case 'debuff': {
          const status = move.label.includes('FRAIL') ? 'frail' : 'weak';
          this.applyStatus(c, status, move.amt);
          break;
        }
        case 'rot': this.applyStatus(c, 'rot', move.amt); break;
        case 'lamp': c.lamp.shift(move.amt); this.say(`The lamp now burns at ${c.lamp.name}. Shadow length ${c.lamp.shadowLength}.`); break;
        default: break;
      }
      // Durations tick down after acting.
      for (const s of ['vulnerable', 'weak', 'frail']) {
        if (enemy.statuses[s]) enemy.statuses[s] = Math.max(0, enemy.statuses[s] - 1);
      }
      enemy.intent = this.weaver.nextIntent(enemy);
      if (this.hp <= 0) return;
    }
    // Player-side ticks.
    if (c.statuses.rot) {
      this.hp -= c.statuses.rot;
      c.statuses.rot = Math.max(0, c.statuses.rot - 1);
      if (this.hp <= 0) { this.hp = 0; this.endRun(false); return; }
    }
    for (const s of ['vulnerable', 'weak', 'frail']) {
      if (c.statuses[s]) c.statuses[s] = Math.max(0, c.statuses[s] - 1);
    }
    if (!this.checkCombatEnd()) this.startPlayerTurn(false);
  }

  checkCombatEnd() {
    const c = this.combat;
    if (!c || c.over) return true;
    if (c.enemies.every(e => !e.alive)) {
      c.over = true; c.won = true;
      this.onCombatWon(c.node);
      return true;
    }
    return false;
  }
  onCombatWon(node) {
    this.heal(4); // a breath in the footlights after every victory
    if (this.hasRelic('batik-cloth')) this.heal(6);
    const goldBase = node.type === 'boss' ? this.rng.int(80, 110)
      : node.type === 'elite' ? this.rng.int(35, 55) : this.rng.int(12, 28);
    const gold = Math.round(goldBase * (this.hasRelic('coin-of-the-market') ? 1.25 : 1));
    this.gold += gold;
    const relicId = (node.type === 'elite' || node.type === 'boss') ? this.draft.rollRelic() : null;
    if (relicId) this.gainRelic(relicId);
    const oilId = this.rng.chance(0.35) && this.oils.length < this.oilCapacity() ? this.draft.rollOil() : null;
    if (oilId) this.oils.push(oilId);
    this.reward = {
      nodeType: node.type, gold, relicId, oilId,
      cards: this.draft.draft(this.hasRelic('fourth-card') ? 4 : 3,
        node.type === 'boss' ? 0.25 : node.type === 'elite' ? 0.12 : 0),
      picked: false,
    };
    this.screen = 'reward';
    this.say(`Victory. ${gold} gold gathered from the footlights.`);
  }
  gainRelic(relicId) {
    if (!relicId || this.hasRelic(relicId)) return;
    this.relics.push(relicId);
    if (relicId === 'turtle-shell') { this.maxHp += 12; this.heal(12); }
  }
  pickRewardCard(cardId) {
    if (!this.reward || this.reward.picked) return false;
    if (cardId) this.deck.push(makeCardInstance(cardId));
    this.reward.picked = true;
    this.leaveReward();
    return true;
  }
  leaveReward() {
    const node = this.combat ? this.combat.node : null;
    this.reward = null; this.combat = null;
    if (node && node.type === 'boss') {
      if (this.actIndex >= 2) { this.endRun(true); return; }
      this.actIndex++;
      this.currentNodeId = null;
      this.heal(Math.floor(this.maxHp * 0.3));
      this.say(`${ACT_ATLAS_3[this.actIndex].name} begins.`);
    }
    this.screen = 'map';
  }

  // ----- shop / rest / event / treasure -----
  priceFor(base) { return Math.round(base * (this.hasRelic('coin-of-the-market') ? 0.8 : 1)); }
  openShop() {
    const cards = this.draft.draft(4, 0.05).map(id => ({
      cardId: id, price: this.priceFor(CARD_BY_ID[id].rarity === 'rare' ? 150
        : CARD_BY_ID[id].rarity === 'uncommon' ? 85 : 50), sold: false,
    }));
    const relicId = this.draft.rollRelic();
    this.shop = {
      cards,
      relic: relicId ? { relicId, price: this.priceFor(160), sold: false } : null,
      oils: [this.draft.rollOil(), this.draft.rollOil()].map(id => ({
        oilId: id, price: this.priceFor(45), sold: false })),
      removePrice: this.priceFor(this.removeCost),
    };
    this.screen = 'shop';
  }
  buyShopCard(i) {
    const item = this.shop && this.shop.cards[i];
    if (!item || item.sold || this.gold < item.price) return false;
    this.gold -= item.price; item.sold = true;
    this.deck.push(makeCardInstance(item.cardId));
    return true;
  }
  buyShopRelic() {
    const item = this.shop && this.shop.relic;
    if (!item || item.sold || this.gold < item.price) return false;
    this.gold -= item.price; item.sold = true;
    this.gainRelic(item.relicId);
    return true;
  }
  buyShopOil(i) {
    const item = this.shop && this.shop.oils[i];
    if (!item || item.sold || this.gold < item.price || this.oils.length >= this.oilCapacity()) return false;
    this.gold -= item.price; item.sold = true;
    this.oils.push(item.oilId);
    return true;
  }
  removeDeckCard(uid) {
    if (!this.shop || this.gold < this.shop.removePrice || this.deck.length <= 5) return false;
    const inst = this.deck.find(d => d.uid === uid);
    if (!inst) return false;
    this.gold -= this.shop.removePrice;
    this.removeCost += 25;
    this.shop.removePrice = this.priceFor(this.removeCost);
    this.deck = this.deck.filter(d => d !== inst);
    return true;
  }
  restHeal() {
    const pct = this.hasRelic('pendopo-pillow') ? 0.5 : 0.3;
    this.heal(Math.floor(this.maxHp * pct));
    this.screen = 'map';
  }
  restUpgrade(uid) {
    const inst = this.deck.find(d => d.uid === uid && !d.upgraded);
    if (!inst) return false;
    inst.upgraded = true;
    this.screen = 'map';
    return true;
  }
  openEvent() {
    const fresh = EVENT_SCROLL_9.filter(e => !this.seenEvents.has(e.id));
    const ev = this.rng.pick(fresh.length ? fresh : EVENT_SCROLL_9);
    this.seenEvents.add(ev.id);
    this.event = { def: ev, resolved: null };
    this.screen = 'event';
  }
  chooseEvent(i) {
    if (!this.event || this.event.resolved) return false;
    const choice = this.event.def.choices[i];
    if (!choice) return false;
    for (const [fx, a] of choice.fx) {
      switch (fx) {
        case 'gold': this.gold += a; break;
        case 'payGold': this.gold = Math.max(0, this.gold - a); break;
        case 'loseHp': this.hp -= a; break;
        case 'heal': this.heal(a); break;
        case 'maxhp': this.maxHp += a; this.heal(a); break;
        case 'relic': this.gainRelic(this.draft.rollRelic()); break;
        case 'oil': for (let k = 0; k < a && this.oils.length < this.oilCapacity(); k++) this.oils.push(this.draft.rollOil()); break;
        case 'upgradeRandom': {
          for (let k = 0; k < a; k++) {
            const pool = this.deck.filter(d => !d.upgraded);
            if (pool.length) this.rng.pick(pool).upgraded = true;
          }
          break;
        }
        case 'removeRandom': {
          if (this.deck.length > 5) {
            const victim = this.rng.pick(this.deck);
            this.deck = this.deck.filter(d => d !== victim);
          }
          break;
        }
        case 'cardTag': {
          const pool = CARD_LIBRARY_48.filter(c => c.tag === a && c.rarity !== 'starter');
          this.deck.push(makeCardInstance(this.rng.pick(pool).id));
          break;
        }
        case 'cardRare': {
          const pool = CARD_LIBRARY_48.filter(c => c.rarity === 'rare');
          this.deck.push(makeCardInstance(this.rng.pick(pool).id));
          break;
        }
        case 'cardAny': this.deck.push(makeCardInstance(this.draft.rollCard(0.1))); break;
        default: break;
      }
    }
    this.event.resolved = choice.result;
    if (this.hp <= 0) { this.hp = 0; this.endRun(false); }
    return true;
  }
  openTreasure() {
    const relicId = this.draft.rollRelic();
    const gold = this.rng.int(40, 80);
    this.gold += gold;
    if (relicId) this.gainRelic(relicId);
    this.treasure = { relicId, gold };
    this.screen = 'treasure';
  }
  backToMap() {
    this.shop = null; this.event = null; this.treasure = null;
    this.screen = 'map';
  }
  endRun(won) {
    this.screen = won ? 'victory' : 'over';
    this.finalStats = {
      won, seed: this.seed, floors: this.floorsCleared,
      deckSize: this.deck.length, kills: this.kills,
      seconds: Math.round((Date.now() - this.startedAt) / 1000),
      relics: this.relics.length,
    };
  }

  // Zone invariant: every combat card instance lives in exactly one zone.
  zoneAudit() {
    const c = this.combat;
    if (!c) return { ok: true, total: this.deck.length };
    const zones = [c.drawPile, c.hand, c.discardPile, c.exhaustPile];
    const seen = new Map();
    let dup = 0;
    for (const zone of zones) for (const inst of zone) {
      if (seen.has(inst.uid)) dup++;
      seen.set(inst.uid, true);
    }
    return { ok: dup === 0, total: seen.size, duplicates: dup };
  }
}
