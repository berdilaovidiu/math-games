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
 * A missing number (6 × ? = 42) leans on the same fact but is harder, so missing one says little about
 * 6 × 7 itself. It sets `gap` instead of `due`: the fact comes back as a missing number, and a parrot
 * that already flies keeps flying. Right answers count for the fact like any other.
 *
 * Every right answer, in any game, earns a feather to spend on Pepa's home island. `feathers` only
 * ever grows: what was spent is worked out from what was bought.
 *
 * Speeds and rounds are not shared: tapping is faster than typing, so each game keeps its own.
 */
window.MathProgress = (() => {
  const KEY = 'math-games-progress-v1';
  const TYPED_KEY = 'parrot-times-v1';   // rounds of Parrot Times
  const TAPPED_KEY = 'pepas-nest-v1';    // rounds of Pepa's Nest
  const GAPS_KEY = 'lost-numbers-v1';    // rounds of Lost numbers
  const STORIES_KEY = 'pepas-stories-v1'; // Pepa's Stories: the storybook
  const JOURNEY_KEY = 'pepas-journey-v1'; // Pepa's journey: islands, expedition and decorations
  const FAMILY_KEY = 'curry-sara-family-v1'; // Curry and Sara's family: the nest, the chicks and the cage
  const REPEATS = 3;                     // right answers needed after a miss
  const MAX_DUE_PER_ROUND = 4;           // so a round is never made only of hard ones
  const EGG = 0, CHICK = 1, PARROT = 2;

  const EMPTY = () => ({ facts: {}, typedUpTo: '', feathers: 0 });
  let state = EMPTY();

  const factKey = (a, b) => Math.min(a, b) + 'x' + Math.max(a, b);
  const parse = key => key.split('x').map(Number);
  const ALL = [];
  for (let a = 1; a <= 9; a++) for (let b = a; b <= 9; b++) ALL.push(factKey(a, b));

  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  // read before every change, so a game open in another tab is not overwritten
  function load() { const s = read(KEY); if (s && s.facts) state = { ...EMPTY(), ...s }; }

  const get = key => state.facts[key] || { stage: EGG, due: 0 };
  const misses = key => get(key).miss || 0;

  function apply(a, b, typed, right, missing) {
    const key = factKey(a, b), f = { ...get(key) };
    if (right) {
      state.feathers++;
      f.due = Math.max(0, f.due - 1);
      if (missing && f.gap) f.gap--;
    } else if (missing) f.gap = REPEATS;
    else { f.miss = (f.miss || 0) + 1; f.due = REPEATS; }
    const reached = right && !f.due && !(missing && f.gap) ? (typed ? PARROT : CHICK) : EGG;
    const isNew = reached > f.stage;
    if (isNew) f.stage = reached;
    state.facts[key] = f;
    return { key, stage: f.stage, due: f.due, isNew };
  }

  /* Records one answer as soon as it is given. missing: b was the number to find.
     Returns { key, stage, due, isNew }. */
  function record(a, b, typed, right, missing = false) {
    load();
    const result = apply(a, b, typed, right, missing);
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

  /* Once per browser: rounds played before feathers existed earn theirs, and their misses are counted. */
  function countPastRounds() {
    if (state.counted) return;
    state.feathers = 0; state.counted = true;
    Object.values(state.facts).forEach(f => { delete f.miss; });
    [TYPED_KEY, TAPPED_KEY].forEach(k => ((read(k) || {}).sessions || []).forEach(s => s.items.forEach(([a, b, given]) => {
      if (given === a * b) { state.feathers++; return; }
      const f = { ...get(factKey(a, b)) };
      f.miss = (f.miss || 0) + 1; state.facts[factKey(a, b)] = f;
    })));
    write(KEY, state);
  }
  function feathers() { load(); return state.feathers; }
  function addFeathers(n) { load(); state.feathers += n; write(KEY, state); }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }

  // facts in a random order, each one either way round
  const toPairs = keys => shuffle([...keys]).map(k => { const [a, b] = parse(k); return Math.random() < .5 ? [a, b] : [b, a]; });

  const dueKeys = () => ALL.filter(k => get(k).due).sort((x, y) => get(y).due - get(x).due);
  const gapKeys = () => ALL.filter(k => get(k).gap).sort((x, y) => get(y).gap - get(x).gap);
  // the ones that must come back first, then the ones missed most often
  const hardest = () => shuffle(ALL.filter(k => get(k).due || misses(k))).sort((x, y) => get(y).due - get(x).due || misses(y) - misses(x));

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
    return toPairs([...chosen].slice(0, n));
  }

  /* The same for missing numbers: some that were missed that way, then facts the player already
     knows, and others only when those are not enough. 1 × ? = 7 gives itself away, so at most two of those. */
  function pickMissing(n) {
    load();
    const chosen = new Set(shuffle(gapKeys()).slice(0, MAX_DUE_PER_ROUND));
    const rest = shuffle(ALL.filter(k => !get(k).gap)), known = rest.filter(k => get(k).stage > EGG);
    const ofOne = known.filter(k => k.startsWith('1x')), good = shuffle(known.filter(k => !ofOne.includes(k)).concat(ofOne.slice(0, 2)));
    for (const k of [...good, ...rest.filter(k => !known.includes(k)), ...ofOne, ...gapKeys()]) { if (chosen.size >= n) break; chosen.add(k); }
    return toPairs(chosen);
  }

  /* All 45 facts in order: [{ key, a, b, stage, due }] */
  function collection() {
    load();
    return ALL.map(key => { const [a, b] = parse(key); return { key, a, b, ...get(key) }; });
  }

  /* Forgets everything, in every game. */
  function clearAll() {
    state = { ...EMPTY(), counted: true };
    [KEY, TYPED_KEY, TAPPED_KEY, GAPS_KEY, STORIES_KEY, JOURNEY_KEY, FAMILY_KEY].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  }

  const typedStore = read(TYPED_KEY);
  importTyped(typedStore && typedStore.sessions);
  countPastRounds();

  // a page restored by the Back button would still hold the old numbers
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  return { TYPED_KEY, TAPPED_KEY, GAPS_KEY, STORIES_KEY, JOURNEY_KEY, FAMILY_KEY, EGG, CHICK, PARROT, factKey, parse, record, roundRecorded, dueKeys, gapKeys, hardest, feathers, addFeathers, pick, pickMissing, toPairs, collection, clearAll, shuffle };
})();
