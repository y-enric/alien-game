/* 마지막 장면: 부케 잡기 → (놓치면 열쇠 쟁탈) → 피해서 달리기 → UFO 시동 → 이륙 → 엔딩 */
let finaleStep, startFinale;
(() => {
  const css = document.createElement('style');
  css.textContent = '#finale{justify-content:space-between;padding:12px}#fTop{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;pointer-events:none}#fTop *{pointer-events:none}#fCap{background:rgba(15,6,35,.8);border-radius:14px;padding:8px 16px;font-size:clamp(16px,3.6vw,22px);max-width:640px;white-space:pre-line;line-height:1.4}#fInfo{font-size:24px;min-height:28px;text-shadow:0 2px 0 #140a2b,0 0 8px #000}#fBar{width:min(420px,88vw);height:22px;border:3px solid #140a2b;border-radius:14px;background:#fff;position:relative;overflow:hidden;display:none}#fFill,#fZone{position:absolute;top:0;bottom:0;left:0;width:0}#fZone{background:#37d67a}#fFill{background:#ff3b7a}#fNeedle{position:absolute;top:-2px;bottom:-2px;width:8px;margin-left:-4px;background:#140a2b;display:none}#fBig{position:fixed;left:0;right:0;top:36%;text-align:center;font-size:clamp(38px,10vw,86px);color:#ffd93b;-webkit-text-stroke:6px #140a2b;paint-order:stroke fill;pointer-events:none}#fPad{display:flex;gap:12px;justify-content:center;width:100%;pointer-events:none}#fPad button{touch-action:none;font-size:28px;min-width:84px;padding:14px 20px}#fAct{background:#b6ff3b;min-width:180px}';
  document.head.appendChild(css);
  const sec = document.createElement('section'); sec.className = 'screen'; sec.id = 'finale';
  sec.innerHTML = '<div id="fTop"><div id="fCap"></div><div id="fBar"><div id="fZone"></div><div id="fFill"></div><div id="fNeedle"></div></div><div id="fInfo"></div></div><div id="fBig"></div><div id="fPad"><button id="fL">◀</button><button id="fAct"></button><button id="fR">▶</button></div>';
  document.body.appendChild(sec);

  let S = null, sc = null, camera = null, used = [], held = {}, hasKey = true, queued = 0;
  const cap = t => { $('fCap').textContent = t; $('fCap').style.display = t ? '' : 'none'; };
  const info = t => { $('fInfo').textContent = t; };
  const big = t => { $('fBig').textContent = t; };
  function pad(act, arrows){
    $('fAct').style.display = act ? '' : 'none'; $('fAct').textContent = act || '';
    $('fL').style.display = $('fR').style.display = arrows ? '' : 'none';
  }
  function bar(on){ $('fBar').style.display = on ? 'block' : 'none'; $('fZone').style.width = $('fFill').style.width = '0'; $('fNeedle').style.display = 'none'; }

  /* ---------- 배우와 소품 ---------- */
  function actor(kind, id, x, z, face = 0){
    const rig = Stage.build(kind, id); if (kind === 'me' && id !== who) rig.human = true;
    const w = walker(rig, x, z, 'f'); w.fixed = true; w.g.rotation.y = face; w.y = 0; sc.add(w.g); used.push(w); return w;
  }
  const hero = (x, z, face) => actor('me', who, x, z, face);
  const friend = (x, z, face) => actor('me', who === 'man' ? 'woman' : 'man', x, z, face);
  function release(){
    used.forEach(w => { sc.remove(w.g); w.rig.holder.visible = false; w.rig.holder.scale.setScalar(1); w.rig.holder.position.set(0, 0, 0); stageHome.add(w.rig.holder); w.rig.placed = false; w.rig.root.rotation.set(0, 0, 0); });
    used = [];
  }
  function stage(bg, floor, w = 30, d = 40){
    release();
    sc = new THREE.Scene(); sc.background = lin(bg);
    sc.add(new THREE.HemisphereLight(lin(0xfff2e0), lin(0x5a4a86), 1.05));
    const sun = new THREE.DirectionalLight(lin(0xffe9c8), 1.3); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left: -18, right: 18, top: 18, bottom: -18}); sc.add(sun);
    if (floor !== null) box(sc, floor, 0, -.3, -4, w, .6, d);
    camera = new THREE.PerspectiveCamera(42, 1, .5, 300); held = {}; queued = 0; big(''); info(''); bar(false); cap(''); pad('', false);
  }
  const group = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); sc.add(g); return g; };
  function sign(text, w, x, y, z, bg = '#ffd1e8'){
    const p = plate(w, w * .24, (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#231640'; c.lineWidth = 10; c.strokeRect(5, 5, cw - 10, ch - 10); c.fillStyle = '#231640'; c.font = '700 58px Jua,"Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cw / 2, ch / 2 + 3, cw - 36); }, 512, 124);
    p.position.set(x, y, z); sc.add(p); return p;
  }
  function bouquet(){
    const g = group(0, 2, 0);
    cyl(g, 0x6fae3c, 0, -.35, 0, .12, .6);
    [[0, .2, 0, 0xff6f91], [.28, .05, .05, 0xffffff], [-.28, .05, 0, 0xffd93b], [0, .05, .28, 0xffffff], [.05, .05, -.28, 0xff6f91], [.16, .28, .1, 0xff8fb8]].forEach(([x, y, z, c]) => orb(g, c, x, y, z, .22));
    return g;
  }
  function keyObj(){
    const g = group(0, -9, 0), ring = new THREE.Mesh(new THREE.TorusGeometry(.3, .11, 10, 24), glowMat(0xf0a400)); ring.position.y = .35; g.add(ring);
    [[0, -.2, .16, .7], [.16, -.45, .25, .12], [.14, -.24, .2, .12]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .14), glowMat(0xf0a400)); m.position.set(x, y, 0); g.add(m); });
    return g;
  }
  function ufo(x, y, z, k){
    const g = group(x, y, z); g.scale.setScalar(k);
    orb(g, 0xb7bfd6, 0, 0, 0, 1).scale.set(2.2, .5, 2.2); orb(g, 0x7fe0f0, 0, .4, 0, .9).scale.set(1, .85, 1); orb(g, 0x4a4f66, 0, -.28, 0, .9).scale.set(1.3, .4, 1.3);
    const ring = new THREE.Group(); g.add(ring);
    g.lights = [];
    for (let i = 0; i < 12; i++){ const a = i / 12 * 6.283, l = new THREE.Mesh(new THREE.SphereGeometry(.15, 10, 8), glowMat(0x4a4f66)); l.position.set(Math.cos(a) * 2.05, -.05, Math.sin(a) * 2.05); ring.add(l); g.lights.push(l); }
    g.ring = ring; g.light = n => g.lights.forEach((l, i) => l.material.color.setHex(i < n * 4 ? [0xff5a7a, 0xffd93b, 0x7cf0c8][i % 3] : 0x4a4f66));
    return g;
  }
  const stars = () => { for (let i = 0; i < 160; i++){ const s = new THREE.Mesh(new THREE.SphereGeometry(.07 + Math.random() * .09, 6, 4), glowMat(0xfff3b0)); s.position.set((Math.random() - .5) * 90, (Math.random() - .2) * 50, -30 - Math.random() * 20); sc.add(s); } };
  const look = (x, y, z, tx, ty, tz) => { const k = Math.max(1, 1.15 / (innerWidth / innerHeight)); camera.position.set(tx + (x - tx) * k, ty + (y - ty) * k, tz + (z - tz) * k); camera.lookAt(tx, ty, tz); };
  function go(scene){ S = scene(); S.t = 0; if (scene.how) openHow(scene.how); }
  const later = (sec, scene) => { S.next = {at: S.t + sec, scene}; };

  /* ---------- 1. 부케 잡기 ---------- */
  function sceneBouquet(){
    stage(0x6a3a6a, 0xf4dfe6); hasKey = true;
    box(sc, 0xc8312a, 0, .04, -2, 3, .06, 20); box(sc, 0xf4f1dc, 0, .3, -9, 8, .6, 3); sign('거품 ♥ 거품2', 7, 0, 5.2, -11);
    for (let i = 0; i < 11; i++){ const a = i / 10 * Math.PI; orb(sc, i % 2 ? 0xff6f91 : 0xffffff, Math.cos(a) * 3, .6 + Math.sin(a) * 3.4, -10, .45); }
    const bride = actor('off', 'f', 0, -8.5); const veil = orb(bride.g, 0xffffff, 0, 2.7, -.25, .7); veil.scale.set(1.1, .7, .9);
    const me = hero(0, 3, Math.PI);
    const rivals = [['sales', -3.6, 2.2], ['monday', 3.6, 2.6], ['mz', -5.5, 4]].map(([id, x, z]) => actor('off', id, x, z, Math.PI));
    const b = bouquet(), shadow = new THREE.Mesh(new THREE.RingGeometry(.7, 1.05, 32), new THREE.MeshBasicMaterial({color: 0xff2f6d, transparent: true, opacity: .85, side: THREE.DoubleSide, depthWrite: false})); shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, .12, 3); shadow.visible = false; sc.add(shadow);
    cap('신부가 뒤돌아섰다. 저 부케 속에 시동 열쇠가 있다!\n◀ ▶ 로 분홍 동그라미 위에 서고, 부케가 머리 위로 오면 🙌 점프!');
    pad('🙌 점프!', true);
    const land = (Math.random() < .5 ? -1 : 1) * (2 + Math.random() * 2);
    let jump = -1, thrown = false, got = null;
    return {
      aim(){ me.g.position.x = land; return this.t > 5.4; },
      action(){ if (thrown && got === null && jump < 0){ jump = 0; beep(400, .2, 'triangle', 900); } },
      update(dt, T){
        const t = this.t, dx = (held.r ? 1 : 0) - (held.l ? 1 : 0);
        if (got === null){ me.g.position.x = clamp(me.g.position.x + dx * 6.5 * dt, -6, 6); me.moving = !!dx; if (dx) me.phase += dt * 14; }
        bride.g.rotation.y = t < 3 ? Math.PI : Math.PI + Math.sin(t * 6) * .1;
        if (t < 3){ b.position.set(.6, 3.2 + Math.sin(t * 8) * .1, -8); big(t < 1 ? '3' : t < 2 ? '2' : '1'); }
        else if (got === null){
          if (!thrown){ thrown = true; shadow.visible = true; big('던졌다!'); beep(600, .5, 'sine', 1400); }
          if (t > 3.8) big('');
          const k = (t - 3) / 3.2, wind = Math.sin(k * 9) * 2.2 * (1 - k);
          b.position.set(land * k + wind, 3.2 + Math.sin(k * Math.PI) * 6 - k * 2.6, -8 + 11 * k); b.rotation.set(t * 5, t * 3, 0);
          shadow.position.x = land; shadow.scale.setScalar(1.8 - Math.min(1, k) * .8);
          rivals.forEach((r, i) => { const tx = land + (i - 1) * 2.4; if (k > .35 && Math.abs(r.g.position.x - tx) > .3){ r.g.position.x += Math.sign(tx - r.g.position.x) * 1.6 * dt; r.moving = true; r.phase += dt * 10; } else r.moving = false; r.y = k > .8 ? Math.abs(Math.sin((t + i) * 7)) * 1.2 : 0; });
          const up = jump >= 0 && jump < .6;
          if (up && k > .72 && k < 1.04 && Math.hypot(b.position.x - me.g.position.x, b.position.z - me.g.position.z) < 1.7){ got = true; this.got = t; }
          else if (k >= 1.08){ got = false; this.got = t; }
        } else if (got){
          b.position.set(me.g.position.x, 4.6 + Math.sin(t * 6) * .15, 3.3); b.rotation.set(0, t * 2, 0); shadow.visible = false; me.moving = false; me.y = Math.abs(Math.sin(t * 9)) * .4;
          if (!this.done){ this.done = true; [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .2), i * 90)); big('캐치!! 💐'); cap('부케 속에서 번쩍이는 시동 열쇠!'); pad('', false); this.key = keyObj(); later(4.2, sceneChase); }
          if (t - this.got > 1){ this.key.position.set(me.g.position.x, 6 + Math.sin(t * 4) * .2, 3); this.key.rotation.y = t * 4; }
          if (t - this.got > 2){ big(''); cap('신부: "잠깐. 저 하객, 눈이 두 개입니다!"\n들켰다. 도망쳐!'); bride.g.rotation.y = 0; bride.mood = 'angry'; rivals.forEach(r => { r.mood = 'angry'; r.y = 0; r.g.rotation.y = Math.atan2(me.g.position.x - r.g.position.x, me.g.position.z - r.g.position.z); }); }
        } else {
          shadow.visible = false; b.position.y = Math.max(.4, b.position.y - dt * 12); me.moving = false; me.y = 0;
          if (!this.done){
            this.done = true; hasKey = false; pad('', false); big('놓쳤다!'); beep(200, .6, 'sawtooth', 80); flash();
            this.key = keyObj(); this.key.position.copy(b.position);
            this.petals = Array.from({length: 26}, () => { const p = orb(sc, [0xff6f91, 0xffffff, 0xffd93b][Math.floor(Math.random() * 3)], b.position.x, .5, b.position.z, .14); p.userData.v = [(Math.random() - .5) * 8, 3 + Math.random() * 6, (Math.random() - .5) * 8]; return p; });
            this.feelers = [-1, 1].map(s => { const g = group(me.g.position.x + s * .4, 4.2, 3); cyl(g, 0x6fae3c, 0, 0, 0, .09, .9); orb(g, 0xffd93b, 0, .55, 0, .22); g.userData.v = [s * 3, 5, 1]; return g; });
            Stage.melt(true); Stage.clearDisguise(); me.mood = 'shock'; later(5, sceneKeyGrab);
          }
          [...this.petals, ...this.feelers].forEach(p => { const v = p.userData.v; v[1] -= 14 * dt; p.position.x += v[0] * dt; p.position.y = Math.max(.15, p.position.y + v[1] * dt); p.position.z += v[2] * dt; if (p.position.y > .16) p.rotation.z += dt * 8; else { v[0] *= .9; v[2] *= .9; } });
          const k = Math.min(1, (t - this.got) / 1.6), kx = clamp(me.g.position.x + (me.g.position.x > 0 ? -3.5 : 3.5), -5, 5);
          this.key.position.set(b.position.x + (kx - b.position.x) * k, .7 + Math.abs(Math.sin(k * Math.PI * 3)) * 3.5 * (1 - k), b.position.z + (3 - b.position.z) * k); this.key.rotation.y = t * 9;
          this.kx = kx;
          if (t - this.got > 1.6){ big(''); cap('부케가 터지며 열쇠가 튕겨 나갔다!\n분장까지 벗겨졌다… "지, 지구인이다!!"'); [bride, ...rivals].forEach(r => { r.mood = 'angry'; r.g.rotation.y = Math.atan2(me.g.position.x - r.g.position.x, me.g.position.z - r.g.position.z); r.y = Math.abs(Math.sin(t * 10)) * .5; }); }
        }
        if (jump >= 0){ jump += dt; if (got === null) me.y = jump < .6 ? Math.sin(jump / .6 * Math.PI) * 2.4 : 0; if (jump > .75) jump = -1; }
        look(me.g.position.x * .3, 8.5, 16, me.g.position.x * .2, 3, -2);
      }
    };
  }

  /* ---------- 2. (놓쳤을 때) 열쇠 쟁탈 ---------- */
  function sceneKeyGrab(){
    stage(0x3a1a3a, 0xf4dfe6);
    const me = hero(-3.5, 0, Math.PI / 2), k = keyObj(); k.position.set(1.5, .8, 0); k.scale.setScalar(1.6); me.mood = 'nervous';
    const foes = [['sales', 8, -2], ['monday', 9, 2], ['kkondae', 7.5, .2]].map(([id, x, z]) => actor('off', id, x, z, -Math.PI / 2));
    cap('열쇠를 먼저 잡아야 한다!\n버튼을 빠르게 연타해!'); pad('🤚 연타!!', false); bar(true);
    let power = 0, over = false;
    return {
      action(){ if (!over && this.t > 1){ power = Math.min(1, power + .085); beep(300 + power * 600, .06, 'square'); } },
      update(dt){
        const t = this.t;
        if (t < 1) big('연타!'); else if (!over) big('');
        if (!over && t > 1){ power = Math.max(0, power - dt * .12); foes.forEach(f => { f.g.position.x -= 1.45 * dt; f.moving = true; f.phase += dt * 11; f.mood = 'angry'; }); }
        $('fFill').style.width = power * 100 + '%';
        if (!over){ me.g.position.x = -3.5 + power * 4.2; me.moving = power > .02; me.phase += dt * power * 16; me.g.rotation.x = 0; }
        k.rotation.y = t * 5; k.position.y = .8 + Math.sin(t * 6) * .2;
        if (!over && power >= 1){ over = true; hasKey = true; pad('', false); big('열쇠 확보! 🔑'); beep(900, .4, 'triangle', 1400); cap('좋아, 뛰어!'); later(1.8, sceneChase); }
        else if (!over && foes.some(f => f.g.position.x < 2.3)){ over = true; pad('', false); big('빼앗겼다…'); cap('외계인 손이 먼저 닿았다.'); beep(200, .6, 'sawtooth', 70); later(1.8, () => caughtFilm('grab')); }
        if (over && hasKey) k.position.set(me.g.position.x, 5, 0);
        look(0, 6, 15, 0, 1.8, 0);
      }
    };
  }

  /* ---------- 3. 피해서 달리기 ---------- */
  function sceneChase(){
    stage(0x6a3a6a, 0xf4dfe6, 12, 90);
    const LEN = 19, SPEED = 10;
    box(sc, 0xc8312a, 0, .03, -20, 3, .05, 70);
    const me = hero(0, 0, Math.PI); me.mood = 'nervous';
    const chasers = ['plot', 'kkondae', 'sales'].map((id, i) => actor('off', id, (i - 1) * 3.2, 6.4 + (i % 2) * .8, Math.PI));
    const mold = ['monday', 'mz'].map(id => actor('off', id, 50, 0, 0));
    const scenery = [];
    for (let i = 0; i < 14; i++) [-1, 1].forEach(s => { const g = group(s * 6.6, 0, -i * 5); box(g, 0x8a4a7a, 0, 1.2, 0, .8, 2.4, 3.6); orb(g, i % 2 ? 0xff6f91 : 0xffffff, 0, 3, 0, .55); scenery.push(g); });
    let lane = 1, jump = -1, hp = 3, spawn = 1, stun = 0, obstacles = [], done = false, helped = false, helper = null, cart = null, outside = false;
    cap('◀ ▶ 로 피하고, 의자는 🦘 점프로 넘어!\n주차장의 UFO까지 달려라!'); pad('🦘 점프', true); bar(true);
    function make(type, x){
      const g = group(x, 0, -34);
      if (type === 'chair'){ box(g, 0xf4f1dc, 0, .6, 0, 1.9, .25, 1); box(g, 0xff8fb8, 0, 1.1, -.45, 1.9, .9, .15); [-.8, .8].forEach(s => box(g, 0x8a5a34, s, .25, 0, .15, .55, .8)); }
      else if (type === 'cake'){ cyl(g, 0xfff0f4, 0, .7, 0, 1.1, 1.4); cyl(g, 0xffd1e8, 0, 1.8, 0, .75, .8); cyl(g, 0xfff0f4, 0, 2.5, 0, .45, .6); orb(g, 0xc8312a, 0, 3.05, 0, .25); }
      else { const c = mold[Math.floor(Math.random() * 2)].g.clone(); c.position.set(0, 0, 0); c.rotation.y = 0; c.scale.setScalar(1.15); g.add(c); }
      obstacles.push({g, low: type === 'chair'});
    }
    return {
      side(d){ if (!done && !stun) { lane = clamp(lane + d, 0, 2); beep(500, .06, 'triangle'); } },
      action(){ if (!done && jump < 0){ jump = 0; beep(400, .2, 'triangle', 900); } },
      update(dt){
        const t = this.t, run = !done;
        me.g.position.x += ((lane - 1) * 3.2 - me.g.position.x) * Math.min(1, dt * 12); me.moving = run; me.phase += dt * 17;
        if (jump >= 0){ jump += dt; me.y = jump < .7 ? Math.sin(jump / .7 * Math.PI) * 2.6 : 0; if (jump > .72) jump = -1; }
        stun = Math.max(0, stun - dt); me.g.rotation.z = Math.sin(t * 40) * stun * .4;
        if (!done){
          scenery.forEach(g => { g.position.z += SPEED * dt; if (g.position.z > 10) g.position.z -= 70; });
          spawn -= dt;
          if (spawn <= 0 && t < LEN - 3){ spawn = .95; const lanes = mix([0, 1, 2]); make(pick(['chair', 'alien', 'cake', 'alien']), (lanes[0] - 1) * 3.2); if (Math.random() < .45) make(pick(['chair', 'alien']), (lanes[1] - 1) * 3.2); }
          obstacles.forEach(o => {
            const before = o.g.position.z; o.g.position.z += SPEED * dt;
            if (!this.god && before < 0 && o.g.position.z >= 0 && Math.abs(o.g.position.x - me.g.position.x) < 1.6 && !(o.low && me.y > .9)){ hp--; stun = .5; flash(); beep(160, .3, 'sawtooth', 80); o.g.position.y = -50; }
          });
          obstacles = obstacles.filter(o => { if (o.g.position.z < 12) return true; sc.remove(o.g); return false; });
          if (!outside && t > LEN * .62){ outside = true; sc.background = lin(0x0b0a26); stars(); scenery.forEach(g => { g.clear(); box(g, 0x5b6056, 0, .5, 0, 1.2, 1, 2.4); orb(g, 0x7fe0f0, 0, 1.2, 0, .5); }); box(sc, 0x3a3a52, 0, .06, -20, 12, .05, 80); cap('밖이다! 저 끝에 UFO가 보인다!'); this.far = ufo(0, 4, -55, 1.6); this.far.light(3); }
          if (!helped && ally >= 2 && t > LEN * .42){ helped = true; cart = group(-12, 0, 5); box(cart, 0xe8b92c, 0, .7, 0, 3, 1, 1.6); [-1, 1].forEach(s => cyl(cart, 0x14121c, s, .2, .8, .3, .2)); helper = friend(-12, 5.6, Math.PI / 2); cap('접시: "여긴 내가 맡을게! 계속 뛰어!"'); beep(700, .4, 'square', 1200); this.helpAt = t; }
        }
        if (helper){ const k = t - this.helpAt; cart.position.x = helper.g.position.x = -12 + k * 9; helper.y = .6; if (k > .9) chasers.forEach((c, i) => { c.hit = true; c.g.position.x += (i - 1 || 1) * 9 * dt; c.g.position.z += 6 * dt; c.g.rotation.z += dt * 7; c.y = Math.max(0, Math.sin(Math.min(Math.PI, (k - .9) * 2.5)) * 3); }); }
        chasers.forEach((c, i) => { if (c.hit) return; const want = 3.4 + hp * 1.1 + (i % 2) * .8; c.g.position.z += (want - c.g.position.z) * Math.min(1, dt * 3); c.moving = true; c.phase += dt * 15; c.mood = 'angry'; });
        if (this.far) this.far.position.z += dt * SPEED * .5;
        info('❤️'.repeat(Math.max(0, hp)) + '🖤'.repeat(3 - Math.max(0, hp)));
        $('fFill').style.width = Math.min(100, t / LEN * 100) + '%';
        if (!done && hp <= 0){ done = true; pad('', false); big('잡혔다!'); beep(150, .8, 'sawtooth', 60); later(1.6, () => caughtFilm('chase')); }
        else if (!done && t >= LEN){ done = true; pad('', false); big('도착!'); later(1.2, sceneBoard); }
        look(me.g.position.x * .35, 9.5, 14.5, me.g.position.x * .2, 2, -5);
      }
    };
  }

  /* ---------- 4. UFO 시동 ---------- */
  function sceneBoard(){
    stage(0x0b0a26, 0x3a3a52, 34, 30); stars();
    sign('대왕 마트 주차장', 7, -10, 4.2, -10, '#ffd93b');
    const u = ufo(0, 2.6, -5, 2); u.light(0);
    [-1.8, 1.8].forEach(x => cyl(sc, 0x8d9186, x, .8, -5, .18, 1.6)); box(sc, 0x5b6056, 0, .5, -2, 1.6, .2, 3.4).rotation.x = .28;
    const me = hero(0, 1.5, Math.PI);
    const foes = [['sales', -10, 2], ['monday', 10, 1], ['plot', -11.5, -1], ['kkondae', 11.5, 3]].map(([id, x, z]) => actor('off', id, x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2));
    const k = keyObj(); k.scale.setScalar(.9);
    cap('열쇠를 꽂고 시동을 걸어!\n바늘이 초록 칸에 왔을 때 🔑 돌리기 (3번)'); pad('🔑 돌리기', false); bar(true); $('fNeedle').style.display = 'block';
    let n = 0, pos = 0, dir = 1, zone = .3, width = .26, over = false, cool = 1.2, gap = 0;
    const setZone = () => { $('fZone').style.left = zone * 100 + '%'; $('fZone').style.width = width * 100 + '%'; }; setZone();
    return {
      action(){
        if (over || cool > 0) return; cool = .45;
        if (pos >= zone && pos <= zone + width){ n++; u.light(n); beep(300 + n * 250, .4, 'sawtooth', 700 + n * 300); big(['부릉!', '부르릉!!', '부와아앙!!!'][n - 1]); zone = .1 + Math.random() * .65; width -= .05; setZone(); }
        else { gap += 1.7; flash(); beep(150, .3, 'sawtooth', 80); big('푸슉…'); }
      },
      update(dt){
        const t = this.t; cool -= dt;
        if (!over && cool <= 0) big('');
        if (!over){ pos += dir * dt * (.75 + n * .2); if (pos > 1){ pos = 1; dir = -1; } if (pos < 0){ pos = 0; dir = 1; } $('fNeedle').style.left = pos * 100 + '%'; }
        if (!over) foes.forEach(f => { const s = Math.sign(f.g.position.x); f.g.position.x -= s * (.34 * dt + (gap > 0 ? dt * 3 : 0)); f.moving = true; f.phase += dt * 9; f.mood = 'angry'; });
        gap = Math.max(0, gap - dt * 3);
        me.y = 0; me.moving = false; k.position.set(.9, 3 + Math.sin(t * 5) * .1, 1.2); k.rotation.y = n * 1.6; u.ring.rotation.y += dt * n * 2;
        u.position.x = n ? Math.sin(t * 40) * .03 * n : 0;
        info('🔑'.repeat(n) + '⚪'.repeat(3 - n));
        if (!over && n >= 3){ over = true; pad('', false); bar(false); info('');
          if (ally >= 2){ big('시동 성공!'); later(1.6, goodFilm); }
          else { cap('엔진이 켜졌다가… 푸슈슉. 누군가 연료관을 뽑아 놨다.\n도와줄 조력자가 없었다.'); big('시동 꺼짐…'); u.light(0); later(3, () => caughtFilm('alone')); } }
        else if (!over && foes.some(f => Math.abs(f.g.position.x) < 2.4)){ over = true; pad('', false); bar(false); big('붙잡혔다!'); later(1.6, () => caughtFilm('board')); }
        look(0, 7, 16, 0, 2.6, -2);
      }
    };
  }

  /* ========== 엔딩 영상 (인트로처럼: 자막 + 카메라 + 건너뛰기) ========== */
  let film = null;
  const skip = document.createElement('button'); skip.id = 'fSkip'; skip.textContent = '건너뛰기 ▶▶'; sec.appendChild(skip);
  const fcss = document.createElement('style');
  fcss.textContent = '#fSkip{display:none;position:fixed;right:12px;top:calc(7vh + 8px);font-size:15px;padding:6px 12px;z-index:2}#finale.cinema{flex-direction:column-reverse;justify-content:flex-start;padding-bottom:calc(7vh + 10px)}#finale.cinema #fSkip{display:block}#finale.cinema #fPad,#finale.cinema #fBar,#finale.cinema #fInfo,#finale.cinema #fBig{display:none}#finale.cinema #fCap{font-size:clamp(20px,4.4vw,32px);padding:12px 20px;max-width:760px;text-shadow:0 2px 0 #140a2b;text-align:center}#finale.cinema::before,#finale.cinema::after{content:"";position:fixed;left:0;right:0;height:7vh;background:#000}#finale.cinema::before{top:0}#finale.cinema::after{bottom:0}';
  document.head.appendChild(fcss);
  function wrap(sh){
    return {dur: sh.dur, update(dt){
      const t = this.t; if (sh.update) sh.update(dt, t);
      let line = null; sh.lines.forEach(l => { if (t >= l[0]) line = l; });
      if (film) cap(line ? line[1].slice(0, Math.max(1, Math.floor((t - line[0]) * 28))) : '');
      if (film && t >= sh.dur){ if (film.i < film.shots.length - 1){ film.i++; go(() => wrap(film.shots[film.i]())); } else endMovie(); }
    }};
  }
  function startFilm(shots, done){
    film = {shots, done, i: 0}; show('finale'); sec.classList.add('cinema'); window.filmOn = true;
    return wrap(shots[0]());
  }
  function endMovie(){
    if (!film) return; const done = film.done; film = null; sec.classList.remove('cinema'); window.filmOn = false; done();
  }
  skip.onclick = () => {
    if (!film) return;
    const last = film.shots.length - 1;
    if (film.i < last){ film.i = last; go(() => wrap(film.shots[last]())); }
    S.t = S.dur;
  };
  const tune = (notes, gap = 140, len = .25) => notes.forEach((f, i) => setTimeout(() => beep(f, len), i * gap));
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const around = (ids, pts) => ids.map((id, i) => actor('off', id, pts[i][0], pts[i][1], Math.atan2(-pts[i][0], -pts[i][1])));
  const close = (w, r, dt, sp = 2) => { const x = w.g.position.x, z = w.g.position.z, d = Math.hypot(x, z); if (d > r){ const n = Math.max(r, d - sp * dt); w.g.position.x = x / d * n; w.g.position.z = z / d * n; w.moving = true; w.phase += dt * 11; } else w.moving = false; w.g.rotation.y = Math.atan2(-w.g.position.x, -w.g.position.z); };

  /* ---------- 엔딩 ① 협동 귀환 ---------- */
  function shotLaunch(){
    stage(0x0b0a26, 0x3a3a52, 34, 30); stars(); tune([392, 523, 659, 784]);
    const u = ufo(0, 2.6, -5, 2); u.light(3);
    const ramp = box(sc, 0x5b6056, 0, .7, -2.2, 1.6, .2, 3.8); ramp.rotation.x = .38;
    const me = hero(0, 2.5, Math.PI), pal = friend(2.6, 3.5, Math.PI);
    const foes = [['sales', -9, 3], ['monday', 9, 2], ['plot', -7, 5], ['kkondae', 7, 5]].map(([id, x, z]) => actor('off', id, x, z, x < 0 ? 2 : -2));
    const beam = new THREE.Mesh(new THREE.ConeGeometry(3, 6, 28, 1, true), new THREE.MeshBasicMaterial({color: 0xbaffd0, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide})); beam.position.set(0, -3, 0); beam.scale.setScalar(.5); beam.visible = false; u.add(beam);
    let went = false;
    return {dur: 7, lines: [[0, '둘은 경사로를 뛰어올랐다!'], [2.8, 'UFO가 떠오른다!\n"안녕, 신랑 신부! 잘 살아!"']], update(dt, t){
      [me, pal].forEach((w, i) => { const tt = t - i * .5, k = clamp(tt / 1.8, 0, 1); w.g.position.set(i ? 2.6 * (1 - k) : 0, 0, (i ? 3.5 : 2.5) - k * (i ? 8 : 7)); w.y = k * 2.2; w.moving = k < 1 && tt > 0; w.phase += dt * 16; w.g.visible = k < .97; });
      foes.forEach((f, i) => { if (Math.abs(f.g.position.x) > 3){ f.g.position.x -= Math.sign(f.g.position.x) * 2.2 * dt; f.moving = true; f.phase += dt * 12; } else { f.moving = false; f.y = Math.abs(Math.sin(t * 6 + i)) * 1.2; } f.mood = 'angry'; });
      u.ring.rotation.y += dt * 7;
      if (t > 2.6){ const k = t - 2.6; ramp.visible = false; beam.visible = true; u.position.set(Math.sin(k * 5) * .4 * Math.max(0, 1.6 - k), 2.6 + k * k * 1.2, -5 - k * k * .6); if (!went){ went = true; flash(); beep(120, 2, 'sawtooth', 900); } }
      look(0, 6.5, 17, 0, 3 + Math.max(0, t - 2.6) * 1.1, -4);
    }};
  }
  function shotCockpit(){
    stage(0x1b1840, 0x6b707c, 18, 16); flash(); tune([659, 784, 988], 180);
    const space = new THREE.Mesh(new THREE.CircleGeometry(4.4, 40), glowMat(0x05041a)); space.position.set(0, 4.2, -6); sc.add(space);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(4.5, .35, 12, 48), glowMat(0x8d9186)); rim.position.copy(space.position); sc.add(rim);
    for (let i = 0; i < 40; i++){ const s = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), glowMat(0xfff3b0)); const a = Math.random() * 6.28, r = Math.random() * 4; s.position.set(Math.cos(a) * r, 4.2 + Math.sin(a) * r, -5.9); sc.add(s); }
    const earth = group(1, 4.6, -5.6), eg = WORLD.earth(1); earth.add(eg);
    box(sc, 0x4a4f66, 0, .8, -3.4, 7, 1.6, 1.2); [0xff5a7a, 0xffd93b, 0x7cf0c8, 0x9bf0ff, 0xb6ff3b].forEach((c, i) => orb(sc, c, -2.4 + i * 1.2, 1.8, -3.2, .25));
    const me = hero(-1.3, .5, Math.PI), pal = friend(1.4, .8, Math.PI);
    return {dur: 6, lines: [[0, '조종석. 접시: "계기판에 한글은 하나도 없네."'], [3, '"저기 저 파란 거… 지구 아니야?!"']], update(dt, t){
      const k = ease(t / 6); earth.scale.setScalar(.35 + k * 1.7); eg.userData.spin(t, 1.2); earth.rotation.z = -.2;
      if (t > 3){ me.y = Math.abs(Math.sin(t * 7)) * .7; pal.y = Math.abs(Math.sin(t * 7 + 1.5)) * .7; me.mood = pal.mood = 'happy'; }
      look(0, 5.5, 14 - k * 3, 0, 3.2, -3);
    }};
  }
  function shotEarth(){
    stage(0x05041a, null); stars(); flash(); beep(200, 3, 'sine', 700);
    const earth = group(0, -3, -22), eg = WORLD.earth(6); earth.add(eg); earth.rotation.z = -.2; earth.rotation.x = .25;
    const u = ufo(-14, 5, 0, 1.3); u.light(3);
    return {dur: 5, lines: [[0, '은하를 가로질러…\n집으로 간다.']], update(dt, t){
      const k = Math.min(1, t / 4.6);
      eg.userData.spin(t); earth.scale.setScalar(.5 + k * 1.1);
      u.position.set(-14 + k * 14 + Math.sin(t * 3) * .4, 5 - k * k * 7, -k * k * 14); u.scale.setScalar(1.3 * (1 - k * .85)); u.ring.rotation.y += dt * 8;
      look(0, 2, 17, 0, 0, -8);
    }};
  }
  function homeSet(){
    stage(0x14123a, 0x4a6b3a, 40, 24); stars();
    box(sc, 0x3a3a52, 0, .03, 2.5, 40, .05, 4);
    const store = group(-6, 0, -4.5); box(store, 0xf4f1dc, 0, 1.9, 0, 6, 3.8, 3); box(store, 0xe8523a, 0, 3.95, 0, 6.3, .5, 3.3);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.6), glowMat(0xfff0a0)); win.position.set(0, 1.5, 1.52); store.add(win);
    sign('편의점', 4.4, -6, 3.2, -2.9, '#9bf0ff');
  }
  const cupAt = (x, y, z) => { const c = group(x, y, z); cyl(c, 0xc8312a, 0, 0, 0, .42, .75); cyl(c, 0xf4f1dc, 0, .42, 0, .46, .1); return c; };
  function shotHome(){
    homeSet(); flash(); tune([784, 659, 523], 220, .4);
    const u = ufo(4, 14, -3, 1.5); u.light(3);
    const me = hero(4, -3, 0), pal = friend(4, -3, 0); me.g.visible = pal.g.visible = false; me.mood = pal.mood = 'happy';
    const cup = cupAt(0, -9, 0);
    return {dur: 8, lines: [[0, '새벽 2시, 그 편의점 앞.'], [4.6, '"다녀왔습니다!"\n손에는 아직 따뜻한 컵라면.']], update(dt, t){
      u.position.y = t < 2.4 ? 14 - 12 * (1 - Math.pow(1 - t / 2.4, 2)) : 2; u.ring.rotation.y += dt * Math.max(0, 6 - t * 2);
      if (t > 2.6){
        me.g.visible = pal.g.visible = true;
        const k = clamp((t - 2.6) / 2, 0, 1);
        me.g.position.set(4 - 4.6 * k, 0, -3 + 6 * k); pal.g.position.set(4 - 1.8 * k, 0, -3 + 5.2 * k); me.moving = pal.moving = k < 1; me.phase += dt * 10; pal.phase += dt * 10;
        if (k >= 1){ cup.position.set(me.g.position.x + 1, 2.2 + Math.sin(t * 3) * .1, 3.6); me.y = Math.abs(Math.sin(t * 5)) * .3; }
      }
      look(-.5, 6, 15, -.5, .2, 0);
    }};
  }
  function shotClerk(){
    homeSet(); flash();
    const clerk = actor('off', 'mz', -6, -2.2, .5); clerk.mood = 'happy';
    const me = hero(-2.6, .2, -2); cupAt(-3.6, 1.8, .2);
    let gasp = false;
    return {dur: 6.5, lines: [[0, '점원: "어서 오세요~\n봉투 필요하세요?"'], [3, '…점원의 눈이, 세 번 깜빡였다.\n\n— 끝? —']], update(dt, t){
      const k = ease(t / 3);
      if (t > 3){ me.mood = 'shock'; me.y = Math.max(0, Math.sin((t - 3) * 9)) * Math.max(0, 1 - (t - 3)); if (!gasp){ gasp = true; tune([180, 150, 120], 200, .4); } }
      look(-4.3 - k * .8, 5 - k, 13 - k * 4, -4.3 - k * .8, 2.6, -1);
    }};
  }
  function goodFilm(){ return startFilm([shotLaunch, shotCockpit, shotEarth, shotHome, shotClerk], () => ending('good')); }

  /* ---------- 장과 장 사이 이야기 영상 ---------- */
  function bigPlane(){ const p = makePlane(0xf4f1dc, 0x2c6fd0); sc.add(p); p.scale.setScalar(5); return p; }
  function building(name, body, roof, bg, x, z, w = 14, h = 7){
    box(sc, body, x, h / 2, z, w, h, 5); box(sc, roof, x, h + .35, z, w + .6, .7, 5.6);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++){ const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), glowMat(0xfff0a0)); win.position.set(x + (i - 2) * w / 5.4, 2 + r * 2.4, z + 2.53); sc.add(win); }
    box(sc, 0x231640, x, 1.2, z + 2.55, 2.4, 2.4, .2);
    sign(name, w * .6, x, h + 1.7, z + 2.6, bg);
  }
  const BRIDGE = [
    [() => { // 1장 → 2장: 탑승
      stage(0x2a1a52, 0x55507a, 50, 30); stars(); tune([523, 659, 784]);
      const p = bigPlane(); p.position.set(1.5, 3.2, -7);
      const ramp = box(sc, 0xe8b92c, 2.5, 1.3, -3.2, 1.8, .25, 6.5); ramp.rotation.x = .4;
      const me = hero(2.5, 4.5, Math.PI);
      return {dur: 6.5, lines: [[0, '여권도, 탑승권도 통과.\n지구인인 건… 아직 아무도 모른다.'], [3.6, '"압수된 UFO의 기록은\n이 비행기 금고에 있대."']], update(dt, t){
        const k = ease((t - .4) / 4.4); me.g.position.z = 4.5 - 9 * k; me.y = 2.6 * ease((k - .35) / .65); me.moving = k > 0 && k < 1; me.phase += dt * 11; me.g.visible = k < .97;
        look(9, 6, 15, 1.5, 2.5, -3);
      }};
    }, () => {
      stage(0x05041a, null); stars(); beep(150, 3, 'sawtooth', 500);
      const p = bigPlane(); [[-14, 8, -26, 4, 0xe85a9a], [13, -3, -20, 2.6, 0xffb347], [3, 11, -30, 2, 0x7cf0c8]].forEach(([x, y, z, r, c]) => orb(sc, c, x, y, z, r));
      return {dur: 6, lines: [[0, '비행기는 은하를 향해 떠올랐다.'], [2.8, '안심하려는데…\n옆자리 승객의 눈이 일곱 개다.']], update(dt, t){
        const k = t / 6; p.position.set(-14 + k * 26, -1 + k * 5 + Math.sin(t * 2) * .3, -6); p.rotation.z = .12;
        look(0, 3, 16, 0, 2, -8);
      }};
    }],
    [() => { // 2장 → 3장: 비상 착륙
      stage(0x1a0b2e, 0x6b5a7a, 60, 40); stars(); flash(); beep(400, 3, 'sawtooth', 90);
      const p = bigPlane();
      for (let i = 0; i < 12; i++) orb(sc, 0x8a7a9a, -24 + i * 4.4, .2, -12 + (i % 3) * 3, .9 + (i % 4) * .4);
      const smoke = Array.from({length: 16}, () => orb(sc, 0x8d9186, 0, -9, 0, .7));
      return {dur: 6.5, lines: [[0, '"기내에 지구인이 있습니다.\n잡기 위해 비상 착륙합니다."'], [3.6, '지구인 하나 잡겠다고\n비행기를 소행성에 꽂았다.']], update(dt, t){
        const k = ease(t / 4.5), sh = t < 4.5 ? Math.sin(t * 40) * .15 : 0;
        p.position.set(-20 + k * 22, 13 - k * 11 + sh, -5); p.rotation.z = -.35 * (1 - k);
        smoke.forEach((s, i) => { const q = (t * .8 + i / 16) % 1; s.position.set(p.position.x - 3 - q * 7, p.position.y + q * 4, -5); s.scale.setScalar(.5 + q * 1.4); });
        look(0, 7, 24, 0, 5, -5);
      }};
    }, () => {
      stage(0x0b0a26, 0x3a3a52, 50, 30); stars(); tune([659, 523, 659], 220);
      building('🏨 환승 호텔', 0x7a3fa8, 0xe8b92c, '#ffd1e8', 0, -8);
      const me = hero(0, 7, Math.PI);
      return {dur: 7, lines: [[0, '그런데 승객 전원이 묵게 된 곳이…\n비밀 문서에 적혀 있던 바로 그 호텔.'], [4, 'UFO 문 열쇠는\n404호 금고 안에 있다.']], update(dt, t){
        const k = ease(t / 5.2); me.g.position.z = 7 - 10 * k; me.moving = k < 1; me.phase += dt * 10;
        look(0, 6.5 + k * 2, 19, 0, 4, -6);
      }};
    }],
    [() => { // 3장 → 4장: 셔틀
      stage(0x0b0a26, 0x2a2a40, 70, 26); stars(); tune([523, 587, 659], 240);
      const bus = group(0, 0, 0); box(bus, 0xffd93b, 0, 1.8, 0, 6.5, 2.5, 2.6); box(bus, 0xbfe6ff, 0, 2.4, 1.32, 5.6, 1, .1); [-2.2, 2.2].forEach(x => { cyl(bus, 0x14121c, x, .6, 1.35, .65, .5).rotation.x = Math.PI / 2; });
      const posts = Array.from({length: 9}, (_, i) => { const g = group(i * 7 - 28, 0, -3.5); cyl(g, 0x5b6056, 0, 2, 0, .12, 4); orb(g, 0xfff0a0, 0, 4.2, 0, .45); return g; });
      return {dur: 6.5, lines: [[0, '기사: "손님, 어디 가세요?"'], [2.6, '"…대왕 마트요.\nUFO 연료가 급해서."']], update(dt, t){
        bus.position.y = Math.abs(Math.sin(t * 9)) * .12;
        posts.forEach(g => { g.position.x -= dt * 14; if (g.position.x < -32) g.position.x += 63; });
        look(Math.sin(t * .4) * 3, 4.5, 16, 0, 2.3, 0);
      }};
    }, () => {
      stage(0x0b0a26, 0x3a3a52, 60, 36); stars(); flash();
      building('🛒 대왕 마트', 0x2c9c94, 0xc8312a, '#ffd93b', -6, -10, 16);
      const u = ufo(8, 2.4, -3, 1.6); u.light(0);
      const me = hero(1, 5, Math.PI * .75);
      return {dur: 7, lines: [[0, '주차장 구석.\n…있다. 압수된 UFO.'], [3.6, '연료는 0.\n필요한 건 단 하나, 지구산 컵라면.']], update(dt, t){
        me.mood = t > 1 ? 'shock' : 'calm'; me.y = t > 1 && t < 2 ? Math.sin((t - 1) * Math.PI) * 1.2 : 0;
        const k = ease(t / 6); look(1 + k * 3, 7 - k, 19 - k * 3, 2 + k * 2, 3, -4);
      }};
    }],
    [() => { // 4장 → 5장: 연료는 있는데 열쇠가 없다
      stage(0x0b0a26, 0x3a3a52, 40, 30); stars(); tune([392, 494, 587]);
      const u = ufo(2.5, 2.6, -4, 2); u.light(0);
      const me = hero(-3.5, 1, Math.PI / 2), cup = cupAt(-2.3, 3, 1);
      let lit = false;
      return {dur: 7, lines: [[0, '컵라면을 연료통에 붓자…'], [2.6, '계기판에 불이 들어왔다!'], [4.6, '…그런데\n시동 열쇠 구멍이 비어 있다.']], update(dt, t){
        cup.rotation.z = -ease((t - .6) / 1.2) * 1.9;
        if (t > 2.5){ u.light(1); u.ring.rotation.y += dt * 2; if (!lit){ lit = true; flash(); beep(400, .8, 'sawtooth', 900); } }
        me.mood = t > 4.6 ? 'shock' : 'happy'; me.y = t > 2.6 && t < 4.4 ? Math.abs(Math.sin(t * 7)) * .8 : 0;
        look(0, 6.5, 16, 0, 2.6, -2);
      }};
    }, () => {
      stage(0x3a1a3a, 0xf4dfe6, 40, 30); flash(); tune([523, 659, 784, 659, 784, 1047], 260, .35);
      box(sc, 0xc8312a, 0, .04, -2, 3, .06, 18); box(sc, 0xf4f1dc, 0, .3, -8, 9, .6, 3.4);
      for (let i = 0; i < 11; i++){ const a = i / 10 * Math.PI; orb(sc, i % 2 ? 0xff6f91 : 0xffffff, Math.cos(a) * 3.4, .6 + Math.sin(a) * 3.8, -9, .5); }
      sign('거품 ♥ 거품2', 7, 0, 5.8, -10);
      actor('off', 'f', 0, -7.6); const b = bouquet(); b.position.set(1.2, 2.6, -6.6);
      const k = keyObj(); k.scale.setScalar(.8);
      return {dur: 7.5, lines: [[0, '그 열쇠를 사 간 건\n오늘 결혼하는 거품2.'], [3.8, '예쁘다는 이유로, 부케 속에 넣었다.\n…마지막 목적지는 결혼식장이다.']], update(dt, t){
        k.position.set(1.2, 3.7 + Math.sin(t * 3) * .12, -6.5); k.rotation.y = t * 2.5; k.visible = t > 3.6;
        const z = ease(t / 6.5); look(z * 1.2, 6 - z * 1.6, 17 - z * 9, z * 1.2, 2.8, -7);
      }};
    }]];
  window.playBridge = (n, done) => { show('finale'); pad('', false); cap(''); info(''); big(''); load(cast(), () => go(() => startFilm(BRIDGE[n], () => { restore(); done(); }))); };

  /* ---------- 잡히는 순간 (이유마다 다른 장면) ---------- */
  function shotGrab(){
    stage(0x3a1a3a, 0xf4dfe6); tune([300, 220, 160], 160, .35);
    const me = hero(0, 0, 0); me.mood = 'shock';
    const foes = around(['sales', 'monday', 'kkondae'], [[7, 1], [-6, 3], [-5, -4]]);
    const k = keyObj(); k.scale.setScalar(1.4);
    return {dur: 5.5, lines: [[0, '열쇠에 먼저 닿은 건 외계인의 손이었다.'], [3, '"찾~았~다, 지구인."']], update(dt, t){
      foes.forEach(f => { close(f, 2.1, dt, 3); f.mood = 'angry'; });
      const s = foes[0].g.position; if (t < 1.2) k.position.set(2.4, .7, 1); else k.position.set(s.x, 5.2 + Math.sin(t * 5) * .15, s.z); k.rotation.y = t * 3;
      me.g.rotation.y = Math.sin(t * 5) * .8; if (t > 3) me.mood = 'cry';
      const z = ease(t / 5.5); look(0, 7 - z * 2, 15 - z * 4, 0, 2.4, 0);
    }};
  }
  function shotPile(){
    stage(0x3a1a3a, 0xf4dfe6, 12, 40); tune([500, 260, 130], 150, .35);
    box(sc, 0xc8312a, 0, .03, -6, 3, .05, 24);
    const me = hero(0, -4, 0); me.mood = 'shock';
    const foes = ['plot', 'kkondae', 'sales'].map((id, i) => actor('off', id, (i - 1) * 3, -12, 0));
    let thud = 0;
    return {dur: 6, lines: [[0, '마지막 케이크를 넘지 못했다.'], [3.2, '"지구인 한 명, 포장해 주세요!"']], update(dt, t){
      if (t < 1.6){ me.g.position.z = -4 + t * 3.5; me.moving = true; me.phase += dt * 17; }
      else { const k = ease((t - 1.6) / .4); me.moving = false; me.g.rotation.x = k * 1.45; me.g.position.set(0, .3 * k, 1.6 + k); me.mood = 'cry'; if (!thud){ thud = 1; flash(); beep(90, .5, 'sawtooth', 50); } }
      foes.forEach((f, i) => { const k = clamp((t - 2 - i * .45) / .7, 0, 1), sz = -12 + clamp(t, 0, 2 + i * .45) * 4.4, sx = (i - 1) * 3; f.g.position.x = sx + (0 - sx) * k; f.g.position.z = sz + (2.4 + i * .5 - sz) * k; f.y = k < 1 ? Math.sin(k * Math.PI) * 4 + k * i * 1.1 : i * 1.1; f.moving = k === 0; f.phase += dt * 14; f.mood = k === 1 ? 'happy' : 'angry'; });
      const z = ease(t / 6); look(5 * z, 6.5, 13 - z, 0, 2, 0);
    }};
  }
  function lot(){ stage(0x0b0a26, 0x3a3a52, 34, 30); stars(); sign('대왕 마트 주차장', 7, -10, 4.2, -10, '#ffd93b'); }
  function shotNet(){
    lot(); tune([700, 500, 200], 180, .3);
    const u = ufo(0, 2.6, -5, 2); u.light(3);
    const me = hero(0, 3.5, Math.PI); me.mood = 'nervous';
    const foes = around(['sales', 'monday', 'plot'], [[-9, 2], [9, 1], [0, 10]]);
    const net = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 7, 0, 6.283, 0, Math.PI / 2), new THREE.MeshBasicMaterial({color: 0xffd93b, wireframe: true})); net.position.set(0, 12, 1.2); net.scale.y = 1.9; sc.add(net);
    let hit = false;
    return {dur: 6, lines: [[0, '손끝이 UFO에 닿으려는 순간…'], [2.6, '하늘에서 그물이 떨어졌다!\n"월척이다!"']], update(dt, t){
      if (t < 2.2){ me.g.position.z = 3.5 - t * 1.1; me.moving = true; me.phase += dt * 14; }
      else { me.moving = false; me.mood = 'cry'; me.g.position.z = 1.1; me.g.rotation.y = Math.sin(t * 14) * .6; }
      net.position.set(0, Math.max(0, 12 - Math.max(0, t - 1.6) * 20), 1.1); if (t > 2.2 && !hit){ hit = true; flash(); beep(110, .5, 'square', 60); }
      if (t > 2.4) foes.forEach(f => { const dx = me.g.position.x - f.g.position.x, dz = me.g.position.z - f.g.position.z, d = Math.hypot(dx, dz); if (d > 3.4){ f.g.position.x += dx / d * 3.5 * dt; f.g.position.z += dz / d * 3.5 * dt; f.moving = true; f.phase += dt * 12; } else { f.moving = false; f.y = Math.abs(Math.sin(t * 6)) * .6; f.mood = 'happy'; } });
      look(0, 7, 16, 0, 2.6, -1);
    }};
  }
  function shotStall(){
    lot(); tune([200, 150, 100], 260, .5);
    const u = ufo(0, 2.6, -5, 2); u.light(3);
    const me = hero(0, 0, Math.PI); me.mood = 'nervous';
    const foes = around(['sales', 'monday', 'plot', 'kkondae'], [[-9, 3], [9, 2], [-6, 8], [6, 8]]);
    const smoke = Array.from({length: 14}, (_, i) => { const s = orb(sc, 0x8d9186, 0, -9, -5, .5); s.userData.d = i * .25; return s; });
    return {dur: 6.5, lines: [[0, '푸슈슉… 엔진이 꺼졌다.'], [3, '뒤를 봐 줄 친구는\n아무도 없었다.']], update(dt, t){
      u.light(Math.max(0, 3 - Math.floor(t * 1.6))); u.position.y = 2.6 - ease(t / 2) * 1; u.rotation.z = ease(t / 2) * .12;
      smoke.forEach((s, i) => { const k = ((t + s.userData.d) % 2.2) / 2.2; s.position.set(Math.sin(i * 2.1) * 2 * k, 2.4 + k * 5, -5); s.scale.setScalar(.5 + k); });
      if (t > 2){ me.g.rotation.y = Math.PI * (1 - ease((t - 2) / .6)); foes.forEach(f => { close(f, 3.6, dt, 2.2); f.mood = 'angry'; }); }
      if (t > 4.5) me.mood = 'cry';
      const z = ease(t / 6.5); look(0, 7 + z * 3, 16 - z * 2, 0, 2, -2);
    }};
  }
  function shotStare(why){
    return () => {
      stage(0x0a0620, 0x2c2450, 26, 26); tune([880, 830, 880, 830], 130, .2);
      const spot_ = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshBasicMaterial({color: 0xfff0a0, transparent: true, opacity: .5, depthWrite: false})); spot_.rotation.x = -Math.PI / 2; spot_.position.y = .06; sc.add(spot_);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 11, 28, 1, true), new THREE.MeshBasicMaterial({color: 0xfff0a0, transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide})); cone.position.y = 5.5; sc.add(cone);
      const me = hero(0, 0, 0); me.mood = 'nervous'; Stage.melt(true);
      const foes = around(['sales', 'monday', 'plot', 'kkondae', 'mz', 'f'], [[-9, 1], [9, 1], [-7, -7], [7, -7], [-8, 8], [8, 8]]);
      const drops = Array.from({length: 8}, (_, i) => orb(sc, 0x7fd8ff, 0, -9, 0, .16));
      return {dur: 5.5, lines: [[0, why === 'time' ? '"영업 끝났습니다.\n…어? 너 지구인?"' : '"저 손님… 땀 흘린다!"'], [3, '모든 눈이 나를 향했다.']], update(dt, t){
        foes.forEach(f => { close(f, 4.2, dt, 2.2); f.mood = t > 3 ? 'angry' : 'calm'; });
        drops.forEach((d, i) => { const k = (t * 1.4 + i / 8) % 1; d.position.set((i % 2 ? 1 : -1) * (.7 + k), 4.6 - k * 4, .4); });
        me.g.rotation.y = Math.sin(t * 3) * 1.1; if (t > 3) me.mood = 'cry';
        const z = ease(t / 5.5); look(0, 10 - z * 4, 17 - z * 5, 0, 2.4, 0);
      }};
    };
  }
  /* 외계 동물원 직송선이 빔으로 끌어올린다 */
  function shotBeam(){
    stage(0x0b0a26, 0x3a3a52, 34, 30); stars(); flash(); beep(220, 2.6, 'sine', 900);
    const u = ufo(0, 9, 0, 1.6); u.light(3); u.traverse(o => { if (o.material && o.material.color && o.material.type !== 'MeshBasicMaterial'){ o.material = o.material.clone(); o.material.color.multiply(lin(0xd9a0ff)); } });
    sign('외계 동물원 직송', 6, -9, 3.6, -8, '#e0b0ff');
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 28, 1, true), new THREE.MeshBasicMaterial({color: 0xbaffd0, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide})); beam.position.set(0, 4.4, 0); sc.add(beam);
    const me = hero(0, 0, 0); me.mood = 'cry';
    const watch = [['sales', -5.5, 2], ['monday', 5.5, 2]].map(([id, x, z]) => { const w = actor('off', id, x, z, x < 0 ? 1.2 : -1.2); w.mood = 'happy'; return w; });
    return {dur: 5.5, lines: [[0, '외계 동물원 직송선이 도착했다.'], [2.4, '"나 외계인 맞다니까!!\n맞는데?! 맞는데에에—"']], update(dt, t){
      const k = ease((t - .8) / 4);
      me.y = k * 7; me.g.rotation.z = Math.sin(t * 8) * .35 * k; me.g.rotation.y = t * 1.6; me.moving = true; me.phase += dt * 24; me.g.visible = k < .97;
      beam.material.opacity = .25 + Math.sin(t * 9) * .08; u.ring.rotation.y += dt * 6;
      watch.forEach((w, i) => w.y = Math.abs(Math.sin(t * 6 + i)) * .5);
      look(0, 6, 18, 0, 4, 0);
    }};
  }
  function shotZoo(why){
    return () => {
      stage(0x241a44, 0x6b707c, 26, 22); flash(); beep(300, 1.2, 'sine', 90);
      for (let x = -3.5; x <= 3.5; x += .7){ cyl(sc, 0x8d9186, x, 2.6, 2.2, .07, 5.2); cyl(sc, 0x8d9186, x, 2.6, -2.2, .07, 5.2); }
      box(sc, 0xb9bfd0, 0, 5.3, 0, 7.6, .35, 4.8);
      sign('지구인 (식사 중)', 6, 0, 6.3, 2.3, '#ffd93b');
      const me = hero(0, 0, 0); me.mood = 'cry'; cupAt(1.4, .5, .8);
      const kids = [['f', -6, 3], ['sales', 6, 3], ['monday', -7, 0], ['mz', 7, -.5]].map(([id, x, z]) => actor('off', id, x, z, x < 0 ? 1.1 : -1.1));
      return {dur: 7, lines: [[0, {grab: '열쇠도, 자유도 빼앗겼다.', chase: '그날 이후, 달리기 연습을 시작했다.', board: 'UFO는 그날도 주차장에 있었다.', alone: '친구가 있었다면 달랐을까.', sus: '땀 한 방울의 대가는 컸다.', time: '꾸물거린 대가는 컸다.'}[why]], [3, '"엄마, 저 지구인 눈 깜빡인다!"']], update(dt, t){
        me.g.rotation.y = Math.sin(t * 2) * .7;
        kids.forEach((w, i) => { if (Math.abs(w.g.position.x) > 4.6){ w.g.position.x -= Math.sign(w.g.position.x) * 1.4 * dt; w.moving = true; w.phase += dt * 8; } else { w.moving = false; w.y = i % 2 ? Math.abs(Math.sin(t * 5 + i)) * .5 : 0; w.mood = 'happy'; } });
        look(Math.sin(t * .3) * 2, 5, 17, 0, 2, 0);
      }};
    };
  }
  const CAUGHT = {grab: shotGrab, chase: shotPile, board: shotNet, alone: shotStall};
  function caughtFilm(why){ return startFilm([CAUGHT[why], shotBeam, shotZoo(why)], () => ending(why)); }

  /* ---------- 결과 종이 ---------- */
  function ending(kind){
    const b = $('again'), good = kind === 'good', alone = kind === 'alone';
    $('endTitle').textContent = good ? '🌍 엔딩 ① 협동 귀환' : '👽 엔딩 ② 외계인에게 잡힘';
    $('endText').textContent = kind === 'sus' || kind === 'time' ? '지구인인 게 들통났다.' : good ? '지구인 둘이서 UFO를 몰고 은하를 건넜다.\n접시가 말했다. "다음엔 내가 납치당할게."\n\n(단서 ' + clues.length + '개 · 조력자 신뢰 ' + ally + ')'
      : alone ? '도와줄 조력자가 한 명만 더 있었다면 떠날 수 있었을 것이다.\n\n(조력자 신뢰 ' + ally + ' / 필요 2)' : '괜찮아. 동물원 문은 생각보다 허술하다.\n부케를 던지는 순간부터 다시!';
    b.textContent = good ? '처음으로' : alone ? '처음부터 다시' : '마지막 장면 다시 도전';
    b.dataset.win = good || alone ? 1 : ''; b.dataset.reset = good || alone ? 1 : ''; b.dataset.finale = good || alone ? '' : 'retry';
    pad('', false); cap(''); info(''); big('');
    $('end').classList.add('on'); Object.assign($('end').style, {background: 'rgba(15,6,35,.15)', justifyContent: 'flex-end'});
  }

  /* ---------- 게임 방법 창: START를 누를 때까지 멈춰 있다 ---------- */
  const how = document.createElement('div'); how.id = 'fHow';
  how.innerHTML = '<div class="paper"><h2></h2><ol></ol><small></small><button class="big" id="fStart">▶ START</button></div>';
  sec.appendChild(how);
  const hcss = document.createElement('style');
  hcss.textContent = '#fHow{position:fixed;inset:0;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(15,6,35,.55);z-index:4}#fHow .paper{width:min(440px,100%);max-height:94vh;overflow-y:auto;display:flex;flex-direction:column;gap:12px;text-align:center}#fHow h2{color:#140a2b;text-shadow:none;margin:0;font-size:26px}#fHow ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px;text-align:left;color:#140a2b}#fHow li{background:#fff;border:2px solid #140a2b;border-radius:14px;padding:9px 12px;font-size:17px;line-height:1.4;word-break:keep-all}#fHow small{color:#5a4a80;font-size:14px}';
  document.head.appendChild(hcss);
  function openHow(h){
    S.wait = true; big(''); held = {};
    how.querySelector('h2').textContent = T(h[0]);
    how.querySelector('ol').innerHTML = h[1].map(x => `<li>${T(x)}</li>`).join('');
    how.querySelector('small').textContent = T(h[2]);
    how.style.display = 'flex';
  }
  how.querySelector('#fStart').onclick = () => { if (!S || !S.wait) return; audio(); beep(700, .2, 'triangle', 1100); S.wait = false; held = {}; how.style.display = 'none'; how.querySelector('#fStart').blur(); };
  sceneBouquet.how = ['💐 부케 받기', ['1️⃣ 신부가 부케를 던지면 바닥에 <b>분홍 동그라미</b>가 생겨요', '2️⃣ <b>◀ ▶</b> 로 동그라미 위에 서요', '3️⃣ 부케가 머리 위로 오면 <b>🙌 점프!</b>'], '키보드: ← → 이동, 스페이스 점프'];
  sceneKeyGrab.how = ['🔑 열쇠 쟁탈', ['1️⃣ 튕겨 나간 열쇠를 외계인보다 먼저 잡아요', '2️⃣ <b>🤚 연타!!</b> 버튼을 아주 빠르게 여러 번 눌러요', '3️⃣ 막대가 끝까지 차면 성공'], '키보드: 스페이스 연타'];
  sceneChase.how = ['🏃 UFO까지 도망', ['1️⃣ <b>◀ ▶</b> 로 줄을 바꿔 케이크와 하객을 피해요', '2️⃣ <b>의자</b>는 <b>🦘 점프</b>로 넘어요', '3️⃣ ❤️ 3개를 다 잃기 전에 끝까지 달리면 성공'], '키보드: ← → 이동, 스페이스 점프'];
  sceneBoard.how = ['🛸 UFO 시동', ['1️⃣ 막대 위를 바늘이 왔다 갔다 해요', '2️⃣ 바늘이 <b>초록 칸</b>에 왔을 때 <b>🔑 돌리기</b>', '3️⃣ 3번 맞히면 시동 성공. 외계인이 닿기 전에!'], '키보드: 스페이스'];
  /* ---------- 진행과 조작 ---------- */
  const cast = () => [['me', who], ['me', who === 'man' ? 'woman' : 'man'], ...['f', 'mz', 'sales', 'monday', 'plot', 'kkondae'].map(id => ['off', id])];
  function quit(){ film = null; sec.classList.remove('cinema'); window.filmOn = false; release(); S = null; sc = null; Stage.melt(false); $('end').classList.remove('on'); Object.assign($('end').style, {background: '', justifyContent: 'center'}); }
  startFinale = () => {
    talk = null; cineOpen = false; ['talk', 'cine'].forEach(id => $(id).classList.remove('on')); $('prog').style.display = 'none';
    $('end').classList.remove('on'); show('finale'); pad('', false); cap('');
    load(cast(), () => { clearCast(); go(sceneBouquet); });
  };
  window.finaleScene = () => S;
  finaleStep = (dt, t) => {
    if (!S) return;
    if (S.wait){ if (!S.primed){ S.primed = true; S.update(0, t); big(''); } }
    else { S.t += dt; S.update(dt, t); if (!S) return; }
    used.forEach(w => { animate(w, t, dt); w.g.position.y += w.y; });
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    Stage.renderer().render(sc, camera);
    if (S.next && S.t >= S.next.at) go(S.next.scene);
  };
  const act = () => { if (mode === 'finale' && S && !S.wait && S.action) S.action(); };
  const side = d => { if (mode === 'finale' && S && !S.wait && S.side) S.side(d); };
  $('fAct').addEventListener('pointerdown', e => { e.preventDefault(); held.a = true; act(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => $('fAct').addEventListener(n, () => { held.a = false; }));
  [['fL', 'l', -1], ['fR', 'r', 1]].forEach(([id, k, d]) => {
    $(id).addEventListener('pointerdown', e => { e.preventDefault(); held[k] = true; side(d); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => $(id).addEventListener(n, () => { held[k] = false; }));
  });
  const keyName = e => e.code === 'ArrowLeft' || e.code === 'KeyA' ? ['l', -1] : e.code === 'ArrowRight' || e.code === 'KeyD' ? ['r', 1] : null;
  addEventListener('keydown', e => { if (mode !== 'finale') return; const k = keyName(e); if (k){ held[k[0]] = true; if (!e.repeat) side(k[1]); } else if (e.code === 'Space' || e.code === 'Enter'){ e.preventDefault(); held.a = true; if (!e.repeat) act(); } });
  addEventListener('keyup', e => { const k = keyName(e); if (k) held[k[0]] = false; else if (e.code === 'Space' || e.code === 'Enter') held.a = false; });
  $('again').addEventListener('click', e => {
    if (mode !== 'finale') return;
    const retry = $('again').dataset.finale === 'retry'; $('again').dataset.finale = '';
    quit();
    if (retry){ e.stopImmediatePropagation(); startFinale(); }
  }, true);

  /* 결혼식장의 부케 자리에서 마지막 장면이 시작된다 */
  const oldArrive = arrive;
  arrive = function(s){
    if (chNo === CHAPTERS.length - 1 && s.kind === 'gate'){
      if (!have.passport || !have.ticket) return toast(CH.gate.need);
      return startFinale();
    }
    oldArrive(s);
  };

  /* ========== 앞 장의 미니게임 4개 ========== */
  let back = null, pending = null, passed = {};
  /* 지도에서 빌린 배우를 제자리로 돌려놓는다 */
  function restore(){
    release(); S = null; sc = null;
    walkers.forEach(w => { const h = w.rig.holder, me_ = w === me; w.g.children[0].add(h); h.visible = true; h.position.set(0, me_ ? 3.0 : 1.4, 0); h.scale.setScalar(me_ ? .84 : 1); w.rig.placed = false; w.rig.root.rotation.set(0, 0, 0); });
    held = {}; keys = {}; target = goal = null; show('play'); snap = true; mission();
  }
  function endMini(ok){ const cb = back; back = null; restore(); if (cb) cb(ok); }
  /* 1~5장 도중에 들켜도 영상이 나온 뒤 결과가 뜬다 */
  const oldFinish = finish;
  finish = function(win, text){
    if (win && chNo < CHAPTERS.length - 1){
      if (mode !== 'play') return oldFinish(win, text);
      talk = null; cineOpen = false; hold = null; ['talk', 'cine'].forEach(id => $(id).classList.remove('on')); $('prog').style.display = 'none';
      return playBridge(chNo, () => oldFinish(true, text));
    }
    if (win) return oldFinish(win, text);
    if (mode === 'finale') return;
    const why = sus >= 100 ? 'sus' : 'time';
    talk = null; cineOpen = false; hold = null; ['talk', 'cine'].forEach(id => $(id).classList.remove('on')); $('prog').style.display = 'none';
    show('finale'); pad('', false); cap(''); info(''); big('');
    load(cast(), () => go(() => startFilm([shotStare(why), shotBeam, shotZoo(why)], () => { Stage.melt(false); restore(); oldFinish(false, text); })));
  };
  /* 엔딩만 바로 보기 (미리보기용) */
  window.playEnding = why => { show('finale'); pad('', false); cap(''); load(cast(), () => go(() => why === 'good' ? goodFilm() : CAUGHT[why] ? caughtFilm(why) : startFilm([shotStare(why), shotBeam, shotZoo(why)], () => ending(why)))); };
  function startMini(name, done){
    back = done; target = goal = null; keys = {}; searching = 0; if (hold) cancelHold();
    $('prog').style.display = 'none'; show('finale'); go({redlight: miniRedlight, turbulence: miniTurbulence, sleep: miniSleep, shop: miniShop}[name]);
  }
  window.startMini = startMini;
  /* 결과를 크게 보여 주고 돌아간다 */
  function finishMini(s, ok, text){
    if (s.over) return; s.over = true; pad('', false); bar(false); big(ok ? '성공!' : '실패…'); cap(text); info('');
    if (ok) [523, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .2), i * 100)); else beep(150, .7, 'sawtooth', 70);
    s.leave = s.t + 2.2; s.ok = ok;
  }
  const hearts = n => '❤️'.repeat(Math.max(0, 3 - n)) + '🖤'.repeat(Math.min(3, n));
  const oops = () => { flash(); beep(170, .3, 'sawtooth', 90); };
  /* 공통: 방법 창 → 준비 → 놀이 → 결과 */
  function mini(setup){
    return () => {
      const g = setup(), s = {action: () => { if (!s.over && s.t > 2.5 && g.action) g.action(); }, update(dt){
        const t = this.t;
        if (t < 2.5) big(t < 1.5 ? '준비…' : '시작!'); else if (!this.over) big('');
        g.update(dt, t - 2.5, this);
        if (t > 7 && !this.over) cap('');
        if (this.over && t >= this.leave) endMini(this.ok);
      }};
      return s;
    };
  }

  /* 1장: 검색대 탐지기가 돌아볼 때 멈추기 */
  const miniRedlight = mini(() => {
    stage(0x241a44, 0xd9d3ee, 14, 50);
    box(sc, 0x2c9c94, 0, .04, -3, 4, .06, 20); sign('보안 검색대 · 인간 탐지 중', 9, 0, 6.2, -14, '#9bf0ff');
    [-4.5, 4.5].forEach(x => { for (let z = -8; z <= 4; z += 4){ cyl(sc, 0x8d9186, x, 1, z, .18, 2); orb(sc, 0xffd93b, x, 2.2, z, .28); } });
    box(sc, 0x5b6056, 0, .8, -10.5, 3.6, 1.6, 1.4);
    const guardA = actor('off', 'kkondae', 0, -10.5); guardA.y = 1.5;
    const me = hero(0, 7, Math.PI); me.mood = 'nervous';
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.55, 16, 12), glowMat(0x37d67a)); lamp.position.set(0, 5.6, -10.5); sc.add(lamp);
    cap('탐지기 직원이 등을 돌렸을 때만 걸어가!\n🚶 꾹 누르면 걷기 · 빨간불에는 손 떼기'); pad('🚶 꾹 눌러 걷기', false); bar(true);
    let phase = 'green', left = 2, strikes = 0;
    return {
      update(dt, t, s){
        guardA.g.rotation.y = phase === 'red' ? 0 : phase === 'warn' ? Math.PI / 2 : Math.PI;
        me.moving = false;
        if (t > 0 && !s.over){
          left -= dt;
          if (left <= 0){ phase = phase === 'green' ? 'warn' : phase === 'warn' ? 'red' : 'green'; left = phase === 'green' ? 1.3 + Math.random() * 1.5 : phase === 'warn' ? .5 : 1.1 + Math.random() * 1; beep(phase === 'red' ? 300 : 700, .15, 'square'); }
          lamp.material.color.setHex(phase === 'green' ? 0x37d67a : phase === 'warn' ? 0xffb01f : 0xff3b55); guardA.mood = phase === 'red' ? 'angry' : 'calm';
          if (held.a){
            me.moving = true; me.phase += dt * 10; me.g.position.z -= 2.7 * dt;
            if (phase === 'red'){ strikes++; oops(); me.g.position.z = Math.min(7, me.g.position.z + 3); left = .001; cap('탐지기: "방금 걸었지? 외계인은 검색대에서 안 걸어!"'); }
          }
          info(hearts(strikes) + (phase === 'red' ? '  🛑 멈춰!' : phase === 'warn' ? '  ⚠️' : '  🟢 지금!'));
          if (strikes >= 3) finishMini(s, false, '삐——! 검색대 경보가 울렸다.');
          else if (me.g.position.z <= -6) finishMini(s, true, '검색대를 통과했다. 다리가 두 개인 건 아무도 못 봤다.');
          else if (t > 40) finishMini(s, false, '너무 오래 서 있었다. 직원이 다가온다.');
          $('fFill').style.width = clamp((7 - me.g.position.z) / 13, 0, 1) * 100 + '%';
        }
        look(0, 8, 17, 0, 1.5, -3);
      }
    };
  });

  /* 2장: 난기류에서 균형 잡기 */
  const miniTurbulence = mini(() => {
    stage(0x151233, 0xbcc3d8, 12, 30);
    box(sc, 0xc8312a, 0, .04, -4, 2.6, .06, 26);
    const rows = []; for (let z = -14; z <= 4; z += 2.6) [-1, 1].forEach(x => { const g = group(x * 3.3, 0, z); box(g, 0x2c4a8a, 0, .5, 0, 2.2, .5, 1.1); box(g, 0x2c6fd0, 0, 1.4, -.5, 2.2, 1.5, .25); rows.push(g); });
    sign('난기류! 안전벨트 착용', 8, 0, 5.4, -15, '#ffd93b');
    const me = hero(0, 1, 0); me.mood = 'nervous';
    const pax = [['sales', -3.3, -4], ['monday', 3.3, -6.6]].map(([id, x, z]) => { const w = actor('off', id, x, z); w.y = .5; return w; });
    const bags = Array.from({length: 7}, (_, i) => { const b = box(sc, [0xc8312a, 0xffb347, 0x6fae3c, 0x49b8d8][i % 4], (Math.random() - .5) * 9, 9 + i * 3, -2 - Math.random() * 10, 1.2, .8, .9); return b; });
    cap('비상 착륙! 기울어지는 반대쪽 버튼을 눌러 균형을 잡아.\n넘어지면 분장이 들통난다!'); pad('', true); bar(true); $('fNeedle').style.display = 'block'; $('fZone').style.left = '30%'; $('fZone').style.width = '40%';
    let tilt = 0, vel = 0, push = .5, next = 0, strikes = 0;
    return {
      update(dt, t, s){
        const shake = s.over ? 0 : 1;
        if (t > 0 && !s.over){
          next -= dt; if (next <= 0){ next = .7 + Math.random() * .9; push = (Math.random() < .5 ? -1 : 1) * (.8 + Math.random() * .9 + t * .05); beep(90, .3, 'sawtooth', 60); }
          vel += (push + tilt * .8 + ((held.r ? 1 : 0) - (held.l ? 1 : 0)) * 3.6) * dt; vel *= Math.pow(.25, dt); tilt += vel * dt;
          if (Math.abs(tilt) >= 1){ strikes++; oops(); tilt = 0; vel = 0; push = 0; next = .8; }
          info(hearts(strikes) + '  착륙까지 ' + Math.max(0, Math.ceil(14 - t)) + '초');
          if (strikes >= 3) finishMini(s, false, '통로에 대자로 넘어졌다. "저 승객, 무릎이 하나씩이야!"');
          else if (t >= 14) finishMini(s, true, '착륙 성공. 끝까지 외계인처럼 서 있었다.');
        }
        me.g.rotation.z = -tilt * .75; me.g.position.x = tilt * 1.6;
        $('fNeedle').style.left = (50 + clamp(tilt, -1, 1) * 49) + '%';
        bags.forEach((b, i) => { b.position.y -= dt * 7; b.rotation.x += dt * 3; b.rotation.z += dt * 2; if (b.position.y < .5){ b.position.y = 10 + i; b.position.x = (Math.random() - .5) * 9; } });
        rows.forEach((g, i) => g.position.y = Math.sin(t * 30 + i) * .05 * shake);
        pax.forEach((w, i) => w.g.rotation.z = Math.sin(t * 6 + i) * .2 * shake);
        look(Math.sin(t * 23) * .15 * shake, 6.5, 13, 0, 2.2, -2);
      }
    };
  });

  /* 3장: 야간 점검, 눈 뜨고 자는 척 */
  const miniSleep = mini(() => {
    stage(0x0d0a22, 0x8a6a50, 16, 20);
    box(sc, 0x7a3fa8, 0, .7, 0, 5, .9, 3); box(sc, 0xf4f1dc, -1.8, 1.35, 0, 1.2, .35, 2.2); sign('404호 · 눈 감고 자지 마시오', 8, 0, 5.8, -6, '#b6ff3b');
    box(sc, 0x5b3a28, 6, 2, -5.7, 2.6, 4, .3);
    const me = hero(1.7, 0, 0); me.g.rotation.set(0, 0, Math.PI / 2); me.y = 1.6;
    const insp = actor('off', 'plot', 6, -4.6);
    const quilt = box(sc, 0x49b8d8, .9, 2.0, .3, 2.6, .5, 3.1); quilt.material = quilt.material.clone(); quilt.material.transparent = true; quilt.material.opacity = .92;
    cap('야간 점검이다! 점검원이 들여다볼 때는 👀 를 꾹 눌러 눈을 떠.\n눈이 마르니까, 안 볼 때는 손을 떼고 쉬어!'); pad('👀 꾹 눌러 눈 뜨기', false); bar(true);
    let phase = 'away', left = 1.8, wet = 1, strikes = 0, caught = 0;
    return {
      update(dt, t, s){
        const near = phase === 'look';
        const tx = near ? 2.6 : 6, tz = near ? -2.6 : -4.6;
        insp.moving = Math.hypot(tx - insp.g.position.x, tz - insp.g.position.z) > .2;
        insp.g.position.x += (tx - insp.g.position.x) * Math.min(1, dt * 3.4); insp.g.position.z += (tz - insp.g.position.z) * Math.min(1, dt * 3.4); insp.phase += dt * 9;
        insp.g.rotation.y = near ? -.4 : phase === 'warn' ? -.8 : Math.PI;
        if (t > 0 && !s.over){
          left -= dt; caught = Math.max(0, caught - dt);
          if (left <= 0){ phase = phase === 'away' ? 'warn' : phase === 'warn' ? 'look' : 'away'; left = phase === 'away' ? 1.2 + Math.random() * 1.4 : phase === 'warn' ? .7 : 1.3 + Math.random() * 1.2; this.seen = 0; beep(phase === 'warn' ? 500 : 250, .2, 'square'); }
          const open = held.a && wet > 0;
          wet = clamp(wet + dt * (open ? -.3 : .55), 0, 1);
          if (phase === 'look'){ this.seen += dt; if (!open && this.seen > .3 && caught <= 0){ strikes++; caught = 1.2; oops(); } }
          insp.mood = caught > 0 ? 'angry' : 'calm';
          info(hearts(strikes) + (open ? '  👀' : '  😌') + (phase === 'look' ? '  점검원이 보고 있다!' : phase === 'warn' ? '  발소리가…' : '  지금 쉬어'));
          $('fFill').style.width = wet * 100 + '%';
          if (strikes >= 3) finishMini(s, false, '"손님, 방금 눈 감고 주무셨죠?" 점검원이 호루라기를 불었다.');
          else if (t >= 18) finishMini(s, true, '"음, 눈 부릅뜨고 잘 자는군." 점검원이 돌아갔다.');
        }
        look(0, 8, 13, 0, 1.6, -1.5);
      }
    };
  });

  /* 4장: 떨어지는 물건 중 외계 상품만 담기 */
  const miniShop = mini(() => {
    stage(0x14403c, 0xe9e2cf, 18, 20);
    sign('타임 세일 · 외계인처럼 장보기', 10, 0, 8.6, -6, '#ffd93b');
    for (let x = -8; x <= 8; x += 4) { box(sc, 0x8a5a34, x, 1.2, -5.4, 3, 2.4, .8); [-.8, 0, .8].forEach((dx, i) => orb(sc, [0xc8312a, 0xffb347, 0x7a52d1][i], x + dx, 2.7, -5.3, .32)); }
    const me = hero(0, 0, 0);
    const cart = group(0, 0, 1.2); box(cart, 0xc9ced6, 0, 1.3, 0, 2.4, .9, 1.3); box(cart, 0x5b6056, 0, 1.8, 0, 2.5, .12, 1.4); [-.9, .9].forEach(x => cyl(cart, 0x14121c, x, .35, .3, .32, .3));
    const GOOD = [g => { orb(g, 0xf4f1dc, 0, 0, 0, .5); orb(g, 0x2f7a1c, 0, 0, .42, .2); }, g => { cyl(g, 0x6fd08a, 0, 0, 0, .42, .8); cyl(g, 0x7a52d1, 0, .5, 0, .46, .16); }, g => { [0, 1, 2, 3].forEach(i => orb(g, 0xff6f91, Math.sin(i * 1.4) * .22, .45 - i * .3, 0, .26 - i * .035)); }];
    const BAD = [g => { box(g, 0xffffff, 0, 0, 0, .65, 1, .65); box(g, 0x2c6fd0, 0, 0, .34, .66, .4, .02); box(g, 0xffffff, 0, .62, 0, .4, .25, .4); }, g => { cyl(g, 0xffffff, 0, 0, 0, .48, .75); cyl(g, 0x8a5a34, 0, .02, 0, .17, .8); }, g => { box(g, 0xc8312a, 0, -.2, 0, .18, 1.1, .18); box(g, 0xffffff, .05, .52, 0, .3, .36, .2); }];
    cap('👁️ 눈알 · 점액 · 촉수는 담고, 🥛 우유 · 🧻 휴지 · 🪥 칫솔 같은 지구 물건은 피해!\n◀ ▶ 로 카트를 움직여.'); pad('', true);
    let items = [], next = 0, got = 0, strikes = 0, x = 0;
    return {
      update(dt, t, s){
        if (!s.over){
          const d = (held.r ? 1 : 0) - (held.l ? 1 : 0); x = clamp(x + d * 9 * dt, -6, 6); me.moving = !!d; if (d) me.phase += dt * 14;
        }
        me.g.position.set(x, 0, 0); cart.position.x = x;
        if (t > 0 && !s.over){
          next -= dt; if (next <= 0){ next = .75; const bad = Math.random() < .4, g = group((Math.random() - .5) * 11, 9.5, 1.2); pick(bad ? BAD : GOOD)(g); items.push({g, bad}); }
          items.forEach(o => { const before = o.g.position.y; o.g.position.y -= (4 + t * .1) * dt; o.g.rotation.y += dt * 2;
            if (before > 2.1 && o.g.position.y <= 2.1 && Math.abs(o.g.position.x - x) < 1.6){ if (o.bad){ strikes++; oops(); } else { got++; beep(700 + got * 60, .12, 'triangle'); } o.g.position.y = -20; } });
          items = items.filter(o => { if (o.g.position.y > .2) return true; sc.remove(o.g); return false; });
          info(hearts(strikes) + '  🛒 ' + got + ' / 8');
          if (strikes >= 3) finishMini(s, false, '계산원이 카트를 들여다본다. "…우유? 그걸 왜 사?"');
          else if (got >= 8) finishMini(s, true, '완벽한 외계인 장바구니다. 아무도 의심하지 않는다.');
          else if (t > 40) finishMini(s, false, '세일이 끝났다. 빈 카트를 든 손님은 수상하다.');
        }
        look(0, 7.5, 16, 0, 3.6, 0);
      }
    };
  });

  miniRedlight.how = ['🚶 보안 검색대', ['🟢 직원이 <b>등을 돌렸을 때</b> 버튼을 꾹 눌러 걸어요', '⚠️ 직원이 <b>돌아보기 시작하면</b> 손을 떼요', '🛑 <b>빨간불</b>에 걸으면 ❤️ 1개를 잃어요. 끝까지 가면 성공'], '키보드: 스페이스 꾹'];
  miniTurbulence.how = ['✈️ 난기류', ['1️⃣ 비행기가 흔들려 몸이 한쪽으로 기울어요', '2️⃣ <b>기우는 반대쪽</b> ◀ ▶ 를 눌러 바늘을 가운데로 돌려요', '3️⃣ ❤️ 3개로 <b>14초</b> 버티면 성공'], '키보드: ← →'];
  miniSleep.how = ['👀 야간 점검', ['1️⃣ 이 호텔에서는 <b>눈을 뜨고</b> 자야 해요', '2️⃣ 점검원이 볼 때는 <b>👀 버튼을 꾹</b> 눌러요', '3️⃣ 안 볼 때는 손을 떼고 눈을 쉬어요 (막대 = 눈의 촉촉함)'], '18초 버티면 성공 · 키보드: 스페이스 꾹'];
  miniShop.how = ['🛒 외계인 장보기', ['✅ 담기: <b>눈알, 점액, 촉수</b>', '❌ 피하기: <b>우유, 휴지, 칫솔</b> 같은 지구 물건', '◀ ▶ 로 카트를 움직여 <b>8개</b>를 담으면 성공'], '키보드: ← →'];

  /* 언제 시작되나: 공항 탑승·비행기 내리기·마트 계산 직전, 호텔은 금고를 연 뒤 */
  const gateMini = {0: 'redlight', 1: 'turbulence', 3: 'shop'};
  const gateArrive = arrive;
  arrive = function(s){
    const name = gateMini[chNo];
    if (name && s.kind === 'gate' && have.passport && have.ticket && !passed[chNo]){
      return startMini(name, ok => {
        if (ok){ passed[chNo] = true; toast('이제 ' + toward(CH.gate.button.replace(/^\S+ /, '')) + '… 버튼을 다시 눌러!', 3.5); }
        else { addSus(18); if (mode === 'play') toast('의심이 늘었다. 버튼을 눌러 다시 도전!', 3.5); }
      });
    }
    gateArrive(s);
  };
  const holdDone = finishHold;
  finishHold = function(){ const s = hold.s; holdDone(); if (chNo === 2 && s.give === 'a') pending = 'sleep'; };
  const oldStep = storyStep;
  storyStep = function(dt, now, p){
    if (pending && !talk && !cineOpen && !hold){ const name = pending; pending = null; return startMini(name, ok => { if (!ok) addSus(18); else { addSus(-10); if (mode === 'play') toast('점검 통과! 의심이 줄었다.', 3); } }); }
    oldStep(dt, now, p);
  };
  const miniReset = storyReset;
  storyReset = function(){ miniReset(); pending = null; passed = {}; };
})();