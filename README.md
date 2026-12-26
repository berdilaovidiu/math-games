# Math games

Small math games for children, in Spanish and English. They run in the browser with nothing to install.

- `index.html`: the home page, with the list of games.
- `parrot-times/`: Parrot Times / Tablas con Pepa, a times tables game. The answers are typed.
- `pepas-nest/`: Pepa's Nest / El nido de Pepa, an easier one. The player taps the right answer among four eggs.
- `lost-numbers/`: Lost numbers / Números perdidos, multiplications with a number missing (6 × ? = 42), which prepares for division. Tapped among eggs or, as the harder step, typed.
- `journey/`: Pepa's journey / El viaje de Pepa, an adventure that takes turns between the games. `data.js` holds the islands, the parrots and the decorations, `texts.js` every word, and `journey.js` the rest. The stops of an expedition are the `STOPS` list in `journey.js`, and `OPEN_ISLANDS` in `data.js` says how many islands can be visited.
- `shared/progress.js`: which multiplications the player knows and which must come back, shared by all the games.
- `shared/round.js`: one round of questions, typed or tapped, for the result or for a missing number, with the warm-up, the pause and how speed is measured.
- `shared/game.js`: the start and results screens of the games outside the journey.
- `shared/round-chart.js`: the chart of past rounds.
- `shared/ui.js`, `shared/style.css`, `shared/shapes.js`: language, sound, look and drawings.

## Keeping it calm

- No clock is shown while playing, and nothing starts before the player taps.
- The first question of a round is a warm-up and is not timed.
- Pausing hides the question. A different one comes next, and the hidden one returns later without being timed.
- Speed is the middle one of the timed right answers. It is worked out from the saved answers, so old and new rounds compare fairly.
- Results mention what went better, never what went worse.

Scores are saved in the player's own browser and are not sent anywhere.

## Missing numbers and what is already known

A missing number leans on the same multiplication but is harder. A right answer counts for that multiplication like any other: tapped it can hatch a chick, typed it can make a parrot fly. A miss only brings it back as a missing number. It never grounds a parrot, closes a storm challenge or makes the plain multiplication come back.

## Adding a game

1. Put the game in its own folder, with an `index.html` inside.
2. Add an entry to the `GAMES` list in the home page's `index.html`.
