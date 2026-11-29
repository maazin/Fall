/* Where the shared board lives in Redis, for every route that touches it. */

/* Seasons, one calendar month each, rolling on their own. */
export const START_YEAR = 2026;
export const SEASON_TTL = 75 * 24 * 60 * 60;        // seconds

/* Wipe the board without waiting for the month to end. */
export const BOARD_RESET = 2;   // 2: the relaunch with starters and tiers

export function seasonNumber(now) {
  const d = new Date(now === undefined ? Date.now() : now);
  return Math.max(1, (d.getUTCFullYear() - START_YEAR) * 12 + d.getUTCMonth() + 1);
}

/* When season n ends: midnight UTC on the 1st of the following month. */
export function seasonEnds(n) {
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
