/* The drawings of Curry and Sara's family: the budgies, their chicks at every age, the cage and what hangs in it. */
window.FamilyArt = (() => {
  /* The two parents: the same green, with a yellow head. Sara's belly is blueish. The cere, the patch above the beak,
     is blue in most adult males and brown in most adult females. */
  const GREEN = { body: '#A9CF72', belly: '#C6E09A', face: '#FFD93B', wing: '#DDE3A2', mark: '#3E3A34', pattern: 'bars', cheek: '#6C5BA8', tail: '#3F8073', spots: true };
  const CERE = { male: '#4E86D8', female: '#A8714A', young: '#D9B6D6' };
  const BEAK = ['#D3C4BC', '#9C8A84']; // the chicks have no yellow anywhere, unless it is their colour

  /* What a chick can look like: one colour all over, as [feathers, a lighter shade, a darker one]. The first eight are
     colours of real budgies, more or less. */
  const BODIES = {
    green: ['#7CC65A', '#A6DC84', '#2F7D4B'], yellow: ['#F7D84A', '#FBE98C', '#B98A1E'], sky: ['#7CC4F2', '#ABDCFA', '#2F5FA8'], cobalt: ['#5B84E0', '#8BA8F0', '#2B3F93'],
    violet: ['#9A7BE0', '#BBA3F0', '#4B359C'], turquoise: ['#4FC9BE', '#8AE0D6', '#1F7F8C'], white: ['#F3F3FA', '#FFFFFF', '#8D92B5'], grey: ['#A9B0BF', '#CCD2DD', '#565E72'],
    red: ['#EF4B4B', '#FA8480', '#96202C'], orange: ['#FF8A2B', '#FFB273', '#B34E0C'], peach: ['#FFB59A', '#FFD3C2', '#CC6F52'], pink: ['#FF9CC2', '#FFC3DA', '#C9588F'],
    fuchsia: ['#E83F9B', '#F583BE', '#8F1B62'], mint: ['#A5EBCB', '#CFF6E3', '#3F9C79'], brown: ['#A8714A', '#C99A76', '#5E3A22'], black: ['#3F3C4C', '#615D72', '#A5A1BA']
  };
  const PATTERNS = ['bars', 'spots', 'plain'];

  const MARKS = {
    plain: '<path d="M43 106 q9 7 18 4 M43 120 q9 6 17 3" fill="none" stroke-width="3" stroke-linecap="round" opacity=".8"/>',
    bars: '<path d="M46 90 q6 5 13 2 M42 99 q9 6 20 2 M41 109 q10 6 21 2 M42 119 q9 6 18 2 M45 129 q7 4 13 1" fill="none" stroke-width="4" stroke-linecap="round"/>',
    spots: '<g stroke="none"><circle cx="50" cy="92" r="3.4"/><circle cx="58" cy="100" r="3.2"/><circle cx="46" cy="104" r="3.6"/><circle cx="56" cy="113" r="3.4"/><circle cx="46" cy="118" r="3.2"/><circle cx="53" cy="127" r="3"/></g>'
  };
  const FEET = '<path d="M62 146 v10 M58 157 q4 -4 9 0 M82 146 v10 M78 157 q4 -4 9 0" stroke="#C99AA6" stroke-width="5" stroke-linecap="round" fill="none"/>';
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2B1B2E"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .32}" fill="#fff"/>`;

  /* A grown budgie, 140 × 180, looking right. `young` has the bars that reach the forehead before the first moult. */
  function budgie({ body, belly, face, wing, mark, pattern, cheek, tail, spots, cere, young, beak = ['#E9B44C', '#B98427'], ring }) {
    return `<path d="M50 128 L34 176 L46 179 L60 138Z" fill="${tail}"/><path d="M58 132 L48 179 L59 178 L70 138Z" fill="${tail}" opacity=".75"/>
      <path d="M44 84 C40 108 44 134 60 146 C76 154 96 146 101 124 C106 104 102 84 98 70 L50 62Z" fill="${body}"/>
      <path d="M72 92 C66 112 68 136 78 146 C92 146 100 134 102 116 C104 100 101 88 99 78Z" fill="${belly}"/>
      ${FEET}
      <g class="wing"><path d="M46 80 C32 98 32 128 48 146 C64 134 70 106 62 84 C58 76 50 74 46 80Z" fill="${wing}"/><g fill="${mark}" stroke="${mark}">${MARKS[pattern]}</g></g>
      <g class="head">
        <path d="M45 78 C36 44 48 16 76 16 C102 16 112 38 108 58 C105 78 94 90 76 90 C62 90 50 88 45 78Z" fill="${body}"/>
        <path d="M60 24 C84 8 112 26 109 56 C106 80 94 92 78 88 C64 84 66 68 64 54 C62 42 54 34 60 24Z" fill="${face}"/>
        ${young ? `<path d="M66 23 q7 6 18 5 M62 31 q9 6 22 4" stroke="${mark}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>` : ''}
        ${pattern === 'plain' ? '' : `<path d="M49 44 q5 3 10 1 M46 54 q6 3 12 1 M46 64 q6 3 12 1 M49 74 q5 3 10 1" stroke="${mark}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".6"/>`}
        <ellipse cx="78" cy="72" rx="7.5" ry="5.5" fill="${cheek}" transform="rotate(24 78 72)"/>
        ${spots ? `<g fill="#2B2620"><circle cx="86" cy="84" r="3.4"/><circle cx="95" cy="80" r="3.2"/><circle cx="102" cy="73" r="2.8"/></g>` : ''}
        ${ring ? '<circle cx="86" cy="45" r="9.5" fill="#fff"/>' : ''}${eye(86, 45, 7)}<ellipse class="eye-lid" cx="86" cy="45" rx="8.5" ry="8.5" fill="${face}" style="transform:scaleY(0);transform-origin:86px 45px"/>
        <path d="M101 52 C114 50 119 60 112 74 C107 72 101 66 100 58Z" fill="${beak[0]}"/><path d="M103 66 C107 68 109 71 111 74" stroke="${beak[1]}" stroke-width="2" fill="none"/>
        <path d="M99 46 C104 40 113 42 114 50 C112 56 103 57 99 53Z" fill="${cere}"/><circle cx="108" cy="49" r="1.7" fill="#3B2A33" opacity=".7"/>
      </g>`;
  }
  const looks = c => {
    const [body, light, dark] = BODIES[c.body];
    return { body, belly: light, face: body, wing: light, mark: dark, tail: dark, cheek: dark, pattern: c.pattern, cere: CERE[c.sex], beak: BEAK, ring: true };
  };

  /* A chick just out of the egg: pink, blind and with a little fluff. The fluff already hints at its colour. */
  const newborn = c => `<ellipse cx="70" cy="142" rx="36" ry="26" fill="#FFC2B8"/><circle cx="76" cy="96" r="30" fill="#FFCFC6"/>
      <g fill="${BODIES[c.body][1]}"><circle cx="46" cy="126" r="9"/><circle cx="58" cy="120" r="8"/><circle cx="40" cy="138" r="8"/><circle cx="60" cy="68" r="6"/><circle cx="70" cy="64" r="7"/><circle cx="80" cy="66" r="5"/></g>
      <path d="M36 142 q-12 2 -14 12 q12 4 20 -4Z" fill="#FFB0A6"/>
      <g fill="none" stroke="#B0707A" stroke-width="3.5" stroke-linecap="round"><path d="M74 94 q6 6 12 0"/></g><circle cx="82" cy="106" r="5" fill="#FF9E9E" opacity=".7"/>
      <path d="M98 94 C112 90 116 100 108 110 C102 110 97 104 98 94Z" fill="${BEAK[0]}"/><path d="M50 166 q-6 4 -10 3 M86 166 q6 4 10 3" stroke="#E79A95" stroke-width="5" stroke-linecap="round"/>`;
  /* About two weeks: eyes open, covered in down, the first feathers showing through. */
  const downy = c => {
    const [body, belly, tail] = BODIES[c.body];
    return `<path d="M46 150 L34 168 L48 168 L58 154Z" fill="${tail}"/>
      <path d="M34 128 C32 104 48 92 70 92 C94 92 108 108 107 130 C106 154 90 164 70 164 C48 164 36 152 34 128Z" fill="${belly}"/>
      <g fill="${belly}"><circle cx="37" cy="118" r="8"/><circle cx="35" cy="134" r="8"/><circle cx="42" cy="150" r="9"/><circle cx="104" cy="122" r="7"/><circle cx="104" cy="140" r="8"/><circle cx="94" cy="154" r="8"/></g>
      <path d="M40 116 C32 128 36 146 50 152 C60 142 62 124 54 112Z" fill="${body}"/><path d="M44 126 q6 4 12 1 M43 136 q6 4 12 1" stroke="${tail}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="74" cy="72" r="33" fill="${body}"/><g fill="${body}"><circle cx="46" cy="58" r="7"/><circle cx="54" cy="46" r="7"/><circle cx="66" cy="40" r="7"/><circle cx="79" cy="39" r="6"/></g>
      <path d="M43 66 q6 3 11 0 M44 76 q6 3 11 0" stroke="${tail}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>
      <circle cx="86" cy="68" r="10.5" fill="#fff"/>${eye(86, 68, 8)}<circle cx="78" cy="86" r="5" fill="#FF9EB5" opacity=".7"/>
      <path d="M100 74 C114 70 118 82 110 93 C104 91 99 85 100 74Z" fill="${BEAK[0]}"/><path d="M99 71 C103 65 111 67 112 74 C109 79 102 79 99 76Z" fill="${CERE.young}"/>
      <path d="M58 164 v5 M84 164 v5" stroke="#C99AA6" stroke-width="5" stroke-linecap="round"/>`;
  };
  const egg = (warm = 0) => `<ellipse cx="70" cy="132" rx="${30 + warm * 14}" ry="${36 + warm * 14}" fill="#FFB627" opacity="${warm * .38}"/>
      <path d="M70 92 C86 92 97 116 97 134 C97 154 86 166 70 166 C54 166 43 154 43 134 C43 116 54 92 70 92Z" fill="#FFFDF6" stroke="#E6D9C3" stroke-width="2"/><path d="M57 110 C52 118 50 126 50 134" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>
      ${warm > .5 ? '<path d="M60 112 l6 6 -4 6 7 5" stroke="#8F7B62" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' : ''}${warm > .8 ? '<path d="M69 129 l8 -4 3 7 8 -3" stroke="#8F7B62" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' : ''}`;

  const wrap = (inner, box = '0 0 140 180') => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;
  /* A chick of the family at a stage of its life: 'baby', 'downy', 'fledgling' or 'grown'. */
  const chickArt = (c, stage) => stage === 'baby' ? newborn(c) : stage === 'downy' ? downy(c) : budgie(stage === 'fledgling' ? { ...looks(c), cere: CERE.young, young: true, spots: false } : looks(c));

  /* ---------- things for the cage ---------- x, y: top left corner in the scene. Each one has its own place.
     part: how much of a long one is shown in the list of toys. */
  const TOYS = [
    { id: 'millet', price: 10, x: 330, y: 92, w: 26, h: 78, box: '0 0 26 78', art: '<path d="M13 0 V14" stroke="#8A5A3B" stroke-width="2.5"/><path d="M13 10 C26 24 24 60 13 78 C2 60 0 24 13 10Z" fill="#E8B84A"/><g fill="#C98F27"><circle cx="9" cy="26" r="2.4"/><circle cx="17" cy="30" r="2.4"/><circle cx="8" cy="38" r="2.4"/><circle cx="17" cy="43" r="2.4"/><circle cx="9" cy="50" r="2.4"/><circle cx="16" cy="56" r="2.4"/><circle cx="12" cy="65" r="2.4"/></g>' },
    { id: 'mirror', price: 15, x: 106, y: 196, w: 38, h: 50, box: '0 0 38 50', art: '<path d="M19 0 V10" stroke="#8C7A6E" stroke-width="2.5"/><circle cx="19" cy="28" r="18" fill="#FF5FA2"/><circle cx="19" cy="28" r="13.5" fill="#CDEBFA"/><path d="M12 30 L24 18 M17 35 L28 24" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' },
    { id: 'ladder', price: 20, x: 38, y: 268, w: 46, h: 104, box: '0 0 46 104', art: '<path d="M10 2 V102 M36 2 V102" stroke="#C98B4F" stroke-width="5" stroke-linecap="round"/><g stroke-width="5" stroke-linecap="round"><path d="M10 18 H36" stroke="#EF5350"/><path d="M10 36 H36" stroke="#FFB627"/><path d="M10 54 H36" stroke="#3FB57A"/><path d="M10 72 H36" stroke="#5B8DEF"/><path d="M10 90 H36" stroke="#B34FD6"/></g>' },
    { id: 'bath', price: 25, x: 222, y: 350, w: 84, h: 34, box: '0 0 84 34', art: '<path d="M4 8 H80 C78 28 66 34 42 34 C18 34 6 28 4 8Z" fill="#5B8DEF"/><ellipse cx="42" cy="9" rx="38" ry="7" fill="#BDEBFA"/><path d="M24 8 q5 -3 10 0 M46 10 q6 -3 12 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>' },
    { id: 'ball', price: 30, x: 98, y: 350, w: 34, h: 34, box: '0 0 34 34', art: '<circle cx="17" cy="17" r="15" fill="none" stroke="#FF5FA2" stroke-width="4"/><path d="M3 17 H31 M17 3 V31 M7 7 Q17 17 7 27 M27 7 Q17 17 27 27" stroke="#B34FD6" stroke-width="2.6" fill="none"/><circle cx="17" cy="17" r="5" fill="#FFB627"/>' },
    { id: 'plant', price: 35, x: 322, y: 306, w: 52, h: 80, box: '0 0 52 80', art: '<g fill="#3FB57A"><path d="M26 54 C6 46 0 28 4 14 C20 20 28 36 26 54Z"/><path d="M26 54 C46 44 52 26 47 12 C32 20 24 36 26 54Z"/></g><path d="M26 54 C16 34 20 12 27 2 C36 16 36 36 26 54Z" fill="#4FCB8B"/><path d="M8 52 H44 L39 79 H13Z" fill="#E07A4B"/><path d="M6 50 H46 V58 H6Z" fill="#F08C5C"/>' },
    { id: 'swing', price: 45, x: 196, y: 62, w: 62, h: 66, box: '0 0 62 66', art: '<path d="M31 0 L8 54 M31 0 L54 54" stroke="#8C7A6E" stroke-width="2.5"/><rect x="2" y="52" width="58" height="8" rx="4" fill="#C98B4F"/><circle cx="8" cy="52" r="5" fill="#FF5FA2"/><circle cx="54" cy="52" r="5" fill="#5B8DEF"/>' },
    { id: 'flags', price: 55, x: 28, y: 34, w: 344, h: 34, box: '0 0 344 34', part: '0 0 110 34', art: `<path d="M0 4 Q172 26 344 4" stroke="#fff" stroke-width="2.5" fill="none"/>${[14, 52, 90, 128, 166, 204, 242, 280, 318].map((x, i) => { const y = 4 + 22 * (x / 344) * (1 - x / 344) * 2; return `<path d="M${x - 9} ${y} h20 l-10 17Z" fill="${['#FF5FA2', '#FFB627', '#3FB57A', '#5B8DEF', '#B34FD6'][i % 5]}"/>`; }).join('')}` },
    { id: 'lights', price: 70, x: 28, y: 60, w: 344, h: 24, box: '0 0 344 24', part: '0 -4 100 30', art: `<path d="M0 4 Q43 20 86 4 T172 4 T258 4 T344 4" stroke="#5A4A44" stroke-width="2" fill="none"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${14 + i * 28.7}" cy="${i % 3 === 1 ? 14 : 9}" r="9" fill="#FFE27A" opacity=".35"/><circle cx="${14 + i * 28.7}" cy="${i % 3 === 1 ? 14 : 9}" r="4.5" fill="${['#FFE27A', '#FFB3D4', '#A5E6F5'][i % 3]}"/>`).join('')}` }
  ];
  const toyArt = t => `<svg viewBox="${t.part || t.box}" aria-hidden="true">${t.art}</svg>`;

  /* ---------- the cage ---------- 400 × 420. Drawn after the real one: dark frame, wooden perches, beads with a bell, nest box. */
  const place = (inner, x, y, w, flip) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 180 / 140}" viewBox="0 0 140 180" overflow="visible"><g ${flip ? 'transform="translate(140 0) scale(-1 1)"' : ''}>${inner}</g></svg>`;
  const BEADS = ['#fff', '#FFB627', '#E5397F', '#3E78C4', '#D8322A', '#F4D9CF', '#FFB627', '#3E78C4', '#F4D9CF', '#D8322A', '#3E78C4'];
  // where the grown chicks sit, with the size of each and whether it looks left
  const SPOTS = [[300, 183, 48, 1], [104, 266, 48], [230, 266, 48, 1], [36, 191, 48], [188, 266, 48], [146, 266, 48, 1], [272, 266, 48, 1], [338, 112, 42, 1], [146, 328, 46]];
  const shavings = n => { // the bedding grows with every right answer of the first chapter
    const tones = ['#F1D3A2', '#E2B878', '#F7E3BF', '#D9A866'];
    return Array.from({ length: n }, (_, i) => { const x = 50 + (i * 37) % 92, y = 180 - (i * 13) % (5 + n * .5); return `<path d="M${x} ${y} q5 -8 11 -2" stroke="${tones[i % 4]}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`; }).join('');
  };
  /* curry, sara: drawings. nest: { bedding: 0 to 1, inside: drawing }. grown: drawings of the family. toys: ids. */
  function cage({ curry, sara, saraInNest, nest, fledgling, grown = [], toys = [] }) {
    const bars = Array.from({ length: 22 }, (_, i) => `M${30 + i * 16.2} 30 V396`).join(' ');
    return `<svg viewBox="0 0 400 420" aria-hidden="true">
      <rect width="400" height="420" fill="#EDE3F6"/><rect y="330" width="400" height="90" fill="#D9B48A"/><path d="M0 352 H400 M0 384 H400" stroke="#C79F73" stroke-width="2"/>
      <rect x="22" y="24" width="356" height="376" rx="10" fill="#FBF7FF" opacity=".75"/><path d="${bars}" stroke="#7A6A64" stroke-width="1.6" opacity=".38"/>
      <path d="M28 386 H372 V398 H28Z" fill="#E8C98F"/><path d="M34 386 q12 -7 24 0 q14 -6 26 0 q16 -8 30 0 q12 -5 24 0 q18 -7 34 0 q14 -6 28 0 q16 -7 30 0 q12 -5 26 0 q18 -7 36 0 q12 -5 28 0 q14 -6 38 0" fill="#F1D9AC"/>
      ${TOYS.filter(t => toys.includes(t.id)).map(t => `<svg x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" viewBox="${t.box}" class="toy toy-${t.id}">${t.art}</svg>`).join('')}
      <rect x="40" y="76" width="112" height="120" rx="6" fill="#D9A05B"/><rect x="34" y="68" width="124" height="14" rx="5" fill="#E8B878"/><rect x="48" y="88" width="96" height="100" rx="8" fill="#6B4425"/>
      <path d="M42 100 h5 M42 124 h5 M42 150 h5 M145 110 h5 M145 138 h5 M145 166 h5" stroke="#B97F3E" stroke-width="2"/>
      <svg x="48" y="88" width="96" height="100" viewBox="48 88 96 100">
        ${saraInNest ? place(sara, 49, 88, 72) : ''}
        <path d="M48 ${188 - nest.bedding * 16} q24 ${nest.bedding * 9} 48 ${nest.bedding * 9} t48 ${-nest.bedding * 9} V190 H48Z" fill="#E2B878"/>
        ${nest.inside ? place(nest.inside, saraInNest ? 92 : 64, saraInNest ? 116 : 98, saraInNest ? 48 : 62) : ''}${shavings(Math.round(nest.bedding * 22))}
      </svg>
      <g><path d="M174 26 V150" stroke="#8C7A6E" stroke-width="2"/>${BEADS.map((c, i) => `<circle cx="174" cy="${36 + i * 10.4}" r="5.4" fill="${c}" stroke="#00000022"/>`).join('')}<path d="M167 160 q0 -11 7 -11 q7 0 7 11 l3 5 h-20Z" fill="#C9CCD6"/><circle cx="174" cy="167" r="2.6" fill="#8C8F9C"/></g>
      <g stroke="#C98B4F" stroke-width="9" stroke-linecap="round"><path d="M160 240 H366 M34 248 H92"/><path d="M102 322 H366"/></g><g stroke="#E3AE73" stroke-width="3" stroke-linecap="round"><path d="M162 238 H364 M36 246 H90 M104 320 H364"/></g>
      ${grown.map((g, i) => { const [x, y, w, flip] = SPOTS[i]; return place(g, x, y, w, flip); }).join('')}
      ${saraInNest ? '' : place(sara, 240, 136, 80, true)}${place(curry, 176, 136, 80)}
      ${fledgling ? place(fledgling, 314, 258, 54, true) : ''}
      <rect x="20" y="22" width="360" height="380" rx="12" fill="none" stroke="#4A3B36" stroke-width="12"/><rect x="20" y="22" width="360" height="380" rx="12" fill="none" stroke="#8C7A6E" stroke-width="2.5" stroke-dasharray="3 7"/>
    </svg>`;
  }

  /* ---------- what is tapped in each chapter ----------
     A round shows its answers on the shapes #shell, which open to show #chick. Here they become fluff,
     warm hearts or apples, so the only egg in this game is the one in the nest. */
  const HEART = '<path d="M50 88 C18 64 12 44 24 32 C36 22 48 32 50 42 C52 32 64 22 76 32 C88 44 82 64 50 88Z" fill="#FF5FA2"/><circle cx="40" cy="52" r="4" fill="#3B1450"/><circle cx="60" cy="52" r="4" fill="#3B1450"/><path d="M44 62 q6 6 12 0" stroke="#3B1450" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const SHINE = '<path d="M26 40 C20 48 17 56 17 66" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/>';
  const SKINS = {
    fluff: `<g fill="var(--shell)"><circle cx="50" cy="66" r="38"/><circle cx="24" cy="50" r="17"/><circle cx="42" cy="32" r="18"/><circle cx="66" cy="34" r="17"/><circle cx="80" cy="56" r="16"/><circle cx="80" cy="82" r="16"/><circle cx="60" cy="100" r="16"/><circle cx="34" cy="98" r="17"/><circle cx="19" cy="76" r="16"/></g><path d="M28 40 q4 -8 12 -10 M66 106 q8 -1 12 -7" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>`,
    heart: `<path d="M50 114 C14 88 2 62 6 40 C10 16 40 10 50 34 C60 10 90 16 94 40 C98 62 86 88 50 114Z" fill="var(--shell)"/>${SHINE}`,
    apple: `<path d="M50 26 C52 14 58 8 66 5" stroke="#8A5A3B" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M56 18 C66 6 82 8 88 16 C78 26 64 26 56 18Z" fill="#3FB57A"/><path d="M50 30 C66 18 94 26 94 62 C94 94 74 116 60 114 C54 112 46 112 40 114 C26 116 6 94 6 62 C6 26 34 18 50 30Z" fill="var(--shell)"/>${SHINE}`
  };
  /* Dresses the page for a round: the bird on the branch and the shape of the answers. */
  function dress(bird, skin) {
    document.getElementById('parrot').innerHTML = bird;
    if (skin) document.getElementById('shell').innerHTML = SKINS[skin];
    document.getElementById('chick').innerHTML = HEART;
  }

  const curry = () => budgie({ ...GREEN, cere: CERE.male });
  const sara = () => budgie({ ...GREEN, belly: '#93CBE6', cere: CERE.female });
  /* The two of them with an egg, 240 × 180, for the list of games. */
  const couple = () => place(curry(), 10, 0, 128) + place(sara(), 102, 0, 128, true) + place(egg(.3), 76, 72, 84);
  return { couple, BODIES, PATTERNS, TOYS, toyArt, wrap, curry, sara, chickArt, egg, cage, dress };
})();
