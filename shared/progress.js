/*
 * What the player knows, shared by all the times tables games and kept in this browser only.
 *
 * Each multiplication is one egg. 3 × 7 and 7 × 3 are the same one, so there are 45.
 *   stage 0  egg     not learned yet
 *   stage 1  chick   recognised among several answers (Pepa's Nest)
 *   stage 2  parrot  typed from memory (Parrot Times)
 * A stage is never lost. A miss sets `due`, the number of right answers the fact still needs,
 * in any game. While a fact is due it keeps coming back and cannot reach a new stage.
 *
 * Speeds and rounds are not shared: tapping is faster than typing, so each game keeps its own.
 */
window.MathProgress = (() => {
  const KEY = 'math-games-progress-v1';
  const TYPED_KEY = 'parrot-times-v1';   // rounds of Parrot Times
  const TAPPED_KEY = 'pepas-nest-v1';    // rounds of Pepa's Nest
  const REPEATS = 3;                     // right answers needed after a miss
  const MAX_DUE_PER_ROUND = 4;           // so a round is never made only of hard ones
  const EGG = 0, CHICK = 1, PARROT = 2;

  let state = { facts: {}, typedUpTo: '' };

  const factKey = (a, b) => Math.min(a, b) + 'x' + Math.max(a, b);
  const parse = key => key.split('x').map(Number);
  const ALL = [];
  for (let a = 1; a <= 9; a++) for (let b = a; b <= 9; b++) ALL.push(factKey(a, b));

  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  // read before every change, so a game open in another tab is not overwritten
  function load() { const s = read(KEY); if (s && s.facts) state = { typedUpTo: '', ...s }; }

  const get = key => state.facts[key] || { stage: EGG, due: 0 };

  function apply(a, b, typed, right) {
    const key = factKey(a, b), f = { ...get(key) };
    f.due = right ? Math.max(0, f.due - 1) : REPEATS;
    const reached = right && !f.due ? (typed ? PARROT : CHICK) : EGG;
    const isNew = reached > f.stage;
    if (isNew) f.stage = reached;
    state.facts[key] = f;
    return { key, stage: f.stage, due: f.due, isNew };
  }

  /* Records one answer as soon as it is given. Returns { key, stage, due, isNew }. */
  function record(a, b, typed, right) {
    load();
    const result = apply(a, b, typed, right);
    write(KEY, state);
    return result;
  }

  /* Tells that the answers of the Parrot Times round saved with this date went through record(). */
  function roundRecorded(date) {
    load();
    state.typedUpTo = date;
    write(KEY, state);
  }

  /* Adds the Parrot Times rounds saved by older versions, which did not record each answer. */
  function importTyped(sessions) {
    load();
    (sessions || []).filter(s => s.date > state.typedUpTo).forEach(s => {
      s.items.forEach(([a, b, given]) => {
        apply(a, b, true, given === a * b);
      });
      state.typedUpTo = s.date;
    });
    write(KEY, state);
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }

  const dueKeys = () => ALL.filter(k => get(k).due).sort((x, y) => get(y).due - get(x).due);

  /* Picks n different facts as [a, b] pairs: some that were missed, up to `fresh` still in
     the egg, and the rest at random. */
  function pick(n, fresh = 0) {
    load();
    const chosen = new Set(shuffle(dueKeys()).slice(0, MAX_DUE_PER_ROUND));
    shuffle(ALL.filter(k => get(k).stage === EGG && !get(k).due)).slice(0, fresh).forEach(k => chosen.add(k));
    // every ordered pair, so 3 × 7 and 7 × 3 make that fact twice as likely as 7 × 7
    const pairs = [];
    for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) pairs.push(factKey(a, b));
    for (const k of shuffle(pairs)) { if (chosen.size >= n) break; if (!get(k).due) chosen.add(k); }
    dueKeys().forEach(k => { if (chosen.size < n) chosen.add(k); }); // only when almost everything is due
    return shuffle([...chosen].slice(0, n)).map(k => { const [a, b] = parse(k); return Math.random() < .5 ? [a, b] : [b, a]; });
  }

  /* All 45 facts in order: [{ key, a, b, stage, due }] */
  function collection() {
    load();
    return ALL.map(key => { const [a, b] = parse(key); return { key, a, b, ...get(key) }; });
  }

  /* Forgets everything, in every game. */
  function clearAll() {
    state = { facts: {}, typedUpTo: '' };
    [KEY, TYPED_KEY, TAPPED_KEY].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  }

  const typedStore = read(TYPED_KEY);
  importTyped(typedStore && typedStore.sessions);

  // a page restored by the Back button would still hold the old numbers
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  return { TYPED_KEY, TAPPED_KEY, EGG, CHICK, PARROT, factKey, parse, record, roundRecorded, dueKeys, pick, collection, clearAll, shuffle };
})();
