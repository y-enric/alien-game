/* 공항 탈출: 분장 → 물건 찾기 → 스몰토크 → 탑승 */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const mix = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
let mode = 'title', who = 'man', brush = false, painting = false, rushLeft = 0, icons = null;
const show = m => { mode = m; document.querySelectorAll('.screen:not(#loading)').forEach(s => s.classList.toggle('on', s.id === m)); };

let ac = null;
const audio = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
function beep(f, d = .15, type = 'triangle', to = f){ try { const a = audio(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(Math.max(.0002, .08 * (window.sfxVol ?? 1)), t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d); } catch (e) {} }
let speech = null;
const speak = (text, id) => { try { if (speech) speech.stop(); speech = Voice.say(audio(), text, id); } catch (e) {} };

/* 찰흙 빚기: 한 명씩 만들며 화면을 갱신 */
function load(jobs, then){
  const todo = jobs.filter(([k, id]) => !Stage.has(k, id));
  if (!todo.length) return then();
  $('loading').classList.add('on'); let i = 0;
  const step = () => {
    if (i === todo.length){ $('loading').classList.remove('on'); return then(); }
    $('loadText').textContent = `찰흙 빚는 중… ${i + 1}/${todo.length}`;
    setTimeout(() => { Stage.build(...todo[i++]); step(); }, 30);
  };
  step();
}

/* ---------- 분장 ---------- */
Stage.init($('c3d'));
[['man', '🧑', '남자', '편의점 가던 길'], ['woman', '👩', '여자', '밤샘 공부 중']].forEach(([key, face, name, sub]) => {
  const b = document.createElement('button'); b.className = 'pick' + (key === 'man' ? ' on' : ''); b.innerHTML = `<i>${face}</i><b>${name}</b><small>${sub}</small>`; b.dataset.who = key;
  b.onclick = () => { audio(); who = key; beep(500, .12, 'triangle', 900); [...$('who').children].forEach(c => c.classList.toggle('on', c === b)); load([['me', key]], () => Stage.set('me', key)); };
  $('who').appendChild(b);
});
$('start').onclick = () => { audio(); load([['me', who]], () => { Stage.set('me', who); startIntro(); }); };
load([['me', 'man'], ['off', 'mz']], () => { Stage.set('me', 'man'); Stage.set('off', 'mz'); });

function startRush(){
  show('rush'); $('rushTitle').textContent = rushNext ? '🎭 2차 변신! 새 위장 신분을 만들어라 (20초)' : '🚨 20초 안에 외계인이 돼라!'; Stage.clearDisguise(); Stage.turn('me', 0); brush = false; rushLeft = 20;
  icons = icons || Stage.icons();
  const tray = $('tray'); tray.textContent = '';
  const paint = document.createElement('div'); paint.className = 'item'; paint.id = 'tube'; paint.textContent = '🟢 물감';
  paint.onclick = () => { brush = !brush; paint.classList.toggle('on', brush); };
  tray.appendChild(paint);
  mix(Object.keys(Stage.GEAR)).forEach(key => {
    const item = document.createElement('div'); item.className = 'item'; item.dataset.key = key;
    const img = document.createElement('img'); img.src = icons[key]; img.alt = Stage.GEAR[key].name; item.appendChild(img);
    item.onpointerdown = e => {
      e.preventDefault(); brush = false; paint.classList.remove('on');
      const g = $('ghost'); g.src = img.src; g.style.display = 'block';
      const move = ev => { g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; };
      const up = ev => {
        removeEventListener('pointermove', move); removeEventListener('pointerup', up); g.style.display = 'none';
        if (mode !== 'rush') return;
        const moved = Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 25;
        if (Stage.addPiece(key, moved ? ev.clientX : null, moved ? ev.clientY : null)) beep(500, .12, 'triangle', 900);
      };
      move(e); addEventListener('pointermove', move); addEventListener('pointerup', up);
    };
    tray.appendChild(item);
  });
}
function endRush(){
  if (mode !== 'rush') return;
  painting = false; $('ghost').style.display = 'none';
  const good = new Set(Stage.list().filter(p => p.right).map(p => p.key)).size;
  startSus = Math.round(clamp(35 - Stage.coverage() * 15 - good * 4, 5, 35));
  if (rushNext){ rushNext = false; return showStory(); }
  show('brief');
}
$('done').onclick = endRush;

/* ---------- 공항: 1층, 2층, 화장실 ---------- */
const {lin} = CLAY;
const world = new THREE.Scene(); world.background = lin(0x2a1a52);
const cam = new THREE.PerspectiveCamera(36, 1, .5, 200);
world.add(new THREE.HemisphereLight(lin(0xfff2e0), lin(0x4a3470), 1.1));
const sun = new THREE.DirectionalLight(lin(0xffe9c8), 1.5); sun.position.set(-8, 18, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -18, right: 18, top: 18, bottom: -18, far: 60}); sun.shadow.bias = -.0008; sun.shadow.normalBias = .05; world.add(sun);

const mats = {};
const mat = c => mats[c] || (mats[c] = CLAY.material({color: lin(c)}));
function add(parent, geo, color, x, y, z){ const m = new THREE.Mesh(geo, mat(color)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
/* 찰흙처럼 모서리가 눌리고 울퉁불퉁한 덩어리 */
const wob = (x, y, z, k) => CLAY.noise(x * 2.3 + k, y * 2.3, z * 2.3) + CLAY.noise(x * 7, y * 7 + k, z * 7) * .4;
function rgeo(w, h, d, r){
  const g = new THREE.BoxGeometry(w, h, d, Math.max(2, Math.round(w / .3)), Math.max(2, Math.round(h / .3)), Math.max(2, Math.round(d / .3)));
  const p = g.attributes.position, nr = g.attributes.normal, v = new THREE.Vector3(), inner = new THREE.Vector3(), dl = new THREE.Vector3();
  r = Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01);
  for (let i = 0; i < p.count; i++){
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    inner.set(clamp(v.x, -w / 2 + r, w / 2 - r), clamp(v.y, -h / 2 + r, h / 2 - r), clamp(v.z, -d / 2 + r, d / 2 - r));
    dl.subVectors(v, inner); dl.divideScalar(dl.length() || 1);
    v.copy(inner).addScaledVector(dl, r); v.addScaledVector(dl, wob(v.x, v.y, v.z, 1) * .04);
    p.setXYZ(i, v.x, v.y, v.z); nr.setXYZ(i, dl.x, dl.y, dl.z);
  }
  return g;
}
const box = (p, c, x, y, z, w, h, d) => add(p, Math.min(w, h, d) < .12 ? new THREE.BoxGeometry(w, h, d) : rgeo(w, h, d, Math.min(.16, Math.min(w, h, d) * .3)), c, x, y, z);
function lump(geo, amp, axis){
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++){
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = axis ? Math.hypot(x, z) : Math.hypot(x, y, z); if (l < 1e-3) continue;
    const k = wob(x, y, z, 3) * amp / l; p.setXYZ(i, x + x * k, axis ? y : y + y * k, z + z * k);
  }
  geo.computeVertexNormals(); return geo;
}
const cyl = (p, c, x, y, z, r, h) => add(p, lump(new THREE.CylinderGeometry(r, r * 1.08, h, 28, Math.max(2, Math.round(h / .3))), .06, true), c, x, y, z);
const orb = (p, c, x, y, z, r) => add(p, lump(new THREE.SphereGeometry(r, 28, 18), .09, false), c, x, y, z);
function label(text, bg = '#ffd93b'){
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
  const g = cv.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#231640'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 114);
  g.fillStyle = '#231640'; g.font = '700 58px Jua,"Malgun Gothic",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68);
  const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, toneMapped: false, depthTest: false})); s.scale.set(2.6, .65, 1); s.renderOrder = 5; return s;
}
function icon(txt){
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'); g.font = '96px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 70);
  const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, toneMapped: false, depthTest: false})); s.scale.set(1.8, 1.8, 1); s.renderOrder = 6; return s;
}

