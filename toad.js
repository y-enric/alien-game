/* 꼰대 두꺼비 심사관 */
function makeToad(){
  const {ell, cap, sculpt, lin} = CLAY;
  const root = new THREE.Group();
  const SKIN = 0x6f7a2a, DARK = 0x6b4a1c, BELLY = 0xc4ae62, LIP = 0xa8624a;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---- 몸: 제복 ---- */
  const NAVY = 0x23345e;
  const coat = sculpt([
    ell([0, .75, 0], [1.5, .95, .85], {k: .35}), ell([0, .15, .02], [1.35, .8, .8], {k: .35}),
    cap([-1.05, 1.15, 0], [-1.62, .35, .1], .42, .31, {k: .22}), cap([1.05, 1.15, 0], [1.62, .35, .1], .42, .31, {k: .22}),
    cap([-1.62, .35, .1], [-1.05, -.15, .75], .31, .25, {k: .12}), cap([1.62, .35, .1], [1.05, -.15, .75], .31, .25, {k: .12}),
    ell([0, 1.75, .75], [.42, .62, .35], {cut: true, k: .08})
  ], {color: NAVY, cell: .036, lump: .018, mottle: .1, rough: .82});
  root.add(coat);
  const shirt = sculpt([ell([0, 1.18, .5], [.5, .55, .3])], {color: 0xe9e0c8, cell: .028, lump: .01, mottle: .06});
  root.add(shirt);
  const flap = s => sculpt([
    cap([s * .46, 1.5, .64], [s * .1, .72, .86], .07, .045, {k: .16}), cap([s * .48, 1.46, .66], [s * .54, 1.16, .77], .09, .08, {k: .18}),
    cap([s * .54, 1.16, .77], [s * .12, .76, .85], .075, .045, {k: .16}), cap([s * .36, 1.2, .78], [s * .18, .9, .83], .09, .06, {k: .16})
  ], {color: 0x2c4070, cell: .022, lump: .009, mottle: .08});
  root.add(flap(-1), flap(1));
  const collar = sculpt([cap([-.08, 1.4, .8], [-.36, 1.27, .78], .09, .04), cap([.08, 1.4, .8], [.36, 1.27, .78], .09, .04)], {color: 0xf4ecd6, cell: .02, lump: .006, mottle: .04});
  root.add(collar);
  const tie = new THREE.Group();
  tie.add(sculpt([ell([.02, 1.34, .87], [.13, .1, .09])], {color: 0x9c2f26, cell: .018, lump: .008}));
  tie.add(sculpt([cap([.03, 1.28, .86], [.12, .78, .93], .07, .15, {k: .04}), cap([.12, .78, .93], [.1, .64, .93], .13, .02)], {color: 0xb3382b, cell: .018, lump: .012}));
  root.add(tie);
  const brass = CLAY.material({color: lin(0xd9a825), roughness: .38, metalness: .45});
  const button = (x, y, z, r) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), brass); b.scale.z = .5; b.position.set(x, y, z); b.castShadow = true; root.add(b); [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.SphereGeometry(r * .14, 8, 8), CLAY.material({color: lin(0x5a420c)})); h.position.set(x + s * r * .25, y, z + r * .52); root.add(h); }); };
  button(.03, .46, .86, .095); button(.03, .14, .86, .095); button(-.78, .86, .82, .075); button(.78, .86, .82, .075);
  const pockets = [-1, 1].map(s => sculpt([cap([s * .55, 1.0, .75], [s * 1.0, 1.0, .68], .055, .055)], {color: 0x2c4070, cell: .02, lump: .008}));
  const boards = [-1, 1].map(s => sculpt([cap([s * .82, 1.62, .22], [s * 1.35, 1.42, .2], .11, .1)], {color: 0xcf9f22, cell: .022, lump: .01}));
  root.add(...pockets, ...boards);

  /* ---- 머리 ---- */
  const head = new THREE.Group(); head.position.y = 2.48; root.add(head);
  const skull = [
    ell([0, .08, 0], [1.12, .74, .82], {k: .3}), ell([-.78, -.18, .02], [.66, .5, .6], {k: .34}), ell([.8, -.2, 0], [.64, .48, .6], {k: .34}),
    ell([-.46, .5, .36], [.4, .34, .36], {k: .18}), ell([.48, .52, .36], [.38, .33, .36], {k: .18}),
    ell([0, .12, .72], [.3, .24, .22], {k: .2}),
    cap([-.82, .6, .56], [-.18, .5, .82], .09, .13, {k: .1, c: DARK}), cap([.82, .62, .56], [.18, .5, .82], .09, .13, {k: .1, c: DARK}),
    ell([-.46, .34, .78], [.27, .22, .2], {cut: true, k: .07}), ell([.48, .35, .78], [.26, .21, .2], {cut: true, k: .07}),
    ell([-.1, .19, .94], [.05, .035, .12], {cut: true, k: .04}), ell([.11, .2, .94], [.05, .035, .12], {cut: true, k: .04}),
    ell([0, -.42, .72], [.74, .3, .46], {cut: true, k: .1}),
    cap([-.92, -.24, .5], [-.4, -.14, .82], .07, .1, {k: .08, c: LIP}), cap([-.4, -.14, .82], [.4, -.14, .82], .1, .1, {k: .08, c: LIP}), cap([.4, -.14, .82], [.94, -.27, .48], .1, .07, {k: .08, c: LIP}),
    ell([0, .74, .1], [.5, .16, .4], {k: .2, c: DARK})
  ];
  // 사마귀: 표면을 찾아 그 위에 크고 작은 혹을 붙인다
  const core = skull.slice(), warts = [];
  for (let n = 0, made = 0; n < 600 && made < 75; n++){
    const dir = [rnd() * 2 - 1, rnd() * 1.7 - .6, rnd() * 2 - 1.1], p = CLAY.surface(core, [0, 0, 0], dir);
    if (!p || (p[2] > .35 && Math.abs(p[0]) < .86 && p[1] > -.5 && p[1] < .66)) continue;
    const r = .032 + rnd() * rnd() * .085;
    if (warts.some(w => Math.hypot(w[0] - p[0], w[1] - p[1], w[2] - p[2]) < r + w[3] * .7)) continue;
    warts.push([...p, r]); made++;
    skull.push(ell(p, [r, r, r], {k: .03, c: rnd() < .65 ? DARK : BELLY}));
  }
  head.add(sculpt(skull, {color: SKIN, cell: .027, lump: .03, mottle: .3}));
  const mouthIn = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), CLAY.material({color: lin(0x3a0f12), roughness: .9}));
  mouthIn.scale.set(.74, .26, .3); mouthIn.position.set(0, -.38, .42); head.add(mouthIn);
  const teeth = [-.34, -.12, .13, .37].map((x, i) => { const t = sculpt([cap([x, -.2, .76], [x + (i - 1.5) * .008, -.3 - (i % 2) * .04, .77], .065, .045)], {color: 0xe5d58f, cell: .016, lump: .008, mottle: .12, rough: .45}); head.add(t); return t; });

  /* 아래턱 (말할 때 벌어짐) */
  const jaw = new THREE.Group(); jaw.position.set(0, -.28, .1); head.add(jaw);
  const chin = [
    ell([0, -.36, .34], [.84, .34, .5], {k: .24, c: BELLY}), ell([-.62, -.2, .15], [.42, .28, .42], {k: .28}), ell([.64, -.22, .14], [.42, .27, .42], {k: .28}),
    ell([.03, -.52, .52], [.4, .22, .3], {k: .16, c: BELLY}),
    cap([-.78, -.06, .42], [-.34, -.06, .68], .07, .09, {k: .07, c: LIP}), cap([-.34, -.06, .68], [.34, -.06, .68], .09, .09, {k: .07, c: LIP}), cap([.34, -.06, .68], [.8, -.07, .4], .09, .07, {k: .07, c: LIP}),
    ell([0, .06, .45], [.64, .13, .34], {cut: true, k: .08}),
    cap([-.4, -.34, .78], [.38, -.35, .78], .022, .022, {cut: true, k: .05})
  ];
  for (let i = 0; i < 22; i++){ const x = (rnd() - .5) * 1.4, y = -.25 - rnd() * .38, r = .018 + rnd() * .022; chin.push(ell([x, y, .34 + .5 * Math.sqrt(Math.max(0, 1 - (x / .9) ** 2 - ((y + .36) / .4) ** 2))], [r, r, r], {k: .035, c: DARK})); }
  jaw.add(sculpt(chin, {color: SKIN, cell: .025, lump: .024, mottle: .26}));
  jaw.add(sculpt([ell([.02, -.1, .4], [.4, .09, .34])], {color: 0xc2566a, cell: .022, lump: .016, mottle: .15, rough: .4}));

  /* ---- 눈 ---- */
  const eyes = [], lids = [], brows = [];
  [[-.46, .34, .64, .23], [.48, .355, .64, .205]].forEach(([x, y, z, r], i) => {
    const eye = new THREE.Group(); eye.position.set(x, y, z); head.add(eye);
    const white = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 26), new THREE.MeshStandardMaterial({color: lin(0xe8dcae), roughness: .18})); eye.add(white);
    const look = new THREE.Group(); eye.add(look);
    const disc = (rr, col, depth) => { const d = new THREE.Mesh(new THREE.SphereGeometry(rr, 24, 18), new THREE.MeshStandardMaterial({color: lin(col), roughness: .1})); d.scale.z = .35; d.position.z = depth; look.add(d); };
    disc(r * .5, 0x8a5a0a, r * .86); disc(r * .25, 0x0c0804, r * .95);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(r * .09, 10, 8), new THREE.MeshBasicMaterial({color: 0xffffff})); glint.position.set(r * .2, r * .2, r * 1.04); eye.add(glint);
    for (let v = 0; v < 6; v++){ // 실핏줄
      const a = rnd() * Math.PI * 2, pts = [];
      for (let s = 0; s < 4; s++){ const t = 1.25 - s * .2, aa = a + (rnd() - .5) * .25; pts.push(new THREE.Vector3(Math.cos(aa) * Math.sin(t), Math.sin(aa) * Math.sin(t), Math.cos(t)).multiplyScalar(r * 1.004)); }
      eye.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, r * .012, 5), new THREE.MeshStandardMaterial({color: lin(0xa82a1e), roughness: .5})));
    }
    eyes.push(look);
    const lidMat = CLAY.material({color: lin(0x7d6f26), roughness: .62, side: THREE.DoubleSide});
    const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.09, 32, 18, 0, Math.PI * 2, 0, Math.PI * .5), lidMat); lid.castShadow = true; eye.add(lid);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.09, r * .085, 10, 36, Math.PI), lidMat); rim.rotation.x = Math.PI / 2; lid.add(rim);
    const low = new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 32, 14, 0, Math.PI * 2, Math.PI * .7, Math.PI * .3), lidMat); low.rotation.x = -.35; eye.add(low);
    lids.push(lid);
    const s = i ? 1 : -1;
    const brow = new THREE.Group(); brow.position.set(x, y + r * 1.2, z + r * .7); head.add(brow);
    brow.add(sculpt([cap([s * .26, .03, -.1], [0, .03, .08], .055, .085), cap([0, .03, .08], [-s * .22, -.04, .03], .085, .05)], {color: 0x6f5620, cell: .018, lump: .018, mottle: .25}));
    brows.push(brow);
  });

  /* ---- 콧수염: 찰흙 가닥 ---- */
  const hairMat = [0xb9b29c, 0x9d957e, 0xd0cab6].map(c => CLAY.material({color: lin(c), roughness: .75}));
  const strand = (pts, r, parent, mat) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const seg = 28, g = new THREE.TubeGeometry(curve, seg, r, 7), pos = g.attributes.position;
    for (let i = 0; i <= seg; i++){ const c = curve.getPointAt(i / seg), k = 1 - .85 * Math.pow(i / seg, 1.6);
      for (let j = 0; j <= 7; j++){ const n = i * 8 + j; pos.setXYZ(n, c.x + (pos.getX(n) - c.x) * k, c.y + (pos.getY(n) - c.y) * k, c.z + (pos.getZ(n) - c.z) * k); } }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.castShadow = true; parent.add(m);
  };
  const stache = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * .08, .02, .93); head.add(g);
    for (let i = 0; i < 8; i++){
      const j = () => (rnd() - .5) * .07;
      strand([[0, j() * .6, 0], [s * (.28 + j()), -.03 + j(), .04 + j() * .4], [s * (.55 + j()), -.22 + j(), -.04], [s * (.66 + j() * 2), -.55 - rnd() * .3, -.06 + j()]], .05 + rnd() * .022, g, hairMat[i % 3]);
    }
    return g;
  });
  const comb = new THREE.Group(); comb.position.set(.05, .8, .12); head.add(comb);
  for (let i = 0; i < 9; i++){ const x = (rnd() - .5) * .3, z = (rnd() - .5) * .25; strand([[x - .18, -.06, z], [x + .02, .2 + rnd() * .1, z + .05], [x + .34, .24 + rnd() * .08, z], [x + .55 + rnd() * .15, .08 + rnd() * .16, z - .04]], .036 + rnd() * .016, comb, hairMat[i % 3]); }

  /* ---- 손 ---- */
  [-1, 1].forEach(s => {
    const parts = [ell([s * .92, -.18, .86], [.27, .17, .22], {k: .14})];
    [-.2, -.02, .16].forEach((dx, i) => { const x = s * (.92 + dx * s), tip = [x - s * .08, -.3 - (i === 1 ? .05 : 0), 1.18]; parts.push(cap([x, -.16, .92], tip, .08, .06, {k: .07})); parts.push(ell(tip, [.095, .085, .095], {k: .05, c: BELLY})); });
    root.add(sculpt(parts, {color: SKIN, cell: .022, lump: .018, mottle: .3}));
  });

  /* ---- 움직임 ---- */
  let open = 0, blink = 0, nextBlink = 2, gaze = [0, 0], nextGaze = 1;
  return {
    root,
    update(t, dt, {talking = false, mood = 'calm'} = {}){
      const shout = mood === 'angry' || mood === 'shock';
      const target = talking ? .25 + Math.abs(Math.sin(t * 13)) * .75 : (mood === 'shock' ? 1 : 0);
      open += (target - open) * Math.min(1, dt * 18);
      jaw.rotation.x = open * .2; jaw.position.y = -.28 - open * .13; jaw.scale.y = 1 + open * .06;
      nextBlink -= dt; if (nextBlink < 0){ blink = .22; nextBlink = 1.5 + Math.random() * 3; }
      blink = Math.max(0, blink - dt);
      const droop = shout ? -.75 : mood === 'happy' ? .45 : -.18;
      lids.forEach((l, i) => { const want = blink > 0 ? 1.5 : droop + (i ? .06 : 0); l.rotation.x += (want - l.rotation.x) * Math.min(1, dt * 22); });
      nextGaze -= dt; if (nextGaze < 0){ gaze = [(Math.random() - .5) * .5, (Math.random() - .5) * .3]; nextGaze = .6 + Math.random() * 1.8; }
      eyes.forEach((e, i) => { e.rotation.y += ((shout ? (i ? -.1 : .1) : gaze[0]) - e.rotation.y) * Math.min(1, dt * 14); e.rotation.x += (gaze[1] - e.rotation.x) * Math.min(1, dt * 14); e.parent.scale.setScalar(1 + (mood === 'shock' ? .22 : 0)); });
      brows.forEach((b, i) => { const s = i ? 1 : -1, tilt = mood === 'angry' ? .45 : mood === 'cry' ? -.35 : .08; b.rotation.z += (s * tilt - b.rotation.z) * Math.min(1, dt * 10); });
      stache.forEach((g, i) => { g.rotation.z = (i ? 1 : -1) * (open * .16 + Math.sin(t * 1.7 + i) * .02); });
      comb.rotation.z = Math.sin(t * 2.1) * .03 - open * .08;
      head.rotation.z = Math.sin(t * .9) * .025 + (talking ? Math.sin(t * 7) * .02 : 0);
      head.rotation.y = Math.sin(t * .55) * .07;
      head.position.y = 2.48 + Math.sin(t * 1.6) * .012;
    }
  };
}
