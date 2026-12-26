# Math games

Small math games for children, in Spanish and English. They run in the browser with nothing to install.

- `index.html`: the home page, with the list of games.
- `parrot-times/`: Parrot Times / Tablas con Pepa, a times tables game. The answers are typed.
- `pepas-nest/`: Pepa's Nest / El nido de Pepa, an easier one. The player taps the right answer among four eggs.
- `shared/progress.js`: which multiplications the player knows and which must come back, shared by both games.
- `shared/round-chart.js`: the chart of past rounds.

Scores are saved in the player's own browser and are not sent anywhere.

## Adding a game

1. Put the game in its own folder, with an `index.html` inside.
2. Add an entry to the `GAMES` list in the home page's `index.html`.
