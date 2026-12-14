# Ananya Ghosh — Portfolio (Next.js)

An anime-style portfolio built with Next.js (App Router), React and TypeScript. It has a moonlit hero, a sword-slash name reveal, character cards for each skill group, and a full-screen canvas animation for each move.

## Run it in VS Code

You need **Node.js 20 or newer**. Check with `node -v`.

1. Unzip the folder, then in VS Code choose **File → Open Folder…** and pick `ananya-portfolio`.
2. Open the terminal (Ctrl+`) and run:
   ```bash
   npm install
   npm run dev
   ```
3. Open http://localhost:3000. The page updates every time you save a file.

## Project structure

```
src/
├── app/
│   ├── layout.tsx        fonts (next/font) + metadata
│   ├── page.tsx          puts the sections together
│   └── globals.css       theme colours + all styling
├── components/
│   ├── FxProvider.tsx    canvas + useFx() hook, intro slash, click slash
│   ├── Techniques.tsx    character cards + Unleash buttons
│   ├── Silhouette.tsx    default ink character (SVG)
│   ├── Hero.tsx, Nav.tsx, Projects.tsx, Leadership.tsx, Journey.tsx, Contact.tsx
├── data/
│   └── portfolio.ts      ★ ALL CONTENT — name, skills, projects, links
└── lib/
    └── effects.ts        the move animation engine (water, thunder, wind, flame, slash)
public/
└── characters/           put your character pictures here
```

## Add character pictures

1. Put an image in `public/characters/`, for example `water.png`. A transparent PNG works best.
2. In `src/data/portfolio.ts`, set that technique's `img: "/characters/water.png"`.
3. The picture replaces the silhouette and dashes forward when you press Unleash.

> Official anime artwork is copyrighted. On a public portfolio, use original, commissioned or licensed art instead.

## Play a move from anywhere

```tsx
"use client";
import { useFx } from "@/components/FxProvider";

const play = useFx();
play("thunder");
```

To add a new move, write a function in `MOVES` in `src/lib/effects.ts` that returns `{ dur, draw(p) }`, where `p` goes from 0 to 1. Then add its name to `MoveName` in `portfolio.ts`.

## Deploy

Push the project to GitHub, go to **vercel.com → Add New Project**, import the repo and click Deploy. Vercel detects Next.js on its own, so you don't need to configure anything.
