/*
 * The word problems of Pepa's Stories. Each story is written on its own in Spanish and in English.
 *
 * A story belongs to a kind, and the kind says which numbers it gets, how it is worked out, which
 * calculations look right but do not fit, and what to tell the player who picks one of those.
 *
 * Every number in a story is 2 or more, so its nouns are always plural. Keep it that way: a story
 * must read well with any numbers its kind can give, and have one clear answer.
 *
 * To add a story, add it to STORIES: { id, kind, icon, es, en }. es and en are
 * n => [what happens, the question, the answer as a sentence]. An id is never reused or renamed,
 * because the player's storybook remembers it.
 *   times, asMany       n.a groups of n.b                    n.r in all
 *   share               n.t shared among n.a                 n.r each
 *   group               n.t in groups of n.b                 n.r groups
 *   add, sub            n.x and n.y                          n.r
 *   timesMinus/Plus     n.a groups of n.b, then n.c          n.r
 *   addShare, subShare  n.x and n.y, then among n.a          n.r each
 *   sumTimes            n.a times n.x and n.y together       n.r in all
 *   sharePlus/Minus     n.t shared among n.a, then n.c       n.r
 */
window.Stories = (() => {
  const MP = MathProgress;
  const STORIES = [
    /* ---------- equal groups ---------- */
    { id: 'nests', kind: 'times', icon: '🥚',
      es: n => [`Pepa encuentra ${n.a} nidos. En cada nido hay ${n.b} huevos.`, '¿Cuántos huevos hay en total?', `Hay ${n.r} huevos en total.`],
      en: n => [`Pepa finds ${n.a} nests with ${n.b} eggs in each one.`, 'How many eggs are there altogether?', `There are ${n.r} eggs altogether.`] },
    { id: 'necklaces', kind: 'times', icon: '🐚',
      es: n => [`Luna quiere hacer ${n.a} collares. Para cada collar necesita ${n.b} conchas.`, '¿Cuántas conchas necesita en total?', `Necesita ${n.r} conchas.`],
      en: n => [`Luna wants to make ${n.a} necklaces. Each necklace needs ${n.b} shells.`, 'How many shells does Luna need?', `Luna needs ${n.r} shells.`] },
    { id: 'songs', kind: 'times', icon: '🎵',
      es: n => [`Kiwi canta ${n.b} canciones cada mañana, sin faltar ni un día.`, `¿Cuántas canciones canta en ${n.a} días?`, `Canta ${n.r} canciones.`],
      en: n => [`Kiwi sings ${n.b} songs every morning and never misses a day.`, `How many songs does Kiwi sing in ${n.a} days?`, `Kiwi sings ${n.r} songs.`] },
    { id: 'palms', kind: 'times', icon: '🌴',
      es: n => [`En la playa hay ${n.a} palmeras. De cada una cuelgan ${n.b} cocos.`, '¿Cuántos cocos hay entre todas las palmeras?', `Hay ${n.r} cocos.`],
      en: n => [`There are ${n.a} palm trees on the beach, and ${n.b} coconuts are hanging from each one.`, 'How many coconuts are there on all the trees?', `There are ${n.r} coconuts.`] },
    { id: 'boats', kind: 'times', icon: '⛵',
      es: n => [`Llegan ${n.a} barcas a la isla. En cada barca viajan ${n.b} loros.`, '¿Cuántos loros llegan a la isla?', `Llegan ${n.r} loros.`],
      en: n => [`${n.a} boats arrive at the island, each carrying ${n.b} parrots.`, 'How many parrots arrive at the island?', `${n.r} parrots arrive.`] },
    { id: 'icecream', kind: 'times', icon: '🍦',
      es: n => [`Un helado de mango cuesta ${n.b} plumas. Coco compra ${n.a} helados para sus amigos.`, '¿Cuántas plumas paga Coco?', `Paga ${n.r} plumas.`],
      en: n => [`A mango ice cream costs ${n.b} feathers. Coco buys ${n.a} of them for some friends.`, 'How many feathers does Coco pay?', `Coco pays ${n.r} feathers.`] },
    { id: 'garden', kind: 'times', icon: '🌷',
      es: n => [`Pepa planta tulipanes en ${n.a} filas, con ${n.b} tulipanes en cada fila.`, '¿Cuántos tulipanes planta?', `Planta ${n.r} tulipanes.`],
      en: n => [`Pepa plants tulips in ${n.a} rows, with ${n.b} tulips in each row.`, 'How many tulips does she plant?', `She plants ${n.r} tulips.`] },
    { id: 'lanterns', kind: 'times', icon: '🏮',
      es: n => [`Esta noche hay fiesta. Nube cuelga ${n.b} farolillos en cada rama de un árbol que tiene ${n.a} ramas.`, '¿Cuántos farolillos cuelga?', `Cuelga ${n.r} farolillos.`],
      en: n => [`It's party night! Nube hangs ${n.b} lanterns on every branch of a tree. The tree has ${n.a} branches.`, 'How many lanterns does Nube hang?', `Nube hangs ${n.r} lanterns.`] },
    { id: 'cookies', kind: 'times', icon: '🍪',
      es: n => [`Lima saca del horno ${n.a} bandejas. En cada bandeja hay ${n.b} galletas.`, '¿Cuántas galletas ha hecho Lima?', `Ha hecho ${n.r} galletas.`],
      en: n => [`Lima takes ${n.a} trays out of the oven. There are ${n.b} cookies on each tray.`, 'How many cookies has Lima baked?', `Lima has baked ${n.r} cookies.`] },
    { id: 'laps', kind: 'times', icon: '🏝️',
      es: n => [`Tiki tarda ${n.b} minutos en dar una vuelta a la isla volando.`, `Si siempre vuela igual de rápido, ¿cuántos minutos tarda en dar ${n.a} vueltas?`, `Tarda ${n.r} minutos.`],
      en: n => [`It takes Tiki ${n.b} minutes to fly once around the island.`, `At the same speed, how many minutes do ${n.a} laps take?`, `They take ${n.r} minutes.`] },

    /* ---------- so many times as much ---------- */
    { id: 'shellhunt', kind: 'asMany', icon: '🔎',
      es: n => [`Luna ha encontrado ${n.b} caracolas. Pepa ha encontrado ${n.a} veces esa cantidad.`, '¿Cuántas caracolas ha encontrado Pepa?', `Pepa ha encontrado ${n.r} caracolas.`],
      en: n => [`Luna has found ${n.b} seashells. Pepa has found ${n.a} times as many.`, 'How many seashells has Pepa found?', `Pepa has found ${n.r} seashells.`] },
    { id: 'plant', kind: 'asMany', icon: '🌱',
      es: n => [`La planta de Kiwi mide ${n.b} centímetros. La de Coco mide ${n.a} veces esa altura.`, '¿Cuántos centímetros mide la planta de Coco?', `Mide ${n.r} centímetros.`],
      en: n => [`Kiwi's plant is ${n.b} centimeters tall. Coco's plant is ${n.a} times as tall.`, "How many centimeters tall is Coco's plant?", `It is ${n.r} centimeters tall.`] },
    { id: 'flight', kind: 'asMany', icon: '🌈',
      es: n => [`Nube ha volado ${n.b} kilómetros. Tiki ha volado ${n.a} veces esa distancia.`, '¿Cuántos kilómetros ha volado Tiki?', `Tiki ha volado ${n.r} kilómetros.`],
      en: n => [`Nube has flown ${n.b} kilometers. Tiki has flown ${n.a} times as far.`, 'How many kilometers has Tiki flown?', `Tiki has flown ${n.r} kilometers.`] },
    { id: 'turtle', kind: 'asMany', icon: '🐢',
      es: n => [`Pepa tiene ${n.b} años. Su amiga la tortuga tiene ${n.a} veces esa edad.`, '¿Cuántos años tiene la tortuga?', `La tortuga tiene ${n.r} años.`],
      en: n => [`Pepa is ${n.b} years old. Her friend the turtle is ${n.a} times as old.`, 'How old is the turtle?', `The turtle is ${n.r} years old.`] },

    /* ---------- sharing equally ---------- */
    { id: 'seeds', kind: 'share', icon: '🌻',
      es: n => [`Pepa reparte ${n.t} semillas entre ${n.a} pollitos. Todos reciben las mismas.`, '¿Cuántas semillas recibe cada pollito?', `Cada pollito recibe ${n.r} semillas.`],
      en: n => [`Pepa shares ${n.t} seeds equally among ${n.a} chicks.`, 'How many seeds does each chick get?', `Each chick gets ${n.r} seeds.`] },
    { id: 'boxes', kind: 'share', icon: '📦',
      es: n => [`Coco guarda ${n.t} piedras de colores en ${n.a} cajas. Pone las mismas en cada caja.`, '¿Cuántas piedras hay en cada caja?', `Hay ${n.r} piedras en cada caja.`],
      en: n => [`Coco puts ${n.t} colored stones into ${n.a} boxes, with the same number in each box.`, 'How many stones are in each box?', `There are ${n.r} stones in each box.`] },
    { id: 'sleep', kind: 'share', icon: '🌙',
      es: n => [`Esta noche, ${n.t} loros duermen en ${n.a} árboles. En todos los árboles hay el mismo número de loros.`, '¿Cuántos loros duermen en cada árbol?', `En cada árbol duermen ${n.r} loros.`],
      en: n => [`Tonight, ${n.t} parrots are sleeping in ${n.a} trees. Every tree has the same number of parrots.`, 'How many parrots are sleeping in each tree?', `${n.r} parrots are sleeping in each tree.`] },
    { id: 'reading', kind: 'share', icon: '📖',
      es: n => [`Nube ha leído un libro de ${n.t} páginas en ${n.a} días. Cada día ha leído el mismo número de páginas.`, '¿Cuántas páginas ha leído cada día?', `Ha leído ${n.r} páginas cada día.`],
      en: n => [`Nube read a book of ${n.t} pages in ${n.a} days, with the same number of pages every day.`, 'How many pages did Nube read each day?', `Nube read ${n.r} pages each day.`] },
    { id: 'mangos', kind: 'share', icon: '🥭',
      es: n => [`Un grupo de ${n.a} amigos recoge ${n.t} mangos. Se los reparten en partes iguales.`, '¿Cuántos mangos le tocan a cada uno?', `A cada uno le tocan ${n.r} mangos.`],
      en: n => [`A group of ${n.a} friends picks ${n.t} mangoes and shares them equally.`, 'How many mangoes does each friend get?', `Each friend gets ${n.r} mangoes.`] },
    { id: 'bracelets', kind: 'share', icon: '📿',
      es: n => [`Luna usa ${n.t} perlas para hacer ${n.a} pulseras iguales.`, '¿Cuántas perlas lleva cada pulsera?', `Cada pulsera lleva ${n.r} perlas.`],
      en: n => [`Luna uses ${n.t} pearls to make ${n.a} bracelets that are all the same.`, 'How many pearls are on each bracelet?', `There are ${n.r} pearls on each bracelet.`] },
    { id: 'chairs', kind: 'share', icon: '🎤',
      es: n => [`Kiwi va a dar un concierto. Coloca ${n.t} sillas en ${n.a} filas iguales.`, '¿Cuántas sillas hay en cada fila?', `Hay ${n.r} sillas en cada fila.`],
      en: n => [`Kiwi is giving a concert and sets out ${n.t} chairs in ${n.a} equal rows.`, 'How many chairs are in each row?', `There are ${n.r} chairs in each row.`] },

    /* ---------- how many groups ---------- */
    { id: 'chocolate', kind: 'group', icon: '🍫',
      es: n => [`Pepa ha hecho ${n.t} bombones. Los guarda en cajas de ${n.b}.`, '¿Cuántas cajas llena?', `Llena ${n.r} cajas.`],
      en: n => [`Pepa has made ${n.t} chocolates. She packs them in boxes of ${n.b}.`, 'How many boxes does she fill?', `She fills ${n.r} boxes.`] },
    { id: 'crossing', kind: 'group', icon: '🌊',
      es: n => [`Un grupo de ${n.t} loros quiere cruzar el mar. En cada barca caben ${n.b}.`, '¿Cuántas barcas necesitan?', `Necesitan ${n.r} barcas.`],
      en: n => [`A group of ${n.t} parrots wants to cross the sea. Each boat can carry ${n.b} of them.`, 'How many boats do they need?', `They need ${n.r} boats.`] },
    { id: 'crowns', kind: 'group', icon: '🌼',
      es: n => [`Para hacer una corona hacen falta ${n.b} margaritas. Luna tiene ${n.t} margaritas.`, '¿Cuántas coronas puede hacer?', `Puede hacer ${n.r} coronas.`],
      en: n => [`It takes ${n.b} daisies to make a crown. Luna has ${n.t} daisies.`, 'How many crowns can Luna make?', `Luna can make ${n.r} crowns.`] },
    { id: 'juice', kind: 'group', icon: '🍹',
      es: n => [`Un zumo de piña cuesta ${n.b} plumas. Tiki tiene ${n.t} plumas.`, '¿Cuántos zumos puede comprar?', `Puede comprar ${n.r} zumos.`],
      en: n => [`A pineapple juice costs ${n.b} feathers. Tiki has ${n.t} feathers.`, 'How many juices can Tiki buy?', `Tiki can buy ${n.r} juices.`] },
    { id: 'bedtime', kind: 'group', icon: '⭐',
      es: n => [`Coco empieza un libro de ${n.t} páginas y lee ${n.b} páginas cada noche.`, '¿Cuántas noches tarda en terminarlo?', `Tarda ${n.r} noches.`],
      en: n => [`Coco starts a book of ${n.t} pages and reads ${n.b} pages every night.`, 'How many nights does it take to finish the book?', `It takes ${n.r} nights.`] },
    { id: 'sunflowers', kind: 'group', icon: '🌞',
      es: n => [`Nube planta ${n.t} girasoles en filas de ${n.b}.`, '¿Cuántas filas de girasoles hay?', `Hay ${n.r} filas.`],
      en: n => [`Nube plants ${n.t} sunflowers in rows of ${n.b}.`, 'How many rows of sunflowers are there?', `There are ${n.r} rows.`] },
    { id: 'bags', kind: 'group', icon: '🎁',
      es: n => [`Lima prepara bolsas de regalo con ${n.b} caramelos en cada una. Tiene ${n.t} caramelos.`, '¿Cuántas bolsas puede llenar?', `Puede llenar ${n.r} bolsas.`],
      en: n => [`Lima is making gift bags with ${n.b} candies in each one. There are ${n.t} candies to use.`, 'How many bags can Lima fill?', `Lima can fill ${n.r} bags.`] },

    /* ---------- adding ---------- */
    { id: 'berries', kind: 'add', icon: '🍓',
      es: n => [`Pepa recoge ${n.x} fresas por la mañana. Por la tarde recoge ${n.y}.`, '¿Cuántas fresas recoge en todo el día?', `Recoge ${n.r} fresas.`],
      en: n => [`Pepa picks ${n.x} strawberries in the morning and ${n.y} in the afternoon.`, 'How many strawberries does she pick that day?', `She picks ${n.r} strawberries.`] },
    { id: 'landing', kind: 'add', icon: '🌳',
      es: n => [`Hay ${n.x} loros en un árbol muy grande. Llegan volando otros ${n.y}.`, '¿Cuántos loros hay ahora en el árbol?', `Ahora hay ${n.r} loros.`],
      en: n => [`There are ${n.x} parrots in a very big tree. Another ${n.y} fly in and join them.`, 'How many parrots are in the tree now?', `There are ${n.r} parrots now.`] },
    { id: 'marbles', kind: 'add', icon: '🔮',
      es: n => [`Kiwi tiene ${n.x} canicas. Luna tiene ${n.y} más que Kiwi.`, '¿Cuántas canicas tiene Luna?', `Luna tiene ${n.r} canicas.`],
      en: n => [`Kiwi has ${n.x} marbles. Luna has ${n.y} more than Kiwi.`, 'How many marbles does Luna have?', `Luna has ${n.r} marbles.`] },
    { id: 'gift', kind: 'add', icon: '💌',
      es: n => [`Tiki regala ${n.y} pegatinas a Nube y todavía le quedan ${n.x}.`, '¿Cuántas pegatinas tenía Tiki antes de regalarlas?', `Tenía ${n.r} pegatinas.`],
      en: n => [`Tiki gives ${n.y} stickers to Nube and still has ${n.x} left.`, 'How many stickers did Tiki have before giving any away?', `Tiki had ${n.r} stickers.`] },
    { id: 'cargo', kind: 'add', icon: '🥥',
      es: n => [`Un barco sale del puerto con ${n.x} cocos. En la siguiente isla suben ${n.y} cocos más.`, '¿Cuántos cocos lleva ahora el barco?', `Lleva ${n.r} cocos.`],
      en: n => [`A ship leaves the harbor with ${n.x} coconuts. At the next island, ${n.y} more are loaded.`, 'How many coconuts is the ship carrying now?', `It is carrying ${n.r} coconuts.`] },

    /* ---------- taking away, what is missing, the difference ---------- */
    { id: 'snack', kind: 'sub', icon: '🌰',
      es: n => [`Pepa tiene ${n.x} nueces y se come ${n.y}.`, '¿Cuántas nueces le quedan?', `Le quedan ${n.r} nueces.`],
      en: n => [`Pepa has ${n.x} nuts and eats ${n.y} of them.`, 'How many nuts does she have left?', `She has ${n.r} nuts left.`] },
    { id: 'beach', kind: 'sub', icon: '🏖️',
      es: n => [`Había ${n.x} loros en la playa, pero ${n.y} se han ido volando.`, '¿Cuántos loros quedan en la playa?', `Quedan ${n.r} loros.`],
      en: n => [`There were ${n.x} parrots on the beach, but ${n.y} have flown away.`, 'How many parrots are still on the beach?', `${n.r} parrots are still there.`] },
    { id: 'pineapples', kind: 'sub', icon: '🍍',
      es: n => [`Coco ha recogido ${n.x} piñas y Nube ha recogido ${n.y}.`, '¿Cuántas piñas más ha recogido Coco que Nube?', `Coco ha recogido ${n.r} piñas más.`],
      en: n => [`Coco has picked ${n.x} pineapples and Nube has picked ${n.y}.`, 'How many more pineapples has Coco picked than Nube?', `Coco has picked ${n.r} more.`] },
    { id: 'butterflies', kind: 'sub', icon: '🦋',
      es: n => [`Luna quiere dibujar ${n.x} mariposas. Ya ha dibujado ${n.y}.`, '¿Cuántas mariposas le faltan?', `Le faltan ${n.r} mariposas.`],
      en: n => [`Luna wants to draw ${n.x} butterflies and has already drawn ${n.y}.`, 'How many butterflies are left to draw?', `There are ${n.r} butterflies left to draw.`] },
    { id: 'bookmark', kind: 'sub', icon: '🔖',
      es: n => [`El cuento de Pepa tiene ${n.x} páginas. Ya ha leído ${n.y}.`, '¿Cuántas páginas le faltan por leer?', `Le faltan ${n.r} páginas.`],
      en: n => [`Pepa's storybook has ${n.x} pages. She has already read ${n.y} of them.`, 'How many pages does she still have to read?', `She still has ${n.r} pages to read.`] },
    { id: 'balloons', kind: 'sub', icon: '🎈',
      es: n => [`Tiki ha inflado ${n.x} globos. Lima ha inflado ${n.y} menos que Tiki.`, '¿Cuántos globos ha inflado Lima?', `Lima ha inflado ${n.r} globos.`],
      en: n => [`Tiki has blown up ${n.x} balloons. Lima has blown up ${n.y} fewer than Tiki.`, 'How many balloons has Lima blown up?', `Lima has blown up ${n.r} balloons.`] },

    /* ---------- two steps: equal groups, then some fewer or some more ---------- */
    { id: 'picnic', kind: 'timesMinus', icon: '🍒',
      es: n => [`Pepa tiene ${n.a} bolsas con ${n.b} cerezas en cada una. Se come ${n.c} cerezas.`, '¿Cuántas cerezas le quedan?', `Le quedan ${n.r} cerezas.`],
      en: n => [`Pepa has ${n.a} bags with ${n.b} cherries in each one. She eats ${n.c} cherries.`, 'How many cherries does she have left?', `She has ${n.r} cherries left.`] },
    { id: 'candles', kind: 'timesMinus', icon: '🎂',
      es: n => [`Luna compra ${n.a} cajas de ${n.b} velas. Al abrirlas ve que hay ${n.c} velas rotas.`, '¿Cuántas velas están bien?', `Hay ${n.r} velas que están bien.`],
      en: n => [`Luna buys ${n.a} boxes of ${n.b} candles. When they are opened, ${n.c} of the candles are broken.`, 'How many candles are not broken?', `${n.r} candles are not broken.`] },
    { id: 'bakery', kind: 'timesMinus', icon: '🧁',
      es: n => [`Lima hornea ${n.a} bandejas de ${n.b} magdalenas y regala ${n.c} a Tiki.`, '¿Cuántas magdalenas le quedan a Lima?', `Le quedan ${n.r} magdalenas.`],
      en: n => [`Lima bakes ${n.a} trays of ${n.b} muffins and gives ${n.c} muffins to Tiki.`, 'How many muffins does Lima have left?', `Lima has ${n.r} muffins left.`] },
    { id: 'savings', kind: 'timesMinus', icon: '🎩',
      es: n => [`Kiwi ahorra ${n.b} plumas cada semana durante ${n.a} semanas. Después gasta ${n.c} plumas en un sombrero.`, '¿Cuántas plumas le quedan?', `Le quedan ${n.r} plumas.`],
      en: n => [`Kiwi saves ${n.b} feathers every week for ${n.a} weeks, and then spends ${n.c} feathers on a hat.`, 'How many feathers does Kiwi have left?', `Kiwi has ${n.r} feathers left.`] },
    { id: 'roses', kind: 'timesPlus', icon: '🌹',
      es: n => [`En el jardín hay ${n.a} filas de ${n.b} rosas. Pepa planta ${n.c} rosas más.`, '¿Cuántas rosas hay ahora en el jardín?', `Ahora hay ${n.r} rosas.`],
      en: n => [`The garden has ${n.a} rows of ${n.b} roses. Pepa plants ${n.c} more.`, 'How many roses are in the garden now?', `There are ${n.r} roses now.`] },
    { id: 'baskets', kind: 'timesPlus', icon: '🍋',
      es: n => [`Coco llena ${n.a} cestas con ${n.b} limones en cada una, y todavía le sobran ${n.c} limones.`, '¿Cuántos limones tiene Coco en total?', `Tiene ${n.r} limones.`],
      en: n => [`Coco fills ${n.a} baskets with ${n.b} lemons each and still has ${n.c} lemons left over.`, 'How many lemons does Coco have altogether?', `Coco has ${n.r} lemons.`] },
    { id: 'thickbook', kind: 'timesPlus', icon: '📚',
      es: n => [`Nube lee ${n.b} páginas cada día. Después de ${n.a} días, le faltan ${n.c} páginas para acabar el libro.`, '¿Cuántas páginas tiene el libro?', `El libro tiene ${n.r} páginas.`],
      en: n => [`Nube reads ${n.b} pages a day. After ${n.a} days, there are still ${n.c} pages to go.`, 'How many pages does the book have?', `The book has ${n.r} pages.`] },
    { id: 'concert', kind: 'timesPlus', icon: '🎟️',
      es: n => [`Una entrada para el concierto cuesta ${n.b} plumas. Tiki compra ${n.a} entradas y un zumo de ${n.c} plumas.`, '¿Cuántas plumas gasta en total?', `Gasta ${n.r} plumas.`],
      en: n => [`A concert ticket costs ${n.b} feathers. Tiki buys ${n.a} tickets, and a juice for ${n.c} feathers.`, 'How many feathers does Tiki spend altogether?', `Tiki spends ${n.r} feathers.`] },

    /* ---------- two steps: put together or take away, then share ---------- */
    { id: 'together', kind: 'addShare', icon: '🤝',
      es: n => [`Pepa encuentra ${n.x} semillas y Kiwi encuentra ${n.y}. Las juntan y las reparten por igual entre ${n.a} pollitos.`, '¿Cuántas semillas recibe cada pollito?', `Cada pollito recibe ${n.r} semillas.`],
      en: n => [`Pepa finds ${n.x} seeds and Kiwi finds ${n.y}. They put them together and share them equally among ${n.a} chicks.`, 'How many seeds does each chick get?', `Each chick gets ${n.r} seeds.`] },
    { id: 'pearls', kind: 'addShare', icon: '👑',
      es: n => [`Luna tiene ${n.x} perlas blancas y ${n.y} perlas rosas. Con todas ellas hace ${n.a} collares, y todos llevan el mismo número de perlas.`, '¿Cuántas perlas lleva cada collar?', `Cada collar lleva ${n.r} perlas.`],
      en: n => [`Luna has ${n.x} white pearls and ${n.y} pink pearls, and uses them all to make ${n.a} necklaces. Every necklace has the same number of pearls.`, 'How many pearls are on each necklace?', `There are ${n.r} pearls on each necklace.`] },
    { id: 'treats', kind: 'subShare', icon: '🍩',
      es: n => [`Lima hace ${n.x} rosquillas y se come ${n.y}. Reparte las demás por igual entre ${n.a} amigos.`, '¿Cuántas rosquillas recibe cada amigo?', `Cada amigo recibe ${n.r} rosquillas.`],
      en: n => [`Lima makes ${n.x} doughnuts and eats ${n.y} of them. The rest are shared equally among ${n.a} friends.`, 'How many doughnuts does each friend get?', `Each friend gets ${n.r} doughnuts.`] },
    { id: 'ripe', kind: 'subShare', icon: '🍌',
      es: n => [`Coco recoge ${n.x} plátanos, pero ${n.y} están verdes y los aparta. Guarda los demás en ${n.a} cajas, los mismos en cada una.`, '¿Cuántos plátanos hay en cada caja?', `Hay ${n.r} plátanos en cada caja.`],
      en: n => [`Coco picks ${n.x} bananas, but ${n.y} are not ripe and are put aside. The others go into ${n.a} boxes, with the same number in each box.`, 'How many bananas are in each box?', `There are ${n.r} bananas in each box.`] },

    /* ---------- two steps: what goes in each one, then all of them ---------- */
    { id: 'fruit', kind: 'sumTimes', icon: '🧺',
      es: n => [`Pepa prepara ${n.a} cestas de fruta. En cada cesta pone ${n.x} mangos y ${n.y} plátanos.`, '¿Cuántas frutas pone en total?', `Pone ${n.r} frutas.`],
      en: n => [`Pepa prepares ${n.a} fruit baskets. She puts ${n.x} mangoes and ${n.y} bananas in each basket.`, 'How many pieces of fruit does she use altogether?', `She uses ${n.r} pieces of fruit.`] },
    { id: 'bouquets', kind: 'sumTimes', icon: '💐',
      es: n => [`Nube hace ${n.a} ramos. Cada ramo lleva ${n.x} flores rojas y ${n.y} flores amarillas.`, '¿Cuántas flores usa Nube en total?', `Usa ${n.r} flores.`],
      en: n => [`Nube makes ${n.a} bouquets. Each one has ${n.x} red flowers and ${n.y} yellow flowers.`, 'How many flowers does Nube use altogether?', `Nube uses ${n.r} flowers.`] },

    /* ---------- two steps: share, then some more or some fewer ---------- */
    { id: 'lucky', kind: 'sharePlus', icon: '🐣',
      es: n => [`Pepa reparte ${n.t} semillas por igual entre ${n.a} pollitos. Después, cada pollito encuentra ${n.c} semillas más.`, '¿Cuántas semillas tiene ahora cada pollito?', `Cada pollito tiene ${n.r} semillas.`],
      en: n => [`Pepa shares ${n.t} seeds equally among ${n.a} chicks. Then each chick finds ${n.c} more seeds.`, 'How many seeds does each chick have now?', `Each chick has ${n.r} seeds.`] },
    { id: 'balls', kind: 'shareMinus', icon: '⚽',
      es: n => [`Tiki reparte ${n.t} pelotas por igual en ${n.a} cestos. Luego saca ${n.c} pelotas del primer cesto para jugar.`, '¿Cuántas pelotas quedan en el primer cesto?', `Quedan ${n.r} pelotas en el primer cesto.`],
      en: n => [`Tiki puts ${n.t} balls into ${n.a} baskets, the same number in each. Then Tiki takes ${n.c} balls out of the first basket to play.`, 'How many balls are left in the first basket?', `There are ${n.r} balls left in the first basket.`] }
  ];

  /* ---------- numbers ---------- */
  const between = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  // for adding and taking away: often two numbers that could also be multiplied or divided, so the
  // numbers alone never tell what to do
  function twoNumbers() {
    if (Math.random() < .6) { const y = between(3, 9), k = between(3, 9); return { x: y * k, y }; }
    const y = between(11, 35); return { x: y + between(4, 45), y };
  }

  /* ---------- kinds ----------
     numbers(a, b)  the numbers of the story, from two factors of 2 to 9
     steps(n)       how to work it out: [[x, sign, y], ...]. From the second step on, x is the result so far
     wrong(n)       calculations that look right but do not fit, written the same way
     fact(n)        the multiplication it practises, if any
     bars(n)        its picture: rows of bars [{ w, text, off, gap }], with an optional `all` above and `below` */
  const part = (w, text = '', more) => ({ w, text, ...more });
  const times = (count, make) => Array.from({ length: count }, make);
  const small = (value, whole) => Math.min(.45, Math.max(.16, value / whole));
  const KINDS = {
    times: {
      numbers: (a, b) => ({ a, b, r: a * b }), steps: n => [[n.a, '×', n.b]], fact: n => [n.a, n.b],
      wrong: n => [[[n.a, '+', n.b]], [[Math.max(n.a, n.b), '−', Math.min(n.a, n.b)]], [[Math.max(n.a, n.b), '÷', Math.min(n.a, n.b)]]],
      bars: n => [{ all: '?', parts: times(n.a, () => part(1, n.b)) }]
    },
    share: {
      numbers: (a, b) => ({ a, t: a * b, r: b }), steps: n => [[n.t, '÷', n.a]], fact: n => [n.a, n.r],
      wrong: n => [[[n.t, '−', n.a]], [[n.t, '×', n.a]], [[n.t, '+', n.a]]],
      bars: n => [{ all: n.t, parts: times(n.a, () => part(1, '?')) }]
    },
    group: {
      numbers: (a, b) => ({ b, t: a * b, r: a }), steps: n => [[n.t, '÷', n.b]], fact: n => [n.b, n.r],
      wrong: n => [[[n.t, '−', n.b]], [[n.t, '×', n.b]], [[n.t, '+', n.b]]],
      bars: n => [{ all: n.t, below: '? × ' + n.b, parts: [part(1, n.b), part(1, n.b), part(2, '· · ·', { gap: true }), part(1, n.b)] }]
    },
    add: {
      numbers: () => { const n = twoNumbers(); return { ...n, r: n.x + n.y }; }, steps: n => [[n.x, '+', n.y]],
      wrong: n => [[[n.x, '−', n.y]], [[n.x, '÷', n.y]], [[n.x, '×', n.y]]],
      bars: n => [{ all: '?', parts: [part(1, n.x), part(small(n.y, n.x), n.y)] }]
    },
    sub: {
      numbers: () => { const n = twoNumbers(); return { ...n, r: n.x - n.y }; }, steps: n => [[n.x, '−', n.y]],
      wrong: n => [[[n.x, '+', n.y]], [[n.x, '÷', n.y]], [[n.x, '×', n.y]]],
      bars: n => [{ all: n.x, parts: [part(small(n.y, n.x), n.y, { off: true }), part(1 - small(n.y, n.x), '?')] }]
    },
    timesMinus: {
      numbers: (a, b) => { const c = between(2, Math.min(9, a * b - 2)); return { a, b, c, r: a * b - c }; },
      steps: n => [[n.a, '×', n.b], [0, '−', n.c]], fact: n => [n.a, n.b],
      wrong: n => [[[n.a, '×', n.b], [0, '+', n.c]], [[n.a, '+', n.b], [0, '−', n.c]], [[n.a, '×', n.b]]],
      bars: n => { const off = n.a * small(n.c, n.a * n.b); return [{ parts: times(n.a, () => part(1, n.b)) }, { parts: [part(n.a - off, '?'), part(off, n.c, { off: true })] }]; }
    },
    timesPlus: {
      numbers: (a, b) => { const c = between(2, 9); return { a, b, c, r: a * b + c }; },
      steps: n => [[n.a, '×', n.b], [0, '+', n.c]], fact: n => [n.a, n.b],
      wrong: n => [[[n.a, '×', n.b], [0, '−', n.c]], [[n.a, '+', n.b], [0, '+', n.c]], [[n.a, '×', n.b]]],
      bars: n => [{ all: '?', parts: [...times(n.a, () => part(1, n.b)), part(Math.max(.6, Math.min(1.5, n.c / n.b)), n.c)] }]
    },
    addShare: {
      numbers: (a, b) => { const all = a * b, y = between(2, Math.max(2, Math.floor((all - 1) / 2))); return { a, x: all - y, y, r: b }; },
      steps: n => [[n.x, '+', n.y], [0, '÷', n.a]], fact: n => [n.a, n.r],
      wrong: n => [[[n.x, '+', n.y]], [[n.x, '−', n.y], [0, '÷', n.a]], [[n.x, '+', n.y], [0, '−', n.a]]],
      bars: n => { const y = n.a * small(n.y, n.x + n.y); return [{ parts: [part(n.a - y, n.x), part(y, n.y)] }, { parts: times(n.a, () => part(1, '?')) }]; }
    },
    subShare: {
      numbers: (a, b) => { const y = between(2, 9); return { a, x: a * b + y, y, r: b }; },
      steps: n => [[n.x, '−', n.y], [0, '÷', n.a]], fact: n => [n.a, n.r],
      wrong: n => [[[n.x, '−', n.y]], [[n.x, '+', n.y], [0, '÷', n.a]], [[n.x, '−', n.y], [0, '−', n.a]]],
      bars: n => { const y = Math.max(.7, n.a * small(n.y, n.x)); return [{ all: n.x, parts: [...times(n.a, () => part(1, '?')), part(y, n.y, { off: true })] }]; }
    },
    sumTimes: {
      numbers: (a, b) => { const y = between(2, b - 2); return { a, x: b - y, y, r: a * b }; }, minB: 4,
      steps: n => [[n.x, '+', n.y], [0, '×', n.a]], fact: n => [n.a, n.x + n.y],
      wrong: n => [[[n.x, '+', n.y]], [[n.a, '×', n.x], [0, '+', n.y]], [[n.x, '+', n.y], [0, '+', n.a]]],
      bars: n => [{ all: '?', parts: times(n.a, () => part(1, n.x + '+' + n.y)) }]
    },
    sharePlus: {
      numbers: (a, b) => { const c = between(2, 9); return { a, t: a * b, c, r: b + c }; },
      steps: n => [[n.t, '÷', n.a], [0, '+', n.c]], fact: n => [n.a, n.t / n.a],
      wrong: n => [[[n.t, '÷', n.a]], [[n.t, '÷', n.a], [0, '−', n.c]], [[n.t, '−', n.a], [0, '+', n.c]]],
      bars: n => [{ all: n.t, parts: times(n.a, () => part(1)) }, { below: '?', parts: [part(1), part(Math.max(.6, Math.min(n.a - 1, n.c * n.a / n.t)), '+' + n.c)] }]
    },
    shareMinus: {
      numbers: (a, b) => { const c = between(2, b - 2); return { a, t: a * b, c, r: b - c }; }, minB: 4,
      steps: n => [[n.t, '÷', n.a], [0, '−', n.c]], fact: n => [n.a, n.t / n.a],
      wrong: n => [[[n.t, '÷', n.a]], [[n.t, '÷', n.a], [0, '+', n.c]], [[n.t, '−', n.a], [0, '−', n.c]]],
      bars: n => [{ all: n.t, parts: times(n.a, () => part(1)) }, { below: '? + ' + n.c, parts: [part(1)] }]
    }
  };
  KINDS.asMany = { ...KINDS.times, minA: 3, bars: n => [{ parts: [part(1, n.b)] }, { all: '?', parts: times(n.a, () => part(1, n.b)) }] };

  /* ---------- working things out ---------- */
  const DO = { '+': (x, y) => x + y, '−': (x, y) => x - y, '×': (x, y) => x * y, '÷': (x, y) => x / y };
  /* The same steps with their results: [{ x, sign, y, r }] */
  function workOut(steps) {
    let soFar = 0;
    return steps.map(([x, sign, y], i) => { const from = i ? soFar : x; soFar = DO[sign](from, y); return { x: from, sign, y, r: soFar }; });
  }
  const result = steps => workOut(steps).pop().r;
  const sound = steps => workOut(steps).every(s => Number.isInteger(s.r) && s.r > 0);

  /* Two calculations that do not fit, whose results are whole numbers and different from the answer. */
  function wrongCalcs({ kind, n }) {
    const seen = new Set([result(KINDS[kind].steps(n))]);
    return KINDS[kind].wrong(n).filter(s => { const ok = sound(s) && !seen.has(result(s)); if (ok) seen.add(result(s)); return ok; });
  }

  /* ---------- what the player has done, kept in this browser only ----------
     book: { story id: times solved }   recent: the last stories told, so they do not come back soon
     level: 1 to 3, how much of a round is two-step stories. It follows how she does and is never shown. */
  const KEY = MP.STORIES_KEY, RECENT = 30;
  const EMPTY = () => ({ book: {}, recent: [], level: 1, rounds: 0 });
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.book) return { ...EMPTY(), ...s }; } catch (e) {} return EMPTY(); }
  function change(fn) { const s = load(); fn(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} return s; }
  /* Adds a solved story to the storybook. Returns true the first time. */
  function solved(id) { let first; change(s => { first = !s.book[id]; s.book[id] = (s.book[id] || 0) + 1; }); return first; }
  /* Ends a round: `good` of `all` stories were right at the first try. */
  function roundDone(good, all) {
    change(s => { s.rounds++; s.level = Math.max(1, Math.min(3, s.level + (good >= all - 1 ? 1 : good <= all / 3 ? -1 : 0))); });
  }

  /* ---------- choosing the stories of a round ---------- */
  const TWO = ['timesMinus', 'timesPlus', 'addShare', 'subShare', 'sumTimes', 'sharePlus', 'shareMinus'];
  // each place in a round lists the kinds it can take. Easier rounds have fewer two-step stories
  const PLANS = {
    1: [['times'], ['add', 'sub'], ['share'], ['times', 'asMany', 'group'], ['timesMinus', 'timesPlus']],
    2: [['times', 'asMany'], ['add', 'sub'], ['share', 'group'], ['timesMinus', 'timesPlus'], TWO],
    3: [['add', 'sub'], ['times', 'asMany', 'share'], ['group', 'asMany'], TWO, TWO]
  };
  const EASY = 5; // when few multiplications are known yet, stories use tables up to this one
  /* The multiplications to use, as [a, b]: those she already knows, so that the reading is what is new.
     Those with a 1 are left out, because "1 nests" is not a sentence. first: keys to use before the others. */
  function factors(first) {
    const all = MP.collection().filter(f => f.a > 1), known = all.filter(f => f.stage > MP.EGG);
    const pool = known.length >= 10 ? known : [...new Set([...known, ...all.filter(f => f.a <= EASY && f.b <= EASY)])];
    const rank = f => first.includes(f.key) ? 0 : 1;
    return MP.shuffle([...new Set([...pool, ...all.filter(f => !rank(f))])]).sort((x, y) => rank(x) - rank(y)).map(f => Math.random() < .5 ? [f.a, f.b] : [f.b, f.a]);
  }
  /* Picks `count` different stories: [{ id, kind, icon, n }] */
  function choose(count, first = []) {
    const { book, recent, level } = load(), pairs = factors(first), used = new Set();
    const [easy, ...others] = PLANS[level], plan = [easy, ...MP.shuffle([...others])];
    const stories = times(count, (_, i) => {
      const kinds = plan[i % plan.length];
      // the ones told longest ago, and among those never told, the ones not in the storybook
      const age = s => recent.indexOf(s.id);
      const [story] = MP.shuffle(STORIES.filter(s => kinds.includes(s.kind) && !used.has(s.id))).sort((x, y) => age(x) - age(y) || !!book[x.id] - !!book[y.id]);
      used.add(story.id);
      const { minA = 2, minB = 2, numbers } = KINDS[story.kind];
      const fits = ([a, b]) => a >= minA && b >= minB;
      const at = Math.max(0, pairs.findIndex(p => fits(p) || fits([p[1], p[0]])));
      let [pair] = pairs.splice(at, 1);
      if (!pair || !(fits(pair) || fits([pair[1], pair[0]]))) pair = [4, 5];
      if (!fits(pair)) pair = [pair[1], pair[0]];
      return { id: story.id, kind: story.kind, icon: story.icon, n: numbers(...pair) };
    });
    change(s => { s.recent = [...s.recent.filter(id => !used.has(id)), ...used].slice(-RECENT); });
    return stories;
  }

  const byId = Object.fromEntries(STORIES.map(s => [s.id, s]));
  return {
    KINDS, STORIES, choose, solved, roundDone, load, workOut, result, wrongCalcs,
    /* { story, question, answer } in the given language */
    tell: ({ id, n }, lang) => { const [story, question, answer] = byId[id][lang](n); return { story, question, answer }; },
    steps: ({ kind, n }) => KINDS[kind].steps(n),
    fact: ({ kind, n }) => KINDS[kind].fact ? KINDS[kind].fact(n) : null
  };
})();
