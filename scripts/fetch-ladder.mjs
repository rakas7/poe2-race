// Fetches the PoE 2 ladder and appends a compact snapshot to data/history.json.
// Run by .github/workflows/track.yml every 10 minutes. Needs Node 18+ (built-in fetch).
import fs from 'node:fs';

const LEAGUE = process.env.LEAGUE || 'HC SSF Conquerors of Wraeclast';
// The site double-encodes the league name in this path (space -> %2520).
const URL = 'https://pathofexile2.com/internal-api/content/game-ladder/id/' +
  encodeURIComponent(encodeURIComponent(LEAGUE));
const KEEP = 40;               // ladder entries stored per snapshot
const HISTORY = 'data/history.json';
const STATUS = 'data/status.json';

const now = Date.now();
const history = fs.existsSync(HISTORY)
  ? JSON.parse(fs.readFileSync(HISTORY, 'utf8'))
  : { chars: {}, snaps: [] };

function writeStatus(ok, error = '') {
  fs.writeFileSync(STATUS, JSON.stringify({ lastAttempt: now, ok, error }));
}

try {
  const res = await fetch(URL, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; PoE2RaceTracker/1.0)',
      'Accept': 'application/json',
    },
  });
  if (!res.ok) throw new Error(`Ladder answered HTTP ${res.status}`);
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { throw new Error('Ladder answered with something other than JSON (possibly a bot check).'); }
  const entries = json?.context?.ladder?.entries;
  if (!Array.isArray(entries) || !entries.length) throw new Error('No ladder entries in the response.');

  const r = entries.slice(0, KEEP).map((e) => {
    const id = e.character.id.slice(0, 12);
    history.chars[id] = [e.character.name, e.character.class, e.account?.name || '', e.account?.twitch?.name || ''];
    return [id, e.rank, e.character.level, e.character.experience, e.dead ? 1 : 0];
  });
  history.snaps.push({ t: now, r });
  fs.writeFileSync(HISTORY, JSON.stringify(history));
  writeStatus(true);
  console.log(`Snapshot ${history.snaps.length}: #1 ${r[0][0]} lvl ${r[0][2]} exp ${r[0][3]}`);
} catch (err) {
  writeStatus(false, err.message);
  console.log(`::error::${err.message}`);
}
