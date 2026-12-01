# Squish Squad Catch

An endless arcade game. Slide your squishmallow left and right and catch the
squad falling out of the sky until your hearts run out.

Plain HTML, CSS and JavaScript with no build step, plus two small Vercel
functions for the shared scoreboard.

## Files

```
index.html              markup
sw.js                   service worker (offline play)
manifest.webmanifest    home-screen install
src/game.js             the game
src/styles.css          styles
assets/buddies/         one .webp per character
assets/weather/         rain, lightning, storm and bus sprites
api/scores.mjs          GET/POST scoreboard
api/reset.mjs           admin reset of the current board
api/_board.mjs          season and key prefix, shared by both routes
```

## Running it

Open `index.html` directly, or serve the folder with any static server. The
global scoreboard needs the API:

```bash
npx vercel dev
```

## Deploying

Push to GitHub with the repo connected to Vercel.

| Variable | Purpose |
| --- | --- |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Redis REST credentials (Upstash and `REDIS_REST_*` names also work). Without them the board is off. |
| `BOARD_SEASON` | Optional. Pins the board to one season number. |
| `ADMIN_TOKEN` | Optional. Enables `POST /api/reset` with an `x-admin-token` header. |

## Controls

Mouse: the buddy follows the pointer. Touch: drag anywhere. Keyboard: arrow
keys or A/D, and P or Esc to pause.

## Buddies and unlocks

New players pick one of three starters. Everyone else is unlocked with
mallows, one tier at a time. A tier opens once you own two buddies from the
tier below.

| Tier | Price | Buddies |
| --- | --- | --- |
| 1 Starters | pick 1 free, 15 each after | Omar, Sophie, Pep |
| 2 Squishlings | 25 | Lazy Harp Seal, Butt Nugget, Grandpa Herbie |
| 3 Sprouts | 90 | Pip, Cheryl, Prissy |
| 4 Snugglers | 130 | Harmony, Connor, Carrie |
| 5 Champions | 180 | Pineapple, Mel, Blueberry Cow |
| 6 Legends | 240 | Bessie, Mamu, Ronnie (with his milk) |
| 7 Mythic | 320 | Mooni, ME (with Devin), Poppy |

Mallows only come from catching them during a run (`MALLOW_RATE`). A good
one-minute run catches three to five.

Treasure chests are rare (`CHEST_RATE`, about one run in thirty-five, at most
one a run, never in the first 20 seconds, and none for 15 runs after one falls,
`CHEST_GAP`). Catch one and it opens after the run and
unlocks a random buddy from a tier you can already buy from. If there is
nobody left to win, it holds 60 mallows.

Mallows, unlocks, bests and badges are stored on the device. Bumping
`SAVE_VERSION` in `game.js` resets every player's progress once.

### Adding a buddy

1. Add the `.webp` to `assets/buddies/`.
2. Append `{ name, src }` to `CHARS` in `game.js`. Always append: saved data is
   keyed by position.
3. Add its slug to `ROSTER` in `api/scores.mjs` and to `BUDDIES` in `sw.js`,
   then bump `VERSION` in `sw.js`.
4. Give it a perk in `PERKS` and a place in `TIERS`.

Pairs that share a tile (double tap to swap) are listed in `SWAP_PAIRS`.

### Events

`EVENTS` in `game.js` holds limited-time events with a start, an end, free
buddies, a sale and a theme. Event buddies are free while the event runs and
disappear afterwards. Thanksgiving 2026 runs until the end of 3 December (US
Pacific): Harvest the turkey, an autumn theme and 30% off every unlock.

`TEASER` hints at the next event with small touches only: a note on the title
screen, a few snowflakes, a wrapped present in the picker, the odd mallow in a
Santa hat and a line on some results screens. The Christmas teaser runs from 1
to 25 December and switches off by itself once an event with the `winter`
theme goes live.

## Scoring

Each catch is worth the current multiplier (up to x4, or x5 for Poppy). Normal
adds 18% at the end of a run and Storm adds 36%.

## Scoreboard

The main board ranks players by the average of their best scores with their
ten strongest buddies, always divided by ten. Picking a buddy from the dropdown
shows that buddy's best runs.

The board resets on the 1st of every month (UTC). To reset it early, bump
`BOARD_RESET` in `api/_board.mjs` and deploy, or call `POST /api/reset` with
the admin token. `ROSTER` in `api/scores.mjs` must match `CHARS` in `game.js`.

## Offline

`sw.js` caches the game so it works without a connection after the first
visit. Online it always fetches fresh files. The `/api` routes are never cached.
