/* Pepa's Stories on its own page: start, rounds of five stories, results and the storybook. */
(() => {
  const { $, T, icon, label, say, cheer, perch, feather } = UI;
  const MP = MathProgress;
  const ROUND = 5;

  UI.addTexts({
    en: {
      title: "Pepa's Stories", heading: "Pepa's Stories", hello: 'Shall we read one?',
      intro: 'Every little story hides a calculation. Read it, find it and work it out. Take all the time you like.',
      start: 'Play', again: 'More stories', back: 'Back to start', journey: "Pepa's journey", collection: 'My parrots', allGames: 'All the games',
      book: 'My storybook', pages: (n, all) => `${n} of ${all} pages`, bookText: 'Every story you solve adds a page to the book, with help or without.', bookFull: 'The whole book is yours!', page: 'Page found', noPage: 'Page still to find',
      done: 'Five stories read!', cheer: n => n === ROUND ? 'All by yourself! Wow!' : n >= 3 ? 'Great reading!' : 'Good thinking!',
      solved: n => `${n} solved`, earned: n => `+${n} feathers`, newPages: n => `${n} new ${n === 1 ? 'page' : 'pages'} in your storybook`,
      yourStories: 'Your stories', withHelp: 'with a little help', newParrots: 'Now flying with you', newChicks: 'New chicks', lookAgain: 'Coming back soon'
    },
    es: {
      title: 'Los problemas de Pepa', heading: 'Los problemas de Pepa', hello: '¿Leemos una?',
      intro: 'Cada historia esconde una operación. Léela, descúbrela y resuélvela. Tómate todo el tiempo que quieras.',
      start: 'Jugar', again: 'Más historias', back: 'Volver al inicio', journey: 'El viaje de Pepa', collection: 'Mis loros', allGames: 'Todos los juegos',
      book: 'Mi libro de historias', pages: (n, all) => `${n} de ${all} páginas`, bookText: 'Cada historia que resuelves añade una página al libro, con ayuda o sin ella.', bookFull: '¡Ya tienes el libro entero!', page: 'Página encontrada', noPage: 'Página por encontrar',
      done: '¡Cinco historias leídas!', cheer: n => n === ROUND ? '¡Todas sin ayuda! ¡Hala!' : n >= 3 ? '¡Qué bien lees!' : '¡Bien pensado!',
      solved: n => `${n} ${n === 1 ? 'resuelta' : 'resueltas'}`, earned: n => `+${n} plumas`, newPages: n => n === 1 ? 'Una página nueva en tu libro' : `${n} páginas nuevas en tu libro`,
      yourStories: 'Tus historias', withHelp: 'con un poco de ayuda', newParrots: 'Ahora vuelan contigo', newChicks: 'Pollitos nuevos', lookAgain: 'Volverán pronto'
    }
  });

  UI.build(`
    <section class="screen on" id="home">
      ${perch('big')}
      <div class="hero">
        <h1 data-t="heading"></h1>
        <p data-t="intro"></p>
        <button class="cta" id="startBtn" data-t="start"></button>
        <button class="dare" id="bookBtn"></button>
        <a class="ghost" href="../journey/index.html" data-t="journey"></a>
        <a class="ghost" href="../journey/index.html#parrots" data-t="collection"></a>
        <a class="ghost" href="../index.html" data-t="allGames"></a>
      </div>
    </section>
    <section class="screen" id="play"></section>
    <section class="screen" id="results"></section>
    <section class="screen" id="book"></section>`);

  const pages = () => Object.keys(Stories.load().book).length;
  let view = null; // what the results show, so they can be drawn again in the other language

  function paintHome() { $('bookBtn').textContent = `📖 ${T().book}: ${T().pages(pages(), Stories.STORIES.length)}`; }
  function goHome() { paintHome(); UI.show('home'); setTimeout(() => cheer($('home'), false), 100); }

  function newRound() {
    const had = pages();
    StoryRound.play($('play'), {
      stories: Stories.choose(ROUND), onLeave: goHome,
      onDone: result => {
        view = { ...result, newPages: pages() - had };
        paintResults(); UI.show('results');
        UI.sfx.finish(); UI.featherShower(30); cheer($('results'));
      }
    });
  }

  function paintResults() {
    const t = T(), { answers, news, missed, feathers, newPages } = view, lang = document.documentElement.lang;
    const facts = Object.fromEntries(MP.collection().map(f => [f.key, f]));
    const flown = news.filter(k => facts[k].stage === MP.PARROT), hatched = news.filter(k => !flown.includes(k));
    const birds = (title, keys, pic) => keys.length ? `<h2>${title}</h2><div class="newborn">${keys.map(k => `<span>${icon(pic)}${label(k)}</span>`).join('')}</div>` : '';
    $('results').innerHTML = `${perch()}
      <div class="res-title">${t.done}</div>
      <div class="bigstats">
        <div class="stat"><b>${answers.filter(x => x.how !== 'shown').length}/${answers.length}</b><small>${t.solved('').trim()}</small></div>
        <div class="stat"><b class="won">${feather('#FF5FA2')}+${feathers}</b><small>${t.earned('').replace('+', '').trim()}</small></div>
      </div>
      ${newPages ? `<div class="best">📖 ${t.newPages(newPages)}</div>` : ''}
      ${birds(t.newParrots, flown, 'flyer')}${birds(t.newChicks, hatched, 'chick')}
      <h2>${t.yourStories}</h2>
      <ul class="tales">${answers.map(({ story, how }) => `<li><span class="pic" aria-hidden="true">${story.icon}</span>
        <span>${Stories.tell(story, lang).answer}${how === 'first' ? '' : ` <small>${t.withHelp}</small>`}<b>${Stories.workOut(Stories.steps(story)).map(StoryRound.solvedLine).join('<br>')}</b></span></li>`).join('')}</ul>
      ${missed.length ? `<h2>${t.lookAgain}</h2><div class="tricky">${missed.map(k => { const [a, b] = MP.parse(k); return `<span class="chip">${a} × ${b} = ${a * b}</span>`; }).join('')}</div>` : ''}
      <div class="actions"><button class="cta" data-act="again">${t.again}</button><button class="dare" data-act="book">${t.book}</button><button class="ghost" data-act="home">${t.back}</button></div>`;
    say($('results'), t.cheer(answers.filter(x => x.how === 'first').length), 0);
  }

  function paintBook() {
    const t = T(), { book } = Stories.load(), n = pages(), all = Stories.STORIES.length;
    $('book').innerHTML = `<div class="res-title">${t.book}</div>
      <p class="compare">${n === all ? t.bookFull : t.pages(n, all)}</p>
      <div class="meter"><i style="width:${n / all * 100}%"></i></div>
      <p class="compare">${t.bookText}</p>
      <ul class="pages">${Stories.STORIES.map(s => book[s.id] ? `<li class="found" role="img" aria-label="${t.page}">${s.icon}</li>` : `<li role="img" aria-label="${t.noPage}">?</li>`).join('')}</ul>
      <div class="actions"><button class="cta" data-act="again">${n ? t.again : t.start}</button><button class="ghost" data-act="home">${t.back}</button></div>`;
  }

  const ACTIONS = { again: newRound, home: goHome, book: () => { paintBook(); UI.show('book'); } };
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) ACTIONS[b.dataset.act](); });
  $('startBtn').onclick = newRound;
  $('bookBtn').onclick = ACTIONS.book;
  UI.onLang(() => { paintHome(); if (UI.showing('results')) paintResults(); if (UI.showing('book')) paintBook(); });
  UI.applyLang();
  setTimeout(() => { if (UI.showing('home')) { cheer($('home'), false); say($('home'), T().hello, 2200); } }, 400);
})();
