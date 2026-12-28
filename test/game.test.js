import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/game.js';
function opening(kind = 0, trade = 0) {
  const h = G.hero(kind);
  h.trade = trade;
  const s = G.start(h, 1234);
  G.autoplan(s);
  return s;
}
function full(s, p, count = 5) {
  while (p.members.length < count) p.members.push(G.suggestion(s, p));
}
test('all six founders and each lesson can complete the rescue while offline', () => {
  for (let k = 0; k < 6; k++)
    for (let t = 0; t < 3; t++) {
      const s = opening(k, t);
      G.advance(s, 600);
      assert.equal(s.parties[0].members.length, 2);
      assert.equal(s.stock[t], 3);
      G.advance(s, 600);
      assert.equal(s.parties[0].members.length, 5);
      assert.deepEqual(
        s.parties[0].members.map((h) => h.level),
        [3, 3, 3, 3, 3],
      );
      G.advance(s, 900);
      assert.equal(s.parties[0].mode, 'Dungeon');
      G.advance(s, 1200);
      assert.equal(s.cleared, 1);
      assert.equal(s.tokens[0], 1);
      assert.equal(s.supply, -1);
      assert.equal(s.victories[0], 1);
      assert.equal(s.parties[0].mode, 'Free');
    }
});
test('manual route stops at the right choices, preserves fallback XP, and retries a missed interrupt', () => {
  const s = G.start(G.hero(1), 0),
    p = s.parties[0];
  G.launch(s);
  G.advance(s, 30);
  assert.equal(p.members[0].xp, 5);
  G.advance(s, 90 + 300);
  assert.equal(p.members[0].xp, 70);
  p.members[0].trade = 1;
  G.launch(s);
  G.advance(s, 480);
  full(s, p, 2);
  G.launch(s);
  G.advance(s, 600);
  full(s, p);
  G.launch(s);
  G.advance(s, 900);
  p.plan = 'Mist';
  G.expedition(s, 0, 0);
  G.advance(s, 3 * 3600);
  assert.equal(s.cleared, 0);
  assert.equal(p.mode, 'Free');
  assert.equal(p.retry, true);
  p.plan = 'Flood';
  G.expedition(s, 0, 0);
  assert.equal(p.left, 480);
  G.advance(s, 480);
  assert.equal(s.cleared, 1);
});
test('save/reload and incremental simulation pay equivalent loot, gold and XP', () => {
  const s = opening(),
    b = structuredClone(s);
  G.sync(s, s.stamp + 48 * 3600000);
  for (let i = 0; i < 2880; i++) G.sync(b, b.stamp + 60000);
  assert.deepEqual(s, b);
  const copy = JSON.parse(JSON.stringify(b));
  G.sync(copy, b.stamp);
  assert.deepEqual(copy, s);
  const capped = opening();
  G.sync(capped, capped.stamp + 100 * 3600000);
  assert.equal(capped.elapsed, 48 * 3600);
});
test('stamps cap hunting time and a duplicate charm cannot be equipped twice', () => {
  const s = opening();
  G.advance(s, 3300);
  const p = s.parties[0];
  G.expedition(s, 0, 0, 'Hunt');
  G.advance(s, 8 * 1200);
  assert.equal(p.mode, 'Free');
  assert.ok(s.bag.includes('Bellhook'));
  const i = s.bag.indexOf('Bellhook');
  G.equip(s, p.members[0], i);
  assert.equal(p.members[0].gear.Charm, 'Bellhook');
  p.plan = 'Mist';
  assert.equal(G.check(s, p, 0, 2), '');
});
test('gathering and cooking compete for hero time, depleted food falls back to patrol', () => {
  const s = opening(),
    p = s.parties[0];
  G.advance(s, 3300);
  const [a, b] = p.members;
  G.chooseJob(a, 'Fishing');
  G.chooseJob(b, 'Cooking');
  G.advance(s, 300);
  assert.equal(s.stock[3], 1);
  G.chooseJob(a, 'Patrol');
  G.advance(s, 600);
  assert.equal(b.job, 'Patrol');
  assert.equal(s.stock[3], 2);
  G.expedition(s, 0, 0);
  assert.equal(s.stock[3], 1);
});
test('twenty heroes can progress from the inn to a raid using earned loot', () => {
  const s = opening();
  G.advance(s, 3300);
  assert.ok(G.ready(s, 0, 3));
  // Train the founding party, then equip each group with shipyard drops.
  G.advance(s, 72 * 3600);
  for (let z = 1; z <= 2; z++) {
    assert.ok(G.expedition(s, 0, z));
    G.advance(s, 1800);
    assert.equal(s.cleared, z + 1);
  }
  for (let i = 1; i <= 3; i++) {
    const p = G.party();
    s.parties.push(p);
    full(s, p);
  }
  G.advance(s, 36 * 3600);
  for (const p of s.parties) assert.ok(p.members.every((h) => h.level === 30));
  for (let j = 0; j < 40; j++) {
    for (let i = 0; i < 4; i++) assert.ok(G.expedition(s, i, 2));
    G.advance(s, 1800);
  }
  for (const p of s.parties)
    for (const h of p.members)
      for (const item of G.places[2].drops) {
        const n = s.bag.indexOf(item);
        if (n !== -1) G.equip(s, h, n);
      }
  assert.ok(G.expedition(s, 0, 3));
  assert.ok(G.ready(s, 2, 0));
  G.advance(s, 2100);
  assert.equal(s.raidStep, 2);
  G.recall(s, s.parties[1]);
  assert.ok(G.expedition(s, 0, 3));
  G.advance(s, 1500);
  assert.equal(s.cleared, 4);
  assert.equal(s.victories[3], 1);
  assert.equal(s.raidStep, 0);
  assert.ok(s.parties.every((p) => p.mode === 'Free'));
});
