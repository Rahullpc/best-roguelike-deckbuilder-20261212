// KAYON render layer: DOM + inline SVG only (no canvas), so card text stays
// razor sharp at 1280×720. Every puppet is an original silhouette drawn from
// SVG paths — elongated wayang-style profiles with pierced cut-out dots,
// long jointed arms and a control rod, standing on the parchment kelir.

import {
  CARD_BY_ID, RELIC_BY_ID, CONSUMABLE_BY_ID, STATUS_BY_ID, ACT_ATLAS_3,
  LAMP_LEVELS, ROOM_TYPES, HERO, SYSTEM_COUNTS,
} from './data.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------- original puppet silhouettes ----------
const HEADDRESSES = {
  crown: 'M78,58 L66,18 L86,42 L100,8 L114,42 L134,18 L122,58 Q100,46 78,58 Z',
  round: 'M70,60 Q100,16 130,60 Q100,48 70,60 Z',
  moth: 'M100,52 Q40,6 26,44 Q52,66 92,60 Z M100,52 Q160,6 174,44 Q148,66 108,60 Z',
  tall: 'M84,60 L90,6 L110,6 L116,60 Q100,50 84,60 Z',
  sprite: 'M84,58 Q70,20 92,34 Q100,10 110,34 Q132,20 118,58 Q100,48 84,58 Z',
  gong: 'M100,4 m-34,30 a34,30 0 1,0 68,0 a34,30 0 1,0 -68,0',
  elder: 'M72,60 Q76,22 100,20 Q124,22 128,60 L118,52 Q100,44 82,52 Z',
  dancer: 'M76,58 Q60,14 96,30 Q100,4 108,30 Q142,14 126,58 Q100,46 76,58 Z',
  colossus: 'M66,62 Q66,24 100,24 Q134,24 134,62 Q100,50 66,62 Z',
  thief: 'M74,60 Q100,26 126,60 L112,50 L100,62 L88,50 Z',
  twin: 'M70,58 Q84,18 100,44 Q116,18 130,58 Q100,46 70,58 Z',
  priest: 'M80,60 L84,14 Q100,4 116,14 L120,60 Q100,50 80,60 Z',
  queen: 'M74,58 L64,22 L88,40 L100,12 L112,40 L136,22 L126,58 Q100,46 74,58 Z',
  courtier: 'M78,60 Q78,20 100,18 Q122,20 122,60 Q100,50 78,60 Z',
  executioner: 'M72,62 L72,26 Q100,14 128,26 L128,62 Q100,52 72,62 Z',
  herald: 'M84,58 Q60,30 44,34 Q66,52 84,58 Z M116,58 Q140,30 156,34 Q134,52 116,58 Z M86,58 Q100,34 114,58 Q100,50 86,58 Z',
  librarian: 'M74,60 L78,28 L122,28 L126,60 Q100,50 74,60 Z',
  twinlamp: 'M66,58 Q84,16 96,50 Q104,16 134,58 Q100,44 66,58 Z',
  lastlamp: 'M100,2 Q122,34 112,58 Q100,50 88,58 Q78,34 100,2 Z',
  hero: 'M76,58 L62,20 L88,40 L100,10 L112,40 L138,20 L124,58 Q100,46 76,58 Z',
};

const CUTOUTS = [[97, 118], [104, 134], [96, 168], [106, 184], [94, 202], [108, 218], [98, 236]]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" class="cutout"/>`).join('');

