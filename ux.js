/* 접히는 체크리스트(완료는 취소선) + 큰 이름표 + 다음 장소 안내 */
(() => {
  const css = document.createElement('style');
  css.textContent = '#mission{pointer-events:auto;cursor:pointer;align-self:flex-start;max-width:min(360px,calc(100vw - 24px));padding:7px 12px;font-size:15px;line-height:1.45;background:rgba(20,10,43,.82);border:2px solid rgba(255,217,59,.55);word-break:keep-all;user-select:none}#mission .mh{display:flex;justify-content:space-between;gap:14px;color:#ffd93b}#mission .mn{margin-top:2px}#mission .ml{margin:6px 0 2px;padding:6px 0 0;border-top:1px solid rgba(255,255,255,.25);display:flex;flex-direction:column;gap:4px}#mission .ok{text-decoration:line-through;text-decoration-thickness:2px;text-decoration-color:#b6ff3b;opacity:.55}#mission .now{color:#b6ff3b}@media (max-width:520px){#mission{font-size:13.5px;max-width:calc(100vw - 24px);padding:6px 10px}}#guide{position:fixed;z-index:2;display:none;pointer-events:none;transform:translate(-50%,-50%);background:#ffd93b;color:#140a2b;border:3px solid #140a2b;border-radius:999px;padding:6px 12px;font-size:16px;white-space:nowrap;box-shadow:0 3px 0 #140a2b}#guide i{display:inline-block;font-style:normal;margin-right:6px}';
  document.head.appendChild(css);
  const guide = document.createElement('div'); guide.id = 'guide'; guide.innerHTML = '<i>➤</i><span></span>'; document.body.appendChild(guide);

  const TARGETS = [null,
    ['승무원 갤리', '🧥 승무원 재킷', '😶 수상한 승객', '🧳 사무장 가방', '📄 비밀 금고', null],
    ['벨보이 통화', '🧹 청소 카트', '🗄️ 객실 금고', '🤵 지배인', null],
    ['냉동고 쪽지', '🦺 직원 조끼', '냉장 창고', '고객센터', null],
    ['신부 어머니 통화', '피아노', '선물 상자', '축의금 테이블', null]];
  const gateSpot = () => allSpots().find(s => s.kind === 'gate');
  function items(){
    if (CH.steps) return CH.steps.map((st, i) => {
      const name = TARGETS[chNo][i];
      return {text: st.t, done: !!st.d(), spot: name ? allSpots().find(s => s.name === name) : gateSpot()};
    });
    return [
      {text: `${CH.a.icon} ${CH.a.name} 찾기`, done: have.passport, spot: passport},
      {text: `${CH.b.icon} ${CH.b.name} 찾기`, done: have.ticket, spot: ticket},
      {text: `${CH.gate.where} 통과하기`, done: false, spot: gateSpot()}];
  }
  function where(s){
    const L = LV[s.lv], x = s.x / L.W, z = s.z / L.D;
    const h = x < -.33 ? '왼쪽' : x > .33 ? '오른쪽' : '', v = z < -.33 ? '위쪽' : z > .33 ? '아래쪽' : '';
    return h && v ? h + ' ' + v.replace('쪽', '') + ' 구석' : h || v || '한가운데';
  }
  /* 다른 방에 있으면 먼저 지나갈 문을 찾는다 */
  function firstDoor(to){
    const seen = new Set([cur]), q = [[cur, null]];
    while (q.length){
      const [lv, first] = q.shift();
      for (const p of LV[lv].spots) if (p.portal && !seen.has(p.portal[0])){
        const f = first || p; if (p.portal[0] === to) return f;
        seen.add(p.portal[0]); q.push([p.portal[0], f]);
      }
    }
    return null;
  }
  const act = s => s.portal ? '문이에요. 앞에 가서 버튼을 눌러요' : s.kind === 'eaves' ? '가서 엿듣기 버튼' : s.kind === 'task' ? '가서 🔧 버튼' : s.kind === 'talkgive' ? '가서 💬 말 걸기' : s.kind === 'gate' ? '가서 ' + CH.gate.button : '가서 🔍 뒤지기';

  let open = false, html = '', aim = null;
  function render(){
    if (!me || !CH || (!CH.steps && !passport)) return;
    const list = items(), i = list.findIndex(x => !x.done), now = list[i < 0 ? list.length - 1 : i];
    aim = now.spot; let next = '';
    if (aim){
      if (aim.lv === cur) next = `📍 ${where(aim)}의 「${aim.name}」<br><small>${act(aim)}</small>`;
      else { const d = firstDoor(aim.lv); if (d){ next = `📍 ${where(d)}의 「${d.name}」 문으로<br><small>목적지: 「${aim.name}」</small>`; aim = d; } else aim = null; }
    }
    let h = `<div class="mh"><span>📋 ${now.text}</span><span>${list.filter(x => x.done).length}/${list.length} ${open ? '▲' : '▼'}</span></div><div class="mn">${next}</div>`;
    if (open) h += `<div class="ml">${list.map((x, k) => `<span class="${x.done ? 'ok' : k === i ? 'now' : ''}">${x.done ? '✅' : k === i ? '👉' : '⬜'} ${x.text}</span>`).join('')}</div>`;
    if (h !== html){ html = h; $('mission').innerHTML = h; }
  }
  mission = function(){ html = ''; render(); };
  $('mission').addEventListener('click', () => { open = !open; mission(); });
  const reset0 = storyReset;
  storyReset = function(){ reset0(); open = false; html = ''; };

  /* 이름표를 크게, 긴 이름은 글자를 줄여 한 줄에 */
  function bigTag(s){
    const cv = s.tag.material.map.image, g = cv.getContext('2d');
    g.clearRect(0, 0, 512, 128);
    g.fillStyle = s.kind || s.portal ? '#ffd93b' : '#fff'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#231640'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 114);
    let size = 84; const f = () => { g.font = `700 ${size}px Jua,"Malgun Gothic",sans-serif`; };
    f(); while (size > 46 && g.measureText(s.name).width > 470){ size -= 4; f(); }
    g.fillStyle = '#231640'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.name, 256, 70, 476);
    s.tag.material.map.needsUpdate = true;
  }
  Object.values(LV).forEach(l => l.spots.forEach(bigTag));
  if (document.fonts) document.fonts.ready.then(() => Object.values(LV).forEach(l => l.spots.forEach(bigTag)));

  const arrow = icon('⬇️'); arrow.visible = false; world.add(arrow);
  const halo = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.75, 40), new THREE.MeshBasicMaterial({color: 0xffd93b, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide}));
  halo.rotation.x = -Math.PI / 2; halo.visible = false; world.add(halo);
  const v = new THREE.Vector3();
  let tick = 0;
  function loop(now){
    requestAnimationFrame(loop);
    const on = mode === 'play' && me && !talk && !cineOpen && !helpOpen;
    if (on && now > tick){ tick = now + 250; render(); }
    const show = on && aim && aim.lv === cur, t = now / 1000, tall = innerWidth < innerHeight;
    arrow.visible = halo.visible = false;
    if (mode === 'play' && me) LV[cur].spots.forEach(s => {
      const k = (tall ? 3.5 : 3) * (LV[cur].W <= 8 ? (tall ? .63 : .58) : 1) * (window.labelScale || 1); // 작은 방은 카메라가 가까워서 그만큼 줄인다
      s.tag.scale.set(k, k / 4, 1); s.tag.renderOrder = s === aim ? 7 : 5;
    });
    if (show){ halo.position.set(aim.x, .12, aim.z + .4); halo.scale.setScalar(1 + Math.sin(t * 4) * .12); }
    guide.style.display = 'none'; return; // 화살표 안내는 쓰지 않음 (이름표로 충분)
    arrow.position.set(aim.x, 4.5 + Math.abs(Math.sin(t * 4)) * .7, aim.z); arrow.scale.setScalar(2.4);
    halo.position.set(aim.x, .12, aim.z + .4); halo.scale.setScalar(1 + Math.sin(t * 4) * .12);
    v.set(aim.x, 2, aim.z).project(cam);
    const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight;
    if (x > 20 && x < innerWidth - 20 && y > 90 && y < innerHeight - 70){ guide.style.display = 'none'; return; }
    guide.style.display = 'block';
    guide.lastChild.textContent = aim.name;
    guide.firstChild.style.transform = `rotate(${Math.atan2(y - innerHeight / 2, x - innerWidth / 2)}rad)`;
    const hw = guide.offsetWidth / 2 + 8;
    guide.style.left = clamp(x, hw, innerWidth - hw) + 'px'; guide.style.top = clamp(y, 150, innerHeight - 130) + 'px';
  }
  requestAnimationFrame(loop);
})();


