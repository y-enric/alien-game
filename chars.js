/* 클레이 캐릭터 공통 부품과 심사관 5명, 사람 주인공 2명 (두꺼비는 toad.js) */
const CHARS = (() => {
  const {ell, cap, sculpt, material, lin} = CLAY;
  let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const V = (a) => new THREE.Vector3(...a);
  const mesh = (geo, color, o = {}) => { const m = new THREE.Mesh(geo, material(Object.assign({color: lin(color)}, o))); m.castShadow = true; return m; };
  const ball = (r, color, pos, scale, o) => { const m = mesh(new THREE.SphereGeometry(r, 24, 18), color, o); if (pos) m.position.set(...pos); if (scale) m.scale.set(...scale); return m; };
  const tube = (pts, r, color, taper = .8, o) => { // 끝이 가늘어지는 찰흙 가닥
    const curve = new THREE.CatmullRomCurve3(pts.map(V)), seg = 24, g = new THREE.TubeGeometry(curve, seg, r, 8), p = g.attributes.position;
    for (let i = 0; i <= seg; i++){ const c = curve.getPointAt(i / seg), k = 1 - taper * Math.pow(i / seg, 1.6);
      for (let j = 0; j <= 8; j++){ const n = i * 9 + j; p.setXYZ(n, c.x + (p.getX(n) - c.x) * k, c.y + (p.getY(n) - c.y) * k, c.z + (p.getZ(n) - c.z) * k); } }
    g.computeVertexNormals();
    return mesh(g, color, o);
  };

  function eye(parent, [x, y, z], r, o = {}){
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshStandardMaterial({color: lin(o.white ?? 0xefe8d2), roughness: .16})));
    const look = new THREE.Group(); g.add(look);
    const disc = (rr, col, depth) => { const d = new THREE.Mesh(new THREE.SphereGeometry(rr, 20, 16), new THREE.MeshStandardMaterial({color: lin(col), roughness: .08})); d.scale.z = .35; d.position.z = depth; look.add(d); };
    disc(r * (o.iris ?? .46), o.irisColor ?? 0x5a3416, r * .87); disc(r * (o.iris ?? .46) * .52, 0x0a0604, r * .96);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(r * .09, 8, 8), new THREE.MeshBasicMaterial({color: 0xffffff})); glint.position.set(r * .22, r * .22, r * 1.03); g.add(glint);
    for (let v = 0; v < (o.veins ?? 0); v++){
      const a = rnd() * 6.28, pts = [];
      for (let s = 0; s < 4; s++){ const t = 1.25 - s * .2, aa = a + (rnd() - .5) * .25; pts.push(V([Math.cos(aa) * Math.sin(t), Math.sin(aa) * Math.sin(t), Math.cos(t)]).multiplyScalar(r * 1.004)); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, r * .012, 4), new THREE.MeshStandardMaterial({color: lin(0xa82a1e)})));
    }
    const lidMat = material({color: lin(o.lid), side: THREE.DoubleSide});
    const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.1, 28, 14, 0, 6.29, 0, Math.PI * .5), lidMat); g.add(lid);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.1, r * .08, 8, 28, Math.PI), lidMat); rim.rotation.x = Math.PI / 2; lid.add(rim);
    const low = new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 28, 10, 0, 6.29, Math.PI * .72, Math.PI * .28), lidMat); low.rotation.x = -.3; g.add(low);
    return {g, look, lid, base: o.droop ?? -.35};
  }

  /* 표정과 입 움직임. s: {head, headY, jaw, jawY, drop, tilt, eyes, brows, extra} */
  function rig(root, s){
    let open = 0, blink = 0, nextBlink = 2, gaze = [0, 0], nextGaze = 1;
    const jx = s.jaw ? s.jaw.position.y : 0;
    return {
      root, head: s.head, eyes: s.eyes || [], skins: s.skins || [],
      update(t, dt, {talking = false, mood = 'calm'} = {}){
        const k = r => Math.min(1, dt * r), shout = mood === 'angry' || mood === 'shock';
        const want = talking ? .25 + Math.abs(Math.sin(t * 13)) * .75 : (mood === 'shock' ? 1 : mood === 'cry' ? .35 : 0);
        open += (want - open) * k(18);
        if (s.jaw){ s.jaw.rotation.x = open * (s.swing ?? .2); s.jaw.position.y = jx - open * (s.drop ?? .13); }
        if (s.hole) s.hole.scale.y = s.hole.userData.y * (1 + open * (s.stretch ?? 0));
        nextBlink -= dt; if (nextBlink < 0){ blink = .2; nextBlink = 1.5 + Math.random() * 3; }
        blink = Math.max(0, blink - dt);
        nextGaze -= dt; if (nextGaze < 0){ gaze = [(Math.random() - .5) * .55, (Math.random() - .5) * .3]; nextGaze = .6 + Math.random() * 1.8; }
        (s.eyes || []).forEach((e, i) => {
          const lid = blink > 0 ? 1.55 : shout ? -.85 : mood === 'happy' ? .55 : e.base + (i % 2) * .05;
          e.lid.rotation.x += (lid - e.lid.rotation.x) * k(24);
          e.look.rotation.y += ((shout ? 0 : gaze[0]) - e.look.rotation.y) * k(14);
          e.look.rotation.x += (gaze[1] - e.look.rotation.x) * k(14);
          e.g.scale.setScalar(mood === 'shock' ? 1.2 : 1);
        });
        (s.brows || []).forEach(b => { const tilt = mood === 'angry' ? .45 : mood === 'cry' || mood === 'nervous' ? -.38 : .04; b.rotation.z += (b.userData.side * tilt - b.rotation.z) * k(10); });
        if (s.head){
          s.head.rotation.z = Math.sin(t * .9) * .03 + (talking ? Math.sin(t * 7) * .025 : 0) + (mood === 'nervous' ? Math.sin(t * 30) * .02 : 0);
          s.head.rotation.y = Math.sin(t * .55) * .07;
          s.head.position.y = s.headY + Math.sin(t * 1.6) * .015;
        }
        if (s.extra) s.extra(t, dt, open, mood, talking);
      }
    };
  }

  /* 상체: 옷깃, 넥타이, 팔, 손 */
  function body(root, o){
    const w = o.width ?? 1;
    root.add(sculpt([
      ell([0, .75, 0], [1.3 * w, .95, .78], {k: .35}), ell([0, .1, 0], [1.15 * w, .8, .72], {k: .35}),
      cap([-.9 * w, 1.2, 0], [-1.5 * w, .35, .1], .36, .26, {k: .22}), cap([.9 * w, 1.2, 0], [1.5 * w, .35, .1], .36, .26, {k: .22}),
      cap([-1.5 * w, .35, .1], [-.95 * w, -.12, .78], .26, .2, {k: .12}), cap([1.5 * w, .35, .1], [.95 * w, -.12, .78], .26, .2, {k: .12}),
      ell([0, 1.72, .7], [o.vee ?? .38, .6, .34], {cut: true, k: .08})
    ], {color: o.coat, cell: .038, lump: .018, mottle: .1, rough: o.rough ?? .8}));
    if (o.shirt !== undefined) root.add(sculpt([ell([0, 1.18, .45], [.46, .52, .3])], {color: o.shirt, cell: .03, lump: .01, mottle: .06}));
    if (o.lapel !== undefined) [-1, 1].forEach(s => root.add(sculpt([cap([s * .42, 1.52, .58], [s * .08, .72, .8], .075, .045, {k: .15}), cap([s * .46, 1.46, .6], [s * .5, 1.14, .72], .09, .075, {k: .16}), cap([s * .5, 1.14, .72], [s * .1, .74, .8], .07, .045, {k: .15})], {color: o.lapel, cell: .024, lump: .009, mottle: .08})));
    if (o.tie !== undefined){
      const x = o.crooked ? .22 : .06;
      root.add(sculpt([ell([0, 1.3, .78], [.12, .1, .09])], {color: o.tie, cell: .02, lump: .008}));
      root.add(sculpt([cap([0, 1.24, .79], [x, .75, .86], .06, .13, {k: .04}), cap([x, .75, .86], [x, .6, .86], .11, .02)], {color: o.tie, cell: .02, lump: .012}));
    }
    (o.buttons || []).forEach(([x, y]) => { const b = ball(.085, o.buttonColor ?? 0xd9a825, [x, y, .78], [1, 1, .5], {roughness: .38, metalness: .4}); root.add(b); });
    if (o.hand !== undefined) [-1, 1].forEach(s => {
      const c = .84 * w + .02, parts = [ell([s * c, -.15, .9], [.22, .14, .2], {k: .12})];
      [-.16, 0, .16].forEach((dx, i) => { const x = s * c + dx, tip = [x - s * .06, -.28 - (i === 1 ? .05 : 0), 1.2]; parts.push(cap([x, -.13, .95], tip, .068, .048, {k: .06})); parts.push(ell(tip, [.075, .07, .08], {k: .04, c: o.tip})); });
      const h = sculpt(parts, {color: o.hand, cell: .022, lump: .016, mottle: .25}); root.add(h); (o.skins || []).push(h);
    });
  }

  const teethRow = (parent, y, z, width, n, size, color = 0xe8dc9a, curve = .06) => {
    for (let i = 0; i < n; i++){
      const u = n > 1 ? i / (n - 1) - .5 : 0, x = u * width, t = sculpt([cap([x, y, z - u * u * curve * 4], [x, y - size * (1.2 + rnd() * .8), z - u * u * curve * 4], size, size * .7)], {color, cell: .014, lump: .006, mottle: .12, rough: .4});
      parent.add(t);
    }
  };
  const mouthHole = (parent, pos, scale) => { const m = ball(1, 0x3a0f12, pos, scale, {roughness: .9}); m.userData.y = scale[1]; parent.add(m); return m; };
  const group = (parent, y = 0) => { const g = new THREE.Group(); g.position.y = y; parent.add(g); return g; };

  /* ---------- 목 긴 MZ ---------- */
  function mz(){
    const root = new THREE.Group(), skins = [], SKIN = 0xb78fb5, DARK = 0x7d4f86;
    body(root, {coat: 0x2a3c66, shirt: 0xcfd4dc, lapel: 0x34497a, tie: 0x1d2a48, hand: SKIN, tip: 0xd9a8c0, skins, width: .95});
    const neck = [cap([0, 1.2, .1], [.04, 2.1, .2], .36, .25, {k: .1}), cap([.04, 2.1, .2], [-.02, 3.0, .2], .25, .24, {k: .1})];
    for (let i = 0; i < 8; i++) neck.push(ell([.01, 1.42 + i * .19, .18 + (i > 3 ? .02 : 0)], [.34 - i * .012, .075, .32 - i * .01], {k: .07, c: i % 2 ? DARK : undefined}));
    const n = sculpt(neck, {color: SKIN, cell: .028, lump: .022, mottle: .28}); root.add(n); skins.push(n);
    const head = group(root, 3.38);
    const parts = [ell([0, -.05, .12], [.55, .52, .45], {k: .2}), ell([0, .24, .15], [.92, .27, .36], {k: .26}), ell([0, -.4, .2], [.36, .24, .32], {k: .2}),
      ell([-.07, -.04, .6], [.035, .06, .08], {cut: true, k: .03}), ell([.07, -.04, .6], [.035, .06, .08], {cut: true, k: .03}), ell([0, -.34, .54], [.3, .17, .24], {cut: true, k: .07})];
    const xs = [-.7, -.35, 0, .35, .7];
    xs.forEach(x => { parts.push(ell([x, .3, .36], [.21, .2, .2], {k: .08, c: 0xc98aa6})); parts.push(ell([x, .3, .56], [.13, .13, .12], {cut: true, k: .04})); });
    for (let i = 0; i < 26; i++){ const a = rnd() * 6.28, h = rnd() - .5; parts.push(ell([Math.cos(a) * .5, h * .7 - .05, Math.sin(a) * .4 + .1], [.045, .045, .045], {k: .03, c: DARK})); }
    const h = sculpt(parts, {color: SKIN, cell: .024, lump: .018, mottle: .26}); head.add(h); skins.push(h);
    const eyes = xs.map((x, i) => eye(head, [x, .3, .49], .13 + (i === 2 ? .015 : 0), {lid: 0xa8749f, irisColor: 0x5d7a1c, veins: 3, droop: -.15}));
    const hole = mouthHole(head, [0, -.34, .4], [.28, .1, .14]);
    teethRow(head, -.25, .53, .34, 5, .03);
    const jaw = group(head, 0);
    jaw.add(sculpt([cap([-.28, -.42, .42], [0, -.46, .58], .055, .07), cap([0, -.46, .58], [.28, -.42, .42], .07, .055), ell([0, -.56, .3], [.28, .13, .24], {k: .12})], {color: 0xb1688a, cell: .02, lump: .012, mottle: .2}));
    [-1, 1].forEach(s => { head.add(ball(.09, 0xf4f4f4, [s * .58, -.06, .2], [1, 1, .9], {roughness: .25})); head.add(tube([[s * .6, -.1, .24], [s * .62, -.36, .28]], .036, 0xf4f4f4, .1)); });
    for (let i = 0; i < 18; i++){ const a = -2.6 + i / 17 * 2.1, link = mesh(new THREE.TorusGeometry(.075, .028, 8, 14), 0xcfd5dd, {metalness: .75, roughness: .3}); link.position.set(Math.cos(a) * .52, 1.72 + Math.sin(a) * .42, .55 + Math.sin(-a) * .28); link.rotation.set(i % 2 ? 1.2 : 0, 0, a); root.add(link); }
    return rig(root, {head, headY: 3.38, jaw, drop: .16, swing: .25, hole, stretch: 1.2, eyes, skins});
  }

  /* ---------- 외눈 울보 ---------- */
  function f(){
    const root = new THREE.Group(), skins = [], SKIN = 0x7fc3d8, DARK = 0x4d8fb5;
    body(root, {coat: 0xc8b088, shirt: 0x2a3c66, lapel: 0xd8c29a, hand: SKIN, tip: 0xbfe4ee, skins, buttons: [[0, .5], [0, .15]], buttonColor: 0x6b4a24, rough: .95});
    const head = group(root, 2.55);
    const parts = [ell([0, .1, 0], [.92, 1.02, .78], {k: .3}), ell([0, -.55, .1], [1.08, .42, .7], {k: .4}), ell([-.55, .75, -.1], [.32, .34, .3], {k: .25}), ell([.4, .92, 0], [.24, .26, .22], {k: .2}),
      ell([0, .22, .76], [.5, .45, .3], {cut: true, k: .14}), cap([-.5, .76, .56], [0, .84, .72], .09, .12, {k: .12}), cap([0, .84, .72], [.5, .72, .56], .12, .09, {k: .12}),
      ell([0, -.5, .76], [.28, .14, .24], {cut: true, k: .08})];
    for (let i = 0; i < 12; i++) parts.push(cap([(i - 5.5) * .17, -.75, .1 + Math.sin(i * 2.1) * .35], [(i - 5.5) * .2, -1.15 - rnd() * .25, .15 + Math.sin(i * 2.1) * .4], .09, .05, {k: .14, c: DARK}));
    for (let i = 0; i < 30; i++){ const p = CLAY.surface(parts.slice(0, 4), [0, 0, 0], [rnd() * 2 - 1, rnd() * 1.6 - .5, rnd() * 2 - 1.3]); if (p && !(p[2] > .4 && Math.abs(p[0]) < .6 && p[1] > -.7 && p[1] < .75)) parts.push(ell(p, [.06, .06, .06], {k: .05, c: 0xc6ecf5})); }
    const h = sculpt(parts, {color: SKIN, cell: .03, lump: .022, mottle: .2, rough: .32}); head.add(h); skins.push(h);
    const eyes = [eye(head, [0, .22, .5], .46, {lid: 0x6aaecb, irisColor: 0x1d5fa8, iris: .52, veins: 9, droop: -.45})];
    const hole = mouthHole(head, [0, -.5, .55], [.25, .08, .14]);
    const jaw = group(head, 0);
    jaw.add(sculpt([cap([-.27, -.58, .66], [0, -.63, .8], .055, .085), cap([0, -.63, .8], [.27, -.58, .66], .085, .055)], {color: 0x5d8fc2, cell: .018, lump: .01, rough: .3}));
    const brows = [-1, 1].map(s => { const b = group(head, .84); b.position.set(s * .26, .86, .78); b.userData.side = s; b.add(tube([[-s * .2, .02, 0], [0, .07, .06], [s * .22, -.04, -.04]], .045, DARK, .3)); return b; });
    const tears = [-1, 1].map(s => { const d = ball(.07, 0xcdefff, [s * .42, 0, .72], [.8, 1.4, .8], {roughness: .05}); head.add(d); return d; });
    root.add(sculpt([ell([1.0, .05, 1.2], [.2, .17, .16]), ell([1.1, .18, 1.18], [.1, .12, .1]), ell([.9, .16, 1.24], [.09, .1, .09])], {color: 0xf6f2ea, cell: .02, lump: .04, mottle: .05, rough: .95}));
    return rig(root, {head, headY: 2.55, jaw, drop: .14, hole, stretch: 1.6, eyes, brows, skins,
      extra: (t, dt, open, mood) => tears.forEach((d, i) => { d.position.y = .02 - ((t * (mood === 'cry' ? 1.4 : .45) + i * .5) % 1) * .75; })});
  }

  /* ---------- 음모론 ---------- */
  function plot(){
    const root = new THREE.Group(), skins = [], SKIN = 0x8a76a8, DARK = 0x554070;
    body(root, {coat: 0x26355c, shirt: 0xd5d0c0, lapel: 0x31457a, tie: 0x20262f, hand: SKIN, tip: 0xb09cc4, skins, width: .86, buttons: [[.02, .45], [.02, .12]]});
    const n = sculpt([cap([0, 1.25, .15], [0, 2.1, .25], .2, .16), ell([0, 1.7, .42], [.1, .14, .1], {k: .12})], {color: SKIN, cell: .024, lump: .02, mottle: .28}); root.add(n); skins.push(n);
    const head = group(root, 2.65);
    const parts = [ell([0, .2, 0], [.62, .68, .55], {k: .24}), ell([0, -.35, .15], [.36, .46, .38], {k: .3}), ell([-.34, -.06, .3], [.2, .14, .16], {k: .12}), ell([.34, -.06, .3], [.2, .14, .16], {k: .12}),
      ell([-.45, -.26, .42], [.16, .2, .16], {cut: true, k: .14}), ell([.45, -.26, .42], [.16, .2, .16], {cut: true, k: .14}),
      ell([-.28, .2, .54], [.2, .18, .18], {cut: true, k: .05}), ell([.28, .2, .54], [.2, .18, .18], {cut: true, k: .05}), ell([0, .55, .52], [.17, .15, .15], {cut: true, k: .05}),
      cap([0, .12, .55], [0, -.14, .68], .05, .08, {k: .1}), ell([0, -.46, .52], [.24, .1, .2], {cut: true, k: .05})];
    for (let i = 0; i < 3; i++) parts.push(cap([-.22, .78 + i * .07, .44 - i * .05], [.22, .78 + i * .07, .44 - i * .05], .018, .018, {cut: true, k: .04}));
    for (let i = 0; i < 20; i++){ const a = rnd() * 6.28, y = rnd() * .9 - .4; parts.push(ell([Math.cos(a) * .52, y, Math.sin(a) * .46], [.04, .04, .04], {k: .03, c: DARK})); }
    const h = sculpt(parts, {color: SKIN, cell: .022, lump: .018, mottle: .3}); head.add(h); skins.push(h);
    const eyes = [[-.28, .2, .42, .17], [.28, .2, .42, .17], [0, .55, .4, .14]].map(([x, y, z, r]) => eye(head, [x, y, z], r, {lid: 0x77649a, irisColor: 0xb8860b, iris: .34, veins: 9, droop: -.75}));
    const hole = mouthHole(head, [0, -.46, .4], [.22, .06, .12]);
    teethRow(head, -.4, .5, .3, 6, .022, 0xd8c878);
    const jaw = group(head, 0);
    jaw.add(sculpt([cap([-.22, -.55, .45], [0, -.54, .55], .04, .05), cap([0, -.54, .55], [.22, -.55, .45], .05, .04), ell([0, -.68, .3], [.2, .14, .22], {k: .14})], {color: 0x7a5f90, cell: .018, lump: .012, mottle: .2}));
    const brows = [-1, 1].map(s => { const b = group(head, 0); b.position.set(s * .28, .4, .56); b.userData.side = s; b.add(tube([[-s * .16, 0, .02], [s * .18, .02, -.04]], .045, DARK, .35)); return b; });
    const foil = sculpt([cap([0, .72, -.02], [.08, 1.48, -.05], .52, .03, {k: .1}), ell([0, .74, 0], [.7, .1, .62], {k: .14})], {color: 0xdde2ea, cell: .03, lump: .075, mottle: .06, rough: .28, bump: 1.6});
    foil.material.metalness = .85; head.add(foil);
    [[-.7, .8], [-.55, .55], [.62, .9], [.72, .5], [.45, .62]].forEach(([x, y], i) => { const pin = mesh(new THREE.TorusGeometry(.07, .016, 6, 16), 0xd6dae0, {metalness: .8, roughness: .3}); pin.position.set(x, y, .8); pin.scale.x = 1.8; pin.rotation.z = i; root.add(pin); });
    root.add(sculpt([cap([-.62, .66, .78], [-.42, .62, .8], .12, .12, {k: .02})], {color: 0xf0df6a, cell: .018, lump: .01}));
    return rig(root, {head, headY: 2.65, jaw, drop: .13, swing: .28, hole, stretch: 2, eyes, brows, skins,
      extra: (t, dt, open, mood) => { if (mood === 'angry') head.position.x = Math.sin(t * 40) * .02; else head.position.x = 0; }});
  }

  /* ---------- 영업왕 갑각류 ---------- */
  function sales(){
    const root = new THREE.Group(), skins = [], SKIN = 0xd0682c, DARK = 0x8f3a1a, PALE = 0xf0b070;
    body(root, {coat: 0xc89a1e, shirt: 0xf2ead6, lapel: 0xdcae2c, tie: 0x1f6f5a, hand: SKIN, tip: DARK, skins, buttons: [[0, .45], [0, .12]], buttonColor: 0x6b4a10});
    const head = group(root, 2.4);
    const parts = [ell([0, .12, 0], [.8, .78, .66], {k: .3}), ell([0, -.34, .12], [.86, .42, .6], {k: .3}),
      cap([0, .9, .05], [0, .3, .68], .12, .07, {k: .12, c: DARK}), ell([-.3, .3, .62], [.2, .19, .18], {cut: true, k: .05}), ell([.3, .3, .62], [.2, .19, .18], {cut: true, k: .05}),
      ell([0, -.26, .7], [.62, .24, .3], {cut: true, k: .07})];
    for (let i = 0; i < 4; i++) parts.push(cap([-.62 + i * .06, .62 + i * .12, -.1], [.62 - i * .06, .62 + i * .12, -.1], .1, .1, {k: .09, c: i % 2 ? DARK : PALE}));
    [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) parts.push(cap([s * .74, -.05 - i * .2, .1], [s * (1.08 - i * .05), -.12 - i * .26, .22], .09, .03, {k: .1, c: DARK})); parts.push(ell([s * .54, -.14, .5], [.18, .14, .14], {k: .14, c: PALE})); });
    const h = sculpt(parts, {color: SKIN, cell: .025, lump: .016, mottle: .24, rough: .34}); head.add(h); skins.push(h);
    const eyes = [-.3, .3].map(x => eye(head, [x, .3, .52], .17, {lid: 0xb65524, irisColor: 0x14323a, iris: .5, veins: 2, droop: -.55}));
    const hole = mouthHole(head, [0, -.26, .48], [.6, .19, .18]);
    teethRow(head, -.09, .68, 1.02, 11, .043, 0xfbf6e4, .12);
    teethRow(head, -.34, .66, .86, 9, .035, 0xfbf6e4, .12);
    head.add(ball(.045, 0xf2c32a, [.185, -.16, .74], [1, 1.4, .6], {metalness: .8, roughness: .2}));
    const jaw = group(head, 0);
    jaw.add(sculpt([cap([-.66, -.24, .5], [-.3, -.46, .7], .06, .085), cap([-.3, -.46, .7], [.3, -.46, .7], .085, .085), cap([.3, -.46, .7], [.66, -.24, .5], .085, .06), ell([0, -.6, .3], [.46, .17, .34], {k: .16})], {color: DARK, cell: .022, lump: .012, mottle: .2, rough: .34}));
    const feelers = [-1, 1].map(s => { const g = group(head, .8); g.position.set(s * .25, .8, .2); g.add(tube([[0, 0, 0], [s * .35, .55, .1], [s * .9, .72, .25], [s * 1.3, .42, .35]], .05, DARK, .8)); return g; });
    const watch = mesh(new THREE.TorusGeometry(.2, .06, 10, 24), 0xe8b92c, {metalness: .85, roughness: .25}); watch.position.set(1.05, -.05, .82); watch.rotation.set(1.2, .5, 0); root.add(watch);
    return rig(root, {head, headY: 2.4, jaw, drop: .15, swing: .18, hole, stretch: .6, eyes, skins,
      extra: (t, dt, open) => feelers.forEach((g, i) => { g.rotation.z = Math.sin(t * 2.4 + i * 3) * .12 + (i ? -open : open) * .15; })});
  }

  /* ---------- 월요병 민달팽이 ---------- */
  function monday(){
    const root = new THREE.Group(), skins = [], SKIN = 0x8d9186, DARK = 0x5b6056, PALE = 0xb9b7a0;
    body(root, {coat: 0x2b385a, shirt: 0xd6d0bc, lapel: 0x34446e, tie: 0x7a2f3a, crooked: true, hand: SKIN, tip: PALE, skins, width: 1.05});
    [[.3, .62, .11], [-.45, .35, .08]].forEach(([x, y, r]) => root.add(ball(r, 0x6b4a2a, [x, y, .77], [1.3, 1, .12])));
    const head = group(root, 2.25);
    const parts = [ell([0, .05, -.02], [.72, .72, .6], {k: .3}), ell([0, -.42, .14], [.98, .34, .62], {k: .3, c: PALE}), ell([0, -.7, .1], [.88, .24, .55], {k: .18, c: PALE}),
      cap([-.8, -.55, .2], [.8, -.55, .2], .03, .03, {cut: true, k: .08}), ell([0, -.2, .62], [.46, .09, .22], {cut: true, k: .05}),
      cap([-.3, .5, 0], [-.46, 1.16, .2], .17, .11, {k: .2}), cap([.3, .5, 0], [.5, 1.05, .2], .17, .11, {k: .2}),
      ell([-.07, .04, .58], [.03, .05, .06], {cut: true, k: .03}), ell([.07, .04, .58], [.03, .05, .06], {cut: true, k: .03})];
    [[-.3, .22], [.3, .22]].forEach(([x, y]) => parts.push(cap([x - .17, y - .12, .5], [x + .17, y - .12, .5], .06, .06, {k: .09, c: DARK})));
    for (let i = 0; i < 30; i++){ const a = rnd() * 6.28, y = rnd() * 1 - .4; parts.push(ell([Math.cos(a) * .62, y, Math.sin(a) * .5], [.055, .055, .055], {k: .05, c: DARK})); }
    const h = sculpt(parts, {color: SKIN, cell: .026, lump: .022, mottle: .26, rough: .4}); head.add(h); skins.push(h);
    const eyes = [[-.46, 1.22, .24], [.5, 1.11, .24]].map(p => eye(head, p, .2, {lid: 0x6f746a, irisColor: 0x4a3a2a, veins: 8, droop: .28}));
    const hole = mouthHole(head, [0, -.2, .45], [.42, .06, .14]);
    teethRow(head, -.14, .6, .2, 2, .045, 0xd8c070);
    const jaw = group(head, 0);
    jaw.add(sculpt([cap([-.46, -.27, .5], [0, -.3, .66], .055, .075), cap([0, -.3, .66], [.46, -.27, .5], .075, .055)], {color: 0x7c6a70, cell: .018, lump: .012, rough: .35}));
    root.add(sculpt([cap([-1.05, -.2, 1.3], [-1.05, .32, 1.3], .17, .22, {k: .02}), ell([-1.05, .56, 1.3], [.18, .14, .18], {cut: true, k: .02})], {color: 0xf1ece0, cell: .018, lump: .006, mottle: .05}));
    root.add(sculpt([cap([-1.05, .02, 1.3], [-1.05, .14, 1.3], .215, .225, {k: .02})], {color: 0x8a5a34, cell: .018, lump: .006}));
    return rig(root, {head, headY: 2.25, jaw, drop: .12, swing: .14, hole, stretch: 3, eyes, skins,
      extra: (t) => { head.rotation.z += Math.sin(t * .35) * .07; }});
  }

  /* ---------- 사람 주인공 ---------- */
  function human(kind){
    const woman = kind === 'woman';
    const root = new THREE.Group(), SKIN = woman ? 0xe9b28c : 0xdda07a, LIP = 0xc4685c, HAIR = woman ? 0x241a18 : 0x2b201a;
    const skins = [];
    if (woman){
      body(root, {coat: 0x1f5a44, shirt: 0xf2efe6, vee: .44, hand: SKIN, tip: SKIN, width: .84, rough: .95, buttons: [[.36, .55], [.36, .2]], buttonColor: 0x143a2c});
      [-1, 1].forEach(s => root.add(sculpt([cap([s * .42, 1.62, .56], [s * .24, .6, .8], .075, .06, {k: .08}), cap([s * .24, .6, .8], [s * .22, -.1, .78], .06, .06, {k: .08})], {color: 0xeee5cc, cell: .024, lump: .012, mottle: .06})));
    } else {
      body(root, {coat: 0x8b8d93, vee: .2, hand: SKIN, tip: SKIN, width: .9, rough: .98});
      root.add(sculpt([cap([-.62, 1.52, .3], [0, 1.28, .72], .17, .15), cap([0, 1.28, .72], [.62, 1.52, .3], .15, .17)], {color: 0x7d7f86, cell: .028, lump: .014, mottle: .08, rough: .98}));
      [-1, 1].forEach(s => { root.add(tube([[s * .2, 1.24, .86], [s * .24, .95, .9], [s * .22, .62, .86]], .035, 0xd9d9de, .1)); root.add(ball(.055, 0xd9d9de, [s * .22, .58, .86], [.9, 1.3, .9])); });
      root.add(sculpt([cap([-.5, .3, .72], [.5, .3, .72], .05, .05), cap([-.5, .3, .72], [-.66, -.1, .7], .045, .045), cap([.5, .3, .72], [.66, -.1, .7], .045, .045)], {color: 0x7a7c82, cell: .022, lump: .008}));
    }
    const neck = sculpt([cap([0, 1.35, .1], [0, 1.9, .14], .24, .22)], {color: SKIN, cell: .026, lump: .01, mottle: .08}); root.add(neck);
    const head = group(root, 2.5);
    const h = sculpt([
      ell([0, .08, 0], [.7, .76, .62], {k: .25}), ell([0, -.28, .12], [woman ? .5 : .58, .46, .5], {k: .3}),
      ell([-.34, -.18, .4], [.2, .18, .18], {k: .16, c: woman ? 0xea9c88 : undefined}), ell([.34, -.18, .4], [.2, .18, .18], {k: .16, c: woman ? 0xea9c88 : undefined}),
      cap([0, .08, .6], [0, -.14, .72], .055, .105, {k: .09, c: 0xd68a6e}),
      ell([-.24, .09, .62], [.15, .12, .12], {cut: true, k: .05}), ell([.24, .09, .62], [.15, .12, .12], {cut: true, k: .05}),
      ell([0, -.38, .6], [.2, .07, .14], {cut: true, k: .04}),
      ell([-.7, 0, 0], [.13, .2, .1], {k: .06}), ell([.7, 0, 0], [.13, .2, .1], {k: .06})
    ], {color: SKIN, cell: .022, lump: .01, mottle: .07, rough: .6, bump: .8}); head.add(h);
    const eyes = [-.24, .24].map(x => eye(head, [x, .09, .5], .125, {lid: SKIN, irisColor: 0x2c1a10, iris: .5, droop: -.55}));
    const hole = mouthHole(head, [0, -.38, .5], [.18, .045, .1]);
    teethRow(head, -.34, .575, .2, 4, .026, 0xf6f2e4, .1);
    const jaw = group(head, 0);
    jaw.add(sculpt([cap([-.18, -.42, .56], [0, -.455, .64], .028, .045), cap([0, -.455, .64], [.18, -.42, .56], .045, .028)], {color: LIP, cell: .014, lump: .006, mottle: .08, rough: .45}));
    head.add(tube([[-.18, -.355, .585], [0, -.34, .645], [.18, -.355, .585]], .024, LIP, .15));
    const brows = [-1, 1].map(s => { const b = group(head, 0); b.position.set(s * .24, .3, .62); b.userData.side = s; b.add(tube([[-s * .12, -.01, 0], [0, .025, .02], [s * .14, -.015, -.04]], .028, HAIR, .3)); return b; });
    const hair = [ell([0, .5, -.06], [.77, .46, .7], {k: .2}), ell([0, .2, -.34], [.72, .62, .44], {k: .22})];
    if (woman){
      hair.push(ell([.04, 1.14, -.1], [.3, .27, .28], {k: .1}), ell([-.1, 1.26, -.04], [.15, .13, .14], {k: .06}), ell([.2, 1.2, -.16], [.14, .14, .14], {k: .06}));
      [-1, 1].forEach(s => hair.push(cap([s * .2, .66, .5], [s * .64, .2, .36], .13, .07, {k: .1}), cap([s * .66, .2, .3], [s * .72, -.55, .26], .07, .025, {k: .05})));
    } else {
      for (let i = 0; i < 9; i++){ const x = (i - 4) * .155; hair.push(cap([x * .8, .74, .34], [x, .42 + (i % 3) * .03 + x * x * -.28, .58 - x * x * .4], .15, .06, {k: .07})); }
      [-1, 1].forEach(s => hair.push(cap([s * .6, .5, .1], [s * .74, .02, .06], .17, .08, {k: .12})));
      for (let i = 0; i < 14; i++){ const a = rnd() * 6.28; hair.push(ell([Math.cos(a) * .58, .6 + rnd() * .34, Math.sin(a) * .46 - .06], [.13, .11, .13], {k: .06})); }
    }
    head.add(sculpt(hair, {color: HAIR, cell: .026, lump: .028, mottle: .18, rough: .75}));
    if (!woman) [-1, 1].forEach(s => { const ring = mesh(new THREE.TorusGeometry(.185, .017, 8, 36), 0x30323a, {metalness: .6, roughness: .35}); ring.position.set(s * .24, .08, .7); head.add(ring); head.add(tube([[s * .42, .1, .69], [s * .72, .08, .2]], .016, 0x30323a, 0)); });
    if (!woman) head.add(tube([[-.06, .12, .72], [0, .15, .74], [.06, .12, .72]], .014, 0x30323a, 0));
    const drops = [-1, 1].map(s => { const d = ball(.065, 0xbfe6ff, [s * .66, .3, .46], [.8, 1.4, .8], {roughness: .06}); d.visible = false; head.add(d); return d; });
    const r = rig(root, {head, headY: 2.5, jaw, drop: .09, swing: .16, hole, stretch: 2.4, eyes, brows, skins,
      extra: (t) => drops.forEach((d, i) => { d.visible = r.sweating; d.position.y = .42 - ((t * .8 + i * .45) % 1) * .6; })});
    r.paintable = [h]; r.neck = neck; r.sweating = false;
    return r;
  }

  const OFFICERS = {kkondae: () => makeToad(), mz, f, plot, sales, monday};
  return {OFFICERS, human, tube, ball, mesh, rnd};
})();
