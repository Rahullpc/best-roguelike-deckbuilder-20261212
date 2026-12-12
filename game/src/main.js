// KAYON bootstrap: input, screen flow, and the four deterministic
// screenshot scenes (?shot=cover|combat|map|reward) used for the entry's
// contact sheet. Shot scenes are built from the real engine and renderer —
// the same code a player runs, posed at a dramatic moment.

import { ShadowDeckRun, makeCardInstance, seedFromString } from './engine.js';
import { renderScreen } from './render.js';
import { CARD_BY_ID } from './data.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const baseSeed = seedParam ? seedFromString(seedParam) : (Date.now() % 100000000);

let run = new ShadowDeckRun(baseSeed);
const ui = { selectedUid: null, overlay: null, muted: false };

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fitStage);

function render() {
  ui.muted = isMuted();
  stage.innerHTML = renderScreen(run, ui);
  fitStage();
}

function afterAction(sound) {
  ui.selectedUid = null;
  if (sound) sfx(sound);
  if (run.screen === 'victory') sfx('victory');
  if (run.screen === 'over') sfx('defeat');
  render();
}

function playFromHand(uid) {
  const inst = run.combat && run.combat.hand.find(h => h.uid === uid);
  if (!inst) return;
  const def = CARD_BY_ID[inst.cardId];
  if (def.cost > run.combat.energy) { sfx('click'); return; }
  const alive = run.combat.enemies.filter(e => e.alive);
  if (def.target && alive.length > 1 && ui.selectedUid !== uid) {
    ui.selectedUid = uid; // wait for a target click
    sfx('click'); render(); return;
  }
  const res = run.playCard(uid, alive.length ? alive[0].slot : null);
  afterAction(res.ok ? (def.type === 'Attack' ? 'attack' : def.tag !== 'NEUTRAL' ? 'lamp' : 'card') : 'click');
}

stage.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const arg = el.dataset.arg;
  switch (act) {
    case 'start': run.startRun(); afterAction('reward'); break;
    case 'restart': run = new ShadowDeckRun((Date.now() % 100000000) + 7); afterAction('reward'); break;
    case 'node': if (run.chooseNode(arg)) afterAction(run.screen === 'combat' ? 'attack' : 'click'); break;
    case 'card': playFromHand(Number(arg)); break;
    case 'enemy': {
      if (ui.selectedUid && run.combat) {
        const uid = ui.selectedUid;
        const res = run.playCard(uid, Number(arg));
        afterAction(res.ok ? 'attack' : 'click');
      }
      break;
    }
    case 'oil': {
      const res = run.useOil(Number(arg));
      afterAction(res.ok ? 'lamp' : 'click');
      break;
    }
    case 'endturn': run.endTurn(); afterAction(run.screen === 'reward' ? 'reward' : 'endTurn'); break;
    case 'reward-card': {
      const idx = run.reward ? run.reward.cards.indexOf(arg) : -1;
      const upgraded = !!(run.reward && run.reward.upgradedFlags && run.reward.upgradedFlags[idx]);
      if (run.pickRewardCard(null)) {
        run.deck.push(makeCardInstance(arg, upgraded));
        afterAction('reward');
      }
      break;
    }
    case 'reward-skip': run.pickRewardCard(null); afterAction('click'); break;
    case 'buy-card': afterAction(run.buyShopCard(Number(arg)) ? 'shop' : 'click'); break;
    case 'buy-relic': afterAction(run.buyShopRelic() ? 'shop' : 'click'); break;
    case 'buy-oil': afterAction(run.buyShopOil(Number(arg)) ? 'shop' : 'click'); break;
    case 'remove-card': afterAction(run.removeDeckCard(Number(arg)) ? 'shop' : 'click'); break;
    case 'rest-heal': run.restHeal(); afterAction('reward'); break;
    case 'rest-upgrade': afterAction(run.restUpgrade(Number(arg)) ? 'reward' : 'click'); break;
    case 'event-choice': run.chooseEvent(Number(arg)); afterAction('click'); break;
    case 'back-map': run.backToMap(); afterAction('click'); break;
    case 'overlay': ui.overlay = arg; sfx('click'); render(); break;
    case 'close-overlay':
      if (ev.target === el || el.tagName === 'BUTTON') { ui.overlay = null; render(); }
      break;
    case 'mute': toggleMute(); render(); break;
    default: break;
  }
});

addEventListener('keydown', ev => {
  const key = ev.key.toLowerCase();
  if (key === 'escape') {
    if (ui.overlay) ui.overlay = null;
    ui.selectedUid = null;
    render(); return;
  }
  if (key === 'm') { toggleMute(); render(); return; }
  if (key === 'h') { ui.overlay = ui.overlay === 'help' ? null : 'help'; render(); return; }
  if (run.screen === 'cover' && (key === 'enter' || key === ' ')) {
    run.startRun(); afterAction('reward'); return;
  }
  if (run.screen !== 'combat' || ui.overlay) return;
  if (key === 'e') { run.endTurn(); afterAction(run.screen === 'reward' ? 'reward' : 'endTurn'); return; }
  const n = Number(key);
  if (n >= 1 && n <= 9 && run.combat && run.combat.hand[n - 1]) {
    playFromHand(run.combat.hand[n - 1].uid);
  }
});

