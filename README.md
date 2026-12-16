# PoE 2 HC SSF race to 100

A self-updating website that tracks the top 10 of the Path of Exile 2
**HC SSF Conquerors of Wraeclast** ladder on the race to level 100.

- `scripts/fetch-ladder.mjs` grabs the official ladder and appends a snapshot to `data/history.json`.
- `.github/workflows/track.yml` keeps one job running that snapshots every 10 minutes (~5h40m per run, then it starts the next run itself; a 3-hourly schedule is a backup).
- `.github/workflows/deploy.yml` publishes the page to GitHub Pages when `index.html` changes. The page reads the data live from the repository.
- `index.html` is the site: standings, exp gained per 10 min, exp/hour, ETA to 100 and a chart.

## Setup (about 5 minutes)

1. Create a new **public** repository on GitHub (e.g. `poe2-race`). Public repos get free, unlimited Actions minutes.
2. Upload every file from this folder, keeping the folders (`.github/workflows`, `data`, `scripts`).
   On github.com: *Add file → Upload files* and drag the whole unzipped folder in.
   Hidden `.github` folders are sometimes skipped by the uploader — check that `.github/workflows/track.yml` exists afterwards; if not, create it with *Add file → Create new file* and paste its contents.
3. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
4. **Actions** tab → enable workflows if asked → *Track ladder* → **Run workflow**.
5. When it finishes (green), your site is at `https://<your-username>.github.io/<repo-name>/`.

From then on it runs by itself every 10 minutes.

## Notes

- GitHub's scheduler can start runs a few minutes late, or skip some when it's busy.
- If the ladder blocks the request, the site shows "Last fetch failed" with the reason, and the run log in the Actions tab has details.
- Another league: set `LEAGUE` in the workflow step (`env: LEAGUE: "Your League Name"`) and clear `data/history.json` to `{"chars":{},"snaps":[]}`.