export function puppetSVG(shape, hue, flip = false, cls = '') {
  const headdress = HEADDRESSES[shape] || HEADDRESSES.crown;
  const wide = shape === 'colossus' || shape === 'gong' ? 1.3 : shape === 'sprite' || shape === 'moth' ? 0.9 : 1;
  const skirt = shape === 'dancer' || shape === 'queen'
    ? 'M90,146 L110,146 L138,248 Q120,262 100,250 Q80,262 62,248 Z'
    : 'M91,146 L109,146 L124,252 Q112,262 100,252 Q88,262 76,252 Z';
  return `<svg class="puppet ${cls}" viewBox="0 0 200 310" aria-hidden="true">
    <ellipse cx="100" cy="300" rx="52" ry="6" class="puppet-shadow"/>
    <g transform="${flip ? 'translate(200,0) scale(-1,1)' : ''}">
      <g transform="translate(100,0) scale(${wide},1) translate(-100,0)">
        <path d="${headdress}" fill="${hue}" class="puppet-ink"/>
        <path d="M86,56 Q84,82 94,92 L110,90 Q104,82 110,74 L136,78 L112,60 Q110,48 97,48 Q87,48 86,56 Z" fill="${hue}" class="puppet-ink"/>
        <circle cx="101" cy="64" r="2.8" class="cutout"/>
        <path d="M90,98 Q56,110 42,144 Q32,168 36,196 L45,197 Q48,166 60,142 Q72,120 92,112 Z" fill="${hue}" class="puppet-ink"/>
        <path d="M110,98 Q142,92 160,64 Q166,54 175,60 Q162,94 128,112 Q116,117 108,110 Z" fill="${hue}" class="puppet-ink"/>
        <path d="M38,196 l-6,16 M42,198 l-1,17 M46,197 l5,15" stroke="${hue}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M172,60 l12,-8 M174,65 l14,-2 M170,56 l8,-12" stroke="${hue}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M87,90 Q100,84 113,90 L109,148 Q100,154 91,148 Z" fill="${hue}" class="puppet-ink"/>
        <path d="M87,92 Q100,102 113,92 L111,106 Q100,114 89,106 Z" class="puppet-gold"/>
        <path d="${skirt}" fill="${hue}" class="puppet-ink"/>
        <path d="M90,146 L110,146 L112,160 Q100,166 88,160 Z" class="puppet-gold"/>
        <path d="M94,168 L90,244 M100,170 L100,248 M106,168 L110,244" stroke="rgba(246,227,187,.55)" stroke-width="1.8"/>
        ${CUTOUTS}
        <path d="M92,254 L88,290 L76,296 L98,296 L99,258 Z" fill="${hue}" class="puppet-ink"/>
        <path d="M104,254 L110,290 L124,296 L100,296 L101,258 Z" fill="${hue}" class="puppet-ink"/>
        <line x1="100" y1="252" x2="100" y2="302" class="puppet-rod"/>
        <line x1="40" y1="204" x2="62" y2="272" class="puppet-rod thin"/>
      </g>
    </g>
  </svg>`;
}

export function kayonSVG(cls = '') {
  const leaves = [];
  const rngPts = [[100, 24, 24], [68, 44, 19], [132, 44, 19], [42, 78, 17], [158, 78, 17],
    [54, 116, 16], [146, 116, 16], [100, 58, 21], [76, 92, 16], [124, 92, 16], [100, 128, 15],
    [84, 30, 13], [116, 30, 13], [62, 140, 12], [138, 140, 12]];
  for (const [x, y, r] of rngPts) leaves.push(`<circle cx="${x}" cy="${y}" r="${r}" class="kayon-leaf"/>`);
  const flames = [[52, 70], [148, 70], [100, 18], [34, 118], [166, 118], [78, 44], [122, 44]]
    .map(([x, y]) => `<path d="M${x},${y} q7,-16 0,-26 q-7,10 0,26" class="kayon-flame"/>`).join('');
  const dots = rngPts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" class="cutout"/>`).join('');
  return `<svg class="kayon ${cls}" viewBox="0 0 200 300" aria-hidden="true">
    <ellipse cx="100" cy="292" rx="66" ry="7" class="puppet-shadow"/>
    <path d="M94,290 Q96,220 88,176 Q70,150 44,138 Q72,146 92,158 Q90,120 66,96 Q90,112 98,132 Q100,96 100,60 Q102,96 104,132 Q112,112 136,96 Q112,120 110,158 Q130,146 158,138 Q132,150 114,176 Q106,220 108,290 Z" class="kayon-trunk"/>
    ${leaves.join('')}${flames}${dots}
    <path d="M60,290 Q100,272 140,290 L146,298 L54,298 Z" class="kayon-base"/>
  </svg>`;
}

export function lampSVG(level, cls = '') {
  const flameH = [16, 26, 38, 52, 68][level];
  const glow = [0.25, 0.45, 0.65, 0.85, 1][level];
  return `<svg class="lamp-svg ${cls}" viewBox="0 0 80 110" aria-hidden="true">
    <circle cx="40" cy="${58 - flameH / 2}" r="${18 + flameH / 2}" class="lamp-glow" opacity="${glow}"/>
    <path d="M40,${62 - flameH} Q52,${62 - flameH * 0.45} 40,62 Q28,${62 - flameH * 0.45} 40,${62 - flameH} Z" class="lamp-flame"/>
    <path d="M40,${58 - flameH * 0.55} Q46,${58 - flameH * 0.25} 40,58 Q34,${58 - flameH * 0.25} 40,${58 - flameH * 0.55} Z" class="lamp-core"/>
    <path d="M12,66 Q40,82 68,66 L62,78 Q40,90 18,78 Z" class="lamp-bowl"/>
    <line x1="40" y1="84" x2="40" y2="104" class="puppet-rod"/>
    <path d="M24,106 L56,106" class="lamp-base"/>
  </svg>`;
}

