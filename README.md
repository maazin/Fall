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
assets/voices/          one short .wav per voiced character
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
| 1 Starters | pick 1 free, 10 each after | Omar, Sophie, Pep |
| 2 Squishlings | 15 | Lazy Harp Seal, Butt Nugget, Grandpa Herbie, Hannibal |
| 3 Sprouts | 75 | Pip, Cheryl, Prissy |
| 4 Snugglers | 100 | Harmony, Connor, Carrie |
| 5 Champions | 135 | Pineapple, Mel, Blueberry Cow |
| 6 Legends | 180 | Bessie, Mamu, Ronnie (with his milk) |
| 7 Mythic | 240 | Mooni, ME (with Devin), Poppy |

These prices include the permanent holiday cut (`TIER_CUTS`: 5, 10, 15, 30, 45,
60 and 80 off Tiers 1 to 7), which started at 11:50 pm Eastern on 7 December 2026
(`LAUNCH` in `game.js`). Before then the old prices apply.

Mallows only come from catching them during a run (`MALLOW_RATE`). A good
one-minute run catches three to five.

Treasure chests (presents during the Snowy Village) are rare, at most one a run
and never in the first 20 seconds. From the update on, the gap before the next
one grows each time you catch one: a new player waits 1 run, then 10 runs after
the first, 50 after the second, and 100 after every one after that
(`CHEST_STEPS`). Once the gap is over a chest drops in about one run in seven.
A chest unlocks a random buddy you could buy right now, or holds 60 mallows if
there is nobody left.

Mallows, unlocks, bests and badges are stored on the device. Bumping
`SAVE_VERSION` in `game.js` resets every player's progress once.

### Adding a buddy

1. Add the `.webp` to `assets/buddies/`.
2. Append `{ name, src }` to `CHARS` in `game.js`. Always append: saved data is
   keyed by position.
3. Add its slug to `ROSTER` in `api/scores.mjs` and to `BUDDIES` in `sw.js`,
   then bump `VERSION` in `sw.js`.
4. Give it a perk in `PERKS` and a place in `TIERS`.
5. Optional voice: add a short mono `.wav` with the same slug to
   `assets/voices/`, the name to `VOICED` in `game.js` and the slug to `VOICES`
   in `sw.js`. It plays when that buddy catches a friend or a power-up.

Pairs that share a tile (double tap to swap) are listed in `SWAP_PAIRS`.

### Lucky chests and gifts

Every 8 to 12 games that last at least 10 seconds, a lucky chest gives
mallows: 10 nine times in ten, then 20, 30, 40, 50 and 100, each rarer than
the last (`LUCKY_ODDS` in `game.js`). `XMAS_GIFT` gives 250 mallows once to
anyone who opens the game on Christmas Day 2026, Eastern time. Both are kept
in the sealed save.

### Events

`EVENTS` in `game.js` holds limited-time events with a start, an end, free
buddies, a sale and a theme. Event buddies are free while the event runs and
disappear afterwards. Thanksgiving 2026 runs until the end of 3 December (US
Pacific): Harvest the turkey, an autumn theme and 30% off every unlock.

Snowy Village runs from 11:50 pm Eastern on 7 December to midnight Eastern at
the start of 15 January, with the `winter` theme: a bright pastel winter sky with soft northern lights,
snow, fairy lights, and a gingerbread village with snowmen and peppermints.
Mallows fall as cups of cocoa, a sprinkle cloud replaces the rain, Herbie drives
a sleigh (and leaves you in a whiteout), the storm is a blizzard, and treasure
chests are presents. Every buddy is 30% off. Santa Omar is free while it runs;
Candy Cane Cow (40) and Peppermint Reindeer (60) are bought (`prices` on the
event) and kept afterwards under "Limited editions".

To try an event early, open the game on localhost with `?event=<id>`, for
example `http://localhost:8913/?event=christmas2026`. This only works on
localhost.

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

The board resets on the 1st of every month (UTC). A season can be run past
its month in `SEASON_EXTENDED` in `api/_board.mjs`: December 2026 runs until
midnight Eastern at the start of 15 January 2027. To reset it early, bump
`BOARD_RESET` in `api/_board.mjs` and deploy, or call `POST /api/reset` with
the admin token. `ROSTER` in `api/scores.mjs` must match `CHARS` in `game.js`.

### Cheating

- **Round tickets.** Each round asks `/api/scores` for a ticket as it starts:
  the start time and a random id, signed on the server (with `SCORE_SECRET`
  if set, otherwise the Redis token). A score is only accepted with a genuine
  ticket that has not been used before and is old enough for that score
  (`MAX_PER_SEC` and `HEAD_START`). A round started offline cannot be posted.
- **Names.** Every device makes a random player key. The first key to post a
  name owns it, ignoring upper and lower case; only a fingerprint of the key is
  stored, under `fall:own:<name>`, and it does not expire with the season. The
  key is shown as a player code under Scores, Everyone, for playing as
  yourself on another device.
- **Saves.** Mallows and unlocked buddies are saved with a checksum seal.
  Editing them by hand puts back what the game last saved. This stops the
  casual cheat only; the game runs in the browser, so it cannot be airtight,
  and the board does not depend on it.

## Offline

`sw.js` caches the game so it works without a connection after the first
visit. Online it always fetches fresh files. The `/api` routes are never cached.
