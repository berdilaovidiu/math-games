/*
 * A times tables game on its own page: start screen, rounds of ten, results and past rounds.
 * The games differ only in what they pass to QuickGame.start().
 */
window.QuickGame = (() => {
  const { $, T, fmt, icon, label, say, cheer } = UI;
  const MP = MathProgress;
  const ROUND = 10;

  UI.addTexts({
    en: {
      start: 'Play', harder: 'Harder: type the number', nowType: 'Now try typing them', nowTap: 'Play with the eggs', news: { type: 'New parrots flying', tap: 'New chicks' }, seeProgress: 'See my progress', collection: 'My parrots', journey: "Pepa's journey", back: 'Back to start', again: 'Play again',
      correct: 'correct', pace: 'usual speed', fastest: 'fastest', paceNote: "The warm-up and the odd slow answer don't count.",
      yourAnswers: 'Your answers', roundsSoFar: 'Rounds so far', legendCorrect: 'Correct answers', legendPace: 'Seconds per answer', toPractise: 'Coming back soon',
      reset: 'Clear all progress',
      lastLine: (sc, t, n) => `Last round: ${sc}/10 · ${t} per answer · ${n} round${n > 1 ? 's' : ''} played`,
      done: 'Round complete!', lastRound: 'Your last round', lookFar: 'Look how far you flew!',
      cheer: s => s === 10 ? 'All ten! Wow!' : s >= 8 ? 'Super flying!' : s >= 5 ? 'Nice work!' : 'Good practice!',
      first: 'Your first round! Play again whenever you like.',
      better: list => `Compared with last round: ${list.join(' and ')}!`, more: d => `${d} more correct`, faster: t => `${t} faster per answer`,
      steady: 'Every round makes them easier to remember.',
      played: n => `${n} round${n > 1 ? 's' : ''} played so far.`,
      dare: t => `Speed challenge: beat my best, ${t}`, newBest: t => `New personal best: ${t}!`, bestStays: t => `Your best is still ${t}. Try again any time!`,
      itIs: v => `it's ${v}`, nothingDue: 'Nothing to repeat. Well done!',
      chartAlt: 'Correct answers and seconds per answer for recent rounds',
      confirmReset: 'Clear the rounds of every game, all your parrots, Pepa\'s journey with its decorations and Curry and Sara\'s whole family?', yesReset: 'Yes, clear it', noReset: 'No, keep it'
    },
    es: {
      start: 'Jugar', harder: 'Más difícil: escribe el número', nowType: 'Ahora prueba a escribirlos', nowTap: 'Jugar con los huevos', news: { type: 'Loros nuevos volando', tap: 'Pollitos nuevos' }, seeProgress: 'Ver mi progreso', collection: 'Mis loros', journey: 'El viaje de Pepa', back: 'Volver al inicio', again: 'Jugar otra vez',
      correct: 'aciertos', pace: 'velocidad habitual', fastest: 'la más rápida', paceNote: 'El calentamiento y alguna respuesta lenta no cuentan.',
      yourAnswers: 'Tus respuestas', roundsSoFar: 'Tus rondas', legendCorrect: 'Aciertos', legendPace: 'Segundos por respuesta', toPractise: 'Volverán pronto',
      reset: 'Borrar todo el progreso',
      lastLine: (sc, t, n) => `Última ronda: ${sc}/10 · ${t} por respuesta · ${n} ronda${n > 1 ? 's' : ''} jugada${n > 1 ? 's' : ''}`,
      done: '¡Ronda terminada!', lastRound: 'Tu última ronda', lookFar: '¡Mira cuánto has volado!',
      cheer: s => s === 10 ? '¡Las diez! ¡Hala!' : s >= 8 ? '¡Vuelas genial!' : s >= 5 ? '¡Buen trabajo!' : '¡Buena práctica!',
      first: '¡Tu primera ronda! Juega otra vez cuando quieras.',
      better: list => `Comparado con la ronda anterior: ¡${list.join(' y ')}!`, more: d => `${d} acierto${d > 1 ? 's' : ''} más`, faster: t => `${t} menos por respuesta`,
      steady: 'Con cada ronda te será más fácil recordarlas.',
      played: n => `Llevas ${n} ronda${n > 1 ? 's' : ''} jugada${n > 1 ? 's' : ''}.`,
      dare: t => `Reto de velocidad: supera tu récord, ${t}`, newBest: t => `¡Nuevo récord personal: ${t}!`, bestStays: t => `Tu récord sigue en ${t}. ¡Prueba otra vez cuando quieras!`,
      itIs: v => `es ${v}`, nothingDue: 'Nada que repetir. ¡Muy bien!',
      chartAlt: 'Aciertos y segundos por respuesta de las últimas rondas',
      confirmReset: '¿Borrar las rondas de todos los juegos, todos tus loros, el viaje de Pepa con sus adornos y toda la familia de Curry y Sara?', yesReset: 'Sí, borrar', noReset: 'No, guardar'
    }
  });

  const SCREENS = `
    <section class="screen on" id="home">
      ${UI.perch('big')}
      <div class="hero">
        <h1 data-t="heading"></h1>
        <p data-t="intro"></p>
        <button class="cta" id="startBtn" data-t="start"></button>
        <button class="dare" id="harderBtn" data-t="harder" hidden></button>
        <button class="dare" id="dareBtn" hidden></button>
        <div class="lastline" id="lastLine"></div>
        <a class="ghost" href="../journey/index.html" data-t="journey"></a>
        <a class="ghost" href="../journey/index.html#parrots" data-t="collection"></a>
        <button class="ghost" id="historyBtn" data-t="seeProgress" hidden></button>
        <a class="ghost" href="../index.html" data-home data-t="allGames"></a>
      </div>
    </section>
    <section class="screen" id="play"></section>
    <section class="screen" id="results">
      ${UI.perch()}
      <div class="res-title" id="resTitle"></div>
      <div class="stars" id="stars" aria-hidden="true"><span>⭐</span><span>⭐</span><span>⭐</span></div>
      <div class="bigstats">
        <div class="stat"><b id="resScore"></b><small data-t="correct"></small></div>
        <div class="stat"><b id="resPace"></b><small data-t="pace"></small></div>
        <div class="stat"><b id="resFast"></b><small data-t="fastest"></small></div>
      </div>
      <div class="statnote" data-t="paceNote"></div>
      <div class="best" id="best"></div>
      <div class="compare" id="compare"></div>
      <div id="newsBlock"><h2 id="newsTitle"></h2><div class="newborn" id="news"></div></div>
      <h2 data-t="yourAnswers"></h2>
      <ul class="review" id="review"></ul>
      <h2 data-t="roundsSoFar"></h2>
      <div class="chartwrap" id="chart"></div>
      <div class="legend"><span><i style="background:var(--orchid)"></i><span data-t="legendCorrect"></span></span><span><i style="background:var(--mango)"></i><span data-t="legendPace"></span></span></div>
      <h2 data-t="toPractise"></h2>
      <div class="tricky" id="tricky"></div>
      <div class="actions">
        <button class="cta" id="againBtn" data-t="again"></button>
        <button class="dare" id="switchBtn" hidden></button>
        <button class="dare" id="dareAgainBtn" hidden></button>
        <button class="ghost" id="homeBtn" data-t="back"></button>
        <button class="ghost" id="resetBtn" data-t="reset"></button>
      </div>
    </section>`;
  const RESET = `<dialog class="ask" id="resetAsk" aria-labelledby="resetAskText">
      <p id="resetAskText" data-t="confirmReset"></p>
      <div class="actions"><button class="cta" id="resetNo" data-t="noReset"></button><button class="ghost" id="resetYes" data-t="yesReset"></button></div>
    </dialog>`;

  /* kind: 'type' or 'tap'. storeKey: where its rounds are kept. fresh: facts per round still in the egg.
     missing: asks for a missing number, by tapping or, as the harder step, by typing. */
  function start({ kind: firstKind, storeKey, fresh = 0, missing = false, texts }) {
    UI.addTexts(texts);
    UI.build(SCREENS);
    document.body.insertAdjacentHTML('beforeend', RESET);

    /* ---------- rounds: kept in this browser only. What the player knows is in progress.js ---------- */
    let sessions = [];
    try { const s = JSON.parse(localStorage.getItem(storeKey)); if (s && Array.isArray(s.sessions)) sessions = s.sessions; } catch (e) {}
    const last = () => sessions[sessions.length - 1];
    // typing takes longer than tapping, so a round is only compared with others of its kind
    const kindOf = s => s.kind || firstKind;
    const ofKind = kind => sessions.filter(s => kindOf(s) === kind);

    /* ---------- home ---------- */
    function paintDare(id, best) { $(id).hidden = best == null; $(id).textContent = T().dare(fmt(best)); }
    function paintHome() {
      const s = last(), best = Round.best(ofKind(firstKind));
      $('lastLine').textContent = s ? T().lastLine(s.score, fmt(Round.speed(s)), sessions.length) : '';
      $('historyBtn').hidden = !s;
      $('harderBtn').hidden = !missing;
      paintDare('dareBtn', missing ? null : best); // with two ways to play, the challenge waits in the results
    }
    function goHome() { Round.stop(); paintHome(); UI.show('home'); setTimeout(() => cheer($('home'), false), 100); }

    /* ---------- a round ---------- */
    function newRound(kind, dare) {
      const facts = missing ? MP.pickMissing(ROUND) : MP.pick(ROUND, fresh);
      Round.play($('play'), { kind, missing, facts, onLeave: UI.toStart, onDone: result => finish(kind, result, dare) });
    }
    function finish(kind, { answers, score, news }, dare) {
      const past = ofKind(kind), prev = past[past.length - 1], before = Round.best(past);
      const s = { ...(missing && { kind, missing }), date: new Date().toISOString(), score, items: answers.map(x => [x.a, x.b, x.given, x.ms]) };
      sessions = [...sessions, s].slice(-300);
      try { localStorage.setItem(storeKey, JSON.stringify({ sessions })); } catch (e) {}
      if (storeKey === MP.TYPED_KEY) MP.roundRecorded(s.date);
      const isBest = before != null && Round.counts(s) && Round.speed(s) < before;
      view = { s, prev, news, fresh: true, best: isBest ? 'new' : dare ? 'stays' : '', bestTime: isBest ? Round.speed(s) : before };
      UI.show('results'); UI.sfx.finish(); UI.featherShower(score >= 8 ? 50 : 24); cheer($('results'));
      paintResults(); lightStars(400);
    }

    /* ---------- results ---------- */
    let view = null; // what the results screen shows, so it can be drawn again in the other language
    const starCount = score => score >= 9 ? 3 : score >= 7 ? 2 : 1; // never about speed
    function lightStars(delay) {
      [...$('stars').children].forEach((el, i) => { el.classList.remove('lit'); setTimeout(() => el.classList.toggle('lit', i < starCount(view.s.score)), delay && delay + i * 300); });
    }
    // only what went better: a slower or harder round is still a good round
    function compared({ s, prev }) {
      if (!prev) return T().first;
      const better = [], saved = Round.speed(prev) - Round.speed(s);
      if (s.score > prev.score) better.push(T().more(s.score - prev.score));
      if (Round.speed(s) != null && saved >= 100) better.push(T().faster(fmt(saved)));
      return better.length ? T().better(better) : T().steady;
    }
    function paintResults() {
      const t = T(), { s, news } = view, kind = kindOf(s), rounds = ofKind(kind);
      paintHome(); paintDare('dareAgainBtn', Round.best(rounds));
      $('switchBtn').hidden = !missing; $('switchBtn').textContent = kind === 'tap' ? t.nowType : t.nowTap;
      $('resScore').textContent = s.score + '/10';
      $('resPace').textContent = fmt(Round.speed(s));
      $('resFast').textContent = fmt(Round.fastest(s));
      $('resTitle').textContent = view.fresh ? t.done : t.lastRound;
      say($('results'), view.fresh ? t.cheer(s.score) : t.lookFar, 0);
      $('best').textContent = view.best === 'new' ? t.newBest(fmt(view.bestTime)) : view.best === 'stays' ? t.bestStays(fmt(view.bestTime)) : '';
      $('compare').textContent = view.fresh ? compared(view) : t.played(rounds.length);
      $('newsBlock').hidden = !news.length;
      $('newsTitle').textContent = t.news[kind];
      $('news').innerHTML = news.map(k => `<span>${icon(kind === 'type' ? 'flyer' : 'chick')}${label(k)}</span>`).join('');
      $('review').innerHTML = s.items.map(([a, b, given, ms]) => {
        const right = Round.isRight(s, [a, b, given]);
        return `<li class="${right ? '' : 'miss'}">
          <span><span class="eq">${missing ? `${a} × <u>${given}</u> = ${a * b}` : `${a} × ${b} = ${given}`}</span>${right ? '' : `<span class="fix">${t.itIs(missing ? b : a * b)}</span>`}</span>
          <span class="t">${right ? '✓' : '✗'} ${ms == null ? '' : fmt(ms)}</span>
        </li>`;
      }).join('');
      $('chart').innerHTML = roundChart(rounds.map(x => ({ score: x.score, speed: Round.speed(x) })), t.chartAlt);
      const due = missing ? MP.gapKeys() : MP.dueKeys();
      $('tricky').innerHTML = due.length
        ? due.slice(0, 8).map(k => { const [a, b] = MP.parse(k); return `<span class="chip">${a} × ${b} = ${a * b}</span>`; }).join('')
        : `<span class="muted">${t.nothingDue}</span>`;
    }

    /* ---------- wiring ---------- */
    const shown = () => kindOf(view.s);
    $('startBtn').onclick = () => newRound(firstKind);
    $('harderBtn').onclick = () => newRound('type');
    $('againBtn').onclick = () => newRound(shown());
    $('switchBtn').onclick = () => newRound(shown() === 'tap' ? 'type' : 'tap');
    $('dareBtn').onclick = () => newRound(firstKind, true);
    $('dareAgainBtn').onclick = () => newRound(shown(), true);
    $('homeBtn').onclick = UI.toStart;
    $('historyBtn').onclick = () => { view = { s: last(), news: [], best: '' }; UI.show('results'); paintResults(); lightStars(0); };
    $('resetBtn').onclick = () => $('resetAsk').showModal();
    $('resetNo').onclick = () => $('resetAsk').close();
    $('resetYes').onclick = () => { $('resetAsk').close(); sessions = []; MP.clearAll(); UI.toStart(); };

    UI.onLang(() => { paintHome(); if (UI.showing('results')) paintResults(); });
    UI.applyLang();
    UI.startScreen(['home'], goHome);
    setTimeout(() => { if (UI.showing('home')) { cheer($('home'), false); say($('home'), T().hello, 2200); } }, 400);
  }

  return { start };
})();