// ---------- cards ----------
const TAG_ICON = { SHADOW: '🌑 SHADOW', LIGHT: '☀️ LIGHT', NEUTRAL: '◆' };
export function cardHTML(run, inst, opts = {}) {
  const def = CARD_BY_ID[inst.cardId];
  const text = inst.upgraded ? def.upText : def.text;
  const playable = opts.playable;
  const sel = opts.selected ? ' selected' : '';
  const art = def.id.includes('kayon') || def.id.includes('tree')
    ? kayonSVG('card-art-svg')
    : puppetSVG(def.type === 'Attack' ? 'crown' : def.type === 'Power' ? 'queen' : 'dancer',
        def.tag === 'SHADOW' ? '#33243f' : def.tag === 'LIGHT' ? '#a86a1c' : '#6b3a1e', false, 'card-art-svg');
  return `<div class="card rarity-${def.rarity} tag-${def.tag.toLowerCase()}${sel}${playable === false ? ' unplayable' : ''}"
      ${opts.action ? `data-act="${opts.action}" data-arg="${opts.arg ?? inst.uid}"` : ''} title="${esc(def.name)}">
    <div class="card-cost">${def.cost}</div>
    <div class="card-name">${esc(def.name)}${inst.upgraded ? '<span class="up">+</span>' : ''}</div>
    <div class="card-art">${art}</div>
    <div class="card-type">${def.type} · ${TAG_ICON[def.tag]}${def.kw.includes('retain') ? ' · Retain' : ''}${def.kw.includes('exhaust') ? ' · Exhaust' : ''}</div>
    <div class="card-text">${esc(text)}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
  </div>`;
}
export function looseCardHTML(cardId, upgraded, opts = {}) {
  return cardHTML(null, { uid: -1, cardId, upgraded }, opts);
}

function statusChips(statuses) {
  const order = ['vulnerable', 'weak', 'rot', 'strength', 'dexterity', 'regen', 'splinter', 'frail', 'ritual', 'retain-block'];
  return order.filter(s => statuses[s] > 0).map(s => {
    const def = STATUS_BY_ID[s];
    return `<span class="status-chip" title="${esc(def.name)}: ${esc(def.text)}">${def.icon} ${def.name} ${statuses[s]}</span>`;
  }).join('');
}
function hpBar(hp, maxHp, block = 0) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">❤️ ${hp}/${maxHp}${block > 0 ? ` &nbsp;🛡️ ${block}` : ''}</span></div>`;
}

export function topBarHTML(run, ui) {
  const act = ACT_ATLAS_3[run.actIndex];
  const floor = run.currentNodeId ? (run.map.nodeById(run.currentNodeId)?.floor ?? 0) + 1 : 1;
  const shownRelics = run.relics.slice(0, 4);
  const relics = shownRelics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic-chip" title="${esc(r.name)}: ${esc(r.text)}">${r.icon} ${esc(r.name)}</span>`;
  }).join('') + (run.relics.length > 4
    ? `<span class="relic-chip" title="${run.relics.slice(4).map(id => esc(RELIC_BY_ID[id].name)).join(', ')}">+${run.relics.length - 4}</span>` : '');
  return `<header class="topbar">
    <span class="brand">KAYON</span>
    <span class="top-hp">${hpBar(run.hp, run.maxHp)}</span>
    <span class="top-stat">🪙 ${run.gold}</span>
    <span class="top-stat">Act ${['I','II','III'][run.actIndex]} · Floor ${floor}/7</span>
    <span class="top-stat dim seed-stat">Seed ${run.seed}</span>
    <span class="top-relics">${relics || '<span class="dim">No relics yet</span>'}</span>
    <button class="mini-btn" data-act="overlay" data-arg="deck">🂠 Deck ${run.deck.length}</button>
    <button class="mini-btn" data-act="mute">${ui.muted ? '🔇 M' : '🔊 M'}</button>
    <button class="mini-btn" data-act="overlay" data-arg="help">? H</button>
  </header>`;
}

