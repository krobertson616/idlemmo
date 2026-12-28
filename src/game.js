import { lampMode, riverMode, lampTime, duration } from './landing.js';
export const classes = ['Wildheart', 'Warden', 'Lamplighter', 'Tidecaller', 'Ranger', 'Tinker'];
export const names = [
  'Moss',
  'Bram',
  'Nell',
  'Coral',
  'Rowan',
  'Pip',
  'Clover',
  'Reed',
  'Ash',
  'Poppy',
  'Marin',
  'Sage',
  'Iris',
  'Fern',
  'Aspen',
  'Kit',
  'Wren',
  'June',
  'Basil',
  'Elio',
];
export const colors = ['#257252', '#3069a2', '#a13c39', '#755396', '#ce8628', '#424654'];
export const routes = [
  ['Patrol', 50, 5],
  ['Saltmarsh hunt', 65, 3],
  ['Keelwood escort', 55, 20],
  ['Rooftop survey', 85, 8],
];
export const trades = ['Fishing', 'Herbalism', 'Mining', 'Cooking'];
export const goods = ['Silverfin', 'River mint', 'Copper', 'Stew'];
export const supplies = ['Rat bait', 'Healing tonic', 'Shield plate'];
export const traits = [
  ['Thick Hide', 'Raking Claws'],
  ['Brace', 'Riposte'],
  ['Afterglow', 'Sunfire'],
  ['Undertow', 'Storm surge'],
  ['Decoy', 'Volley'],
  ['Snare', 'Blast'],
];
export const roles = ['Tank', 'Healer', 'Damage'];
export const leads = ['Reinforced coat', 'Lantern wick', 'Whetstone'];
export const starter = ['Oak Maul', 'Ash Spear'];
export const loot = {
  'Oak Maul': ['Weapon', 1, 3],
  'Ash Spear': ['Weapon', 4, 0],
  'Reinforced coat': ['Armor', 0, 4],
  'Lantern wick': ['Charm', 2, 2],
  Whetstone: ['Weapon', 4, 0],
  Bellhook: ['Charm', 4, 2],
  'Millstone Ring': ['Ring', 0, 6],
  'Oilskin Boots': ['Boots', 3, 2],
  Brineblade: ['Weapon', 7, 1],
  Reefguard: ['Armor', 2, 8],
  'Pearl Band': ['Ring', 4, 5],
  'Anchor Axe': ['Weapon', 10, 2],
  'Shipwright Boots': ['Boots', 5, 6],
  'Keel Charm': ['Charm', 6, 5],
  'Crown of Tides': ['Relic', 10, 10],
  'Highwater Robe': ['Armor', 5, 12],
  'Belfry Ring': ['Ring', 9, 8],
  'Copper Mail': ['Armor', 1, 6],
};
export const places = [
  {
    name: 'The Mill Below',
    level: 5,
    steps: [5, 7, 8],
    boss: ['The Flour Thief', 'Old Ironjaw', 'Widow Wick'],
    drops: ['Bellhook', 'Millstone Ring', 'Oilskin Boots'],
    attack: 25,
    guard: 25,
  },
  {
    name: 'Salt Works',
    level: 15,
    steps: [7, 8, 10],
    boss: ['Salt Widow', 'The Dredger', 'Brine King'],
    drops: ['Brineblade', 'Reefguard', 'Pearl Band'],
    attack: 86,
    guard: 82,
  },
  {
    name: 'Crooked Shipyard',
    level: 25,
    steps: [8, 10, 12],
    boss: ['Bilge Rats', 'Iron Captain', 'Keelbreaker'],
    drops: ['Anchor Axe', 'Shipwright Boots', 'Keel Charm'],
    attack: 148,
    guard: 145,
  },
  {
    name: 'Drowned Belfry',
    level: 30,
    steps: [15, 20, 25],
    boss: ['Gatekeeper', 'The Choir', 'Bellkeeper'],
    drops: ['Crown of Tides', 'Highwater Robe', 'Belfry Ring'],
    attack: 180,
    guard: 177,
  },
];
export function need(level) {
  return level < 5 ? 100 : level < 15 ? 600 : level < 25 ? 1800 : level < 30 ? 3600 : 0;
}
export function hero(kind = 0, name = names[kind], cloak = colors[kind], face = 0, level = 1) {
  return {
    kind,
    name,
    cloak,
    face,
    level,
    xp: 0,
    trade: -1,
    skill: [0, 0, 0, 0],
    talent: kind > 3 ? 1 : 0,
    gear: {},
    job: 'Patrol',
    left: 300,
  };
}
export function party(members = []) {
  return {
    members,
    mode: 'Free',
    left: 0,
    step: 0,
    zone: 0,
    plan: 'Flood',
    farm: 'Once',
    retry: false,
  };
}
export function start(h, now = Date.now()) {
  const s = {
    stamp: now,
    revision: 0,
    elapsed: 0,
    seed: now >>> 0 || 1,
    parties: [party([h])],
    chapter: 0,
    auto: false,
    weapon: 0,
    leads: [0, 1],
    gold: 0,
    bag: [],
    stock: [0, 0, 0, 0],
    supply: -1,
    cleared: 0,
    tokens: [0, 0, 0, 0],
    victories: [0, 0, 0, 0],
    log: [],
    raidStep: 0,
    positions: [0, 1, 2, 3],
  };
  record(s, h.name + ' arrived at the Wickbank inn.');
  return s;
}
export function record(s, msg) {
  s.log.unshift({ at: Math.floor(s.elapsed), msg });
  if (s.log.length > 60) s.log.length = 60;
}
function gain(s, h, amount, bonus = false) {
  const top = bonus ? Math.max(...s.parties.flatMap((t) => t.members.map((m) => m.level))) : 0;
  if (h.level >= 30) return;
  h.xp += h.level < top ? amount * 2 : amount;
  while (h.level < 30 && h.xp >= need(h.level)) {
    h.xp -= need(h.level);
    h.level++;
    if ([2, 3, 5, 15, 25, 30].includes(h.level))
      record(s, h.name + ' reached level ' + h.level + '.');
  }
  if (h.level === 30) h.xp = 0;
}
export function slots(p) {
  const tank = p.members.findIndex((h) => h.kind < 2),
    heal = p.members.findIndex((h) => h.kind === 2 || h.kind === 3);
  return p.members.map((h, i) => (i === tank ? 0 : i === heal ? 1 : 2));
}
export function suggestion(s, p) {
  const r = slots(p);
  const i = s.parties.flatMap((t) => t.members).length;
  const kind = !r.includes(0) ? 1 : !r.includes(1) ? 2 : [5, 4, 0, 3][i % 4];
  let name =
    names.find((n, j) => j >= i && !s.parties.some((t) => t.members.some((h) => h.name === n))) ||
    'Scout ' + (i + 1);
  return hero(kind, name, colors[(i + 1) % 6], i % 5, p.members[0]?.level || 1);
}
export function equip(s, h, i) {
  const item = s.bag[i];
  if (!loot[item]) return;
  const slot = loot[item][0];
  s.bag.splice(i, 1);
  if (h.gear[slot]) s.bag.push(h.gear[slot]);
  h.gear[slot] = item;
}
export function stats(p) {
  let attack = 0,
    guard = 0;
  for (const h of p.members) {
    // Every class provides an innate bonus before effects from gear.
    const [powerBonus, guardBonus] = [
      [1, 1],
      [0, 2],
      [0, 2],
      [1, 1],
      [2, 0],
      [2, 0],
    ][h.kind];
    attack += powerBonus;
    guard += guardBonus;
    attack += h.level + (h.talent ? 2 : 0);
    guard += h.level + (h.talent ? 0 : 2);
    for (const item of Object.values(h.gear)) {
      attack += loot[item][1];
      guard += loot[item][2];
    }
  }
  return { attack, guard };
}
export function chooseJob(h, job) {
  h.job = job;
  h.left = 300;
  if (trades.includes(job)) h.trade = trades.indexOf(job);
}
function order(p, mode, seconds) {
  p.mode = mode;
  p.left = seconds;
}
function rest(p) {
  order(p, 'Free', 0);
  for (const h of p.members) chooseJob(h, 'Patrol');
}
export function launch(s) {
  const p = s.parties[0];
  if (p.mode !== 'Free') return;
  switch (s.chapter) {
    case 0:
      order(p, lampMode, lampTime);
      break;
    case 2:
      if (p.members[0].trade >= 0) order(p, 'Learn ' + trades[p.members[0].trade], 300);
      break;
    case 4:
      if (p.members.length === 2) order(p, 'Two leads', 600);
      break;
    case 5:
      if (p.members.length === 5) {
        p.step = 0;
        order(p, 'Mill road', 300);
      }
      break;
    case 6:
      if (!s.cleared) expedition(s, 0, 0);
      break;
  }
}
export function autoplan(s) {
  s.auto = true;
  const p = s.parties[0];
  if (p.mode !== 'Free' || s.cleared) return;
  if (s.chapter === 4 || s.chapter === 5) {
    while (p.members.length < (s.chapter === 4 ? 2 : 5)) p.members.push(suggestion(s, p));
  }
  launch(s);
}
export function ready(s, i, z) {
  const p = s.parties[i],
    raid = z === 3;
  if (!p || !places[z] || z > s.cleared) return 'Clear the prior dungeon first.';
  if (raid && s.parties.length < 4) return 'Recruit all four parties.';
  const groups = raid ? s.parties : [p];
  for (const t of groups) {
    if (t.mode !== 'Free') return 'Finish the current order first.';
    if (t.members.length !== 5 || !slots(t).includes(0) || !slots(t).includes(1))
      return 'Bring five heroes including a tank and healer.';
    if (t.members.some((h) => h.level < places[z].level))
      return 'Everyone needs level ' + places[z].level + '.';
  }
  return '';
}
export function expedition(s, i, z, farm = 'Once') {
  if (ready(s, i, z)) return false;
  const p = s.parties[z === 3 ? 0 : i];
  if (z === 3) for (const other of s.parties.slice(1)) order(other, 'Raiding', 0);
  p.step = z === 3 ? s.raidStep : p.retry && z === 0 ? 2 : 0;
  p.retry = false;
  p.zone = z;
  p.farm = farm;
  p.food = s.stock[3] > 0;
  if (p.food) s.stock[3]--;
  order(p, 'Dungeon', places[z].steps[p.step] * 60);
  record(
    s,
    places[z].name +
      ' • ' +
      (z === 3 ? 'All four parties assembled.' : 'Party ' + (i + 1) + ' entered.'),
  );
  return true;
}
export function check(s, p, z, k) {
  const group = z === 3 ? s.parties.map((_, job) => s.parties[s.positions.indexOf(job)]) : [p];
  const req = places[z];
  for (const [i, t] of group.entries()) {
    let { attack, guard } = stats(t);
    const items = t.members.flatMap((h) => Object.values(h.gear));
    if (p.food) guard = Math.ceil(guard * 1.05);
    if (z === 3) {
      if (i < 2) guard += 5;
      else attack += 5;
      if (i === 2 && t.members.some((m) => m.kind === 4)) attack += 5;
    }
    if (z === 0 && s.supply === 1) guard += 4;
    if (z === 0 && k === 1 && s.supply === 2) guard += 8;
    if (k === 0 && attack < req.attack && !(z === 0 && s.supply === 0))
      return 'Need ' + (req.attack - attack) + ' more power. Equip weapons or offensive talents.';
    if (k === 1 && guard < req.guard)
      return 'Need ' + (req.guard - guard) + ' more guard. Equip armor or defensive talents.';
    if (
      k === 2 &&
      (z === 0 || (z === 3 && i === 3)) &&
      t.plan !== 'Flood' &&
      !items.includes('Bellhook')
    )
      return 'The interrupt hit Mist at 8s. Flood landed at 14s. Reserve the interrupt for Flood.';
    if (k === 2 && attack + guard < req.guard + req.attack)
      return (
        'Short by ' +
        (req.guard + req.attack - attack - guard) +
        ' total stats. Equip upgrades or train.'
      );
  }
  return '';
}
function boss(s, p) {
  const z = p.zone,
    d = places[z],
    k = p.step,
    groups = z === 3 ? s.parties : [p];
  const reason = check(s, p, z, k);
  if (z === 0 && [0, 2, 1][k] === s.supply) {
    record(
      s,
      [
        'The fishing bait lured the rats away from the healer.',
        'The copper plate softened Wheel Drop.',
        'Mint tonic restored the wounded defender.',
      ][k],
    );
    s.supply = -1;
  }
  if (reason) {
    groups.forEach(rest);
    s.auto = false;
    p.retry = !s.cleared && k === 2;
    record(s, d.boss[k] + ' • Wipe! ' + reason);
    return;
  }
  record(
    s,
    d.boss[k] +
      ' defeated.' +
      (z === 0
        ? [' The healer is safe.', ' The tank braced for Wheel Drop.', ' Flood interrupted!'][k]
        : ''),
  );
  p.step++;
  if (z === 3) s.raidStep = p.step % 3;
  if (p.step < 3) {
    p.left = d.steps[p.step] * 60;
    return;
  }
  const index = s.parties.indexOf(p);
  groups.forEach((t) => {
    t.members.forEach((h) => gain(s, h, [160, 250, 400, 0][z], t !== s.parties[0]));
    rest(t);
  });
  s.gold += 50 * (z + 1);
  s.tokens[z]++;
  s.victories[z]++;
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
  const r = s.seed / 4294967296;
  let reward = d.drops[r < 0.15 ? 0 : r < 0.4 ? 1 : r < 0.65 ? 2 : 3];
  const target = p.farm === 'Hunt';
  if (target && reward !== d.drops[0] && s.tokens[z] >= 8) {
    s.tokens[z] -= 8;
    s.bag.push(d.drops[0]);
    record(s, 'Bought ' + d.drops[0] + ' for eight stamps.');
  } else if (target && reward !== d.drops[0]) expedition(s, index, z, 'Hunt');
  if (reward) s.bag.push(reward);
  else s.stock[2] += 2;
  record(s, d.name + ' cleared! ' + (reward || '2 Copper') + ' and a stamp.');
  if (s.cleared === z) {
    s.cleared++;
    s.auto = false;
    record(
      s,
      z === 3
        ? 'The bell rings again! All twenty heroes saved Wickbank.'
        : 'Five new chairs at the inn! Party ' + (z + 2) + ' unlocked.',
    );
  }
}
function finish(s, p) {
  if (p.mode === 'Dungeon') {
    boss(s, p);
    return;
  }
  const h = p.members[0];
  switch (s.chapter) {
    case 0:
      gain(s, h, 5);
      order(p, riverMode, duration - lampTime);
      record(s, 'The ferry lamp shines. A horn answers.');
      break;
    case 1:
      gain(s, h, 15);
      rest(p);
      s.bag.push(starter[s.weapon]);
      equip(s, h, s.bag.length - 1);
      record(s, 'Landing secured. Equipped ' + starter[s.weapon] + '.');
      break;
    case 2:
      s.stock[h.trade] += 3;
      h.skill[h.trade]++;
      s.supply = h.trade;
      gain(s, h, 50);
      record(s, 'Packed ' + supplies[h.trade] + ' and banked three materials.');
      order(p, 'Signal the Ferry', 180);
      break;
    case 3:
      gain(s, h, 30);
      rest(p);
      break;
    case 4:
      p.members.forEach((m, i) => {
        gain(s, m, 100);
        s.bag.push(leads[s.leads[i]]);
        equip(s, m, s.bag.length - 1);
      });
      record(s, 'Two leads complete! Three travelers arrive on the ferry.');
      rest(p);
      break;
    case 5:
      p.members.forEach((m) => gain(s, m, p.step === 2 ? 100 : 50));
      p.step++;
      if (p.step !== 3) {
        p.left = 300;
        return;
      }
      record(s, 'The scout heard two spells. Save the interrupt for Flood.');
      rest(p);
      break;
  }
  s.chapter++;
  if (s.auto) autoplan(s);
}
function work(s, p, h) {
  const i = trades.indexOf(h.job);
  if (i < 0) {
    const [, xp, gold] = routes.find((r) => r[0] === h.job);
    gain(s, h, xp, s.parties[0] !== p);
    s.gold += gold;
  } else if (i === 3 && s.stock[0] < 3) {
    record(s, h.name + ' ran out of fish and switched to patrol.');
    chooseJob(h, 'Patrol');
  } else {
    if (i === 3) s.stock[0] -= 3;
    s.stock[i] += i === 3 ? 1 : h.skill[i] >= 25 ? 4 : 3;
    h.skill[i]++;
  }
  h.left = 300;
}
// Advance to the next completion, resolving simultaneous work in roster order.
export function advance(s, seconds) {
  while (seconds > 0) {
    const jobs = [];
    for (const p of s.parties) {
      if (p.mode === 'Free') for (const h of p.members) jobs.push([h, p]);
      else if (p.mode !== 'Raiding') jobs.push([p, p]);
    }
    const dt = Math.min(seconds, ...jobs.map(([j]) => j.left));
    if (!(dt > 0)) throw Error('Invalid job time');
    s.elapsed += dt;
    seconds -= dt;
    for (const [job] of jobs) job.left -= dt;
    for (const [job, p] of jobs)
      if (job.left <= 0) {
        s.revision++;
        if (job === p) finish(s, p);
        else work(s, p, job);
      }
  }
}
export function sync(s, now, rate = 1) {
  const seconds = Math.max(0, Math.min(48 * 3600, (now - s.stamp) / 1000));
  advance(s, seconds * rate);
  s.stamp = Math.max(s.stamp, now);
  return seconds;
}
export function recall(s, p) {
  const teams = p.mode === 'Raiding' || (p.mode === 'Dungeon' && p.zone === 3) ? s.parties : [p];
  teams.forEach(rest);
  s.auto = false;
}
