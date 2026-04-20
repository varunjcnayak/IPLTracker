/**
 * sheetsApi.js
 * ─────────────────────────────────────────────────────────────────
 * Fetches data from a Google Sheet published as CSV.
 *
 * Setup:
 *   1. In your Google Sheet: File → Share → Publish to web
 *   2. Select the tab → "Comma-separated values (.csv)" → Publish
 *   3. Copy the GID from the published URL (or the tab's URL in the address bar)
 *   4. Fill in .env.local with VITE_SHEET_ID + VITE_LEADERBOARD_GID + VITE_MASTER_GID
 *
 * Column mapping (as confirmed by user):
 *  Leaderboard: Team | Owner | Team name | Captain | Vice Captain | Points |
 *               Minus Bottom 3 | Points Deducted For Trades | Final Score
 *  Master:      [0] playername … [9] totalPoints
 */

import Papa from 'papaparse';

const SHEET_ID      = import.meta.env.VITE_SHEET_ID;
const LB_GID        = import.meta.env.VITE_LEADERBOARD_GID ?? '0';
const MASTER_GID    = import.meta.env.VITE_MASTER_GID;
const OWNERSHIP_GID = import.meta.env.VITE_OWNERSHIP_GID;
const DAILY_POINT_GID = import.meta.env.VITE_DAILY_POINT_GID;

/** Build the "published to web" CSV URL for a given tab GID */
function csvUrl(gid) {
  let id = SHEET_ID;
  let isE = false;

  // If user pasted a full URL instead of just the ID
  if (id.startsWith('http')) {
    const match = id.match(/\/d\/(?:e\/)?([a-zA-Z0-9-_]+)/);
    if (match) {
      id = match[1];
      isE = SHEET_ID.includes('/d/e/');
    }
  } else if (id.startsWith('2PAC')) {
    isE = true;
  }

  return `https://docs.google.com/spreadsheets/d/${isE ? 'e/' : ''}${id}/pub?output=csv&gid=${gid}`;
}

/** Generic CSV → array-of-objects fetcher */
async function fetchCsv(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch CSV: ${res.status} ${res.statusText}`);
  const text = await res.text();

  return new Promise((resolve, reject) => {
    Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      transform: (v) => v.trim(),
      complete: (result) => resolve(result.data),
      error: (err) => reject(err),
    });
  });
}

/**
 * fetchLeaderboard()
 * Returns an array of team objects sorted by Final Score (descending).
 *
 * @returns {Promise<{
 *   teams: Array,
 *   caps: {
 *     orange: { player: string, stat: string, team: string },
 *     purple: { player: string, stat: string, team: string }
 *   }
 * }>}
 */
export async function fetchLeaderboard() {
  const rows = await fetchCsv(csvUrl(LB_GID));

  let orange = null;
  let purple = null;

  // Extract Caps (Looking for 'Orange cap' or 'Purple Cap' in Team column)
  // Format: Team="Orange cap", Owner="H Klaasen", Team Name="283", Captain="Team 9"
  for (const row of rows) {
    const t = (row['Team'] || row['team'] || '').toLowerCase();
    if (t.includes('orange cap')) {
      orange = { player: row['Owner'], stat: row['Team name'] || row['Team Name'], team: row['Captain'] };
    }
    if (t.includes('purple cap')) {
      purple = { player: row['Owner'], stat: row['Team name'] || row['Team Name'], team: row['Captain'] };
    }
  }

  const parsed = rows
    .map((row) => ({
      team:           row['Team']                         || row['team']           || '',
      owner:          row['Owner']                        || row['owner']          || '',
      teamName:       row['Team name']                    || row['Team Name']      || '',
      captain:        row['Captain']                      || row['captain']        || '',
      viceCaptain:    row['Vice Captain']                 || row['Vice captain']   || '',
      points:         parseFloat(row['Points'])           || 0,
      minusBottom3:   parseFloat(row['Minus Bottom 3'])   || 0,
      pointsDeducted: parseFloat(row['Points Deducted For Trades']) || 0,
      finalScore:     parseFloat(row['Final Score']) || parseFloat(row['Points']) || 0,
    }))
    // Drop blank rows, cap indicator rows, and 'Sheet under Maintenance' rows
    .filter((t) => t.team && t.owner && !t.team.toLowerCase().includes('cap') && !t.team.toLowerCase().includes('sheet'));

  if (parsed.length === 0) {
    console.warn('⚠️ 0 teams parsed from Leaderboard fetch. Check if your VITE_LEADERBOARD_GID and VITE_MASTER_GID are swapped. Leaderboard MUST contain "Team" or "Team name" columns.');
  }

  // Sort by finalScore descending, take top 10, add ranking
  const teams = parsed
    .sort((a, b) => b.finalScore - a.finalScore)
    .slice(0, 10)
    .map((team, i) => ({ ...team, rank: i + 1 }));

  return { teams, caps: { orange, purple } };
}

/**
 * fetchMasterRoster()
 * Returns ALL players from the Master tab with name + totalPoints +
 * any owner/team columns that exist for filtering by team.
 *
 * @returns {Promise<Array<{
 *   playerName: string,
 *   totalPoints: number,
 *   [key: string]: any,    // all other raw columns preserved
 * }>>}
 */
export async function fetchMasterRoster() {
  const rows = await fetchCsv(csvUrl(MASTER_GID));

  return rows
    .map((row) => {
      // Index-based access for name (col A = index 0) and points (col J = index 9)
      const values = Object.values(row);
      const keys   = Object.keys(row);

      const playerName  = (values[0] || '').trim();
      const totalPoints = parseFloat(values[9]) || 0;

      // Build a full flat object so consumers can access any column
      const fullRow = {};
      keys.forEach((k, i) => { fullRow[k] = values[i]; });

      return { ...fullRow, playerName, totalPoints };
    })
    .filter((p) => p.playerName && p.playerName.toLowerCase() !== 'playername'); // skip header row if duplicated
}

/**
 * getPlayersForTeam(roster, teamIdentifier)
 * Filters the master roster for players owned by a given team.
 * Tries common owner column names used in IPL fantasy backends.
 *
 * @param {Array}  roster         — result of fetchMasterRoster()
 * @param {string} teamIdentifier — the team/owner identifier to match
 * @returns {Array}
 */
export function getPlayersForTeam(roster, teamIdentifier) {
  if (!teamIdentifier) return [];
  const needle = teamIdentifier.toLowerCase();

  // Try common column name patterns for owner identification
  const ownerCols = ['owner', 'Owner', 'team', 'Team', 'owned by', 'Owned By', 'fantasy team', 'Fantasy Team'];

  return roster.filter((player) => {
    for (const col of ownerCols) {
      if (player[col] && player[col].toString().toLowerCase() === needle) {
        return true;
      }
    }
    return false;
  });
}

/**
 * fetchOwnership()
 * Returns data from the newly added Ownership tab mapping Player to Team with dates.
 */
export async function fetchOwnership() {
  if (!OWNERSHIP_GID) return [];
  const rows = await fetchCsv(csvUrl(OWNERSHIP_GID));

  return rows
    .map((row) => ({
      playerName:   (row['Player'] || '').trim(),
      team:         (row['Team'] || '').trim(),
      startDate:    (row['Start Date'] || '').trim(),
      endDate:      (row['End Date'] || '').trim(),
    }))
    .filter((p) => p.playerName && p.team);
}

/**
 * fetchDailyPoints()
 * Returns all rows from the Daily Points tab.
 */
export async function fetchDailyPoints() {
  if (!DAILY_POINT_GID) return null;
  return await fetchCsv(csvUrl(DAILY_POINT_GID));
}