// ---------- cover ----------
export function renderCoverScreen(run, ui) {
  const c = SYSTEM_COUNTS;
  const fanIds = ['midnight-strike', 'kayon-rising', 'grand-kayon', 'sunrise-strike', 'the-last-lamp-falls'];
  const fan = fanIds.map((id, i) =>
    `<div class="cover-card" style="transform:rotate(${(i - 2) * 5}deg) translateY(${Math.abs(i - 2) * 8}px)">${looseCardHTML(id, i === 2)}</div>`).join('');
  return `<section class="screen cover">
    <div class="cover-side left">${puppetSVG('hero', '#5c2418', false, 'cover-puppet')}
      <div class="cover-name">${HERO.name}<br><span>${HERO.title}</span></div></div>
    <div class="cover-center">
      <div class="cover-eyebrow">A ROGUELIKE DECKBUILDER OF SHADOW PUPPETS</div>
      <h1 class="cover-title">KAYON</h1>
      <div class="cover-subtitle">— The Shadow Deck —</div>
      ${kayonSVG('cover-kayon')}
      <p class="cover-tagline">You are the Dalang. One oil lamp lights the parchment screen —
        <b>lower it</b> and your SHADOW cards stretch long and deadly;
        <b>raise it</b> and your LIGHT cards blaze. Your enemies reach for the lamp too.</p>
      <div class="cover-chips">
        <span>${c.cards} cards</span><span>${c.foes} foes</span><span>${c.relics} relics</span>
        <span>${c.acts} acts</span><span>${c.events} events</span><span>${c.oils} oils &amp; incense</span>
        <span>${c.statuses} statuses</span>
      </div>
      <button class="big-btn" data-act="start">▶ &nbsp;Light the Lamp — Begin the Run</button>
      <div class="cover-controls">Click a card, then an enemy · Keys 1–9 play cards · E end turn · H help · M mute · Seed ${run.seed}</div>
    </div>
    <div class="cover-side right">${puppetSVG('lastlamp', '#8a5a14', true, 'cover-puppet')}
      <div class="cover-name">The Last Lamp<br><span>Final boss of Act III</span></div></div>
    <div class="cover-fan">${fan}</div>
  </section>`;
}

// ---------- combat ----------
export function renderIntentBubbles(enemy) {
  const move = enemy.intent;
  const danger = move.kind === 'attack' || move.kind === 'multi';
  const lamp = move.kind === 'lamp';
  return `<div class="intent ${danger ? 'danger' : lamp ? 'lamp-intent' : 'calm'}" title="${esc(move.name)}">
    <span class="intent-icon">${danger ? '⚔️' : lamp ? '🪔' : move.kind === 'block' ? '🛡️' : move.kind === 'buff' ? '💪' : move.kind === 'rot' ? '🌑' : '🌫️'}</span>
    ${esc(move.label)}<span class="intent-name">${esc(move.name)}</span></div>`;
}

export function lampGaugeHTML(run) {
  const lamp = run.combat.lamp;
  const ticks = LAMP_LEVELS.map((l, i) =>
    `<div class="lamp-tick ${i === lamp.level ? 'active' : ''}">${l.name}</div>`).reverse().join('');
  const sb = LAMP_LEVELS[lamp.level].shadowBonus;
  const lb = LAMP_LEVELS[lamp.level].lightBonus;
  const fmt = n => (n >= 0 ? `+${n}` : `${n}`);
  return `<div class="lamp-gauge">
    <div class="lamp-title">THE LAMP</div>
    ${lampSVG(lamp.level)}
    <div class="lamp-level">${lamp.name}</div>
    <div class="lamp-shadow">Shadow length <b>${lamp.shadowLength}</b></div>
    <div class="lamp-bonuses"><span class="bonus shadow">🌑 SHADOW ${fmt(sb)}</span>
    <span class="bonus light">☀️ LIGHT ${fmt(lb)}</span></div>
    <div class="lamp-ticks">${ticks}</div>
  </div>`;
}

export function renderHandFan(run, ui) {
  const c = run.combat;
  return c.hand.map((inst, i) => {
    const def = CARD_BY_ID[inst.cardId];
    const rot = (i - (c.hand.length - 1) / 2) * 2.2;
    return `<div class="hand-card" style="transform:rotate(${rot}deg)">
      ${cardHTML(run, inst, { action: 'card', arg: inst.uid, key: i + 1 <= 9 ? i + 1 : '',
        playable: def.cost <= c.energy, selected: ui.selectedUid === inst.uid })}</div>`;
  }).join('');
}