/* ---------- 분장 점수: 허술할수록 더 잘 의심받는다 ---------- */
(() => {
  const GRADES = [
    {min: 75, name: '완벽 위장', emoji: '👽', color: '#b6ff3b', sus: .8, rate: .8, msg: '잘 의심받지 않아요'},
    {min: 45, name: '어설픈 위장', emoji: '🤨', color: '#ffd93b', sus: 1.15, rate: 1.15, msg: '조금 더 자주 의심받아요'},
    {min: 0, name: '누가 봐도 지구인', emoji: '🧑', color: '#ff7a8a', sus: 1.6, rate: 1.7, msg: '훨씬 자주 의심받아요. 말도 많이 걸려요'},
  ];
  const grade = n => GRADES.find(g => n >= g.min);
  let score = 60;
  window.disguiseRate = () => grade(score).rate;
  window.disguiseScore = () => score;
  const oldAdd = addSus;
  addSus = v => oldAdd(v > 0 ? v * grade(score).sus : v);
  const badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;right:10px;top:158px;z-index:5;display:none;border:3px solid #140a2b;border-radius:14px;padding:5px 8px;font-size:13px;color:#140a2b;text-align:center;pointer-events:none;box-shadow:0 3px 0 #140a2b';
  const pop = document.createElement('div');
  pop.style.cssText = 'position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:70;display:none;width:max-content;max-width:88vw;border:4px solid #140a2b;border-radius:20px;padding:12px 20px;color:#140a2b;text-align:center;font-size:17px;line-height:1.5;pointer-events:none;box-shadow:0 5px 0 #140a2b';
  document.body.append(badge, pop);
  let hide = 0;
  const oldEnd = endRush;
  endRush = () => {
    if (mode !== 'rush') return;
    const paint = Math.min(1, Stage.coverage() / .8), good = Math.min(4, new Set(Stage.list().filter(p => p.right).map(p => p.key)).size);
    score = Math.round(paint * 60 + good * 10);
    oldEnd();
    const g = grade(score);
    pop.innerHTML = `🎭 분장 점수 <b style="font-size:28px">${score}점</b><br>${g.emoji} <b>${g.name}</b> · ${g.msg}<br><small>물감 ${Math.round(paint * 60)}/60 + 장식 ${good * 10}/40</small>`;
    pop.style.background = g.color; pop.style.display = 'block';
    clearTimeout(hide); hide = setTimeout(() => { pop.style.display = 'none'; }, 4500);
  };
  document.getElementById('done').onclick = endRush;
  setInterval(() => {
    const on = mode === 'play', g = grade(score);
    badge.style.display = on ? 'block' : 'none';
    if (on){ badge.style.background = g.color; badge.innerHTML = `🎭 분장<br><b>${score}점</b>`; }
  }, 300);
})();