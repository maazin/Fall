/* Where the shared board lives in Redis, for every route that touches it. */

/* Seasons, one calendar month each, rolling on their own. */
export const START_YEAR = 2026;
export const SEASON_TTL = 75 * 24 * 60 * 60;        // seconds

/* Wipe the board without waiting for the month to end. */
export const BOARD_RESET = 2;   // 2: the relaunch with starters and tiers

/* A season that runs past the end of its month, by season number. The next
   season starts when it ends and still finishes on the 1st as usual.
   12 is December 2026, kept going through the holidays until midnight
   Eastern at the start of 15 January 2027. */
export const SEASON_EXTENDED = { 12: Date.UTC(2027, 0, 15, 5, 0) };

export function seasonNumber(now) {
  const t = now === undefined ? Date.now() : now;
  const d = new Date(t);
  const n = Math.max(1, (d.getUTCFullYear() - START_YEAR) * 12 + d.getUTCMonth() + 1);
  if (SEASON_EXTENDED[n - 1] && t < SEASON_EXTENDED[n - 1]) return n - 1;
  return n;
}

/* When season n ends: midnight UTC on the 1st of the following month, unless
   it was extended. */
export function seasonEnds(n) {
  if (SEASON_EXTENDED[n]) return new Date(SEASON_EXTENDED[n]).toISOString();
  return new Date(Date.UTC(START_YEAR, n, 1)).toISOString();
}

/* The season in force: pinned by BOARD_SEASON if that is set, else the clock. */
export function currentSeason(env, now) {
  const pinned = String((env && env.BOARD_SEASON) || '').replace(/[^0-9]/g, '');
  return pinned ? Number(pinned) : seasonNumber(now);
}

/* The Redis prefix for a season, reset generation included. */
export function namespace(season) {
  return 'fall:m' + season + (BOARD_RESET ? 'r' + BOARD_RESET : '') + ':';
}
