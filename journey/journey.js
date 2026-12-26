/*
 * Pepa's journey: 45 parrots are lost on nine islands and she brings them home.
 *
 * An expedition is six short stops of three branches of eight questions, or two of three stories. It is not tied to a day:
 * a player who stops anywhere, even in the middle of a stop, finds it waiting. When every parrot of an island
 * flies, its storm challenge opens; beating it brings them home and opens the next island.
 * Nothing is ever lost, and no speed is measured or shown here.
 */
(() => {
  const { $, T, icon, label, say, cheer, perch, feather, animate } = UI;
  const MP = MathProgress;
  const { ISLANDS, PARROTS, ITEMS, drawParrot, drawItem } = JourneyData;
  const BRANCHES = 3, PER_BRANCH = 8, STORIES_PER_BRANCH = 3;           // a longer or shorter expedition: change these
  const STORM = 10, STORM_PASS = 8;
  const STORM_GIFT = 25, TRIP_GIFT = 20;        // feathers

  /* The stops of an expedition, in order. Eggs, where the answer is recognised, take turns with typing,
     where it has to be remembered, and one stop is for word problems. To add a game, teach Round a new kind and add a stop for it.
       focus   which multiplications of the current island it is for
       hard    how many of the ones she misses it brings back
       then    what changes in the last branch, once she knows enough multiplications for it */
  const isNew = f => f.stage === MP.EGG || f.due > 0;               // needs the eggs first
  const isKnown = f => f.stage > MP.EGG && f.due <= 1;              // recognised, so ready to be typed
  const STOPS = [
    { id: 'nest', kind: 'tap', focus: isNew, hard: 2 },
    { id: 'type', kind: 'type', focus: f => isKnown(f) && !ready(f), hard: 1 },
    { id: 'missing', kind: 'tap', missing: true, focus: isNew, hard: 2, then: { kind: 'type', focus: isKnown } },
    { id: 'stories', kind: 'story', focus: f => isKnown(f) && !ready(f), branches: 2 },
    { id: 'tricky', kind: 'tap', focus: isNew, hard: 5 },
    { id: 'calm', kind: 'type', focus: f => isKnown(f) && !ready(f), hard: 2 } // or the storm, when it is open
  ];

  /* ---------- what is saved ---------- */
  const NEW_TALLY = () => ({ asked: 0, right: 0, feathers: 0, news: [], missed: [] });
  let state = { welcomed: false, done: {}, retry: {}, trip: { n: 1, stop: 0, branch: 0, tally: NEW_TALLY(), resting: false }, items: {} };
  // done: { table: date }  retry: { table: [keys missed in a lost storm] }  items: { id: { x, y, away } }
  function load() { try { const s = JSON.parse(localStorage.getItem(MP.JOURNEY_KEY)); if (s && s.trip) state = { ...state, ...s }; } catch (e) {} }
  function save() { try { localStorage.setItem(MP.JOURNEY_KEY, JSON.stringify(state)); } catch (e) {} }
  load();

  /* ---------- what follows from it ---------- */
  const facts = () => Object.fromEntries(MP.collection().map(f => [f.key, f]));
  const ready = f => f.stage === MP.PARROT && !f.due;
  const isDone = island => !!state.done[island.table];
  const OPEN = ISLANDS.filter(i => i.open);
  const reached = island => island.open && OPEN.slice(0, OPEN.indexOf(island)).every(isDone);
  const current = () => OPEN.find(i => !isDone(i)) || null;
  const stormOpen = island => {
    const all = facts();
    return reached(island) && !isDone(island) && [...island.keys, ...(state.retry[island.table] || [])].every(k => ready(all[k]));
  };
  const spent = () => ITEMS.filter(i => state.items[i.id]).reduce((sum, i) => sum + i.price, 0);
  const purse = () => MP.feathers() - spent();
  const atHome = key => !!state.done[PARROTS[key].table];
  const homeCount = () => Object.keys(PARROTS).filter(atHome).length;

  /* ---------- choosing questions ---------- */
  let lastAsked = []; // so two branches in a row are not the same
  function branchFacts(stop) {
    const all = facts(), island = current(), chosen = new Set();
    const add = (keys, max) => { for (const k of keys) { if (max <= 0 || chosen.size >= PER_BRANCH) return; if (!chosen.has(k)) { chosen.add(k); max--; } } };
    const rested = keys => [...keys].sort((x, y) => lastAsked.includes(x) - lastAsked.includes(y));
    const suits = k => stop.kind === 'tap' || all[k].stage > MP.EGG; // never ask to type what was not even recognised yet
    if (stop.missing) add(rested(MP.gapKeys().filter(suits)), 3);
    if (island) add(rested(MP.shuffle(island.keys.filter(k => stop.focus(all[k])))), 4);
    if (island) add(rested(MP.shuffle((state.retry[island.table] || []).filter(k => stop.focus(all[k])))), 3);
    add(rested(MP.hardest().filter(suits).filter(k => stop.kind === 'tap' || all[k].due <= 1)), stop.hard);
    const everything = MP.shuffle(Object.keys(all));
    if (island) add(rested(everything.filter(k => suits(k) && MP.parse(k).includes(island.table))), 2);
    add(rested(everything.filter(suits)), PER_BRANCH);
    add(rested(everything), PER_BRANCH);
    lastAsked = [...chosen];
    return MP.toPairs(chosen);
  }
  // the island's hardest ones, then the hardest from anywhere she has been
  function stormFacts(island) {
    const all = facts(), hard = MP.hardest(), byMiss = keys => MP.shuffle([...keys]).sort((x, y) => (all[y].miss || 0) - (all[x].miss || 0));
    const known = Object.keys(all).filter(k => all[k].stage > MP.EGG);
    const chosen = new Set(byMiss(island.keys).slice(0, 6));
    for (const k of [...hard.filter(k => known.includes(k)), ...byMiss(island.keys), ...MP.shuffle(known), ...MP.shuffle(Object.keys(all))]) { if (chosen.size >= STORM) break; chosen.add(k); }
    return MP.toPairs(chosen);
  }

  /* ---------- drawings ---------- */
  const HILL = { 1: '#4CBF7A', 2: '#35C4A0', 5: '#8CC63F', 3: '#4CBF7A', 4: '#35C4A0', 9: '#8CC63F', 6: '#4CBF7A', 8: '#35C4A0', 7: '#8CC63F' };
  const PALM = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 40 C-4 24 0 12 4 0" stroke="#A8714A" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#2A8A5A"><path d="M4 0 C-8 -14 -26 -10 -32 4 C-18 0 -8 0 4 0Z"/><path d="M4 0 C16 -16 34 -10 38 6 C24 0 14 -2 4 0Z"/><path d="M4 0 C-12 0 -22 12 -22 24 C-14 14 -6 6 4 0Z"/><path d="M4 0 C20 0 28 14 26 26 C20 14 12 6 4 0Z"/></g></g>`;
  // what stands on each island tells its number: one palm, two peaks, a five-armed starfish
  const SIGHTS = {
    1: PALM(50, 22, .85),
    2: '<path d="M22 60 L38 24 L52 50 L66 18 L84 60Z" fill="#8E7CC3"/><path d="M38 24 L32 38 L39 34 L45 38Z M66 18 L58.5 35 L66 30 L73 35Z" fill="#fff"/>',
    5: `${PALM(76, 34, .5)}<path d="M44 22 L50 38 L67 39 L54 50 L58 66 L44 57 L30 66 L34 50 L21 39 L38 38Z" fill="#FF8A4C" stroke="#E0662A" stroke-width="3" stroke-linejoin="round"/><g fill="#FFD9B8"><circle cx="44" cy="46" r="3"/><circle cx="44" cy="34" r="2"/><circle cx="55" cy="43" r="2"/><circle cx="33" cy="43" r="2"/><circle cx="37" cy="56" r="2"/><circle cx="51" cy="56" r="2"/></g>`
  };
  const FLAG = '<path d="M86 62 V30" stroke="#8A5A3B" stroke-width="3" stroke-linecap="round"/><path d="M86 30 L68 37 L86 45Z" fill="#FF5FA2"/>';
  const CLOUD = '<g fill="#fff"><ellipse cx="50" cy="62" rx="40" ry="16"/><circle cx="34" cy="50" r="16"/><circle cx="56" cy="42" r="20"/><circle cx="72" cy="54" r="13"/></g><g fill="#DCE6F5"><ellipse cx="50" cy="70" rx="32" ry="7"/></g>';
  const drawIsle = (island, extra = '') => `<svg class="isle ${isDone(island) ? '' : 'pale'}" viewBox="0 0 100 90" aria-hidden="true">
      <ellipse cx="50" cy="74" rx="48" ry="14" fill="#fff" opacity=".5"/><ellipse cx="50" cy="70" rx="43" ry="13" fill="#FFE3A3"/>
      <path d="M14 68 C20 50 38 46 50 48 C64 44 82 52 87 68 C70 76 30 76 14 68Z" fill="${HILL[island.table]}"/>${SIGHTS[island.table] || ''}${isDone(island) ? FLAG : ''}${extra}</svg>`;
  const HOME_ISLE = `<svg viewBox="0 0 100 90" aria-hidden="true"><ellipse cx="50" cy="74" rx="48" ry="14" fill="#fff" opacity=".5"/><ellipse cx="50" cy="70" rx="43" ry="13" fill="#FFE3A3"/><path d="M12 68 C20 46 80 46 88 68 C70 77 30 77 12 68Z" fill="#4CBF7A"/><path d="M50 66 V34" stroke="#8A5A3B" stroke-width="9"/><g fill="#2A8A5A"><circle cx="34" cy="30" r="15"/><circle cx="66" cy="30" r="15"/><circle cx="50" cy="19" r="17"/></g><path d="M38 40 h24 v16 h-24Z" fill="#FFD97A"/><path d="M33 42 L50 27 L67 42Z" fill="#FF5FA2"/><circle cx="50" cy="48" r="5" fill="#5A3520"/></svg>`;
  const HOUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12 L12 6 L19 12 M7 11 V18 H17 V11" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const EGG_PIC = f => icon(f.due ? 'crackIcon' : 'eggIcon');
  const picture = f => f.stage === MP.PARROT || atHome(f.key) ? drawParrot(f.key) : f.stage === MP.CHICK ? icon('chick') : EGG_PIC(f);
  const purseTag = () => `<span class="purse">${feather('#FF5FA2')}${T().feathers(purse())}</span>`;
  const sums = keys => keys.map(k => { const [a, b] = MP.parse(k); return `<span class="chip">${a} × ${b} = ${a * b}</span>`; }).join('');
  const button = (cls, act, words, more = '') => `<button class="${cls}" data-act="${act}" ${more}>${words}</button>`;

  /* ---------- screens ---------- */
  UI.build(['welcome', 'map', 'island', 'play', 'landing', 'parrots', 'home'].map(id => `<section class="screen" id="${id}"></section>`).join(''));
  document.body.insertAdjacentHTML('beforeend', '<dialog class="ask" id="ask"></dialog>');
  // another game sent the player here just to see the parrots, so the way back is to that game
  let visiting = location.hash === '#parrots' && UI.cameFrom.startsWith(UI.HOME) && ![UI.HOME, UI.HOME + 'index.html'].includes(UI.cameFrom);
  let view = { id: 'map' }; // what is on the screen, so it can be drawn again in the other language
  const PAINT = {};
  function paint() { if (view.id !== 'play') PAINT[view.id](); }
  function open(id, more = {}) {
    view = { id, ...more };
    document.body.classList.toggle('stormy', !!more.stormy);
    paint(); UI.show(id);
  }

  PAINT.welcome = () => {
    const t = T(), flying = MP.collection().filter(f => f.stage === MP.PARROT).length, f = purse();
    $('welcome').innerHTML = `${perch('big')}<div class="hero"><h1 data-t="journeyTitle">${t.journeyTitle}</h1>
      <h2>${t.welcomeTitle}</h2><p>${t.welcomeText}</p>${f || flying ? `<p>${t.welcomeBack(flying, f)}</p>` : ''}${button('cta', 'begin', t.welcomeGo)}</div>`;
  };

  /* ---------- map ---------- */
  const PLACES = { home: [16, 80], 1: [44, 77], 2: [72, 80], 5: [87, 54], 3: [62, 49], 4: [38, 52], 9: [14, 45], 6: [27, 19], 8: [54, 18], 7: [82, 19] };
  PAINT.map = () => {
    const t = T(), all = facts(), here = current(), route = ['home', ...ISLANDS.map(i => i.table)].map(p => PLACES[p]);
    const path = route.map(([x, y], i) => {
      if (!i) return `M${x * 4} ${y * 3}`;
      const [px, py] = route[i - 1];
      return `Q${(px + x) * 2 + (py - y) * .9} ${(py + y) * 1.5 + (x - px) * .5} ${x * 4} ${y * 3}`;
    }).join(' ');
    const spots = ISLANDS.map(island => {
      const [x, y] = PLACES[island.table], n = island.table, can = reached(island);
      const flying = island.keys.filter(k => ready(all[k])).length;
      const tag = isDone(island) ? `<span class="tag done">${t.allHome}</span>` : can ? `<span class="tag">${t.flyingOf(flying, island.keys.length)}</span>` : '';
      const name = !island.open ? t.islandLocked(n) : can ? t.island(n) : t.islandWaiting(n);
      return `<button class="spot" style="left:${x}%;top:${y}%" data-act="island" data-table="${n}" aria-label="${name}" ${can ? '' : 'disabled'}>
        ${island.open ? drawIsle(island, can ? '' : `<g transform="translate(20 22) scale(.7)" opacity=".85">${CLOUD}</g>`) : `<svg viewBox="0 0 100 100" aria-hidden="true">${CLOUD}</svg>`}
        ${island === here ? icon('parrot', '', '0 0 140 180').replace('<svg', '<svg class="here"') : ''}${tag}</button>`;
    }).join('');
    const { trip } = state, stop = stopNow();
    $('map').innerHTML = `
      <div class="res-title">${t.journeyTitle}</div>
      <div class="bar">${purseTag()}<span class="purse">${t.homeCount(homeCount())}</span></div>
      <div class="map"><svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
          <rect width="400" height="300" fill="#8ADCF0"/><path d="M0 210 Q100 180 200 214 T400 204 V300 H0Z" fill="#6FCDE8"/><path d="M0 96 Q120 70 220 100 T400 84 V0 H0Z" fill="#A5E6F5"/>
          <path d="${path}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="1 11" stroke-linecap="round"/>
          <g stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"><path d="M112 128 q6 -6 12 0 q6 6 12 0 M296 196 q6 -6 12 0 q6 6 12 0 M196 268 q6 -6 12 0 q6 6 12 0"/></g></svg>
        <button class="spot home-spot" style="left:${PLACES.home[0]}%;top:${PLACES.home[1]}%" data-act="home" aria-label="${t.homeIsland}">${HOME_ISLE}<span class="tag">${t.homeIsland}</span>${here ? '' : icon('parrot', '', '0 0 140 180').replace('<svg', '<svg class="here"')}</button>
        ${spots}</div>
      <div class="trip">${trip.resting ? `
        <h2>${t.tripDone}</h2><p>${t.tripDoneText}</p>${button('cta', 'home', t.decorate)}${button('ghost', 'another', t.another)}` : `
        <h2>${t.expedition(trip.n)}</h2><p>${t.stopOf(trip.stop + 1, STOPS.length)}: ${t.stops[stop][0]}</p>${dots()}
        ${button('cta', 'fly', trip.branch ? t.carryOn : trip.stop ? t.nextStop : t.setOff)}`}</div>
      <div class="links">
        ${button('', 'parrots', drawParrot('7x7') + t.parrots)}${button('', 'home', HOME_ISLE + t.homeIsland)}
      </div>
      <a class="ghost" href="../index.html" data-home>${t.allGames}</a>`;
  };
  function dots() {
    const { stop, resting } = state.trip;
    return `<ol class="stops" aria-hidden="true">${STOPS.map((_, i) => `<li class="${resting || i < stop ? 'done' : i === stop ? 'now' : ''}">${resting || i < stop ? '✓' : i + 1}</li>`).join('')}</ol>`;
  }

  /* ---------- one island ---------- */
  function parrotCells(keys, all) {
    const t = T();
    return keys.map(k => {
      const f = all[k], home = atHome(k), seen = home || f.stage === MP.PARROT, p = PARROTS[k];
      const words = home ? t.isHome : t.stage[f.stage];
      return `<li><button class="${seen && p.rare ? 'rare' : ''}" data-act="parrot" data-key="${k}" aria-label="${label(k)}, ${seen ? p.name + ', ' : ''}${words}${f.due ? ', ' + t.due : ''}">
        ${home ? `<span class="mark">${HOUSE}</span>` : ''}${picture(f)}${seen ? p.name : t.unknown}<small>${label(k)}</small></button></li>`;
    }).join('');
  }
  PAINT.island = () => {
    const t = T(), all = facts(), island = ISLANDS.find(i => i.table === view.table), n = island.table, done = isDone(island);
    const flying = island.keys.filter(k => ready(all[k])).length, stuck = (state.retry[n] || []).some(k => !ready(all[k]));
    $('island').innerHTML = `
      <div class="res-title">${t.island(n)}</div><div class="isle-big">${drawIsle(island)}</div>
      ${done ? `<p class="lead">${t.islandDone}</p>` : `<p class="lead">${t.flyingOf(flying, island.keys.length)}</p><div class="meter"><i style="width:${flying / island.keys.length * 100}%"></i></div>`}
      <ul class="flock">${parrotCells(island.keys, all)}</ul>
      ${done ? '' : stormOpen(island)
        ? `<div class="trip"><svg class="stormcloud" viewBox="0 0 100 90" aria-hidden="true">${CLOUD}<path d="M52 66 L40 82 H50 L44 90" fill="none" stroke="#FFB627" stroke-width="4"/></svg><h2>${t.stormReady}</h2><p>${t.stormReadyText}</p>${button('cta', 'storm', t.faceStorm)}</div>`
        : `<p class="lead">${flying === island.keys.length && stuck ? t.stormRetry : t.stormNotYet} ${t.practiseHere}</p>`}
      <div class="actions">${button(stormOpen(island) || done ? 'ghost' : 'cta', 'map', t.map)}</div>`;
  };

  /* ---------- playing ---------- */
  // the last stop is the storm of the current island when it is open
  function stopNow() {
    const id = STOPS[state.trip.stop].id;
    return id === 'calm' && !state.trip.branch && current() && stormOpen(current()) ? 'storm' : id;
  }
  const backToMap = UI.toStart;
  function fly() {
    const { trip } = state;
    if (trip.resting) { trip.resting = false; save(); }
    if (stopNow() === 'storm') { storm(current(), true); return; }
    const before = MP.feathers();
    let stop = STOPS[trip.stop];
    const harder = !!stop.then && trip.branch === BRANCHES - 1 && Object.values(facts()).filter(isKnown).length >= PER_BRANCH;
    if (harder) stop = { ...stop, ...stop.then };
    const branches = stop.branches || BRANCHES;
    const words = () => {
      const [name, how] = T().stops[stop.id];
      return trip.branch ? { title: T().branch(Math.min(trip.branch + 1, branches), branches), text: harder ? T().branchHarder : T().branchText, go: T().carryOn }
        : { title: name, text: how, go: T().fly };
    };
    // right: answers that were right in the end. missed: multiplications to look at again
    const branchDone = ({ asked, right, news, missed }) => {
      const y = trip.tally;
      y.asked += asked; y.right += right; y.feathers += MP.feathers() - before;
      y.news = [...new Set([...y.news, ...news])];
      y.missed = [...new Set([...y.missed, ...missed])];
      trip.branch++;
      if (trip.branch < branches) { save(); fly(); return; }
      land(stop.id);
    };
    view = { id: 'play' }; document.body.classList.remove('stormy');
    if (stop.kind === 'story') {
      const island = current(), all = facts();
      StoryRound.play($('play'), {
        stories: Stories.choose(STORIES_PER_BRANCH, island ? island.keys.filter(k => stop.focus(all[k])) : []), onLeave: backToMap, ready: words,
        onDone: ({ answers, news, missed }) => branchDone({ asked: answers.length, right: answers.filter(x => x.how !== 'shown').length, news, missed })
      });
      return;
    }
    Round.play($('play'), {
      kind: stop.kind, missing: stop.missing, facts: branchFacts(stop), timed: false, onLeave: backToMap, ready: words,
      onDone: ({ answers, news }) => branchDone({
        asked: answers.length, right: answers.filter(x => x.correct).length, news,
        missed: answers.filter(x => !x.correct).map(x => MP.factKey(x.a, x.b))
      })
    });
  }
  /* Ends a stop. The feathers of the last one include the gift for the whole expedition. */
  function land(id, more = {}) {
    const { trip } = state, tally = trip.tally, last = trip.stop === STOPS.length - 1;
    trip.branch = 0; trip.tally = NEW_TALLY();
    if (last) { trip.stop = 0; trip.n++; trip.resting = true; MP.addFeathers(TRIP_GIFT); } else trip.stop++;
    save();
    arrive({ stop: id, tally, last, trip: true, ...more });
  }
  function arrive(more) {
    open('landing', more);
    UI.sfx.finish(); UI.featherShower(more.last || more.won ? 60 : 24); cheer($('landing'));
  }

  function storm(island, onTrip) {
    const before = MP.feathers(), { table } = island;
    view = { id: 'play' }; document.body.classList.add('stormy');
    Round.play($('play'), {
      kind: 'type', facts: stormFacts(island), timed: false, onLeave: backToMap,
      ready: () => ({ title: T().stops.storm[0], text: T().stops.storm[1], go: T().faceStorm }),
      onDone: ({ answers, score, news }) => {
        const won = score >= STORM_PASS, missed = answers.filter(x => !x.correct).map(x => MP.factKey(x.a, x.b));
        if (won) { state.done[table] = new Date().toISOString(); delete state.retry[table]; MP.addFeathers(STORM_GIFT); } else state.retry[table] = missed;
        const tally = { asked: STORM, right: score, feathers: MP.feathers() - before, news, missed };
        save();
        if (onTrip) { state.trip.tally = tally; land('storm', { won, table }); } else arrive({ stop: 'storm', tally, won, table });
      }
    });
  }

  /* ---------- after a stop ---------- */
  PAINT.landing = () => {
    const t = T(), { stop, tally, last, won, table, trip } = view, isStorm = stop === 'storm';
    const parrot = k => `<span>${drawParrot(k)}${PARROTS[k].name}<small>${label(k)}</small></span>`;
    const next = won && current(), flown = tally.news.filter(k => facts()[k].stage === MP.PARROT), hatched = tally.news.filter(k => !flown.includes(k));
    const title = isStorm ? (won ? t.stormWon : t.stormLost) : t.landed(t.stops[stop][0]);
    $('landing').innerHTML = `${perch()}
      <div class="res-title">${title}</div>
      <p class="lead">${isStorm ? (won ? t.stormWonText(table) : t.stormLostText(tally.right)) : t.landedText}</p>
      ${isStorm && won ? `<div class="isle-big">${drawIsle(ISLANDS.find(i => i.table === table))}</div><div class="met">${ISLANDS.find(i => i.table === table).keys.map(parrot).join('')}</div><p class="lead">${next ? t.nextOpen(next.table) : t.moreSoon}</p>` : ''}
      <div class="bar"><span class="purse">${t.rightCount(tally.right)}</span><span class="purse">${feather('#FF5FA2')}${t.earned(tally.feathers)}</span></div>
      ${flown.length && !won ? `<h2>${t.newParrots}</h2><div class="met">${flown.map(parrot).join('')}</div>` : ''}
      ${hatched.length ? `<h2>${t.newChicks}</h2><div class="met">${hatched.map(k => `<span>${icon('chick')}${label(k)}</span>`).join('')}</div>` : ''}
      ${tally.missed.length ? `<h2>${t.lookAgain}</h2><div class="tricky">${sums(tally.missed)}</div>` : tally.right === tally.asked ? `<p class="best">${t.allRight}</p>` : ''}
      ${last ? `<div class="trip"><h2>${t.tripDone}</h2>${dots()}<p>${t.bonus(TRIP_GIFT)}</p>${button('cta', 'home', t.decorate)}${button('ghost', 'map', t.map)}</div>`
        : `<div class="actions">${trip ? dots() + button('cta', 'fly', t.nextStop) : button('cta', 'map', t.map)}${trip ? button('ghost', 'map', t.map) : ''}</div>`}`;
    say($('landing'), last ? t.tripDone : won ? t.allHome : '', 0);
  };

  /* ---------- parrots ---------- */
  PAINT.parrots = () => {
    const t = T(), all = facts(), list = Object.values(all), count = fn => list.filter(fn).length;
    const groups = [[t.home, count(f => atHome(f.key))], [t.flying, count(f => f.stage === MP.PARROT && !atHome(f.key))], [t.chicks, count(f => f.stage === MP.CHICK && !atHome(f.key))], [t.eggs, count(f => f.stage === MP.EGG && !atHome(f.key))]];
    $('parrots').innerHTML = `<div class="res-title">${t.parrots}</div>
      <div class="bigstats">${groups.map(([word, n]) => `<div class="stat" style="min-width:84px"><b>${n}</b><small>${word}</small></div>`).join('')}</div>
      <p class="lead">${t.legend}</p>
      ${ISLANDS.map(i => `<h2 class="group">${t.island(i.table)}<span>${i.keys.filter(k => atHome(k) || all[k].stage === MP.PARROT).length}/${i.keys.length}</span></h2><ul class="flock">${parrotCells(i.keys, all)}</ul>`).join('')}
      <div class="actions">${visiting ? button('cta', 'game', t.backToGame) + button('ghost', 'map', t.journeyTitle) : button('cta', 'map', t.map)}</div>`;
  };
  function ask(html) { $('ask').innerHTML = html; $('ask').showModal(); }
  function showParrot(key) {
    const t = T(), f = facts()[key], p = PARROTS[key], [a, b] = MP.parse(key), seen = atHome(key) || f.stage === MP.PARROT;
    ask(`<div class="card-parrot">${picture(f)}<b>${seen ? p.name : t.unknown}</b>
      <div class="sum">${a} × ${b}${f.stage || seen ? ` = ${a * b}` : ''}</div>
      <p class="muted">${seen ? `${atHome(key) ? t.isHome : t.stage[f.stage]}${p.rare ? `. ${t.rare}` : ''}` : f.stage ? t.chickHint : t.hatchHint}${f.due ? ` (${t.due})` : ''}</p>
      </div><div class="actions">${button('cta', 'close', t.close)}</div>`);
  }

  /* ---------- home island ---------- */
  const SCENE = `<svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
      <rect width="400" height="300" fill="#BDEBFA"/><circle cx="346" cy="48" r="24" fill="#FFE27A"/>
      <g fill="#fff" opacity=".9"><ellipse cx="80" cy="50" rx="34" ry="11"/><circle cx="70" cy="42" r="12"/><circle cx="90" cy="40" r="15"/><ellipse cx="250" cy="34" rx="26" ry="8"/><circle cx="252" cy="27" r="11"/></g>
      <rect y="150" width="400" height="150" fill="#6FCDE8"/><path d="M0 172 q14 -8 28 0 t28 0 M320 166 q14 -8 28 0 t28 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
      <path d="M-10 262 C40 176 130 160 200 164 C290 158 372 184 412 258 V310 H-10Z" fill="#FFE3A3"/><path d="M20 236 C70 166 140 150 200 152 C280 148 344 172 382 232 C300 262 100 264 20 236Z" fill="#6CCB7F"/>
      <path d="M194 176 C200 130 190 110 196 74 H214 C212 110 214 134 222 176Z" fill="#8A5A3B"/><path d="M200 116 C170 104 150 104 128 92 M212 108 C240 98 256 96 280 82" stroke="#8A5A3B" stroke-width="7" fill="none" stroke-linecap="round"/>
      <g fill="#3FA868"><circle cx="150" cy="72" r="30"/><circle cx="256" cy="66" r="32"/><circle cx="204" cy="48" r="38"/></g><g fill="#4FBF79"><circle cx="172" cy="52" r="20"/><circle cx="236" cy="48" r="20"/><circle cx="204" cy="32" r="18"/></g></svg>`;
  // where the parrots that came home sit: the branches first, then the grass
  const PERCHES = [[33, 31], [69, 28], [43, 37], [58, 35], [51, 20], [40, 17], [62, 15], [29, 22], [71, 17], [17, 66], [28, 61], [72, 61], [83, 67], [38, 82], [62, 82], [24, 77], [76, 78], [50, 87], [12, 78], [88, 80], [33, 70], [67, 70], [45, 74], [56, 73]];
  let grabbed = null;
  PAINT.home = () => {
    const t = T(), have = purse(), birds = Object.keys(PARROTS).filter(atHome), placed = ITEMS.filter(i => state.items[i.id] && !state.items[i.id].away);
    $('home').innerHTML = `<div class="res-title">${t.homeIsland}</div>
      <div class="bar">${purseTag()}<span class="purse">${t.homeCount(birds.length)}</span></div>
      <div class="scene" id="scene">${SCENE}
        ${birds.slice(0, PERCHES.length).map((k, i) => `<span class="bird" style="left:${PERCHES[i][0]}%;top:${PERCHES[i][1]}%">${drawParrot(k)}</span>`).join('')}
        ${placed.map(i => `<button class="thing" data-id="${i.id}" style="left:${state.items[i.id].x}%;top:${state.items[i.id].y}%;width:${i.w}%" aria-label="${i[document.documentElement.lang]}">${drawItem(i)}</button>`).join('')}</div>
      <p class="lead">${placed.length ? t.sceneHint : birds.length ? '' : t.emptyHome}</p>
      <h2>${t.shop}</h2>
      <ul class="shop">${ITEMS.map(i => {
        const mine = state.items[i.id], can = !mine && have >= i.price;
        const words = mine ? (mine.away ? t.stored : t.owned) : can ? `${feather('#FF5FA2')}${i.price}` : `${feather('#C9A3D8')}${i.price} · ${t.missingFeathers(i.price - have)}`;
        return `<li><button class="${mine ? 'mine' : can ? 'can' : 'far'}" data-act="item" data-id="${i.id}" ${mine || can ? '' : 'disabled'}>${drawItem(i)}<b>${i[document.documentElement.lang]}</b><small>${words}</small></button></li>`;
      }).join('')}</ul>
      <div class="actions">${button('cta', 'map', t.map)}</div>`;
  };
  function pickItem(id) {
    const t = T(), item = ITEMS.find(i => i.id === id), mine = state.items[id];
    if (mine) { mine.away = !mine.away; save(); paint(); return; }
    ask(`<div class="pic">${drawItem(item)}</div><p>${t.buyAsk(item[document.documentElement.lang], item.price)}</p>
      <div class="actions">${button('cta', 'buy', t.buyYes, `data-id="${id}"`)}${button('ghost', 'close', t.buyNo)}</div>`);
  }
  function buy(id) {
    const { x, y, price } = ITEMS.find(i => i.id === id);
    $('ask').close(); load();
    if (state.items[id] || purse() < price) { paint(); return; }
    state.items[id] = { x, y }; save(); paint();
    UI.sfx.chirp(); $('scene').scrollIntoView({ block: 'center' });
    animate(document.querySelector(`.thing[data-id="${id}"] svg`), 'hop');
  }
  // moving things: drag them, or use the arrow keys
  function moveTo(el, x, y) {
    const spot = state.items[el.dataset.id], keep = v => Math.round(Math.max(3, Math.min(97, v)) * 10) / 10;
    spot.x = keep(x); spot.y = keep(y);
    el.style.left = spot.x + '%'; el.style.top = spot.y + '%';
  }
  $('home').addEventListener('pointerdown', e => {
    const el = e.target.closest('.thing'); if (!el) return;
    const { x, y } = state.items[el.dataset.id];
    grabbed = { el, x, y, fromX: e.clientX, fromY: e.clientY, box: $('scene').getBoundingClientRect() };
    el.setPointerCapture(e.pointerId); el.classList.add('held'); $('scene').append(el);
  });
  $('home').addEventListener('pointermove', e => {
    if (!grabbed) return;
    const { el, x, y, fromX, fromY, box } = grabbed;
    moveTo(el, x + (e.clientX - fromX) / box.width * 100, y + (e.clientY - fromY) / box.height * 100);
  });
  ['pointerup', 'pointercancel'].forEach(type => $('home').addEventListener(type, () => { if (!grabbed) return; grabbed.el.classList.remove('held'); grabbed = null; save(); }));
  $('home').addEventListener('keydown', e => {
    const el = e.target.closest('.thing'), step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (!el || !step) return;
    e.preventDefault();
    const { x, y } = state.items[el.dataset.id];
    moveTo(el, x + step[0], y + step[1]); save();
  });

  /* ---------- wiring ---------- */
  const ACTIONS = {
    begin: () => { state.welcomed = true; save(); backToMap(); },
    map: backToMap, parrots: () => open('parrots'), home: () => open('home'),
    fly, another: fly, game: () => UI.leaveTo(UI.cameFrom),
    island: el => open('island', { table: Number(el.dataset.table) }),
    storm: () => storm(ISLANDS.find(i => i.table === view.table), false),
    parrot: el => showParrot(el.dataset.key), item: el => pickItem(el.dataset.id), buy: el => buy(el.dataset.id), close: () => $('ask').close()
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el) ACTIONS[el.dataset.act](el); });

  UI.onLang(paint);
  const startId = () => state.welcomed ? 'map' : 'welcome';
  view = { id: location.hash === '#parrots' ? 'parrots' : startId() };
  UI.show(view.id);
  UI.applyLang();
  UI.startScreen(['map', 'welcome'], () => {
    Round.stop(); StoryRound.stop(); visiting = false;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search); // so a reload stays on the map
    open(startId());
  });
})();
