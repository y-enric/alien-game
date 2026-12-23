/* 3D 무대: 배치, 얼굴 칠하기, 클레이 소품 */
const Stage = (() => {
  const {ell, cap, sculpt, material, lin} = CLAY;
  const {tube, ball, mesh} = CHARS;
  let renderer, scene, camera, key, red, counter, trim, wall, deco;
  const D = 30, H = 2 * D * Math.tan(12 * Math.PI / 180);
  const cache = {}, actors = {off: null, me: null}, state = {off: {mood: 'calm', since: 0, turn: 0}, me: {mood: 'calm', since: 0, turn: 0}};
  let pieces = [], painted = null, meltOn = false;
  const ray = new THREE.Raycaster();

  /* ---------- 소품 ---------- */
  const group = (...c) => { const g = new THREE.Group(); if (c.length) g.add(...c); return g; };
  const clay = (parts, color, o = {}) => sculpt(parts, Object.assign({color, cell: .026, lump: .014, mottle: .16}, o));
  function star(color, r, depth){
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++){ const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .52 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
    return mesh(new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3}), color, {roughness: .3});
  }
  /* spots: 제자리 [x, y, z] (캐릭터 기준) */
  const GEAR = {
    leek: {name: '대파 더듬이', spots: [[0, 3.3, .05]], make: () => group(...[-1, 1].map(s => clay([
      cap([s * .26, -.05, 0], [s * .46, .5, 0], .11, .1, {c: 0xf4f1dc}), cap([s * .46, .5, 0], [s * .56, .8, 0], .1, .09, {c: 0xb9d97a}),
      cap([s * .56, .8, 0], [s * .42, 1.22, .06], .08, .035, {c: 0x2f7a34}), cap([s * .56, .8, 0], [s * .86, 1.1, -.04], .08, .035, {c: 0x3d8f3a}), cap([s * .56, .8, 0], [s * .66, 1.26, 0], .07, .03, {c: 0x256b2c})], 0xf4f1dc)))},
    plunger: {name: '뚫어뻥 더듬이', spots: [[0, 3.3, .05]], make: () => group(...[-1, 1].flatMap(s => [
      tube([[s * .24, -.08, 0], [s * .52, .7, 0]], .06, 0xb98a4e, 0),
      clay([cap([s * .53, .72, 0], [s * .6, .96, 0], .26, .1), ell([s * .5, .6, 0], [.3, .13, .3], {cut: true, k: .03})], 0xc8312a, {rough: .35})]))},
    pot: {name: '냄비', spots: [[0, 3.22, 0]], make: () => {
      const steel = {metalness: .8, roughness: .32};
      const body = mesh(new THREE.CylinderGeometry(.6, .72, .55, 40), 0xc9ced6, steel); body.position.y = .18;
      const rim = mesh(new THREE.TorusGeometry(.74, .05, 10, 48), 0xe4e8ee, steel); rim.rotation.x = Math.PI / 2; rim.position.y = -.08;
      const hs = [-1, 1].map(s => { const h = mesh(new THREE.TorusGeometry(.16, .045, 8, 20, Math.PI), 0x26262c); h.rotation.set(Math.PI / 2, 0, -s * Math.PI / 2); h.position.set(s * .72, .1, 0); return h; });
      const g = group(body, rim, ...hs); g.rotation.z = -.14; return g;
    }},
    duck: {name: '목욕 오리', spots: [[0, 3.28, .1]], make: () => group(
      clay([ell([0, .2, 0], [.36, .24, .3]), ell([.14, .52, .06], [.2, .19, .19], {k: .08}), cap([-.28, .22, 0], [-.46, .42, 0], .12, .04)], 0xf7c81e, {rough: .3}),
      clay([ell([.3, .49, .2], [.13, .055, .1])], 0xe8701a, {rough: .3}),
      ball(.032, 0x15100c, [.12, .58, .24]), ball(.032, 0x15100c, [.27, .57, .17]))},
    shades: {name: '별 선글라스', spots: [[0, 2.59, .78]], make: () => {
      const g = group();
      [-1, 1].forEach(s => { const f = star(0xf03c9a, .27, .04); f.position.set(s * .27, 0, 0); const l = star(0x14121c, .16, .03); l.position.set(s * .27, 0, .06); g.add(f, l); g.add(tube([[s * .46, .02, 0], [s * .74, .03, -.55]], .03, 0xf03c9a, 0)); });
      g.add(tube([[-.1, .04, .04], [0, .09, .06], [.1, .04, .04]], .03, 0xf03c9a, 0));
      return g;
    }},
    stache: {name: '콧수염', spots: [[0, 2.24, .76]], make: () => group(...[-1, 1].map(s => clay([
      cap([0, 0, .02], [s * .22, -.05, .02], .08, .1), cap([s * .22, -.05, .02], [s * .42, 0, -.04], .1, .045), cap([s * .42, 0, -.04], [s * .46, .12, -.06], .045, .02, {k: .03})], 0x17100c, {rough: .75})))},
    eye: {name: '세 번째 눈', spots: [[0, 2.85, .66]], make: () => {
      const g = group(clay([ell([0, 0, 0], [.22, .19, .12]), ell([0, 0, .12], [.15, .11, .1], {cut: true, k: .03})], 0x6fae3c));
      g.add(ball(.12, 0xf1eccd, [0, 0, .04], [1, .85, .7], {roughness: .15}), ball(.062, 0x2f7a1c, [0, 0, .12], [1, 1, .35], {roughness: .08}), ball(.03, 0x050503, [0, 0, .14], [1, 1, .35]));
      return g;
    }},
    ears: {name: '뾰족 귀', spots: [[0, 2.52, 0], [-.74, 2.52, 0], [.74, 2.52, 0]], snapX: 0, make: () => group(...[-1, 1].map(s => clay([
      cap([s * .68, -.05, 0], [s * 1.22, .55, -.06], .19, .03), ell([s * .74, -.02, .02], [.17, .22, .12]), ell([s * .84, .08, .15], [.08, .18, .08], {cut: true, k: .05})], 0x7cc23a, {rough: .4})))},
    beard: {name: '촉수 수염', spots: [[0, 2.08, .68]], make: () => {
      const g = group(clay([cap([-.26, .03, 0], [0, .08, .08], .08, .1), cap([0, .08, .08], [.26, .03, 0], .1, .08)], 0x6fae3c, {rough: .35}));
      [-.26, -.13, 0, .13, .26].forEach((x, i) => { const w = i % 2 ? 1 : -1; g.add(tube([[x, .02, .02], [x * 1.5, -.28, .14], [x * 1.4 + w * .1, -.52, .12], [x * 1.9 - w * .04, -.68 + Math.abs(x) * .4, .2]], .07, i % 2 ? 0x80c244 : 0x68a636, .85, {roughness: .35})); });
      return g;
    }},
    foil: {name: '은박 망토', spots: [[0, 1.62, .05]], make: () => {
      const geo = new THREE.CylinderGeometry(.34, 1.45, .75, 56, 10, true), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + CLAY.noise(x * 5, y * 5, z * 5) * .13; p.setXYZ(i, x * n, y + CLAY.noise(x * 7, z * 7, y * 7) * .05, z * n * (z > 0 ? .92 : .7)); }
      geo.computeVertexNormals();
      const m = mesh(geo, 0xdfe3ea, {metalness: .85, roughness: .27, side: THREE.DoubleSide, bumpAmount: 2}); m.position.y = -.2;
      return group(m);
    }},
    glove: {name: '고무장갑', spots: [[-.82, -.14, 1.04], [.82, -.14, 1.04]], make: () => {
      const parts = [ell([0, 0, 0], [.27, .3, .16]), cap([0, -.2, 0], [0, -.5, -.05], .19, .23)];
      [[-.18, .52], [-.06, .64], [.07, .62], [.19, .48]].forEach(([x, y]) => parts.push(cap([x * .9, .14, 0], [x * 1.4, y, .02], .068, .062, {k: .04})));
      parts.push(cap([.2, -.05, 0], [.46, .22, .04], .085, .065, {k: .06}));
      return group(clay(parts, 0xf0701a, {rough: .28, cell: .022}));
    }}
  };

  /* ---------- 장면 ---------- */
  function init(canvas){
    renderer = new THREE.WebGLRenderer({canvas, antialias: true});
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene = new THREE.Scene(); scene.background = lin(0x1b0f3a);
    camera = new THREE.PerspectiveCamera(24, 1, 1, 100); camera.position.z = D;
    scene.add(new THREE.HemisphereLight(lin(0xfff2e0), lin(0x4a3470), 1.05));
    key = new THREE.DirectionalLight(lin(0xffe9c8), 1.65); key.position.set(-7, 11, 13); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0008; key.shadow.normalBias = .06; scene.add(key);
    const rim = new THREE.DirectionalLight(lin(0x66d9ff), .9); rim.position.set(6, 4, -4); scene.add(rim);
    red = new THREE.PointLight(0xff1020, 0, 16, 1.5); scene.add(red);

    counter = mesh(new THREE.BoxGeometry(1, 1, 1), 0x1f8d86); counter.receiveShadow = true; scene.add(counter);
    trim = mesh(new THREE.CylinderGeometry(.5, .5, 1, 20), 0xe8b92c); trim.rotation.z = Math.PI / 2; scene.add(trim);
    // 뒷벽: 창문, 행성, 별, 간판
    wall = mesh(new THREE.PlaneGeometry(60, 40), 0x34225c); wall.position.z = -7; wall.receiveShadow = false; scene.add(wall);
    deco = new THREE.Group(); deco.position.z = -6.6; scene.add(deco);
    const win = x => {
      const g = new THREE.Group();
      g.add(mesh(new THREE.CircleGeometry(2, 48), 0x0a0b24), mesh(new THREE.TorusGeometry(2.1, .26, 14, 56), 0x8f7ab8));
      for (let i = 0; i < 22; i++){ const a = CHARS.rnd() * 6.28, r = CHARS.rnd() * 1.75; g.add(ball(.03 + CHARS.rnd() * .035, 0xfff3b0, [Math.cos(a) * r, Math.sin(a) * r, .05], null, {emissive: lin(0xfff3b0), emissiveIntensity: .8})); }
      g.position.x = x; deco.add(g); return g;
    };
    const w1 = win(0), w2 = win(0);
    w1.add(ball(.75, 0xe0703a, [-.35, .15, .15], [1, 1, .35])); const ring = mesh(new THREE.TorusGeometry(1.1, .09, 10, 48), 0xf0d27a); ring.position.set(-.35, .15, .3); ring.rotation.x = 1.25; w1.add(ring);
    w2.add(ball(.55, 0x49b8d8, [.4, -.3, .15], [1, 1, .35]), ball(.22, 0xb9e07a, [-.6, .65, .15], [1, 1, .4]));
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d'); c.fillStyle = '#ffd93b'; c.fillRect(0, 0, 512, 128); c.strokeStyle = '#231640'; c.lineWidth = 14; c.strokeRect(7, 7, 498, 114);
    c.fillStyle = '#231640'; c.font = '700 66px Jua, "Malgun Gothic", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('은하 입국 심사', 256, 68);
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({map: tex, toneMapped: false})); deco.add(sign);
    deco.userData = {w1, w2, sign};
    resize(); addEventListener('resize', resize);
  }
  function resize(){
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const k = (D + 6.6) / D, W = H * camera.aspect * k, {w1, w2, sign} = deco.userData;
    const s = Math.min(1, camera.aspect * .95);
    w1.position.set(-W * .34, H * .16 * k, 0); w2.position.set(W * .34, H * .12 * k, 0); sign.position.set(0, H * .3 * k, .1);
    w1.scale.setScalar(s); w2.scale.setScalar(s); sign.scale.setScalar(Math.max(.6, s));
    const half = H * camera.aspect / 2 + 2;
    Object.assign(key.shadow.camera, {left: -half, right: half, top: 11, bottom: -11, far: 50}); key.shadow.camera.updateProjectionMatrix();
  }

  /* ---------- 캐릭터 ---------- */
  function build(kind, id){
    const name = kind + ':' + id;
    if (!cache[name]){
      const rig = kind === 'off' ? CHARS.OFFICERS[id]() : CHARS.human(id);
      rig.holder = new THREE.Group(); rig.holder.add(rig.root); rig.holder.visible = false; rig.placed = false; scene.add(rig.holder);
      if (kind === 'me'){
        rig.skin = [rig.paintable[0], rig.neck, ...rig.skins];
        rig.skin.forEach(m => { const c = m.geometry.attributes.color; m.userData.orig = c.array.slice(); m.userData.mask = new Uint8Array(c.count); });
      }
      cache[name] = rig;
    }
    return cache[name];
  }
  const has = (kind, id) => !!cache[kind + ':' + id];
  function set(kind, id){
    const rig = build(kind, id);
    if (actors[kind] && actors[kind] !== rig) actors[kind].holder.visible = false;
    if (kind === 'me' && actors.me !== rig){ clearDisguise(); }
    actors[kind] = rig; state[kind].turn = 0; rig.root.rotation.y = 0;
    return rig;
  }
  const mood = (kind, m) => { state[kind].mood = m; state[kind].since = performance.now() / 1000; };

  /* 화면 위치(픽셀)로 배치 */
  function layout(mode){
    const w = innerWidth, h = innerHeight, tall = w <= h, vw = w / 100, vh = h / 100, min = Math.min;
    if (mode === 'dress' || mode === 'rush') return {off: null, me: tall ? [.5 * w, mode === 'rush' ? 108 : 20 * vh, min(56 * vh, 108 * vw)] : [.5 * w, 100, min(63 * vh, 90 * vw)]};
    if (mode === 'play' || mode === 'end') return tall
      ? {off: [.5 * w, 32 * vh, min(46 * vh, 100 * vw)], me: [w - 16 * vw - 4, 150, min(21 * vh, 36 * vw)]}
      : {off: [.5 * w, 140, min(66 * vh, 90 * vw)], me: [w - min(17 * vh, 17 * vw) - 8, 128, min(36 * vh, 36 * vw)]};
    return tall
      ? {off: [.29 * w, 27 * vh, min(36 * vh, 56 * vw)], me: [.73 * w, 17 * vh, min(32 * vh, 50 * vw)]}
      : {off: [.27 * w, 15 * vh, min(60 * vh, 46 * vw)], me: [.73 * w, 15 * vh, min(54 * vh, 42 * vw)]};
  }
  function place(rig, spot, z, dt){
    if (!rig) return;
    rig.holder.visible = !!spot;
    if (!spot){ rig.placed = false; return; }
    const u = H / innerHeight, f = (D - z) / D;
    const s = spot[2] * u / 4.5 * f, x = (spot[0] - innerWidth / 2) * u * f, y = (-H / 2 + spot[1] * u) * f + .45 * s;
    const k = rig.placed ? Math.min(1, dt * 9) : 1; rig.placed = true;
    rig.holder.position.x += (x - rig.holder.position.x) * k; rig.holder.position.y += (y - rig.holder.position.y) * k; rig.holder.position.z = z;
    rig.holder.scale.setScalar(rig.holder.scale.x + (s - rig.holder.scale.x) * k);
  }

  function update(now, dt, {mode, offTalk, meTalk, sweating, heat}){
    const t = now / 1000, spots = layout(mode);
    place(actors.off, spots.off, 0, dt); place(actors.me, spots.me, mode === 'dress' || mode === 'rush' ? 0 : 3, dt);
    ['off', 'me'].forEach(kind => {
      const rig = actors[kind]; if (!rig || !rig.holder.visible) return;
      const st = state[kind], age = t - st.since, m = st.mood, talking = kind === 'off' ? offTalk : meTalk;
      if (kind === 'me') rig.sweating = sweating || m === 'nervous' || m === 'cry';
      rig.update(t, dt, {talking, mood: m});
      const r = rig.root; r.position.set(0, 0, 0); r.scale.set(1, 1, 1);
      const breathe = Math.sin(t * 2) * .006; r.scale.y = 1 + breathe; r.scale.x = 1 - breathe;
      if (m === 'angry' || m === 'nervous') r.position.x = Math.sin(t * 45) * (m === 'angry' ? .05 : .025);
      if (m === 'happy' && age < 1) r.position.y = Math.abs(Math.sin(age * 9)) * .3 * (1 - age);
      if (m === 'shock' && age < .6){ const p = Math.sin(age / .6 * Math.PI); r.scale.set(1 + p * .14, 1 + p * .18, 1 + p * .14); }
      if (m === 'cry') r.position.y = -Math.abs(Math.sin(t * 5)) * .07;
      r.rotation.y += (st.turn - r.rotation.y) * Math.min(1, dt * 12);
    });
    pieces.forEach(p => {
      const goal = p.falling ? -1.2 : p.y, o = p.obj;
      o.position.y += (goal - o.position.y - (p.falling ? 0 : 0)) * Math.min(1, dt * (p.falling ? 7 : 14));
      o.rotation.z += ((p.falling ? 2.2 : p.tilt) - o.rotation.z) * Math.min(1, dt * 8);
    });
    deco.userData.sign.visible = mode !== 'title' && mode !== 'cards';
    const o = actors.off, shown = o && spots.off;
    counter.visible = trim.visible = !!shown;
    if (shown){
      const s = o.holder.scale.x, top = o.holder.position.y - .34 * s, W = H * camera.aspect * 1.15, tall = H;
      counter.scale.set(W, tall, .9 * s); counter.position.set(0, top - tall / 2, .95 * s);
      trim.scale.set(.18 * s, W, .18 * s); trim.position.set(0, top, 1.42 * s);
      red.position.set(o.holder.position.x - 2.5, o.holder.position.y + 3 * s, 4);
    }
    red.intensity = shown ? heat * 3.2 : 0;
    renderer.render(scene, camera);
  }

  /* ---------- 칠하기 ---------- */
  function cast(x, y, objects){
    ray.setFromCamera({x: x / innerWidth * 2 - 1, y: -(y / innerHeight) * 2 + 1}, camera);
    return ray.intersectObjects(objects, true)[0];
  }
  const green = lin(0x4cc433);
  function showPaint(m, strength){
    const c = m.geometry.attributes.color, a = c.array, o = m.userData.orig, mask = m.userData.mask;
    for (let i = 0; i < c.count; i++){
      const k = mask[i] / 255 * strength, n = i * 3, shade = .85 + (o[n] + o[n + 1]) * .2;
      a[n] = o[n] + (green.r * shade - o[n]) * k; a[n + 1] = o[n + 1] + (green.g * shade - o[n + 1]) * k; a[n + 2] = o[n + 2] + (green.b * shade - o[n + 2]) * k;
    }
    c.needsUpdate = true;
  }
  function tintLids(){
    const rig = actors.me, k = Math.min(1, coverage() * 1.4);
    rig.eyes.forEach(e => { const mat = e.lid.material; mat.userData.orig = mat.userData.orig || mat.color.clone(); mat.color.copy(mat.userData.orig).lerp(green, meltOn ? k * .25 : k); });
  }
  function paintAt(x, y){
    const rig = actors.me; if (!rig) return false;
    scene.updateMatrixWorld();
    const hit = cast(x, y, rig.skin); if (!hit) return false;
    const m = hit.object, p = m.worldToLocal(hit.point.clone()), pos = m.geometry.attributes.position, mask = m.userData.mask, R = .22;
    for (let i = 0; i < pos.count; i++){
      const d = Math.hypot(pos.getX(i) - p.x, pos.getY(i) - p.y, pos.getZ(i) - p.z);
      if (d < R) mask[i] = Math.max(mask[i], Math.min(255, (1 - d / R) * 700));
    }
    showPaint(m, 1); tintLids();
    return true;
  }
  function coverage(){
    const rig = actors.me; if (!rig) return 0;
    const m = rig.paintable[0], pos = m.geometry.attributes.position, mask = m.userData.mask;
    let all = 0, hit = 0;
    for (let i = 0; i < pos.count; i++){
      if (pos.getZ(i) < .3 || Math.abs(pos.getX(i)) > .55 || pos.getY(i) > .35 || pos.getY(i) < -.62) continue;
      all++; if (mask[i] > 100) hit++;
    }
    return all ? Math.min(1, hit / all) : 0;
  }
  function melt(on){
    meltOn = on; if (!actors.me) return;
    actors.me.skin.forEach(m => showPaint(m, on ? .2 : 1)); tintLids();
  }

  /* ---------- 소품 붙이기 ---------- */
  const MAX = 6;
  function placeName(x, y){
    if (Math.abs(x) > 1.05) return y < .5 ? '손 쪽' : y < 1.8 ? '어깨' : '허공';
    return y > 3.05 ? '머리 위' : y > 2.75 ? '이마' : y > 2.42 ? '눈' : y > 2.22 ? '코' : y > 1.98 ? '입가' : y > 1.72 ? '턱' : y > .55 ? '가슴' : '배';
  }
  const near = (key, x, y) => GEAR[key].spots.find(([sx, sy]) => Math.hypot(x - sx, y - sy) < .5);
  /* 화면 좌표를 캐릭터 기준 좌표로. 몸에 안 닿으면 몸 앞 평면 */
  function toBody(cx, cy){
    const rig = actors.me;
    scene.updateMatrixWorld();
    const hit = cast(cx, cy, [rig.root]);
    let point = hit && hit.point;
    if (!point){
      const z = rig.holder.position.z + rig.holder.scale.x * .6;
      point = ray.ray.at((z - camera.position.z) / ray.ray.direction.z, new THREE.Vector3());
    }
    return rig.root.worldToLocal(point.clone());
  }
  function addPiece(key, cx, cy){
    const rig = actors.me; if (!rig) return false;
    const gear = GEAR[key];
    let x, y, z, spot;
    if (cx === null){ // 톡 누르면 대충 날아가 붙는다
      const base = gear.spots[Math.floor(Math.random() * gear.spots.length)];
      x = base[0] + (Math.random() - .5) * 1.1; y = base[1] + (Math.random() - .5) * .75; z = base[2]; spot = near(key, x, y);
    } else {
      const p = toBody(cx, cy);
      if (Math.abs(p.x) > 2.2 || p.y > 4.5 || p.y < -.9) return false;
      x = p.x; y = p.y; z = p.z + .04; spot = near(key, x, y);
    }
    if (spot){ x = gear.snapX !== undefined ? gear.snapX : spot[0]; y = spot[1]; z = spot[2]; }
    if (pieces.length >= MAX){ const old = pieces.shift(); old.obj.parent.remove(old.obj); }
    const obj = gear.make(), tilt = spot ? 0 : (Math.random() - .5) * .7;
    obj.position.set(x, y + .5, z); obj.rotation.z = tilt; rig.root.add(obj);
    pieces.push({key, x, y, tilt, right: !!spot, where: placeName(x, y), obj, falling: false});
    return true;
  }
  const list = () => pieces.map(p => ({key: p.key, name: GEAR[p.key].name, right: p.right, where: p.where}));
  function fall(on){
    pieces.forEach(p => p.falling = false);
    if (on && pieces.length) pieces[Math.floor(Math.random() * pieces.length)].falling = true;
  }
  function clearDisguise(){
    pieces.forEach(p => p.obj.parent && p.obj.parent.remove(p.obj)); pieces = []; meltOn = false;
    if (!actors.me) return;
    actors.me.skin.forEach(m => { m.userData.mask.fill(0); showPaint(m, 1); }); tintLids();
  }

  /* 트레이에 쓸 소품 그림 */
  function icons(){
    const cv = document.createElement('canvas'), r = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true});
    r.setSize(144, 144, false); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping;
    const s = new THREE.Scene(); s.add(new THREE.HemisphereLight(lin(0xfff2e0), lin(0x6a5490), 1.3));
    const l = new THREE.DirectionalLight(0xffffff, 1.4); l.position.set(-3, 5, 6); s.add(l);
    const cam = new THREE.PerspectiveCamera(24, 1, .1, 100), out = {};
    Object.entries(GEAR).forEach(([key, g]) => {
      const o = g.make(); s.add(o); o.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(o), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      const d = Math.max(size.x, size.y) / 2 / Math.tan(12 * Math.PI / 180) * 1.12 + size.z / 2;
      cam.position.set(mid.x, mid.y + d * .12, mid.z + d); cam.lookAt(mid);
      r.render(s, cam); out[key] = cv.toDataURL(); s.remove(o);
    });
    r.dispose(); r.forceContextLoss();
    return out;
  }

  const turn = (kind, v) => { state[kind].turn = Math.max(-1.1, Math.min(1.1, v)); };
  const getTurn = kind => state[kind].turn;
  return {renderer: () => renderer, GEAR, init, build, has, set, mood, update, paintAt, coverage, melt, addPiece, list, fall, clearDisguise, icons, turn, getTurn};
})();
