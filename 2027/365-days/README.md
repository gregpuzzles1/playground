# 365 Days of Possibility

An interactive 2027 calendar with 365 original messages and daily challenges. Each point in the Three.js scene keeps the same date as it moves through the sphere, spiral, galaxy, calendar and 2027 formations.

## Run locally

Use Node.js 24 and npm. From the repository root, open `2027/365-days` and run

```sh
npm ci
npm run dev
```

Follow the local URL printed by Vite. Use an HTTP server to load the JSON and JavaScript modules. Opening index.html directly as a file will prevent them from loading.

Run the checks, build the site and inspect the production version with

```sh
npm test
npm run build
npm run preview
```

The generated `dist/` directory is ready to serve as static files. Copy its contents to the intended web directory. No API keys or server-side processes are required. Fonts, textures, icons and data are served locally.

## Publish on GitHub Pages

The project is published at <https://gregpuzzles1.github.io/playground/2027/365-days/>. The repository's **Deploy playground Pages** workflow builds this project and preserves the existing Christmas card in the same Pages artifact. It runs on pushes to `main` that change either project or the workflow, and can also be started manually from the Actions tab. The repository's **Settings → Pages** source is **GitHub Actions**.

The workflow passes the full calendar URL as `SITE_URL` so the canonical link, Open Graph URL and Open Graph and X card images are absolute. For another host, set this environment variable to the full public site directory before building. Without it, these paths remain relative. For example in PowerShell

```powershell
$env:SITE_URL = "https://your-account.github.io/365-days-of-possibility"
npm run build
```

To verify a shared date link, open <https://gregpuzzles1.github.io/playground/2027/365-days/?date=2027-07-05>.

## Explore

- **First visit** plays the introduction. Choose **Skip Intro** to explore immediately. **Settings** can replay either animation.
- **Rotate and zoom** with a drag and mouse wheel or a two-finger pinch. Use the pause and camera buttons to stop rotation or restore the view. The number and calendar stay face-on.
- **Months** highlights one month at a time. Open the menu and tap its **Months** heading to return to the whole year and close the menu. Selecting the highlighted month again also clears the filter.
- **Calendar** shows the year. Select a month to enlarge it. Its heading returns to the year. Small screens abbreviate or hide overview labels when space is limited.
- **Select Date** opens the accessible HTML calendar. Choose the month from the menu or use the adjacent buttons. The picker remains available without WebGL. **Today** uses local time and clamps to the first or last day outside 2027.
- **Keyboard** uses Tab to reach the visualization, left and right for adjacent days, up and down for adjacent weeks, and Enter or Space to open. Escape closes the active panel. Every button works with the keyboard.
- **Favorites** saves messages. Complete a challenge to turn its orb into a gold star. Tap the completed button again to reverse it. The star counter opens all completed days.
- **Share** uses native sharing where supported, then clipboard copy or a manual copy box. Links only contain the date.
- **Settings** includes reduced motion and lower graphics quality. Reduced motion initially follows the operating system. Sound effects start off and require a gesture. There is no background music.
- **Storage** uses the browser's local storage key `possibility:2027:v1`. Progress stays on that browser and origin. Private browsing, clearing site data or switching hosts can remove access to saved progress. If storage is blocked, changes last through the current visit.

## Source guide

- `public/data/days.json` contains the 365 day records. The public IDs are 1–365. Internal array offsets are 0–364.
- `src/scene/formations.ts` computes Fibonacci positions, helical and spiral coordinates, year contours and Sunday-first calendar layouts.
- `src/scene/scene.ts` manages the perspective camera, OrbitControls, position interpolation, responsive sizing and projected hit testing.
- `src/scene/orbs.ts` draws a single GPU point cloud with custom shaders for surface light, halos, rings, flares and stars.
- `src/scene/sky.ts` draws atmospheric particles, shooting stars and fireworks.
- `src/main.ts` coordinates GSAP timelines, day navigation, settings, visits, the local countdown and progress.
- `src/components/ui.ts` builds the HTML calendar, modal controls and labels.
- `src/utils/` holds local dates, data validation, storage and original Web Audio effects.
- `tests/calendar.test.ts` checks all dates, titles, messages, challenges, themes, formation counts, weekday alignment and time boundaries.

## Credits and assets

The celestial background uses an AI-generated space texture. The favicon is custom SVG. The 1200 × 630 sharing card uses the actual rendered sphere and the site's typography. Manrope and Cormorant Garamond are served through Fontsource. Library and font notices are in `public/licenses/`. GSAP is distributed under its [standard license](https://gsap.com/standard-license/).
