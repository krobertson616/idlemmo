import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advance, hero, start, launch, sync } from '../src/game.js';
import { beat, liveSeconds } from '../src/landing.js';

test('the landing follows the original two quest orders across a reload', () => {
  const s = start(hero(), 1234);
  const p = s.parties[0];
  assert.equal(liveSeconds(p), null);
  launch(s);
  assert.equal(liveSeconds(p), 0);
  advance(s, 23);
  assert.equal(beat(liveSeconds(p)).phase, 'lamp');
  advance(s, 7);
  assert.equal(beat(liveSeconds(p)).phase, 'fight');
  assert.equal(p.members[0].xp, 5);
  const restored = JSON.parse(JSON.stringify(s));
  sync(restored, restored.stamp + 48000);
  const frame = beat(liveSeconds(restored.parties[0]));
  assert.equal(frame.t, 78);
  assert.equal(frame.rats, 3);
  assert.equal(frame.hits, 1);
});
test('each rat withstands three attacks before the chest opens', () => {
  for (let i = 0; i < 6; i++) {
    const begin = 30 + 14 * i;
    assert.equal(beat(begin).rats, i);
    assert.equal(beat(begin + 3).hits, 1);
    assert.equal(beat(begin + 7).hits, 2);
    assert.equal(beat(begin + 11).rats, i + 1);
  }
  assert.equal(beat(114).phase, 'chest');
  assert.equal(beat(120).phase, 'done');
});
test('watching and seeking never duplicates the original reward', () => {
  const s = start(hero(), 234);
  launch(s);
  const p = s.parties[0];
  advance(s, 120);
  assert.equal(liveSeconds(p), null);
  assert.equal(p.members[0].xp, 20);
  assert.equal(p.members[0].gear.Weapon, 'Oak Maul');
  const before = JSON.stringify(s);
  for (const t of [0, 77, 120, 110, 119, 120, 120]) beat(t);
  assert.equal(JSON.stringify(s), before);
});
