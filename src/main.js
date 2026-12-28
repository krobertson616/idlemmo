import '@fontsource/cinzel/latin-600.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-700.css';
import './style.css';
import {
  Leaf,
  ShieldHalf,
  Sun,
  Tornado,
  Crosshair,
  Hammer,
  Dices,
  ArrowRight,
  RotateCcw,
  RotateCw,
  Settings2,
  MapPin,
  BookOpen,
  Backpack,
  Users,
  Pickaxe,
  Compass,
  Check,
  ChevronRight,
  Flame,
  Film,
  Clock3,
  X,
  Coins,
  ScrollText,
  Fish,
  Sprout,
  CookingPot,
  Swords,
  FastForward,
  Shield,
  Star,
  Volume2,
  VolumeX,
  Sparkles,
} from 'lucide';
import { createWorld, palettes } from './scene.js';
import * as G from './game.js';
import { landingUI } from './landing-ui.js';
import { liveSeconds } from './landing.js';
const $ = (q) => document.querySelector(q);
const panel = $('#panel'),
  modal = $('dialog');
const saveKey = 'wickbank.v1';
const glyphs = [Leaf, ShieldHalf, Sun, Tornado, Crosshair, Hammer];
const jobs = [Fish, Sprout, Pickaxe, CookingPot];
const descriptions = [
  ['Tank • Damage', 'Shift between a stalwart bear and a swift, claw-striking lynx.'],
  ['Tank • Damage', 'Raise a shield against heavy blows and strike back.'],
  ['Healer • Damage', 'Store healing light and release it when the party needs it.'],
  ['Healer • Damage', 'Mend wounds and wash away curses with the tides.'],
  ['Damage', 'Hunt at range and send a clever otter to operate the winch.'],
  ['Damage', 'Stop dangerous casts with a well-timed spring trap.'],
];
let s,
  draft = G.hero(),
  tab = 0,
  pi = 0,
  hi = 0,
  zone = 0,
  rate = 1,
  sound = false,
  world,
  toastTimer,
  ctx;
const escape = (str) =>
  String(str).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
function icon(node, size = 20) {
  const [, attrs, children] = node;
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="' +
    size +
    '" height="' +
    size +
    '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    children
      .map(
        ([tag, opts]) =>
          '<' +
          tag +
          ' ' +
          Object.entries(opts)
            .map(([k, v]) => k + '="' + v + '"')
            .join(' ') +
          '/>',
      )
      .join('') +
    '</svg>'
  );
}
const btn = (act, label, cls = '', title = '', off = false) =>
  '<button type="button" data-do="' +
  act +
  '" class="' +
  cls +
  '" ' +
  (title ? 'aria-label="' + title + '" title="' + title + '"' : '') +
  (off ? ' disabled' : '') +
  '>' +
  label +
  '</button>';
const action = (act, label, off) => btn(act, label + icon(ArrowRight), 'primary', '', off);
const title = (t) => '<h3>' + t + '</h3>';
const divider = '<div class="line">✦</div>';
const hint = (m) => '<p>' + m + '</p>';
const active = (on) => (on ? ' active' : '');
const current = () => s.parties[pi],
  selected = () => current().members[hi];
