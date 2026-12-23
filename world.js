/* 구체적인 소품: 통화 지점(벨보이·신부 어머니), 진짜 같은 지구 */
const WORLD = (() => {
  const glow = c => new THREE.MeshBasicMaterial({color: c, toneMapped: false});
  const gl = (p, c, x, y, z, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), glow(c)); m.position.set(x, y, z); p.add(m); return m; };
  const stick = (p, c, x, y, z, r, h, rx = 0, rz = 0) => { const m = add(p, new THREE.CylinderGeometry(r, r, h, 8), c, x, y, z); m.rotation.set(rx, 0, rz); return m; };
  const torus = (p, c, x, y, z, R, r, rx = 0) => { const m = add(p, new THREE.TorusGeometry(R, r, 8, 24), c, x, y, z); m.rotation.x = rx; return m; };
  const sign = (g, s, x, y, z, w, bg = '#ffd93b', fg = '#231640') => { const p = plate(w, w * .25, (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(5, 5, cw - 10, ch - 10); c.fillStyle = fg; c.font = '700 58px Jua,"Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, cw / 2, ch / 2 + 3, cw - 36); }, 512, 128); p.position.set(x, y, z); g.add(p); return p; };
  const clear = s => s.g.children.filter(c => !c.isSprite).forEach(c => s.g.remove(c));
  const find = (lv, name) => LV[lv].spots.find(s => s.name === name);

  /* ---------- 벨보이 통화: 놋쇠 데스크 + 다이얼 전화기 + 호출벨 + 열쇠판 + 짐 수레 ---------- */
  function bellboy(s){
    clear(s); const g = s.g;
    box(g, 0x6b4a2a, 0, .45, 0, 2.6, .9, 1.1); box(g, 0x8a5a34, 0, .45, .56, 2.3, .6, .05);
    box(g, 0xe8b92c, 0, .96, 0, 2.8, .13, 1.25); box(g, 0xe8b92c, 0, .1, .02, 2.8, .14, 1.2);
    [-1, 0, 1].forEach(i => orb(g, 0xe8b92c, i * .75, .45, .6, .09));
    // 다이얼 전화기 (빨강)
    box(g, 0xc8312a, -.55, 1.18, .05, .85, .28, .62); box(g, 0xa8231f, -.55, 1.04, .05, .95, .08, .7);
    cyl(g, 0xf4f1dc, -.55, 1.34, .1, .22, .05); for (let i = 0; i < 8; i++) gl(g, 0x231640, -.55 + Math.cos(i * .78) * .14, 1.375, .1 + Math.sin(i * .78) * .14, .028);
    const hs = box(g, 0xc8312a, -.55, 1.5, -.12, .95, .13, .2); [-.47, .47].forEach(x => orb(g, 0xc8312a, -.55 + x, 1.5, -.12, .17));
    for (let i = 0; i < 14; i++) orb(g, 0x14121c, -1.05 - Math.sin(i * .45) * .12 - i * .02, 1.45 - i * .08 + Math.cos(i * 1.4) * .02, -.1 + i * .045, .035);   // 꼬불 전화선
    // 호출벨
    cyl(g, 0xe8b92c, .65, 1.06, .12, .36, .08); orb(g, 0xf0c640, .65, 1.2, .12, .3).scale.y = .7; gl(g, 0xff5a7a, .65, 1.42, .12, .07);
    box(g, 0xf4f1dc, 1.0, 1.0, .38, .4, .03, .26);                                                // 메모지
    // 열쇠판
    box(g, 0x4a3018, 0, 1.95, -.48, 2.2, 1.0, .1); box(g, 0xe8b92c, 0, 2.48, -.48, 2.3, .08, .14);
    for (let i = 0; i < 6; i++){ const x = -.9 + i * .36; box(g, 0xe8b92c, x, 2.3, -.4, .05, .08, .06); torus(g, 0xe8b92c, x, 2.12, -.38, .07, .018); stick(g, 0xe8b92c, x, 1.9, -.38, .018, .36); box(g, [0xff5a7a, 0x49b8d8, 0xb6ff3b][i % 3], x, 1.7, -.36, .12, .16, .03); }
    // 짐 수레 + 가방
    const cx = 2.0; box(g, 0xe8b92c, cx, .22, .15, 1.1, .1, .8); [-.5, .5].forEach(x => stick(g, 0xe8b92c, cx + x, 1.1, -.2, .035, 1.8)); box(g, 0xe8b92c, cx, 1.95, -.2, 1.1, .07, .07);
    [[-.5, .3], [.5, .3], [-.5, 0], [.5, 0]].forEach(([x, z]) => cyl(g, 0x14121c, cx + x, .1, .15 + z, .1, .08).rotation.z = Math.PI / 2);
    box(g, 0x2c6fd0, cx - .1, .6, .15, .8, .55, .55); box(g, 0xffb347, cx + .05, 1.1, .12, .6, .4, .5); torus(g, 0x231640, cx + .05, 1.35, .12, .14, .025);
    // 벨보이 모자
    cyl(g, 0xc8312a, -1.15, 1.18, .45, .24, .2); cyl(g, 0xe8b92c, -1.15, 1.3, .45, .26, .04);
  }

  /* ---------- 신부 어머니 통화: 하객 접수대 + 꽃병 + 휴대폰 + 방명록 + 핸드백 ---------- */
  function mom(s){
    clear(s); const g = s.g;
    cyl(g, 0xffffff, 0, .45, 0, 1.15, .9); cyl(g, 0xf4f1dc, 0, .93, 0, 1.28, .08);
    cyl(g, 0xff8fb8, 0, .72, 0, 1.18, .1);                                                          // 리본 띠
    for (let i = 0; i < 9; i++){ const a = i * .7; orb(g, 0xff6f91, Math.cos(a) * 1.18, .72, Math.sin(a) * 1.18, .1); }
    // 꽃병과 꽃다발
    cyl(g, 0xbfe6ff, -.7, 1.18, .05, .17, .45); cyl(g, 0x6fae3c, -.7, 1.6, .05, .03, .5);
    [[0, .0, 0xff6f91], [.25, -.1, 0xffffff], [-.22, -.05, 0xffd93b], [.1, .2, 0xff8fb8], [-.1, .18, 0xffffff], [.02, -.22, 0xc490ff]].forEach(([x, z, c], i) => orb(g, c, -.7 + x, 1.78 + (i % 3) * .1, .05 + z, .2));
    // 휴대폰 (벨 울리는 중)
    const ph = box(g, 0xff6f91, .15, 1.34, .1, .4, .72, .09); ph.rotation.x = -.35; const sc = box(g, 0x9bf0ff, .15, 1.36, .15, .33, .6, .02); sc.rotation.x = -.35; sc.material = glow(0x9bf0ff);
    [.46, .64].forEach((r, i) => { const t = torus(g, 0xfff0a0, .15, 1.62, .15, r, .022, 0); t.material = glow(0xfff0a0); t.material.transparent = true; t.material.opacity = .85 - i * .35; t.scale.y = .6; });
    // 방명록 + 깃털 펜
    box(g, 0xffffff, .78, 1.0, .35, .78, .06, .56); box(g, 0xd85a8a, .4, 1.0, .35, .05, .08, .6); [0, 1, 2, 3].forEach(i => box(g, 0x9bb0c8, .82, 1.04, .2 + i * .1, .5, .01, .02));
    stick(g, 0xe8b92c, 1.1, 1.22, .5, .02, .55, .2, .5); orb(g, 0xffffff, 1.28, 1.44, .55, .13).scale.set(.4, 1.3, .3); orb(g, 0x231640, 1.2, 1.0, .65, .06);
    // 핸드백, 풍선, 하객 이름표
    box(g, 0x7a52d1, -1.45, .3, .9, .6, .45, .3); torus(g, 0xe8b92c, -1.45, .6, .9, .17, .025); orb(g, 0xffd93b, -1.45, .33, 1.06, .05);
    [[-1.7, 0xff6f91], [-1.45, 0xffffff], [-1.2, 0xffd93b]].forEach(([x, c], i) => { stick(g, 0xf4f1dc, x, 1.4 + i * .1, -.5, .01, 1.8 - i * .1); orb(g, c, x, 2.4 + i * .1, -.5, .32).scale.y = 1.2; });
    sign(g, '하객 접수', 0, 1.65, -.65, 1.5, '#ffd1e8');
  }

  function init(){
    const b = find('h1', '벨보이 통화'), m = find('w1', '신부 어머니 통화');
    if (b) bellboy(b); if (m) mom(m);
  }

  /* ---------- 진짜 같은 지구: 대륙·바다·사막·극지방 얼음·구름·대기 ---------- */
  const hash = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
  const sm = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  function vnoise(x, y, z){
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi);
    const h = (a, b, c) => hash(xi + a, yi + b, zi + c);
    return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), xf), mix(h(0, 1, 0), h(1, 1, 0), xf), yf), mix(mix(h(0, 0, 1), h(1, 0, 1), xf), mix(h(0, 1, 1), h(1, 1, 1), xf), yf), zf);
  }
  const fbm = (x, y, z, o = 5) => { let a = .5, f = 1, s = 0; for (let i = 0; i < o; i++){ s += a * vnoise(x * f, y * f, z * f); a *= .5; f *= 2.05; } return s; };
  const rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
  const lerpC = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  let texEarth = null, texCloud = null;
  function textures(){
    if (texEarth) return;
    const W = 768, H = 384, cv = document.createElement('canvas'), cc = document.createElement('canvas'); cv.width = cc.width = W; cv.height = cc.height = H;
    const g = cv.getContext('2d'), gc = cc.getContext('2d'), im = g.createImageData(W, H), ic = gc.createImageData(W, H);
    const deep = rgb(0x0b2f6b), shallow = rgb(0x2a7fc4), sand = rgb(0xd9c27a), grass = rgb(0x4f9a45), forest = rgb(0x2f7a3a), rock = rgb(0x8a7a5a), snow = rgb(0xf4f8ff);
    for (let y = 0; y < H; y++){
      const lat = (.5 - (y + .5) / H) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
      for (let x = 0; x < W; x++){
        const lon = (x + .5) / W * Math.PI * 2, px = cl * Math.cos(lon), pz = cl * Math.sin(lon), py = sl;
        const e = fbm(px * 1.7 + 3, py * 1.7 + 3, pz * 1.7 + 3, 6), dry = fbm(px * 2.6 + 9, py * 2.6, pz * 2.6 + 4, 4);
        const i = (y * W + x) * 4; let c;
        if (e < .52) c = lerpC(deep, shallow, Math.max(0, Math.min(1, (e - .36) / .16)) ** 1.6);
        else {
          const h = (e - .52) / .26;
          const aridity = Math.max(0, 1 - Math.abs(Math.abs(py) - .38) / .28) * dry * 1.5;
          c = h < .12 ? lerpC(sand, grass, h / .12) : lerpC(grass, forest, Math.min(1, (h - .12) / .3));
          if (aridity > .55) c = lerpC(c, sand, Math.min(1, (aridity - .55) * 3));
          if (h > .6) c = lerpC(c, rock, Math.min(1, (h - .6) * 4));
          if (h > .85) c = lerpC(c, snow, Math.min(1, (h - .85) * 6));
        }
        const ice = Math.max(0, Math.abs(py) - .82 + (fbm(px * 5, py * 5, pz * 5, 3) - .5) * .12) * 14; if (ice > 0) c = lerpC(c, snow, Math.min(1, ice));
        im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255;
        const cloud = Math.max(0, Math.min(1, (fbm(px * 2.4 + 20, py * 4.2 + 7, pz * 2.4 + 11, 5) - .5) * 4.2));
        ic.data[i] = ic.data[i + 1] = ic.data[i + 2] = 255; ic.data[i + 3] = cloud * 235;
      }
    }
    g.putImageData(im, 0, 0); gc.putImageData(ic, 0, 0);
    texEarth = new THREE.CanvasTexture(cv); texEarth.encoding = THREE.sRGBEncoding; texEarth.anisotropy = 4;
    texCloud = new THREE.CanvasTexture(cc); texCloud.encoding = THREE.sRGBEncoding;
  }
  function earth(r = 1){
    textures();
    const grp = new THREE.Group(), planet = new THREE.Group(); grp.add(planet);
    planet.add(new THREE.Mesh(new THREE.SphereGeometry(r, 64, 40), new THREE.MeshPhongMaterial({map: texEarth, shininess: 28, specular: 0x24466a})));
    const clouds = new THREE.Mesh(new THREE.SphereGeometry(r * 1.018, 64, 40), new THREE.MeshLambertMaterial({map: texCloud, transparent: true, depthWrite: false}));
    planet.add(clouds);
    grp.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.09, 48, 32), new THREE.MeshBasicMaterial({color: 0x5fa8ff, transparent: true, opacity: .2, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false})));
    grp.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.035, 48, 32), new THREE.MeshBasicMaterial({color: 0x9fd0ff, transparent: true, opacity: .1, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false})));
    grp.userData.spin = (t, k = 1) => { planet.rotation.y = t * .25 * k; clouds.rotation.y = t * .06 * k; };
    return grp;
  }
  return {init, earth, sign, glow, gl, stick, torus, clear, find};
})();
WORLD.init();
