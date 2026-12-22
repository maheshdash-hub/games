# 🕹️ MyGames — a kid-friendly home arcade

A fully static site with zero build step. The home page shows game tiles; each game is a self-contained HTML file in its own folder.

## Structure

```
mygames/
├── index.html                 → arcade home (game tiles)
├── games/
│   ├── robo-chomp/
│   │   └── index.html         → Robo Chomp! (15 levels · 3 worlds)
│   └── myra-flessenmonster/
│       └── index.html         → Myra en het Flessenmonster (15 adventures)
├── vercel.json                → clean URLs
└── README.md
```

## Deploy to Vercel

**Option A — CLI (fastest)**

```bash
npm i -g vercel
cd mygames
vercel          # first deploy (preview URL)
vercel --prod   # production
```

**Option B — Git import**
Push this folder to a GitHub/GitLab/Bitbucket repo, then go to vercel.com/new and import it.
Framework preset: **Other** · Build command: *(none)* · Output directory: *(root)*.

**Option C — Drag & drop**
Zip or drag the `mygames` folder onto vercel.com/new.

You'll get `https://<project>.vercel.app`. To use your own domain (e.g. a `mygames`-branded domain you own), add it under **Project → Settings → Domains**.

## Preview locally

```bash
npx serve .
```

## Adding a new game

1. Drop it at `games/<name>/index.html` (self-contained HTML works best).
2. Duplicate a tile in `index.html` and point its PLAY button at `games/<name>/`.

## Install as an app

- `manifest.webmanifest` + `icons/` make the arcade installable; `games/myra-flessenmonster/` has its own pair for a separate icon.
- `sw.js` keeps every game linked from the home page playable offline. Online, the newest version always loads.
- When replacing Myra's `index.html` with a new build, keep its manifest/icon tags, the `#home` link and the last script block.

## Notes

- Robo Chomp saves stars and unlocked levels in the browser (`localStorage`), per device.
- Everything is dependency-free — no npm install, no framework, nothing to update.
