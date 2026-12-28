import { beat } from './landing.js';

const pi = Math.PI;
const clamp = (t) => Math.min(1, Math.max(0, t));
function ease(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}
const bump = (t, start, end) => Math.sin(pi * clamp((t - start) / (end - start)));

// A fixed isometric world shared by the quest, replay and patrols.
export function createLanding({
  T, illustrate, fir,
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
    camera = new T.OrthographicCamera(-5,5,5,-5,.1,120);
  scene.background = new T.Color('#ffbc9a');
  
  const sun = new T.DirectionalLight('#ffdeb5', 2.12);
  sun.position.set(-18,24,1);
  sun.target.position.set(-9,0,-5);
  scene.add(sun.target);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:55});
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00035;
  sun.shadow.normalBias=.023;
  let shadowReady=false;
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
    fir(g,x,y,z,h,pi/4);
  }
  // Both the paving and the actors use this one measured route.
  const path = new T.CatmullRomCurve3([
    [-18,-10],[-16,-9],[-16,-5],[-14,-3],[-12,-3],[-10,-3],[-8,-3],
    [-6,-4],[-4.8,-3.4],[-5,-.6],[-4,0],[-2.8,0],[-.84,0]
  ].map(([x,z]) => new T.Vector3(x,0,z)));
  function shore(left,right,back,front) {
    const x=(left+right)/2, z=(back+front)/2;
    box(g,'#8c6451',x,-.52,z,right-left,.84,front-back);
    box(g,'#b2d867',x,-.088,z,right-left,.15,front-back);
    for(let i=0;i<right-left;i++)
      gem(g,'#698c44',left+rand()*(right-left),-.22,front,.54,.21,.43);
  }
  shore(-52,-11.7,-40,30);
  shore(-8.3,-2.53,-40,14);
  shore(-2.53,38,-40,-9.7);
  shore(-2.53,38,7,30);
  box(g,'#37bbc3',0,-.48,0,120,.22,120);
  for(let i=0;i<620;i++)
    box(g,pick(['#a4e3ce','#59c6c7','#46b5bf']),rand()*32-15,-.36,rand()*31-19,.12+rand()*.85,.01,.052);
  const samples=path.getSpacedPoints(148);
  const distance=(x,z)=>Math.min(...samples.map(p=>Math.hypot(p.x-x,p.z-z)));
  for(let i=0;i<samples.length-1;i++){
    const a=samples[i],b=samples[i+1];
    if(a.x>-2.54||Math.abs(a.x+10)<1.82)continue;
    const yaw=Math.atan2(b.x-a.x,b.z-a.z);
    box(g,'#ffce83',a.x,-.021,a.z,1.58,.05,.41,0,yaw);
    for(const d of [-1,1]){
      const offset=.83+rand()*.21;
      const x=a.x+Math.cos(yaw)*d*offset,z=a.z-Math.sin(yaw)*d*offset;
      gem(g,pick(['#99ba50','#82ac48','#b8cd68']),x,.017,z,.16,.112,.17);
      if(rand()<.29)gem(g,pick(['#fbe391','#ff9578','#fff2cb']),x,.15,z,.082,.081,.069);
    }
    if(i%2===0)cyl(g,'#c48e58',a.x+rand()*.74-.37,.006,a.z,.091,.12,.008,6);
  }
  for(let i=0;i<16;i++){
    const x=-11.88+.25*i;
    box(g,i%2?'#aa6240':'#c87c50',x,-.069,-3,.242,.15,1.98);
    for(const d of [-1,1])if(i%3===0){
      cyl(g,wood,x,.089,-3+d*.91,.072,.075,1.05);
      cyl(g,gold,x,.61,-3+d*.91,.084,.084,.07);
    }
  }
  for(const z of [-3.91,-2.09])box(g,wood,-10,.44,z,3.8,.083,.08);
  for(const [x,z] of [[-17,-8],[-12.11,-4.09],[-7.91,-4.15],[-3.74,-1.72]]){
    cyl(g,wood,x,.72,z,.06,.077,1.54);
    lantern(g,x,1.73,z,.9);
  }
  const homes=[[-18,-12,1.32],[-19.2,-7,1],[-13.44,-8.7,1.12],[-18.3,-2.4,.91],[-14.1,-5.72,.9],[-14.8,2.3,1.07],[-6.14,-7.28,1.03],[-.45,-11.54,1.17],[4,-12,1]];
  for(const [i,[x,z,scale]] of homes.entries()){
    const cottage = group(g, x, 0, z);
    cottage.rotation.y = rand() * 0.5 - 0.25;
    cottage.scale.setScalar(scale);
    box(cottage, ['#ffd798', '#ffdca9', '#ffbc79'][i % 3], 0, 0.625, 0, 2.34, 1.25, 1.6);
    box(cottage, wood, 0, 0.53, 0.827, 0.394, 1.07, 0.083);
    box(cottage, wood, 0, 1.205, 0.824, 2.32, 0.112, 0.091);
    for (const d of [-1, 1]) box(cottage, wood, d * 1.08, 0.688, 0.866, 0.114, 1.4, 0.125);
    box(cottage, amber, 0, 1.133, 0.899, 0.112, 0.129, 0.07);
    cyl(
      cottage,
      ['#e25346', '#587cb0', '#e56a34'][i % 3],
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
    // Folded courses of shingles and a gold ridge cap.
    for(let row=0;row<4;row++){
      const r=1.504-row*.34;
      cyl(cottage,['#ff8f63','#87bcd1','#ffb34e'][i%3],0,1.64+row*.27,0,r-.075,r,.056,4,0,pi/4);
    }
    gem(cottage,gold,0,2.74,0,.115,.17,.115);
    box(cottage, wood, 1.17, .75, 0, .106, .68, .7);
    for(const d of [-1,1])
      box(cottage,amber,1.23,.75,d*.147,.04,.49,.217);
    box(cottage, wood, 0.62, 2.22, 0, 0.29, 1.08, 0.36);
    for (const d of [-1, 1]) {
      box(cottage, wood, d * 0.53, 0.77, 0.806, 0.59, 0.68, 0.09);
      for (const k of [-1, 1])
        box(cottage, amber, d * 0.53 + k * 0.126, 0.77, 0.867, 0.209, 0.51, 0.035);
    }
    for (let d of [-1, 1]) glow(cottage, d * 0.55, 0.78, 0.94, 0.927);
  }
  for(let i=0;i<545;i++){
    const x=-29+rand()*35,z=-21+rand()*29;
    if(Math.abs(x+10)<2||x>-2.95&&z>-10||distance(x,z)<1.72||homes.some(([hx,hz])=>Math.hypot(hx-x,hz-z)<1.87))continue;
    const front=distance(x-.91,z-.91)<2;
    if(!front&&rand()<.4)pine(x,0,z,1+rand()*1.24);
    else{
      gem(g,pick(['#599745','#6da442','#a5bf49','#588e41']),x,.122,z,.41,.27,.396);
      if(i%3===1)for(const k of [-1,0,1])gem(g,'#ffe693',x+k*.13,.35,z+rand()*.2,.069,.086,.08);
    }
  }
  for(let i=0;i<100;i++){
    const x=pick([-11.75,-8.24,-2.6]),z=rand()*18-12;
    if(distance(x,z)<1.2)continue;
    gem(g,pick(['#849085','#588040','#88996a']),x,-.19,z,.31,.33,.32);
  }
  // Well in the village square and a working mill at the bend.
  cyl(g,'#928275',-18,.29,-4.62,.71,.8,.6,10);
  cyl(g,'#366677',-18,.599,-4.62,.53,.53,.04,10);
  for(let i=0;i<10;i++){
    const a=i*pi/5;
    box(g,'#c9b89a',-18+.604*Math.cos(a),.68,-4.62+.604*Math.sin(a),.239,.21,.34,0,-a);
  }
  cyl(g,'#f9ddac',-6.98,1.15,-.12,.617,.93,2.32,12);
  cyl(g,'#a94429',-6.98,2.72,-.12,.08,1.01,1.08,12);
  const sails=group(scene,-6.98,1.85,.85);
  for(let j=0;j<4;j++){
    const arm=group(sails);
    arm.rotation.z=j*pi/2;
    box(arm,wood,0,.69,0,.078,1.42,.067);
    box(arm,'#ffe6b3',.17,.937,0,.284,.905,.042);
  }
  gem(sails,wood,0,0,.04,.184,.18,.147);
  bake(sails);
  for (let i = 0; i < 19; i++) {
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
  const marker=shape(scene,new T.OctahedronGeometry(.46),light('#fff479'),0,2,0);
  marker.scale.y=1.6;
  const heroShade = shadow(),
    ratShade = shadow();
  let who,
    avatar,
    last = -1,
    lastAspect,lastMode;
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
    avatar.actor.scale.setScalar(.618);avatar.actor.traverse(m=>m.castShadow=false);
    core.color.set(['#82ffae', '#fff6ae', '#ffbb5e', '#65eafa', '#deff89', '#ff9164'][h.kind]);
    last = -1;
  }
  function render(renderer, aspect, h, seconds, still, overview, patrol) {
    getHero(h);
    const time = still ? Math.floor(seconds) : seconds;
    const mode=String(overview)+patrol;
    if(time===last&&aspect===lastAspect&&mode===lastMode)return;
    lastMode=mode;
    last = time;
    lastAspect = aspect;
    const lap=time%50,back=patrol&&lap>25;
    const {t,local,wave,attack,phase}=beat(patrol?(back?50-lap:lap):time);
    const battle=phase==='fight',finishing=t>=114;
    const u=Math.min(1,t/25);
    const point=path.getPointAt(u);
    const tangent=path.getTangentAt(u);
    const heading=Math.atan2(tangent.x,tangent.z);
    const stride=still?0:Math.sin(time*7.85);
    const focus=patrol?0:ease((t-20)/10);
    const span=overview?Math.max(22,29/aspect):Math.max(8.95-2.35*focus,(9-2.4*focus)/aspect);
    const track=overview?-9:point.x*(1-focus)+.06*focus;
    const z=overview?-4.3:point.z;
    camera.left=-span*aspect/2;
    camera.right=-camera.left;
    camera.top=span/2;
    camera.bottom=-span/2;
    camera.updateProjectionMatrix();
    camera.position.set(track+23,23.45,z+23);
    camera.lookAt(track,.45,z);
    if(!shadowReady){
      renderer.shadowMap.needsUpdate=true;
      shadowReady=true;
      for(const child of scene.children)if(child!==g)child.traverse(m=>m.castShadow=false);
    }
    sails.rotation.z=time*.49;
    const heroX=point.x;
    const strike = local - attack;
    const melee = h.kind === 1 || h.kind === 5;
    const raise = bump(t, 25, 32);
    const dash = battle ? bump(strike, -0.87, 0.51) : 0;
    const wind = battle ? bump(strike, -1.35, -0.52) : 0;
    const recoil = battle ? bump(strike, 0, 0.45) : 0;
    const { actor, legs, body, arms, cape } = avatar;
    const walk=patrol?1:1-ease(t-24);
    const win = finishing ? bump(t, 116.8, 118.05) : 0;
    actor.position.set(
      heroX + dash * (melee ? 0.94 : 0.19),
      0.015 + 0.061 * Math.abs(stride) * walk + 0.32 * win,
      point.z,
    );
    actor.rotation.y =
      heading+(back?pi:0)-(patrol?0:.24*ease((t-25)/3)+.61*ease((t-115)/2)) + 0.06 * walk * stride;
    actor.rotation.x = walk * 0.11 + dash * 0.133 - wind * 0.1;
    body.position.y = 0.013 * Math.sin(t * 3.4);
    legs[0].rotation.x = 0.59 * walk * stride - 0.34 * dash;
    legs[1].rotation.x = -legs[0].rotation.x;
    arms[0].rotation.x =
      -0.22 * stride * walk - 0.49 * wind + (melee ? 1.29 : 0.56) * dash - 0.42 * win;
    arms[1].rotation.x = 0.44 * stride * walk - 2.47 * raise - 2.61 * win - 0.78 * dash;
    cape.rotation.x = 0.28 + (0.54 + 0.14 * stride) * walk;
    marker.position.set(actor.position.x,2.28+Math.sin(time*3)*.064,point.z);
    marker.visible=overview;
    marker.rotation.y=time;
    heroShade.position.x = actor.position.x;heroShade.position.z=point.z;
    heroShade.scale.set(0.42, 0.24, 1);
    beacon.visible = t >= 30 || patrol;
    fire.intensity = 3.5 + Math.sin(t * 6) * 0.32;
    const approach = patrol?1:ease((t - 31) / 83);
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
        -10 + Math.sin(time * 0.06 + i * 8.94) * 11,
        0.19 + ((i * 0.734 + t * 0.128) % 3.7),
        1 - (i % 12),
      );
      m.scale.setScalar(0.014 + 0.009 * Math.sin(t * 2 + i));
    });
    water.forEach((m, i) => {
      m.position.x = ((i * 3.312 + time * 0.17) % 10) - 2;
      m.position.z = i % 3 ? -2.1 - ((i * 0.421) % 6) : 1.7 + (i % 9) * 0.32;
      m.scale.x = 1.17 + Math.sin(i + t * 1.84);
    });
    illustrate(scene, camera);
  }
  return { render };
}
