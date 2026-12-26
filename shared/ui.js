/* What every game page needs around the game itself: language, sound, the top bar and small effects. */
window.UI = (() => {
  const LANG_KEY = 'parrot-times-lang'; // shared by the whole site
  const COLORS = ['#FF5FA2', '#B34FD6', '#FFB627', '#3FB57A', '#FF8FC4', '#8E36AF'];
  const $ = id => document.getElementById(id);
  const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- language ---------- */
  let lang;
  try { lang = localStorage.getItem(LANG_KEY); } catch (e) {}
  if (lang !== 'es' && lang !== 'en') lang = (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en';
  const texts = { en: {}, es: {} };
  const listeners = [];
  const addTexts = more => { Object.assign(texts.en, more.en); Object.assign(texts.es, more.es); };
  const T = () => texts[lang];
  /* Fills every element marked data-t (text) or data-ta (label), then lets the page redraw the rest. */
  function applyLang() {
    const t = T();
    document.documentElement.lang = lang;
    document.title = t.title;
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t[el.dataset.t]; });
    document.querySelectorAll('[data-ta]').forEach(el => { el.setAttribute('aria-label', t[el.dataset.ta]); });
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    $('muteBtn').setAttribute('aria-label', muted ? t.soundOff : t.soundOn);
    listeners.forEach(fn => fn());
  }
  const onLang = fn => listeners.push(fn);

  addTexts({
    en: { soundOn: 'Sound on', soundOff: 'Sound off', games: 'Games', allGames: 'All the games' },
    es: { soundOn: 'Sonido activado', soundOff: 'Sonido desactivado', games: 'Juegos', allGames: 'Todos los juegos' }
  });

  /* ---------- sound ---------- */
  let actx = null, muted = false;
  function wake() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === 'suspended') actx.resume(); return actx; }
  function tone(freq, start, dur, type = 'sine', vol = .18, toFreq) {
    const c = wake(); if (!c || muted) return;
    const t = c.currentTime + start, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
  }
  const sfx = {
    key: () => tone(660, 0, .06, 'triangle', .08),
    crack: () => { tone(320, 0, .05, 'square', .06); tone(240, .06, .05, 'square', .05); },
    chirp: (at = 0) => { tone(1500, at, .09, 'sine', .15, 2600); tone(1900, at + .1, .1, 'sine', .13, 3000); },
    wobble: () => tone(330, 0, .22, 'sine', .1, 260),
    start: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .18, 'triangle', .14)),
    finish: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .25, 'triangle', .14)); tone(1600, .65, .12, 'sine', .12, 2800); }
  };

  /* ---------- drawing helpers ---------- */
  const fmt = ms => { if (ms == null) return '–'; const v = (ms / 1000).toFixed(1); return (lang === 'es' ? v.replace('.', ',') : v) + 's'; };
  const label = key => key.replace('x', ' × ');
  const icon = (id, style = '', box = '0 0 100 100') => `<svg viewBox="${box}" style="${style}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const feather = color => icon('feather', `color:${color}`, '0 0 22 32');
  const PARROT = cls => `<svg class="parrot ${cls || ''}" viewBox="0 0 140 180" aria-hidden="true"><use href="#parrot"/></svg>`;
  /* Pepa on her branch, with a speech bubble. say() and cheer() find them inside the element. */
  const perch = (cls = '') => `<div class="perch">${PARROT(cls)}<div class="branch"></div><div class="bubble" role="status" aria-live="polite"></div></div>`;

  function show(id) {
    if (start && !start.ids.includes(id) && !inside()) history.pushState({ inside: true }, '');
    $('fx').textContent = '';
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
    document.querySelector('.app').classList.toggle('wide', $(id).classList.contains('type'));
    window.scrollTo(0, 0);
  }
  const showing = id => $(id).classList.contains('on');
  function animate(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }
  function say(host, text, ms = 1400) {
    const b = host.querySelector('.bubble');
    clearTimeout(b.timer);
    if (!text) { b.classList.remove('show'); return; }
    b.textContent = text; b.classList.add('show');
    if (ms) b.timer = setTimeout(() => b.classList.remove('show'), ms);
  }
  function cheer(host, both = true) { const p = host.querySelector('.parrot'); if (both) animate(p, 'flap'); animate(p, 'hop'); }
  function featherShower(n) {
    if (calmMotion()) return;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.innerHTML = feather(COLORS[i % COLORS.length]);
      const s = d.firstChild;
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDuration = (2.2 + Math.random() * 2.2) + 's';
      s.style.animationDelay = (Math.random() * .8) + 's';
      s.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      $('fx').appendChild(s);
      setTimeout(() => s.remove(), 5500);
    }
  }

  /* ---------- moving around ----------
     A game is two steps deep for the Back button: its start screen, and whatever is opened from there (a round,
     the results, an island...). So Back in the middle of a game goes to its start, and Back from there leaves it. */
  let start = null, returning = false;
  const inside = () => !!(history.state && history.state.inside);
  /* Call it once the first screen shows. ids: the start screens. open: shows the right one, and drops any round being played. */
  function startScreen(ids, open) {
    start = { ids, open };
    if (inside()) stepBack(); // reloaded in the middle of something, which cannot be picked up again
  }
  function stepBack() { if (returning) return; returning = true; history.back(); }
  /* What every "back to the start" button does. */
  function toStart() { if (inside()) stepBack(); else start.open(); }
  window.addEventListener('popstate', () => {
    returning = false;
    if (!start) return;
    if (inside()) { stepBack(); return; } // Forward, into a round that is over
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    start.open();
  });

  const HOME = new URL('../', location.href).href;
  const cameFrom = document.referrer.split(/[?#]/)[0];
  /* Returns to the page before this game instead of opening it again, so Back does not lead into old games.
     If there is no such page (the game was opened in a new tab), it opens `url`. */
  function leaveTo(url) {
    const late = setTimeout(() => { location.href = url; }, 500);
    window.addEventListener('pagehide', () => clearTimeout(late), { once: true });
    history.go(inside() ? -2 : -1);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-home]');
    if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (cameFrom !== HOME && cameFrom !== HOME + 'index.html') return;
    e.preventDefault(); leaveTo(a.href);
  });

  /* Puts the page together: the top bar, then the given screens. Call applyLang() once they are wired. */
  function build(screens) {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="app">
        <div class="top">
          <a class="tohome" href="../index.html" data-home data-ta="allGames"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19"/></svg><span data-t="games"></span></a>
          <span class="brand" data-t="title"></span>
          <div class="tools">
            <div class="lang" role="group" aria-label="Language / Idioma"><button data-lang="es">ES</button><button data-lang="en">EN</button></div>
            <button class="iconbtn" id="muteBtn">🔊</button>
          </div>
        </div>
        ${screens}
      </div>
      <div class="fx" id="fx" aria-hidden="true"></div>`);
    document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return;
      lang = b.dataset.lang;
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
      applyLang();
    }));
    $('muteBtn').onclick = () => { muted = !muted; $('muteBtn').textContent = muted ? '🔇' : '🔊'; $('muteBtn').setAttribute('aria-label', muted ? T().soundOff : T().soundOn); };
  }

  return { $, COLORS, T, addTexts, onLang, applyLang, wake, sfx, fmt, label, icon, feather, perch, show, showing, animate, say, cheer, featherShower, build, startScreen, toStart, leaveTo, HOME, cameFrom };
})();
