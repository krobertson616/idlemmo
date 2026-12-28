import { beat } from './landing.js';

const pi = Math.PI;
const clamp = (t) => Math.min(1, Math.max(0, t));
function ease(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}
const bump = (t, start, end) => Math.sin(pi * clamp((t - start) / (end - start)));

// Side-on tracking shot along the shore. Coordinates are relative to the
// dock, with the village on the opposite bank of the river.
export function createLanding({
  T,
  group,
  cyl,
  box,
  gem,
  rod,
  glow,
  lantern,
  bake,
  light,
  shape,
  adventurer,
  foe,
}) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 80);
  scene.background = new T.Color('#ffbc9a');
  scene.fog = new T.FogExp2('#cda5be', 0.041);
  const sun = new T.DirectionalLight('#ffdeb5', 2.12);
  sun.position.set(-4, 7, 4);
  const rim = new T.DirectionalLight('#ff9966', 2.8);
  rim.position.set(1, 3, -6);
  scene.add(sun, rim, new T.HemisphereLight('#c7deff', '#ffbc9b', 1.71));
  const g = group(scene),
    amber = light('#ffcc73'),
    gold = '#f5b748',
    wood = '#663c39',
    deep = '#342d42';
  let seed = 113;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (a) => a[Math.floor(rand() * a.length)];

  function pine(x, y, z, h) {
    const p = group(g, x, y, z);
    p.scale.setScalar(h);
    cyl(p, wood, 0, 0.5, 0, 0.035, 0.075, 1, 6);
    for (let i = 0; i < 3; i++)
      cyl(
        p,
        ['#164044', '#1b5953', '#34715b'][i],
        0,
        0.61 + i * 0.26,
        0,
        0.01,
        0.39 - 0.078 * i,
        0.74,
        7,
      );
  }
  for (let i = 0; i < 30; i++) {
    const x = rand() * 80 - 55;
    gem(g, pick(['#575687', '#545782', '#795889']), x, -1, -23 - rand() * 8, 5, rand() * 6 + 5, 5);
  }
  box(g, '#458163', -13, -0.7, -14, 85, 1.5, 9);
  for (let i = 0; i < 90; i++) pine(rand() * 64 - 45, 0, -13 - rand() * 4, 1.9 + rand() * 3.56);
  for (let i = 0; i < 14; i++) {
    const x = i * 4 - 40,
      z = -10.7 - rand() * 1.1;
    const cottage = group(g, x, 0, z);
    cottage.rotation.y = rand() * 0.5 - 0.25;
    cottage.scale.setScalar(0.84 + ((i * 7) % 5) * 0.072);
    box(cottage, ['#ca8a63', '#a97150', '#d79666'][i % 3], 0, 0.75, 0, 2.34, 1.5, 1.6);
    box(cottage, wood, 0, 0.53, 0.827, 0.394, 1.07, 0.083);
    box(cottage, wood, 0, 1.375, 0.824, 2.47, 0.112, 0.091);
    for (const d of [-1, 1]) box(cottage, wood, d * 1.08, 0.688, 0.866, 0.114, 1.4, 0.125);
    box(cottage, amber, 0, 1.133, 0.899, 0.112, 0.129, 0.07);
    cyl(
      cottage,
      ['#9e423a', '#594b66', '#a9452b'][i % 3],
      0,
      1.96,
      0,
      0.067,
      1.99,
      1.53,
      4,
      0,
      pi / 4,
    );
    box(cottage, wood, 0.62, 2.22, 0, 0.29, 1.08, 0.36);
    for (const d of [-1, 1]) {
      box(cottage, wood, d * 0.53, 0.77, 0.806, 0.59, 0.68, 0.09);
      for (const k of [-1, 1])
        box(cottage, amber, d * 0.53 + k * 0.126, 0.77, 0.867, 0.209, 0.51, 0.035);
    }
    for (let d of [-1, 1]) glow(cottage, d * 0.55, 0.78, 0.94, 0.927);
  }
  box(g, '#22849a', -12, -0.39, -3.5, 72, 0.15, 22);
  for (let i = 0; i < 390; i++) {
    const x = rand() * 46 - 36,
      z = rand() * 14 - 9.5;
    box(
      g,
      pick(['#edb684', '#8fddd2', '#3498ac', '#75c1c1']),
      x,
      -0.304,
      z,
      0.2 + rand() * 0.97,
      0.008,
      0.041,
    );
  }
  // Long, uneven towpath and a timber jetty with ropes and mooring posts.
  box(g, '#4a7941', -19, -0.25, 0, 33.1, 0.45, 3.9);
  box(g, '#b88454', -19, -0.087, 0, 33.1, 0.178, 1.89);
  for (let i = 0; i < 420; i++) {
    const x = -2.58 - rand() * 33,
      d = rand() > 0.5 ? -1 : 1;
    gem(
      g,
      pick(['#669544', '#547e36', '#93aa42']),
      x,
      -0.137,
      d * (1.12 + rand() * 0.83),
      0.39,
      0.24 + rand() * 0.18,
      0.37,
    );
    if (i % 3 === 0)
      gem(g, pick(['#fff4ae', '#ffb744', '#fc8292']), x, 0.211, d * 1.19, 0.068, 0.074, 0.069);
    if (i % 2 === 0) gem(g, '#946341', x, 0.002, rand() * 1.48 - 0.74, 0.05, 0.012, 0.047);
  }
  for (let i = 0; i < 19; i++) {
    const x = -4 - i * 1.7;
    if (i % 4 === 1) pine(x, 0, -1.51, 1.45 + rand() * 0.85);
    else {
      cyl(g, wood, x, 0.39, -1.58, 0.076, 0.089, 0.95, 7);
      if (i % 4 === 0) {
        cyl(g, wood, x, 1, -1.58, 0.052, 0.057, 1.9, 7);
        lantern(g, x, 2.12, -1.58, 0.88);
      }
    }
    if (i < 18) rod(g, '#91553b', [x, 0.63, -1.58], [x - 1.7, 0.63, -1.58], 0.048);
  }
  for (let i = 0; i < 27; i++) {
    const x = -2.4 + i * 0.36;
    box(
      g,
      pick(['#9f6140', '#ba794d', '#b56945', '#bb8151']),
      x,
      -0.087,
      0,
      0.348,
      0.17,
      2.6 + rand() * 0.05,
    );
    for (const d of [-1, 1]) cyl(g, deep, x, 0.002, d * 1.13, 0.022, 0.022, 0.009, 6);
  }
  for (const x of [-2.28, 0.02, 1.68, 3.26, 5.3]) {
    for (const d of [-1, 1]) {
      cyl(g, wood, x, -0.027, d * 1.235, 0.098, 0.115, 0.88);
      for (let i = 0; i < 3; i++)
        cyl(g, '#d59b61', x, 0.231 + i * 0.048, d * 1.235, 0.115, 0.115, 0.04);
    }
  }
  for (const x of [1.94, 2.72, 3.62]) {
    const y = x === 2.72 ? 0.48 : 0.29;
    box(g, wood, x, y, -0.79, 0.685, 2 * y, 0.675);
    for (let d of [-1, 1]) {
      box(g, '#c5874b', x + d * 0.31, y, -0.436, 0.075, y * 2, 0.065);
      box(g, '#c5874b', x, y + d * (y - 0.03), -0.436, 0.69, 0.08, 0.065);
    }
    rod(g, '#d59a5b', [x - 0.29, 0.061, -0.415], [x + 0.29, 2 * y - 0.06, -0.415], 0.041);
  }
  const post = group(g, -1.96, 0, -0.97);
  box(post, wood, 0, 1.39, 0, 0.15, 2.81, 0.15);
  box(post, wood, 0.35, 2.68, 0, 1.08, 0.14, 0.14);
  rod(post, wood, [0, 2.15, 0], [0.49, 2.65, 0], 0.065);
  cyl(post, deep, 0.69, 2.53, 0, 0.018, 0.018, 0.36);
  gem(post, '#35495a', 0.69, 2.11, 0, 0.169, 0.28, 0.169);
  const beacon = group(scene, -1.27, 2.11, -0.97);
  lantern(beacon, 0, 0, 0, 1.35);
  const fire = new T.PointLight('#ffab47', 3.4, 4);
  beacon.add(fire);
  bake(g);

  // The ferryman follows the signal and docks after the last rat retreats.
  const boat = group(scene);
  cyl(boat, '#8e4932', 0, 0.08, 0, 1.57, 1.21, 0.53, 10).scale.z = 0.4;
  cyl(boat, '#f7b85e', 0, 0.334, 0, 1.616, 1.61, 0.082, 10).scale.z = 0.405;
  cyl(boat, wood, 0, 1.38, 0, 0.044, 0.057, 2.41);
  const sail = new T.BufferGeometry();
  sail.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        -0.069, 0.65, 0, -1.16, 0.65, 0, -0.069, 2.43, 0, 0.073, 0.65, 0, 0.911, 0.65, 0, 0.073,
        2.05, 0,
      ],
      3,
    ),
  );
  sail.computeVertexNormals();
  shape(boat, sail, new T.MeshBasicMaterial({ color: '#fff0cc', side: T.DoubleSide }), 0, 0, 0);
  box(boat, '#ec6748', -0.3, 2.51, 0, 0.6, 0.245, 0.048);
  lantern(boat, 1.09, 0.71, 0, 0.74);
  bake(boat);
  const chest = group(scene, 0.65, 0, 0),
    lid = group(chest, 0, 0.405, -0.24);
  box(chest, wood, 0, 0.218, 0, 0.86, 0.435, 0.516);
  box(lid, '#ae5528', 0, 0.101, 0.241, 0.9, 0.22, 0.546);
  for (const d of [-1, 1]) {
    box(chest, gold, d * 0.298, 0.221, 0, 0.066, 0.451, 0.542);
    box(lid, gold, d * 0.298, 0.112, 0.25, 0.066, 0.23, 0.567);
  }
  box(chest, gold, 0, 0.35, 0.277, 0.158, 0.189, 0.04);
  box(chest, amber, 0, 0.438, 0, 0.761, 0.014, 0.453);
  const shower = group(chest);
  glow(shower, 0, 0.764, 0, 2.1);
  for (let i = 0; i < 16; i++)
    gem(shower, amber, rand() - 0.5, rand() * 1.5 + 0.54, rand() * 0.44, 0.033, 0.082, 0.035);
  const rat = foe(scene, 0, 0);
  const pieces = Array.from({ length: 14 }, (_, i) =>
    gem(scene, i % 2 ? amber : light('#fffbd5'), 0, 0, 0, 0.061, 0.033, 0.039),
  );
  const glints = Array.from({ length: 30 }, () => gem(scene, amber, 0, 0, 0, 0.019, 0.019, 0.019));
  const spell = group(scene);
  const core = light('#a0ffdd');
  gem(spell, core, 0, 0, 0, 0.109, 0.109, 0.109);
  glow(spell, 0, 0, 0.059, 0.91);
  const arrow = group(scene);
  rod(arrow, wood, [-0.28, 0, 0], [0.11, 0, 0], 0.016);
  cyl(arrow, amber, 0.14, 0, 0, 0, 0.061, 0.13, 5, 0, 0, -pi / 2);
  const slash = shape(scene, new T.TorusGeometry(0.65, 0.037, 6, 30, 2.1), amber, 0, 0, 0);
  const water = Array.from({ length: 37 }, () =>
    box(scene, light('#ffd998'), 0, -0.294, 0, 0.18, 0.018, 0.03),
  );
  function shadow() {
    const mesh = shape(
      scene,
      new T.CircleGeometry(1, 20),
      new T.MeshBasicMaterial({
        color: '#221528',
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      }),
      0,
      0.015,
      0,
      -pi / 2,
    );
    return mesh;
  }
  const heroShade = shadow(),
    ratShade = shadow();
  let who,
    avatar,
    last = -1,
    lastAspect;
  function getHero(h) {
    const key = [h.kind, h.cloak, h.face].join('/');
    if (key === who) return;
    if (avatar) {
      avatar.actor.removeFromParent();
      avatar.actor.traverse((m) => {
        if (!m.isSprite) m.geometry?.dispose();
        if (m.isSprite) m.material.map.dispose();
        m.material?.dispose();
      });
    }
    who = key;
    avatar = adventurer(scene, h, true);
    avatar.actor.scale.setScalar(0.618);
    core.color.set(['#82ffae', '#fff6ae', '#ffbb5e', '#65eafa', '#deff89', '#ff9164'][h.kind]);
    last = -1;
  }
  function render(renderer, aspect, h, seconds, still) {
    getHero(h);
    const time = still ? Math.floor(seconds) : seconds;
    if (time === last && aspect === lastAspect) return;
    last = time;
    lastAspect = aspect;
    const { t, local, wave, attack, phase } = beat(time);
    const running = t < 23,
      battle = phase === 'fight',
      finishing = t >= 114;
    const road = 1.32 * Math.min(0, t - 23);
    const stride = still ? 0 : Math.sin(t * 10);
    const distance = (battle ? 7.65 : 8.25) * Math.max(1, 1.02 / aspect);
    const track = road - 0.82 * (1 - ease((t - 21) / 9));
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.position.set(track, 2.33, distance);
    camera.lookAt(track, 0.94, 0);
    const heroX = road - 1.83 + 0.99 * ease((t - 22) / 5);
    const strike = local - attack;
    const melee = h.kind === 1 || h.kind === 5;
    const raise = bump(t, 25, 32);
    const dash = battle ? bump(strike, -0.87, 0.51) : 0;
    const wind = battle ? bump(strike, -1.35, -0.52) : 0;
    const recoil = battle ? bump(strike, 0, 0.45) : 0;
    const { actor, legs, body, arms, cape } = avatar;
    const walk = running ? 1 : 1 - ease(t - 23);
    const win = finishing ? bump(t, 116.8, 118.05) : 0;
    actor.position.set(
      heroX + dash * (melee ? 0.94 : 0.19),
      0.015 + 0.061 * Math.abs(stride) * walk + 0.32 * win,
      0,
    );
    actor.rotation.y =
      1.18 - 0.25 * ease((t - 24) / 4) - 0.77 * ease((t - 115) / 2) + 0.06 * walk * stride;
    actor.rotation.x = walk * 0.11 + dash * 0.133 - wind * 0.1;
    body.position.y = 0.013 * Math.sin(t * 3.4);
    legs[0].rotation.x = 0.59 * walk * stride - 0.34 * dash;
    legs[1].rotation.x = -legs[0].rotation.x;
    arms[0].rotation.x =
      -0.22 * stride * walk - 0.49 * wind + (melee ? 1.29 : 0.56) * dash - 0.42 * win;
    arms[1].rotation.x = 0.44 * stride * walk - 2.47 * raise - 2.61 * win - 0.78 * dash;
    cape.rotation.x = 0.28 + (0.54 + 0.14 * stride) * walk;
    heroShade.position.x = actor.position.x;
    heroShade.scale.set(0.42, 0.24, 1);
    beacon.visible = t >= 30;
    fire.intensity = 3.5 + Math.sin(t * 6) * 0.32;
    const approach = ease((t - 31) / 83);
    boat.position.set(
      11.4 - 10.45 * approach,
      -0.275 + 0.035 * Math.sin(t * 2.1),
      -7 + 4.61 * approach,
    );
    boat.rotation.z = 0.029 * Math.sin(t * 1.7);
    const leap = bump(local % 4, 0.56, 1.79) * (wave % 2 ? 0.8 : 1);
    const flee = ease((local - 11.19) / 1.68);
    const runIn = 1 - ease(local / 1.78);
    rat.visible = ratShade.visible = battle && local < 12.92;
    const size = [0.58, 0.62, 0.58, 0.66, 0.61, 0.79][wave % 6];
    rat.position.set(
      0.91 + 2.71 * runIn + 0.27 * recoil + 2.75 * flee - 0.61 * leap,
      0.022 + 0.24 * leap + 0.19 * recoil + 0.041 * Math.abs(Math.sin(8 * t)),
      0.04,
    );
    rat.rotation.y = -1.13 + 2.4 * ease((local - 11.01) / 0.52);
    rat.rotation.z = -recoil * 0.32 + leap * 0.15;
    rat.scale.setScalar(size);
    ratShade.position.x = rat.position.x;
    ratShade.scale.set(size * 0.74, size * 0.411, 1);
    const fly = clamp((strike + 0.56) / 0.56);
    spell.visible =
      (t > 26 && t < 30) || (battle && !melee && h.kind !== 4 && strike > -0.56 && strike < 0);
    if (t < 30) {
      const u = ease((t - 26) / 4);
      spell.position.set(-1.12 - u * 0.15, 1.31 + 0.8 * u, -0.22 - 0.7 * u);
    } else
      spell.position.set(-0.62 + 1.42 * fly, 1.42 - 0.95 * fly + 0.24 * Math.sin(pi * fly), 0.34);
    arrow.visible = battle && h.kind === 4 && strike > -0.56 && strike < 0;
    arrow.position.set(-0.5 + 1.32 * fly, 0.88 - 0.47 * fly, 0.21);
    arrow.rotation.z = -0.33;
    slash.visible = battle && melee && strike > -0.23 && strike < 0.15;
    slash.position.set(0.04, 0.68, 0.44);
    slash.rotation.z = -1 - strike * 3;
    chest.visible = finishing;
    chest.scale.setScalar(ease((t - 114) / 0.67));
    lid.rotation.x = -1.36 * ease((t - 115) / 1.2);
    shower.visible = t >= 115.46;
    shower.rotation.y = t * 2;
    const fx = battle ? strike : t - 30;
    const impact = fx >= 0 && fx < 0.69;
    pieces.forEach((part, i) => {
      part.visible = impact;
      if (!impact) return;
      const angle = i * 2.4,
        r = (0.14 + fx) * (1 + (i % 3) * 0.23);
      part.position.set(
        (battle ? 0.83 : -1.27) + r * Math.cos(angle),
        (battle ? 0.51 : 2.11) + r * Math.sin(angle) - fx * fx,
        battle ? 0.36 : -0.63,
      );
      part.rotation.z = angle;
      part.scale.setScalar(0.067 * (1 - fx / 0.69));
    });
    glints.forEach((m, i) => {
      m.position.set(
        track + Math.sin(t * 0.26 + i * 8.94) * 4.4,
        0.19 + ((i * 0.734 + t * 0.128) % 3.7),
        -1 - (i % 4),
      );
      m.scale.setScalar(0.014 + 0.009 * Math.sin(t * 2 + i));
    });
    water.forEach((m, i) => {
      m.position.x = track + ((i * 3.312 + t * 0.17) % 12) - 6;
      m.position.z = i % 3 ? -2.1 - ((i * 0.421) % 6) : 1.7 + (i % 9) * 0.32;
      m.scale.x = 1.17 + Math.sin(i + t * 1.84);
    });
    renderer.render(scene, camera);
  }
  return { render };
}