const LV = {}, LVN = {'1': '1층', '2': '2층', wc: '화장실'};
let cur = '1';
function level(id, W, D, floor, alt, wall, windows){
  const g = new THREE.Group(); world.add(g);
  box(g, floor, 0, -.25, 0, W * 2 + 1, .5, D * 2 + 1);
  for (let i = -W; i < W; i += 3) for (let j = -D; j < D; j += 3) if (((i + j) / 3) % 2 === 0) box(g, alt, i + 1.5, .01, j + 1.5, 3, .02, 3);
  if (windows){ box(g, wall, 0, .55, -D - .6, W * 2 + 1, 1.3, .5); [-12, -6, 0, 6, 12].forEach(x => box(g, wall, x, 1.2, -D - .6, 1.8, 2.9, .5)); box(g, 0xe8b92c, 0, 2.75, -D - .6, W * 2 + 1, .3, .5); [-9, -3, 3, 9].forEach(x => box(g, 0xe8b92c, x, 1.9, -D - .6, .16, 1.7, .16)); }
  else box(g, wall, 0, 1.2, -D - .6, W * 2 + 1, 2.9, .5);
  return LV[id] = {id, g, W, D, spots: []};
}
level('1', 12, 9, 0x8f7fbf, 0x7d6db0, 0x4a3485, true);
level('2', 12, 9, 0x7fa8c8, 0x6d97b8, 0x2f4a7a, true);
level('wc', 6, 3, 0xcfe8e4, 0xb9dcd6, 0x49b8d8, false);
/* 벽 장식: 안내판, 포스터, 창밖 행성과 비행기, 바닥 화살표 */
function plate(w, h, draw, cw = 256, ch = 256){
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; draw(cv.getContext('2d'), cw, ch);
  const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: tex, toneMapped: false}));
}
/* 창밖을 지나가는 클레이 비행기들 */
const flyers = [];
function flyer(g, wx, back, i, n){
  const pl = makePlane([0xf4f1dc, 0xffb347, 0x8fe0f0, 0xffd1e8][(i + n) % 4], [0xc8312a, 0x2c6fd0, 0x2c9c94, 0x7a3fa8][(i + n * 2) % 4]);
  pl.position.set(wx, 1.4, back + .45); pl.scale.setScalar(.55); g.add(pl);
  flyers.push({pl, wx, dir: (i + n) % 2 ? -1 : 1, speed: .05 + ((i * 7 + n * 3) % 5) * .012, off: i * .27 + n * .13, up: (i + n) % 3 !== 1});
}
function flyAll(t){
  movers.forEach(m => m.fn(t));
  flyers.forEach(f => {
    const p = (t * f.speed + f.off) % 1, s = .55 * Math.min(1, p * 6, (1 - p) * 6);
    f.pl.position.x = f.wx + f.dir * (-1.75 + p * 3.5);
    f.pl.position.y = f.up ? 1.0 + p * 1.0 : 2.0 - p * .8;
    f.pl.scale.set(s * f.dir, s, s);
    f.pl.rotation.z = (f.up ? .2 : -.16) * f.dir; f.pl.rotation.x = Math.sin(t * 2 + f.off * 9) * .05;
  });
}
/* ---------- 세트장: 활주로, 체크인, 보안 검색, 수하물, 가게 ---------- */
const movers = [];
/* 외계인 비행기: 통통한 동체에 박힌 발광 창문, 눈 달린 조종석, 더듬이, 문어 다리 */
function makePlane(body, acc){
  const pl = new THREE.Group(), A = .95, B = .28;
  const lit = c => new THREE.MeshBasicMaterial({color: c, toneMapped: false});
  const ball = (m, x, y, z, r) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); o.position.set(x, y, z); pl.add(o); return o; };
  add(pl, new THREE.SphereGeometry(1, 40, 24), body, 0, 0, 0).scale.set(A, B, B);
  // 창문: 동체 표면 위치를 계산해 붙인다 (뜨지 않게)
  const glass = lit(0xb6ff3b), rim = lit(0x231640), e = .32;
  for (let k = 0; k < 6; k++) [-1, 1].forEach(s => {
    const x = -.55 + k * .19, q = Math.sqrt(1 - (x / A) ** 2), y = B * q * Math.sin(e), z = s * B * q * Math.cos(e);
    const n = new THREE.Vector3(x / (A * A), y / (B * B), z / (B * B)).normalize();
    [[rim, .072, .004], [glass, .054, .012]].forEach(([m, r, out]) => {
      const w = ball(m, x + n.x * out, y + n.y * out, z + n.z * out, r);
      w.scale.z = .28; w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    });
  });
  // 조종석: 앞을 보는 커다란 외눈
  ball(lit(0xfdfdf2), .76, .1, 0, .2);
  ball(lit(acc), .93, .12, 0, .095);
  ball(rim, 1.005, .125, 0, .048);
  // 지느러미 날개 + 끝에 달린 발광 엔진
  [-1, 1].forEach(s => {
    const wing = add(pl, new THREE.SphereGeometry(1, 28, 14), acc, -.2, -.06, s * .58);
    wing.scale.set(.3, .055, .58); wing.rotation.y = s * .38;
    add(pl, new THREE.SphereGeometry(1, 20, 14), 0x55556a, -.4, -.08, s * 1.07).scale.set(.27, .13, .13);
    ball(lit(0x7cf0ff), -.65, -.08, s * 1.07, .1);
    const fin = add(pl, new THREE.SphereGeometry(1, 20, 12), acc, -.82, .3, s * .17);
    fin.scale.set(.19, .34, .045); fin.rotation.set(s * .5, 0, .5);
    // 더듬이 안테나
    const stem = add(pl, new THREE.CylinderGeometry(.018, .025, .42, 8), acc, .3, .43, s * .13);
    stem.rotation.x = s * .4;
    ball(lit(0xff5ad1), .3, .64, s * .21, .065);
    // 착륙용 문어 다리
    [.35, -.35].forEach(x => { for (let j = 0; j < 4; j++) add(pl, new THREE.SphereGeometry(.082 - j * .012, 14, 10), acc, x + j * j * .014, -.27 - j * .085, s * (.14 + j * .035)); });
  });
  ball(lit(0xffd93b), -.98, 0, 0, .09);
  return pl;
}
function stageSet(g, n, D){
  const glow = c => new THREE.MeshBasicMaterial({color: c}), z0 = -D - 6.4;
  box(g, 0x55507a, 0, -.3, -D - 5.2, 56, .5, 9.6);                 // 주기장
  box(g, 0x2a2a40, 0, -.02, z0, 56, .06, 3.4);                      // 활주로
  for (let i = -13; i <= 13; i++) box(g, 0xf4f1dc, i * 2, .02, z0, .9, .03, .12);
  for (let i = -9; i <= 9; i++) [-1.9, 1.9].forEach(s => { const l = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), glow(i % 2 ? 0xffd93b : 0x7cf0c8)); l.position.set(i * 3, .1, z0 + s); g.add(l); });
  cyl(g, 0xd7c9f2, -11.5, 3, -D - 8.6, 1, 6); cyl(g, 0x7fe0f0, -11.5, 6.4, -D - 8.6, 1.7, 1.1); cyl(g, 0xe8523a, -11.5, 7.2, -D - 8.6, 1.9, .3);   // 관제탑
  const park = makePlane(0xf4f1dc, 0x2c6fd0); park.scale.setScalar(1.5); park.position.set(n ? 9.5 : -7, .75, -D - 3); g.add(park);
  if (n){ box(g, 0xd7c9f2, 9.5, 1.5, -D - 1.9, 1.3, 1.3, 2.2); box(g, 0xe8b92c, 9.5, .6, -D - 1.9, .3, 1.2, .3); }
  const taxi = makePlane(0xffb347, 0xc8312a); taxi.scale.setScalar(1.3); g.add(taxi);
  movers.push({fn: t => { const p = (t * .03 + .1) % 1; taxi.position.set(-30 + p * 60, .6, z0 - .2); }});
  const jet = makePlane(0x8fe0f0, 0x7a3fa8); g.add(jet);
  movers.push({fn: t => { const p = (t * .05 + n * .4) % 1, x = 30 - p * 60, up = Math.max(0, -4 - x); jet.scale.set(-1.3, 1.3, 1.3); jet.position.set(x, .6 + up * .24, z0 + .2); jet.rotation.z = up > 0 ? -.3 : 0; }});
  const train = new THREE.Group(); box(train, 0xf0701a, 0, .35, 0, .9, .5, .6);
  [0x7a52d1, 0x37d67a, 0xff6f91].forEach((c, i) => box(train, c, -(i + 1) * 1.2, .3, 0, 1, .4, .7)); g.add(train);
  movers.push({fn: t => { train.position.set(-22 + ((t * .06 + n * .3) % 1) * 44, 0, -D - 2.2); }});
}
function setpieces(n, g, D){
  const sign = (s, x, y, z, w, bg = '#ffd93b') => { const p = plate(w, w * .27, (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#231640'; c.lineWidth = 10; c.strokeRect(5, 5, cw - 10, ch - 10); c.fillStyle = '#231640'; c.font = '700 58px Jua,"Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, cw / 2, ch / 2 + 3); }, 512, 138); p.position.set(x, y, z); g.add(p); return p; };
  const awning = (x, z, w, d, c1) => { box(g, c1, x, 2.85, z, w, .25, d); [-1, 1].forEach(s => cyl(g, 0xe8b92c, x + s * (w / 2 - .2), 1.4, z + d / 2 - .2, .12, 2.8)); };
  if (!n){
    [1.2, 3.6, 6].forEach((x, i) => {                                                      // 체크인 카운터
      box(g, 0x1f8d86, x, .55, -7.4, 1.8, 1.1, .8); box(g, 0xe8b92c, x, 1.13, -7.4, 1.9, .14, .9); box(g, 0x14121c, x, 1.65, -7.45, .7, .5, .1);
      box(g, 0x2b2b45, x, .4, -8.5, 1.4, .25, .9); cyl(g, 0x5b6056, x, 2.1, -7.4, .04, 1.6); sign('체크인 ' + 'ABC'[i], x, 2.95, -7.3, 1.6, '#8fe0c8');
    });
    box(g, 0xf4f1dc, 9.8, 1.1, -6.2, .35, 2.2, .5); box(g, 0xf4f1dc, 11.4, 1.1, -6.2, .35, 2.2, .5); box(g, 0xe8b92c, 10.6, 2.25, -6.2, 2, .3, .5);   // 보안 검색
    box(g, 0x2b2b45, 10.6, .45, -4.7, 1.2, .3, 2.4); [-.3, .3].forEach(s => box(g, 0x49b8d8, 10.6 + s, .7, -4.2, .5, .15, .4));
    sign('보안 검색', 10.6, 2.95, -6, 2, '#ff8fb8'); [-1, 1].forEach(s => { cyl(g, 0xe8b92c, 8.7, .5, -4.6 + s * 1.3, .07, 1); });
    cyl(g, 0x5b6056, -6.8, .15, -.2, 2.4, .3); const belt = new THREE.Mesh(new THREE.TorusGeometry(1.7, .35, 10, 40), mat(0x2b2b45)); belt.rotation.x = Math.PI / 2; belt.position.set(-6.8, .45, -.2); g.add(belt);   // 수하물 수취대
    const ring = new THREE.Group(); ring.position.set(-6.8, .75, -.2); g.add(ring);
    [0xd0682c, 0x2c9c94, 0xc8312a, 0x7a52d1, 0xf0701a].forEach((c, i) => { const b = box(ring, c, Math.cos(i * 1.2566) * 1.7, 0, Math.sin(i * 1.2566) * 1.7, .7, .55, .5); b.rotation.y = -i * 1.2566; });
    movers.push({fn: t => { ring.rotation.y = -t * .4; }}); sign('수하물 수취대', -6.8, 2.6, -.2, 2.2, '#b98aff');
  } else {
    box(g, 0xb98aff, -8, 1.4, -8.7, 4, 2.8, .25); [-1, 1].forEach(s => box(g, 0xb98aff, -8 + s * 2, 1.4, -7.1, .25, 2.8, 3.4)); awning(-8, -6.9, 4.4, 3.6, 0xe85a9a); sign('면세점', -8, 2.2, -5.2, 2.4, '#ffd1e8');
    awning(-1, -6.4, 3.8, 3, 0xc8312a); sign('카페', -1, 2.2, -4.9, 1.6, '#ffe8c8');
    box(g, 0x2c6fd0, 6.4, .6, -6.6, 2, 1.2, .8); box(g, 0x14121c, 6.4, 1.5, -6.7, .7, .5, .1); sign('탑승 게이트 7', 9.5, 3.05, -7.6, 2.6, '#9bf0ff');
    [0, 1, 2].forEach(i => { box(g, 0x3d6fb5, 7.2 + i * 1.2, .5, -5, 1, .2, .8); box(g, 0x3d6fb5, 7.2 + i * 1.2, .95, -5.35, 1, .8, .16); });
  }
}
/* ---------- 인형의 집 단면: 구역 바닥, 칸막이, 양옆 벽, 소품 ---------- */
function dollhouse(){
  const rug = (g, c, x, z, w, d) => { box(g, c, x, .035, z, w, .07, d); box(g, 0xf4f1dc, x, .075, z, w - .5, .02, d - .5).material.opacity = 1; };
  const half = (g, c, x, z, w, d) => { box(g, c, x, .45, z, w, .9, d); box(g, 0xe8b92c, x, .95, z, w + .05, .1, d + .05); };
  const table = (g, x, z, c = 0xd0a060) => { cyl(g, 0x7a5a3a, x, .35, z, .12, .7); cyl(g, c, x, .75, z, .7, .1); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => cyl(g, [0xe85a9a, 0x37d67a, 0x49b8d8, 0xffd93b][(a + 2 * b + 3) % 4], x + a * 1.05, .3, z + b * 1.05, .3, .5)); };
  const bench = (g, x, z, n, c) => { for (let i = 0; i < n; i++){ box(g, c, x + i * 1.1, .3, z, 1, .25, .8); box(g, c, x + i * 1.1, .7, z - .35, 1, .7, .16); } };
  const cart = (g, x, z, c) => { box(g, 0xb9bfd0, x, .7, z, 1.1, .08, .7); [[-.5, -.3], [.5, -.3], [-.5, .3], [.5, .3]].forEach(([a, b]) => cyl(g, 0x5b6056, x + a, .35, z + b, .05, .7)); box(g, c, x, 1, z, .8, .5, .5); box(g, 0xb9bfd0, x - .55, 1.1, z, .06, .8, .7); };
  const lamp = (g, x, z, c = 0xfff0a0) => { cyl(g, 0x5b6056, x, 3.4, z, .03, 1.2); const s = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 8), new THREE.MeshBasicMaterial({color: c})); s.position.set(x, 2.75, z); g.add(s); };
  const kiosk = (g, x, z, c, s) => { box(g, c, x, .7, z, .9, 1.4, .7); box(g, 0x14121c, x, 1.0, z + .36, .6, .5, .05); box(g, 0xffd93b, x, 1.55, z, 1, .14, .8); };
  ['1', '2'].forEach((id, n) => {
    const L = LV[id], g = L.g, W = L.W, D = L.D;
    [-1, 1].forEach(s => { box(g, n ? 0x2f4a7a : 0x4a3485, s * (W + .6), 1.2, 0, .5, 2.9, D * 2 + 1); box(g, 0xe8b92c, s * (W + .6), 2.75, 0, .6, .3, D * 2 + 1); box(g, 0xe8b92c, s * (W + .5), .15, 0, .5, .3, D * 2 + 1);
      for (let z = -6; z <= 6; z += 6) box(g, 0x7fe0f0, s * (W + .33), 1.5, z, .12, 1.2, 2.2); });
    box(g, 0xe8b92c, 0, .1, D + .55, W * 2 + 1.4, .3, .35); box(g, 0xd7c9f2, 0, -.1, D + .62, W * 2 + 1.4, .35, .2);
    for (let x = -W + 2; x <= W - 2; x += 4) for (let z = -D + 3; z <= D - 2; z += 6) lamp(g, x, z, [0xfff0a0, 0xffc8e8, 0xc8f0ff][(x + z + 40) % 3]);
    if (!n){
      rug(g, 0xc8312a, -8.5, 5.5, 6, 3.4); table(g, -9.3, 5.4); table(g, -7.2, 5.8, 0xf0701a);          // 푸드코트
      half(g, 0xe8b92c, -5.4, 5.5, .3, 3.6); half(g, 0xe8b92c, -8.5, 7.4, 6.3, .3);
      rug(g, 0x2c9c94, 3.5, 5.8, 5.4, 3); bench(g, 1.5, 5.6, 4, 0x37d67a); bench(g, 1.5, 7, 4, 0x37d67a);   // 대기 라운지
      rug(g, 0xffb347, 9.4, 6.3, 4.4, 3.4); [0, 1, 2, 3].forEach(i => orb(g, [0xff6f91, 0x7cf0c8, 0xffd93b, 0x7a52d1][i], 8.3 + i * .75, .4, 6 + (i % 2) * .8, .4));   // 어린이 놀이터
      half(g, 0x37d67a, 9.4, 4.4, 4.5, .25);
      cart(g, -3.3, 2.4, 0xd0682c); cart(g, -2.4, 3.2, 0x7a52d1); cart(g, 4.2, -2.2, 0xc8312a);
      kiosk(g, 5.4, 1.2, 0x2c6fd0); kiosk(g, -11, -2.8, 0xe85a9a); kiosk(g, -11, 2.4, 0x37d67a);
      half(g, 0x7a3fa8, -9.3, -4.4, 3.4, .25);
      [-3, -1, 1].forEach(i => box(g, 0xd7c9f2, 0, .09, i * 2, 6, .02, .15));
    } else {
      rug(g, 0xc8312a, -8, 2.2, 6, 3.6); table(g, -9.2, 2.2); table(g, -6.8, 2.4, 0xf0701a);              // 라운지 카페석
      rug(g, 0x7a3fa8, 1.2, 4.6, 7, 3.6); bench(g, -1.2, 4.8, 5, 0xe85a9a); bench(g, -1.2, 6.2, 5, 0xe85a9a);  // 탑승 대기실
      half(g, 0xe8b92c, 1.2, 2.7, 7.3, .25);
      rug(g, 0x2c9c94, 9.2, 5.8, 4.8, 3.4); cart(g, 8.2, 6, 0x7a52d1); cart(g, 9.6, 6.6, 0xd0682c); kiosk(g, 11.2, 3.6, 0x2c6fd0);
      kiosk(g, -11, -3, 0xe85a9a); kiosk(g, 4, -1, 0xffb347);
      [-3, -1].forEach(i => box(g, 0xd7c9f2, -2, .09, i * 2 + 2, 6, .02, .15));
      cyl(g, 0xd7c9f2, -3, .9, 2, .5, 1.8); box(g, 0x14121c, -3, 1.9, 2, .9, .55, .1);                  // 정보 기둥
    }
  });
}
function decor(){
  const text = (g, s, x, y, size, color) => { g.fillStyle = color; g.font = `700 ${size}px Jua,"Malgun Gothic",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  ['1', '2'].forEach((id, n) => {
    const L = LV[id], g = L.g, W = L.W, D = L.D, back = -D - .32;
    box(g, 0xe8b92c, 0, .12, back + .02, W * 2 + 1, .3, .24);                       // 걸레받이
    [-W + .4, W - .4].forEach(x => { cyl(g, 0xd7c9f2, x, 1.3, -D + .1, .55, 2.9); cyl(g, 0xe8b92c, x, .15, -D + .1, .7, .3); });  // 벽 기둥
    const board = plate(1.9, 1.7, (c, w, h) => {
      c.fillStyle = '#0d0d1c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8b92c'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
      text(c, '출 발', 128, 34, 34, '#ffd93b');
      (n ? [['지구행 23:50', '탑승중'], ['금성 환승', '지연'], ['나의 별행', '취소'], ['해왕성', '줄 서는 중']] : [['지구행 23:50', '2층'], ['목성 눈알', '정시'], ['안개 별', '결항'], ['탈피 센터', '1층']]).forEach(([a, b], i) => { text(c, a, 90, 80 + i * 44, 24, '#9bf0ff'); text(c, b, 208, 80 + i * 44, 22, i % 2 ? '#ff7a8a' : '#b6ff3b'); });
    });
    board.position.set(0, 1.45, back + .2); g.add(board);
    [[-6, '#ff8fb8', n ? '면세 뿌뀨\n눈알 1+1' : '탈피 세일\n껍질 50%'], [6, '#8fe0c8', n ? '지구인은\n신고합시다' : '줄은 옆으로\n서세요']].forEach(([x, bg, t]) => {
      const ps = plate(1.7, 1.7, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#231640'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); t.split('\n').forEach((s, i) => text(c, s, 128, 100 + i * 56, 40, '#231640')); text(c, '👽', 128, 205, 44, '#000'); });
      ps.position.set(x, 1.5, back + .2); g.add(ps);
    });
    stageSet(g, n, D); setpieces(n, g, D);
    [[-W + 1.5, D - .8], [W - 1.5, D - .8]].forEach(([x, z]) => { cyl(g, 0xa8624a, x, .4, z, .5, .8); orb(g, 0x6fae3c, x, 1.1, z, .55); orb(g, 0x8ccf4a, x + .3, 1.5, z, .3); });  // 화분
    const arrow = (t, x, z, rot) => { const a = plate(3.4, 1, (c, w, h) => { c.fillStyle = 'rgba(255,217,59,.9)'; c.fillRect(0, 0, w, h); c.strokeStyle = '#231640'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); text(c, t, w / 2, h / 2 + 4, 46, '#231640'); }, 512, 150); a.rotation.set(-Math.PI / 2, 0, rot); a.position.set(x, .04, z); g.add(a); };
    if (!n){ arrow('2층 계단 ▶', 8.5, 1.6, 0); arrow('◀ 화장실', -8.6, -6.2, 0); box(g, 0x7a3fa8, 0, .03, 1, 2.4, .04, 16); }
    else { arrow('탑승구 ▶', 6.2, -5.8, 0); arrow('◀ 1층 계단', 8.6, 1.8, 0); box(g, 0x3a6ea8, 0, .03, -1, 2.4, .04, 14); }
  });
}
dollhouse();
const allSpots = () => CH.levels.flatMap(id => LV[id].spots);

function spot(lv, name, x, z, build, extra = {}){
  const g = new THREE.Group(); g.position.set(x, 0, z); build(g); LV[lv].g.add(g);
  const s = label(name, extra.kind || extra.portal ? '#ffd93b' : '#fff'); s.position.y = 2.5; s.scale.set(2.1, .52, 1); g.add(s);
  const o = Object.assign({name, x, z, g, tag: s, done: false, lv}, extra); g.userData.spot = o; LV[lv].spots.push(o); return o;
}
const jokes = ['외계인 발톱 모음이 나왔다. 닫자.', '먹다 남은 유성 젤리뿐이다.', '"지구인 신고하면 5만 은하원" 전단지… 모른 척.', '누군가의 여분 눈알이 쳐다본다.', '축축한 양말 일곱 짝. 다리가 일곱인가 보다.', '자고 있던 작은 외계인이 욕을 했다. 삐—', '유통기한이 3억 년 지난 샌드위치다.', '아무도 안 찾는 왼쪽 신발 한 짝.', '쪽지: "나도 지구인이야. 같이 도망가자" …함정인가?', '동전 대신 이빨이 들어 있다.'];
const stairs = g => { for (let i = 0; i < 4; i++) box(g, 0xe8b92c, 0, .15 + i * .3, -.9 + i * .5, 2.2, .3, .5); };

decor();
/* 1층 */
spot('1', '짐 더미', -9, -5, g => { box(g, 0xd0682c, -.5, .5, 0, 1.2, 1, .8); box(g, 0x2c9c94, .6, .35, .2, 1, .7, .8); box(g, 0xc8312a, -.1, 1.3, 0, 1, .6, .7); });
spot('1', '쓰레기통', 8.5, -4, g => { cyl(g, 0x5b6056, 0, .7, 0, .65, 1.4); cyl(g, 0x8d9186, 0, 1.46, 0, .75, .15); });
spot('1', '자판기', -10.5, 1.5, g => { box(g, 0xc8312a, 0, 1, 0, 1.3, 2, 1); box(g, 0xbfe6ff, 0, 1.35, .52, .9, .8, .05); });
spot('1', '대기 의자', -4, 3.5, g => { for (let i = -1; i <= 1; i++){ box(g, 0x3d6fb5, i * 1.1, .55, 0, 1, .2, .9); box(g, 0x3d6fb5, i * 1.1, 1.05, -.4, 1, .9, .18); } });
spot('1', '외계 화분', 3.5, -3.5, g => { cyl(g, 0xa8624a, 0, .45, 0, .55, .9); [[0, 1.5, 0], [-.4, 1.2, .2], [.45, 1.3, -.1]].forEach(([x, y, z]) => orb(g, 0x6fae3c, x, y, z, .38)); orb(g, 0xe85a9a, 0, 1.9, 0, .2); });
spot('1', '안내 데스크', 4, 4.5, g => { box(g, 0x1f8d86, 0, .6, 0, 2.8, 1.2, .9); box(g, 0xe8b92c, 0, 1.26, 0, 3, .15, 1.05); });
spot('1', '유실물 상자', 10, 5, g => { box(g, 0x8a5a34, 0, .45, 0, 1.5, .9, 1.1); orb(g, 0xf7c81e, -.3, 1, 0, .28); orb(g, 0xdfe3ea, .35, .95, .1, .22); });
spot('1', '캐리어 줄', -2, -7, g => { box(g, 0x7a52d1, -.6, .6, 0, .9, 1.2, .6); box(g, 0xf0701a, .5, .5, .1, .9, 1, .6); box(g, 0x37d67a, 1.5, .4, 0, .8, .8, .6); });
spot('1', '기념품 가판', -8, 6.5, g => { box(g, 0xe85a9a, 0, .6, 0, 2.2, 1.2, .9); orb(g, 0xffd93b, -.6, 1.4, 0, .26); orb(g, 0x49b8d8, .1, 1.4, 0, .26); orb(g, 0xc8312a, .8, 1.4, 0, .26); });
spot('1', '🚻 화장실', -10.5, -8, g => { box(g, 0x49b8d8, 0, 1, 0, 1.9, 2, .7); box(g, 0x1c2a66, 0, .75, .37, .8, 1.5, .08); }, {portal: ['wc', 0, .5]});
spot('1', '🔼 2층 계단', 11, -1, stairs, {portal: ['2', 11, -1]});
/* 2층 */
spot('2', '면세점 진열대', -8, -6, g => { box(g, 0xb98aff, 0, .6, 0, 2.6, 1.2, .8); [-.8, 0, .8].forEach((x, i) => orb(g, [0xffd93b, 0xff6f91, 0x7cf0c8][i], x, 1.4, 0, .28)); });
spot('2', '카페 카운터', -1, -6.5, g => { box(g, 0xa8624a, 0, .6, 0, 3, 1.2, .9); cyl(g, 0xffffff, -.8, 1.35, 0, .22, .3); cyl(g, 0xffffff, .2, 1.35, 0, .22, .3); });
spot('2', '분실 가방', 5, -3.5, g => { box(g, 0x2c9c94, 0, .5, 0, 1.3, 1, .8); box(g, 0xe8b92c, 0, 1.1, 0, .5, .2, .3); });
spot('2', '안마 의자', -9, 2, g => { box(g, 0x2b2b45, 0, .5, 0, 1.3, 1, 1.3); box(g, 0x3b3b60, 0, 1.3, -.5, 1.3, 1.5, .4); });
spot('2', '신문 가판', -3, 3, g => { box(g, 0xe0703a, 0, .7, 0, 1.6, 1.4, .8); box(g, 0xf4f1dc, 0, 1.55, 0, 1.2, .1, .7); });
spot('2', '창가 화분', 5, 6, g => { cyl(g, 0x6b4a2a, 0, .45, 0, .6, .9); orb(g, 0x3d8f3a, 0, 1.4, 0, .6); orb(g, 0xf0d27a, .3, 1.9, 0, .2); });
const gate = spot('2', '🛫 탑승구', 9.5, -8, g => { box(g, 0xffd93b, -1.1, 1.2, 0, .35, 2.4, .5); box(g, 0xffd93b, 1.1, 1.2, 0, .35, 2.4, .5); box(g, 0xffd93b, 0, 2.2, 0, 2.5, .35, .5); box(g, 0x140a2b, 0, 1, -.1, 1.9, 2, .1); }, {kind: 'gate'});
spot('2', '🔽 1층 계단', 11, -1, stairs, {portal: ['1', 11, -1]});
/* 화장실 안 */
spot('wc', '칸막이 1', -4, -1.5, g => { box(g, 0x49b8d8, 0, 1, 0, 2, 2, .2); cyl(g, 0xffffff, 0, .35, .8, .4, .7); });
spot('wc', '칸막이 2', -1, -1.5, g => { box(g, 0x49b8d8, 0, 1, 0, 2, 2, .2); cyl(g, 0xffffff, 0, .35, .8, .4, .7); });
spot('wc', '휴지통', -5, 1, g => { cyl(g, 0x8d9186, 0, .5, 0, .5, 1); });
spot('wc', '청소도구함', 5, 1, g => { box(g, 0xe8b92c, 0, 1, 0, 1.2, 2, .8); });
spot('wc', '🪞 거울 (분장 고치기)', 3, -1.5, g => { box(g, 0xffffff, 0, .55, 0, 1.6, 1.1, .6); box(g, 0xbfe6ff, 0, 1.6, -.2, 1.4, 1.2, .08); }, {kind: 'mirror'});
spot('wc', '🚪 나가기', 0, .5, g => { box(g, 0xa8624a, 0, 1, -.2, 1.6, 2, .15); }, {portal: ['1', -10.5, -8]});

/* ---------- 걸어다니는 캐릭터 ---------- */
function walker(rig, x, z, lv){
  const g = new THREE.Group(), body = new THREE.Group(); body.add(rig.holder); g.add(body); world.add(g);
  const hero = rig === Stage.build('me', who) || !!rig.human, len = hero ? 2.4 : 1.1;
  rig.holder.visible = true; rig.holder.position.set(0, hero ? 3.0 : 1.4, 0); rig.holder.scale.setScalar(hero ? .84 : 1); body.scale.setScalar(.52);
  const legs = [-1, 1].map(s => { const leg = new THREE.Group(); leg.position.set(s * .46, len, 0); add(leg, new THREE.CylinderGeometry(hero ? .34 : .3, .24, len, 14), 0x2b2b45, 0, .05 - len / 2, 0); orb(leg, 0x17100c, 0, .08 - len, .14, .27).scale.set(1, .6, 1.4); body.add(leg); return leg; });
  g.position.set(x, 0, z);
  return {rig, g, legs, lv, phase: Math.random() * 6, moving: false, talking: false, mood: 'calm'};
}
function step(a, tx, tz, speed, dt){
  const dx = tx - a.g.position.x, dz = tz - a.g.position.z, d = Math.hypot(dx, dz);
  if (d < .08){ a.moving = false; return true; }
  const m = Math.min(d, speed * dt); a.g.position.x += dx / d * m; a.g.position.z += dz / d * m; a.moving = true;
  const face = Math.atan2(dx, dz), diff = Math.atan2(Math.sin(face - a.g.rotation.y), Math.cos(face - a.g.rotation.y));
  a.g.rotation.y += diff * Math.min(1, dt * 10); a.phase += speed * dt * 2.4;
  return false;
}
function animate(a, t, dt){
  a.rig.update(t, dt, {talking: a.talking, mood: a.mood});
  a.legs.forEach((l, i) => l.rotation.x = a.moving ? Math.sin(a.phase + i * Math.PI) * .65 : 0);
  a.g.position.y = a.moving ? Math.abs(Math.sin(a.phase)) * .12 : 0;
  if (!a.moving && !a.fixed) a.g.rotation.y += (Math.atan2(cam.position.x - a.g.position.x, cam.position.z - a.g.position.z) - a.g.rotation.y) * Math.min(1, dt * 4);
}

/* ---------- 스몰토크 (첫 번째가 정답) ---------- */
const TALK = [
  ['오늘 탈피했어?', '응, 껍질은 이모가 입고 나갔어', '탈피가 뭐예요?', '아뇨, 샤워만 했어요'],
  ['아침 뭐 먹었어?', '화요일 두 스푼', '밥이랑 김치요', '시리얼 먹었어요'],
  ['눈이 두 개네? 적네?', '나머지는 충전 중이야', '원래 두 개인데요', '시력은 좋아요'],
  ['잠은 어디로 자?', '왼쪽 무릎으로', '침대에서요', '눈 감고 자죠'],
  ['고향 행성 날씨 어때?', '어제부터 국물이 내려', '맑고 따뜻해요', '지구는 겨울이에요'],
  ['몇 살이야?', '껍질 나이로 네 겹', '스물세 살이요', '비밀이에요'],
  ['악수할까?', '좋아, 어느 장기로?', '네, 반갑습니다', '손 씻고 올게요'],
  ['너 냄새 좀 특이하다?', '발효 중이라 그래, 곧 완성돼', '향수 뿌렸어요', '죄송해요'],
  ['부모님은 뭐 하셔?', '한 분은 안개, 한 분은 믹서기', '회사 다니세요', '집에 계세요'],
  ['주말에 뭐 해?', '벽에 붙어서 증발해', '유튜브 봐요', '카페 가요'],
  ['머리에 그거 진짜야?', '어제 막 돋아서 아직 예민해', '네, 진짜예요', '그냥 소품이에요'],
  ['지구인 본 적 있어?', '으, 걔네는 숨을 계속 쉰대', '제가 아는 사람 중에…', '사람은 착해요'],
  ['결혼은 했어?', '세 번째 갈비뼈랑 약혼 중', '아직 솔로예요', '만나는 사람 있어요'],
  ['이 줄 길지 않아?', '난 시간을 옆으로 써서 괜찮아', '그러게요, 다리 아파요', '한 30분 걸릴까요?']
];

let actSpot = null, me = null, npcs = [], guard = null, ring = null, officer = null, walkers = [];
let sus = 0, startSus = 20, timeLeft = 0, running = false, target = null, goal = null, searching = 0, talk = null, cooldown = 0, toastUntil = 0, passport = null, ticket = null, have = {}, deck = [], keys = {}, warned = 0, markers = [], snap = false;

const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
const toward = w => { const j = (w.charCodeAt(w.length - 1) - 44032) % 28; return w + (j && j !== 8 ? '으로' : '로'); };
function toast(text, sec = 2.6){ $('toast').textContent = text; $('toast').style.visibility = 'visible'; toastUntil = performance.now() + sec * 1000; }
function addSus(v){
  sus = clamp(sus + v, 0, 100);
  if (v >= 5) beep(300, .3, 'sawtooth', 150);
  if (sus >= 100) finish(false, '의심이 폭발했어요. 외계인들이 당신을 둘러싸고 숨 쉬는지 확인 중입니다.');
}
function mission(){
  const hint = s => ' — ' + LVN[s.lv] + ' 어딘가';
  $('mission').innerHTML = `<small>${CH.emoji} ${CH.title}</small><br>${have.passport ? '✅' : '⬜'} ${CH.a.icon} ${CH.a.name}${have.passport ? '' : hint(passport)}<br>${have.ticket ? '✅' : '⬜'} ${CH.b.icon} ${CH.b.name}${have.ticket ? '' : hint(ticket)}<br>⬜ ${CH.gate.where}<br><small>📍 지금 ${LVN[cur]}</small><br><small>👉 ${have.passport && have.ticket ? toward(CH.gate.where) + ' 가기' : '이름표 앞에서 🔍 뒤지기를 눌러 찾기'}</small>`;
}
function flash(){ const f = $('flash'); f.style.transition = 'none'; f.style.opacity = .9; void f.offsetWidth; f.style.transition = 'opacity .4s'; f.style.opacity = 0; }
function setLevel(lv){
  cur = lv; Object.values(LV).forEach(l => l.g.visible = l.id === lv);
  walkers.forEach(w => w.g.visible = w.lv === lv); if (ring) ring.visible = lv === CH.start;
}
function goLevel(s){
  const [lv, x, z] = s.portal, partner = LV[lv].spots.find(p => p.x === x && p.z === z);
  me.lv = lv; setLevel(lv); me.g.position.set(x, 0, z + 1.5); me.at = partner; target = goal = null; searching = 0; snap = true; flash(); beep(500, .25, 'triangle', 900);
  mission(); toast('📍 ' + LVN[lv]);
}

/* 장을 바꾸거나 다시 할 때 캐릭터를 치운다 */
function clearCast(){
  if (!me) return;
  walkers.forEach(w => { world.remove(w.g); w.rig.holder.visible = false; w.rig.holder.scale.setScalar(1); stageHome.add(w.rig.holder); });
  world.remove(ring); clearDogs(); me = null; walkers = []; npcs = [];
}
function enter(){
  CH = CHAPTERS[chNo];
  const cast = [...new Set([...CH.npcs.map(n => n[0]), CH.guard.id, CH.officer.id])];
  load(cast.map(id => ['off', id]), () => {
    clearCast(); Stage.set('me', who);
    const G = CH.guard, O = CH.officer;
    me = walker(Stage.build('me', who), 0, Math.min(7, LV[CH.start].D - .5), CH.start);
    npcs = CH.npcs.filter(([id]) => id !== G.id && id !== O.id).map(([id, x, z, lv]) => Object.assign(walker(Stage.build('off', id), x, z, lv), {id, to: [x, z], wait: 1}));
    guard = Object.assign(walker(Stage.build('off', G.id), G.x, G.z, CH.start), {id: G.id, leg: 0});
    ring = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshBasicMaterial({color: 0xff2244, transparent: true, opacity: .28, depthWrite: false})); ring.rotation.x = -Math.PI / 2; ring.position.y = .09; world.add(ring);
    officer = Object.assign(walker(Stage.build('off', O.id), O.x, O.z, O.lv), {id: O.id});
    walkers = [me, guard, officer, ...npcs];
    me.at = null; sus = startSus; timeLeft = 240; target = goal = talk = null; searching = 0; cooldown = 7; running = false; keys = {};
    have = {passport: false, ticket: false}; deck = mix(TALK).concat(mix(CH.talk));
    allSpots().forEach(s => { s.done = false; s.tag.material.opacity = 1; });
    [passport, ticket] = mix(allSpots().filter(s => !s.kind && !s.portal));
    setLevel(CH.start); snap = true; storyReset();
    $('run').textContent = '🚶 걷는 중'; $('run').classList.remove('on');
    mission(); show('play'); toast(CH.steps ? '왼쪽 위 미션 칸의 👉 순서를 따라가 보세요! 이름표 앞에 서면 버튼이 떠요.' : `${josa(CH.a.name, '과', '와')} ${josa(CH.b.name, '을', '를')} 찾으세요. 가까이 가면 🔍 버튼이 떠요!`, 4.5);
  });
}

/* 질문 창. done(정답 여부) */
function ask(speaker, entry, done, secs = 12){
  const [q, ...a] = entry;
  talk = {speaker, left: secs, done}; speaker.talking = true; target = goal = null; searching = 0; keys = {};
  $('q').textContent = q; speak(q, speaker.id || 'kkondae');
  setTimeout(() => { speaker.talking = false; }, 1500);
  const root = $('answers'); root.textContent = '';
  mix(a.map((text, i) => [text, i === 0])).forEach(([text, right]) => {
    const b = document.createElement('button'); b.textContent = text; b.dataset.right = right ? 1 : 0; b.onclick = () => answer(right); root.appendChild(b);
  });
  $('talk').classList.add('on');
}
function answer(right){
  if (!talk) return;
  const t = talk; talk = null; $('talk').classList.remove('on'); cooldown = 11;
  t.speaker.mood = right ? 'happy' : 'angry'; setTimeout(() => { t.speaker.mood = 'calm'; t.speaker.talking = false; }, 1800);
  if (right){ beep(600, .25, 'triangle', 1200); toast(pick(['오~ 완전 우리 동네 사람이네!', '맞아 맞아, 나도 그래.', '뿌뀨뀨! 너 제법 말랑하다.'])); addSus(-8); }
  else { toast(pick(['…방금 그거 되게 인간 같은데?', '끄뤱! 너 숨 쉬지?', '수상해. 눈 여겨보겠어.'])); addSus(18); }
  t.done(right);
}

function arrive(s){
  if (s.portal){ if (s.req && !have[s.req]) return toast(s.reqMsg); return goLevel(s); }
  if (s.kind === 'eaves') return doEaves(s);
  if (s.kind === 'task') return startHold(s);
  if (s.kind === 'talkgive') return doTalkGive(s);
  if (s.kind === 'mirror'){
    if (sus <= startSus) return toast('거울을 보니 분장은 멀쩡하다.');
    sus = Math.max(startSus, sus - 30); beep(500, .5, 'triangle', 1000); cooldown = 8; return toast('🪞 물감을 덧칠했다. 의심 감소!');
  }
  if (s.kind === 'gate'){
    if (!have.passport || !have.ticket) return toast(CH.gate.need);
    let n = 0;
    const next = () => ask(officer, deck.pop() || pick(TALK), right => {
      if (mode !== 'play') return;
      if (++n < 2) setTimeout(next, 900);
      else setTimeout(() => { if (mode === 'play') finish(true, CH.win + `\n\n남은 시간 ${Math.ceil(timeLeft)}초 · 의심 ${Math.round(sus)}%`); }, 700);
    });
    return next();
  }
  if (s.done) return toast('여긴 이미 뒤졌어요.');
  searching = 1.1; goal = s; toast('뒤적뒤적…', 1.1);
}
function found(s){
  s.done = true; s.tag.material.opacity = .35;
  markers.filter(m => m.userData.s === s).forEach(m => m.parent.remove(m));
  if (s === passport){ have.passport = true; toast(CH.a.msg); beep(700, .4, 'triangle', 1400); }
  else if (s === ticket){ have.ticket = true; toast(CH.b.msg); beep(700, .4, 'triangle', 1400); }
  else toast(pick(jokes));
  mission();
  if (have.passport && have.ticket) setTimeout(() => toast('다 찾았다! ' + toward(CH.gate.where) + ' 가자!', 3), 1800);
}
function finish(win, text){
  if (storyFinish(win, text)) return;
  talk = null; $('talk').classList.remove('on');
  const last = chNo === CHAPTERS.length - 1;
  $('endTitle').textContent = !win ? '🚨 삐로롱! 발각' : last ? '🌍 지구 귀환 성공!' : CH.emoji + ' ' + CH.title + ' 통과!';
  $('again').textContent = !win ? '이번 장 다시 하기' : last ? '처음으로' : '다음 장으로 ▶'; $('again').dataset.win = win ? 1 : '';
  if (win && last) text += '\n\n편의점 앞. 손에는 아직 따뜻한 컵라면. 점원이 묻는다. "봉투 필요하세요?"\n…눈을 세 번 깜빡일 뻔했다.';
  $('endText').textContent = text; show('end');
  if (win) [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .25), i * 120));
}

/* ---------- 조작 ---------- */
const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
$('c3d').addEventListener('pointerdown', e => {
  if (mode === 'rush'){ if (brush){ painting = true; Stage.paintAt(e.clientX, e.clientY); } return; }
  if (mode !== 'play' || talk) return;
  const L = LV[cur];
  ray.setFromCamera({x: e.clientX / innerWidth * 2 - 1, y: -(e.clientY / innerHeight) * 2 + 1}, cam);
  const hit = ray.intersectObjects(L.spots.map(s => s.g), true)[0];
  let s = null; if (hit){ let o = hit.object; while (o && !o.userData.spot) o = o.parent; s = o && o.userData.spot; }
  searching = 0;
  if (s){ goal = s; target = [s.x, s.z + 1.5]; }
  else { const p = ray.ray.intersectPlane(ground, new THREE.Vector3()); if (p){ goal = null; target = [clamp(p.x, -L.W, L.W), clamp(p.z, -L.D + .8, L.D)]; } }
});
addEventListener('pointermove', e => { if (painting) Stage.paintAt(e.clientX, e.clientY); });
addEventListener('pointerup', () => { painting = false; });
const setRun = v => { running = v; $('run').textContent = v ? '🏃 뛰는 중' : '🚶 걷는 중'; $('run').classList.toggle('on', v); };
$('run').onclick = () => setRun(!running);
const KEY = {KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0]};
addEventListener('keydown', e => { if (e.code.startsWith('Shift')) setRun(true); else if (KEY[e.code]){ keys[e.code] = true; e.preventDefault(); } });
addEventListener('keyup', e => { if (e.code.startsWith('Shift')) setRun(false); else delete keys[e.code]; });
$('helpBody').innerHTML = $('howto').innerHTML;
let helpOpen = false;
const setHelp = v => { helpOpen = v; $('help').style.display = v ? 'flex' : 'none'; };
$('helpBtn').onclick = () => setHelp(true); $('helpClose').onclick = () => setHelp(false);
$('act').onclick = () => { if (!actSpot || talk) return; const s = actSpot; target = null; goal = s; searching = 0; me.at = s; arrive(s); };
$('go').onclick = () => { chNo = 0; ally = 0; clues = []; showStory(); };
/* 분장 화면의 장면 (다시 하기 때 캐릭터를 돌려놓는다) */
const stageHome = Stage.build('me', 'man').holder.parent;
$('again').onclick = () => {
  const won = $('again').dataset.win, reset = $('again').dataset.reset;
  if ((won || reset) && chNo === CHAPTERS.length - 1){ clearCast(); chNo = 0; Stage.clearDisguise(); Stage.set('me', who); Stage.set('off', 'mz'); return show('title'); }
  if (won) chNo++;
  if (won && chNo === 2){ clearCast(); rushNext = true; Stage.set('me', who); return startRush(); }
  showStory();
};

/* ---------- 인트로: UFO가 지구인을 납치한다 ---------- */
let intro = null;
const glowMat = c => new THREE.MeshBasicMaterial({color: c});
const INTRO = [[0, '지구, 새벽 2시.\n컵라면 사러 편의점 가는 길이었다.'], [3.8, '그런데… 하늘이 이상하다.'], [6.6, '으아아악! 놔라! 놔라고!!'], [9.6, '눈을 떠 보니 여기는 외계 공항.\n지구인은 나 하나뿐이었다.'], [12, '살아남는 방법은 단 하나.\n외계인인 척하기!']];
function startIntro(){
  show('intro'); $('cap').textContent = '';
  const sc = new THREE.Scene(); sc.background = lin(0x0b0a26);
  sc.add(new THREE.HemisphereLight(lin(0x9fb4ff), lin(0x2a1a52), 1));
  const moonLight = new THREE.DirectionalLight(lin(0xcfd8ff), 1.3); moonLight.position.set(6, 10, 8); sc.add(moonLight);
  box(sc, 0x4a6b3a, 0, -.5, -1, 44, 1, 14); box(sc, 0x3a3a52, 0, .03, 1.8, 44, .05, 2.4);
  const store = new THREE.Group(); store.position.set(-7.5, 0, -4.5); sc.add(store);
  box(store, 0xf4f1dc, 0, 1.7, 0, 5, 3.4, 3); box(store, 0xe8523a, 0, 3.55, 0, 5.3, .5, 3.3);
  const sign = plate(3.4, .9, (c, w, h) => { c.fillStyle = '#2c9c94'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 70px Jua,"Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('편의점', w / 2, h / 2 + 4); }, 512, 136);
  sign.position.set(0, 2.95, 1.53); store.add(sign);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.4), glowMat(0xfff0a0)); win.position.set(0, 1.4, 1.53); store.add(win);
  cyl(sc, 0x5b6056, 4.5, 2, -1, .1, 4); const lamp = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 8), glowMat(0xfff0a0)); lamp.position.set(4.5, 4.1, -1); sc.add(lamp);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 16), glowMat(0xfff0b0)); moon.position.set(9, 9, -14); sc.add(moon);
  for (let i = 0; i < 80; i++){ const s = new THREE.Mesh(new THREE.SphereGeometry(.05 + Math.random() * .06, 6, 4), glowMat(0xfff3b0)); s.position.set((Math.random() - .5) * 44, 3 + Math.random() * 14, -14 - Math.random() * 4); sc.add(s); }
  const ufo = new THREE.Group(); sc.add(ufo);
  orb(ufo, 0xb7bfd6, 0, 0, 0, 1).scale.set(2.2, .5, 2.2); orb(ufo, 0x7fe0f0, 0, .4, 0, .9).scale.set(1, .85, 1); orb(ufo, 0x4a4f66, 0, -.28, 0, .9).scale.set(1.3, .4, 1.3);
  const ring = new THREE.Group(); ufo.add(ring);
  for (let i = 0; i < 12; i++){ const a = i / 12 * 6.283, l = new THREE.Mesh(new THREE.SphereGeometry(.15, 10, 8), glowMat([0xff5a7a, 0xffd93b, 0x7cf0c8][i % 3])); l.position.set(Math.cos(a) * 2, -.05, Math.sin(a) * 2); ring.add(l); }
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.1, 5.2, 28, 1, true), new THREE.MeshBasicMaterial({color: 0xbaffd0, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide})); beam.position.y = -2.85; beam.visible = false; ufo.add(beam);
  const w = walker(Stage.build('me', who), -4.5, 0, 'i'); sc.add(w.g); w.g.rotation.y = Math.PI / 2; w.mood = 'nervous';
  intro = {sc, ufo, ring, beam, w, t: 0, flashed: false, cam: new THREE.PerspectiveCamera(40, 1, .5, 200)};
  beep(220, .6, 'sine', 330);
}
function endIntro(){
  if (!intro) return;
  const w = intro.w; w.g.visible = true; w.rig.holder.visible = false; stageHome.add(w.rig.holder); w.rig.placed = false; w.rig.root.rotation.set(0, 0, 0);
  intro = null; startRush();
}
function stepIntro(dt, t){
  const I = intro, w = I.w, ufo = I.ufo; I.t += dt; const k0 = I.t;
  let idx = -1; INTRO.forEach(([at], i) => { if (k0 >= at) idx = i; });
  if (idx >= 0){ const [at, full] = INTRO[idx]; $('cap').textContent = full.slice(0, Math.floor((k0 - at) * 28)); }
  I.ring.rotation.y += dt * 2.5; I.beam.visible = false;
  if (k0 < 3.8){ w.g.position.x = -4.5 + k0 * 1.15; w.moving = true; w.phase += dt * 9; ufo.position.set(4.9 + (3.8 - k0) * .3, 7.5, -3); ufo.scale.setScalar(.5); }
  else if (k0 < 6.6){ const k = (k0 - 3.8) / 2.8, e = k * k * (3 - 2 * k); w.moving = false; w.mood = 'shock'; ufo.position.set(4.9 - 5 * e, 7.5 - 2.2 * e, -3 + 3 * e); ufo.scale.setScalar(.5 + .6 * e); }
  else if (k0 < 10.2){
    const fl = k0 - 6.6; w.moving = true; w.phase += dt * 28; w.mood = fl > 1.8 ? 'cry' : 'shock'; ufo.position.set(-.1, 5.3, 0); ufo.scale.setScalar(1.1); I.beam.visible = true; I.beam.material.opacity = .3 + Math.sin(k0 * 8) * .08;
    w.g.position.y = Math.max(0, fl) * .95 + Math.abs(Math.sin(fl * 14)) * .18; w.g.position.x = -.1 + Math.sin(fl * 23) * .22; w.g.rotation.y = Math.sin(fl * 9) * .9; w.g.rotation.z = Math.sin(fl * 17) * .38; w.g.rotation.x = Math.sin(fl * 12 + 1) * .3;
    if (k0 > 9.3 && !I.flashed){ I.flashed = true; flash(); beep(900, .5, 'sine', 200); }
    if (k0 > 9.4) w.g.visible = false;
    if (fl < .08) beep(520, .15, 'square', 380);
  } else { w.g.visible = false; ufo.position.x += dt * 9; ufo.position.y += dt * 2; }
  animate(w, t, dt);
  const c = I.cam, asp = innerWidth / innerHeight; c.aspect = asp; c.updateProjectionMatrix();
  c.position.set(0, 3, 13 * Math.max(1, 1.2 / asp)); c.lookAt(0, 3, 0);
  Stage.renderer().render(I.sc, c);
  if (k0 > 15.5) endIntro();
}
$('skip').onclick = endIntro;

/* ---------- 반복 ---------- */
let last = performance.now();
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
  if (toastUntil && now > toastUntil){ $('toast').style.visibility = 'hidden'; toastUntil = 0; }
  if (mode === 'intro'){ if (intro) stepIntro(dt, t); return; }
  if (mode === 'finale'){ finaleStep(dt, t); return; }
  if (mode === 'rush'){ rushLeft -= dt; $('rushTime').style.width = clamp(rushLeft * 5, 0, 100) + '%'; if (rushLeft <= 0) endRush(); }
  if (mode !== 'play' && mode !== 'end'){
    Stage.update(now, dt, {mode: mode === 'title' ? 'title' : 'dress', offTalk: false, meTalk: false, sweating: false, heat: 0});
    return;
  }
  if (!me) return;
  const L = LV[cur], p = me.g.position;
  if (mode === 'play'){
    if (helpOpen || cineOpen){ me.moving = false; }
    else if (talk){ talk.left -= dt; $('qTime').textContent = '⏱ ' + Math.ceil(talk.left); if (talk.left <= 0) answer(false); me.moving = false; }
    else {
      timeLeft -= dt; cooldown -= dt * (window.disguiseRate ? disguiseRate() : 1);
      if (timeLeft <= 0) finish(false, CH.lose);
      const speed = running ? 7.5 : 4;
      let kx = 0, kz = 0; Object.keys(keys).forEach(k => { kx += KEY[k][0]; kz += KEY[k][1]; });
      if (kx || kz){ target = goal = null; searching = 0; const n = Math.hypot(kx, kz); step(me, clamp(p.x + kx / n, -L.W, L.W), clamp(p.z + kz / n, -L.D + .8, L.D), speed, dt); }
      else if (target){ if (step(me, target[0], target[1], speed, dt)){ target = null; if (goal){ const s = goal; me.at = s; arrive(s); } } }
      else {
        me.moving = false;
        if (searching > 0){ searching -= dt; if (searching <= 0 && goal){ found(goal); goal = null; } }
        else for (const s of L.spots) if (Math.hypot(p.x - s.x, p.z - s.z - 1.5) < .5 && s !== me.at){ me.at = s; arrive(s); break; }
      }
      if (me.at && Math.hypot(p.x - me.at.x, p.z - me.at.z - 1.5) > 1) me.at = null;
      // 경비 (1층)
      const route = CH.guard.route;
      if (step(guard, ...route[guard.leg % 4], 2, dt)) guard.leg++;
      const seen = cur === CH.start && Math.hypot(p.x - guard.g.position.x, p.z - guard.g.position.z) < 3.2;
      guard.mood = seen && running && me.moving ? 'angry' : 'calm';
      if (guard.mood === 'angry'){ addSus(24 * dt); if (now > warned){ warned = now + 1800; toast(CH.guard.line); speak('왜 뛰어!', 'plot'); } }
      storyStep(dt, now, p);
      // 승객
      npcs.forEach(n => {
        n.wait -= dt;
        if (n.wait <= 0 && step(n, n.to[0], n.to[1], 1.6, dt)){ n.to = [(Math.random() - .5) * 18, (Math.random() - .5) * 10]; n.wait = 1 + Math.random() * 2; }
        if (n.lv === cur && cooldown <= 0 && !talk && mode === 'play' && Math.hypot(p.x - n.g.position.x, p.z - n.g.position.z) < 1.9){ n.moving = false; if (!deck.length) deck = mix(TALK); ask(n, deck.pop(), () => {}); }
      });
    }
    $('fill').style.width = sus + '%'; $('fill').style.background = sus < 45 ? '#37d67a' : sus < 75 ? '#ffb01f' : '#ff3b55';
    $('pct').textContent = Math.round(sus) + '%';
    $('clock').textContent = '⏱ ' + Math.floor(Math.max(0, timeLeft) / 60) + ':' + String(Math.floor(Math.max(0, timeLeft) % 60)).padStart(2, '0');
  }
  me.rig.sweating = sus > 55;
  markers.forEach((m, i) => { const s = m.userData.s; m.visible = s.lv === cur && Math.hypot(p.x - s.x, p.z - s.z) < 5.5; m.position.y = 3.6 + Math.abs(Math.sin(t * 4 + i)) * .5; });
  let near = null;
  if (mode === 'play' && !talk && searching <= 0) for (const s of L.spots){ if ((s.done && !s.portal && s.kind !== 'gate' && s.kind !== 'mirror') || Math.hypot(p.x - s.x, p.z - s.z) > 2.4) continue; if (!near || Math.hypot(p.x - s.x, p.z - s.z) < Math.hypot(p.x - near.x, p.z - near.z)) near = s; }
  actSpot = near;
  const label = near ? (near.portal ? near.go || (near.lv === '1' && near.portal[0] === '2' ? '🔼 2층으로' : near.lv === '2' ? '🔽 1층으로' : near.lv === 'wc' ? '🚪 나가기' : '🚻 들어가기') : near.act ? near.act : near.kind === 'gate' ? CH.gate.button : near.kind === 'mirror' ? '🪞 분장 고치기' : '🔍 뒤지기') : '';
  $('act').style.display = near ? '' : 'none'; if (near) $('act').textContent = label;
  walkers.forEach(a => { if (a.g.visible) animate(a, t, dt); });
  ring.position.x = guard.g.position.x; ring.position.z = guard.g.position.z;
  const tall = innerWidth < innerHeight, small = L.W <= 8;
  cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
  const h = small ? (tall ? 20 : 14) : tall ? 32 : 24, back = small ? (tall ? 15 : 11) : tall ? 24 : 19;
  const want = new THREE.Vector3(p.x * (small ? .2 : tall ? .85 : .3), h, p.z * (tall ? .6 : .2) + back);
  if (snap){ cam.position.copy(want); snap = false; } else cam.position.lerp(want, Math.min(1, dt * 4));
  cam.lookAt(cam.position.x, 0, cam.position.z - back - .5);
  flyAll(t);
  Stage.renderer().render(world, cam);
}
requestAnimationFrame(frame);
