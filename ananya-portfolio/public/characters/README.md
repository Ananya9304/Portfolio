# Character sprite sheets

Each section intro has a character. Put its sprite sheet in the folder named after its move:

| Section                    | Folder               |
| -------------------------- | -------------------- |
| Techniques                 | `water/` (done)      |
| Projects                   | `volt/` (done)       |
| Leadership & Achievements  | `wind/`              |
| Journey & Contact          | `flame/`             |

Each folder needs two files:

- `sheet.webp` — transparent sprite sheet. One row per move; columns are wind-up, strike, finish.
  The character should face right (exception: `volt/` faces left — she runs right → left across Projects).
- `sheet.json` — for example:

```json
{
  "frameWidth": 946,
  "frameHeight": 360,
  "rows": 4,
  "cols": 3,
  "anchorX": 434,
  "moves": ["Move one", "Move two", "Move three", "Move four"]
}
```

`anchorX` is the x position (in sheet pixels, within one frame) of the character's feet/body centre.

The paths are already set in `src/data/portfolio.ts` (`sprite` on each technique). Until a folder has
its files, that intro uses an SVG silhouette in the character's colour, and it switches to the
sprite automatically once the files are there.
