// Wickbank is built from faceted primitives. Bake the scenery to reduce draw calls.
import * as T from 'three';
import { createLanding } from './river.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PI = Math.PI;
const materials = new Map();
function paint(c) {
  if (c.isMaterial) return c;
  if (!materials.has(c))
    materials.set(c, new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.88 }));
  return materials.get(c);
}
function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
function shape(parent, geo, c, x, y, z, a = 0, b = 0, d = 0) {
  const o = new T.Mesh(geo, paint(c));
  o.position.set(x, y, z);
  o.rotation.set(a, b, d);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
function box(p, c, x, y, z, w, h, l, ...rot) {
  return shape(p, new T.BoxGeometry(w, h, l), c, x, y, z, ...rot);
}
function cyl(p, c, x, y, z, top, base, h, n = 10, ...rot) {
  return shape(p, new T.CylinderGeometry(top, base, h, n), c, x, y, z, ...rot);
}
function gem(p, c, x, y, z, w, h, l, detail = 0, ...rot) {
  const m = shape(p, new T.DodecahedronGeometry(1, detail), c, x, y, z, ...rot);
  m.scale.set(w, h, l);
  return m;
}
function rod(p, c, a, b, w, v = w, n = 8) {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    M = B.clone().lerp(A, 0.5);
  const o = cyl(p, c, ...M.toArray(), v, w, A.distanceTo(B), n);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize());
  return o;
}
const light = (c) => new T.MeshBasicMaterial({ color: c });
const honey = light('#ffdc78'),
  ivory = light('#fff5bd'),
  wood = '#663930',
  brass = '#e9aa48',
  dark = '#382831';