// ---------- deterministic screenshot scenes ----------
function dressRunForShots(r) {
  r.hp = 64; r.maxHp = 82; r.gold = 187;
  r.relics = ['brass-oil-lamp', 'ivory-rod', 'batik-cloth', 'extra-string'];
  r.oils = ['shadow-oil', 'fire-oil', 'healing-incense'];
  const extra = ['long-shadow', 'brass-string', 'gong-tap', 'midnight-strike',
    'shadow-of-the-tree', 'dalang-fingers', 'slow-rot', 'screen-veil'];
  for (const id of extra) r.deck.push(makeCardInstance(id, id === 'midnight-strike'));
  r.deck[0].upgraded = true;
  return r;
}
function shotCombat() {
  const r = dressRunForShots(new ShadowDeckRun(seedFromString('kayon-combat')));
  r.actIndex = 1;
  r.startRun();
  const node = r.map.acts[1].floors[3][1];
  node.type = 'battle'; node.visited = true;
  r.currentNodeId = node.id;
  r.beginCombat(node);
  const c = r.combat;
  // Pose three named foes with readable, varied intents.
  const { ENEMY_BY_ID } = window.__kayonData;
  const pose = [
    ['drowned-dancer', 34, 48, { name: 'Wet Silk Slash', kind: 'attack', amt: 12, label: 'ATTACK 12' }, { vulnerable: 2 }],
    ['mirror-twin', 41, 49, { name: 'Reflected Guard', kind: 'block', amt: 8, label: 'BLOCK +8' }, {}],
    ['candle-thief', 27, 42, { name: 'Snuff', kind: 'lamp', amt: -1, label: 'DIMS THE LAMP' }, { weak: 1, rot: 3 }],
  ];
  c.enemies = pose.map(([id, hp, maxHp, intent, statuses], i) => ({
    slot: i, def: ENEMY_BY_ID[id], hp, maxHp, block: i === 1 ? 6 : 0,
    alive: true, statuses, moveIndex: 0, intent,
  }));
  c.lamp.set(1); // Low: shadows ×2.0, SHADOW +3
  c.turn = 4; c.energy = 3; c.maxEnergy = 3; c.playerBlock = 8;
  c.statuses = { strength: 2 };
  c.hand = [
    makeCardInstance('long-shadow'),
    makeCardInstance('kelir-guard', true),
    makeCardInstance('kayon-rising'),
    makeCardInstance('brass-string'),
    makeCardInstance('shadow-of-the-tree'),
  ];
  c.drawPile = r.deck.slice(0, 9);
  c.discardPile = r.deck.slice(9, 13);
  c.exhaustPile = [makeCardInstance('night-rehearsal')];
  r.log = [
    'The lamp sinks to Low. Shadows stretch ×2.0 — SHADOW cards gain +3.',
    'Candle Thief eyes the wick. It will DIM THE LAMP next turn.',
  ];
  return r;
}
function shotMap() {
  const r = dressRunForShots(new ShadowDeckRun(seedFromString('kayon-map')));
  r.startRun();
  // Act I cleared along a path; Act II in progress at floor 3.
  for (const act of r.map.acts) for (const n of act.nodes) n.visited = false;
  let node = r.map.acts[0].floors[0][1];
  while (node) { node.visited = true; node = node.next.map(id => r.map.nodeById(id)).find(n => n && n.act === 1); }
  r.actIndex = 1;
  node = r.map.acts[1].floors[0][1];
  let steps = 0;
  while (node && steps < 3) {
    node.visited = true;
    r.currentNodeId = node.id;
    node = node.next.map(id => r.map.nodeById(id)).find(n => n && n.act === 2 && n.type !== 'boss');
    steps++;
  }
  r.floorsCleared = 10;
  r.screen = 'map';
  return r;
}
function shotReward() {
  const r = dressRunForShots(new ShadowDeckRun(seedFromString('kayon-reward')));
  r.actIndex = 1;
  r.gainRelic('splinter-crown');
  r.screen = 'reward';
  r.reward = {
    nodeType: 'elite', gold: 48, relicId: 'splinter-crown', oilId: 'sun-oil',
    cards: ['the-last-lamp-falls', 'midnight-strike', 'grand-kayon'],
    upgradedFlags: [false, true, false],
    picked: false,
  };
  return r;
}

import * as dataModule from './data.js';
window.__kayonData = dataModule;

const shot = params.get('shot');
if (shot === 'combat') run = shotCombat();
else if (shot === 'map') run = shotMap();
else if (shot === 'reward') run = shotReward();
else if (shot === 'cover') run = new ShadowDeckRun(seedFromString('kayon-cover'));
window.__kayonRun = run;
render();
requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
