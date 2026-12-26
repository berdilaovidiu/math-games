/*
 * The word problems of Pepa's Stories. Together they tell the tale of Pepa's journey: the storm, the islands,
 * the lost eggs, the flight home and the party. Each one is written on its own in Spanish and in English.
 *
 * A story belongs to a kind, and the kind says which numbers it gets, how it is worked out, which
 * calculations look right but do not fit, and what to tell the player who picks one of those.
 *
 * Every number in a story is 2 or more, so its nouns are always plural. Keep it that way: a story
 * must read well with any numbers its kind can give, and have one clear answer.
 *
 * To add a story, put it where it belongs in CHAPTERS: { id, kind, icon, es, en }. es and en are
 * n => [what happens, the question, the answer as a sentence]. An id is never reused or renamed,
 * because the player's storybook remembers it. (An id may no longer match
 * its story, because the first stories were rewritten.) A story must also make sense on its own.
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
  /* The tale of the journey, in the order it is told. A chapter: { es, en, pages: [stories] } */
  const CHAPTERS = [
    { es: 'La gran tormenta', en: 'The great storm', pages: [
      { id: 'songs', kind: 'times', icon: '⚡',
        es: n => [`Llega una tormenta terrible a la isla de Pepa. Cada hora caen ${n.b} rayos.`, `¿Cuántos rayos caen en ${n.a} horas?`, `Caen ${n.r} rayos.`],
        en: n => [`A terrible storm reaches Pepa's island. Lightning strikes ${n.b} times every hour.`, `How many times does lightning strike in ${n.a} hours?`, `Lightning strikes ${n.r} times.`] },
      { id: 'beach', kind: 'sub', icon: '🌪️',
        es: n => [`En los árboles de Pepa había ${n.x} nidos. El viento se lleva ${n.y}.`, '¿Cuántos nidos quedan en los árboles?', `Quedan ${n.r} nidos.`],
        en: n => [`There were ${n.x} nests in Pepa's trees. The wind blows ${n.y} of them away.`, 'How many nests are left in the trees?', `There are ${n.r} nests left.`] },
      { id: 'snack', kind: 'sub', icon: '🕯️',
        es: n => [`Pepa había encendido ${n.x} farolillos. El viento apaga ${n.y}.`, '¿Cuántos farolillos siguen encendidos?', `Siguen encendidos ${n.r} farolillos.`],
        en: n => [`Pepa had lit ${n.x} lanterns. The wind blows out ${n.y} of them.`, 'How many lanterns are still lit?', `${n.r} lanterns are still lit.`] },
      { id: 'flight', kind: 'asMany', icon: '🍃',
        es: n => [`El viento arrastra un nido ${n.b} metros. Otro nido llega a ${n.a} veces esa distancia.`, '¿Cuántos metros arrastra el viento al segundo nido?', `Lo arrastra ${n.r} metros.`],
        en: n => [`The wind carries one nest ${n.b} meters away. It carries another one ${n.a} times as far.`, 'How many meters does the wind carry the second nest?', `It carries it ${n.r} meters.`] },
      { id: 'boxes', kind: 'share', icon: '🌿',
        es: n => [`Por la mañana, el viento se calma. Pepa recoge ${n.t} ramas caídas y hace ${n.a} montones iguales.`, '¿Cuántas ramas hay en cada montón?', `Hay ${n.r} ramas en cada montón.`],
        en: n => [`In the morning the wind dies down. Pepa picks up ${n.t} fallen branches and makes ${n.a} equal piles.`, 'How many branches are in each pile?', `There are ${n.r} branches in each pile.`] },
      { id: 'roses', kind: 'timesPlus', icon: '🔨',
        es: n => [`Pepa arregla ${n.a} nidos rotos con ${n.b} ramitas cada uno, y todavía le sobran ${n.c} ramitas.`, '¿Cuántas ramitas tenía al empezar?', `Tenía ${n.r} ramitas.`],
        en: n => [`Pepa mends ${n.a} broken nests with ${n.b} twigs each and still has ${n.c} twigs left over.`, 'How many twigs did she have at the start?', `She had ${n.r} twigs.`] },
      { id: 'berries', kind: 'add', icon: '🔎',
        es: n => [`¡No queda ningún loro! Pepa busca pistas y encuentra ${n.x} plumas en la playa. Entre las rocas encuentra otras ${n.y}.`, '¿Cuántas plumas encuentra en total?', `Encuentra ${n.r} plumas.`],
        en: n => [`All the parrots are gone! Pepa looks for clues and finds ${n.x} feathers on the beach and ${n.y} among the rocks.`, 'How many feathers does she find altogether?', `She finds ${n.r} feathers.`] },
      { id: 'bags', kind: 'group', icon: '🎒',
        es: n => [`Pepa decide ir a buscarlos. Para el viaje guarda ${n.t} semillas en bolsitas de ${n.b}.`, '¿Cuántas bolsitas llena?', `Llena ${n.r} bolsitas.`],
        en: n => [`Pepa decides to go and look for them. She packs ${n.t} seeds for the trip in little bags of ${n.b}.`, 'How many bags does she fill?', `She fills ${n.r} bags.`] },
      { id: 'picnic', kind: 'timesMinus', icon: '🌰',
        es: n => [`También prepara ${n.a} saquitos con ${n.b} nueces en cada uno. Antes de salir se come ${n.c} nueces.`, '¿Cuántas nueces le quedan para el viaje?', `Le quedan ${n.r} nueces.`],
        en: n => [`She also packs ${n.a} pouches with ${n.b} nuts in each one. Before leaving, she eats ${n.c} nuts.`, 'How many nuts does she have left for the trip?', `She has ${n.r} nuts left.`] }
    ] },
    { es: 'Rumbo a las islas', en: 'Off to the islands', pages: [
      { id: 'bookmark', kind: 'sub', icon: '🗺️',
        es: n => [`Según el mapa, la primera isla está a ${n.x} kilómetros. Pepa ya ha volado ${n.y}.`, '¿Cuántos kilómetros le faltan?', `Le faltan ${n.r} kilómetros.`],
        en: n => [`The map says the first island is ${n.x} kilometers away. Pepa has already flown ${n.y} of them.`, 'How many kilometers does she still have to fly?', `She still has ${n.r} kilometers to fly.`] },
      { id: 'landing', kind: 'add', icon: '🌊',
        es: n => [`En una roca del mar descansan ${n.x} gaviotas. Llegan otras ${n.y} para contarle a Pepa lo que han visto.`, '¿Cuántas gaviotas hay ahora en la roca?', `Ahora hay ${n.r} gaviotas.`],
        en: n => [`${n.x} seagulls are resting on a rock in the sea. Another ${n.y} arrive to tell Pepa what they have seen.`, 'How many seagulls are on the rock now?', `There are ${n.r} seagulls now.`] },
      { id: 'boats', kind: 'times', icon: '⛵',
        es: n => [`Los pelícanos también quieren ayudar a buscar. Salen ${n.a} barcas, con ${n.b} pelícanos en cada una.`, '¿Cuántos pelícanos ayudan a Pepa?', `La ayudan ${n.r} pelícanos.`],
        en: n => [`The pelicans want to help with the search. ${n.a} boats set sail with ${n.b} pelicans in each one.`, 'How many pelicans are helping Pepa?', `${n.r} pelicans are helping her.`] },
      { id: 'laps', kind: 'times', icon: '🏝️',
        es: n => [`¡Una isla! Pepa da vueltas a su alrededor para verla bien. En cada vuelta tarda ${n.b} minutos.`, `¿Cuántos minutos tarda en dar ${n.a} vueltas?`, `Tarda ${n.r} minutos.`],
        en: n => [`An island! Pepa flies around it to take a good look. Each lap takes her ${n.b} minutes.`, `How many minutes do ${n.a} laps take?`, `They take ${n.r} minutes.`] },
      { id: 'palms', kind: 'times', icon: '🐾',
        es: n => [`En la arena hay ${n.a} rastros de loro. En cada rastro se ven ${n.b} huellas.`, '¿Cuántas huellas hay en total?', `Hay ${n.r} huellas.`],
        en: n => [`There are ${n.a} parrot trails in the sand, with ${n.b} footprints in each trail.`, 'How many footprints are there altogether?', `There are ${n.r} footprints.`] },
      { id: 'turtle', kind: 'asMany', icon: '🐢',
        es: n => [`Las huellas llevan hasta una vieja tortuga. Pepa tiene ${n.b} años y la tortuga tiene ${n.a} veces esa edad.`, '¿Cuántos años tiene la tortuga?', `La tortuga tiene ${n.r} años.`],
        en: n => [`The footprints lead to an old turtle. Pepa is ${n.b} years old, and the turtle is ${n.a} times as old.`, 'How old is the turtle?', `The turtle is ${n.r} years old.`] },
      { id: 'savings', kind: 'timesMinus', icon: '🧭',
        es: n => [`Pepa gana ${n.b} plumas en cada parada. Después de ${n.a} paradas, gasta ${n.c} plumas en una brújula.`, '¿Cuántas de esas plumas le quedan?', `Le quedan ${n.r} plumas.`],
        en: n => [`Pepa earns ${n.b} feathers at every stop. After ${n.a} stops, she spends ${n.c} feathers on a compass.`, 'How many of those feathers does she have left?', `She has ${n.r} feathers left.`] },
      { id: 'reading', kind: 'share', icon: '🌤️',
        es: n => [`Con la brújula, Pepa vuela ${n.t} kilómetros en ${n.a} días. Todos los días vuela la misma distancia.`, '¿Cuántos kilómetros vuela cada día?', `Vuela ${n.r} kilómetros cada día.`],
        en: n => [`With her compass, Pepa flies ${n.t} kilometers in ${n.a} days. She flies the same distance every day.`, 'How many kilometers does she fly each day?', `She flies ${n.r} kilometers each day.`] },
      { id: 'bedtime', kind: 'group', icon: '☁️',
        es: n => [`Una isla sigue escondida entre las nubes, a ${n.t} kilómetros. Pepa vuela ${n.b} kilómetros cada día.`, '¿Cuántos días tarda en llegar?', `Tarda ${n.r} días.`],
        en: n => [`One island is still hidden in the clouds, ${n.t} kilometers away. Pepa flies ${n.b} kilometers every day.`, 'How many days does it take her to get there?', `It takes her ${n.r} days.`] },
      { id: 'thickbook', kind: 'timesPlus', icon: '🌅',
        es: n => [`Pepa va hacia la Bahía de los huevos y vuela ${n.b} kilómetros cada día. Después de ${n.a} días, le faltan ${n.c} kilómetros para llegar.`, '¿Cuántos kilómetros tiene el viaje entero?', `El viaje tiene ${n.r} kilómetros.`],
        en: n => [`Pepa is heading for Egg bay and flies ${n.b} kilometers a day. After ${n.a} days, there are still ${n.c} kilometers to go.`, 'How many kilometers long is the whole trip?', `The trip is ${n.r} kilometers long.`] }
    ] },
    { es: 'La Bahía de los huevos', en: 'Egg bay', pages: [
      { id: 'nests', kind: 'times', icon: '🥚',
        es: n => [`¡Aquí están los nidos que se llevó el viento! Pepa encuentra ${n.a} nidos, con ${n.b} huevos en cada uno.`, '¿Cuántos huevos hay en total?', `Hay ${n.r} huevos en total.`],
        en: n => [`Here are the nests the wind blew away! Pepa finds ${n.a} nests with ${n.b} eggs in each one.`, 'How many eggs are there altogether?', `There are ${n.r} eggs altogether.`] },
      { id: 'pineapples', kind: 'sub', icon: '🍂',
        es: n => [`Los huevos tienen frío y hay que taparlos con hojas. Coco trae ${n.x} hojas y Nube trae ${n.y}.`, '¿Cuántas hojas más trae Coco que Nube?', `Coco trae ${n.r} hojas más.`],
        en: n => [`The eggs are cold and need a blanket of leaves. Coco brings ${n.x} leaves and Nube brings ${n.y}.`, 'How many more leaves does Coco bring than Nube?', `Coco brings ${n.r} more.`] },
      { id: 'mangos', kind: 'share', icon: '🦢',
        es: n => [`Un grupo de ${n.a} loros junta ${n.t} plumas suaves para los nidos. Todos traen las mismas.`, '¿Cuántas plumas trae cada loro?', `Cada loro trae ${n.r} plumas.`],
        en: n => [`A group of ${n.a} parrots gathers ${n.t} soft feathers for the nests. They all bring the same number.`, 'How many feathers does each parrot bring?', `Each parrot brings ${n.r} feathers.`] },
      { id: 'shellhunt', kind: 'asMany', icon: '🐚',
        es: n => [`Hay más huevos escondidos en la arena. Kiwi encuentra ${n.b}. Pepa encuentra ${n.a} veces esa cantidad.`, '¿Cuántos huevos encuentra Pepa?', `Pepa encuentra ${n.r} huevos.`],
        en: n => [`More eggs are hidden in the sand. Kiwi finds ${n.b}. Pepa finds ${n.a} times as many.`, 'How many eggs does Pepa find?', `Pepa finds ${n.r} eggs.`] },
      { id: 'chocolate', kind: 'group', icon: '🧺',
        es: n => [`Pepa ha reunido ${n.t} huevos perdidos. Los coloca en nidos nuevos, con ${n.b} huevos en cada nido.`, '¿Cuántos nidos necesita?', `Necesita ${n.r} nidos.`],
        en: n => [`Pepa has gathered ${n.t} lost eggs. She puts them in new nests, with ${n.b} eggs in each nest.`, 'How many nests does she need?', `She needs ${n.r} nests.`] },
      { id: 'fruit', kind: 'sumTimes', icon: '🎨',
        es: n => [`¡Qué huevos tan bonitos! Hay ${n.a} nidos. En cada nido hay ${n.x} huevos amarillos y ${n.y} verdes.`, '¿Cuántos huevos hay en total?', `Hay ${n.r} huevos.`],
        en: n => [`What pretty eggs! There are ${n.a} nests. Each nest has ${n.x} yellow eggs and ${n.y} green ones.`, 'How many eggs are there altogether?', `There are ${n.r} eggs.`] },
      { id: 'candles', kind: 'timesMinus', icon: '🐣',
        es: n => [`¡Crac! Hay ${n.a} nidos con ${n.b} huevos cada uno, y hoy se abren ${n.c} huevos.`, '¿Cuántos huevos quedan por abrirse?', `Quedan ${n.r} huevos por abrirse.`],
        en: n => [`Crack! There are ${n.a} nests with ${n.b} eggs each, and today ${n.c} of the eggs hatch.`, 'How many eggs have not hatched yet?', `${n.r} eggs have not hatched yet.`] },
      { id: 'seeds', kind: 'share', icon: '🌻',
        es: n => [`Los recién nacidos tienen hambre. Pepa reparte ${n.t} semillas entre ${n.a} pollitos y todos reciben las mismas.`, '¿Cuántas semillas recibe cada pollito?', `Cada pollito recibe ${n.r} semillas.`],
        en: n => [`The new chicks are hungry. Pepa shares ${n.t} seeds equally among ${n.a} chicks.`, 'How many seeds does each chick get?', `Each chick gets ${n.r} seeds.`] },
      { id: 'together', kind: 'addShare', icon: '🤝',
        es: n => [`¡Quieren más! Pepa trae ${n.x} semillas y Kiwi trae ${n.y}. Las juntan y las reparten por igual entre ${n.a} pollitos.`, '¿Cuántas semillas recibe cada pollito?', `Cada pollito recibe ${n.r} semillas.`],
        en: n => [`They want more! Pepa brings ${n.x} seeds and Kiwi brings ${n.y}. They put them together and share them equally among ${n.a} chicks.`, 'How many seeds does each chick get?', `Each chick gets ${n.r} seeds.`] },
      { id: 'lucky', kind: 'sharePlus', icon: '🐥',
        es: n => [`Pepa reparte ${n.t} moras por igual entre ${n.a} pollitos. Después, cada pollito encuentra ${n.c} moras más sin ayuda.`, '¿Cuántas moras tiene ahora cada pollito?', `Cada pollito tiene ${n.r} moras.`],
        en: n => [`Pepa shares ${n.t} blackberries equally among ${n.a} chicks. Then each chick finds ${n.c} more without any help.`, 'How many blackberries does each chick have now?', `Each chick has ${n.r} blackberries.`] }
    ] },
    { es: 'El acantilado, la laguna y el bosque', en: 'The cliff, the lagoon and the woods', pages: [
      { id: 'plant', kind: 'asMany', icon: '⛰️',
        es: n => [`Pepa llega al Acantilado del eco. La roca más baja mide ${n.b} metros. La más alta mide ${n.a} veces esa altura.`, '¿Cuántos metros mide la roca más alta?', `Mide ${n.r} metros.`],
        en: n => [`Pepa reaches Echo cliff. The lowest rock is ${n.b} meters high. The highest one is ${n.a} times as high.`, 'How many meters high is the highest rock?', `It is ${n.r} meters high.`] },
      { id: 'chairs', kind: 'share', icon: '📣',
        es: n => [`Desde arriba, ${n.a} loros llaman a los que faltan. Entre todos gritan ${n.t} veces, y cada uno grita las mismas.`, '¿Cuántas veces grita cada loro?', `Cada loro grita ${n.r} veces.`],
        en: n => [`From the top, ${n.a} parrots call out to the ones still missing. They call ${n.t} times in all, and each parrot calls the same number of times.`, 'How many times does each parrot call?', `Each parrot calls ${n.r} times.`] },
      { id: 'sunflowers', kind: 'group', icon: '🐸',
        es: n => [`¡Alguien contesta desde la Laguna del número perdido! Para cruzarla, Luna coloca ${n.t} piedras en filas de ${n.b}.`, '¿Cuántas filas de piedras hay?', `Hay ${n.r} filas.`],
        en: n => [`Someone answers from Lost number lagoon! To get across, Luna lays ${n.t} stones in rows of ${n.b}.`, 'How many rows of stones are there?', `There are ${n.r} rows.`] },
      { id: 'marbles', kind: 'add', icon: '🐟',
        es: n => [`Los peces señalan el camino. Coco cuenta ${n.x} peces y Luna cuenta ${n.y} más que Coco.`, '¿Cuántos peces cuenta Luna?', `Luna cuenta ${n.r} peces.`],
        en: n => [`The fish are showing the way. Coco counts ${n.x} fish, and Luna counts ${n.y} more than Coco.`, 'How many fish does Luna count?', `Luna counts ${n.r} fish.`] },
      { id: 'garden', kind: 'times', icon: '🌳',
        es: n => [`En el Bosque de los susurros, los árboles saben dónde hay loros. Pepa escucha a ${n.a} árboles, y cada uno le cuenta ${n.b} secretos.`, '¿Cuántos secretos escucha Pepa?', `Escucha ${n.r} secretos.`],
        en: n => [`In the Whispering woods, the trees know where parrots hide. Pepa listens to ${n.a} trees, and each one tells her ${n.b} secrets.`, 'How many secrets does Pepa hear?', `She hears ${n.r} secrets.`] },
      { id: 'butterflies', kind: 'sub', icon: '✨',
        es: n => [`Se hace de noche. Para iluminar el bosque hacen falta ${n.x} luciérnagas y ya han llegado ${n.y}.`, '¿Cuántas luciérnagas faltan?', `Faltan ${n.r} luciérnagas.`],
        en: n => [`Night is falling. It takes ${n.x} fireflies to light up the woods, and ${n.y} have already come.`, 'How many more fireflies are needed?', `${n.r} more fireflies are needed.`] },
      { id: 'sleep', kind: 'share', icon: '🌙',
        es: n => [`¡Allí están! Hay ${n.t} loros dormidos en ${n.a} ramas, y en todas las ramas hay los mismos.`, '¿Cuántos loros duermen en cada rama?', `En cada rama duermen ${n.r} loros.`],
        en: n => [`There they are! ${n.t} parrots are asleep on ${n.a} branches, with the same number on every branch.`, 'How many parrots are asleep on each branch?', `${n.r} parrots are asleep on each branch.`] },
      { id: 'gift', kind: 'add', icon: '💌',
        es: n => [`Un pollito tiembla de frío. Nube le regala ${n.y} plumas y todavía le quedan ${n.x}.`, '¿Cuántas plumas tenía Nube antes de regalarlas?', `Tenía ${n.r} plumas.`],
        en: n => [`One chick is shivering. Nube gives it ${n.y} feathers and still has ${n.x} left.`, 'How many feathers did Nube have before giving any away?', `Nube had ${n.r} feathers.`] },
      { id: 'ripe', kind: 'subShare', icon: '🥭',
        es: n => [`Coco recoge ${n.x} mangos para el desayuno, pero ${n.y} están verdes y los aparta. Reparte los demás por igual entre ${n.a} loros.`, '¿Cuántos mangos recibe cada loro?', `Cada loro recibe ${n.r} mangos.`],
        en: n => [`Coco picks ${n.x} mangoes for breakfast, but ${n.y} are not ripe and are put aside. The others are shared equally among ${n.a} parrots.`, 'How many mangoes does each parrot get?', `Each parrot gets ${n.r} mangoes.`] },
      { id: 'balls', kind: 'shareMinus', icon: '🍓',
        es: n => [`Lima pone ${n.t} fresas en ${n.a} hojas, las mismas en cada una. Un pollito travieso se come ${n.c} fresas de la primera hoja.`, '¿Cuántas fresas quedan en la primera hoja?', `Quedan ${n.r} fresas en la primera hoja.`],
        en: n => [`Lima puts ${n.t} strawberries on ${n.a} leaves, the same number on each. A cheeky chick eats ${n.c} strawberries from the first leaf.`, 'How many strawberries are left on the first leaf?', `There are ${n.r} strawberries left on the first leaf.`] },
      { id: 'baskets', kind: 'timesPlus', icon: '🍌',
        es: n => [`Hay que preparar la vuelta. Coco llena ${n.a} cestas con ${n.b} plátanos en cada una, y todavía le sobran ${n.c}.`, '¿Cuántos plátanos tiene Coco en total?', `Tiene ${n.r} plátanos.`],
        en: n => [`It's time to get ready for the way back. Coco fills ${n.a} baskets with ${n.b} bananas each and still has ${n.c} left over.`, 'How many bananas does Coco have altogether?', `Coco has ${n.r} bananas.`] }
    ] },
    { es: 'El vuelo a casa', en: 'The flight home', pages: [
      { id: 'juice', kind: 'group', icon: '🧣',
        es: n => [`Entre las nubes hace frío. Una bufanda cuesta ${n.b} plumas y Tiki tiene ${n.t} plumas.`, '¿Cuántas bufandas puede comprar?', `Puede comprar ${n.r} bufandas.`],
        en: n => [`It's cold up in the clouds. A scarf costs ${n.b} feathers, and Tiki has ${n.t} feathers.`, 'How many scarves can Tiki buy?', `Tiki can buy ${n.r} scarves.`] },
      { id: 'crossing', kind: 'group', icon: '🦜',
        es: n => [`¡A volar! Un grupo de ${n.t} loros sale en equipos de ${n.b}.`, '¿Cuántos equipos hay?', `Hay ${n.r} equipos.`],
        en: n => [`Off they go! A group of ${n.t} parrots sets out in teams of ${n.b}.`, 'How many teams are there?', `There are ${n.r} teams.`] },
      { id: 'cargo', kind: 'add', icon: '🚢',
        es: n => [`Los huevos viajan en barco. Salen ${n.x} huevos de la bahía, y en la siguiente isla suben otros ${n.y}.`, '¿Cuántos huevos lleva ahora el barco?', `Lleva ${n.r} huevos.`],
        en: n => [`The eggs travel by ship. It leaves the bay with ${n.x} eggs and picks up ${n.y} more at the next island.`, 'How many eggs is the ship carrying now?', `It is carrying ${n.r} eggs.`] },
      { id: 'balloons', kind: 'sub', icon: '💨',
        es: n => [`El viento sopla en contra. Hoy, Tiki ha volado ${n.x} kilómetros. Lima ha volado ${n.y} menos que Tiki.`, '¿Cuántos kilómetros ha volado Lima?', `Lima ha volado ${n.r} kilómetros.`],
        en: n => [`The wind is blowing against them. Today Tiki has flown ${n.x} kilometers. Lima has flown ${n.y} fewer than Tiki.`, 'How many kilometers has Lima flown?', `Lima has flown ${n.r} kilometers.`] },
      { id: 'concert', kind: 'timesPlus', icon: '🌟',
        es: n => [`Pasan la noche en un faro. Cada cama cuesta ${n.b} plumas. Pepa paga ${n.a} camas y una sopa de ${n.c} plumas.`, '¿Cuántas plumas paga en total?', `Paga ${n.r} plumas.`],
        en: n => [`They spend the night in a lighthouse. Each bed costs ${n.b} feathers. Pepa pays for ${n.a} beds, and a soup for ${n.c} feathers.`, 'How many feathers does she pay altogether?', `She pays ${n.r} feathers.`] },
      { id: 'cookies', kind: 'times', icon: '⛈️',
        es: n => [`¡Vuelve la tormenta! Para resistir el viento, los loros vuelan en ${n.a} filas, con ${n.b} loros en cada fila.`, '¿Cuántos loros vuelan juntos?', `Vuelan juntos ${n.r} loros.`],
        en: n => [`The storm is back! To stand up to the wind, the parrots fly in ${n.a} rows, with ${n.b} parrots in each row.`, 'How many parrots are flying together?', `${n.r} parrots are flying together.`] },
      { id: 'treats', kind: 'subShare', icon: '🌧️',
        es: n => [`En el cielo hay ${n.x} nubes negras y Pepa aparta ${n.y}. Un grupo de ${n.a} loros aparta las demás, y todos apartan las mismas.`, '¿Cuántas nubes aparta cada loro del grupo?', `Cada loro aparta ${n.r} nubes.`],
        en: n => [`There are ${n.x} black clouds in the sky, and Pepa pushes ${n.y} of them away. A group of ${n.a} parrots pushes away the rest, the same number each.`, 'How many clouds does each parrot in the group push away?', `Each parrot pushes away ${n.r} clouds.`] },
      { id: 'icecream', kind: 'times', icon: '🌈',
        es: n => [`¡Han vencido a la tormenta! Sale el arcoíris y Pepa invita a helados de mango. Cada helado cuesta ${n.b} plumas y compra ${n.a}.`, '¿Cuántas plumas paga Pepa?', `Paga ${n.r} plumas.`],
        en: n => [`They have beaten the storm! A rainbow comes out, and Pepa treats her friends to mango ice cream. Each one costs ${n.b} feathers, and she buys ${n.a}.`, 'How many feathers does Pepa pay?', `She pays ${n.r} feathers.`] }
    ] },
    { es: 'La fiesta en la isla de Pepa', en: "The party on Pepa's island", pages: [
      { id: 'lanterns', kind: 'times', icon: '🏮',
        es: n => [`¡Por fin en casa! Esta noche hay fiesta. Nube cuelga farolillos en ${n.a} ramas del gran árbol, ${n.b} en cada rama.`, '¿Cuántos farolillos cuelga?', `Cuelga ${n.r} farolillos.`],
        en: n => [`Home at last! Tonight there's a party. Nube hangs lanterns on ${n.a} branches of the big tree, ${n.b} on each branch.`, 'How many lanterns does Nube hang?', `Nube hangs ${n.r} lanterns.`] },
      { id: 'bracelets', kind: 'share', icon: '🌺',
        es: n => [`Luna adorna la isla. Usa ${n.t} flores para hacer ${n.a} guirnaldas iguales.`, '¿Cuántas flores lleva cada guirnalda?', `Cada guirnalda lleva ${n.r} flores.`],
        en: n => [`Luna is decorating the island and uses ${n.t} flowers to make ${n.a} garlands that are all the same.`, 'How many flowers are on each garland?', `There are ${n.r} flowers on each garland.`] },
      { id: 'crowns', kind: 'group', icon: '👑',
        es: n => [`Los pollitos quieren coronas de margaritas. Para cada corona hacen falta ${n.b} margaritas, y Luna tiene ${n.t}.`, '¿Cuántas coronas puede hacer?', `Puede hacer ${n.r} coronas.`],
        en: n => [`The chicks want daisy crowns. Each crown takes ${n.b} daisies, and Luna has ${n.t}.`, 'How many crowns can Luna make?', `Luna can make ${n.r} crowns.`] },
      { id: 'pearls', kind: 'addShare', icon: '🏠',
        es: n => [`Pepa trae ${n.x} conchas blancas y ${n.y} conchas rosas del viaje. Con todas adorna ${n.a} casitas, y pone las mismas en cada una.`, '¿Cuántas conchas lleva cada casita?', `Cada casita lleva ${n.r} conchas.`],
        en: n => [`Pepa has brought back ${n.x} white shells and ${n.y} pink shells. She uses them all to decorate ${n.a} parrot houses, with the same number on each.`, 'How many shells are on each house?', `There are ${n.r} shells on each house.`] },
      { id: 'bouquets', kind: 'sumTimes', icon: '💐',
        es: n => [`Nube pone flores en ${n.a} mesas. En cada mesa pone ${n.x} flores rojas y ${n.y} flores amarillas.`, '¿Cuántas flores usa en total?', `Usa ${n.r} flores.`],
        en: n => [`Nube puts flowers on ${n.a} tables. Each table gets ${n.x} red flowers and ${n.y} yellow flowers.`, 'How many flowers does Nube use altogether?', `Nube uses ${n.r} flowers.`] },
      { id: 'bakery', kind: 'timesMinus', icon: '🍪',
        es: n => [`Lima hornea ${n.a} bandejas de ${n.b} galletas. Los pollitos se comen ${n.c} galletas antes de que empiece la fiesta.`, '¿Cuántas galletas quedan para la fiesta?', `Quedan ${n.r} galletas.`],
        en: n => [`Lima bakes ${n.a} trays of ${n.b} cookies. The chicks eat ${n.c} cookies before the party starts.`, 'How many cookies are left for the party?', `There are ${n.r} cookies left.`] },
      { id: 'necklaces', kind: 'times', icon: '🎶',
        es: n => [`Todos los nidos están llenos otra vez. Para celebrarlo, ${n.a} loros cantan por turnos bajo las estrellas, ${n.b} canciones cada uno.`, '¿Cuántas canciones se oyen esa noche?', `Se oyen ${n.r} canciones.`],
        en: n => [`Every nest is full again. To celebrate, ${n.a} parrots take turns singing under the stars, ${n.b} songs each.`, 'How many songs are sung that night?', `${n.r} songs are sung that night.`] }
    ] }
  ];
  const STORIES = CHAPTERS.flatMap((c, chapter) => c.pages.map(s => ({ ...s, chapter })));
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
     book: { story id: times solved }   told: { story id: its numbers when last solved }
     recent: the last stories told, so they do not come back soon
     level: 1 to 3, how much of a round is two-step stories. It follows how she does and is never shown. */
  const KEY = MP.STORIES_KEY, RECENT = 30;
  const EMPTY = () => ({ book: {}, told: {}, recent: [], level: 1, rounds: 0 });
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.book) return { ...EMPTY(), ...s }; } catch (e) {} return EMPTY(); }
  function change(fn) { const s = load(); fn(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} return s; }
  /* Adds a solved story to the storybook. Returns true the first time. */
  function solved({ id, n }) { let first; change(s => { first = !s.book[id]; s.book[id] = (s.book[id] || 0) + 1; s.told[id] = n; }); return first; }
  /* The storybook, as chapters: [{ es, en, pages: [{ id, icon, n }] }], n = null for a page still to find. */
  function book() {
    // pages found before their numbers were kept get some now
    const { book, told } = change(s => STORIES.forEach(({ id, kind }) => { if (s.book[id] && !s.told[id]) s.told[id] = KINDS[kind].numbers(4, 6); }));
    return CHAPTERS.map(c => ({ es: c.es, en: c.en, pages: c.pages.map(({ id, icon }) => ({ id, icon, n: book[id] ? told[id] : null })) }));
  }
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
  const place = ({ id }) => STORIES.findIndex(s => s.id === id);
  /* Picks `count` different stories, in the order of the tale: [{ id, kind, icon, n }] */
  function choose(count, first = []) {
    const { book, recent, level } = load(), pairs = factors(first), used = new Set();
    const plan = PLANS[level];
    const stories = times(count, (_, i) => {
      const kinds = plan[i % plan.length];
      // the tale goes on: first the ones not told lately, among them those not in the storybook, in their order
      const age = s => recent.indexOf(s.id);
      const [story] = STORIES.filter(s => kinds.includes(s.kind) && !used.has(s.id)).sort((x, y) => age(x) - age(y) || !!book[x.id] - !!book[y.id]);
      used.add(story.id);
      const { minA = 2, minB = 2, numbers } = KINDS[story.kind];
      const fits = ([a, b]) => a >= minA && b >= minB;
      const at = Math.max(0, pairs.findIndex(p => fits(p) || fits([p[1], p[0]])));
      let [pair] = pairs.splice(at, 1);
      if (!pair || !(fits(pair) || fits([pair[1], pair[0]]))) pair = [4, 5];
      if (!fits(pair)) pair = [pair[1], pair[0]];
      return { id: story.id, kind: story.kind, icon: story.icon, n: numbers(...pair) };
    }).sort((x, y) => place(x) - place(y));
    change(s => { s.recent = [...s.recent.filter(id => !used.has(id)), ...used].slice(-RECENT); });
    return stories;
  }

  const byId = Object.fromEntries(STORIES.map(s => [s.id, s]));
  return {
    KINDS, STORIES, choose, solved, book, roundDone, load, workOut, result, wrongCalcs,
    chapter: ({ id }, lang) => CHAPTERS[byId[id].chapter][lang],
    /* { story, question, answer } in the given language */
    tell: ({ id, n }, lang) => { const [story, question, answer] = byId[id][lang](n); return { story, question, answer }; },
    steps: ({ kind, n }) => KINDS[kind].steps(n),
    fact: ({ kind, n }) => KINDS[kind].fact ? KINDS[kind].fact(n) : null
  };
})();