function bake(g) {
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert(),
    geos = [];
  g.traverse((m) => {
    if (!m.isMesh || m.material.isMeshBasicMaterial) return;
    const t = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    t.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const color = new Float32Array(t.attributes.position.count * 3);
    for (let i = 0; i < color.length; i += 3) m.material.color.toArray(color, i);
    t.setAttribute('color', new T.BufferAttribute(color, 3));
    geos.push(t);
    m.geometry.dispose();
  });
  const remove = [];
  g.traverse((m) => {
    if (m.isMesh && !m.material.isMeshBasicMaterial) remove.push(m);
  });
  remove.forEach((m) => m.removeFromParent());
  shape(
    g,
    mergeGeometries(geos),
    new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }),
    0,
    0,
    0,
  );
  geos.forEach((t) => t.dispose());
}
function glow(parent, x, y, z, r) {
  const s = document.createElement('canvas');
  s.width = s.height = 96;
  const ctx = s.getContext('2d'),
    gr = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  gr.addColorStop(0, '#ffdc88ed');
  gr.addColorStop(0.3, '#ffb34070');
  gr.addColorStop(1, '#ff781000');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 96, 96);
  const sp = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(s),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  sp.position.set(x, y, z);
  sp.scale.setScalar(r);
  parent.add(sp);
}
function lantern(p, x, y, z, size) {
  const l = group(p, x, y, z);
  l.scale.setScalar(size);
  cyl(l, ivory, 0, 0, 0, 0.16, 0.12, 0.38, 6);
  for (let i = 0; i < 6; i++) {
    const a = (PI * i) / 3;
    rod(
      l,
      dark,
      [0.13 * Math.cos(a), -0.2, 0.13 * Math.sin(a)],
      [0.17 * Math.cos(a), 0.2, 0.17 * Math.sin(a)],
      0.014,
    );
  }
  cyl(l, dark, 0, 0.25, 0, 0.065, 0.235, 0.15, 6);
  cyl(l, dark, 0, -0.225, 0, 0.19, 0.09, 0.1, 6);
  cyl(l, brass, 0, 0.18, 0, 0.208, 0.208, 0.03, 6);
  gem(l, brass, 0, -0.31, 0, 0.05, 0.09, 0.05);
  glow(l, 0, 0, 0.16, 1.7);
}
function landscape(scene) {
  let seed = 26;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const g = group(scene);
  function pine(x, y, z, s) {
    const p = group(g, x, y, z);
    p.scale.setScalar(s);
    cyl(p, wood, 0, 0.9, 0, 0.06, 0.12, 1.8, 7);
    for (let i = 0; i < 4; i++)
      cyl(
        p,
        ['#16473c', '#18614a', '#277755', '#41915a'][i],
        0,
        1 + i * 0.44,
        0,
        0.02,
        0.79 - 0.113 * i,
        1.23,
        8,
        0,
        i * 2,
        rand() * 0.08,
      );
  }
  function oak(x, y, z, s) {
    const p = group(g, x, y, z);
    p.scale.setScalar(s);
    rod(p, '#57332a', [0, 0, 0], [0.11, 2.5, 0], 0.28, 0.15);
    for (let i = -2; i <= 2; i++) {
      rod(p, wood, [0, 1.22, 0], [i * 0.57, 2.76 - Math.abs(i) * 0.24, 0], 0.129, 0.07);
      for (let j = 0; j < 4; j++)
        gem(
          p,
          pick(['#598831', '#9cac3b', '#6ba33c', '#2b7340', '#84af37']),
          i * 0.66 + rand() * 0.4,
          2.75 - Math.abs(i) * 0.23 + rand() * 0.52,
          rand() - 0.45,
          0.88,
          0.74,
          0.8,
        );
    }
  }
  function cottage(x, y, z, s, r) {
    const p = group(g, x, y, z);
    p.scale.setScalar(s);
    p.rotation.y = r;
    box(p, '#e9b675', 0, 1, 0, 3, 2, 2.26);
    cyl(p, '#f9d597', 0, 2, 0, 1.53, 1.53, 2.25, 4, PI / 2, 0, 0);
    for (const d of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        box(
          p,
          ['#a63622', '#c24b28', '#d75c2b'][i % 3],
          d * (0.11 + i * 0.232),
          3.5 - i * 0.24,
          0,
          0.49,
          0.15,
          2.99,
          0,
          0,
          -d * 0.78,
        );
      }
      rod(p, wood, [0, 3.6, 1.48], [d * 1.92, 1.65, 1.48], 0.112);
      for (let j = 0; j < 2; j++) box(p, wood, d * (0.49 + j * 0.96), 1, 1.15, 0.11, 2.03, 0.12);
      for (const k of [-1, 1]) {
        box(p, honey, d * 0.95, 0.97 + k * 0.165, 1.16, 0.58, 0.28, 0.08);
        box(p, wood, d * 0.95, 0.97, 1.22, 0.05, 0.67, 0.06);
      }
    }
    for (let j = 0; j < 2; j++) box(p, wood, 0, j * 1.75 + 0.19, 1.175, 3.15, 0.14, 0.14);
    box(p, wood, 0, 0.69, 1.15, 0.74, 1.4, 0.08);
    gem(p, honey, 0, 2.42, 1.2, 0.31, 0.31, 0.04, 1);
    box(p, '#886557', 0.95, 3, -0.34, 0.41, 1.6, 0.47);
    box(p, wood, 0.95, 3.8, -0.34, 0.53, 0.14, 0.58);
  }
  // Layered tree line and river banks
  for (let i = 0; i < 28; i++) {
    const x = rand() * 47 - 23,
      z = -18 - rand() * 13;
    gem(g, pick(['#428477', '#598d7a', '#64988d']), x, -1, z, 5, 4 + rand() * 6, 4);
  }
  for (let i = 0; i < 65; i++) pine(rand() * 32 - 16, -0.5, -11 - rand() * 7, 0.9 + rand() * 1.8);
  box(g, '#609341', 0, -0.56, -10, 32, 0.95, 6);
  for (let i = 0; i < 55; i++)
    gem(g, '#7caa42', rand() * 24 - 12, -0.43, -7 - rand(), 1.75, 0.72, 1.25);
  cottage(3.9, 0.03, -8, 1.01, -0.31);
  cottage(-4.85, -0.07, -10, 0.89, 0.48);
  const wheel = group(scene, 2.22, 0.71, -6.05);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    box(wheel, wood, 0, 0, 0, 0.064, 1.89, 0.12, 0, 0, a);
    box(wheel, '#9d572f', 0.9 * Math.cos(a), 0.9 * Math.sin(a), 0, 0.14, 0.51, 0.4, 0, 0, a);
  }
  cyl(wheel, wood, 0, 0, 0, 0.19, 0.19, 0.6, 10, PI / 2);
  bake(wheel);
  box(g, '#28a6aa', 0, -0.42, -4.4, 40, 0.1, 7);
  for (let i = 0; i < 115; i++)
    box(
      g,
      pick(['#65d4c6', '#a3ebe0', '#3cbebf']),
      rand() * 15 - 7.5,
      -0.352,
      -2 - rand() * 5,
      0.12 + rand() * 0.9,
      0.016,
      0.056,
    );
  for (let i = 0; i < 18; i++) {
    const z = -2.2 - i * 0.28,
      y = 0.04 + Math.sin((i / 17) * PI) * 0.43,
      x = -1.9 - i * 0.09;
    box(g, '#b37848', x, y, z, 1.34, 0.1, 0.26);
    for (const k of [-1, 1])
      if (i % 4 === 0) {
        cyl(g, wood, x + k * 0.57, y - 0.01, z, 0.057, 0.08, 1.25);
        if (i < 16)
          rod(
            g,
            wood,
            [x + k * 0.57, y + 0.43, z],
            [x + k * 0.57 - 0.36, 0.47 + Math.sin(((i + 4) / 17) * PI) * 0.43, z - 1.12],
            0.043,
          );
      }
  }
  for (const d of [-1, 1]) {
    oak(d * 3.65, -0.2, -1.6, 1.86);
    for (let i = 0; i < 12; i++) pine(d * (4 + rand() * 4), -0.15, -2 - rand() * 5, 1.25 + rand());
  }
  oak(-5.9, 0.17, -7, 1.44);
  box(g, '#598539', 0, -0.6, 1, 30, 0.94, 6.4);
  for (let i = 0; i < 95; i++) {
    const x = rand() * 12 - 6,
      z = rand() * 4 - 2.2;
    gem(
      g,
      pick(['#558530', '#739d36', '#81ac43', '#61922c']),
      x,
      -0.3,
      z,
      0.85,
      0.28 + rand() * 0.21,
      0.7,
    );
  }
  for (let i = 0; i < 75; i++) {
    const x = rand() * 10 - 5,
      z = rand() * 3 - 2.2;
    if (Math.hypot(x, z) < 1.49) continue;
    const s = 0.1 + rand() * 0.29;
    gem(g, pick(['#717368', '#688070', '#9c9782']), x, -0.035, z, s, s * rand(), s);
  }
  for (let i = 0; i < 370; i++) {
    const x = rand() * 8 - 4,
      z = rand() * 4.6 - 2.3;
    if (Math.hypot(x, z) < 1.25) continue;
    for (let j = -1; j <= 1; j++)
      cyl(
        g,
        pick(['#90b439', '#396d35', '#659e34', '#b3c637']),
        x + j * 0.086,
        0.04,
        z,
        0,
        0.048,
        0.16 + rand() * 0.39,
        4,
        0,
        0,
        -j * 0.42,
      );
    if (i % 4 === 0)
      gem(g, pick(['#ffb322', '#fff9b5', '#e87e9a']), x, 0.235, z, 0.059, 0.065, 0.067);
  }
  for (let i = 0; i < 19; i++) {
    const x = pick([-1, 1]) * (1.38 + rand() * 1.41),
      z = rand() * 1.3,
      s = 0.38 + rand() * 0.8;
    cyl(g, '#ffdfac', x, 0.093 * s, z, 0.045 * s, 0.067 * s, 0.24 * s);
    gem(g, '#d6411b', x, 0.214 * s, z, 0.15 * s, 0.103 * s, 0.15 * s);
    for (let j = 0; j < 3; j++)
      gem(
        g,
        '#ffeab9',
        x + (j - 1) * 0.065 * s,
        0.27 * s,
        z + 0.072 * s,
        0.023 * s,
        0.022 * s,
        0.023 * s,
      );
  }
  const post = group(g, -2.24, 0, -0.62);
  box(post, wood, 0, 1.27, 0, 0.153, 2.72, 0.16);
  box(post, '#824429', 0.22, 2.43, 0, 1.09, 0.15, 0.16);
  rod(post, wood, [0, 1.89, 0], [0.47, 2.41, 0], 0.07);
  for (const h of [0.22, 2.21, 2.56]) box(post, dark, 0, h, 0, 0.184, 0.092, 0.19);
  cyl(post, dark, 0.58, 2.25, 0, 0.015, 0.015, 0.42);
  lantern(post, 0.58, 1.68, 0, 1.32);
  for (const d of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const x = d * (1.82 + i * 0.94);
      cyl(g, wood, x, 0.27, -1.62, 0.066, 0.087, 0.93, 6);
      for (const y of [0.21, 0.55]) box(g, '#884936', x + d * 0.47, y, -1.62, 0.96, 0.09, 0.073);
    }
  // Carved summoning dais
  cyl(g, '#62625c', 0, 0.016, 0, 1.25, 1.35, 0.21, 32);
  cyl(g, '#b89b61', 0, 0.116, 0, 1.23, 1.24, 0.047, 32);
  cyl(g, '#aaa18c', 0, 0.17, 0, 1.18, 1.26, 0.12, 32);
  for (const r of [0.92, 1.08])
    shape(g, new T.TorusGeometry(r, 0.012, 5, 64), brass, 0, 0.234, 0, PI / 2);
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8;
    box(g, brass, Math.sin(a), 0.232, Math.cos(a), 0.072, 0.01, 0.072, 0, a + 0.785);
  }
  bake(g);
  return wheel;
}
export const palettes = [
  ['#f6bd88', '#873d22'],
  ['#be7350', '#392432'],
  ['#81473d', '#251e30'],
  ['#ffe0bc', '#dbb17d'],
  ['#d39a7e', '#eee2df'],
];
function adventurer(world, { kind, cloak, face }, rigged = false) {
  const actor = group(world, 0, 0.24),
    body = group(actor);
  const [skin, hair] = palettes[face];
  const leather = '#643634',
    wine = '#392233',
    trim = '#f8c466',
    metal = '#718298';
  const gemColor = ['#57f7af', '#8ae3fa', '#ffb74a', '#65f0ff', '#a7eb50', '#fe8338'][kind];
  const magic = light(gemColor);
  const hood = kind === 4,
    plate = kind === 1,
    iron = plate ? metal : leather;
  const head = group(body, 0, 1.735, 0);
  const legs = [],
    arms = [];
  for (let d of [-1, 1]) {
    const x = d * 0.185;
    const leg = group(actor);
    legs.push(leg);
    cyl(leg, '#392937', x, 0.437, 0, 0.138, 0.113, 0.43);
    cyl(leg, leather, x, 0.249, 0, 0.146, 0.123, 0.31);
    cyl(leg, brass, x, 0.385, 0, 0.163, 0.164, 0.043);
    gem(leg, leather, x, 0.119, 0.047, 0.173, 0.142, 0.236);
    cyl(leg, '#3b2528', x, 0.045, 0.058, 0.178, 0.18, 0.061, 9).scale.z = 1.25;
    box(leg, brass, x, 0.244, 0.131, 0.075, 0.061, 0.02);
    if (rigged) {
      leg.children.forEach((o) => (o.position.y -= 0.58));
      leg.position.y = 0.58;
      bake(leg);
    }
  }

  cyl(body, cloak, 0, 0.78, 0.006, 0.275, 0.395, 0.45, 12);
  cyl(body, trim, 0, 0.587, 0.007, 0.394, 0.399, 0.032, 12);
  cyl(body, plate ? metal : cloak, 0, 1.016, 0, 0.341, 0.282, 0.41);
  const cape = cyl(body, cloak, 0, 0.81, -0.283, 0.297, 0.516, 0.88, 9, 0.28);
  cape.scale.z = 0.29;
  cyl(body, leather, 0, 0.82, 0, 0.356, 0.357, 0.135, 12);
  box(body, brass, 0, 0.82, 0.349, 0.157, 0.126, 0.05);
  box(body, leather, 0, 0.82, 0.382, 0.087, 0.06, 0.018);
  rod(body, leather, [-0.265, 0.86, 0.182], [0.267, 1.227, 0.207], 0.059);
  for (const d of [-1, 1]) {
    const x = d * 0.382;
    const arm = group(body);
    arms.push(arm);
    rod(arm, iron, [x, 1.158, 0], [d * 0.47, 0.83, 0.102], 0.12);
    gem(arm, plate ? metal : cloak, x, 1.113, 0, 0.205, 0.185, 0.223);
    cyl(arm, trim, x, 1.043, 0, 0.201, 0.207, 0.051, 8, 0, 0, d * 0.19);
    const hand = d < 0 ? [x * 1.44, 0.988, 0.325] : [x * 1.24, 0.748, 0.194];
    rod(arm, iron, [d * 0.46, 0.86, 0.102], hand, 0.122, 0.114);
    gem(arm, leather, ...hand, 0.135, 0.131, 0.128);
    cyl(arm, brass, d * 0.469, 0.874, 0.123, 0.13, 0.13, 0.047);
  }
  for (let j = 0; j < 2; j++)
    cyl(body, cloak, 0, 1.205 + j * 0.073, 0, 0.385, 0.407, 0.137, 12, 0, 0, j * 0.17 - 0.11);
  gem(body, trim, 0, 1.165, 0.409, 0.109, 0.121, 0.038);
  gem(body, magic, 0, 1.165, 0.439, 0.064, 0.079, 0.022);
  gem(head, skin, 0, 0, 0, 0.524, 0.503, 0.469, 2);
  gem(head, hair, 0, 0.129, -0.081, 0.571, 0.558, 0.522, 1);
  for (const d of [-1, 1]) {
    rod(head, skin, [d * 0.44, -0.043, -0.005], [d * 0.736, 0.158, -0.07], 0.145, 0.015);
    gem(head, brass, d * 0.551, -0.079, 0, 0.044, 0.069, 0.048);
    gem(head, hair, d * 0.452, 0.03, 0.121, 0.112, 0.254, 0.208, 1, 0.07, 0, d * 0.1);
    gem(head, dark, d * 0.185, -0.064, 0.434, 0.052, 0.088, 0.032, 1);
    gem(head, light('#fff6dc'), d * 0.185 + 0.01, -0.031, 0.463, 0.015, 0.021, 0.01);
    gem(head, hair, d * 0.198, 0.061, 0.43, 0.099, 0.025, 0.022, 1, 0, 0, d * 0.183);
    gem(head, '#e88466', d * 0.285, -0.14, 0.362, 0.057, 0.023, 0.026);
  }
  for (let i = -2; i < 3; i++) {
    const x = i * 0.176;
    gem(
      head,
      hair,
      x,
      0.32 + Math.abs(i) * 0.015,
      0.348 - Math.abs(i) * 0.041,
      0.181,
      0.202 + (i == 1 ? 0.117 : 0),
      0.151,
      0,
      0.095,
      0,
      -0.48,
    );
  }
  for (let i = -1; i <= 1; i++)
    gem(
      head,
      hair,
      i * 0.18,
      0.569 + (0.1 - Math.abs(i) * 0.066),
      0.07,
      0.158,
      0.221,
      0.257,
      0,
      -0.26,
      0,
      -0.71,
    );
  rod(head, leather, [-0.065, -0.198, 0.426], [0, -0.212, 0.424], 0.009);
  rod(head, leather, [0, -0.212, 0.424], [0.065, -0.189, 0.423], 0.009);
  if (kind === 0 || kind === 2) {
    for (const d of [-1, 1]) {
      if (!kind) {
        const pts = [
          [0.421, 0.34],
          [0.68, 0.574],
          [0.728, 0.862],
          [0.643, 1.046],
        ];
        for (let j = 0; j < 3; j++)
          rod(
            head,
            j === 2 ? '#ffdea0' : '#be7741',
            [d * pts[j][0], pts[j][1], 0],
            [d * pts[j + 1][0], pts[j + 1][1], 0],
            0.096 - j * 0.027,
            0.077 - j * 0.025,
          );
        rod(head, '#e8ac6a', [d * 0.714, 0.71, 0], [d * 0.941, 0.92, 0.02], 0.062, 0.015);
        rod(head, '#efbc75', [d * 0.616, 0.559, 0], [d * 0.512, 0.832, -0.04], 0.063, 0.016);
      }
      for (let i = 0; i < 3; i++)
        gem(
          head,
          !kind ? '#92bd44' : trim,
          d * (0.41 + 0.06 * i),
          0.29 + 0.093 * i,
          0.259,
          0.099,
          0.211,
          0.063,
          0,
          0,
          0,
          -d * (1.42 - i * 0.43),
        );
      rod(head, trim, [d * 0.494, 0.415, 0.311], [0, 0.281, 0.518], 0.033);
    }
    gem(head, brass, 0, 0.279, 0.522, 0.103, 0.141, 0.04);
    gem(head, magic, 0, 0.28, 0.561, 0.059, 0.082, 0.02);
  } else if (hood || kind === 3) {
    gem(head, cloak, 0, 0.217, -0.167, 0.699, 0.703, 0.65, 1);
    cyl(head, cloak, 0, 0.579, 0, 0.364, 0.693, 0.341);
    cyl(head, brass, 0, 0.431, 0, 0.68, 0.692, 0.051);
    if (!hood) {
      cyl(head, cloak, 0.098, 0.934, 0, 0.046, 0.473, 0.716, 9, 0, 0, -0.33);
      gem(head, trim, 0.247, 1.29, 0, 0.069, 0.079, 0.074);
    }
  } else if (plate) {
    cyl(head, metal, 0, 0.491, 0, 0.361, 0.646, 0.48, 10);
    cyl(head, brass, 0, 0.266, 0, 0.665, 0.656, 0.081);
    gem(head, cloak, 0, 0.809, -0.059, 0.123, 0.269, 0.48, 1);
  } else {
    for (let d of [-1, 1]) {
      cyl(head, brass, d * 0.203, 0.407, 0.445, 0.163, 0.171, 0.107, 10, PI / 2);
      cyl(head, '#256379', d * 0.203, 0.412, 0.512, 0.127, 0.127, 0.043, 10, PI / 2);
    }
  }
  // Class weapon
  const w = group(arms[0], -0.564, 0.98, 0.341);
  if (plate) {
    cyl(w, metal, 0, 0.163, 0, 0.029, 0.028, 0.48);
    box(w, brass, 0, 0.31, 0, 0.38, 0.069, 0.085);
    cyl(w, '#dce5ee', 0, 0.876, 0, 0.077, 0.119, 1.08, 4);
    cyl(w, '#dce5ee', 0, 1.526, 0, 0, 0.077, 0.23, 4);
    for (let [c, z, r] of [
      [brass, 0.3, 0.38],
      [cloak, 0.355, 0.323],
      [brass, 0.38, 0.126],
    ])
      cyl(arms[1], c, 0.476, 0.87, z, r, r, 0.09, 8, PI / 2);
  } else if (hood) {
    for (let d of [-1, 1]) {
      rod(w, wood, [0, 0, 0], [-0.103, d * 0.34, 0], 0.039);
      rod(w, brass, [-0.103, d * 0.34, 0], [0.153, d * 0.772, 0], 0.039, 0.024);
    }
    rod(w, '#fff1ba', [0.153, -0.772, 0], [0.153, 0.772, 0], 0.009);
  } else if (kind === 5) {
    cyl(w, wood, 0, 0.102, 0, 0.041, 0.041, 0.871);
    box(w, metal, 0, 0.49, 0, 0.547, 0.32, 0.28);
    box(w, brass, 0, 0.49, 0, 0.156, 0.358, 0.318);
  } else {
    w.rotation.z = 0.137;
    cyl(w, wood, 0, 0.146, 0, 0.048, 0.033, 2.25);
    for (const y of [-0.869, 0.229, 1.077, 1.22]) cyl(w, brass, 0, y, 0, 0.072, 0.072, 0.058);
    if (kind === 2) lantern(w, 0, 1.498, 0, 0.885);
    else {
      for (const d of [-1, 1]) {
        rod(w, brass, [0, 1.17, 0], [d * 0.151, 1.37, 0], 0.058, 0.032);
        rod(w, trim, [d * 0.151, 1.37, 0], [d * 0.13, 1.56, 0], 0.03, 0.01);
      }
      shape(w, new T.OctahedronGeometry(0.139), magic, 0, 1.485, 0).scale.y = 1.73;
      glow(w, 0, 1.5, 0, 0.74);
    }
  }
  if (rigged) {
    for (const [index, arm] of arms.entries()) {
      const pivot = new T.Vector3(index === 0 ? -0.382 : 0.382, 1.15, 0);
      arm.position.copy(pivot);
      arm.children.forEach((o) => o.position.sub(pivot));
      arm.removeFromParent();
      bake(arm);
    }
    cape.removeFromParent();
    bake(body);
    body.add(...arms, cape);
  } else bake(body);
  return { actor, body, legs, arms, cape };
}
// Enemies face the camera so their silhouettes stay readable on small screens.
function foe(scene, k, z) {
  const root = group(scene, 0, 0.26, 0);
  const fur = ['#6a525c', '#237979', '#765047', '#632a59'][z];
  const ruby = light('#ff7838');
  if (k === 0) {
    gem(root, fur, 0, 0.48, -0.09, 0.54, 0.47, 0.62, 1);
    gem(root, fur, 0, 0.69, 0.31, 0.46, 0.406, 0.385, 1);
    gem(root, '#ccb1a5', 0, 0.58, 0.607, 0.267, 0.196, 0.204);
    gem(root, '#dc8078', 0, 0.64, 0.78, 0.084, 0.082, 0.072);
    rod(root, fur, [0, 0.37, -0.413], [0.69, 0.25, -0.666], 0.085, 0.057);
    rod(root, fur, [0.69, 0.25, -0.666], [0.805, 0.665, -0.605], 0.057, 0.027);
    for (const d of [-1, 1]) {
      gem(root, fur, d * 0.326, 0.986, 0.188, 0.212, 0.229, 0.125);
      gem(root, '#da8986', d * 0.354, 0.98, 0.273, 0.145, 0.151, 0.074);
      gem(root, dark, d * 0.211, 0.749, 0.639, 0.044, 0.073, 0.045);
      gem(root, '#df9688', d * 0.28, 0.136, 0.279, 0.148, 0.127, 0.21);
      box(root, '#fff5d4', d * 0.05, 0.47, 0.786, 0.079, 0.104, 0.062);
    }
  } else if (k === 1) {
    gem(root, fur, 0, 0.787, 0, 0.612, 0.737, 0.473);
    gem(root, '#5d606c', 0, 1.372, 0, 0.453, 0.548, 0.43);
    box(root, dark, 0, 1.39, 0.399, 0.593, 0.148, 0.088);
    box(root, ruby, 0, 1.39, 0.453, 0.443, 0.035, 0.034);
    for (const d of [-1, 1]) {
      gem(root, '#97908a', d * 0.524, 1.06, 0, 0.316, 0.338, 0.35);
      gem(root, '#444351', d * 0.638, 0.602, 0.095, 0.237, 0.323, 0.302);
      gem(root, dark, d * 0.282, 0.213, 0, 0.245, 0.246, 0.295);
      cyl(root, brass, d * 0.639, 1.451, 0, 0.005, 0.122, 0.417, 6, 0, 0, -d * 0.42);
    }
  } else {
    const robe = ['#572653', '#0f5166', '#642732', '#303065'][z];
    cyl(root, robe, 0, 0.694, 0, 0.197, 0.513, 1.146, 9);
    cyl(root, brass, 0, 0.158, 0, 0.506, 0.523, 0.063, 9);
    gem(root, dark, 0, 1.377, 0, 0.489, 0.438, 0.427, 1);
    cyl(root, robe, 0, 1.74, 0, 0.042, 0.704, 0.59, 9);
    cyl(root, brass, 0, 1.482, 0, 0.696, 0.72, 0.053, 9);
    for (const d of [-1, 1]) {
      gem(root, ruby, d * 0.145, 1.338, 0.387, 0.051, 0.082, 0.044);
      rod(root, robe, [d * 0.19, 0.99, 0], [d * 0.551, 0.79, 0.11], 0.1, 0.216);
      gem(root, ruby, d * 0.573, 0.797, 0.22, 0.138, 0.124, 0.109);
    }
    glow(root, 0, 1.33, 0.46, 0.65);
  }
  if (z === 3)
    for (let i = -1; i < 2; i++)
      cyl(root, brass, i * 0.145, [1.164, 1.91, 2.019][k], 0, 0, 0.128, 0.363, 5);
  bake(root);
  return root;
}

