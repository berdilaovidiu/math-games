/* What Pepa's journey is made of: the islands, the 45 parrots and the decorations. */
window.JourneyData = (() => {
  /* The nine islands, from the easiest table to the hardest. Each parrot lives on the easiest
     island its multiplication belongs to, so 3 × 7 and 7 × 3 are one parrot on the island of
     the 3s. That gives 9, 8, 7 ... parrots, and by the 7s only 7 × 7 is left to find.
     To open more islands, raise OPEN_ISLANDS. */
  const TABLES = [1, 2, 5, 3, 4, 9, 6, 8, 7];
  const OPEN_ISLANDS = 3;
  const home = key => TABLES.find(t => MathProgress.parse(key).includes(t));
  const ALL = MathProgress.collection().map(f => f.key);
  const partner = (key, t) => { const [a, b] = MathProgress.parse(key); return a === t ? b : a; };
  const ISLANDS = TABLES.map((table, i) => ({
    table, open: i < OPEN_ISLANDS,
    keys: ALL.filter(k => home(k) === table).sort((x, y) => partner(x, table) - partner(y, table))
  }));

  /* ---------- parrots ---------- */
  const NAMES = ['Kiwi', 'Coco', 'Lima', 'Nube', 'Pipo', 'Sol', 'Tiki', 'Luna', 'Mango',
    'Brisa', 'Coral', 'Nilo', 'Perla', 'Samba', 'Duna', 'Bongo', 'Jade',
    'Papaya', 'Tango', 'Chispa', 'Loto', 'Rumba', 'Iris', 'Moka',
    'Menta', 'Turrón', 'Cometa', 'Nacho', 'Zafiro', 'Pistacho',
    'Canela', 'Rubí', 'Bombón', 'Onda', 'Galleta',
    'Azafrán', 'Lulú', 'Tornado', 'Mimosa',
    'Ámbar', 'Pompón', 'Eco',
    'Aurora', 'Trueno',
    'Fénix'];
  // body, wing, belly and pattern
  const COLORS = [
    ['#FF5FA2', '#B34FD6', '#FFC9DF', '#D2346F'], ['#35C4C4', '#1E7FA8', '#C9F4F0', '#1E7FA8'], ['#FFC93C', '#F2762E', '#FFF0BF', '#E58E14'],
    ['#4CBF7A', '#2A7F6B', '#D2F5DC', '#2A8A5A'], ['#5B8DEF', '#3A4FB8', '#D5E3FF', '#3A4FB8'], ['#FF8A4C', '#D2346F', '#FFDFC9', '#C9502A'],
    ['#A56BE8', '#5E2A9E', '#E9D8FF', '#7E2BA0'], ['#EF5350', '#8E2A4A', '#FFD3D0', '#A8323A'], ['#F7F1FF', '#B9A6E8', '#FFFFFF', '#B34FD6']
  ];
  const PATTERNS = [
    '',
    '<circle cx="44" cy="66" r="3"/><circle cx="54" cy="62" r="3"/><circle cx="52" cy="74" r="3"/><circle cx="44" cy="78" r="2.5"/>',
    '<path d="M39 62 Q49 68 60 62 M39 70 Q49 76 60 70 M42 78 Q49 83 57 78" fill="none" stroke-width="3" stroke-linecap="round"/>',
    '<path d="M49.5 80 C38 71 41 62 46 62 C48.5 62 49.5 65 49.5 65 C49.5 65 50.5 62 53 62 C58 62 61 71 49.5 80Z"/>',
    '<path d="M49.5 60 L52.5 67 L60 67.5 L54 72.5 L56 80 L49.5 75.5 L43 80 L45 72.5 L39 67.5 L46.5 67Z"/>'
  ];
  const CRESTS = [
    '<path d="M44 16 q3 -14 9 -4 q5 -12 10 2Z"/>',
    '<path d="M38 20 L36 6 L45 13 L49 2 L54 12 L63 6 L62 18Z"/>',
    '<path d="M46 16 C44 2 60 0 61 8 C61 13 54 13 55 8 C52 8 52 13 56 16Z"/>'
  ];
  const CROWN = '<path d="M39 19 L35 4 L44 11 L51 1 L58 11 L67 4 L63 19Z" fill="#FFD44D" stroke="#E0A21B" stroke-width="1.5" stroke-linejoin="round"/><circle cx="51" cy="13" r="2.5" fill="#FF5FA2"/>';
  const SPARKLES = '<g fill="#FFD44D"><path d="M12 24 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z"/><path d="M88 58 l1.5 5 5 1.5 -5 1.5 -1.5 5 -1.5 -5 -5 -1.5 5 -1.5Z"/><path d="M14 74 l1.2 4 4 1.2 -4 1.2 -1.2 4 -1.2 -4 -4 -1.2 4 -1.2Z"/></g>';

  /* The ones multiplied by themselves (7 × 7) are the rare ones: a crown and a rainbow tail. */
  const PARROTS = {};
  ISLANDS.forEach((island, n) => island.keys.forEach((key, i) => {
    const [a, b] = MathProgress.parse(key);
    PARROTS[key] = { name: NAMES[Object.keys(PARROTS).length], table: island.table, rare: a === b, colors: COLORS[n], pattern: i % PATTERNS.length, crest: i % CRESTS.length };
  }));
  function drawParrot(key) {
    const { rare, colors: [body, wing, belly, mark], pattern, crest } = PARROTS[key];
    const tail = rare ? ['#FF5FA2', '#FFB627', '#3FB57A', '#5B8DEF'] : [wing, mark, wing];
    return `<svg viewBox="0 0 100 110" aria-hidden="true">
      ${tail.map((c, i) => `<path d="M${40 + i * 4} 84 L${28 + i * 9} 108 L${37 + i * 9} 109 L${48 + i * 4} 86Z" fill="${c}"/>`).join('')}
      <ellipse cx="50" cy="64" rx="25" ry="29" fill="${body}"/><ellipse cx="49.5" cy="70" rx="15.5" ry="19" fill="${belly}"/>
      <g fill="${mark}" stroke="${mark}" stroke-width="0" opacity=".75">${PATTERNS[pattern]}</g>
      <path d="M28 50 C14 62 16 80 30 88 C38 76 38 62 34 52Z M72 50 C86 62 84 80 70 88 C62 76 62 62 66 52Z" fill="${wing}"/>
      <path d="M42 92 v5 M57 92 v5" stroke="#F29A2E" stroke-width="4" stroke-linecap="round"/>
      ${rare ? '' : `<g fill="${wing}">${CRESTS[crest]}</g>`}
      <circle cx="50" cy="34" r="21" fill="${body}"/>${rare ? CROWN : ''}
      <circle cx="41" cy="32" r="7.5" fill="#fff"/><circle cx="59" cy="32" r="7.5" fill="#fff"/>
      <circle cx="42.5" cy="33" r="4" fill="#2B0B3A"/><circle cx="57.5" cy="33" r="4" fill="#2B0B3A"/><circle cx="44" cy="31.5" r="1.3" fill="#fff"/><circle cx="59" cy="31.5" r="1.3" fill="#fff"/>
      <path d="M43 39 C45 35 55 35 57 39 C56 47 53 51 50 53 C47 51 44 47 43 39Z" fill="#FFB627"/><path d="M45 43 Q50 46 55 43" stroke="#D98A12" stroke-width="1.5" fill="none"/>
      ${rare ? SPARKLES : ''}</svg>`;
  }

  /* ---------- decorations ---------- price in feathers; w: width in the scene, in %; x, y: where it first stands */
  const ITEMS = [
    { id: 'flowers', price: 15, w: 12, x: 26, y: 74, en: 'Flowers', es: 'Flores', art: '<g stroke="#2A8A5A" stroke-width="4" stroke-linecap="round"><path d="M28 92 V60 M50 92 V44 M72 92 V62"/></g><g fill="#FF5FA2"><circle cx="28" cy="46" r="9"/><circle cx="18" cy="56" r="9"/><circle cx="38" cy="56" r="9"/><circle cx="28" cy="65" r="9"/></g><g fill="#B34FD6"><circle cx="50" cy="26" r="10"/><circle cx="39" cy="37" r="10"/><circle cx="61" cy="37" r="10"/><circle cx="50" cy="48" r="10"/></g><g fill="#FF8A4C"><circle cx="72" cy="48" r="9"/><circle cx="62" cy="58" r="9"/><circle cx="82" cy="58" r="9"/><circle cx="72" cy="67" r="9"/></g><g fill="#FFD44D"><circle cx="28" cy="56" r="7"/><circle cx="50" cy="37" r="8"/><circle cx="72" cy="58" r="7"/></g>' },
    { id: 'shell', price: 20, w: 9, x: 62, y: 86, en: 'Seashell', es: 'Caracola', art: '<path d="M50 88 C20 80 8 54 16 34 C26 16 74 16 84 34 C92 54 80 80 50 88Z" fill="#FFB3C9"/><path d="M50 86 L24 28 M50 86 L42 21 M50 86 L60 21 M50 86 L77 29" stroke="#E5779B" stroke-width="4" stroke-linecap="round"/><path d="M38 84 h24 l-4 9 h-16Z" fill="#E5779B"/>' },
    { id: 'lantern', price: 30, w: 9, x: 72, y: 60, en: 'Lantern', es: 'Farolillo', art: '<circle cx="50" cy="52" r="46" fill="#FFE27A" opacity=".35"/><path d="M50 4 V20" stroke="#6B4128" stroke-width="5"/><rect x="34" y="18" width="32" height="9" rx="4" fill="#8A5A3B"/><path d="M30 28 h40 q10 24 0 46 h-40 q-10 -22 0 -46Z" fill="#FF8A4C"/><path d="M42 28 q-6 23 0 46 M58 28 q6 23 0 46" stroke="#FFD44D" stroke-width="4" fill="none"/><rect x="34" y="73" width="32" height="8" rx="4" fill="#8A5A3B"/><path d="M50 82 v12" stroke="#D2346F" stroke-width="5" stroke-linecap="round"/>' },
    { id: 'umbrella', price: 40, w: 17, x: 82, y: 72, en: 'Beach umbrella', es: 'Sombrilla', art: '<path d="M50 20 V94" stroke="#B98154" stroke-width="5" stroke-linecap="round"/><path d="M6 52 C10 20 34 10 50 10 C66 10 90 20 94 52Z" fill="#FF5FA2"/><path d="M34 52 C34 28 42 14 50 10 C58 14 66 28 66 52Z" fill="#fff"/>' },
    { id: 'nest', price: 45, w: 14, x: 44, y: 70, en: 'Cosy nest', es: 'Nido acogedor', art: '<g><ellipse cx="34" cy="48" rx="13" ry="17" fill="#FFD97A"/><ellipse cx="66" cy="48" rx="13" ry="17" fill="#BFF0D4"/><ellipse cx="50" cy="44" rx="14" ry="18" fill="#E6C2F7"/></g><path d="M8 52 C24 64 76 64 92 52 C94 80 72 90 50 90 C28 90 6 80 8 52Z" fill="#8A5A3B"/><path d="M14 64 C34 76 66 66 88 72 M22 80 C42 86 64 78 82 82" stroke="#B98154" stroke-width="4" fill="none" stroke-linecap="round"/>' },
    { id: 'campfire', price: 50, w: 12, x: 34, y: 86, en: 'Campfire', es: 'Hoguera', art: '<path d="M50 8 C66 28 78 42 70 62 C66 76 34 76 30 62 C24 46 40 38 50 8Z" fill="#FF8A4C"/><path d="M50 36 C60 48 62 56 58 66 C54 74 44 74 42 66 C38 56 46 50 50 36Z" fill="#FFE27A"/><path d="M18 90 L80 70 M20 70 L82 90" stroke="#8A5A3B" stroke-width="10" stroke-linecap="round"/>' },
    { id: 'kite', price: 60, w: 13, x: 24, y: 20, en: 'Kite', es: 'Cometa', art: '<path d="M52 4 L84 34 L48 70 L22 30Z" fill="#5B8DEF"/><path d="M52 4 L48 70 M22 30 L84 34" stroke="#fff" stroke-width="3"/><path d="M48 70 q-16 10 -4 18 q8 6 -6 10" stroke="#B34FD6" stroke-width="3" fill="none"/><path d="M38 80 l-9 -5 v11Z M38 80 l9 -6 v11Z" fill="#FFB627"/>' },
    { id: 'swing', price: 70, w: 16, x: 60, y: 66, en: 'Swing', es: 'Columpio', art: '<path d="M10 94 L22 8 H78 L90 94" stroke="#8A5A3B" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 10 V66 M64 10 V66" stroke="#B98154" stroke-width="3"/><rect x="30" y="64" width="40" height="8" rx="4" fill="#FF5FA2"/>' },
    { id: 'hammock', price: 80, w: 22, x: 20, y: 62, en: 'Hammock', es: 'Hamaca', art: '<path d="M10 94 V26 M90 94 V26" stroke="#8A5A3B" stroke-width="7" stroke-linecap="round"/><path d="M10 34 C30 84 70 84 90 34 C74 62 26 62 10 34Z" fill="#35C4C4"/><path d="M28 56 C30 64 32 66 34 68 M50 58 V74 M72 56 C70 64 68 66 66 68" stroke="#fff" stroke-width="4"/>' },
    { id: 'bunting', price: 90, w: 30, x: 50, y: 34, en: 'Party flags', es: 'Banderines', art: '<path d="M2 24 Q50 62 98 24" stroke="#8A5A3B" stroke-width="2.5" fill="none"/><path d="M8 28 l14 7 -9 13Z" fill="#FF5FA2"/><path d="M27 37 l14 4 -8 14Z" fill="#FFB627"/><path d="M45 42 h13 l-6 15Z" fill="#3FB57A"/><path d="M62 41 l13 -4 -5 16Z" fill="#5B8DEF"/><path d="M80 35 l13 -7 -3 17Z" fill="#B34FD6"/>' },
    { id: 'palm', price: 100, w: 20, x: 88, y: 50, en: 'Palm tree', es: 'Palmera', art: '<path d="M46 96 C44 70 48 52 54 34" stroke="#A8714A" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="#3FB57A"><path d="M54 34 C40 12 16 14 6 32 C24 26 40 28 54 34Z"/><path d="M54 34 C68 10 90 16 96 36 C80 28 68 28 54 34Z"/><path d="M54 34 C34 32 20 46 20 62 C32 48 42 42 54 34Z"/></g><g fill="#2A8A5A"><path d="M54 34 C74 34 86 50 84 64 C74 50 66 42 54 34Z"/><path d="M54 34 C48 18 56 4 68 2 C62 14 62 24 54 34Z"/></g><circle cx="50" cy="40" r="6" fill="#8A5A3B"/><circle cx="60" cy="41" r="6" fill="#8A5A3B"/>' },
    { id: 'boat', price: 120, w: 18, x: 14, y: 90, en: 'Sailing boat', es: 'Barquito', art: '<path d="M50 6 V68" stroke="#8A5A3B" stroke-width="5"/><path d="M54 10 C80 26 86 46 86 60 H54Z" fill="#FF5FA2"/><path d="M46 20 C30 34 22 48 20 60 H46Z" fill="#FFD44D"/><path d="M8 68 H92 C88 86 78 92 66 92 H34 C22 92 12 86 8 68Z" fill="#8A5A3B"/><path d="M12 76 H88" stroke="#fff" stroke-width="4"/>' },
    { id: 'fountain', price: 140, w: 17, x: 50, y: 80, en: 'Bird bath', es: 'Fuente', art: '<path d="M50 40 C40 10 22 14 20 34 M50 40 C60 10 78 14 80 34 M50 40 V12" stroke="#7CCBF2" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M12 44 H88 C86 60 70 64 58 64 L60 84 H40 L42 64 C30 64 14 60 12 44Z" fill="#C9BEDD"/><ellipse cx="50" cy="44" rx="38" ry="7" fill="#9ADBF7"/><rect x="28" y="84" width="44" height="10" rx="5" fill="#A99CC4"/>' },
    { id: 'house', price: 180, w: 22, x: 38, y: 50, en: 'Parrot house', es: 'Casita de loros', art: '<rect x="44" y="70" width="12" height="28" fill="#8A5A3B"/><path d="M18 40 H82 V76 H18Z" fill="#FFD97A"/><path d="M8 44 L50 6 L92 44Z" fill="#B34FD6"/><circle cx="50" cy="56" r="12" fill="#5A3520"/><path d="M28 78 H72" stroke="#A8714A" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="28" r="6" fill="#FF5FA2"/>' },
    { id: 'rainbow', price: 220, w: 40, x: 66, y: 22, en: 'Rainbow', es: 'Arcoíris', art: '<g fill="none" stroke-width="6"><path d="M8 78 A42 42 0 0 1 92 78" stroke="#EF5350"/><path d="M14 78 A36 36 0 0 1 86 78" stroke="#FFB627"/><path d="M20 78 A30 30 0 0 1 80 78" stroke="#3FB57A"/><path d="M26 78 A24 24 0 0 1 74 78" stroke="#5B8DEF"/><path d="M32 78 A18 18 0 0 1 68 78" stroke="#B34FD6"/></g><g fill="#fff"><circle cx="12" cy="80" r="9"/><circle cx="24" cy="82" r="8"/><circle cx="88" cy="80" r="9"/><circle cx="76" cy="82" r="8"/></g>' },
    { id: 'lighthouse', price: 260, w: 20, x: 80, y: 38, en: 'Lighthouse', es: 'Faro', art: '<path d="M50 22 L2 8 V38Z M50 22 L98 8 V38Z" fill="#FFE27A" opacity=".6"/><path d="M38 34 H62 L68 94 H32Z" fill="#fff"/><path d="M36.5 48 H63.5 L65 62 H35Z M34 76 H66.5 L68 90 H32.5Z" fill="#EF5350"/><rect x="38" y="14" width="24" height="20" rx="3" fill="#FFD44D"/><path d="M34 16 L50 2 L66 16Z" fill="#B34FD6"/><rect x="33" y="32" width="34" height="5" rx="2" fill="#5E2A9E"/><path d="M45 94 V82 a5 5 0 0 1 10 0 V94Z" fill="#5E2A9E"/>' }
  ];
  const drawItem = item => `<svg viewBox="0 0 100 100" aria-hidden="true">${item.art}</svg>`;

  return { ISLANDS, PARROTS, ITEMS, drawParrot, drawItem };
})();
