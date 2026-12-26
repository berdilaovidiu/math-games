/*
 * One round of questions, answered by typing (Parrot Times) or by tapping an egg (Pepa's Nest).
 * Either way it can ask for the result or for a missing number (Lost numbers).
 *
 * It is meant to feel calm:
 *  - nothing starts until the player taps, and no clock is ever shown;
 *  - the first answer is a warm-up and is not timed;
 *  - pausing takes the question off the screen. A different one comes next and the hidden one
 *    returns later in the round, untimed. So a pause is always free, but never buys time to think.
 *    Leaving the page pauses too.
 */
window.Round = (() => {
  const { $, T, sfx, icon, feather, COLORS, animate, say, cheer } = UI;
  const MP = MathProgress;
  const RETRY_AFTER = 2;  // tapping: questions between a miss and its retry
  const MAX_RETRIES = 2;  // tapping: per fact and round, so a round always ends

  UI.addTexts({
    en: {
      question: (i, n) => `Question ${i} of ${n}`, warmUp: 'Warm-up: take your time', extra: 'An extra one, just for fun', retry: 'This one again',
      times: (a, b) => `${a} times ${b}`,
      pause: 'Pause', readyTitle: 'Ready when you are', readyText: 'Get comfy. Nothing starts until you tap.', go: "I'm ready!",
      pausedTitle: 'Taking a break', pausedText: "Rest as long as you like. You'll come back to a different question, and the hidden one will wait for later.", resume: 'Carry on', leave: 'Stop here',
      yourAnswer: 'Your answer', del: 'Delete', submit: 'Submit answer', letsFly: "Let's fly!",
      noted: ['Got it!', 'Noted!', 'Squawk! Next!', 'Answer saved!', 'Okay!', 'On we fly!', 'Thanks!', 'Next one!'],
      yes: ['Yes!', 'You got it!', 'Squawk! Yes!', 'Well done!'], born: 'A new chick!', cracking: 'It cracked! Nearly!', fix: v => `It's ${v}. Tap it!`
    },
    es: {
      question: (i, n) => `Pregunta ${i} de ${n}`, warmUp: 'Calentamiento: sin prisa', extra: 'Una extra, por diversión', retry: 'Esta otra vez',
      times: (a, b) => `${a} por ${b}`,
      pause: 'Pausa', readyTitle: 'Cuando tú quieras', readyText: 'Ponte a gusto. Nada empieza hasta que toques el botón.', go: '¡Vamos!',
      pausedTitle: 'Un descanso', pausedText: 'Descansa todo lo que quieras. Al volver tendrás otra pregunta, y la que se ha escondido saldrá más tarde.', resume: 'Seguir', leave: 'Dejarlo aquí',
      yourAnswer: 'Tu respuesta', del: 'Borrar', submit: 'Enviar respuesta', letsFly: '¡A volar!',
      noted: ['¡Anotado!', '¡Vale!', '¡Cruac! ¡Otra!', '¡Guardado!', '¡Recibido!', '¡A volar!', '¡Gracias!', '¡La siguiente!'],
      yes: ['¡Sí!', '¡Muy bien!', '¡Cruac! ¡Sí!', '¡Eso es!'], born: '¡Un pollito nuevo!', cracking: '¡Se abre! ¡Ya casi!', fix: v => `Es ${v}. ¡Tócalo!`
    }
  });
  const any = list => list[Math.floor(Math.random() * list.length)];

  /* ---------- speed ----------
     A round's speed is the middle one of its timed right answers, so one slow answer does not
     change it and fast guessing does not help. It is worked out from the saved answers
     [a, b, given, ms], so older rounds are measured the same way as new ones. In a round marked
     `missing`, the number to find was b. */
  const isRight = (s, [a, b, given]) => given === (s.missing ? b : a * b);
  const timed = s => s.items.filter((x, i) => i > 0 && x[3] != null && isRight(s, x)).map(x => x[3]).sort((x, y) => x - y);
  function speed(s) {
    const t = timed(s), mid = t.length >> 1;
    return !t.length ? null : t.length % 2 ? t[mid] : Math.round((t[mid - 1] + t[mid]) / 2);
  }
  const fastest = s => { const t = timed(s); return t.length ? t[0] : null; };
  /* The best speed of the rounds that count: at least 8 right, at least 5 of them timed. */
  const counts = s => s.score >= 8 && timed(s).length >= 5;
  const best = sessions => { const all = sessions.filter(counts).map(speed); return all.length ? Math.min(...all) : null; };

  /* ---------- wrong eggs ----------
     Three believable wrong answers: neighbours in the same tables, and the right digits swapped.
     How many are smaller than the right one is random, so ruling out the smallest and the
     largest egg does not help. */
  function wrongAnswers(a, b) {
    const right = a * b, swapped = Number([...String(right)].reverse().join(''));
    const inTables = v => { for (let i = 1; i <= 9; i++) if (v % i === 0 && v / i <= 9) return true; return false; };
    const near = [a * (b - 1), a * (b + 1), (a - 1) * b, (a + 1) * b];
    if (right > 9 && inTables(swapped)) near.push(swapped);
    const further = [a * (b - 2), a * (b + 2), (a - 2) * b, (a + 2) * b, a + b, right + 1, right + 2, right + 3];
    const usable = [...MP.shuffle(near), ...MP.shuffle(further)].filter(v => v > 0 && v !== right);
    const all = [...new Set(usable)], less = all.filter(v => v < right), more = all.filter(v => v > right);
    const below = Math.min(Math.floor(Math.random() * 4), less.length);
    return [...less.slice(0, below), ...more, ...less.slice(below)].slice(0, 3);
  }

  // for a missing number: three of its five closest neighbours
  const wrongFactors = right => MP.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== right).sort((x, y) => Math.abs(x - right) - Math.abs(y - right)).slice(0, 5)).slice(0, 3);

  const NEST = `<div class="nest">
      <svg class="rim" viewBox="0 0 400 100" aria-hidden="true"><ellipse cx="200" cy="30" rx="196" ry="20" fill="#5A3520"/></svg>
      <div class="eggs"></div>
      <svg class="rim" viewBox="0 0 400 100" aria-hidden="true">
        <path d="M4 30 A196 20 0 0 0 396 30 C392 74 300 98 200 98 C100 98 8 74 4 30Z" fill="#8A5A3B"/>
        <g fill="none" stroke-linecap="round">
          <path d="M14 46 C80 74 160 62 232 72 M36 64 C120 92 220 74 330 78 M180 60 C260 70 340 58 388 40 M90 82 C170 98 260 90 310 86 M300 64 C340 62 366 56 384 50" stroke="#B98154" stroke-width="3.5"/>
          <path d="M20 56 C110 80 200 72 280 64 M130 70 C230 88 310 76 366 62 M70 76 C140 90 200 84 250 92" stroke="#6B4128" stroke-width="3"/>
          <path d="M4 32 L-2 22 M10 38 L24 58 M392 32 L402 24 M386 42 L372 60 M60 45 L48 56 M340 46 L354 56" stroke="#A8714A" stroke-width="3.5"/>
        </g>
      </svg>
    </div>`;
  const EGG = v => `<svg viewBox="0 0 100 120" aria-hidden="true">
      <use class="baby" href="#chick" x="8" y="4" width="84" height="84"/>
      <g class="halves"><g clip-path="url(#cupClip)"><use href="#shell" width="100" height="120"/></g><g class="cap"><g clip-path="url(#capClip)"><use href="#shell" width="100" height="120"/></g></g></g>
      <use class="whole" href="#shell" width="100" height="120"/>
      <text x="50" y="88">${v}</text>
    </svg>`;
  const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'go'];

  let live = null; // the round being played, for the keyboard, the language buttons and leaving the page

  /* Plays one round in the screen `host` and shows it.
       kind     'type' or 'tap'
       facts    [[a, b], ...]
       missing  true to ask for the second number (6 × ? = 42) instead of the result
       ready    () => ({ title, text, go }), the words of the first card, when not the usual ones
       timed    false when nobody will see speeds, so no question is called a warm-up
       onAnswer (key, correct), called as each answer is given, retries included
       onDone   ({ answers, score, news }) answers in the order given, news = facts that reached a new stage
       onLeave  the player chose to stop; every answer given so far is already recorded */
  function play(host, { kind, facts, missing = false, ready, timed: showWarmUp = true, onAnswer, onDone, onLeave }) {
    const typing = kind === 'type', total = facts.length;
    // A missed egg goes back into the queue with tries + 1. held: hidden by a pause, so not timed.
    // extra: stands in when the last question is paused; it does not count in the score.
    const queue = facts.map(([a, b]) => ({ a, b, tries: 0 }));
    const answers = [], news = [], slots = Array(total).fill('');
    let pos = 0, phase = 'rest'; // rest · ask · fix: tap the glowing egg · idle: moving on
    let input = '', options = [], since = 0, moving = 0;

    host.classList.add(kind); host.classList.remove(typing ? 'tap' : 'type', 'stories');
    host.innerHTML = `
      <div class="play-main">
        <div class="slots" aria-hidden="true"></div>
        <div class="qmeta"><span class="qcount"></span><button class="pause"></button></div>
        ${UI.perch()}
        <div class="question" aria-live="polite"></div>
        ${!typing ? NEST : missing ? '' : '<div class="answer"></div>'}
      </div>
      ${typing ? `<div class="pad">${KEYS.map(k => `<button class="key ${k.length > 1 ? k : ''}" data-k="${k}">${k === 'del' ? '⌫' : k === 'go' ? '✓' : k}</button>`).join('')}</div>` : ''}
      <div class="rest"><h2></h2><p></p><button class="cta"></button><button class="ghost"></button></div>`;
    const target = q => missing ? q.b : q.a * q.b;
    const el = sel => host.querySelector(sel);
    const rest = el('.rest'), pauseBtn = el('.pause');
    const now = () => queue[pos];
    const box = () => el(missing ? '.gap' : '.answer'); // where the typed number shows

    /* ---------- drawing ---------- */
    function paintSlots() {
      const q = now(), current = !q || q.extra ? -1 : q.slot ?? answers.length;
      el('.slots').innerHTML = slots.map((s, i) => `<span class="slot ${s ? 'done' : ''} ${!s && i === current ? 'now' : ''}">${
        typing ? feather(COLORS[i % COLORS.length]) : icon(s === 'right' ? 'chick' : s === 'missed' ? 'crackIcon' : 'eggIcon')}</span>`).join('');
    }
    function paintQuestion(solved) {
      const { a, b } = now(), q = el('.question');
      const hit = v => `<span class="ans">${v}</span>`;
      q.innerHTML = `${a} <span class="x">×</span> ` + (missing ? `${solved ? hit(b) : '<span class="gap">?</span>'} = ${a * b}` : b + (solved ? ` = ${hit(a * b)}` : ''));
      q.setAttribute('aria-label', T().times(a, missing && !solved ? '?' : b) + (missing || solved ? ` = ${a * b}` : ''));
    }
    function paintAnswer() {
      box().textContent = input || '?';
      box().classList.toggle('filled', !!input);
      el('.go').disabled = !input;
    }
    function paintWords() {
      const t = T(), q = now(), fresh = showWarmUp && !answers.length;
      el('.qcount').textContent = phase === 'rest' || !q ? '' : q.extra ? t.extra : q.tries ? t.retry : fresh ? t.warmUp : t.question(answers.length + (phase === 'ask' ? 1 : 0), total);
      pauseBtn.textContent = t.pause;
      const started = rest.dataset.why === 'pause';
      const words = started ? { title: t.pausedTitle, text: t.pausedText, go: t.resume } : { title: t.readyTitle, text: t.readyText, go: t.go, ...(ready && ready()) };
      el('.rest h2').textContent = words.title;
      el('.rest p').textContent = words.text;
      el('.rest .cta').textContent = words.go;
      el('.rest .ghost').textContent = t.leave;
      if (typing) {
        if (!missing) box().setAttribute('aria-label', t.yourAnswer);
        el('.del').setAttribute('aria-label', t.del); el('.go').setAttribute('aria-label', t.submit);
      }
      if (phase === 'ask' || phase === 'fix') paintQuestion(phase === 'fix');
      if (phase === 'ask' && typing) paintAnswer();
      if (phase === 'fix') say(host, t.fix(target(q)), 0);
    }

    /* ---------- resting ---------- */
    function takeRest(why) {
      phase = 'rest'; rest.dataset.why = why;
      host.classList.add('resting');
      el('.question').textContent = ''; el('.question').removeAttribute('aria-label');
      if (!typing) el('.eggs').textContent = '';
      say(host, ''); paintWords();
      el('.rest .cta').focus({ preventScroll: true });
    }
    function spareFact() {
      const used = new Set(queue.map(q => MP.factKey(q.a, q.b)));
      const free = MP.collection().filter(f => !used.has(f.key) && f.stage > MP.EGG);
      const f = any(free.length ? free : MP.collection().filter(x => !used.has(x.key)));
      return { a: f.a, b: f.b, tries: 0, extra: true };
    }
    function pause() {
      if (phase === 'ask') {
        const q = now();
        if (q.extra) queue[pos] = spareFact();
        else {
          q.held = true;
          if (pos < queue.length - 1) queue.push(...queue.splice(pos, 1));
          else queue.splice(pos, 0, spareFact());
        }
      } else if (phase === 'idle' && now()) clearTimeout(moving);
      else return;
      takeRest('pause');
    }
    function resume() {
      if (phase !== 'rest') return;
      host.classList.remove('resting');
      if (rest.dataset.why === 'start') { UI.wake(); sfx.start(); say(host, T().letsFly, 1000); }
      ask();
    }
    function leave() { live = null; onLeave(); }

    /* ---------- asking and answering ---------- */
    function ask() {
      phase = 'ask'; pauseBtn.disabled = false;
      const { a, b } = now();
      input = '';
      paintSlots(); paintWords(); animate(el('.question'), 'in');
      if (!typing) {
        options = MP.shuffle([target(now()), ...(missing ? wrongFactors(b) : wrongAnswers(a, b))]);
        el('.eggs').innerHTML = options.map((v, i) => `<button class="egg" data-i="${i}" aria-label="${v}">${EGG(v)}</button>`).join('');
      }
      since = performance.now();
    }
    // keeps the answer and returns what it did to the fact
    function record(given) {
      const q = now(), correct = given === target(q);
      const ms = q.held || q.extra || !answers.length ? null : Math.round(performance.now() - since);
      const fact = MP.record(q.a, q.b, typing, correct, missing);
      if (fact.isNew) news.push(fact.key);
      if (onAnswer) onAnswer(fact.key, correct);
      if (!q.extra) {
        q.slot ??= answers.length;
        slots[q.slot] = correct ? 'right' : 'missed';
        if (!q.tries) answers.push({ a: q.a, b: q.b, given, correct, ms });
      }
      return { correct, fact };
    }
    function moveOn(wait) {
      phase = 'idle'; pos++;
      pauseBtn.disabled = !now();
      paintSlots();
      moving = setTimeout(() => {
        if (now()) { ask(); return; }
        live = null;
        onDone({ answers, news, score: answers.filter(x => x.correct).length });
      }, wait);
    }

    function press(k) {
      if (phase !== 'ask') return;
      if (k === 'go') {
        if (!input) return;
        record(parseInt(input, 10));
        // neutral feedback: same sound, motion and message whether right or wrong
        sfx.chirp(); cheer(host); say(host, any(T().noted), 900);
        moveOn(750);
        return;
      }
      if (k === 'del') input = input.slice(0, -1);
      else if (missing) input = k; // one digit is always enough, so a new one replaces it
      else if (input.length < 2) input = (input === '0' ? '' : input) + k;
      sfx.key(); paintAnswer();
    }

    function tap(egg) {
      const q = now(), given = options[egg.dataset.i], right = q && target(q);
      if (phase === 'fix' && given === right) { hatch(egg, 'crack'); return; }
      if (phase !== 'ask') return;
      const { correct, fact } = record(given);
      paintQuestion(true);
      if (correct) {
        const cracking = fact.stage === MP.EGG;
        hatch(egg, cracking ? 'crack' : 'hatch', fact.isNew ? T().born : cracking ? T().cracking : any(T().yes));
        return;
      }
      if (q.tries < MAX_RETRIES) queue.splice(Math.min(pos + 1 + RETRY_AFTER, queue.length), 0, { ...q, tries: q.tries + 1 });
      phase = 'fix'; pauseBtn.disabled = true; sfx.wobble();
      animate(egg, 'wobble');
      [...el('.eggs').children].forEach(e => {
        const isRight = options[e.dataset.i] === right;
        e.classList.add(isRight ? 'glow' : 'dim');
        e.disabled = !isRight;
      });
      say(host, T().fix(right), 0);
    }
    // the right egg opens, then the next question
    function hatch(egg, how, words) {
      egg.classList.remove('glow'); egg.classList.add(how);
      sfx.crack(); if (how === 'hatch') sfx.chirp(.1);
      say(host, '');
      if (words) { cheer(host); say(host, words, 1100); }
      moveOn(words ? 1200 : 700);
    }

    /* ---------- wiring ---------- */
    pauseBtn.onclick = pause;
    el('.rest .cta').onclick = resume;
    el('.rest .ghost').onclick = leave;
    if (typing) {
      const pad = el('.pad');
      pad.onpointerdown = e => {
        const b = e.target.closest('.key'); if (!b || b.disabled) return;
        e.preventDefault(); flash(b);
        if (navigator.vibrate) { try { navigator.vibrate(8); } catch (_) {} }
        press(b.dataset.k);
      };
      pad.onclick = e => { if (e.detail !== 0) return; const b = e.target.closest('.key'); if (b) press(b.dataset.k); };
      pad.oncontextmenu = e => e.preventDefault();
    } else el('.eggs').onclick = e => { const egg = e.target.closest('.egg'); if (egg) tap(egg); };

    live = { pause, paintWords, stop: () => clearTimeout(moving), type: typing ? k => { if (phase === 'ask') { flash(el(`[data-k="${k}"]`)); press(k); return true; } } : null };
    UI.show(host.id); paintSlots(); takeRest('start');
  }

  function flash(key) { key.classList.add('pressed'); setTimeout(() => key.classList.remove('pressed'), 90); }
  document.addEventListener('keydown', e => {
    if (!live || !live.type || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest('.top, .pause')) return;
    const k = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'del' : e.key === 'Enter' ? 'go' : null;
    if (k && live.type(k)) e.preventDefault();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && live) live.pause(); });
  UI.onLang(() => { if (live) live.paintWords(); });

  /* Drops the round being played, if any. Every answer given is already recorded. */
  function stop() { if (live) live.stop(); live = null; }

  return { play, stop, isRight, speed, fastest, best, counts };
})();
