# Math games

Small math games for children, in Spanish and English. They run in the browser with nothing to install.

- `index.html`: the home page, with the list of games.
- `parrot-times/`: Parrot Times / Tablas con Pepa, a times tables game. The answers are typed.
- `pepas-nest/`: Pepa's Nest / El nido de Pepa, an easier one. The player taps the right answer among four eggs.
- `journey/`: Pepa's journey / El viaje de Pepa, an adventure that takes turns between both games. `data.js` holds the islands, the parrots and the decorations, `texts.js` every word, and `journey.js` the rest. The stops of an expedition are the `STOPS` list in `journey.js`, and `OPEN_ISLANDS` in `data.js` says how many islands can be visited.
- `shared/progress.js`: which multiplications the player knows and which must come back, shared by both games.
- `shared/round.js`: one round of questions, typed or tapped, with the warm-up, the pause and how speed is measured.
- `shared/game.js`: the start and results screens of both games.
- `shared/round-chart.js`: the chart of past rounds.
- `shared/ui.js`, `shared/style.css`, `shared/shapes.js`: language, sound, look and drawings.

## Keeping it calm

- No clock is shown while playing, and nothing starts before the player taps.
- The first question of a round is a warm-up and is not timed.
- Pausing hides the question. A different one comes next, and the hidden one returns later without being timed.
- Speed is the middle one of the timed right answers. It is worked out from the saved answers, so old and new rounds compare fairly.
- Results mention what went better, never what went worse.

Scores are saved in the player's own browser and are not sent anywhere.

## Adding a game

1. Put the game in its own folder, with an `index.html` inside.
2. Add an entry to the `GAMES` list in the home page's `index.html`.
