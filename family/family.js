/*
 * Curry and Sara's family: the nest is made, an egg is laid, and a chick grows up until it flies. Nine times.
 *
 * Each chick carries five multiplications (see README). `need` says how many right answers each one still wants
 * in the present chapter, and it is saved with every answer, so the player can stop anywhere.
 * Nothing is ever lost, and nobody in the nest minds waiting. Speed is measured quietly and only shown after a round, when the player asks for it.
 */
(() => {
  const { $, T, label } = UI;
  const MP = MathProgress, Art = FamilyArt;
  const FAMILY = 9, PER_ROUND = 8, BEDDING = 8;
  const TABLES = [2, 5, 3, 4, 9, 6, 8, 7]; // from the easiest to the hardest

  /* The chapters. skin: what is tapped. known: only asks multiplications recognised before. bird: who sits on the branch. */
  const STEPS = {
    nest: { kind: 'tap', skin: 'fluff', bird: () => curry() },
    egg: { kind: 'tap', skin: 'heart', bird: () => sara() },
    food: { kind: 'tap', missing: true, skin: 'apple', bird: () => curry() },
    feathers: { kind: 'type', known: true, bird: () => sara() },
    flight: { kind: 'type', known: true, bird: () => Art.chickArt(chick(), 'fledgling') },
    all: { kind: 'type', known: true, bird: () => Art.chickArt(any(state.chicks), 'grown') }
  };
  const LIFE = ['egg', 'food', 'feathers', 'flight', 'grown'];
  const LOOK = { food: 'baby', feathers: 'downy', flight: 'fledgling', grown: 'grown' };

  const NAMES = ['Kiwi', 'Coco', 'Nube', 'Pipo', 'Sol', 'Luna', 'Mango', 'Lima', 'Perla', 'Pistacho', 'Canela', 'Chispa', 'Menta', 'Trufa', 'Bolita', 'Miel', 'Cielo', 'Copito', 'Pepita', 'Galleta'];
  const any = list => list[Math.floor(Math.random() * list.length)];
  const safe = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  /* ---------- what is saved ---------- */
  // toys: { id: 'in' or 'away' }. seeds only grows. rounds: { date, kind, missing, score, items }, as in the other games.
  let state = { welcomed: false, bedding: 0, seeds: 0, toys: {}, chicks: [], rounds: [] };
  function load() { try { const s = JSON.parse(localStorage.getItem(MP.FAMILY_KEY)); if (s && Array.isArray(s.chicks)) state = { ...state, ...s }; } catch (e) {} }
  function save() { try { localStorage.setItem(MP.FAMILY_KEY, JSON.stringify(state)); } catch (e) {} }
  load();

  /* ---------- what follows from it ---------- */
  const facts = () => Object.fromEntries(MP.collection().map(f => [f.key, f]));
  const chick = () => state.chicks.find(c => c.step !== 'grown');
  const grown = () => state.chicks.filter(c => c.step === 'grown');
  const { curry, sara } = Art;
  const step = () => chick() ? chick().step : state.chicks.length ? 'all' : 'nest';
  const left = c => Object.values(c.need).reduce((sum, n) => sum + n, 0);
  const progress = () => { const c = chick(); return c ? [c.total - left(c), c.total] : [Math.min(state.bedding, BEDDING), BEDDING]; };
  const finished = () => step() !== 'all' && progress()[0] >= progress()[1];
  const purse = () => state.seeds - Art.TOYS.filter(t => state.toys[t.id]).reduce((sum, t) => sum + t.price, 0);
  const picture = (c, at = c.step) => at === 'egg' ? Art.egg(.3) : Art.chickArt(c, LOOK[at]);

  /* ---------- choosing multiplications ---------- */
  const home = key => TABLES.findIndex(t => MP.parse(key).includes(t));
  const isOne = key => key.startsWith('1x');
  function newEgg() {
    const all = facts(), used = new Set(state.chicks.flatMap(c => c.keys)), free = MP.shuffle(Object.keys(all).filter(k => !used.has(k)));
    const rest = free.filter(k => !isOne(k)), mastered = rest.filter(k => all[k].stage === MP.PARROT && !all[k].due);
    const toLearn = rest.filter(k => !mastered.includes(k)).sort((x, y) => all[y].due - all[x].due || home(x) - home(y));
    const keys = [...new Set([...toLearn.slice(0, 3), ...mastered.slice(0, 1), ...toLearn, ...mastered])].slice(0, 4).concat(free.filter(isOne).slice(0, 1));
    const known = keys.filter(k => all[k].stage > MP.EGG && !all[k].due);
    const c = { keys, step: 'egg', known: known.length, ...randomLooks() };
    setNeed(c, k => known.includes(k) ? 1 : 2);
    state.chicks.push(c);
  }
  function setNeed(c, howMany = () => 1) { c.need = Object.fromEntries(c.keys.map(k => [k, howMany(k)])); c.total = left(c); }
  const randomLooks = () => ({ sex: any(['male', 'female']), body: any(Object.keys(Art.BODIES)), pattern: any(Art.PATTERNS) });

  /* The ones the chick needs, a few to repeat, the ones of its siblings, and then others already known. */
  function roundFacts(id) {
    const all = facts(), c = chick(), chosen = new Set(), known = k => all[k].stage > MP.EGG;
    const add = (keys, max = PER_ROUND) => { for (const k of keys) { if (max <= 0 || chosen.size >= PER_ROUND) return; if (!chosen.has(k)) { chosen.add(k); max--; } } };
    const suits = k => !STEPS[id].known || known(k);
    if (c) add(c.keys.filter(k => c.need[k]));
    if (STEPS[id].missing) add(MP.gapKeys(), 2);
    add(MP.hardest().filter(suits), id === 'all' ? 4 : 2);
    add(MP.shuffle(state.chicks.filter(x => x !== c).flatMap(x => x.keys)).filter(suits), id === 'flight' ? 3 : 2);
    const others = MP.shuffle(Object.keys(all)).filter(suits), ofOne = others.filter(isOne);
    add(others.filter(k => known(k) && !isOne(k)));
    add(ofOne, 2);
    add(others.filter(k => !isOne(k)).sort((x, y) => home(x) - home(y))); // nothing learned yet: the easiest
    add(ofOne);
    return MP.toPairs(chosen);
  }

  /* ---------- drawings ---------- */
  const SEED = '<svg class="seed" viewBox="0 0 14 20" aria-hidden="true"><path d="M7 0 C14 7 14 15 7 20 C0 15 0 7 7 0Z" fill="#E8B84A"/><path d="M7 4 V16" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></svg>';
  const seedTag = () => `<span class="purse">${SEED}${T().seeds(purse())}</span>`;
  const sums = keys => `<div class="tricky">${keys.map(k => { const [a, b] = MP.parse(k); return `<span class="chip">${a} × ${b} = ${a * b}</span>`; }).join('')}</div>`;
  const button = (cls, act, words, more = '') => `<button class="${cls}" data-act="${act}" ${more}>${words}</button>`;
  const nameOf = c => safe(c.name || '');
  function cage() {
    const c = chick(), [done, total] = progress(), at = c && c.step;
    return Art.cage({
      curry: curry(), sara: sara(), saraInNest: at === 'egg' || at === 'food',
      nest: { bedding: c || state.chicks.length ? 1 : done / total, inside: at === 'egg' ? Art.egg(done / total) : at && at !== 'flight' ? picture(c) : '' },
      fledgling: at === 'flight' ? picture(c) : '', grown: grown().map(x => picture(x)), toys: Object.keys(state.toys).filter(id => state.toys[id] === 'in')
    });
  }

  /* ---------- screens ---------- */
  UI.build(['welcome', 'home', 'play', 'after', 'event', 'choose', 'album', 'toys'].map(id => `<section class="screen" id="${id}"></section>`).join(''));
  document.body.insertAdjacentHTML('beforeend', '<dialog class="ask" id="ask"></dialog>');
  let view = { id: 'home' }; // what is on the screen, so it can be drawn again in the other language
  const PAINT = {};
  function paint() { if (view.id !== 'play') PAINT[view.id](); }
  function open(id, more = {}) { view = { id, ...more }; paint(); UI.show(id); }

  PAINT.welcome = () => {
    const t = T(), bird = (art, name, who) => `<div>${Art.wrap(art)}${name}<small>${who}</small></div>`;
    $('welcome').innerHTML = `<div class="res-title">${t.title}</div>
      <p class="lead">${t.welcomeText}</p>
      <div class="pair">${bird(curry(), 'Curry', t.dad)}${bird(sara(), 'Sara', t.mum)}</div>
      <p class="lead">${t.whoText}</p>
      <div class="actions">${button('cta', 'begin', t.begin)}</div>`;
  };

  PAINT.home = () => {
    const t = T(), c = chick(), at = step(), [done, total] = progress(), nameless = c && c.step !== 'egg' && !c.name;
    const empty = at === 'all' && state.chicks.length < FAMILY, special = nameless || empty || finished();
    const words = nameless ? t.nameIt : empty ? t.emptyNest : finished() ? t.ready : { go: t.steps[at].go, title: t.steps[at].title(c ? nameOf(c) : ''), text: t.steps[at].text() };
    const life = c ? `<ol class="path" aria-hidden="true">${LIFE.map((s, i) => `<li class="${i < LIFE.indexOf(at) ? 'done' : s === at ? 'here' : ''}">${Art.wrap(picture(c, s), s === 'egg' ? '25 84 90 90' : undefined)}</li>`).join('')}</ol>` : '';
    $('home').innerHTML = `
      <button class="cage" data-act="chirp" aria-label="${t.cageLabel(grown().length)}">${cage()}</button>
      <div class="side"><div class="task"><h2>${words.title}</h2><p>${words.text}</p>${nameless ? '' : life}
        ${at === 'all' || special ? '' : `<div class="meter"><i style="width:${done / total * 100}%"></i></div><p class="count">${t.steps[at].count(done, total)}</p>`}
        ${button('cta', nameless ? 'choose' : empty ? 'nextEgg' : finished() ? 'look' : 'go', words.go)}</div>
      <div class="bar">${seedTag()}</div>
      <div class="links">${button('', 'album', Art.wrap(Art.chickArt({ body: 'sky', pattern: 'bars', sex: 'male' }, 'grown')) + t.album)}${button('', 'toys', Art.toyArt(Art.TOYS.find(x => x.id === 'swing')) + t.toys)}</div>
      <a class="ghost" href="../index.html" data-home>${t.allGames}</a></div>`;
  };

  /* ---------- playing ---------- */
  function play() {
    const id = step(), { kind, missing, skin, bird } = STEPS[id], c = chick();
    let earned = 0;
    Art.dress(bird(), skin);
    view = { id: 'play' };
    Round.play($('play'), {
      kind, missing, facts: roundFacts(id), onLeave: UI.toStart,
      ready: () => ({ title: T().steps[id].title(c && c.name || ''), // written as plain text, so it needs no escaping
        text: T().steps[id].how }),
      onAnswer: (key, correct) => {
        if (!correct) return;
        earned++; state.seeds++;
        if (id === 'nest') state.bedding++;
        else if (c && c.need[key]) c.need[key]--;
        save();
      },
      onDone: ({ answers, score }) => {
        const missed = [...new Set(answers.filter(x => !x.correct).map(x => MP.factKey(x.a, x.b)))];
        const round = { date: new Date().toISOString(), kind, missing: !!missing, score, items: answers.map(x => [x.a, x.b, x.given, x.ms]) };
        state.rounds = [...state.rounds, round].slice(-200); save();
        open('after', { step: id, score, asked: answers.length, earned, missed, round, speedOpen: false });
        UI.sfx.finish(); UI.featherShower(16);
      }
    });
  }

  /* Tapping, missing numbers and typing take different times, so a round is only compared with others of its kind. */
  function speedPanel(round) {
    const t = T(), alike = state.rounds.filter(x => x.kind === round.kind && x.missing === round.missing);
    const stat = (value, words) => `<div class="stat"><b>${UI.fmt(value)}</b><small>${words}</small></div>`;
    return `<div class="bigstats">${stat(Round.speed(round), t.pace)}${stat(Round.fastest(round), t.fastest)}</div><p class="statnote">${t.paceNote}</p>
      ${alike.length < 2 ? `<p class="lead">${t.speedFirst}</p>` : `<h2>${t.speedPast[round.missing ? 'missing' : round.kind]}</h2><div class="chartwrap">${roundChart(alike.map(x => ({ score: x.score, speed: Round.speed(x) })), t.chartAlt, PER_ROUND)}</div>
      <div class="legend"><span><i style="background:var(--orchid)"></i>${t.legendRight}</span><span><i style="background:var(--mango)"></i>${t.legendPace}</span></div>`}`;
  }

  PAINT.after = () => {
    const t = T(), { step: id, score, asked, earned, missed, round, speedOpen } = view, [done, total] = progress(), over = finished();
    $('after').innerHTML = `<div class="res-title">${t.roundDone}</div><p class="lead">${over ? t.ready.title : t.more[id]}</p>
      <button class="cage" data-act="chirp" aria-label="${t.cageLabel(grown().length)}">${cage()}</button>
      ${id === 'all' ? '' : `<div class="task"><div class="meter"><i style="width:${done / total * 100}%"></i></div><p class="count" style="margin:0">${t.steps[id].count(done, total)}</p></div>`}
      <div class="bar"><span class="purse">${t.right(score, asked)}</span><span class="purse">${SEED}${t.earned(earned)}</span></div>
      ${missed.length ? `<h2 style="text-align:center">${t.lookAgain}</h2>${sums(missed)}` : ''}
      <button class="dare" data-act="speed" aria-expanded="${speedOpen}" aria-controls="speed">${speedOpen ? t.speedHide : t.speedShow}</button>
      <div id="speed">${speedOpen ? speedPanel(round) : ''}</div>
      <div class="actions">${over ? button('cta', 'look', t.ready.go) : button('cta', 'go', t.carryOn)}${button('ghost', 'home', t.backHome)}</div>`;
  };

  /* ---------- a chapter ends ---------- */
  function look() {
    load();
    if (!finished()) { UI.toStart(); return; }
    const c = chick(), ended = step();
    if (!c) newEgg();
    else {
      c.step = LIFE[LIFE.indexOf(c.step) + 1];
      setNeed(c);
      if (c.step === 'food') c.hatched = new Date().toISOString();
    }
    save();
    happen(ended, c ? state.chicks.indexOf(c) : 0);
  }
  function happen(what, index) {
    open('event', { what, index, fact: Math.floor(Math.random() * 6) });
    UI.sfx.finish(); UI.sfx.chirp(.7); UI.featherShower(what === 'flight' ? 60 : 24);
  }
  PAINT.event = () => {
    const t = T(), { what, index, fact } = view, c = state.chicks[index], name = nameOf(c), list = t.facts[what];
    const n = grown().length;
    const [title, text, act, go] = {
      nest: [t.laid, t.laidText, 'home', t.carryOn],
      egg: [t.hatched, t.hatchedText, 'choose', t.meet],
      food: [t.opened(name), t.openedText, 'home', t.carryOn],
      feathers: [t.dressed(name), t.dressedText, 'home', t.carryOn],
      flight: [t.flew(name), t.flewText(n), n < FAMILY ? 'nextEgg' : 'home', n < FAMILY ? t.nextEgg : t.carryOn]
    }[what];
    $('event').innerHTML = `<div class="res-title">${title}</div><div class="big-pic ${what === 'flight' ? 'fly' : ''}">${what === 'nest' ? Art.wrap(Art.egg(.3), '20 80 100 100') : Art.wrap(picture(c))}</div>
      <p class="lead">${text}</p>${what === 'nest' ? sums(c.keys) + (c.known ? `<p class="best">${t.headStart(c.known)}</p>` : '') : ''}
      <div class="fact"><b>${t.didYouKnow}</b>${list[fact % list.length]}</div>
      <div class="actions">${button('cta', act, go)}${act === 'home' ? '' : button('ghost', 'home', t.backHome)}</div>`;
  };
  function nextEgg() {
    load();
    if (chick() || state.chicks.length >= FAMILY) { UI.toStart(); return; }
    newEgg(); save(); happen('nest', state.chicks.length - 1);
  }

  /* ---------- name and colours ---------- */
  function choose(index) {
    const { name = '', sex, body, pattern, step: at } = state.chicks[index];
    open('choose', { index, isNew: !name, at, draft: { name, sex, body, pattern } });
  }
  PAINT.choose = () => {
    const t = T(), { draft, isNew, at } = view;
    const picks = (field, values, inside, cls = '') => `<div class="picks" role="group">${values.map(v => `<button class="${cls}" data-act="pick" data-field="${field}" data-value="${v}" aria-pressed="${draft[field] === v}" ${inside(v)}</button>`).join('')}</div>`;
    const dot = (color, name) => `style="background:${color}" aria-label="${name}">`;
    $('choose').innerHTML = `<div class="res-title">${isNew ? t.chooseTitle : t.editTitle}</div>
      <div class="looks" id="looks"></div>
      <div class="choose"><h2><label for="nameBox">${t.name}</label></h2>
        <div class="namerow"><input id="nameBox" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${safe(draft.name)}"><button data-act="surprise" aria-label="${t.surprise}">🎲</button></div>
        <h2>${t.sexAsk}</h2>${picks('sex', ['female', 'male'], v => `>${t[v]}`)}
        <h2>${t.bodyAsk}</h2>${picks('body', Object.keys(Art.BODIES), v => dot(Art.BODIES[v][0], t.bodies[v]), 'dot')}
        <h2>${t.patternAsk}</h2>${picks('pattern', Art.PATTERNS, v => `>${t.patterns[v]}`)}
      </div>
      <div class="actions">${button('cta', 'keep', t.save, 'id="keepBtn"')}${isNew ? '' : button('ghost', 'album', t.album)}</div>`;
    $('nameBox').oninput = e => { draft.name = e.target.value; $('keepBtn').disabled = !draft.name.trim(); };
    $('nameBox').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
    $('keepBtn').disabled = !draft.name.trim();
    drawLooks();
  };
  function drawLooks() {
    const t = T(), { draft, at } = view;
    $('looks').innerHTML = `${at === 'grown' ? '' : `<span>${Art.wrap(picture(draft, at))}${t.nowLook}</span>`}<span>${Art.wrap(picture(draft, 'grown'))}${t.later}</span>`;
    document.querySelectorAll('#choose [data-field]').forEach(b => b.setAttribute('aria-pressed', String(draft[b.dataset.field] === b.dataset.value)));
  }
  function surprise() {
    const taken = state.chicks.map(c => c.name).concat(view.draft.name);
    Object.assign(view.draft, randomLooks(), { name: any(NAMES.filter(n => !taken.includes(n))) });
    $('nameBox').value = view.draft.name; $('keepBtn').disabled = false;
    drawLooks(); UI.sfx.chirp();
  }
  function keep() {
    const { index, draft, isNew } = view;
    load();
    Object.assign(state.chicks[index], draft, { name: draft.name.trim() });
    save(); UI.sfx.chirp();
    if (isNew) UI.toStart(); else open('album');
  }

  /* ---------- album ---------- */
  PAINT.album = () => {
    const t = T(), here = state.chicks.filter(c => c.name).length;
    const kid = i => {
      const c = state.chicks[i];
      if (!c || !c.name) return `<li><button disabled>${Art.wrap(Art.egg(0))}?<small>${c && c.step === 'egg' ? t.inEgg : c ? t.stage[c.step] : t.notYet}</small></button></li>`;
      return `<li>${button('', 'kid', `${Art.wrap(picture(c))}${nameOf(c)}<small>${t.stage[c.step]}</small>`, `data-index="${i}"`)}</li>`;
    };
    $('album').innerHTML = `<div class="res-title">${t.album}</div><p class="lead">${t.albumText(here)}</p>
      <div class="couple"><span>${Art.wrap(curry())}Curry</span><i aria-hidden="true">💛</i><span>${Art.wrap(sara())}Sara</span></div><div class="tree" aria-hidden="true"></div>
      <ul class="kids">${Array.from({ length: FAMILY }, (_, i) => kid(i)).join('')}</ul>
      <div class="actions">${button('cta', 'home', t.backHome)}</div>`;
  };
  function ask(html) { $('ask').innerHTML = html; $('ask').showModal(); }
  function kidCard(index) {
    const t = T(), c = state.chicks[index];
    const born = c.hatched ? new Date(c.hatched).toLocaleDateString(document.documentElement.lang, { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    ask(`<div class="card">${Art.wrap(picture(c))}<b>${nameOf(c)}</b><p class="muted">${t.stage[c.step]}${born ? `<br>🐣 ${born}` : ''}</p>${sums(c.keys)}</div>
      <div class="actions">${button('cta', 'close', t.close)}${button('ghost', 'edit', t.change, `data-index="${index}"`)}</div>`);
  }

  /* ---------- toys ---------- */
  PAINT.toys = () => {
    const t = T(), have = purse();
    $('toys').innerHTML = `<div class="res-title">${t.toysTitle}</div><div class="bar">${seedTag()}</div>
      <button class="cage" data-act="chirp" aria-label="${t.cageLabel(grown().length)}">${cage()}</button><p class="lead">${t.toysText}</p>
      <ul class="shop">${Art.TOYS.map(toy => {
        const mine = state.toys[toy.id], can = !mine && have >= toy.price;
        return `<li>${button(mine ? 'mine' : can ? 'can' : 'far', 'toy', `${Art.toyArt(toy)}<b>${t.toyNames[toy.id]}</b><small>${mine ? (mine === 'in' ? t.inCage : t.away) : `${SEED}${toy.price}${can ? '' : ` · ${t.missing(toy.price - have)}`}`}</small>`, `data-id="${toy.id}" ${mine || can ? '' : 'disabled'} ${mine ? `aria-pressed="${mine === 'in'}"` : ''}`)}</li>`;
      }).join('')}</ul><div class="actions">${button('cta', 'home', t.backHome)}</div>`;
  };
  function toy(id) {
    const t = T(), item = Art.TOYS.find(x => x.id === id), mine = state.toys[id];
    if (mine) { state.toys[id] = mine === 'in' ? 'away' : 'in'; save(); paint(); return; }
    ask(`${Art.toyArt(item).replace('<svg', '<svg style="height:110px;max-width:100%"')}<p>${t.buy(t.toyNames[id], item.price)}</p><div class="actions">${button('cta', 'buy', t.yes, `data-id="${id}"`)}${button('ghost', 'close', t.no)}</div>`);
  }
  function buy(id) {
    $('ask').close(); load();
    if (!state.toys[id] && purse() >= Art.TOYS.find(x => x.id === id).price) { state.toys[id] = 'in'; save(); UI.sfx.chirp(); }
    paint(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- wiring ---------- */
  const ACTIONS = {
    begin: () => { state.welcomed = true; save(); UI.toStart(); },
    home: UI.toStart, go: play, look, nextEgg, surprise, keep,
    choose: () => choose(state.chicks.indexOf(chick())),
    pick: el => { view.draft[el.dataset.field] = el.dataset.value; drawLooks(); },
    album: () => open('album'), kid: el => kidCard(Number(el.dataset.index)), edit: el => { $('ask').close(); choose(Number(el.dataset.index)); },
    toys: () => open('toys'), toy: el => toy(el.dataset.id), buy: el => buy(el.dataset.id), close: () => $('ask').close(),
    speed: () => { view.speedOpen = !view.speedOpen; paint(); document.querySelector('#after [data-act=speed]').focus({ preventScroll: true }); }, chirp: () => UI.sfx.chirp()
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el) ACTIONS[el.dataset.act](el); });

  UI.onLang(paint);
  const startId = () => state.welcomed ? 'home' : 'welcome';
  view = { id: startId() };
  UI.show(view.id);
  UI.applyLang();
  UI.startScreen(['home', 'welcome'], () => { Round.stop(); load(); open(startId()); });
})();