export function createWorld(host) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 1, 0.1, 62);
  const canvas = document.createElement('canvas'),
    context = canvas.getContext('webgl2', { antialias: true, alpha: false });
  if (!context) throw Error('WebGL 2 unavailable');
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: false });
  host.append(renderer.domElement);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  scene.background = new T.Color('#ffeab8');
  scene.fog = new T.FogExp2('#ffe5b1', 0.04);
  const sun = new T.DirectionalLight('#ffe4ac', 2.16);
  sun.position.set(4, 7, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.3, far: 23 });
  sun.shadow.normalBias = 0.016;
  sun.shadow.bias = -0.0004;
  const rim = new T.DirectionalLight('#ffdc89', 2.1);
  rim.position.set(-3, 4, -5);
  scene.add(new T.HemisphereLight('#fffbef', '#f7c398', 1.48), sun, rim);
  const wheel = landscape(scene);
  const motes = Array.from({ length: 55 }, (_, i) =>
    gem(
      scene,
      i % 2 ? honey : ivory,
      (Math.random() - 0.5) * 7,
      Math.random() * 4,
      Math.random() * 5 - 3,
      0.013,
      0.013,
      0.013,
    ),
  );
  let current,
    key,
    yaw = 0.16,
    drag,
    prev = 0,
    enemy;
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    cam.aspect = w / h;
    const dist = cam.aspect < 0.85 ? (6.4 * 0.85) / cam.aspect : 6.4;
    cam.position.set(0, 2.53, dist);
    cam.lookAt(0, 1.55, 0);
    cam.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(w, h);
    renderer.shadowMap.needsUpdate = true;
  }
  new ResizeObserver(resize).observe(host);
  resize();
  const rotate = (a) => {
    if (performanceState || patrol) return;
    yaw += a;
    renderer.shadowMap.needsUpdate = true;
  };
  host.onpointerdown = (e) => {
    drag = e.clientX;
    host.setPointerCapture(e.pointerId);
  };
  host.onpointermove = (e) => {
    if (drag != null) {
      rotate((e.clientX - drag) * 0.014);
      drag = e.clientX;
    }
  };
  host.onlostpointercapture = () => (drag = null);
  let landing, performanceState, patrol, overview = false;
  const map = document.createElement('button');
  map.className = 'world-map';
  map.type = 'button';
  map.hidden = true;
  host.parentElement.append(map);
  function cameraControls() {
    const exploring = Boolean(performanceState || patrol);
    map.hidden = !exploring;
    map.textContent = overview ? 'Follow hero' : 'View map';
    map.setAttribute('aria-pressed', String(overview));
    host.parentElement.classList.toggle('exploring', exploring);
  }
  map.onclick = () => {
    overview = !overview;
    cameraControls();
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(ms) {
    requestAnimationFrame(frame);
    if (!current || document.hidden || ms - prev < 33) return;
    if (performanceState || patrol) {
      const { seconds, hero } = performanceState || patrol;
      const time = seconds();
      if (time !== null) {
        if (!landing)
          landing = createLanding({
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
          });
        prev = ms;
        landing.render(renderer, cam.aspect, hero, time, still, overview, !performanceState);
        return;
      }
    }
    if (still && !renderer.shadowMap.needsUpdate) return;
    prev = ms;
    const t = still ? 0 : ms * 0.001;
    wheel.rotation.z = t * 0.34;
    current.actor.rotation.y = yaw + Math.sin(t * 0.92) * 0.04;
    current.body.position.y = 0.017 * Math.sin(t * 2.36);
    if (enemy) {
      const pulse = Math.max(0, Math.sin(t * 3.4)) ** 8;
      current.actor.position.x = -0.59 + pulse * 0.26;
      current.actor.rotation.y += 0.79;
      current.actor.rotation.z = -pulse * 0.23;
      enemy.position.x = 0.645 + pulse * 0.085;
      enemy.position.y = 0.24 + 0.057 * Math.abs(Math.sin(t * 3.4));
      enemy.rotation.y = -0.89 + Math.sin(t * 3.4) * 0.147;
      enemy.rotation.z = -pulse * 0.114;
    }
    motes.forEach((a, i) => {
      a.position.y = (i * 33.45 + t * 0.082) % 4.2;
      a.scale.setScalar(0.008 + 0.006 * Math.sin(t * 1.81 + i));
    });
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  return {
    rotate,
    watch(value) {
      if (performanceState && !value) renderer.shadowMap.needsUpdate = true;
      performanceState = value;
      cameraControls();
    },
    show(h, fight, onPatrol = false) {
      if (patrol && !onPatrol) renderer.shadowMap.needsUpdate = true;
      patrol = onPatrol ? { hero: h, seconds: () => performance.now() / 1000 } : null;
      cameraControls();
      const k = [h.kind, h.cloak, h.face, fight?.step, fight?.zone].join();
      if (k === key) return;
      key = k;
      if (current) {
        current.actor.removeFromParent();
        current.actor.traverse((m) => {
          if (!m.isSprite) m.geometry?.dispose();
          if (m.isSprite) m.material.map.dispose();
          m.material?.dispose();
        });
      }
      if (enemy) {
        enemy.removeFromParent();
        enemy.traverse((m) => {
          if (!m.isSprite) m.geometry?.dispose();
          if (m.isSprite) m.material.map.dispose();
          m.material?.dispose();
        });
        enemy = null;
      }
      current = adventurer(scene, h);
      if (fight) {
        enemy = foe(scene, fight.step, fight.zone);
        enemy.scale.setScalar(0.76);
        current.actor.scale.setScalar(0.62);
        yaw = 0.1;
      }
      renderer.shadowMap.needsUpdate = true;
    },
  };
}
