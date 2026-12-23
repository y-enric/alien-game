/* 맵 구체화: 비행기 객실·화물칸, 호텔 로비·객실, 마트·창고, 예식장·신부 대기실 */
(() => {
  const {glow, gl, stick, torus, sign} = WORLD;
  const C = [0xc8312a, 0xffb347, 0x6fae3c, 0x49b8d8, 0x7a52d1, 0xffd93b, 0xff6f91];
  let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mover = fn => movers.push({fn});
  const paint = (g, emoji, x, y, z, w, h, bg = '#ffe8c8', frame = 0xe8b92c) => {
    box(g, frame, x, y, z - .05, w + .25, h + .25, .12);
    const p = plate(w, h, (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.font = `${ch * .62}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(emoji, cw / 2, ch * .55); });
    p.position.set(x, y, z + .02); g.add(p); return p;
  };
  const chand = (g, x, y, z, r, c = 0xe8b92c, lit = 0xfff0a0) => {
    const k = new THREE.Group(); k.position.set(x, y, z); g.add(k);
    stick(k, c, 0, .9, 0, .03, 1.2); torus(k, c, 0, 0, 0, r, .05, Math.PI / 2); torus(k, c, 0, -.3, 0, r * .6, .04, Math.PI / 2);
    for (let i = 0; i < 12; i++){ const a = i / 12 * 6.283; gl(k, lit, Math.cos(a) * r, .12, Math.sin(a) * r, .1); if (i % 2) gl(k, 0xbfe6ff, Math.cos(a) * r, -.25, Math.sin(a) * r, .06); }
    gl(k, lit, 0, -.5, 0, .14); mover(t => { k.rotation.y = t * .25; }); return k;
  };
  const stanchion = (g, x, z) => { cyl(g, 0xe8b92c, x, .4, z, .06, .8); cyl(g, 0xe8b92c, x, .03, z, .22, .06); orb(g, 0xf0c640, x, .85, z, .1); };
  const rope = (g, x, z1, z2) => { box(g, 0xc8312a, x, .65, (z1 + z2) / 2, .06, .06, Math.abs(z2 - z1)); };
  const palm = (g, x, z, h = 2.6) => {
    cyl(g, 0xa8624a, x, .3, z, .5, .6); stick(g, 0x8a5a34, x, h / 2, z, .14, h, 0, .08);
    for (let i = 0; i < 7; i++){ const a = i / 7 * 6.283, l = orb(g, i % 2 ? 0x3f9a3a : 0x5fb94a, x + Math.cos(a) * .75, h + .05, z + Math.sin(a) * .75, .5); l.scale.set(1.5, .12, .38); l.rotation.y = -a; l.rotation.z = -.2 * Math.cos(a); }
  };
  const sconce = (g, x, y, z, c = 0xfff0b0) => { box(g, 0xe8b92c, x, y, z, .25, .35, .25); gl(g, c, x, y + .35, z, .2); };
  const garland = (g, x1, y1, z1, x2, y2, z2, n, sag, mk) => { for (let i = 0; i <= n; i++){ const t = i / n; mk(mix_(x1, x2, t), mix_(y1, y2, t) - Math.sin(t * Math.PI) * sag, mix_(z1, z2, t), i); } };
  const mix_ = (a, b, t) => a + (b - a) * t;
  const crate = (g, x, z, c = 0xb8864a, s = 1) => { box(g, c, x, .5 * s, z, 1.1 * s, 1 * s, 1.1 * s); box(g, 0x8a5a34, x, .5 * s, z + .56 * s, 1.1 * s, .12, .03); box(g, 0x8a5a34, x, .5 * s, z + .56 * s, .12, 1 * s, .03); };

  /* ---------- 비행기 객실 ---------- */
  (() => {
    const g = LV.p1.g;
    for (let x = -10; x <= 10; x += 2.5){                                                   // 창문: 틀, 별, 가림막
      torus(g, 0xf4f1dc, x, 1.5, -4.28, .55, .07); box(g, 0xe8e2cf, x, 1.98, -4.26, 1.0, .34, .05);
      for (let i = 0; i < 5; i++) gl(g, 0xfff3b0, x + (R() - .5) * .7, 1.5 + (R() - .5) * .7, -4.27, .03);
      if (Math.abs(x) % 5 === 0) gl(g, [0xe85a9a, 0x7cf0c8, 0xffb347][Math.abs(x) / 5 % 3], x + .15, 1.4, -4.26, .13);
    }
    for (let x = -10.5, i = 1; x <= 10.5; x += 2.1, i++){                                  // 머리 위 짐칸 + 읽기등
      const b = box(g, 0xdfe3ee, x, 2.55, -4.0, 2, .55, .75); box(g, 0x9aa3bc, x, 2.3, -3.65, 1.9, .05, .08); gl(g, 0xfff0a0, x, 2.22, -3.62, .05);
      if (i % 2) sign(g, String(Math.ceil(i / 2)), x, 2.0, -3.62, .5, '#9bf0ff');
    }
    [-8, -2.5, 3, 8.5].forEach(x => { stick(g, 0x14121c, x, 2.2, -3.3, .008, .6); cyl(g, 0xffd93b, x, 1.85, -3.3, .1, .14); });  // 산소마스크
    for (let x = -10.8; x <= 10.8; x += 1.2){ gl(g, 0xffd93b, x, .07, -.35, .05); gl(g, 0xffd93b, x, .07, 1.5, .05); }        // 통로 바닥등
    [[-9.5, -3.2], [-8.1, .9], [4.6, -3.2], [8.7, .9]].forEach(([x, z]) => { box(g, 0x2b2b45, x, .45, z, .4, .06, .5); });      // 접이식 테이블
    for (let x = -9.5; x <= 9.5; x += 1.6) [-3.2, .9].forEach(z => box(g, 0xf4f1dc, x - .45, 1.4, z, .5, .24, .12));              // 헤드레스트 커버
    box(g, 0x7a3fa8, 3.5, 1.3, -4.1, 2.4, 2.3, .06); box(g, 0x5a2a80, 3.5, 2.5, -4.1, 2.5, .12, .1);                              // 갤리 커튼
    for (let i = 0; i < 6; i++) box(g, 0x5a2a80, 2.5 + i * .4, 1.3, -4.07, .04, 2.2, .04);
    sign(g, 'EXIT →', 10.8, 3.05, -1.2, 1.3, '#37d67a'); sign(g, '← EXIT', -10.8, 3.05, -1.2, 1.3, '#37d67a');
    paint(g, '🛸', -5.5, 2.0, -4.3, 1.1, .9, '#0b0a26');                                    // 기내 안내 포스터
  })();

  /* ---------- 화물칸 ---------- */
  (() => {
    const g = LV.p2.g;
    for (let x = -7; x <= 7; x += 1) box(g, 0x2b2b45, x, 2.0, -4.85, .04, 1.5, .04);                 // 고정용 그물
    for (let y = 1.3; y <= 2.7; y += .4) box(g, 0x2b2b45, 0, y, -4.85, 14, .04, .04);
    [[-1, -4.5, 4.5, -4.5], [1, -4.5, 4.5, 4.5], [-1, 4.5, -7.5, 4.5], [1, -4.5, 7.5, 4.5]].forEach(() => {});
    for (let i = 0; i < 16; i++){ box(g, i % 2 ? 0x14121c : 0xe8b92c, -7.2 + i * .96, .045, 4.3, .5, .03, .22); box(g, i % 2 ? 0x14121c : 0xe8b92c, -7.2 + i * .96, .045, -4.3, .5, .03, .22); }   // 경고 줄무늬
    [[7, -3.6], [6.2, 3.4], [-7.2, -3.8], [7.3, .2]].forEach(([x, z], i) => { cyl(g, [0x2c6fd0, 0xc8312a, 0x6fae3c, 0xffb347][i], x, .6, z, .45, 1.2); torus(g, 0x14121c, x, .9, z, .46, .04, Math.PI / 2); torus(g, 0x14121c, x, .3, z, .46, .04, Math.PI / 2); });
    crate(g, 6.4, 3.0, 0xd0a060, .9); crate(g, 7.2, 3.9, 0xb8864a, .7);
    sign(g, '깨지기 쉬움 ♥', -6.5, 1.65, -3.65, 1.1, '#ff8fb8'); sign(g, '위쪽 ▲', -4.9, 1.65, -3.65, .8, '#fff');
    box(g, 0xe8b92c, 4.2, .12, -3.8, 1.7, .22, 1.2); box(g, 0xd0a060, 4.2, .52, -3.8, 1.4, .6, .9);                                                     // 팔레트 위 상자
    [-5.5, 5.5].forEach(x => { stick(g, 0x14121c, x, 3.1, -1, .015, .8); gl(g, 0xfff0a0, x, 2.6, -1, .2); torus(g, 0x14121c, x, 2.6, -1, .24, .015); });
    const egg = orb(g, 0x7cf0c8, -2.8, .72, 3.3, .42); egg.scale.y = 1.25; box(g, 0x8a5a34, -2.8, .25, 3.3, 1.2, .5, 1);
    [-.13, .13].forEach(x => gl(g, 0x14121c, -2.8 + x, .85, 3.7, .05));
    mover(t => { egg.scale.set(1 + Math.sin(t * 3) * .04, 1.25 - Math.sin(t * 3) * .05, 1); });
    sign(g, '⚠ 부화 중 · 건드리지 마시오', -2.8, 1.9, 3.1, 1.9, '#ffd93b');
  })();

  /* ---------- 호텔 로비 ---------- */
  (() => {
    const g = LV.h1.g;
    chand(g, 0, 3.6, 1, 1.3); chand(g, 0, 3.6, -5, .9); chand(g, -7.5, 3.5, 3, .7); chand(g, 7.5, 3.5, 3, .7);
    for (let z = -6; z <= 6; z += 6) [-12.1, 12.1].forEach(x => sconce(g, x, 2.2, z));
    paint(g, '👽', -6, 1.95, -9.1, 1.3, 1.7, '#d9f0c8'); paint(g, '🐙', 6, 1.95, -9.1, 1.3, 1.7, '#e0d0f8'); paint(g, '🌌', -3.4, 1.95, -9.1, 1.1, 1.4, '#0b0a26');
    cyl(g, 0xf4f1dc, 7.8, 2.0, -9.0, .75, .12); const ck = plate(1.4, 1.4, (c, w, h) => { c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 4, 0, 7); c.fill(); c.strokeStyle = '#231640'; c.lineWidth = 10; c.stroke(); c.fillStyle = '#231640'; c.font = '700 34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; [12, 3, 6, 9].forEach((n, i) => c.fillText(n, w / 2 + Math.sin(i * 1.571) * 92, h / 2 - Math.cos(i * 1.571) * 92)); });
    ck.position.set(7.8, 2.0, -8.95); g.add(ck);
    const hand = box(g, 0x231640, 7.8, 2.0, -8.9, .06, .5, .04); hand.geometry.translate(0, .22, 0); mover(t => { hand.rotation.z = -t * .5; });
    box(g, 0x5a3a22, 0, 1.0, -9.05, 5, 1.0, .2); for (let i = 0; i < 12; i++){ box(g, 0x2b2b45, -2.1 + i * .38, 1.15, -8.92, .3, .3, .05); if (i % 3 === 0) gl(g, 0xe8b92c, -2.1 + i * .38, 1.15, -8.88, .04); }   // 프런트 열쇠칸
    [[-2.35, -3.7], [-2.35, -1.2], [2.35, -3.7], [2.35, -1.2], [-2.35, 4.2], [2.35, 4.2]].forEach(([x, z]) => stanchion(g, x, z));
    rope(g, -2.35, -3.7, -1.2); rope(g, 2.35, -3.7, -1.2);
    palm(g, -10.6, 4.8); palm(g, 10.6, 5.8, 2.9);
    box(g, 0xe8b92c, -11, 2.9, -8.5, 2.4, .2, .6); box(g, 0x9aa3bc, -11, 2.2, -8.55, 2.2, .8, .06);                          // 엘리베이터 틀과 층 표시
    sign(g, '▲ 404호행', -11, 3.2, -8.6, 1.8, '#14121c', '#b6ff3b');
    [[9.6, 6.6], [10.3, 6.9], [10.9, 6.4]].forEach(([x, z], i) => box(g, [0x7a52d1, 0xc8312a, 0x2c9c94][i], x, .35 + i * .08, z, .9, .7 - i * .1, .6));   // 짐 더미
    [[-6, 6], [6, 6]].forEach(([x, z]) => { box(g, 0x7a2f3a, x, .3, z, 2.4, .5, 1); box(g, 0xd7c9f2, x, .85, z - .35, 2.4, .8, .25); [-.95, .95].forEach(s => box(g, 0x7a2f3a, x + s, .75, z, .3, .6, 1)); });  // 라운지 소파
    cyl(g, 0xe8b92c, -6, .35, 4.6, .5, .15); cyl(g, 0xf4f1dc, -6, .6, 4.6, .3, .5);
  })();

  /* ---------- 객실 404호 ---------- */
  (() => {
    const g = LV.hr.g;
    box(g, 0xe8b92c, 6.2, 1.9, -5.0, 2.6, 1.9, .14); const w = box(g, 0x0b0a26, 6.2, 1.9, -4.93, 2.3, 1.6, .05); w.material = glow(0x0b0a26);
    for (let i = 0; i < 18; i++) gl(g, 0xfff3b0, 6.2 + (R() - .5) * 2.1, 1.9 + (R() - .5) * 1.4, -4.88, .03);
    const planet = gl(g, 0xe85a9a, 6.9, 2.2, -4.86, .38); torus(g, 0xffd93b, 6.9, 2.2, -4.85, .6, .03, 1.2).scale.y = .4;
    box(g, 0x7a3fa8, 4.7, 1.9, -4.85, .7, 2.2, .1); box(g, 0x7a3fa8, 7.7, 1.9, -4.85, .7, 2.2, .1); box(g, 0xe8b92c, 6.2, 3.05, -4.85, 4, .08, .1);
    paint(g, '🐙', -2.2, 2.2, -5.0, .9, 1.1, '#ffe8c8'); paint(g, '🛸', 2.2, 2.4, -5.0, .8, .7, '#d9f0f8');
    [[-6.6, -2.5]].forEach(([x, z]) => { cyl(g, 0x6b4a2a, x, .4, z, .3, .8); gl(g, 0xfff0a0, x, 1.0, z, .22); cyl(g, 0xffd93b, x, .95, z, .28, .25); });
    box(g, 0xf4f1dc, -2.6, .08, -1.2, .45, .1, .8); box(g, 0xf4f1dc, -2.1, .08, -1.2, .45, .1, .8);                                    // 슬리퍼
    box(g, 0x2b2b45, 6, 1.45, -.1, 1.2, .8, .1); box(g, 0x9bf0ff, 6, 1.45, 0, 1.0, .6, .02).material = glow(0x9bf0ff);              // TV (서랍장 위)
    palm(g, 7.3, 3.8, 1.8); sconce(g, -8.1, 2.2, 0); sconce(g, 8.1, 2.2, 3);
    sign(g, '404', 0, 3.0, -5.0, 1.0, '#14121c', '#ffd93b');
  })();

  /* ---------- 대왕 마트 ---------- */
  (() => {
    const g = LV.m1.g;
    [[-6.5, '1번 통로 · 눈알'], [-1.5, '2번 통로 · 점액'], [3.5, '3번 통로 · 촉수']].forEach(([x, t]) => { [-.9, .9].forEach(s => stick(g, 0x5b6056, x + s, 3.0, -1, .015, .6)); sign(g, t, x, 2.7, -1, 2.3, '#fff6c0'); });
    garland(g, -11.5, 3.2, -8.5, 11.5, 3.2, -8.5, 24, .5, (x, y, z, i) => { const f = box(g, C[i % 7], x, y, z, .35, .35, .03); f.rotation.z = Math.PI / 4; });
    for (let x = -9; x <= 3; x += 2.2) crate(g, x, -8.4, 0xd0a060, .8), orb(g, C[(x + 9) / 2.2 | 0 ? ((x + 9) / 2.2 | 0) % 7 : 0], x, 1.0, -8.4, .3);
    box(g, 0xbfe6ff, 7.5, 1.4, -8.8, 4, 2, .3); box(g, 0xf4f1dc, 7.5, 2.5, -8.8, 4.2, .14, .35); for (let i = 0; i < 4; i++) box(g, 0x2b2b45, 5.9 + i * 1.07, 1.4, -8.62, .04, 2, .04);   // 냉장 진열창
    for (let i = 0; i < 3; i++) box(g, C[i + 2], 7.5, .8 + i * .6, -8.6, 3.6, .25, .1);
    [2.2, 4.4, 6.6].forEach((x, i) => { stick(g, 0x5b6056, x, 3.0, 6.9, .02, .6); sign(g, String(i + 1), x, 2.65, 6.9, .6, '#ff8fb8'); box(g, C[i], x + .55, .62, 6.0, .3, .5, .3); });
    for (let x = -10; x <= 10; x += 4) box(g, 0x1f8d86, x, .035, 1.5, 2.4, .02, .12);
    orb(g, 0xb9c4d8, -11.3, 3.0, 7.8, .45); stick(g, 0x5b6056, -11.3, 3.5, 7.8, .02, .6);                                                                // 보안 거울
    [[-10.8, 5], [-10.2, 4.4]].forEach(([x, z], i) => { stick(g, 0xf4f1dc, x, 1.5, z, .01, 3); orb(g, [0xff6f91, 0xffd93b][i], x, 3.1, z, .4).scale.y = 1.2; });  // 풍선
    sign(g, 'EXIT', 11.2, 2.9, 3.5, 1.1, '#37d67a'); sign(g, '카트는 제자리에!', -5, 1.7, 7.4, 1.8, '#9bf0ff');
    paint(g, '🍜', -8.6, 2.4, -8.95, .9, .9, '#fff0c0', 0xc8312a);
  })();

  /* ---------- 마트 창고 ---------- */
  (() => {
    const g = LV.ms.g;
    [-7.3, 7.3].forEach(x => { [-4.5, -1.5, 1.5].forEach(z => { stick(g, 0xf0701a, x, 1.5, z, .05, 3); }); [.5, 1.4, 2.3].forEach(y => box(g, 0xf0701a, x, y, -1.5, .14, .08, 6)); for (let k = 0; k < 6; k++) box(g, [0xb8864a, 0xd0a060, 0x9a6a3a][k % 3], x, .85 + (k % 3) * .9, -4 + Math.floor(k / 3) * 3, .8, .6, 1); });
    [-3.5, 3.5].forEach(x => { stick(g, 0x14121c, x, 3.1, 0, .015, .8); gl(g, 0xfff0a0, x, 2.6, 0, .2); torus(g, 0x14121c, x, 2.6, 0, .25, .015); });
    for (let i = 0; i < 12; i++){ box(g, i % 2 ? 0x14121c : 0xe8b92c, -5.5 + i * 1, .04, 3.6, .5, .03, .2); }
    cyl(g, 0xc8312a, 7.2, .5, 3.6, .28, 1); orb(g, 0x14121c, 7.2, 1.1, 3.6, .1);
    box(g, 0xe8b92c, 4.4, .2, 3.2, 1.9, .14, .8); box(g, 0x8a5a34, 4.4, .7, 3.2, .1, .9, .1);
    sign(g, '지게차 주의 🚜', -3, 2.5, -4.85, 2.2, '#ffd93b'); sign(g, '소화기', 7.6, 1.5, -4.8, .7, '#ff7a8a');
  })();

  /* ---------- 결혼식장 ---------- */
  (() => {
    const g = LV.w1.g;
    chand(g, 0, 3.5, -2, 1.1, 0xf0c640, 0xfff0d0); chand(g, 0, 3.5, 4, 1.1, 0xf0c640, 0xfff0d0); chand(g, -7, 3.4, -4, .6, 0xf0c640, 0xffd1e8); chand(g, 7, 3.4, -4, .6, 0xf0c640, 0xffd1e8);
    [-12.1, 12.1].forEach(x => garland(g, x, 2.9, -8.6, x, 2.9, 8.2, 14, .45, (xx, y, z, i) => gl(g, i % 2 ? 0xfff0a0 : 0xffb0d8, xx, y, z, .09)));
    [-6.5, -4.7, 4.7, 6.5].forEach((x, i) => { box(g, 0xf0a8c0, x, 1.4, -9.0, .9, 2.8, .2); box(g, 0xe8869f, x + .35, 1.4, -8.95, .15, 2.8, .22); });
    [-1.6, 1.6].forEach(x => { cyl(g, 0xffffff, x, 1.2, -8.2, .3, 2.4); for (let i = 0; i < 6; i++) orb(g, i % 2 ? 0xff6f91 : 0xffffff, x + Math.cos(i * 1.1) * .3, 1.0 + i * .35, -7.9, .22); });
    for (let i = 0; i < 40; i++){ const p = orb(g, i % 3 ? 0xff8fb8 : 0xffffff, (R() - .5) * 2.4, .1, -6 + R() * 13.5, .09); p.scale.y = .25; }       // 꽃잎
    [-1, 1].forEach(s => { for (let r = 0; r < 4; r++){ orb(g, 0xff6f91, s * 2.2, .95, -2.7 + r * 1.7, .1); } });                                       // 의자 리본
    [[-10.6, 7.5], [10.6, 7.5]].forEach(([x, z]) => { stick(g, 0xf4f1dc, x, 1, z, .02, 2); [[0, 2.1, 0xff6f91], [.35, 1.9, 0xffffff], [-.3, 1.8, 0xffd93b]].forEach(([dx, y, c]) => orb(g, c, x + dx, y, z, .3)); });  // 풍선 꽃
    paint(g, '💍', -9.6, 1.9, -9.0, 1.1, 1.3, '#ffe8f0', 0xf0c640); paint(g, '🥂', 9.6, 1.9, -9.0, 1.1, 1.3, '#ffe8f0', 0xf0c640);
    box(g, 0x2b2b45, 7, .18, -6.6, 2.8, .36, 1.7); box(g, 0xf4f1dc, 7.9, 1.55, -7.3, .5, .1, .5);                                                // 피아노 받침, 악보
    for (let i = 0; i < 4; i++) box(g, 0xf4f1dc, -11.2, .5 + i * .01, -5 + i * 1.5, .3, .05, .5);
    sign(g, '♥ 환영합니다 ♥', 0, 2.9, 8.7, 4, '#ffd1e8');
  })();

  /* ---------- 신부 대기실 ---------- */
  (() => {
    const g = LV.wb.g;
    for (let i = 0; i < 12; i++){ const a = i / 12 * 6.283; gl(g, 0xfff6c0, -5 + Math.cos(a) * 1.1, 1.8 + Math.sin(a) * 1.0, -4.55, .08); }  // 화장대 전구
    box(g, 0xe8b92c, 5.2, 1.9, -5.0, 2.4, 1.9, .14); box(g, 0xffd1e8, 5.2, 1.9, -4.93, 2.1, 1.6, .05).material = glow(0xffc8e0);
    box(g, 0xfff0f4, 3.85, 1.9, -4.85, .6, 2.2, .1); box(g, 0xfff0f4, 6.55, 1.9, -4.85, .6, 2.2, .1); box(g, 0xe8b92c, 5.2, 3.05, -4.85, 3.6, .08, .1);
    garland(g, -7.5, 3.0, -4.85, 2.5, 3.0, -4.85, 16, .5, (x, y, z, i) => orb(g, C[i % 7], x, y, z, .17));
    const dr = new THREE.Group(); dr.position.set(-4.2, 0, .8); g.add(dr);                                                                           // 마네킹과 드레스
    cyl(dr, 0x5b6056, 0, .05, 0, .3, .1); stick(dr, 0x5b6056, 0, .7, 0, .03, 1.4); orb(dr, 0xf4f1dc, 0, 1.55, 0, .26); cyl(dr, 0xffffff, 0, 1.1, 0, .3, .5);
    const sk = cyl(dr, 0xffffff, 0, .55, 0, .75, 1.0); sk.geometry = new THREE.CylinderGeometry(.3, .8, 1.1, 24, 3); torus(dr, 0xffd1e8, 0, .98, 0, .4, .04, Math.PI / 2);
    cyl(g, 0xfff0f4, 1.5, .05, .6, 1.6, .1); [0, 1, 2].forEach(i => orb(g, [0xffffff, 0xff8fb8, 0xffd93b][i], 6.8, .4 + i * .02, -1.2 + i * .5, .3));
    paint(g, '👰', 0, 2.2, -5.0, .9, 1.1, '#ffe8f0');
    sconce(g, -8.1, 2.2, -1, 0xffd1e8); sconce(g, 8.1, 2.2, -1, 0xffd1e8);
  })();
})();
