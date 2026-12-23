/* 언어 설정: 한국어 / English / 日本語 / 中文. 외국어는 화면에 나타나는 글자를 사전으로 바꿔 보여준다. (맨 먼저 불러온다) */
(() => {
  const LANGS = ['ko', 'en', 'ja', 'zh'];
  const nl = String(navigator.language).slice(0, 2).toLowerCase();
  let lang = LANGS.includes(nl) ? nl : 'en';
  try { const s = localStorage.getItem('alienLang'); if (LANGS.includes(s)) lang = s; } catch (e) {}
  window.LANG = lang;
  window.L = (ko, en) => { if (lang === 'ko') return ko; if (lang === 'en') return en; const t = window.T(ko); return /[가-힣]/.test(t) ? en : t; };
  window.T = s => s;
  if (lang === 'ko') return;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  const EN = Object.create(null);   // 현재 언어 사전
  String({en: window.EN_RAW, ja: window.JA_RAW, zh: window.ZH_RAW}[lang] || '').split('\n').forEach(line => {
    const i = line.indexOf(' ⇒ '); if (i < 0) return;
    const k = line.slice(0, i).replace(/\\n/g, '\n'), v = line.slice(i + 3).replace(/\\n/g, '\n');
    if (k) EN[k] = v;
  });
  const keys = Object.keys(EN).sort((a, b) => b.length - a.length);
  const RE = new RegExp(keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  const HAN = /[가-힣]/;
  const T = s => { if (!s || !HAN.test(s)) return s; if (EN[s] !== undefined) return EN[s]; return s.replace(RE, m => EN[m]); };
  window.T = T;
  document.title = {en: 'I AM an Alien!', ja: 'わたし、宇宙人ですけど？', zh: '我就是外星人啊？'}[lang];

  /* 캔버스에 그리는 글자(이름표, 간판) */
  ['fillText', 'strokeText'].forEach(fn => { const o = CanvasRenderingContext2D.prototype[fn]; CanvasRenderingContext2D.prototype[fn] = function(t, ...a){ return o.call(this, T(String(t)), ...a); }; });

  /* 화면 글자 */
  const fix = n => { if (n.nodeType === 3){ if (HAN.test(n.data)){ const t = T(n.data); if (t !== n.data) n.data = t; } } else if (n.nodeType === 1 && n.tagName !== 'SCRIPT' && n.tagName !== 'STYLE'){ n.childNodes.forEach(fix); ['title', 'aria-label', 'placeholder'].forEach(a => { const v = n.getAttribute && n.getAttribute(a); if (v && HAN.test(v)) n.setAttribute(a, T(v)); }); } };
  const mo = new MutationObserver(ms => ms.forEach(m => { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); }));
  const start = () => { fix(document.body); mo.observe(document.body, {childList: true, characterData: true, subtree: true}); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