function time(t) {
  t = Math.ceil(t);
  return [Math.floor(t / 3600) || null, Math.floor(t / 60) % 60, t % 60]
    .filter((n) => n !== null)
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
function notify(msg) {
  $('#toast').textContent = msg;
  $('#toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 3600);
}
function chime() {
  if (!sound) return;
  try {
    ctx ??= new AudioContext();
    for (const [i, f] of [523, 784].entries()) {
      const o = ctx.createOscillator(),
        v = ctx.createGain(),
        a = ctx.currentTime + i * 0.08;
      o.frequency.value = f;
      v.gain.setValueAtTime(0.055, a);
      v.gain.exponentialRampToValueAtTime(0.0001, a + 0.38);
      o.connect(v).connect(ctx.destination);
      o.start(a);
      o.stop(a + 0.4);
    }
  } catch {
    sound = false;
  }
}
function dialog(t, body) {
  modal.innerHTML = btn('close', icon(X), 'close', 'Close') + '<h2>' + t + '</h2>' + body;
  if (!modal.open) modal.showModal();
}
function tools() {
  $('#tools').innerHTML =
    btn(
      'sound',
      icon(sound ? Volume2 : VolumeX),
      'round',
      sound ? 'Mute sounds' : 'Enable sounds',
    ) + btn('settings', icon(Settings2), 'round', 'Settings');
}
$('#brand').innerHTML =
  '<div class="mark">' + icon(Flame, 26) + '</div><span>Lantern <em>&amp;</em> Ladle</span>';
$('#rotate').innerHTML =
  btn('turn -1', icon(RotateCcw), 'round', 'Rotate left') +
  '<span>Drag to rotate</span>' +
  btn('turn 1', icon(RotateCw), 'round', 'Rotate right');
$('#location').innerHTML = icon(MapPin, 17) + ' Wickbank';
try {
  world = createWorld($('#scene'));
} catch (e) {
  console.warn('3D unavailable', e);
  $('#rotate').hidden = true;
}
const river = landingUI({
  world,
  game: () => s,
  speed: () => rate,
  onChange: render,
  save,
  ring: chime,
});
function preview(h) {
  const team = draft ? null : current().mode === 'Raiding' ? s.parties[0] : current();
  const fight = team?.mode === 'Dungeon' ? team : null;
  $('#location').innerHTML =
    icon(MapPin, 17) + ' ' + (fight ? G.places[fight.zone].name : 'Wickbank');
  if (world) world.show(h, fight, team?.mode === 'Free' && h.job === 'Patrol');
  else
    $('#scene').innerHTML =
      '<div class="fallback" style="color:' +
      h.cloak +
      '">' +
      icon(glyphs[h.kind], 132) +
      '</div><p>3D preview requires WebGL 2</p>';
}
function creator() {
  const h = draft;
  preview(h);
  let markup =
    '<div class="creator">' +
    (s ? btn('back', '← Back to inn', 'link') : '') +
    '<div class="eyebrow"><span>✦</span> ' +
    (s ? 'The guild grows' : 'A new adventure') +
    ' <span>✦</span></div><h1>' +
    (draft.editing ? 'Edit hero' : s ? 'Recruit a hero' : 'Create your hero') +
    '</h1>' +
    divider;
  markup +=
    '<label for="name">Hero name</label><div class="field"><input id="name" maxlength="18" autocomplete="off" value="' +
    escape(h.name) +
    '">' +
    btn('random', icon(Dices, 22), 'dice', 'Random name') +
    '</div>';
  markup +=
    title('Class') +
    '<div class="classes">' +
    G.classes
      .map((c, i) => btn('kind ' + i, icon(glyphs[i], 27) + c, 'class' + active(h.kind === i)))
      .join('') +
    '</div>';
  markup +=
    '<div class="description"><b>' +
    descriptions[h.kind][0] +
    '</b><p>' +
    descriptions[h.kind][1] +
    '</p></div>';
  markup +=
    '<div class="looks">' +
    ['Portrait', 'Cloak color']
      .map(
        (t, j) =>
          '<div>' +
          title(t) +
          '<div class="swatches">' +
          (j ? G.colors : palettes)
            .map((c, i) =>
              btn(
                (j ? 'cloak ' : 'face ') + i,
                '<i style="background:' +
                  (j ? c : 'linear-gradient(135deg,' + c[1] + ' 40%,' + c[0] + ' 41%)') +
                  '"></i>',
                'swatch' + active(j ? h.cloak === c : h.face === i),
                t + ' ' + (i + 1),
              ),
            )
            .join('') +
          '</div></div>',
      )
      .join('') +
    '</div>';
  markup +=
    action('create', draft.editing ? 'Save changes' : s ? 'Join party' : 'Begin adventure') +
    '</div>';
  panel.innerHTML = markup;
  $('#name').oninput = (e) => (draft.name = e.target.value);
  $('#name').onkeydown = (e) => {
    if (e.key === 'Enter') perform('create');
  };
}
function render() {
  tools();
  river.refresh(draft);
  if (draft) {
    creator();
    return;
  }
  preview(selected());
  panel.innerHTML = dashboard();
  timers();
}
function save() {
  if (!s) return;
  try {
    localStorage.setItem(saveKey, JSON.stringify(s));
  } catch {
    notify('Saving unavailable. Keep this page open.');
  }
}
function tick() {
  if (!s) return;
  const prev = s.log[0],
    chapter = s.chapter,
    revision = s.revision;
  G.sync(s, Date.now(), document.hidden ? 1 : rate);
  if (prev !== s.log[0] || chapter !== s.chapter || revision !== s.revision) {
    save();
    if (!draft) render();
    if (prev !== s.log[0]) {
      notify(s.log[0].msg);
      chime();
    }
  } else if (!draft) timers();
}
function perform(cmd) {
  const [a, b] = cmd.split(' '),
    n = Number(b);
  if (a === 'replay') {
    river.replay();
    return;
  }
  if (a === 'turn') {
    world?.rotate(n * 0.61);
    return;
  }
  if (a === 'sound') {
    sound = !sound;
    tools();
    chime();
    if (modal.open) settings();
    return;
  }
  chime();
  if (a === 'close') {
    modal.close();
    return;
  }
  if (a === 'settings') {
    settings();
    return;
  }
  if (a === 'kind') draft.kind = n;
  else if (a === 'face') draft.face = n;
  else if (a === 'cloak') draft.cloak = G.colors[n];
  else if (a === 'random')
    draft.name = G.names.filter((x) => x !== draft.name)[
      Math.floor(Math.random() * (G.names.length - 1))
    ];
  else if (a === 'create') {
    if (!draft.name.trim()) {
      notify('Choose a name for your hero.');
      $('#name').focus();
      return;
    }
    draft.name = draft.name.trim();
    if (draft.editing) {
      const { kind, name, cloak, face } = draft;
      Object.assign(selected(), { kind, name, cloak, face });
    } else if (!s) s = G.start(draft);
    else {
      current().members.push(draft);
      hi = current().members.length - 1;
    }
    draft = null;
    tab = 0;
  } else if (a === 'back') draft = null;
  else input(a, n);
  save();
  render();
}
const navs = ['Quest', 'Guild', 'Trades', 'Vault', 'Log'];
const row = (act, i, head, detail, chosen = false, off = false) =>
  btn(
    act,
    icon(i, 21) +
      '<span><b>' +
      head +
      '</b><small>' +
      detail +
      '</small></span>' +
      icon(chosen ? Check : ChevronRight, 17),
    'card' + active(chosen),
    '',
    off,
  );
const wrap = (html) => '<div class="cardbox">' + html + '</div>';
const label = (text, aside) =>
  '<div class="split">' + title(text) + '<small>' + aside + '</small></div>';
const choices = (items) => '<div class="choices">' + items.join('') + '</div>';
const stepNames = ['Clear the footpath', 'Escort the ferryman', 'Scout the sluice'];
function dashboard() {
  const p = current(),
    h = selected();
  const partyNav = s.cleared
    ? choices(
        Array.from({ length: Math.min(4, s.cleared + 1) }, (_, i) =>
          btn(
            'party ' + i,
            (s.parties[i] ? 'Party ' : '+ Party ') + (i + 1),
            'pill' + active(i === pi),
            '',
            i > s.parties.length,
          ),
        ),
      )
    : '';
  const nav = navs
    .map((name, i) =>
      btn(
        'tab ' + i,
        icon([Compass, Users, Pickaxe, Backpack, BookOpen][i]) + name,
        'nav' + active(tab === i),
      ),
    )
    .join('');
  const heroBar =
    '<div class="hero">' +
    icon(glyphs[h.kind], 32) +
    '<div><b>' +
    escape(h.name) +
    '</b><small>Lv. ' +
    h.level +
    ' ' +
    G.classes[h.kind] +
    ' • ' +
    G.roles[G.slots(p)[hi]] +
    '</small></div><span>' +
    icon(Coins, 17) +
    ' ' +
    s.gold +
    '</span></div>';
  const xp = G.need(h.level);
  const progress =
    '<div class="meter"><i style="width:' + (xp ? (100 * h.xp) / xp : 100) + '%"></i></div>';
  const clock = btn('speed', icon(FastForward, 16) + ' ' + rate + '×', 'link', 'Simulation speed');
  let t = p.mode === 'Raiding' ? s.parties[0] : p;
  let status =
    t.mode === 'Dungeon'
      ? G.places[t.zone].boss[t.step]
      : t.mode === 'Mill road'
        ? stepNames[t.step]
        : t.mode === 'Free'
          ? h.job
          : t.mode;
  const statusBar =
    '<div class="split status">' +
    icon(Clock3, 16) +
    '<span>' +
    status +
    '</span><strong id="timer"></strong>' +
    clock +
    '</div>';
  const panelContents = [quests, guild, trading, vault, log][tab]();
  return (
    '<section class="dash">' +
    heroBar +
    progress +
    '<div class="split tiny">' +
    (xp ? h.xp + ' / ' + xp + ' XP' : 'Max level') +
    '<span>Party ' +
    (pi + 1) +
    ' • ' +
    p.members.length +
    '/5</span></div>' +
    statusBar +
    '<nav>' +
    nav +
    '</nav>' +
    partyNav +
    panelContents +
    '</section>'
  );
}
function timers() {
  const el = $('#timer');
  if (!el) return;
  const p = current(),
    h = selected();
  el.textContent = time(
    p.mode === 'Raiding' ? s.parties[0].left : p.mode === 'Free' ? h.left : p.left,
  );
  document
    .querySelectorAll('[data-member]')
    .forEach((e) => (e.textContent = time(p.members[e.dataset.member].left)));
}
function lesson() {
  const h = s.parties[0].members[0];
  return (
    title('Choose your first profession') +
    G.trades
      .slice(0, 3)
      .map((t, i) =>
        row(
          'lesson ' + i,
          jobs[i],
          t,
          [
            'Bait draws rats away from your healer.',
            'A mint tonic protects a wounded ally.',
            'A copper plate absorbs Wheel Drop.',
          ][i],
          h.trade === i,
        ),
      )
      .join('')
  );
}
function recruit() {
  return choices([btn('recruit', 'Create hero', 'pill'), btn('fill', 'Suggested lineup', 'pill')]);
}
function quests() {
  const p = current(),
    f = p.members[0];
  if (p.mode === 'Dungeon' || p.mode === 'Raiding') {
    const team = p.mode === 'Raiding' ? s.parties[0] : p,
      d = G.places[team.zone];
    return (
      '<h2>' +
      d.name +
      '</h2>' +
      d.boss
        .map((b, i) =>
          wrap(
            label(
              b,
              i < team.step ? 'Defeated' : i === team.step ? 'In combat' : d.steps[i] + ' min',
            ) +
              hint(
                team.zone === 0
                  ? [
                      'Focus the rats first.',
                      'Brace for Wheel Drop.',
                      team.plan === 'Flood'
                        ? 'Interrupt reserved for Flood.'
                        : 'Interrupt the first spell.',
                    ][i]
                  : ['Power check', 'Guard check', 'Final assault'][i],
              ),
          ),
        )
        .join('') +
      hint(
        team.farm === 'Hunt'
          ? 'Farming for ' + d.drops[0] + '. Stops on a wipe.'
          : 'After the run, heroes return to patrol.',
      ) +
      btn('stop', 'Recall party', 'link')
    );
  }
  if (s.cleared) return expeditions();
  const c = s.chapter;
  const plan = s.auto
    ? btn('manual', 'Cancel automatic orders', 'link')
    : btn('auto', icon(Sparkles, 17) + ' Plan the full rescue', 'link');
  if (c <= 1)
    return (
      '<h2>Light the Landing</h2>' +
      wrap(
        label('Wickbank ferry', '2 min • 20 XP') +
          hint(
            'Clear the river rats and light the lamp. The ferry can’t find its way home in the dark.',
          ),
      ) +
      (liveSeconds(p) !== null
        ? wrap(
            label('Light the ferry lamp', c === 1 ? 'Complete' : 'On the way') +
              label('Clear the river rats', '<span id="rat-progress">0 / 6</span>'),
          )
        : '') +
      title('Choose a reward') +
      choices(
        [0, 1].map((i) =>
          btn(
            'weapon ' + i,
            G.starter[i] + (i ? ' +4 power' : ' +1 power, +3 guard'),
            'pill' + active(s.weapon === i),
          ),
        ),
      ) +
      (c === 0 && p.mode === 'Free'
        ? action('start', 'Send ' + escape(f.name))
        : hint(
            'Your hero acts automatically. Use the gold scene button to hurry things along, or close the game and come back later.',
          )) +
      plan
    );
  if (c <= 3)
    return (
      '<h2>The ferryman’s offer</h2>' +
      btn('replay', icon(Film, 17) + ' Replay river rats', 'link') +
      (p.mode === 'Free'
        ? lesson() + action('start', 'Train & signal the ferry', f.trade < 0)
        : wrap(
            title('Training in ' + G.trades[f.trade]) +
              hint(
                'Prepare ' +
                  G.supplies[f.trade].toLowerCase() +
                  ' for the mill and bring the ferry to the landing.',
              ),
          )) +
      plan
    );
  if (c === 4) {
    const things = [
      'Clear a snagged fishing net',
      'Follow a message in a bottle',
      'Retrieve the boatwright’s tools',
    ];
    return (
      '<h2>Two leads</h2>' +
      hint(
        'Choose two leads. Each hero earns 100 XP in ten minutes. Selecting a third replaces the oldest choice.',
      ) +
      G.leads
        .map((l, i) =>
          row(
            'lead ' + i,
            ScrollText,
            things[i],
            l +
              (s.leads.includes(i)
                ? ' • ' + escape(p.members[s.leads.indexOf(i)]?.name || 'New recruit')
                : ''),
            s.leads.includes(i),
            p.mode !== 'Free',
          ),
        )
        .join('') +
      (p.members.length < 2
        ? recruit()
        : p.mode === 'Free'
          ? action('start', 'Send both heroes')
          : hint('Both heroes are working in parallel.')) +
      plan
    );
  }
  if (c === 5)
    return (
      '<h2>Take the mill road</h2>' +
      hint('Three travelers have arrived. Fill the remaining seats and scout the mill together.') +
      roster() +
      (p.members.length < 5
        ? recruit()
        : p.mode === 'Free'
          ? action('start', 'Depart together • 15 min')
          : hint('The party earns 200 XP each for completing the road.')) +
      plan
    );
  return expeditions();
}
function roster() {
  const p = current();
  return p.members
    .map((m, i) =>
      row(
        'hero ' + i,
        glyphs[m.kind],
        escape(m.name) + ' • ' + G.classes[m.kind],
        'Lv. ' +
          m.level +
          ' ' +
          G.roles[G.slots(p)[i]] +
          ' • ' +
          (p.mode === 'Free' ? m.job + ' <span data-member="' + i + '"></span>' : p.mode),
        hi === i,
      ),
    )
    .join('');
}
function guild() {
  const p = current(),
    h = selected();
  return (
    '<h2>Guild hall</h2>' +
    hint('Your first defender tanks and your first healer heals. Other heroes deal damage.') +
    roster() +
    (s.cleared && p.members.length < 5 ? recruit() : '') +
    wrap(
      label('Talent • ' + escape(h.name), h.level < 5 ? 'Level 5 required' : 'Free to switch') +
        choices(
          G.traits[h.kind].map((t, i) =>
            btn(
              'talent ' + i,
              t + (i ? ' +2 power' : ' +2 guard'),
              'pill' + active(h.talent === i),
              '',
              h.level < 5 || p.mode !== 'Free',
            ),
          ),
        ),
    ) +
    btn('edit', 'Rename or retrain hero', 'link', '', p.mode !== 'Free')
  );
}
function expeditions() {
  const p = current(),
    d = G.places[zone],
    raid = zone === 3,
    r = G.ready(s, pi, zone);
  let map = '<h2>' + (s.cleared ? 'Expeditions' : 'Your first dungeon') + '</h2>';
  if (s.cleared === 4) map += hint('The bell rings again. Twenty heroes saved Wickbank!');
  if (s.cleared)
    map += choices(
      G.places.map((a, i) =>
        btn('zone ' + i, ['Mill', 'Salt', 'Shipyard', 'Raid'][i], 'pill' + active(i === zone)),
      ),
    );
  const { attack, guard } = G.stats(p);
  const advice =
    zone > s.cleared
      ? 'Finish ' + G.places[zone - 1].name + ' to unlock.'
      : r ||
        [0, 1, 2].map((k) => G.check(s, raid ? s.parties[0] : p, zone, k)).find(Boolean) ||
        'Ready to depart. The party returns to patrol after a clear.';
  map += wrap(
    label(d.name, 'Level ' + d.level) +
      hint(
        (raid ? '20 heroes' : '5 heroes') +
          ' • ' +
          d.steps.reduce((a, b) => a + b) +
          ' min • ' +
          s.victories[zone] +
          (s.victories[zone] === 1 ? ' clear' : ' clears'),
      ) +
      hint(
        'Power ' +
          attack +
          ' / ' +
          d.attack +
          ' • Guard ' +
          guard +
          ' / ' +
          d.guard +
          (raid ? ' per party' : ''),
      ) +
      btn(
        'loot',
        'View drops • ' + s.tokens[zone] + (s.tokens[zone] === 1 ? ' stamp' : ' stamps'),
        'link',
      ),
  );
  if (!raid && p.members.length < 5)
    return (
      map +
      hint('Recruit to fill this party. New parties earn double XP while catching up.') +
      recruit()
    );
  if (raid && s.parties.length === 4) {
    map += hint(
      'Two tanks switch to damage. Bridge and stair grant +5 guard. Winch and choir grant +5 power. A ranger adds +5 at the winch.',
    );
    map +=
      title('Raid assignments • click to swap') +
      s.positions
        .map((v, j) =>
          btn(
            'swap ' + j,
            'Party ' + (j + 1) + ' • ' + ['Bridge', 'Stair', 'Winch', 'Choir'][v],
            'pill',
          ),
        )
        .join('');
  }
  if (zone === 0 || raid)
    map +=
      label('Interrupt priority', raid ? 'Choir party' : 'Mist at 8s • Flood at 14s') +
      choices(
        ['Mist', 'Flood'].map((v) =>
          btn(
            'plan ' + (v === 'Flood' ? 1 : 0),
            v,
            'pill' + active((raid ? s.parties[s.positions.indexOf(3)] || p : p).plan === v),
          ),
        ),
      );
  map += hint(escape(advice));
  if (!r) {
    map += action(
      'enter',
      p.retry && zone === 0 ? 'Retry Widow Wick' : raid ? 'Assemble raid' : 'Enter dungeon',
    );
    if (!raid && s.victories[zone])
      map += btn('farm', 'Repeat until ' + d.drops[0] + ' drops', 'link');
  } else if (s.cleared) map += btn('skip', 'Advance patrol time', 'link');
  if (!raid && s.cleared) map += btn('trail', icon(Compass, 17) + ' Choose a quest route', 'link');
  return map;
}
function trading() {
  const h = selected(),
    p = current();
  if (s.chapter < 4)
    return (
      '<h2>Professions</h2>' +
      hint(
        'Learn your first profession at the ferry landing. Complete the opening route to unlock individual jobs.',
      ) +
      action('tab 0', 'View quest')
    );
  return (
    '<h2>Work orders</h2>' +
    hint(
      'Select a hero in Guild. Orders repeat every five minutes. Starting a party quest replaces individual orders.',
    ) +
    title('Assign ' + escape(h.name)) +
    [...G.trades, 'Patrol']
      .map((t, i) =>
        row(
          'job ' + i,
          jobs[i] || Swords,
          t + (i < 4 ? ' • ' + h.skill[i] + ' XP' : ''),
          [
            ...G.goods.slice(0, 3).map((g, k) => 'Gather ' + (h.skill[k] >= 25 ? 4 : 3) + ' ' + g),
            s.cleared ? '3 fish → 1 stew • automatic dungeon buff' : 'Clear the mill to unlock',
            '50 XP and 5 gold',
          ][i],
          h.job === t,
          p.mode !== 'Free' || (i === 3 && (!s.cleared || s.stock[0] < 3)),
        ),
      )
      .join('') +
    hint(
      'Gather an extra material per cycle at 25 trade XP. Changing jobs preserves skill progress.',
    ) +
    action('tab 3', 'Open vault')
  );
}
function itemLine(item) {
  const [slot, a, b] = G.loot[item];
  return (
    slot +
    ' • ' +
    a +
    ' power • ' +
    b +
    ' guard' +
    (item === 'Bellhook' ? ' • extra interrupt' : '')
  );
}
function vault() {
  const h = selected(),
    items = [...new Set(s.bag)];
  return (
    '<h2>Guild vault</h2>' +
    wrap(
      label('Materials', s.gold + ' gold') +
        G.goods.map((g, i) => '<small>' + g + ' × ' + s.stock[i] + '</small>').join('') +
        (s.supply >= 0 ? hint(G.supplies[s.supply] + ' packed for the mill') : '') +
        choices([
          btn('smith', 'Forge mail • 9 copper', 'pill', '', s.stock[2] < 9),
          btn('brew', 'Brew tonic • 3 mint', 'pill', '', s.stock[1] < 3 || s.supply >= 0),
          btn('shop', 'Buy 3 fish • 25 gold', 'pill', '', s.gold < 25),
        ]),
    ) +
    title('Worn by ' + escape(h.name)) +
    (Object.values(h.gear)
      .map((item) =>
        row(
          'unequip ' + Object.keys(G.loot).indexOf(item),
          Shield,
          item,
          itemLine(item) + ' • Remove',
          false,
          current().mode !== 'Free',
        ),
      )
      .join('') || hint('No equipment yet.')) +
    title('Available • click to equip') +
    (items
      .map((item) =>
        row(
          'equip ' + s.bag.indexOf(item),
          Backpack,
          item + ' × ' + s.bag.filter((j) => j === item).length,
          itemLine(item),
          false,
          current().mode !== 'Free',
        ),
      )
      .join('') || hint('Loot from quests and dungeons goes here.'))
  );
}
function log() {
  return (
    '<h2>Guild journal</h2>' +
    (s.chapter >= 2
      ? row(
          'replay',
          Film,
          'Replay • Light the Landing',
          'Watch the river rats quest • No extra rewards',
        )
      : '') +
    s.log
      .map((e) => '<div class="event"><small>' + time(e.at) + '</small>' + escape(e.msg) + '</div>')
      .join('')
  );
}
function settings() {
  dialog(
    'Settings',
    hint(
      'Time passes while the game is closed, up to 48 hours. This save lives in this browser. Use one tab at a time.',
    ) +
      btn('sound', sound ? 'Mute sounds' : 'Enable sounds', 'link') +
      (s ? action('speed', 'Simulation speed') + btn('reset', 'Start over…', 'link') : ''),
  );
}
function input(a, n) {
  const p = current(),
    h = selected();
  if (a === 'tab') {
    tab = n;
    $('main').scrollTop = 0;
  }
  if (a === 'hero') hi = n;
  if (a === 'party') {
    if (!s.parties[n] && n > 0 && s.parties[n - 1]?.members.length !== 5) {
      notify('Fill the previous party first.');
      return;
    }
    if (!s.parties[n]) s.parties.push(G.party([G.suggestion(s, { members: [] })]));
    pi = n;
    hi = 0;
  }
  if (a === 'lesson') {
    s.parties[0].members[0].trade = n;
    if (modal.open) input('auto', 0);
  }
  if (a === 'weapon') s.weapon = n;
  if (a === 'start') G.launch(s);
  if (a === 'manual') s.auto = false;
  if (a === 'auto') {
    if (s.chapter <= 2 && p.members[0].trade < 0) p.members[0].trade = 0;
    dialog(
      'Rescue plan',
      hint(
        'Automatically recruit a balanced party, follow two leads, clear the mill road and try the dungeon once. New heroes can be renamed and retrained at the inn.',
      ) +
        (s.chapter <= 2 ? lesson() : '') +
        hint('Your group will return to patrol afterward.') +
        action('approve', 'Approve rescue plan'),
    );
  }
  if (a === 'approve') {
    if (p.members[0].trade === -1) p.members[0].trade = 0;
    G.autoplan(s);
    modal.close();
  }
  if (a === 'lead' && !s.leads.includes(n)) s.leads = [s.leads[1], n];
  if (a === 'recruit') draft = G.suggestion(s, p);
  if (a === 'edit') {
    draft = { ...h, editing: true };
  }
  if (a === 'fill') {
    while (p.members.length < (s.chapter === 4 ? 2 : 5)) p.members.push(G.suggestion(s, p));
  }
  if (a === 'talent') h.talent = n;
  if (a === 'zone') zone = n;
  if (a === 'trail')
    dialog(
      'Quest routes',
      hint(
        'Send this party on a repeating five-minute route. Trades stop and everyone travels together until reassigned.',
      ) +
        G.routes
          .slice(0, Math.min(s.cleared + 1, 4))
          .map(([name, xp, gold], i) =>
            row('route ' + i, Compass, name, xp + ' XP • ' + gold + ' gold per hero'),
          )
          .join(''),
    );
  if (a === 'route' && p.mode === 'Free') {
    p.members.forEach((m) => G.chooseJob(m, G.routes[n][0]));
    modal.close();
    notify('Party dispatched to ' + G.routes[n][0]);
  }
  if (a === 'plan') {
    const t = zone === 3 ? s.parties[s.positions.indexOf(3)] || p : p;
    t.plan = n ? 'Flood' : 'Mist';
  }
  if (a === 'swap') {
    const k = (n + 1) % 4;
    [s.positions[n], s.positions[k]] = [s.positions[k], s.positions[n]];
  }
  if (a === 'enter' || a === 'farm') {
    G.expedition(s, pi, zone, a === 'farm' ? 'Hunt' : 'Once');
    $('main').scrollTop = 0;
  }
  if (a === 'stop')
    dialog(
      'Recall party?',
      hint('The current attempt will end without a chest. Consumed supplies will be lost.') +
        action('confirmStop', 'Recall to patrol'),
    );
  if (a === 'confirmStop') {
    G.recall(s, p);
    modal.close();
  }
  if (a === 'loot') {
    const d = G.places[zone];
    dialog(
      d.name,
      hint('One chest per clear. Spend eight stamps to select an item.') +
        d.drops
          .map((item, i) =>
            row(
              'buy ' + i,
              Star,
              item + ' • ' + [15, 25, 25][i] + '%',
              itemLine(item),
              false,
              s.tokens[zone] < 8,
            ),
          )
          .join('') +
        hint('35% chance of 2 copper instead of gear.') +
        hint('Stamps held • ' + s.tokens[zone]),
    );
  }
  if (a === 'buy' && s.tokens[zone] >= 8) {
    s.tokens[zone] -= 8;
    s.bag.push(G.places[zone].drops[n]);
    modal.close();
  }
  if (a === 'job' && p.mode === 'Free') G.chooseJob(h, G.trades[n] || 'Patrol');
  if (a === 'shop' && s.gold >= 25) {
    s.gold -= 25;
    s.stock[0] += 3;
  }
  if (a === 'smith' && s.stock[2] >= 9) {
    s.stock[2] -= 9;
    s.bag.push('Copper Mail');
  }
  if (a === 'brew' && s.stock[1] >= 3 && s.supply < 0) {
    s.stock[1] -= 3;
    s.supply = 1;
  }
  if (a === 'equip') G.equip(s, h, n);
  if (a === 'unequip') {
    const item = Object.keys(G.loot)[n],
      slot = G.loot[item][0];
    if (h.gear[slot] === item) {
      s.bag.push(item);
      delete h.gear[slot];
    }
  }
  if (a === 'speed' || a === 'skip')
    dialog(
      'Simulation speed',
      hint(
        'Try a faster session or skip ahead. Live speed resets when you leave. Offline time always runs at 1×.',
      ) +
        choices(
          [1, 10, 60, 300].map((x) => btn('rate ' + x, x + '×', 'pill' + active(rate === x))),
        ) +
        title('Skip ahead') +
        choices(
          [1, 10, 60, 480, 1440].map((t, i) =>
            btn('jump ' + t, ['1m', '10m', '1h', '8h', '24h'][i], 'pill'),
          ),
        ) +
        action('next', 'Finish current step'),
    );
  if (a === 'rate') {
    rate = n;
    modal.close();
  }
  if (a === 'jump' || a === 'next') {
    const dt =
      a === 'jump'
        ? n * 60
        : p.mode === 'Raiding'
          ? s.parties[0].left
          : p.mode === 'Free'
            ? h.left
            : p.left;
    G.advance(s, dt);
    modal.close();
    notify('Advanced ' + time(dt) + ' • ' + s.log[0].msg);
  }
  if (a === 'reset')
    dialog(
      'Start over?',
      hint('Permanently delete all heroes and guild progress from this browser?') +
        action('erase', 'Delete save') +
        btn('close', 'Keep playing', 'link'),
    );
  if (a === 'erase') {
    localStorage.removeItem(saveKey);
    s = null;
    draft = G.hero();
    tab = pi = hi = zone = 0;
    rate = 1;
    modal.close();
  }
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-do]');
  if (el && !el.disabled) perform(el.dataset.do);
});
try {
  s = JSON.parse(localStorage.getItem(saveKey));
  if (s) {
    draft = null;
    const gold = s.gold,
      away = G.sync(s, Date.now());
    if (away >= 60)
      dialog(
        'Welcome back',
        hint('Away for ' + time(away) + ' • Earned ' + (s.gold - gold) + ' gold') +
          hint(escape(s.log[0].msg)) +
          action('close', 'Return to the inn'),
      );
    save();
  }
} catch (err) {
  console.warn(err);
  notify('Could not read the local save.');
  s = null;
  draft = G.hero();
}
render();
setInterval(tick, 300);
setInterval(save, 5000);
document.addEventListener('visibilitychange', () => {
  rate = 1;
  tick();
  save();
  if (!draft) render();
});
addEventListener('pagehide', () => {
  tick();
  save();
});
