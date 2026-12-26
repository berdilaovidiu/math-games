/*
 * One round of word problems, played by typing the answer. The stories are in stories.js.
 *
 * Reading takes as long as it takes: nothing is timed, not even quietly, and a pause returns to the same story.
 *
 * A story that goes wrong is never just marked wrong. The player sees a drawing of it and picks, among
 * three calculations, the one that fits. Then she works that one out, one step at a time. She can also
 * ask for this help before answering.
 *
 * What counts for the parrots:
 *  - Right at the first try: the multiplication inside the story counts as typed from memory.
 *  - Right with help: it counts as recognised.
 *  - A wrong first answer counts for nothing, because it may come from the reading. Only when the right
 *    calculation is in front of her and she misses that, the multiplication comes back for practice.
 */
window.StoryRound = (() => {
  const { $, T, sfx, feather, COLORS, animate, say, cheer } = UI;
  const MP = MathProgress;
  const FEATHERS = 3, FEATHERS_SHOWN = 1; // for a solved story, and for one whose answer had to be shown
  const lang = () => document.documentElement.lang;

  UI.addTexts({
    en: {
      storyOf: (i, n) => `Story ${i} of ${n}`, pauseIt: 'Pause', hint: 'Help me with this one', next: 'Next story', finish: 'Finish',
      storyReady: 'Ready when you are', storyReadyText: 'Read each story slowly. Nobody is counting the time.', storyGo: 'Tell me a story!',
      storyPaused: 'Taking a break', storyPausedText: 'Rest as long as you like. Your story will be right here.', storyResume: 'Carry on', storyLeave: 'Stop here',
      typeAnswer: 'Your answer', delKey: 'Delete', okKey: 'Submit answer',
      storyYes: ['Yes!', 'You got it!', 'Squawk! Yes!', 'Well done!'], together: 'We did it!', thinking: "Let's see...",
      then: ', then ', drawing: 'A drawing of the story',
      whichOne: 'Which calculation fits the story?', lookTogether: "Let's look at the story together.",
      youDid: (v, calc) => `${v} is what you get with ${calc}.`,
      halfway: v => `${v} is right for the first part. Something else happens in the story!`,
      thatFits: 'That one fits! Now work it out.', nowThis: 'Good. Now the second part.', itWas: v => `It's ${v}. That one will come back another day.`, itWasPlain: v => `It's ${v}.`,
      thisFits: 'This is the one that fits. Tap it.',
      clue: {
        times: n => `Look: there are ${n.a} groups, and every group has the same number, ${n.b}.`,
        asMany: n => `"${n.a} times" means taking the same number, ${n.b}, again and again until you have it ${n.a} times.`,
        share: n => `Look: ${n.t} is everything there is, and it is split into ${n.a} equal parts.`,
        group: n => `Look: ${n.t} is everything there is, and we want to know how many groups of ${n.b} fit in it.`,
        add: n => `Look: we start from ${n.x} and there are ${n.y} more, just once. The answer is more than ${n.x}.`,
        sub: n => `Look: ${n.x} is the bigger number, and we want to know what is left without the ${n.y}.`,
        timesMinus: n => `Two things happen: first there are ${n.a} equal groups, and then ${n.c} are taken away.`,
        timesPlus: n => `Two things count here: ${n.a} equal groups, and ${n.c} more.`,
        addShare: n => `Two things happen: first everything is put together, and then it is split into ${n.a} equal parts.`,
        subShare: n => `Two things happen: first ${n.y} are taken away, and then the rest is split into ${n.a} equal parts.`,
        sumTimes: n => `First see how many there are in each part. Then remember that there are ${n.a} equal parts.`,
        sharePlus: n => `Two things happen: first ${n.t} is split into ${n.a} equal parts, and then one part gets ${n.c} more.`,
        shareMinus: n => `Two things happen: first ${n.t} is split into ${n.a} equal parts, and then ${n.c} are taken from one part.`
      }
    },
    es: {
      storyOf: (i, n) => `Historia ${i} de ${n}`, pauseIt: 'Pausa', hint: 'Ayúdame con esta', next: 'Siguiente historia', finish: 'Terminar',
      storyReady: 'Cuando tú quieras', storyReadyText: 'Lee cada historia con calma. Aquí nadie cuenta el tiempo.', storyGo: '¡Cuéntame una historia!',
      storyPaused: 'Un descanso', storyPausedText: 'Descansa todo lo que quieras. Tu historia te espera aquí.', storyResume: 'Seguir', storyLeave: 'Dejarlo aquí',
      typeAnswer: 'Tu respuesta', delKey: 'Borrar', okKey: 'Enviar respuesta',
      storyYes: ['¡Sí!', '¡Muy bien!', '¡Cruac! ¡Sí!', '¡Eso es!'], together: '¡Conseguido!', thinking: 'A ver...',
      then: ' y luego ', drawing: 'Un dibujo de la historia',
      whichOne: '¿Qué operación encaja con la historia?', lookTogether: 'Vamos a mirar la historia despacio.',
      youDid: (v, calc) => `${v} es lo que sale con ${calc}.`,
      halfway: v => `${v} está bien para la primera parte. ¡En la historia pasa algo más!`,
      thatFits: '¡Esa encaja! Ahora resuélvela.', nowThis: 'Bien. Ahora, la segunda parte.', itWas: v => `Es ${v}. Volverá a salir otro día.`, itWasPlain: v => `Es ${v}.`,
      thisFits: 'Esta es la que encaja. Tócala.',
      clue: {
        times: n => `Fíjate: hay ${n.a} grupos y en todos hay la misma cantidad, ${n.b}.`,
        asMany: n => `«${n.a} veces» quiere decir que la misma cantidad, ${n.b}, se repite ${n.a} veces.`,
        share: n => `Fíjate: ${n.t} es todo lo que hay, y se reparte en ${n.a} partes iguales.`,
        group: n => `Fíjate: ${n.t} es todo lo que hay, y queremos saber cuántos grupos de ${n.b} salen.`,
        add: n => `Fíjate: partimos de ${n.x} y hay ${n.y} más, una sola vez. La respuesta es mayor que ${n.x}.`,
        sub: n => `Fíjate: ${n.x} es el número mayor, y queremos saber cuánto queda sin los otros ${n.y}.`,
        timesMinus: n => `Aquí pasan dos cosas: primero hay ${n.a} grupos iguales y después se quitan ${n.c}.`,
        timesPlus: n => `Aquí cuentan dos cosas: ${n.a} grupos iguales y ${n.c} más.`,
        addShare: n => `Aquí pasan dos cosas: primero se junta todo y después se reparte en ${n.a} partes iguales.`,
        subShare: n => `Aquí pasan dos cosas: primero se quitan ${n.y} y después el resto se reparte en ${n.a} partes iguales.`,
        sumTimes: n => `Primero mira cuánto hay en cada parte. Después recuerda que hay ${n.a} partes iguales.`,
        sharePlus: n => `Aquí pasan dos cosas: primero ${n.t} se reparte en ${n.a} partes iguales y después a una parte se le añaden ${n.c}.`,
        shareMinus: n => `Aquí pasan dos cosas: primero ${n.t} se reparte en ${n.a} partes iguales y después a una parte se le quitan ${n.c}.`
      }
    }
  });
  const any = list => list[Math.floor(Math.random() * list.length)];

  /* ---------- drawing the story ---------- */
  function drawBars(rows) {
    const W = 320, BAR = 34, units = Math.max(...rows.map(r => r.parts.reduce((sum, p) => sum + p.w, 0)));
    let y = 2, svg = '';
    const bracket = (x2, top, up, text) => { // a line under or over a whole row, with its number
      const a = up ? top + 24 : top + 2, b = up ? top + 18 : top + 8;
      return `<path d="M2 ${a} V${b} H${x2} V${a}" class="line"/><text x="${(2 + x2) / 2}" y="${up ? top + 13 : top + 25}" class="all">${text}</text>`;
    };
    rows.forEach(row => {
      const wide = row.parts.reduce((sum, p) => sum + p.w, 0) / units * (W - 4);
      if (row.all != null) { svg += bracket(2 + wide, y, true, row.all); y += 28; }
      let x = 2;
      row.parts.forEach(p => {
        const w = p.w / units * (W - 4);
        if (!p.gap) svg += `<rect x="${x + 1}" y="${y}" width="${w - 2}" height="${BAR}" rx="7" class="${p.off ? 'off' : p.text === '?' ? 'ask' : 'bit'}"/>`;
        svg += `<text x="${x + w / 2}" y="${y + 23}">${p.text}</text>`; x += w;
      });
      y += BAR + 4;
      if (row.below != null) { svg += bracket(2 + wide, y, false, row.below); y += 32; }
      y += 4;
    });
    return `<svg class="bars" viewBox="0 0 ${W} ${y}" role="img" aria-label="${T().drawing}">${svg}</svg>`;
  }
  /* A calculation in one line: "3 × 8, then − 4" */
  const inWords = steps => steps.map(([x, sign, y], i) => i ? `${T().then}${sign} ${y}` : `${x} ${sign} ${y}`).join('');
  const solvedLine = s => `${s.x} ${s.sign} ${s.y} = ${s.r}`;

  const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'go'];
  let live = null;

  /* Plays one round in the screen `host` and shows it.
       stories  from Stories.choose()
       ready    () => ({ title, text, go }), the words of the first card, when not the usual ones
       onDone   ({ answers, news, feathers })
                answers  [{ story, how }], how = 'first', 'helped' or 'shown'
                missed   multiplications missed with the calculation in view; news: those that reached a new stage
       onLeave  the player chose to stop; every story finished so far is already kept */
  function play(host, { stories, ready, onDone, onLeave }) {
    const answers = [], news = [], missed = [], before = MP.feathers();
    // phase: ask · choose: which calculation fits · solve: working it out · told: finished, waiting for a tap
    let pos = 0, phase = 'ask', resting = 'start', input = '', cards = [], done = [], note = null, how = 'first', earned = 0;

    host.className = 'screen type stories';
    host.innerHTML = `
      <div class="play-main">
        <div class="slots" aria-hidden="true"></div>
        <div class="qmeta"><span class="qcount"></span><button class="pause"></button></div>
        ${UI.perch()}
        <div class="story"><p class="chapter"></p><span class="pic" aria-hidden="true"></span><p class="told"></p><p class="asked"></p></div>
        <div class="help" aria-live="polite"></div>
        <div class="answer"></div>
      </div>
      <div class="side">
        <div class="pad">${KEYS.map(k => `<button class="key ${k.length > 1 ? k : ''}" data-k="${k}">${k === 'del' ? '⌫' : k === 'go' ? '✓' : k}</button>`).join('')}</div>
        <button class="ghost hint"></button>
        <div class="cards"></div>
        <button class="cta next"></button>
      </div>
      <div class="rest"><h2></h2><p></p><button class="cta"></button><button class="ghost"></button></div>`;
    const el = sel => host.querySelector(sel);
    const now = () => stories[pos];
    const lines = () => Stories.workOut(Stories.steps(now()));

    /* ---------- drawing: everything is drawn again from what is known, in the current language ---------- */
    function paint() {
      const t = T(), story = now(), words = Stories.tell(story, lang());
      host.dataset.phase = phase; host.classList.toggle('resting', !!resting);
      el('.slots').innerHTML = stories.map((_, i) => `<span class="slot ${i < answers.length ? 'done' : i === pos ? 'now' : ''}">${feather(COLORS[i % COLORS.length])}</span>`).join('');
      el('.qcount').textContent = resting ? '' : t.storyOf(pos + 1, stories.length);
      el('.pause').textContent = t.pauseIt;
      const card = resting === 'pause' ? { title: t.storyPaused, text: t.storyPausedText, go: t.storyResume } : { title: t.storyReady, text: t.storyReadyText, go: t.storyGo, ...(ready && ready()) };
      el('.rest h2').textContent = card.title; el('.rest p').textContent = card.text;
      el('.rest .cta').textContent = card.go; el('.rest .ghost').textContent = t.storyLeave;
      el('.pic').textContent = story.icon;
      el('.chapter').textContent = Stories.chapter(story, lang());
      el('.told').textContent = words.story;
      el('.asked').textContent = phase === 'told' ? words.answer : words.question;
      el('.asked').classList.toggle('good', phase === 'told');
      el('.hint').textContent = t.hint;
      el('.next').textContent = pos < stories.length - 1 ? t.next : t.finish;
      el('.answer').setAttribute('aria-label', t.typeAnswer);
      el('.del').setAttribute('aria-label', t.delKey); el('.go').setAttribute('aria-label', t.okKey);
      paintHelp(); paintAnswer();
      el('.cards').innerHTML = cards.map((c, i) => `<button class="calc ${c.out ? 'dim' : ''} ${c.glow ? 'glow' : ''}" data-i="${i}" ${c.out ? 'disabled' : ''}>${inWords(c.steps)}</button>`).join('');
    }
    function paintHelp() {
      const t = T(), story = now(), helping = phase === 'choose' || phase === 'solve';
      const work = phase === 'ask' ? [] : lines(), known = work.slice(0, phase === 'told' ? work.length : done.length);
      el('.help').innerHTML = [
        helping || (phase === 'told' && how !== 'first') ? drawBars(Stories.KINDS[story.kind].bars(story.n)) : '',
        note ? `<p class="note">${note()}</p>` : '',
        phase === 'choose' || !work.length ? '' : `<div class="work">${known.map(s => `<b>${solvedLine(s)}</b>`).join('')}${phase === 'solve' ? `<b>${work[done.length].x} ${work[done.length].sign} ${work[done.length].y} =</b>` : ''}</div>`
      ].join('');
    }
    function paintAnswer() {
      el('.answer').textContent = input || '?';
      el('.answer').classList.toggle('filled', !!input);
      el('.go').disabled = !input;
    }

    /* ---------- resting ---------- */
    function pause() { if (resting) return; resting = 'pause'; say(host, ''); paint(); el('.rest .cta').focus({ preventScroll: true }); }
    function resume() {
      if (resting === 'start') { UI.wake(); sfx.start(); }
      resting = null; paint(); animate(el('.story'), 'in');
    }
    function leave() { live = null; onLeave(); }

    /* ---------- the first answer ---------- */
    const table = () => Stories.fact(now()); // the multiplication inside, as [a, b]
    const isTable = step => step.sign === '×' || step.sign === '÷';
    // with a division, b was the number to find
    function record(step, typed, right) {
      if (!table() || !isTable(step)) return;
      const fact = MP.record(...table(), typed, right, step.sign === '÷');
      if (right) earned++; else missed.push(fact.key);
      if (fact.isNew) news.push(fact.key);
    }
    function firstAnswer(given) {
      const work = lines(), right = work[work.length - 1].r;
      if (given === right) { record(work.find(isTable) || work[0], true, true); finish(); return; }
      const first = work.length > 1 && given === work[0].r, slip = Stories.wrongCalcs(now()).find(s => Stories.result(s) === given);
      getHelp(first ? () => T().halfway(given) : slip ? () => T().youDid(given, inWords(slip)) : () => T().lookTogether);
    }

    /* ---------- help: first which calculation, then working it out ---------- */
    function getHelp(why) {
      const wrong = MP.shuffle(Stories.wrongCalcs(now())).slice(0, 2);
      how = 'helped'; phase = 'choose'; input = '';
      cards = MP.shuffle([{ steps: Stories.steps(now()), fits: true }, ...wrong.map(steps => ({ steps }))]);
      note = () => `${why ? why() + ' ' : ''}${T().whichOne}`;
      say(host, T().thinking, 1400); sfx.wobble(); paint();
      host.scrollIntoView({ block: 'start' });
    }
    function pick(card) {
      if (phase !== 'choose' || card.out) return;
      if (card.fits) {
        phase = 'solve'; cards = []; done = []; note = () => T().thatFits;
        sfx.chirp(); cheer(host); paint(); return;
      }
      card.out = true;
      const { kind, n } = now(), last = cards.filter(c => !c.out).length === 1;
      if (last) cards.find(c => c.fits).glow = true;
      note = () => T().clue[kind](n) + (last ? ' ' + T().thisFits : '');
      sfx.wobble(); paint();
    }
    function solveStep(given) {
      const work = lines(), step = work[done.length], right = given === step.r;
      record(step, false, right);
      if (!right) how = 'shown';
      done.push(step); input = '';
      const again = isTable(step);
      const told = () => right ? '' : again ? T().itWas(step.r) : T().itWasPlain(step.r);
      if (done.length === work.length) { finish(right ? null : told); return; }
      note = () => right ? T().nowThis : `${told()} ${T().nowThis}`;
      if (right) { sfx.chirp(); cheer(host); } else sfx.key();
      paint();
    }

    /* ---------- the end of a story ---------- */
    function finish(words) {
      const story = now();
      MP.addFeathers(Math.max(0, (how === 'shown' ? FEATHERS_SHOWN : FEATHERS) - earned));
      if (how !== 'shown') Stories.solved(story);
      answers.push({ story, how });
      phase = 'told'; input = ''; note = words || null; cards = [];
      sfx.chirp(); cheer(host); say(host, how === 'first' ? any(T().storyYes) : T().together, 1800);
      paint(); el('.next').focus({ preventScroll: true });
      el('.next').scrollIntoView({ block: 'nearest' });
    }
    function next() {
      if (phase !== 'told') return;
      if (++pos === stories.length) {
        live = null;
        Stories.roundDone(answers.filter(x => x.how === 'first').length, answers.length);
        onDone({ answers, news, missed: [...new Set(missed)], feathers: MP.feathers() - before });
        return;
      }
      phase = 'ask'; how = 'first'; note = null; cards = []; done = []; earned = 0;
      sfx.key(); say(host, ''); paint(); animate(el('.story'), 'in'); window.scrollTo(0, 0);
    }

    function press(k) {
      if (resting || (phase !== 'ask' && phase !== 'solve')) return;
      if (k === 'go') { if (input) (phase === 'ask' ? firstAnswer : solveStep)(parseInt(input, 10)); return; }
      if (k === 'del') input = input.slice(0, -1);
      else if (input.length < 3) input = (input === '0' ? '' : input) + k;
      sfx.key(); paintAnswer();
    }

    /* ---------- wiring ---------- */
    el('.pause').onclick = pause;
    el('.rest .cta').onclick = resume;
    el('.rest .ghost').onclick = leave;
    el('.hint').onclick = () => getHelp();
    el('.next').onclick = next;
    el('.cards').onclick = e => { const b = e.target.closest('.calc'); if (b) pick(cards[b.dataset.i]); };
    const pad = el('.pad');
    pad.onpointerdown = e => { const b = e.target.closest('.key'); if (!b || b.disabled) return; e.preventDefault(); flash(b); press(b.dataset.k); };
    pad.onclick = e => { if (e.detail !== 0) return; const b = e.target.closest('.key'); if (b) press(b.dataset.k); };
    pad.oncontextmenu = e => e.preventDefault();

    live = { pause, paint, type: k => { if (resting || (phase !== 'ask' && phase !== 'solve')) return false; flash(el(`[data-k="${k}"]`)); press(k); return true; } };
    paint(); UI.show(host.id); el('.rest .cta').focus({ preventScroll: true });
  }

  function flash(key) { key.classList.add('pressed'); setTimeout(() => key.classList.remove('pressed'), 90); }
  document.addEventListener('keydown', e => {
    if (!live || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.repeat) { if (e.key === 'Enter') e.preventDefault(); return; } // a held key must not skip the next story
    const on = e.target.closest && e.target.closest('button, a');
    if (on && on.offsetParent && e.key === 'Enter' && !on.matches('.key')) return; // unless it was just hidden
    const k = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'del' : e.key === 'Enter' ? 'go' : null;
    if (k && live.type(k)) e.preventDefault();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && live) live.pause(); });
  UI.onLang(() => { if (live) live.paint(); });

  /* Drops the round being played, if any. Every story finished is already kept. */
  function stop() { live = null; }

  return { play, stop, solvedLine };
})();
