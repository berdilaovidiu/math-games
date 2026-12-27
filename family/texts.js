/* Every word of Curry and Sara's family. Nothing says he or she about a chick, because the player decides that. */
(() => {
  const s = n => n === 1 ? '' : 's';
  UI.addTexts({
    en: {
      title: "Curry and Sara's family", welcomeText: 'Curry and Sara have a nest box, and they would love to start a family. Will you help them?',
      whoText: 'Look at the little patch above the beak: blue for Curry, the dad, and brown for Sara, the mum. And Sara has a blueish belly.', dad: 'the dad', mum: 'the mum',
      begin: "Let's start!",
      cageLabel: n => `The cage with Curry, Sara and ${n} grown chick${s(n)}`,
      // the chapters: title, what to do, the first card of a round and the button
      steps: {
        nest: { title: () => 'Get the nest ready', text: () => 'Every right answer brings something soft for the nest box.', go: 'Bring bedding', count: (d, n) => `${d} of ${n} bits of bedding`, how: 'Tap the soft ball with the right answer.' },
        egg: { title: () => 'Keep the egg warm', text: () => 'Sara sits on the egg. Its multiplications give it warmth.', go: 'Warm the egg', count: (d, n) => `Warmth: ${d} of ${n}`, how: 'Tap the warm heart with the right answer.' },
        food: { title: c => `Feed ${c}`, text: () => 'Tiny, blind and very hungry! Find the missing numbers.', go: 'Feed', count: (d, n) => `${d} of ${n} bites`, how: 'Which apple has the missing number?' },
        feathers: { title: c => `${c} is growing feathers`, text: () => 'Eyes open! Type the answers from memory and the feathers will grow.', go: 'Grow feathers', count: (d, n) => `${d} of ${n} feathers`, how: 'Now type the answers. Take all the time you need.' },
        flight: { title: c => `${c} wants to fly!`, text: () => 'Every right answer is a flap of the wings. The rest of the family joins in.', go: 'Practise flying', count: (d, n) => `${d} of ${n} flaps`, how: 'Type the answers. Wings ready?' },
        all: { title: () => 'The whole family is flying!', text: () => 'All nine chicks are grown up. Play with them whenever you like.', go: 'Play with the family', how: 'Type the answers. Everybody is watching!' }
      },
      ready: { title: 'Something is happening in the nest!', text: 'Go and have a look.', go: 'Look!' },
      emptyNest: { title: 'The nest is empty again', text: 'Sara would love to have another chick.', go: 'Is there another egg?' },
      nameIt: { title: 'The new chick needs a name', text: 'You choose the name and the colours.', go: 'Choose' },
      born: 'You learned a new one!', cracking: 'You nearly know it!',
      // after a round
      roundDone: 'Well done!', more: { nest: 'The nest is getting softer.', egg: 'The egg is getting warmer.', food: 'What an appetite!', feathers: 'More feathers are showing.', flight: 'Those wings are getting stronger.', all: 'What a happy family!' },
      right: (n, of) => `${n} of ${of} right`, earned: n => `+${n} seed${s(n)}`, lookAgain: 'Have another look at these', carryOn: 'Carry on', backHome: 'Back to the cage',
      speedShow: 'See my speed', speedHide: 'Hide my speed', pace: 'usual speed', fastest: 'fastest', paceNote: "The warm-up and the odd slow answer don't count.", speedFirst: 'From the next round like this one, you will see a chart here.',
      speedPast: { tap: 'Your tapping rounds', missing: 'Your missing number rounds', type: 'Your typing rounds' }, legendRight: 'Right answers', legendPace: 'Seconds per answer', chartAlt: 'Right answers and seconds per answer in recent rounds',
      // when a chapter ends
      laid: 'Sara laid an egg!', laidText: 'Five multiplications are waiting inside:', headStart: n => `You already know ${n} of them, so the egg is warm already!`,
      hatched: 'The egg is hatching!', hatchedText: 'A tiny chick is here. Curry and Sara are so happy!', meet: 'Meet the chick',
      opened: c => `${c} opened both eyes!`, openedText: 'Look at all that fluff.',
      dressed: c => `${c} has real feathers!`, dressedText: 'And is already looking out of the nest box.',
      flew: c => `${c} is flying!`, flewText: n => n === 9 ? 'The ninth chick is grown up. The family is complete!' : `There ${n === 1 ? 'is 1 grown chick' : `are ${n} grown chicks`} in the family now.`,
      nextEgg: 'Is there another egg?', didYouKnow: 'Did you know?',
      facts: {
        nest: ['Budgies do not weave a nest. They lay their eggs in a hole in a tree, or in a box like this one.'],
        egg: ['A budgie egg hatches after about 18 days.', 'While mum sits on the eggs, dad brings her food in his beak.', 'A budgie mum lays an egg every other day.'],
        food: ['Budgie chicks are born blind. Their eyes open at about ten days old.', 'Budgies feed each other from beak to beak.'],
        feathers: ['Budgie chicks get their feathers when they are about three weeks old.', 'Young budgies have stripes right down to the beak. They lose them as they grow up.'],
        flight: ['Budgies leave the nest at about five weeks old.', 'Wild budgies live in Australia, sometimes in flocks of thousands.', 'Budgies can learn to copy words and sounds.']
      },
      // name and colours
      chooseTitle: 'Welcome, little one!', editTitle: 'Name and colours', name: 'Name', surprise: 'Surprise me', sexAsk: 'Boy or girl?', male: 'Boy', female: 'Girl', bodyAsk: 'Color', patternAsk: 'Wings',
      bodies: { green: 'Green', yellow: 'Yellow', sky: 'Sky blue', cobalt: 'Dark blue', violet: 'Violet', turquoise: 'Turquoise', white: 'White', pink: 'Pink', grey: 'Grey', red: 'Red', orange: 'Orange', peach: 'Peach', fuchsia: 'Fuchsia', mint: 'Mint', brown: 'Brown', black: 'Black' }, patterns: { bars: 'Stripes', spots: 'Spots', plain: 'Plain' },
      nowLook: 'Now', later: 'All grown up', save: 'Perfect!',
      // album and shop
      album: 'Family album', albumText: n => n ? 'Tap a chick to see its multiplications.' : 'The chicks will appear here.', inEgg: 'In the egg', notYet: 'Not here yet', stage: { food: 'Newborn', feathers: 'Fluffy', flight: 'Learning to fly', grown: 'All grown up' },
      itsSums: 'Multiplications', change: 'Change name or colours', close: 'Close',
      toys: 'Toys', toysTitle: 'Toys for the cage', toysText: 'Every right answer in this game gives you a seed.', seeds: n => `${n} seed${s(n)}`, buy: (item, n) => `${item}: get it for ${n} seeds?`, yes: 'Yes, please!', no: 'Not now', inCage: 'In the cage', away: 'Put away', missing: n => `${n} more`,
      toyNames: { millet: 'Millet', mirror: 'Mirror', ladder: 'Ladder', bath: 'Bath', ball: 'Ball', plant: 'Plant', swing: 'Swing', flags: 'Party flags', lights: 'Fairy lights' }
    },
    es: {
      title: 'La familia de Curry y Sara', welcomeText: 'Curry y Sara tienen una casita nido y les encantaría formar una familia. ¿Les ayudas?',
      whoText: 'Fíjate en la manchita de encima del pico: azul para Curry, el papá, y marrón para Sara, la mamá. Y Sara tiene la barriga azulada.', dad: 'el papá', mum: 'la mamá',
      begin: '¡Empezamos!',
      cageLabel: n => `La jaula con Curry, Sara y ${n} pollito${s(n)} ya mayor${n === 1 ? '' : 'es'}`,
      steps: {
        nest: { title: () => 'Prepara el nido', text: () => 'Cada acierto trae algo blandito para la casita nido.', go: 'Traer virutas', count: (d, n) => `${d} de ${n} montoncitos`, how: 'Toca la bola blandita con la respuesta correcta.' },
        egg: { title: () => 'Da calor al huevo', text: () => 'Sara está sentada sobre el huevo. Sus multiplicaciones le dan calor.', go: 'Dar calor', count: (d, n) => `Calor: ${d} de ${n}`, how: 'Toca el corazón calentito con la respuesta correcta.' },
        food: { title: c => `Da de comer a ${c}`, text: () => '¡Qué pollito tan pequeño y con cuánta hambre! Encuentra los números que faltan.', go: 'Dar de comer', count: (d, n) => `${d} de ${n} bocados`, how: '¿Qué manzana tiene el número que falta?' },
        feathers: { title: c => `A ${c} le salen plumas`, text: () => '¡Ya abre los ojos! Escribe las respuestas de memoria y crecerán las plumas.', go: 'Hacer crecer plumas', count: (d, n) => `${d} de ${n} plumas`, how: 'Ahora escribe las respuestas. Sin ninguna prisa.' },
        flight: { title: c => `¡${c} quiere volar!`, text: () => 'Cada acierto es un aleteo. El resto de la familia también participa.', go: 'Practicar el vuelo', count: (d, n) => `${d} de ${n} aleteos`, how: 'Escribe las respuestas. ¿Alas listas?' },
        all: { title: () => '¡Toda la familia vuela!', text: () => 'Los nueve pollitos ya son mayores. Juega con ellos cuando quieras.', go: 'Jugar con la familia', how: 'Escribe las respuestas. ¡Todos te miran!' }
      },
      ready: { title: '¡Algo pasa en el nido!', text: 'Ven a verlo.', go: '¡A ver!' },
      emptyNest: { title: 'El nido vuelve a estar vacío', text: 'A Sara le encantaría tener otro pollito.', go: '¿Habrá otro huevo?' },
      nameIt: { title: 'El nuevo pollito necesita un nombre', text: 'Tú eliges el nombre y los colores.', go: 'Elegir' },
      born: '¡Has aprendido una nueva!', cracking: '¡Ya casi te la sabes!',
      roundDone: '¡Muy bien!', more: { nest: 'El nido está cada vez más blandito.', egg: 'El huevo está cada vez más calentito.', food: '¡Qué apetito!', feathers: 'Ya asoman más plumas.', flight: 'Esas alas son cada vez más fuertes.', all: '¡Qué familia tan feliz!' },
      right: (n, of) => `${n} de ${of} aciertos`, earned: n => `+${n} semilla${s(n)}`, lookAgain: 'Echa otro vistazo a estas', carryOn: 'Seguir', backHome: 'Volver a la jaula',
      speedShow: 'Ver mi velocidad', speedHide: 'Ocultar mi velocidad', pace: 'velocidad habitual', fastest: 'la más rápida', paceNote: 'El calentamiento y alguna respuesta lenta no cuentan.', speedFirst: 'A partir de la próxima ronda como esta, verás aquí un gráfico.',
      speedPast: { tap: 'Tus rondas de tocar', missing: 'Tus rondas de números perdidos', type: 'Tus rondas de escribir' }, legendRight: 'Aciertos', legendPace: 'Segundos por respuesta', chartAlt: 'Aciertos y segundos por respuesta de las últimas rondas',
      laid: '¡Sara ha puesto un huevo!', laidText: 'Dentro esperan cinco multiplicaciones:', headStart: n => `Ya te sabes ${n}, ¡así que el huevo ya está calentito!`,
      hatched: '¡El huevo se abre!', hatchedText: 'Ha nacido un pollito diminuto. ¡Curry y Sara están felices!', meet: 'Conocer al pollito',
      opened: c => `¡${c} ha abierto los ojos!`, openedText: 'Mira cuánta pelusa.',
      dressed: c => `¡${c} ya tiene plumas de verdad!`, dressedText: 'Y ya se asoma fuera del nido.',
      flew: c => `¡${c} está volando!`, flewText: n => n === 9 ? 'El noveno pollito ya es mayor. ¡La familia está completa!' : `Ya hay ${n} pollito${s(n)} mayor${n === 1 ? '' : 'es'} en la familia.`,
      nextEgg: '¿Habrá otro huevo?', didYouKnow: '¿Sabías que...?',
      facts: {
        nest: ['Los periquitos no tejen nidos. Ponen los huevos en el hueco de un árbol o en una caja como esta.'],
        egg: ['Un huevo de periquito se abre a los 18 días, más o menos.', 'Mientras la mamá da calor a los huevos, el papá le lleva comida en el pico.', 'La mamá periquito pone un huevo cada dos días.'],
        food: ['Los pollitos de periquito nacen ciegos. Abren los ojos a los diez días, más o menos.', 'Los periquitos se dan de comer unos a otros, de pico a pico.'],
        feathers: ['A los pollitos de periquito les salen las plumas a las tres semanas, más o menos.', 'Los periquitos jóvenes tienen rayas hasta el pico. Las pierden al crecer.'],
        flight: ['Los periquitos salen del nido a las cinco semanas, más o menos.', 'Los periquitos salvajes viven en Australia, a veces en bandadas de miles.', 'Los periquitos pueden aprender a imitar palabras y sonidos.']
      },
      chooseTitle: '¡Hola, pollito!', editTitle: 'Nombre y colores', name: 'Nombre', surprise: 'Sorpréndeme', sexAsk: '¿Chico o chica?', male: 'Chico', female: 'Chica', bodyAsk: 'Color', patternAsk: 'Alas',
      bodies: { green: 'Verde', yellow: 'Amarillo', sky: 'Azul cielo', cobalt: 'Azul oscuro', violet: 'Violeta', turquoise: 'Turquesa', white: 'Blanco', pink: 'Rosa', grey: 'Gris', red: 'Rojo', orange: 'Naranja', peach: 'Melocotón', fuchsia: 'Fucsia', mint: 'Menta', brown: 'Marrón', black: 'Negro' }, patterns: { bars: 'Rayas', spots: 'Lunares', plain: 'Lisas' },
      nowLook: 'Ahora', later: 'De mayor', save: '¡Perfecto!',
      album: 'Álbum de familia', albumText: n => n ? 'Toca un pollito para ver sus multiplicaciones.' : 'Aquí irán apareciendo los pollitos.', inEgg: 'En el huevo', notYet: 'Aún no ha llegado', stage: { food: 'Acaba de nacer', feathers: 'Con pelusa', flight: 'Aprende a volar', grown: 'Ya es mayor' },
      itsSums: 'Multiplicaciones', change: 'Cambiar nombre o colores', close: 'Cerrar',
      toys: 'Juguetes', toysTitle: 'Juguetes para la jaula', toysText: 'Cada acierto en este juego te da una semilla.', seeds: n => `${n} semilla${s(n)}`, buy: (item, n) => `${item}: ¿lo cambias por ${n} semillas?`, yes: '¡Sí!', no: 'Ahora no', inCage: 'En la jaula', away: 'Guardado', missing: n => `faltan ${n}`,
      toyNames: { millet: 'Espiga de mijo', mirror: 'Espejo', ladder: 'Escalera', bath: 'Bañera', ball: 'Pelota', plant: 'Planta', swing: 'Columpio', flags: 'Banderines', lights: 'Lucecitas' }
    }
  });
})();
