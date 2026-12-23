/* 설정 화면: 음악·효과음·목소리 음량, 이름표 크기, 언어, 조작법, 처음으로 */
(() => {
  const KEY = 'alienSettings';
  let S = {musicVol: 70, sfxVol: 100, voiceVol: 100, label: 100};
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const apply = () => { window.musicVol = S.musicVol / 100; window.sfxVol = S.sfxVol / 100; window.voiceVol = S.voiceVol / 100; window.labelScale = S.label / 100; };
  const save = () => { apply(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  apply();

  const css = document.createElement('style');
  css.textContent = '#opts{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(15,6,35,.78);z-index:80;padding:12px}#opts .paper{width:min(440px,100%);max-height:94vh;overflow-y:auto;gap:12px;text-align:left}#opts h2{color:#140a2b;text-shadow:none;text-align:center}.orow{display:flex;flex-direction:column;gap:4px}.orow>b{font-weight:400;font-size:18px;display:flex;justify-content:space-between;align-items:center;gap:8px}.orow output{font-size:15px;color:#5a4f78}.orow input[type=range]{width:100%;height:26px;accent-color:#7a3fa8}.seg{display:flex;gap:8px}.seg button{flex:1;padding:8px 4px;font-size:16px}.seg button.on{background:#b6ff3b}#opts .small{font-size:14px;color:#5a4f78;text-align:center}#gear{position:fixed;right:12px;top:108px;z-index:60;width:42px;height:42px;border-radius:50%;padding:0;font-size:20px}';
  document.head.appendChild(css);

  const gear = document.createElement('button'); gear.id = 'gear'; gear.type = 'button'; gear.textContent = '⚙️'; gear.setAttribute('aria-label', L('설정', 'Settings'));
  const box = document.createElement('div'); box.id = 'opts';
  const slider = (id, ko, en, icon) => `<div class="orow"><b><span>${icon} ${L(ko, en)}</span><output id="${id}V"></output></b><input type="range" id="${id}" min="0" max="100" step="5"></div>`;
  box.innerHTML = `<div class="paper"><h2>⚙️ ${L('설정', 'Settings')}</h2>
    <div class="orow"><b><span>🎵 ${L('배경음악', 'Music')}</span></b><div class="seg"><button id="oMusic" type="button"></button></div></div>
    ${slider('oMv', '음악 크기', 'Music volume', '🔉')}${slider('oSv', '효과음 크기', 'Sound effects', '🔊')}${slider('oVv', '외계인 목소리 크기', 'Alien voices', '🗣️')}
    ${slider('oLv', '이름표 글씨 크기', 'Name tag size', '🔠')}
    <div class="orow"><b><span>🌐 ${L('언어', 'Language')}</span></b><div class="seg"><button id="oKo" type="button">한국어</button><button id="oEn" type="button">English</button><button id="oJa" type="button">日本語</button><button id="oZh" type="button">中文</button></div><div class="small">${L('언어를 바꾸면 게임이 새로 시작돼요', 'Changing the language restarts the game')}</div></div>
    <div class="seg"><button id="oHelp" type="button">🎮 ${L('조작법', 'Controls')}</button><button id="oHome" type="button">🏠 ${L('처음으로', 'Title')}</button></div>
    <button class="big" id="oClose" type="button">${L('계속하기', 'Continue')}</button></div>`;
  document.body.append(gear, box);
  const $o = id => document.getElementById(id);
  let wasHelp = false;

  const musicOn = () => !!(window.musicState && musicState().on);
  const paint = () => {
    $o('oMusic').textContent = musicOn() ? L('🎵 켜짐', '🎵 On') : L('🔇 꺼짐', '🔇 Off'); $o('oMusic').classList.toggle('on', musicOn());
    [['oMv', 'musicVol'], ['oSv', 'sfxVol'], ['oVv', 'voiceVol'], ['oLv', 'label']].forEach(([id, k]) => { $o(id).value = S[k]; $o(id + 'V').textContent = S[k] + '%'; });
    [['oKo', 'ko'], ['oEn', 'en'], ['oJa', 'ja'], ['oZh', 'zh']].forEach(([id, l]) => $o(id).classList.toggle('on', LANG === l));
  };
  const open = () => { wasHelp = helpOpen; helpOpen = true; paint(); box.style.display = 'flex'; };
  const close = () => { box.style.display = 'none'; helpOpen = wasHelp; };
  gear.onclick = open; $o('oClose').onclick = close;
  $o('oMusic').onclick = () => { document.getElementById('music').click(); paint(); };
  [['oMv', 'musicVol'], ['oSv', 'sfxVol'], ['oVv', 'voiceVol'], ['oLv', 'label']].forEach(([id, k]) => {
    $o(id).oninput = () => { S[k] = +$o(id).value; $o(id + 'V').textContent = S[k] + '%'; save(); };
    $o(id).onchange = () => { if (k === 'sfxVol') beep(660, .15, 'triangle', 990); };
  });
  const setLang = l => { if (LANG === l) return; try { localStorage.setItem('alienLang', l); } catch (e) {} location.reload(); };
  [['oKo', 'ko'], ['oEn', 'en'], ['oJa', 'ja'], ['oZh', 'zh']].forEach(([id, l]) => { $o(id).onclick = () => setLang(l); });
  $o('oHome').onclick = () => location.reload();
  $o('oHelp').onclick = () => { close(); const h = document.getElementById('helpBtn'); if (h && mode === 'play') h.click(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && box.style.display === 'flex') close(); });
  setInterval(() => { const hide = !!window.filmOn; gear.style.display = hide ? 'none' : ''; document.getElementById('music').style.display = hide ? 'none' : ''; }, 300);
})();
