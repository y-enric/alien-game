/* 스토리 엔진: 엿듣기, 작업 미니게임, 외계 강아지, 들통 위기, 조력자, 두 가지 엔딩 */
Object.assign(LVN, {pw: '기내 화장실', p3: '천장 통로'});
let ally = 0, clues = [], hold = null, dogs = [], dogCool = 0, cineOpen = false, cineQ = [], cineDone = null, elapsed = 0, crisisDone = false, rushNext = false;

/* ---------- 대화 연출 ---------- */
function cine(lines, done){
  cineQ = [...lines]; cineDone = done; cineOpen = true; target = goal = null; keys = {}; searching = 0;
  $('cine').classList.add('on'); cineNext();
}
function cineNext(){
  const l = cineQ.shift();
  if (!l){ $('cine').classList.remove('on'); cineOpen = false; const d = cineDone; cineDone = null; if (d) d(); return; }
  $('cineWho').textContent = l[0]; $('cineText').textContent = l[1]; $('cineNext').textContent = cineQ.length ? '다음 ▶' : '확인';
  beep(360 + Math.random() * 140, .06, 'square');
}
$('cineNext').onclick = cineNext;
const addClue = t => { if (!t) return; clues.push(t); toast('📎 단서 획득: ' + t, 4.5); beep(800, .2, 'triangle', 1200); };
const addAlly = n => { ally += n; setTimeout(() => toast('🤝 조력자와 가까워졌다!', 3), 300); };

function doEaves(s){
  if (s.done) return toast('이미 엿들은 곳이에요.');
  s.done = true; s.tag.material.opacity = .35;
  cine(s.lines, () => { addClue(s.clue); if (s.ally) addAlly(s.ally); mission(); });
}
function doTalkGive(s){
  if (s.done) return toast('이미 이야기를 나눴어요.');
  const speaker = {talking: false, mood: 'calm', id: 'f'};
  cine(s.lines, () => ask(speaker, s.quiz, right => {
    if (!right) return;
    s.done = true; s.tag.material.opacity = .35;
    cine(s.after, () => { giveItem(s.give); addClue(s.clue); if (s.ally) addAlly(s.ally); mission(); });
  }));
}
function giveItem(k){
  if (k === 'key') have.key = true; else if (k === 'a') have.passport = true; else if (k === 'b') have.ticket = true;
  if (k === 'code') have.code = true;
  const m = k === 'key' ? CH.keyMsg : k === 'code' ? CH.codeMsg : CH[k] && CH[k].msg; if (m) toast(m, 4);
  beep(700, .4, 'triangle', 1400);
  if (have.passport && have.ticket) setTimeout(() => toast('서류 완성! ' + toward(CH.gate.where) + ' 가자!', 3), 2200);
}

/* ---------- 작업 미니게임: 가만히 서서 강아지를 피한다 ---------- */
function startHold(s){
  if (s.done) return toast('이미 끝낸 작업이에요.');
  if (s.req && !have[s.req]) return toast(s.reqMsg);
  hold = {s, t: 0}; me.at = s; target = goal = null; $('prog').style.display = 'flex'; $('progBar').style.width = '0%'; $('progText').textContent = s.holdMsg || '작업 중… 움직이지 마세요!';
}
function cancelHold(msg){ hold = null; $('prog').style.display = 'none'; if (msg) toast(msg, 2.6); }
function finishHold(){
  const s = hold.s; cancelHold(); s.done = true; s.tag.material.opacity = .35; giveItem(s.give); if (s.clue) addClue(s.clue); mission(); if (s.reveal) cine(s.reveal);
}

/* ---------- 외계 강아지 ---------- */
function makeDog(){
  const g = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(.95); g.add(body);
  orb(body, 0x6fd08a, 0, .75, 0, .6).scale.set(.9, .9, 1.5);
  orb(body, 0x6fd08a, 0, 1.1, .9, .42); orb(body, 0x2e7a4a, 0, .95, 1.27, .2).scale.set(1, .8, 1);
  [-.28, 0, .28].forEach((x, i) => {
    const y = 1.35 + (i === 1 ? .14 : 0), e = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), new THREE.MeshBasicMaterial({color: 0xffffff})); e.position.set(x, y, 1.12); body.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), new THREE.MeshBasicMaterial({color: 0x14121c})); p.position.set(x, y, 1.21); body.add(p);
  });
  [-.3, .3].forEach(x => { cyl(body, 0x2e7a4a, x, 1.6, .75, .06, .5); orb(body, 0xff6f91, x, 1.9, .75, .14); });
  cyl(body, 0x2e7a4a, 0, 1.0, -.95, .09, .8).rotation.x = -.9;
  const legs = [[-.3, .5], [.3, .5], [-.3, -.5], [.3, -.5]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, .5, z); cyl(l, 0x2e7a4a, 0, -.25, 0, .12, .5); body.add(l); return l; });
  return {g, legs, phase: 0, moving: false};
}
function clearDogs(){ dogs.forEach(d => world.remove(d.g)); dogs = []; if (watch){ world.remove(watch.cone); watch = null; } cancelHold(); }