export function renderCombatStage(run, ui) {
  const c = run.combat;
  const enemies = c.enemies.map(e => `
    <div class="enemy ${e.alive ? '' : 'dead'} ${ui.selectedUid ? 'targetable' : ''}" data-act="enemy" data-arg="${e.slot}">
      ${e.alive ? renderIntentBubbles(e) : '<div class="intent calm">✦ fallen ✦</div>'}
      ${puppetSVG(e.def.shape, e.def.hue, true, 'enemy-puppet')}
      <div class="enemy-name">${esc(e.def.name)}</div>
      ${hpBar(e.hp, e.maxHp, e.block)}
      <div class="status-row">${statusChips(e.statuses)}</div>
    </div>`).join('');
  const oils = run.oils.map((id, i) => {
    const o = CONSUMABLE_BY_ID[id];
    return `<button class="oil-btn" data-act="oil" data-arg="${i}" title="${esc(o.name)}: ${esc(o.text)}">${o.icon} ${esc(o.name)}</button>`;
  }).join('') || '<span class="dim">No oils</span>';
  const logLines = run.log.slice(-2).map(l => `<div>${esc(l)}</div>`).join('');
  return `<section class="screen combat">
    ${topBarHTML(run, ui)}
    <div class="stage">
      <div class="hero-side">
        <div class="hero-intent">Turn ${c.turn} · ${esc(c.node.type === 'boss' ? '👑 BOSS GATE' : c.node.type === 'elite' ? '👹 ELITE' : '⚔️ BATTLE')}</div>
        ${puppetSVG('hero', '#5c2418', false, 'hero-puppet')}
        <div class="enemy-name">${HERO.name}</div>
        ${hpBar(run.hp, run.maxHp, c.playerBlock)}
        <div class="status-row">${statusChips(c.statuses)}</div>
        <div class="oils"><div class="oils-title">Oils &amp; Incense</div>${oils}</div>
      </div>
      ${lampGaugeHTML(run)}
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combat-bottom">
      <div class="pile-col">
        <button class="pile-btn" data-act="overlay" data-arg="draw">🂠 Draw<br><b>${c.drawPile.length}</b></button>
        <button class="pile-btn" data-act="overlay" data-arg="discard">♻ Discard<br><b>${c.discardPile.length}</b></button>
        <button class="pile-btn" data-act="overlay" data-arg="exhaust">🔥 Exhaust<br><b>${c.exhaustPile.length}</b></button>
        <div class="energy-orb" title="Energy">${c.energy}<span>/${c.maxEnergy} ⚡</span></div>
      </div>
      <div class="hand-area">
        <div class="combat-log">${logLines}</div>
        <div class="hand">${renderHandFan(run, ui) || '<div class="empty-hand">Hand empty — end your turn.</div>'}</div>
      </div>
      <div class="end-col">
        ${ui.selectedUid ? '<div class="target-hint">Choose a target enemy ↑<br><span>Esc to cancel</span></div>' : ''}
        <button class="end-turn-btn" data-act="endturn">END<br>TURN<span>E</span></button>
      </div>
    </div>
  </section>`;
}

