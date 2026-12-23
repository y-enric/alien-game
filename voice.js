/* 심사관 목소리를 직접 만든다: 한글을 모음 소리로 바꿔 웅얼거리는 방식 */
const Voice = (() => {
  /* f0: 목소리 높이, gravel: 걸걸함, size: 목통 크기(작을수록 큰 몸), dur: 글자당 시간 */
  const PROFILES = {
    kkondae: {f0: 88, gravel: .9, size: .82, dur: .145, wobble: .02},
    mz:      {f0: 205, gravel: .12, size: 1.12, dur: .095, wobble: .03},
    f:       {f0: 250, gravel: .05, size: 1.18, dur: .15, wobble: .09},
    plot:    {f0: 140, gravel: .45, size: 1.02, dur: .085, wobble: .06},
    sales:   {f0: 165, gravel: .15, size: .98, dur: .105, wobble: .03},
    monday:  {f0: 66, gravel: .7, size: .76, dur: .2, wobble: .01}
  };
  /* 중성 21개의 [F1, F2] */
  const VOWELS = [[800,1250],[650,1850],[800,1300],[650,1900],[600,1000],[500,1850],[600,1050],[500,1900],[420,800],[750,1200],[550,1700],[450,1700],[420,850],[320,800],[550,950],[500,1800],[300,2000],[320,850],[330,1350],[320,1800],[280,2250]];

  function syllables(text){
    const out = [];
    for (const ch of text){
      const n = ch.charCodeAt(0) - 0xAC00;
      if (n >= 0 && n < 11172) out.push({ini: Math.floor(n / 588), vow: Math.floor(n % 588 / 28), end: n % 28});
      else if (/[a-z0-9]/i.test(ch)) out.push({ini: 11, vow: ch.charCodeAt(0) % 21, end: 0});
      else if (/[.!?…]/.test(ch)) out.push({rest: 1.6, mark: ch});
      else if (/[ ,~]/.test(ch)) out.push({rest: .45});
    }
    return out;
  }

  /* ctx(실시간 또는 녹음용)에 한 문장을 예약하고 {길이, 멈춤}을 돌려준다 */
  function say(ctx, text, id, at = ctx.currentTime + .03){
    const p = PROFILES[id] || PROFILES.kkondae, list = syllables(text);
    const out = ctx.createGain(); out.gain.value = .55 * (window.voiceVol ?? 1); out.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.connect(out);
    const amp = ctx.createGain(); amp.gain.value = 0;
    const src = ctx.createGain();
    const saw = ctx.createOscillator(); saw.type = 'sawtooth';
    const sub = ctx.createOscillator(); sub.type = 'square'; // 절반 높이의 소리를 섞어 걸걸하게
    const subGain = ctx.createGain(); subGain.gain.value = p.gravel * .45;
    saw.connect(src); sub.connect(subGain).connect(src);
    // 목 긁는 떨림
    const rasp = ctx.createGain(); rasp.gain.value = 1 - p.gravel * .35;
    const lfo = ctx.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 31;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = p.gravel * .35; lfo.connect(lfoGain).connect(rasp.gain);
    src.connect(rasp);
    const band = (freq, q, g) => { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; const v = ctx.createGain(); v.gain.value = g; rasp.connect(f).connect(v).connect(amp); return f; };
    const f1 = band(600, 5, 1.7), f2 = band(1200, 8, 1.2); band(2700 * p.size, 9, .35);
    const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 320; const lowGain = ctx.createGain(); lowGain.gain.value = .35; rasp.connect(low).connect(lowGain).connect(amp);
    amp.connect(comp);
    // 자음 소리
    const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .5), ctx.sampleRate), data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const hiss = (t, freq, len, vol) => { const s = ctx.createBufferSource(); s.buffer = noise; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq * p.size; f.Q.value = 1.4; const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(g).connect(comp); s.start(t); s.stop(t + len); };

    const question = /\?\s*$/.test(text), loud = /!/.test(text) ? 1.2 : 1;
    const total = list.reduce((n, s) => n + (s.rest || 1), 0) || 1;
    let t = at, spent = 0;
    const set = (param, v, time, glide = .018) => param.setTargetAtTime(v, time, glide);
    for (const s of list){
      const pos = spent / total; spent += s.rest || 1;
      if (s.rest){ set(amp.gain, 0, t); t += p.dur * s.rest; continue; }
      const d = p.dur * (s.end ? 1.12 : 1);
      const tune = 1 + Math.sin(pos * 9) * .07 - pos * .1 + (question && pos > .78 ? (pos - .78) * 1.8 : 0) + (Math.random() - .5) * p.wobble * 4;
      set(saw.frequency, p.f0 * tune, t); set(sub.frequency, p.f0 * tune * .5, t);
      const [a, b] = VOWELS[s.vow];
      set(f1.frequency, a * p.size, t, .012); set(f2.frequency, b * p.size, t, .014);
      const ini = s.ini;
      if ([9, 10].includes(ini)) hiss(t, 5200, .07, .22);                 // ㅅㅆ
      else if ([12, 13, 14].includes(ini)) hiss(t, 3600, .055, .26);      // ㅈㅉㅊ
      else if ([0, 1, 15].includes(ini)) hiss(t, 1800, .035, .3);         // ㄱㄲㅋ
      else if ([3, 4, 16].includes(ini)) hiss(t, 3000, .025, .26);        // ㄷㄸㅌ
      else if ([7, 8, 17].includes(ini)) hiss(t, 800, .03, .3);           // ㅂㅃㅍ
      else if (ini === 18) hiss(t, 1500, .07, .16);                       // ㅎ
      const start = t + ([2, 5, 6, 11].includes(ini) ? 0 : .028);
      set(amp.gain, loud, start, .008);
      set(amp.gain, s.end ? .3 : .45, t + d * .66, .02);
      t += d;
    }
    set(amp.gain, 0, t);
    const end = t + .15;
    [saw, sub, lfo].forEach(o => { o.start(at); o.stop(end); });
    return {duration: end - at, stop(){ try { out.disconnect(); [saw, sub, lfo].forEach(o => o.stop()); } catch (e) {} }};
  }
  return {say, PROFILES};
})();