/* ---------- 감시원: 눈에 보이는 시야를 피한다. 큰 상자 뒤는 안 보인다 ---------- */
let watch = null;
const RAYS = 28;
function spawnWatch(){
  const w = CH.watch; if (!w) return;
  const a = npcs.find(n => n.id === w.who); if (!a) return;
  npcs = npcs.filter(n => n !== a); a.fixed = true; a.g.position.set(w.route[0][0], 0, w.route[0][1]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RAYS * 9), 3));
  const cone = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color: 0xff9500, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide, toneMapped: false})); cone.frustumCulled = false; world.add(cone);
  watch = Object.assign({}, w, {a, cone, leg: 1, wait: 1.5, dir: Math.PI / 2, seen: 0, grace: 2.5});
}
/* (x,z)에서 각도 ang 방향으로 상자에 막히기 전까지의 거리 */
function sightLen(x, z, ang, max, cover){
  const dx = Math.sin(ang), dz = Math.cos(ang); let best = max;
  cover.forEach(([cx, cz, w, d]) => {
    let near = 0, far = best;
    for (const [o, v, lo, hi] of [[x, dx, cx - w / 2, cx + w / 2], [z, dz, cz - d / 2, cz + d / 2]]){
      if (Math.abs(v) < 1e-6){ if (o < lo || o > hi) return; continue; }
      const t1 = (lo - o) / v, t2 = (hi - o) / v; near = Math.max(near, Math.min(t1, t2)); far = Math.min(far, Math.max(t1, t2));
    }
    if (near <= far) best = Math.min(best, near);
  });
  return best;
}
function watchStep(dt, now, p){
  const w = watch; if (!w) return;
  const a = w.a, [tx, tz] = w.route[w.leg % w.route.length];
  if (w.wait > 0){ w.wait -= dt; a.moving = false; }
  else if (step(a, tx, tz, w.speed, dt)){ w.leg++; w.wait = 1.4; }
  else w.dir = Math.atan2(tx - a.g.position.x, tz - a.g.position.z);
  const look = w.dir + (w.wait > 0 ? Math.sin(now / 380) * .35 : 0); a.g.rotation.y = look;
  const x = a.g.position.x, z = a.g.position.z, pos = w.cone.geometry.attributes.position;
  let px = x, pz = z;
  for (let i = 0; i <= RAYS; i++){
    const ang = look - w.half + i / RAYS * w.half * 2, len = sightLen(x, z, ang, w.range, w.cover), nx = x + Math.sin(ang) * len, nz = z + Math.cos(ang) * len;
    if (i){ pos.setXYZ(i * 3 - 3, x, .14, z); pos.setXYZ(i * 3 - 2, px, .14, pz); pos.setXYZ(i * 3 - 1, nx, .14, nz); }
    px = nx; pz = nz;
  }
  pos.needsUpdate = true; w.cone.visible = cur === w.lv;
  if (cur !== w.lv){ w.grace = 2.5; w.seen = 0; return; }
  w.grace -= dt;
  const ex = p.x - x, ez = p.z - z, d = Math.hypot(ex, ez), ang = Math.atan2(ex, ez), off = Math.abs(Math.atan2(Math.sin(ang - look), Math.cos(ang - look)));
  const inSight = w.grace <= 0 && (d < 1.2 || (d < w.range && off < w.half && d < sightLen(x, z, ang, w.range, w.cover)));
  w.seen = inSight ? w.seen + dt : Math.max(0, w.seen - dt * 2);
  w.cone.material.color.setHex(inSight ? 0xff1f3d : 0xff9500); a.mood = inSight ? 'angry' : 'calm';
  if (w.seen < .45) return;
  w.seen = 0; w.grace = 3; if (hold) cancelHold();
  const [bx, bz] = w.back; me.g.position.set(bx, 0, bz); me.at = LV[cur].spots.find(s => s.x === bx && s.z + 1.5 === bz) || null; target = goal = null; keys = {}; flash();
  toast(w.line, 3.4); beep(200, .4, 'sawtooth', 110); addSus(18);
}
function spawnDogs(){
  clearDogs();
  dogs = (CH.dogs || []).map(d => { const m = makeDog(); world.add(m.g); m.g.position.set(d.route[0][0], 0, d.route[0][1]); return Object.assign(m, {lv: d.lv, route: d.route, speed: d.speed || 2.2, leg: 1}); });
}

/* ---------- 장 시작, 매 프레임, 위기 ---------- */
function storyReset(){
  elapsed = 0; crisisDone = false; dogCool = 0; have.key = false; if (CH.steps) passport = ticket = null; spawnDogs(); spawnWatch();
}
function crisisAsk(n){
  const sp = {talking: false, mood: 'angry', id: CH.officer.id};
  ask(sp, deck.pop() || pick(TALK), () => { if (n > 1) setTimeout(() => { if (mode === 'play') crisisAsk(n - 1); }, 700); }, 7);
}
function storyStep(dt, now, p){
  elapsed += dt; dogCool -= dt; watchStep(dt, now, p);
  dogs.forEach(d => {
    d.g.visible = d.lv === cur;
    if (step(d, ...d.route[d.leg % d.route.length], d.speed, dt)) d.leg++;
    d.legs.forEach((l, i) => l.rotation.x = Math.sin(d.phase * 1.3 + (i % 2) * Math.PI) * .6);
  });
  const dist = dogs.filter(d => d.lv === cur).map(d => Math.hypot(p.x - d.g.position.x, p.z - d.g.position.z)), dmin = dist.length ? Math.min(...dist) : 99;
  if (dmin < 1.7 && dogCool <= 0){ dogCool = 3; if (hold) cancelHold(); addSus(15); toast('🐕 킁킁이가 냄새를 맡았다! 들킬 뻔…'); beep(200, .3, 'sawtooth', 120); }
  if (hold){
    if (me.moving || target) cancelHold('자리를 벗어나서 작업이 끊겼어요.');
    else if (dmin < 4.2) cancelHold('🐕 강아지가 다가와요! 지나갈 때까지 기다렸다가 다시!');
    else { hold.t += dt; $('progBar').style.width = Math.min(100, hold.t / hold.s.hold * 100) + '%'; if (hold.t >= hold.s.hold) finishHold(); }
  }
  if (CH.crisis && !crisisDone && elapsed > CH.crisis.at && !talk && !hold && !cineOpen){
    crisisDone = true; cine([['⚠️ 들통 위기!', CH.crisis.text]], () => { addSus(12); crisisAsk(2); });
  }
}

/* ---------- 미션 표시 ---------- */
const baseMission = mission;
mission = function(){
  const el = $('mission');
  if (CH.steps){
    let shown = false;
    const rows = CH.steps.map(st => { const d = st.d(); let h = ''; if (!d && !shown){ shown = true; h = `<br><small>👉 ${st.hint}</small>`; } return `${d ? '✅' : '⬜'} ${st.t}${h}`; });
    el.innerHTML = `<small>${CH.emoji} ${CH.title}</small><br>${rows.join('<br>')}<br><small>📍 지금 ${LVN[cur]}${clues.length ? ' · 📎 단서 ' + clues.length : ''}</small>`;
  } else { baseMission(); if (clues.length) el.innerHTML += `<br><small>📎 단서 ${clues.length}개 · 🤝 조력자 ${ally}</small>`; }
};

/* ---------- 마지막 장의 두 가지 엔딩 ---------- */
function storyFinish(win, text){
  if (chNo !== CHAPTERS.length - 1) return false;
  talk = null; $('talk').classList.remove('on'); cineOpen = false; $('cine').classList.remove('on');
  const good = win && ally >= 2, b = $('again');
  if (good){
    $('endTitle').textContent = '🌍 엔딩 ① 협동 귀환';
    $('endText').textContent = '부케를 낚아채자 수상한 승객이 달려왔다. "내가 시간을 끌게. 어서 UFO로!"\n둘은 지구인 둘이서 UFO를 몰고 은하를 가로질렀다.\n\n편의점 앞. 손에는 아직 따뜻한 컵라면.\n뒷좌석에서 조력자가 말했다. "다음엔 내가 납치당할게."\n\n(단서 ' + clues.length + '개 · 조력자 신뢰 ' + ally + ')';
    b.textContent = '처음으로'; b.dataset.win = 1; b.dataset.reset = 1;
  } else if (win){
    $('endTitle').textContent = '👽 엔딩 ② 외계인에게 잡힘';
    $('endText').textContent = '부케 속 열쇠를 손에 넣었다. 그런데 UFO 시동이 걸리지 않는다.\n열쇠는 지구인을 잡으려는 미끼였다. 사방에서 눈이 열두 개씩 켜졌다.\n\n지금 당신은 외계 동물원에서 푯말 "지구인(식사 중)" 뒤에 있다.\n도와줄 조력자가 있었다면 시동이 걸렸을지도 모른다.\n\n(조력자 신뢰 ' + ally + ' / 필요 2)';
    b.textContent = '처음부터 다시'; b.dataset.win = 1; b.dataset.reset = 1;
  } else {
    $('endTitle').textContent = '👽 엔딩 ② 외계인에게 잡힘';
    $('endText').textContent = '신부가 마이크에 대고 말했다. "저 하객, 눈이 두 개입니다."\n하객 모두가 일제히 돌아봤다.\n\n지금 당신은 외계 동물원에서 푯말 "지구인(식사 중)" 뒤에 있다.\n마지막 장을 다시 도전할 수 있어요.';
    b.textContent = '마지막 장 다시 하기'; b.dataset.win = ''; b.dataset.reset = '';
  }
  show('end'); if (win) [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .25), i * 120));
  return true;
}