// ---------- map: three acts side by side, boss gate ends each ----------
export function renderActMap(run, ui) {
  const available = new Set(run.availableNodes().map(n => n.id));
  const actPanels = run.map.acts.map((act, ai) => {
    const W = 272, H = 468;
    const pos = node => ({
      x: 44 + node.col * ((W - 88) / 2),
      y: H - 34 - node.floor * ((H - 76) / 6),
    });
    const edges = act.nodes.flatMap(node => node.next.map(id => {
      const target = run.map.nodeById(id);
      if (!target || target.act !== act.atlas.act) return '';
      const a = pos(node), b = pos(target);
      const lit = node.visited && (target.visited || available.has(id));
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-edge ${lit ? 'lit' : ''}"/>`;
    })).join('');
    const nodes = act.nodes.map(node => {
      const p = pos(node);
      const room = ROOM_TYPES[node.type];
      const isAvail = ai === run.actIndex && available.has(node.id);
      const isHere = run.currentNodeId === node.id;
      return `<button class="map-node type-${node.type} ${node.visited ? 'visited' : ''} ${isAvail ? 'available' : ''} ${isHere ? 'here' : ''}"
          style="left:${p.x}px;top:${p.y}px" ${isAvail ? `data-act="node" data-arg="${node.id}"` : 'disabled'}
          title="${room.label} — Act ${node.act}, floor ${node.floor + 1}">
          <span class="node-icon">${room.icon}</span><span class="node-label">${node.type === 'boss' ? 'BOSS' : room.label.split(' ').pop()}</span>
          ${isHere ? '<span class="node-here">YOU ▶</span>' : ''}</button>`;
    }).join('');
    const bossName = { 1: 'Elder of the Village Screen', 2: 'Queen of the Drowned Pendopo', 3: 'The Last Lamp — final boss' }[act.atlas.act];
    return `<div class="act-panel ${ai === run.actIndex ? 'active' : ai < run.actIndex ? 'done' : 'future'}">
      <div class="act-title">${esc(act.atlas.name)}</div>
      <div class="act-boss">👑 ${esc(bossName)}</div>
      <div class="act-map" style="width:${W}px;height:${H}px">
        <svg class="map-edges" width="${W}" height="${H}">${edges}</svg>${nodes}
      </div>
      <div class="act-intro">${esc(act.atlas.intro)}</div>
    </div>`;
  }).join('');
  const deckCounts = {};
  for (const inst of run.deck) {
    const key = CARD_BY_ID[inst.cardId].name + (inst.upgraded ? '+' : '');
    deckCounts[key] = (deckCounts[key] || 0) + 1;
  }
  const deckList = Object.entries(deckCounts).sort()
    .map(([name, n]) => `<div class="deck-row"><span>${esc(name)}</span><b>×${n}</b></div>`).join('');
  const legend = Object.values(ROOM_TYPES)
    .map(r => `<span class="legend-item">${r.icon} ${r.label}</span>`).join('');
  const relicList = run.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<div class="deck-row" title="${esc(r.text)}"><span>${r.icon} ${esc(r.name)}</span></div>`;
  }).join('') || '<div class="dim">No relics yet — elites and bosses carry them.</div>';
  return `<section class="screen map-screen">
    ${topBarHTML(run, ui)}
    <div class="map-layout">
      <div class="acts">${actPanels}</div>
      <aside class="map-side">
        <h2>Choose your path</h2>
        <p class="side-note">Glowing rooms are reachable. Each act climbs 6 floors to its
          <b>Boss Gate</b>; defeating <b>The Last Lamp</b> in Act III ends the run in victory.</p>
        <div class="legend">${legend}</div>
        <h3>Your deck (${run.deck.length} cards)</h3>
        <div class="deck-list">${deckList}</div>
        <h3>Relics (${run.relics.length})</h3>
        <div class="deck-list">${relicList}</div>
        <h3>Oils &amp; Incense (${run.oils.length}/${run.oilCapacity()})</h3>
        <div class="side-note">${run.oils.map(id => `${CONSUMABLE_BY_ID[id].icon} ${esc(CONSUMABLE_BY_ID[id].name)}`).join(' · ') || 'Empty tray.'}</div>
      </aside>
    </div>
  </section>`;
}

// ---------- reward draft ----------
export function renderRewardDraft(run, ui) {
  const r = run.reward;
  const title = r.nodeType === 'boss' ? '👑 Boss Defeated!' : r.nodeType === 'elite' ? '👹 Elite Spoils!' : '⚔️ Victory!';
  const cards = r.cards.map((id, i) =>
    `<div class="reward-card">${looseCardHTML(id, !!(r.upgradedFlags && r.upgradedFlags[i]), { action: 'reward-card', arg: id })}</div>`).join('');
  const relic = r.relicId ? RELIC_BY_ID[r.relicId] : null;
  const oil = r.oilId ? CONSUMABLE_BY_ID[r.oilId] : null;
  return `<section class="screen reward-screen">
    ${topBarHTML(run, ui)}
    <div class="reward-bg">${puppetSVG('hero', '#5c2418', false, 'reward-puppet')}${kayonSVG('reward-kayon')}${puppetSVG('queen', '#7a2e5c', true, 'reward-puppet')}</div>
    <div class="reward-panel">
      <h2>${title}</h2>
      <div class="reward-loot">
        <span class="loot-chip">🪙 +${r.gold} gold</span>
        ${relic ? `<span class="loot-chip relic-loot" title="${esc(relic.text)}">${relic.icon} New relic: <b>${esc(relic.name)}</b> — ${esc(relic.text)}</span>` : ''}
        ${oil ? `<span class="loot-chip">${oil.icon} ${esc(oil.name)}</span>` : ''}
      </div>
      <h3>Choose a card for your deck</h3>
      <div class="reward-cards">${cards}</div>
      <button class="big-btn ghost" data-act="reward-skip">Skip — take no card</button>
    </div>
  </section>`;
}

// ---------- shop / rest / event / treasure / endings ----------
export function renderShop(run, ui) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => `<div class="shop-item">
      ${looseCardHTML(item.cardId, false)}
      <button class="buy-btn" data-act="buy-card" data-arg="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
        ${item.sold ? 'SOLD' : `🪙 ${item.price}`}</button></div>`).join('');
  const relic = s.relic ? RELIC_BY_ID[s.relic.relicId] : null;
  const oils = s.oils.map((item, i) => {
    const o = CONSUMABLE_BY_ID[item.oilId];
    return `<button class="shop-oil" data-act="buy-oil" data-arg="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
      ${o.icon} <b>${esc(o.name)}</b><span>${esc(o.text)}</span><b>${item.sold ? 'SOLD' : `🪙 ${item.price}`}</b></button>`;
  }).join('');
  const removable = run.deck.map(inst => {
    const def = CARD_BY_ID[inst.cardId];
    return `<button class="remove-row" data-act="remove-card" data-arg="${inst.uid}" ${run.gold < s.removePrice ? 'disabled' : ''}>
      ✂ ${esc(def.name)}${inst.upgraded ? '+' : ''} <span>(${def.type})</span></button>`;
  }).join('');
  return `<section class="screen panel-screen">
    ${topBarHTML(run, ui)}
    <h2 class="panel-title">🏮 The Night Market</h2>
    <p class="panel-sub">"Cards, relics, oils — and I can cut a string from your deck, for a price." You carry 🪙 ${run.gold}.</p>
    <div class="shop-cards">${cards}</div>
    <div class="shop-row">
      ${relic ? `<button class="shop-oil" data-act="buy-relic" ${s.relic.sold || run.gold < s.relic.price ? 'disabled' : ''}>
        ${relic.icon} <b>${esc(relic.name)}</b><span>${esc(relic.text)}</span><b>${s.relic.sold ? 'SOLD' : `🪙 ${s.relic.price}`}</b></button>` : ''}
      ${oils}
    </div>
    <div class="shop-remove"><h3>✂ Remove a card — 🪙 ${s.removePrice}</h3><div class="remove-list">${removable}</div></div>
    <button class="big-btn" data-act="back-map">Leave the market →</button>
  </section>`;
}

export function renderRest(run, ui) {
  const pct = run.hasRelic('pendopo-pillow') ? 50 : 30;
  const upgradable = run.deck.filter(d => !d.upgraded).map(inst =>
    `<div class="reward-card small">${cardHTML(run, inst, { action: 'rest-upgrade', arg: inst.uid })}</div>`).join('');
  return `<section class="screen panel-screen">
    ${topBarHTML(run, ui)}
    <h2 class="panel-title">🛖 Pendopo Rest</h2>
    <p class="panel-sub">A quiet pavilion. The lamp burns low and kind. Choose one:</p>
    <button class="big-btn" data-act="rest-heal">🌿 Rest — heal ${pct}% of Max HP (${run.hp}/${run.maxHp} → ${Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * pct / 100))})</button>
    <h3 class="panel-sub">…or sharpen a card (upgrade it permanently):</h3>
    <div class="reward-cards wrap">${upgradable || '<p class="dim">Every card is already upgraded.</p>'}</div>
  </section>`;
}

export function renderEvent(run, ui) {
  const ev = run.event;
  const choices = ev.resolved
    ? `<p class="event-result">${esc(ev.resolved)}</p><button class="big-btn" data-act="back-map">Continue →</button>`
    : ev.def.choices.map((ch, i) =>
        `<button class="choice-btn" data-act="event-choice" data-arg="${i}">${esc(ch.label)}</button>`).join('');
  return `<section class="screen panel-screen event-screen">
    ${topBarHTML(run, ui)}
    <div class="event-art">${kayonSVG('event-kayon')}</div>
    <h2 class="panel-title">❓ ${esc(ev.def.name)}</h2>
    <p class="event-scene">${esc(ev.def.scene)}</p>
    <div class="event-choices">${choices}</div>
  </section>`;
}

export function renderTreasure(run, ui) {
  const t = run.treasure;
  const relic = t.relicId ? RELIC_BY_ID[t.relicId] : null;
  return `<section class="screen panel-screen">
    ${topBarHTML(run, ui)}
    <h2 class="panel-title">🎁 Treasure</h2>
    <div class="treasure-art">🎁</div>
    <p class="panel-sub">Beneath the stage boards: 🪙 ${t.gold} gold${relic ? ` and a relic — <b>${relic.icon} ${esc(relic.name)}</b>: ${esc(relic.text)}` : ''}.</p>
    <button class="big-btn" data-act="back-map">Take it and continue →</button>
  </section>`;
}

export function renderEnding(run, ui) {
  const st = run.finalStats || {};
  const won = run.screen === 'victory';
  const mins = Math.floor((st.seconds || 0) / 60);
  const secs = (st.seconds || 0) % 60;
  return `<section class="screen cover ending">
    <div class="cover-center">
      ${kayonSVG('cover-kayon')}
      <h1 class="ending-title">${won ? '🌅 DAWN' : '🌑 THE LAMP GOES OUT'}</h1>
      <p class="cover-tagline">${won
        ? 'The Last Lamp bows its flame to you. The puppets rest, the screen glows gold, and the play — for tonight — is yours.'
        : 'The strings slacken. Somewhere a moth settles on the cold wick. The screen waits for the next dalang.'}</p>
      <div class="ending-stats">
        <div><b>${st.floors ?? 0}</b><span>floors reached</span></div>
        <div><b>${st.kills ?? 0}</b><span>puppets felled</span></div>
        <div><b>${st.deckSize ?? run.deck.length}</b><span>cards in deck</span></div>
        <div><b>${st.relics ?? run.relics.length}</b><span>relics held</span></div>
        <div><b>${mins}:${String(secs).padStart(2, '0')}</b><span>run time</span></div>
        <div><b>${st.seed ?? run.seed}</b><span>run seed</span></div>
      </div>
      <button class="big-btn" data-act="restart">↻ &nbsp;New Run — Light the Lamp Again</button>
    </div>
  </section>`;
}

// ---------- overlays ----------
export function overlayHTML(run, ui) {
  if (!ui.overlay) return '';
  if (ui.overlay === 'help') {
    return `<div class="overlay" data-act="close-overlay"><div class="overlay-panel help-panel">
      <h2>How to play KAYON</h2>
      <p>You are <b>Raka of the Brass Strings</b>, a dalang fighting shadow puppets across
      <b>3 acts</b> of branching rooms. Reach each act's <b>Boss Gate</b>; defeat
      <b>The Last Lamp</b> in Act III to win. If your HP hits 0, the lamp goes out.</p>
      <p>🪔 <b>The Lamp</b> has 5 heights — Ember, Low, Centre, High, Blaze. A low lamp makes
      long shadows: <b>🌑 SHADOW</b> cards gain up to +6. A high lamp makes <b>☀️ LIGHT</b>
      cards gain up to +6. Cards, oils, relics and enemy intents all move the lamp — watch
      the gauge and the intent bubbles.</p>
      <p>Each turn: <b>3 Energy</b>, draw <b>5 cards</b> (hand cap 10). Click a card, then an
      enemy if it needs a target. After battles, draft <b>1 of 3 cards</b> (or skip), gather
      gold, and take relics from elites and bosses. Rest to heal or upgrade; shop to buy and
      remove cards; burn Oils &amp; Incense for free effects.</p>
      <p class="help-keys">Keys: <b>1–9</b> play card · <b>E</b> end turn · <b>H</b> help ·
      <b>M</b> mute · <b>Esc</b> close / cancel. Click any pile to inspect it.</p>
      <button class="big-btn" data-act="close-overlay">Back to the screen</button>
    </div></div>`;
  }
  const piles = {
    deck: ['Your Deck', run.deck],
    draw: ['Draw Pile', run.combat ? run.combat.drawPile : []],
    discard: ['Discard Pile', run.combat ? run.combat.discardPile : []],
    exhaust: ['Exhaust Pile', run.combat ? run.combat.exhaustPile : []],
  };
  const [title, cards] = piles[ui.overlay] || ['Cards', []];
  const sorted = cards.slice().sort((a, b) => CARD_BY_ID[a.cardId].name.localeCompare(CARD_BY_ID[b.cardId].name));
  return `<div class="overlay" data-act="close-overlay"><div class="overlay-panel pile-panel">
    <h2>${title} (${cards.length})</h2>
    <div class="pile-grid">${sorted.map(inst => `<div class="pile-card">${cardHTML(run, inst)}</div>`).join('')
      || '<p class="dim">Empty.</p>'}</div>
    <button class="big-btn" data-act="close-overlay">Close (Esc)</button>
  </div></div>`;
}

export function renderScreen(run, ui) {
  let html;
  switch (run.screen) {
    case 'cover': html = renderCoverScreen(run, ui); break;
    case 'map': html = renderActMap(run, ui); break;
    case 'combat': html = renderCombatStage(run, ui); break;
    case 'reward': html = renderRewardDraft(run, ui); break;
    case 'shop': html = renderShop(run, ui); break;
    case 'rest': html = renderRest(run, ui); break;
    case 'event': html = renderEvent(run, ui); break;
    case 'treasure': html = renderTreasure(run, ui); break;
    case 'over': case 'victory': html = renderEnding(run, ui); break;
    default: html = renderCoverScreen(run, ui);
  }
  return html + overlayHTML(run, ui);
}
