/* 배경음악: 밝고 얼렁뚱땅한 외계 실로폰. 파일 없이 WebAudio로 그때그때 연주한다. */
(() => {
  let on = true, master = null, bus = null, next = 0, step = 0;
  try { on = localStorage.getItem('alienMusic') !== 'off'; } catch (e) {}
  // 밝은 장조 5음계: 통통 튀는 실로폰 + 뽕짝 베이스, 가끔 음이 미끄러지는 '뾰잉'
  const NOTES = [0, 2, 4, 7, 9, 12, 14], BASE = 523.25, BEAT = .27;
  const PHRASES = [[0, 2, 3, null, 5, 3, 2, null], [3, 3, 4, 3, 2, null, 0, null], [5, null, 4, 3, 4, null, 6, 5], [2, 0, 2, 3, null, 1, 0, null]];
  const BASS = [0, 7, 5, 7];
  let phrase = PHRASES[0], bar = 0;
  const hz = n => BASE * Math.pow(2, n / 12);

  function tone(a, t, f, vol, dur, type, to = f){
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + dur * .7);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(bus); o.start(t); o.stop(t + dur + .05);
  }
  function build(a){
    master = a.createGain(); master.gain.value = 0; master.connect(a.destination);
    bus = a.createGain(); bus.connect(master);
    const d = a.createDelay(1), fb = a.createGain();
    d.delayTime.value = BEAT * 1.5; fb.gain.value = .14;
    bus.connect(d); d.connect(fb); fb.connect(master);
    next = a.currentTime + .3;
  }
  function tick(){
    if (!master) return;
    const a = audio();
    master.gain.setTargetAtTime(!on || document.hidden ? 0 : window.filmOn ? .35 * (window.musicVol ?? .7) / .7 : .75 * (window.musicVol ?? .7) / .7, a.currentTime, .4);
    if (next < a.currentTime) next = a.currentTime + .1;
    while (next < a.currentTime + .6){
      const i = step % 8;
      if (i === 0){ phrase = PHRASES[Math.random() * PHRASES.length | 0]; bar++; }
      if (on && !document.hidden){
        const n = phrase[i];
        if (n !== null){
          const f = hz(NOTES[n]);
          if (Math.random() < .08) tone(a, next, f * .7, .035, .42, 'triangle', f * 1.25);
          else { tone(a, next, f, .045, .38, 'sine'); tone(a, next, f * 3, .009, .12, 'sine'); }
        }
        if (i % 2 === 0) tone(a, next, hz(BASS[bar % 4] + (i % 4 ? 7 : 0) - 24), .05, .24, 'triangle');
      }
      next += i % 2 ? BEAT * .8 : BEAT * 1.2; step++;
    }
  }
  function start(){
    try {
      const a = audio();
      if (!master){ build(a); setInterval(tick, 200); }
    } catch (e) {}
  }
  addEventListener('pointerdown', start, true);
  addEventListener('keydown', start, true);

  const b = document.createElement('button');
  b.id = 'music'; b.type = 'button';
  b.style.cssText = 'position:fixed;right:62px;top:108px;z-index:60;width:42px;height:42px;border-radius:50%;border:3px solid #140a2b;background:#fff;font-size:19px;cursor:pointer;box-shadow:0 3px 0 #140a2b;padding:0';
  const paint = () => { b.textContent = on ? '🎵' : '🔇'; b.setAttribute('aria-label', on ? '음악 끄기' : '음악 켜기'); b.style.opacity = on ? 1 : .6; };
  b.onclick = () => { on = !on; try { localStorage.setItem('alienMusic', on ? 'on' : 'off'); } catch (e) {} paint(); b.blur(); };
  paint(); document.body.appendChild(b);
  window.musicState = () => ({on, built: !!master, gain: master ? master.gain.value : 0, step});
})();
