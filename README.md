# Math games

Small math games for children, in Spanish and English. They run in the browser with nothing to install.

- `index.html`: the home page, with the list of games.
- `parrot-times/`: Parrot Times / Tablas con Pepa, a times tables game. The answers are typed.
- `pepas-nest/`: Pepa's Nest / El nido de Pepa, an easier one. The player taps the right answer among four eggs.
- `lost-numbers/`: Lost numbers / Números perdidos, multiplications with a number missing (6 × ? = 42), which prepares for division. Tapped among eggs or, as the harder step, typed.
- `pepas-stories/`: Pepa's Stories / Los problemas de Pepa, short word problems with one or two steps that tell the tale of the journey, and a storybook that fills up with it.
- `journey/`: Pepa's journey / El viaje de Pepa, an adventure that takes turns between the games. `data.js` holds the islands, the parrots and the decorations, `texts.js` every word, and `journey.js` the rest. The stops of an expedition are the `STOPS` list in `journey.js`, and `OPEN_ISLANDS` in `data.js` says how many islands can be visited.
- `family/`: Curry and Sara's family / La familia de Curry y Sara, where two budgies raise nine chicks. `art.js` holds every drawing, `texts.js` every word, and `family.js` the rest. The chapters of a chick's life are the `STEPS` list in `family.js`.
- `shared/progress.js`: which multiplications the player knows and which must come back, shared by all the games.
- `shared/round.js`: one round of questions, typed or tapped, for the result or for a missing number, with the warm-up, the pause and how speed is measured.
- `shared/game.js`: the start and results screens of the games outside the journey.
- `shared/stories.js`: the word problems, in both languages, with their numbers, calculations and drawings. How to add one is explained at the top.
- `shared/story-round.js`, `shared/stories.css`: one round of word problems, with the help for finding the calculation.
- `shared/round-chart.js`: the chart of past rounds.
- `shared/ui.js`, `shared/style.css`, `shared/shapes.js`: language, sound, look and drawings.

## Moving around

- Every game has a button at the top left that goes to the list of games, on every screen.
- The Back button goes from a round, the results or an island to the start of the game, and from there out of it. `UI.startScreen()` in `shared/ui.js` sets this up, and every "back to the start" button calls `UI.toStart()`.
- Links to the list of games have `data-home`, so they return to it instead of piling up copies in the browser history.

## Keeping it calm

- No clock is shown while playing, and nothing starts before the player taps.
- The first question of a round is a warm-up and is not timed.
- Pausing hides the question. A different one comes next, and the hidden one returns later without being timed.
- Speed is the middle one of the timed right answers. It is worked out from the saved answers, so old and new rounds compare fairly.
- Results mention what went better, never what went worse.

Scores are saved in the player's own browser and are not sent anywhere.

## Missing numbers and what is already known

A missing number leans on the same multiplication but is harder. A right answer counts for that multiplication like any other: tapped it can hatch a chick, typed it can make a parrot fly. A miss only brings it back as a missing number. It never grounds a parrot, closes a storm challenge or makes the plain multiplication come back.

## Word problems and what is already known

Reading is part of the task, so word problems are never timed and a wrong first answer counts for nothing. The player then sees a drawing, picks the calculation that fits and works it out. Right at the first try counts as typed, right with help as recognised. Only a multiplication or division missed with the right calculation in view comes back for practice, and nothing earned is lost.

## Curry and Sara's family

Each chick carries five multiplications of its own, one of them from the table of 1, so nine chicks cover all 45. They are picked when the egg is laid: first the ones to repeat, then the easiest not yet typed from memory, plus one already mastered. What was learned in the other games counts, because a multiplication the player already recognises warms the egg twice as fast.

A chick moves on when its five have been answered right in that chapter: recognised (egg), as a missing number (food), typed (feathers) and typed among those of its siblings (first flight). Progress is saved with every answer. Chicks never get sick, sad or hungry while the player is away. The facts about budgies are true ones.

Speed is shown after a round only when the player asks for it, next to earlier rounds of the same kind.

## Adding a game

1. Put the game in its own folder, with an `index.html` inside.
2. Add an entry to the `GAMES` list in the home page's `index.html`.