/* ---------- 챕터 데이터 보강 ---------- */
(() => {
  const C = [0xc8312a, 0xffb347, 0x6fae3c, 0x49b8d8, 0x7a52d1, 0xffd93b, 0xff6f91];
  const speech = g => { const ic = icon('💬'); ic.position.y = 3.2; ic.scale.set(1.3, 1.3, 1); g.add(ic); };
  const sBanner = (g, s, x, y, z, w, bg) => { const p = plate(w, w * .24, (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#231640'; c.lineWidth = 10; c.strokeRect(5, 5, cw - 10, ch - 10); c.fillStyle = '#231640'; c.font = '700 58px Jua,"Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, cw / 2, ch / 2 + 3, cw - 36); }, 512, 124); p.position.set(x, y, z); g.add(p); };
  const sSides = (id, c) => { const L = LV[id]; [-1, 1].forEach(s => { box(L.g, c, s * (L.W + .6), 1.2, 0, .5, 2.9, L.D * 2 + 1); box(L.g, 0xe8b92c, s * (L.W + .6), 2.75, 0, .6, .3, L.D * 2 + 1); }); box(L.g, 0xe8b92c, 0, .1, L.D + .55, L.W * 2 + 1.4, .3, .35); };
  const sDoor = (id, name, x, z, c, to, extra = {}) => spot(id, name, x, z, g => { box(g, c, 0, 1, -.2, 1.7, 2, .2); orb(g, 0xffd93b, .5, 1, 0, .12); }, Object.assign({portal: to, go: name}, extra));
  const sMirror = (id, x, z) => spot(id, '🪞 거울 (분장 고치기)', x, z, g => { box(g, 0xffffff, 0, .55, 0, 1.6, 1.1, .6); box(g, 0xbfe6ff, 0, 1.6, -.2, 1.4, 1.2, .08); }, {kind: 'mirror'});
  const eaves = (id, name, x, z, lines, clue, ally, act = '👂 엿듣기') => spot(id, name, x, z, g => { box(g, 0xb9bfd0, 0, .6, 0, 1.8, 1.2, .8); orb(g, 0xf4f1dc, -.4, 1.5, 0, .25); orb(g, 0xffb347, .4, 1.5, 0, .25); speech(g); }, {kind: 'eaves', lines, clue, ally, act});

  /* 1장 공항 */
  Object.assign(CHAPTERS[0], {
    story: '납치된 지구인은 나 하나뿐인 듯하다.\n지구로 돌아가는 길은 하나.\n\n공항 → 경유 비행기 → 환승 호텔\n→ 마트에서 연료 구하기 → 결혼식장에서 UFO 열쇠\n\n단, 지구인인 게 들키는 순간 끝이다.\n일단 경유 비행기부터 타자.',
    crisis: null});
  eaves('1', '외계인 수다', -5.5, -3, [['외계인 A', '들었어? 지구인 하나가 공항에 숨어들었대.'], ['외계인 B', '잡으면 포상금이 5만 은하원이라던데.'], ['외계인 A', '분장 냄새가 난다더라. 땀을 많이 흘리는 놈이래.'], ['나', '(…땀이 나려고 한다. 침착하자.)']], '지구인에게 현상금이 걸렸다', 0);

  /* 2장 비행기: 특별 미션 */
  level('pw', 4, 3, 0xdfe6ee, 0xc9d3de, 0x8fb0c8, false);
  level('p3', 9, 3, 0x8a8f9c, 0x7a7f8c, 0x3a3f4f, false);
  sSides('pw', 0x8fb0c8); sSides('p3', 0x3a3f4f);
  let g = LV.pw.g;
  sBanner(g, '기내 화장실', 0, 2.2, -3.1, 3.4, '#9bf0ff');
  cyl(g, 0xffffff, 2, .4, -1, .45, .8); cyl(g, 0xffffff, 2, .85, -1.4, .3, .5);
  box(g, 0xb9bfd0, 0, 3.0, -1.5, 1.4, .08, 1.4);
  g = LV.p3.g;
  sBanner(g, '정비용 비밀 통로', 0, 2.2, -3.1, 6, '#ffd93b');
  for (let x = -8; x <= 8; x += 2){ cyl(g, 0xb9bfd0, x, 1.6, -2.5, .12, 3.2); box(g, 0xe8b92c, x, 2.4, -2.7, .5, .1, .3); }
  [-4, 4].forEach(x => { const l = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshBasicMaterial({color: 0xff5a7a})); l.position.set(x, 2.9, 0); g.add(l); });
  eaves('p1', '승무원 갤리', 1.5, 2.3, [['승무원 A', '사무장님 재킷 안쪽 주머니에 마스터 키가 그대로 있던데요?'], ['승무원 B', '쉿! 그 키로 화장실 천장 패널을 열면 비밀 통로가 나오잖아.'], ['승무원 A', '거기 금고에 지구인 명단이 있다던데… 킁킁이가 지키고 있죠?'], ['승무원 A', '금고 번호는 화물칸 사무장 가방에 적어 뒀대요. 화물 감시원 눈에만 안 띄면 되겠네.'], ['승무원 B', '응. 그 애 코는 못 속여. 아, 그리고 수상한 승객이랑은 암호가 "접시"래.']], '재킷 속 마스터 키, 천장 통로, 암호는 "접시"', 0);
  spot('p1', '🧥 승무원 재킷', 8, 2.3, g => { box(g, 0x2c4a8a, 0, 1.2, 0, 1, 1.6, .3); box(g, 0xe8b92c, 0, 1.7, .17, .8, .12, .05); cyl(g, 0x5b6056, 0, 2.2, 0, .04, .5); }, {kind: 'task', hold: 3, give: 'key', act: '🔧 키 훔치기', holdMsg: '🧥 재킷 안쪽을 더듬는 중… 강아지를 조심!'});
  spot('p1', '😶 수상한 승객', -1.5, 2.3, g => { box(g, 0x7a52d1, 0, .45, 0, 1.1, .9, .9); orb(g, 0xe9c9a0, 0, 1.3, 0, .38); box(g, 0x14121c, 0, 1.55, 0, .9, .2, .8); speech(g); }, {kind: 'talkgive', act: '💬 말 걸기', give: 'b', ally: 1, clue: '수상한 승객은 지구인이다. 조력자를 만났다',
    lines: [['수상한 승객', '(작은 목소리로) …너, 눈 깜빡이는 타이밍이 어색해.'], ['수상한 승객', '난 3년 전에 납치당한 지구인이야. 믿어도 되는지 확인해야 해. 암호를 말해 봐.']],
    quiz: ['암호를 말해 봐.', '접시', '숟가락', '젓가락'],
    after: [['수상한 승객', '역시 같은 처지였구나. 이건 환승 허가증이야. 호텔 프런트에서도 쓸 수 있어.'], ['수상한 승객', '금고의 문서를 꼭 봐. 압수한 UFO가 어디에 묶여 있는지 적혀 있을 거야.'], ['수상한 승객', '우리 같이 지구로 돌아가자. 필요할 땐 내가 도와줄게.']]});
  sDoor('p1', '🚻 기내 화장실', 11.3, 2.3, 0xdfe6ee, ['pw', 0, 1.4]);
  sDoor('pw', '🚪 화장실 나가기', 0, 1.4, 0xa8624a, ['p1', 11.3, 2.3]);
  sDoor('pw', '🔒 천장 패널', 1.5, -1.5, 0x5b6056, ['p3', -7.5, .8], {req: 'key', reqMsg: '🔒 잠겨 있다. 승무원 마스터 키가 필요해 보인다.', go: '🔓 천장 패널 열기'});
  sMirror('pw', -2.5, -1.5);
  sDoor('p3', '⬇️ 통로 내려가기', -7.5, .8, 0x5b6056, ['pw', 1.5, -1.5], {go: '⬇️ 내려가기'});
  spot('p3', '📄 비밀 금고', 0, .8, g => { box(g, 0x5b6056, 0, .8, 0, 1.6, 1.6, 1); box(g, 0xe8b92c, 0, .9, .52, .5, .5, .05); cyl(g, 0xffd93b, 0, .9, .56, .16, .08).rotation.x = Math.PI / 2; }, {kind: 'task', hold: 3, give: 'a', act: '🔧 금고 열기', holdMsg: '📄 금고 다이얼을 돌리는 중… 강아지를 조심!', clue: '지구인 명단에 내 이름이 적혀 있다', req: 'code', reqMsg: '🔢 번호 금고다. 번호는 화물칸의 사무장 가방에 있다고 했다.'});
  /* 화물칸: 감시원 시야를 피해 금고 번호 훔치기 */
  const cover = [[-2.6, 1.9, 1.5, .8], [2.6, 1.9, 1.5, .8], [2.2, -1.7, .9, 1.2]];
  cover.forEach(([x, z, w, d], i) => { box(LV.p2.g, [0x9a6a3a, 0xb8864a, 0xd0a060][i], x, .9, z, w, 1.8, d); box(LV.p2.g, 0x5b6056, x, 1.82, z, w + .1, .12, d + .1); });
  spot('p2', '🧳 사무장 가방', 6.2, -2.8, g => { box(g, 0x2c4a8a, 0, .55, 0, 1.3, 1, .6); box(g, 0xe8b92c, 0, 1.12, 0, .6, .14, .2); box(g, 0xffd93b, 0, .6, .33, .3, .3, .05); },
    {kind: 'task', hold: 3, give: 'code', act: '🔧 가방 뒤지기', holdMsg: '🧳 가방 속을 뒤지는 중… 감시원 시야를 조심!', clue: '금고 번호는 "눈 셋, 더듬이 둘"'});
  Object.assign(CHAPTERS[1], {
    codeMsg: '🔢 금고 번호를 알아냈다! 이제 천장 통로의 금고를 열 수 있다.',
    watch: {lv: 'p2', who: 'monday', speed: 1.7, range: 5.5, half: .62, cover, back: [0, 3], route: [[-4, .2], [5, .2], [5, -3.2], [-3, -3.2]], line: '👁️ 화물 감시원: 거기 누구야! 짐은 걸어 다니지 않아!'},
    levels: ['p1', 'p2', 'pw', 'p3'],
    story: '이륙 10분 뒤, 방송이 나왔다.\n"기내에 지구인이 숨어 있습니다.\n비밀 금고에 명단이 있으니 경계하세요."\n\n그 명단에 내 이름이 있다.\n승무원 키를 몰래 빌려 천장 통로의 금고에서 문서를 빼내고,\n수상한 승객에게서 환승 허가증을 받아 내리자.\n\n강아지 "킁킁이"는 냄새를 잘 맡는다. 조심!',
    mission: '🧥 승무원 키 → 🧳 화물칸 금고 번호 → 🚻 천장 통로 → 📄 비밀 문서 + 🎟️ 환승 허가증 → 🚪 내리기',
    a: {icon: '📄', name: '비밀 문서', msg: '📄 비밀 문서를 손에 넣었다! 명단 맨 위에 내 이름이 있다.'},
    b: {icon: '🎟️', name: '환승 허가증', msg: '🎟️ 환승 허가증을 받았다!'},
    keyMsg: '🔑 승무원 마스터 키를 훔쳤다! 이제 화장실 천장 패널을 열 수 있다.',
    gate: {where: '🚪 내리는 문', button: '🚪 내리기', need: '승무원: 서류가 부족해요. 📄 비밀 문서와 🎟️ 환승 허가증을 챙겨 오세요.'},
    steps: [
      {t: '👂 승무원 대화 엿듣기', d: () => clues.some(c => c.startsWith('재킷')), hint: '기내식 카트 쪽 "승무원 갤리"에서 👂 엿듣기'},
      {t: '🧥 승무원 키 훔치기', d: () => have.key, hint: '"승무원 재킷" 앞에서 🔧 키 훔치기 (강아지 조심)'},
      {t: '🎟️ 수상한 승객과 대화', d: () => have.ticket, hint: '"수상한 승객"에게 💬 말 걸기 (암호를 기억해요)'},
      {t: '🔢 화물칸에서 금고 번호', d: () => have.code, hint: '🚪 화물칸으로 → 감시원의 주황색 시야를 피해 "사무장 가방" 뒤지기 (상자 뒤는 안 보여요)'},
      {t: '📄 천장 통로의 비밀 문서', d: () => have.passport, hint: '🚻 기내 화장실 → 🔓 천장 패널 → 📄 비밀 금고'},
      {t: '🚪 내리는 문으로 가기', d: () => false, hint: '서류가 모이면 내리는 문 앞의 🚪 버튼'}],
    dogs: [{lv: 'p1', route: [[-9, .4], [9, .4]], speed: 2.2}, {lv: 'p3', route: [[-7.5, -1.2], [7.5, -1.2]], speed: 2.4}],
    crisis: {at: 80, text: '삐— 삐—! 기내 생체 탐지기가 울린다. 승무원들이 일제히 돌아본다. "방금 숨소리 들린 사람?"'}});

  /* 3장 호텔 */
  eaves('h1', '벨보이 통화', -7, -6.5, [['벨보이', '(작게) 네, 접선했습니다. 그 지구인, 지금 로비에 있어요.'], ['벨보이', '…아니요, 안 잡습니다. 제 동생도 지구에 살아요.'], ['벨보이', '아, 누가 오네요. 끊을게요. (이쪽을 흘끗 본다)']], '벨보이는 지구 편일지도 모른다', 1);
  Object.assign(CHAPTERS[2], {
    dogs: [{lv: 'h1', route: [[-8, -4.5], [8, -4.5], [8, 5], [-8, 5]], speed: 2.1}],
    crisis: {at: 70, text: '엘리베이터 거울에 비친 그림자에 다리가 두 개뿐이다! 벨보이가 고개를 갸웃한다.'}});
  /* 4장 마트 */
  eaves('m1', '냉동고 쪽지', -6, -6.5, [['쪽지', '"지구인이면 2번 계산대로 와. 내가 바코드를 못 본 척할게."'], ['쪽지', '"결혼식장엔 UFO 열쇠가 있어. 신부는 속고 있어. -접시"'], ['나', '(접시… 비행기 승객과 같은 암호다. 이 쪽지는 조력자가 남겼다.)']], '조력자의 쪽지: 결혼식장에 UFO 열쇠가 있다', 1, '📜 읽기');
  Object.assign(CHAPTERS[3], {
    dogs: [{lv: 'm1', route: [[-8, 3], [8, 3], [8, -2], [-8, -2]], speed: 2.2}],
    crisis: {at: 80, text: '냉동 코너 앞에서 입김이 하얗게 나왔다. 외계인은 입김이 안 나온다! 점원이 쳐다본다.'}});
  /* 5장 결혼식장 */
  eaves('w1', '신부 어머니 통화', -4.5, -7, [['신부 어머니', '(전화) 부케 안에 UFO 열쇠가 있다고? 그걸 지구인이 노린다고?!'], ['신부 어머니', '그럼 던지는 순간 잡아야지. 부케 받는 하객이 범인이야.'], ['나', '(…부케를 받으면 모두가 나를 본다. 혼자서는 위험하다.)']], '부케를 받는 순간 모두가 주목한다', 0);
  Object.assign(CHAPTERS[4], {
    dogs: [{lv: 'w1', route: [[-9, -2], [9, -2], [9, 5], [-9, 5]], speed: 2.2}],
    crisis: {at: 60, text: '축가가 멈췄다. 신부가 마이크를 들고 말한다. "이 중에 지구인이 있습니다."'}});
})();

/* ---------- 3~5장 특별 미션 ---------- */
(() => {
  const sp = (lv, name) => { const s = LV[lv].spots.find(p => p.name === name); if (!s) throw new Error('spot ' + name); return s; };
  const speech = g => { const ic = icon('💬'); ic.position.y = 3.2; ic.scale.set(1.3, 1.3, 1); g.add(ic); };
  const task = (lv, name, x, z, build, props) => spot(lv, name, x, z, build, Object.assign({kind: 'task'}, props));
  const talk = (lv, name, x, z, build, props) => spot(lv, name, x, z, g => { build(g); speech(g); }, Object.assign({kind: 'talkgive', act: '💬 말 걸기'}, props));
  const lock = (s, key, msg, go) => Object.assign(s, {req: key, reqMsg: msg, go});
  const gateStep = (t, hint) => ({t, d: () => false, hint});

  /* 3장 호텔: 카드키 → 404호 금고 → 지배인 퀴즈 */
  const bell = sp('h1', '벨보이 통화');
  bell.lines = [['벨보이', '(작게) 네, 접선했습니다. 그 지구인, 지금 로비에 있어요.'], ['벨보이', '…아니요, 안 잡습니다. 제 동생도 지구에 살아요.'], ['벨보이', '지배인한테는 "꿈이 아주 맛있었어요"라고 해야 조식 쿠폰을 줘요.'], ['벨보이', '청소 카트 안에 마스터 카드키가 있고, 404호 금고에 UFO 문 열쇠가 있어요. 아, 누가 오네요. (이쪽을 흘끗 본다)']];
  bell.clue = '벨보이는 지구 편이다. 청소 카트 카드키, 404호 금고, 지배인에게는 "꿈이 맛있었다"고 말하기';
  task('h1', '🧹 청소 카트', -2, 4, g => { box(g, 0x2c6fd0, 0, .6, 0, 1.6, 1, .9); box(g, 0xf4f1dc, .4, 1.25, 0, .5, .4, .5); cyl(g, 0xe8b92c, -.6, 1.4, 0, .06, 1.2); [-.6, .6].forEach(x => cyl(g, 0x14121c, x, .15, .5, .18, .12)); },
    {hold: 3, give: 'key', act: '🔧 카드키 훔치기', holdMsg: '🧹 청소 카트를 뒤지는 중… 강아지를 조심!'});
  talk('h1', '🤵 지배인', 3, -3.5, g => { box(g, 0x14121c, 0, .9, 0, .9, 1.8, .6); orb(g, 0xe9c9a0, 0, 2.0, 0, .38); box(g, 0xc8312a, 0, 1.4, .32, .2, .5, .05); },
    {give: 'b', clue: '지배인은 속았다. 조식 쿠폰을 확보했다',
     lines: [['지배인', '손님, 조식 쿠폰이 필요하신가요? 저희 호텔은 질문에 제대로 답하는 분께만 드립니다.']],
     quiz: ['어젯밤 잘 주무셨나요?', '꿈이 아주 맛있었어요', '침대가 편했어요', '푹 잤어요'],
     after: [['지배인', '…훌륭합니다. 외계 손님이 틀림없군요. 조식 쿠폰 여기 있습니다.']]});
  lock(sp('h1', '🛗 객실로'), 'key', '🔒 카드키가 있어야 404호에 들어갈 수 있다.', '🛗 404호 열기');
  task('hr', '🗄️ 객실 금고', 6.2, -2.5, g => { box(g, 0x5b6056, 0, .7, 0, 1.4, 1.4, 1); box(g, 0xe8b92c, 0, .8, .52, .5, .5, .05); },
    {hold: 4, give: 'a', act: '🔧 금고 열기', holdMsg: '🗄️ 금고 번호를 돌리는 중… 강아지를 조심!', clue: '금고 속에 지구행 항로 지도가 있었다'});
  Object.assign(CHAPTERS[2], {
    mission: '🧹 카드키 훔치기 → 🗄️ 404호 금고에서 UFO 문 열쇠 + 🎟️ 지배인에게서 조식 쿠폰 → 🛎️ 체크아웃',
    a: {icon: '🗝️', name: 'UFO 문 열쇠', msg: '🗝️ UFO 문 열쇠를 찾았다! 열쇠 구멍이 눈 모양이다.'},
    b: {icon: '🎟️', name: '조식 쿠폰', msg: '🎟️ 조식 쿠폰을 받았다! 오늘의 조식: 어제.'},
    keyMsg: '🔑 청소 카트에서 마스터 카드키를 훔쳤다! 404호에 들어갈 수 있다.',
    gate: {where: '🛎️ 프런트', button: '🛎️ 체크아웃', need: '지배인: 아직 챙기실 게 남았을 텐데요? (🗝️ UFO 문 열쇠와 🎟️ 조식 쿠폰이 필요하다)'},
    steps: [
      {t: '👂 벨보이 통화 엿듣기', d: () => clues.some(c => c.startsWith('벨보이')), hint: '로비 왼쪽 위 "벨보이 통화"에서 👂 엿듣기'},
      {t: '🧹 청소 카트에서 카드키', d: () => have.key, hint: '"청소 카트" 앞에서 🔧 카드키 훔치기 (강아지 조심)'},
      {t: '🗝️ 404호 금고의 UFO 문 열쇠', d: () => have.passport, hint: '🛗 404호 열기 → 🗄️ 객실 금고'},
      {t: '🎟️ 지배인에게서 조식 쿠폰', d: () => have.ticket, hint: '"지배인"에게 💬 말 걸기 (벨보이가 알려 준 대답을 기억해요)'},
      gateStep('🛎️ 프런트에서 체크아웃', '서류가 모이면 프런트 앞의 🛎️ 버튼')],
    dogs: [{lv: 'h1', route: [[-8, -4.5], [8, -4.5], [8, 5], [-8, 5]], speed: 2.1}, {lv: 'hr', route: [[-6, 3], [6, 3]], speed: 2.2}]});

  /* 4장 마트: 직원 조끼 → 냉장 창고 → 고객센터 퀴즈 */
  const note = sp('m1', '냉동고 쪽지');
  note.lines = [['쪽지', '"지구인이면 2번 계산대로 와. 내가 바코드를 못 본 척할게."'], ['쪽지', '"고객센터에서는 이름을 \'뽀글뽀글 3세\'라고 해. 그러면 회원카드를 줄 거야."'], ['쪽지', '"직원 조끼를 입으면 창고에 들어갈 수 있어. 냉장 창고 안에 컵라면이 있어. -접시"'], ['나', '(접시… 비행기 승객과 같은 암호다. 이 쪽지는 조력자가 남겼다.)']];
  note.clue = '조력자의 쪽지: 직원 조끼, 냉장 창고 컵라면, 이름은 "뽀글뽀글 3세"';
  task('m1', '🦺 직원 조끼', 5, -6.5, g => { box(g, 0xffd93b, 0, 1.2, 0, 1.1, 1.5, .3); box(g, 0x14121c, 0, 1.2, .17, .15, 1.5, .05); cyl(g, 0x5b6056, 0, 2.2, 0, .04, .5); },
    {hold: 3, give: 'key', act: '🔧 조끼 입기', holdMsg: '🦺 직원 조끼를 몰래 걸치는 중… 강아지를 조심!'});
  Object.assign(sp('m1', '고객센터'), {kind: 'talkgive', act: '💬 말 걸기', give: 'b', clue: '회원카드를 만들었다',
    lines: [['고객센터 직원', '어서 오세요. 회원카드를 만드시려면 성함이 필요해요.']],
    quiz: ['성함이 어떻게 되세요?', '뽀글뽀글 3세', '김철수', '홍길동'],
    after: [['고객센터 직원', '뽀글뽀글 3세 님, 가입 완료! 카드 드릴게요. (…이름 좋네.)']]});
  lock(sp('m1', '🚪 창고로'), 'key', '🔒 직원 전용이다. 직원 조끼가 있으면 들어갈 수 있을 것 같다.', '🚪 창고로 들어가기');
  Object.assign(sp('ms', '냉장 창고'), {kind: 'task', hold: 4, give: 'a', act: '🔧 냉장 창고 열기', holdMsg: '❄️ 냉장 창고 문을 여는 중… 강아지를 조심!', clue: '지구산 컵라면은 UFO의 연료다'});
  Object.assign(CHAPTERS[3], {
    mission: '🦺 직원 조끼 → ❄️ 냉장 창고에서 컵라면 + 💳 고객센터에서 회원카드 → 🧾 계산대',
    a: {icon: '🍜', name: '지구산 컵라면', msg: '🍜 지구산 컵라면을 손에 넣었다! 눈물이 날 뻔했다. 참자.'},
    b: {icon: '💳', name: '회원카드', msg: '💳 회원카드를 받았다! 오늘부터 내 이름은 뽀글뽀글 3세.'},
    keyMsg: '🦺 직원 조끼를 입었다! 이제 창고에 들어갈 수 있다.',
    gate: {where: '🧾 계산대', button: '🧾 계산하기', need: '계산원: 회원카드랑 살 물건은요? 더듬이로 계산할 거예요?'},
    steps: [
      {t: '📜 냉동고 쪽지 읽기', d: () => clues.some(c => c.startsWith('조력자의 쪽지')), hint: '매장 왼쪽 위 "냉동고 쪽지"에서 📜 읽기'},
      {t: '🦺 직원 조끼 입기', d: () => have.key, hint: '"직원 조끼" 앞에서 🔧 조끼 입기 (강아지 조심)'},
      {t: '🍜 냉장 창고의 컵라면', d: () => have.passport, hint: '🚪 창고로 들어가기 → ❄️ 냉장 창고 열기'},
      {t: '💳 고객센터의 회원카드', d: () => have.ticket, hint: '"고객센터"에 💬 말 걸기 (쪽지에 적힌 이름을 기억해요)'},
      gateStep('🧾 계산대 통과하기', '물건과 카드가 모이면 계산대 앞의 🧾 버튼')],
    dogs: [{lv: 'm1', route: [[-8, 3], [8, 3], [8, -2], [-8, -2]], speed: 2.2}, {lv: 'ms', route: [[-7, 3.5], [7, 3.5]], speed: 2.3}]});

  /* 5장 결혼식장: 피아노 열쇠 → 신부 방 → 접수대 퀴즈 */
  const mom = sp('w1', '신부 어머니 통화');
  mom.lines = [['신부 어머니', '(전화) 부케 안에 UFO 열쇠가 있다고? 그걸 지구인이 노린다고?!'], ['신부 어머니', '접수대에서는 "전생에 같은 웅덩이였다"고 하는 신랑 측 하객만 청첩장을 줘.'], ['신부 어머니', '신부 방 열쇠는 피아노 안에 숨겨 놨고, 축의금 봉투는 방 안 선물 상자 속에 있어.'], ['나', '(…부케를 받으면 모두가 나를 본다. 혼자서는 위험하다.)']];
  mom.clue = '부케를 받는 순간 모두가 주목한다. 피아노 열쇠, 선물 상자, 접수대 암호';
  Object.assign(sp('w1', '피아노'), {kind: 'task', hold: 3, give: 'key', act: '🔧 피아노 열기', holdMsg: '🎹 피아노 뚜껑 안을 더듬는 중… 강아지를 조심!'});
  Object.assign(sp('w1', '축의금 테이블'), {kind: 'talkgive', act: '💬 말 걸기', give: 'a', clue: '청첩장을 받았다. 이제 진짜 하객이다',
    lines: [['접수 담당', '어서 오세요. 신랑 측이세요, 신부 측이세요?']],
    quiz: ['어느 쪽 하객이세요?', '신랑 측이요. 전생에 같은 웅덩이였어요', '신랑 측이에요', '신부 측이에요'],
    after: [['접수 담당', '아, 웅덩이 친구시군요! 청첩장 드릴게요. 부케는 끝나고 던져요… 아마도요.']]});
  lock(sp('w1', '👰 신부 대기실'), 'key', '🔒 신부 방이 잠겨 있다. 열쇠가 필요하다.', '👰 신부 방 열기');
  Object.assign(sp('wb', '선물 상자'), {kind: 'task', hold: 4, give: 'b', act: '🔧 상자 열기', holdMsg: '🎁 선물 상자를 뒤지는 중… 강아지를 조심!', clue: '축의금 봉투 속에 말린 별 다섯 개가 있었다'});
  Object.assign(CHAPTERS[4], {
    mission: '🎹 피아노에서 신부 방 열쇠 → 🎁 신부 방의 축의금 봉투 + 💌 접수대에서 청첩장 → 💐 부케 받기',
    a: {icon: '💌', name: '청첩장', msg: '💌 청첩장을 받았다! 신랑: 거품. 신부: 거품 2.'},
    b: {icon: '🧧', name: '축의금 봉투', msg: '🧧 축의금 봉투를 찾았다! 안에 말린 별 다섯 개.'},
    keyMsg: '🔑 피아노 안에서 신부 방 열쇠를 찾았다!',
    gate: {where: '💐 부케 던지는 곳', button: '💐 부케 받기', need: '신랑 측 삼촌: 청첩장이랑 봉투도 없이 부케부터 받아?'},
    steps: [
      {t: '👂 신부 어머니 통화 엿듣기', d: () => clues.some(c => c.startsWith('부케를 받는')), hint: '위쪽의 "신부 어머니 통화"에서 👂 엿듣기'},
      {t: '🎹 피아노에서 신부 방 열쇠', d: () => have.key, hint: '"피아노" 앞에서 🔧 피아노 열기 (강아지 조심)'},
      {t: '🧧 신부 방의 축의금 봉투', d: () => have.ticket, hint: '👰 신부 방 열기 → 🎁 선물 상자'},
      {t: '💌 접수대에서 청첩장', d: () => have.passport, hint: '"축의금 테이블"에 💬 말 걸기 (엿들은 암호를 기억해요)'},
      gateStep('💐 부케 던지는 곳으로', '서류가 모이면 부케 아치 앞의 💐 버튼')],
    dogs: [{lv: 'w1', route: [[-9, -2], [9, -2], [9, 5], [-9, 5]], speed: 2.2}, {lv: 'wb', route: [[-6, 3], [6, 3]], speed: 2.2}]});
})();
/* ---------- 장과 장을 잇는 이야기: 앞 장에서 알아낸 것이 다음 장소로 가는 이유가 된다 ---------- */
(() => {
  const [air, plane, hotel, mart, wed] = CHAPTERS;
  const reveal = (lv, give, lines) => { const s = LV[lv].spots.find(p => p.give === give); if (!s) throw new Error('reveal ' + lv); s.reveal = lines; };

  air.story = 'UFO에서 내린 곳은 은하 제3공항.\n지구행 직항은 3억 년째 결항이다.\n\n옆자리 외계인이 중얼거렸다.\n"지구? 몰래 가려면 UFO를 타야지.\n압수된 UFO가 한 대 있는데, 그 기록은\n경유 비행기 금고에 있대."\n\n일단 그 비행기부터 타자.';
  air.win = '경유 비행기에 올라탔다. 승무원의 눈이 일곱 개다.\n이 비행기 어딘가의 금고에, 압수된 UFO의 기록이 있다.';

  plane.story = '공항에서 들은 말이 맴돈다.\n"압수된 UFO 기록은 경유 비행기 금고에."\n\n이륙 10분 뒤, 방송이 나왔다.\n"기내에 지구인이 숨어 있습니다."\n\n금고의 비밀 문서를 손에 넣어야\n어디로 가야 할지 알 수 있다.\n강아지 "킁킁이"는 냄새를 잘 맡는다. 조심!';
  reveal('p3', 'a', [
    ['비밀 문서', '[압수품 기록] 지구산 UFO 1대.\n문 열쇠 보관 장소: 소행성 환승 호텔 404호 금고.'],
    ['나', '(호텔…! 저기만 가면 UFO 문을 열 수 있어.)'],
    ['기내 방송', '지구인 수색을 위해 가까운 소행성에 비상 착륙합니다. 승객 전원은 환승 호텔에 묵습니다.'],
    ['나', '(나를 잡으려고 내리는데, 하필 그 호텔이라고? 좋았어.)']]);
  plane.win = '비행기가 소행성에 비상 착륙했다. 승객 전원은 환승 호텔행.\n수상한 승객이 속삭였다. "문서에 적힌 404호, 바로 그 호텔이야.\n3년 전에 내가 도망치다 잡힌 곳이기도 하지."';

  hotel.story = '비밀 문서의 한 줄.\n"UFO 문 열쇠: 환승 호텔 404호 금고."\n\n지구인 수색 때문에 비행기가 멈췄고,\n덕분에 그 호텔에 공짜로 들어왔다.\n\n다만 호텔 규칙은 하나.\n"잠을 눈 감고 자면 신고."\n\n404호에 몰래 들어가 열쇠를 챙기고,\n아침 수색 전에 체크아웃하자.';
  reveal('hr', 'a', [
    ['금고 속 쪽지', '"UFO를 찾은 지구인에게.\nUFO는 대왕 마트 주차장에 세워 뒀어. 그런데 연료가 0이야."'],
    ['금고 속 쪽지', '"연료는 지구산 컵라면. 마트 냉장 창고에 딱 하나 남았어. -접시"'],
    ['나', '(문은 열 수 있어. 이제 연료다. 다음은 대왕 마트!)']]);
  hotel.win = '체크아웃 성공. 손에는 UFO 문 열쇠.\n셔틀 기사가 물었다. "어디 가세요?"\n"…대왕 마트요. 컵라면이 급해서."';

  mart.story = '404호 금고의 쪽지.\n"UFO는 대왕 마트 주차장에. 연료는 지구산 컵라면."\n\n컵라면은 직원만 들어가는 냉장 창고에 있다.\n연료를 챙기고, 의심받지 않게 계산까지 마치자.';
  reveal('ms', 'a', [
    ['컵라면 뚜껑의 메모', '"UFO에 연료를 넣어도 시동은 안 걸려. 시동 열쇠는\n오늘 결혼하는 거품2가 경매에서 사 갔어."'],
    ['컵라면 뚜껑의 메모', '"예쁘다고 부케 속에 넣었대. 부케를 받는 하객이 열쇠의 주인이야. -접시"'],
    ['나', '(결혼식장에… 하객인 척 들어가야 해.)']]);
  mart.win = '주차장 구석, 먼지 쌓인 UFO의 문이 열렸다.\n컵라면을 연료통에 넣자 계기판이 켜진다.\n그런데 시동 열쇠 구멍이 비어 있다.\n\n열쇠는 오늘 결혼식의 부케 속. 마지막 목적지는 결혼식장이다.';

  wed.story = 'UFO 문도 열었고 연료도 넣었다.\n남은 건 시동 열쇠 하나.\n\n거품♥거품2의 결혼식.\n신부의 부케 속에 그 열쇠가 있다.\n\n하객인 척 청첩장과 축의금 봉투를 갖추고,\n부케를 받아 내자. 모두가 지켜보는 앞에서.';
})();
/* ---------- 주인공의 속마음: 머리 위에 생각 말풍선 ---------- */
(() => {
  const css = document.createElement('style');
  css.textContent = '#think{position:fixed;z-index:3;display:none;left:50%;bottom:80px;transform:translateX(-50%);width:max-content;max-width:min(300px,78vw);background:#fff;color:#231640;border:3px solid #140a2b;border-radius:22px;padding:9px 15px;font-size:17px;line-height:1.4;text-align:center;word-break:keep-all;pointer-events:none;box-shadow:0 4px 0 rgba(20,10,43,.5)}';
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'think'; document.body.appendChild(el);

  const START = [
    ['여긴 지구가 아니야. 침착하자… 눈은 천천히 깜빡이고.', '여권이랑 탑승권부터. 그래야 그 비행기를 타지.'],
    ['압수된 UFO 기록이 이 비행기 금고에 있다고 했지.', '먼저 승무원들이 무슨 말을 하는지 들어 보자.'],
    ['404호 금고. 거기에 UFO 문 열쇠가 있어.', '벨보이가 누구랑 통화하는 것 같은데… 엿들어 볼까?'],
    ['문 열쇠는 챙겼어. 이제 연료, 지구산 컵라면.', '접시가 또 뭔가 남겨 놨을지도 몰라. 냉동고 쪽부터.'],
    ['마지막이야. 시동 열쇠만 있으면 집에 간다.', '신부 어머니 목소리가 심상치 않아. 들어 보자.']];
  const PLACE = {
    '2': '2층이다. 탑승구가 여기 어딘가에 있을 텐데.', wc: '거울이다. 분장을 고칠 수 있겠어.',
    p2: '으, 저 덩치… 눈에 띄면 끝이야. 상자 뒤로 다니자.', pw: '비행기 화장실이 지구랑 똑같이 좁아.', p3: '진짜 통로가 있었어. 금고는 저 가운데.',
    hr: '404호. 침대에서 나는 냄새는 못 본 걸로 하자.', ms: '직원만 들어오는 곳이야. 당당하게 걸어야 직원 같지.', wb: '신부 방이라니. 들키면 변명이 없어.'};
  const STEP = [[],
    ['마스터 키, 천장 통로, 암호는 "접시". 외워 두자.', '손에 땀이… 아니, 점액이야. 점액. 키는 내 거야.', '지구인이 또 있었어! 혼자가 아니었구나.', '금고 번호가 눈 셋, 더듬이 둘이라니. 외계인답네.', '내 이름이 명단 맨 위… 빨리 내리자.'],
    ['벨보이는 우리 편인가 봐. 지배인한테 할 말도 알았어.', '카드키 확보. 청소하러 온 척 올라가자.', '이게 UFO 문 열쇠… 손이 떨려. 떨리면 안 되는데.', '"꿈이 맛있었다"니. 내가 말하고도 소름이야.'],
    ['직원 조끼, 컵라면, 그리고 뽀글뽀글 3세. 좋아.', '조끼 하나 입었는데 아무도 안 쳐다봐. 어디나 똑같네.', '컵라면이다… 지구 냄새가 나. 울면 안 돼.', '이제 나는 뽀글뽀글 3세. 엄마 미안.'],
    ['암호는 "같은 웅덩이". 결혼식은 어디나 인맥이구나.', '피아노 속에 열쇠라니. 음이 이상할 만했어.', '남의 축의금을 빌리는 날이 올 줄이야.', '청첩장까지 받았어. 이제 완벽한 하객이야.']];
  const AIR = {passport: '여권이다. 사진이 문어인데… 눈 감으면 닮았다고 우기자.', ticket: '탑승권 확보. 좌석이 "천장 14번"인 건 나중에 생각하자.'};

  let queue = [], left = 0, key = '', seen = new Set(), done = [], last = 0;
  const think = (text, id = text) => { if (seen.has(id)) return; seen.add(id); queue.push(text); };
  function reset(){ queue = []; left = 0; seen = new Set(); el.style.display = 'none'; done = (CH.steps || []).map(() => false); (START[chNo] || []).forEach(s => think(s)); seen.add('place:' + CH.start); }
  const oldReset = storyReset;
  storyReset = function(){ oldReset(); key = ''; reset(); };

  const v = new THREE.Vector3();
  function loop(now){
    requestAnimationFrame(loop);
    const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
    if (mode !== 'play' || !me || talk || cineOpen || helpOpen){ el.style.display = 'none'; document.getElementById('toast').style.marginBottom = ''; return; }
    /* 상황 살피기 */
    if (!seen.has('place:' + cur)){ seen.add('place:' + cur); if (PLACE[cur]) think(PLACE[cur]); }
    (CH.steps || []).forEach((s, i) => { if (!done[i] && s.d()){ done[i] = true; const line = (STEP[chNo] || [])[i]; if (line){ queue = []; left = 0; think(line); } } });
    if (!CH.steps) ['passport', 'ticket'].forEach(k => { if (have[k] && chNo === 0) think(AIR[k]); });
    if (sus > 50) think('의심받고 있어. 뛰지 말고, 숨도 조금만 쉬자.', 'sus50');
    if (sus > 75) think('위험해…! 거울을 찾아 분장부터 고치자.', 'sus75');
    if (timeLeft < 60) think('시간이 없어. 서두르되, 서두르는 티는 내지 말고.', 'time');
    if (dogs.some(d => d.lv === cur && Math.hypot(me.g.position.x - d.g.position.x, me.g.position.z - d.g.position.z) < 5)) think('저 강아지 코… 지나갈 때까지 기다리자.', 'dog');
    if (hold && hold.t > .8) think('제발 아무도 오지 마… 제발.', 'hold');
    /* 말풍선 */
    if (left <= 0 && queue.length){ const text = queue.shift(); el.textContent = '💭 ' + text; left = 3 + text.length * .06; }
    left -= dt;
    if (left <= 0){ el.style.display = 'none'; document.getElementById('toast').style.marginBottom = ''; return; }
    el.style.display = 'block'; document.getElementById('toast').style.marginBottom = (el.offsetHeight + 8) + 'px';
  }
  requestAnimationFrame(loop);
})();