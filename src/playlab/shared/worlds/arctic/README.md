# Arctic World — shared theme

Reusable arctic art. **No gameplay lives here.** Only the pieces a game uses are
kept (the sky, land, camp and polar bear were removed when game backgrounds
became painted pictures; they are in git history if a new game needs them).

## What exists

| Piece       | File                | Exports                                      | Used by   |
| ----------- | ------------------- | -------------------------------------------- | --------- |
| Animals     | `ArcticAnimals.tsx` | `Penguin` (`pose: standing\|sliding\|chick`) | word-quiz |
| Art palette | `palette.ts`        | `A` — the colours the penguin is drawn with  |           |

## UI treatment

- `shared/styles/arctic.css` holds only `text-arctic-ink` / `stroke-arctic-ink`,
  the fallbacks behind `NavPillButton tone="arctic"`. Paint uses LITERAL hexes
  (the pirate lesson: paint never depends on the token-var pipeline).

## Rules

- Size the **wrapper**, never the SVG (`pl-art` fills its parent; the shared class lives in utilities.css).
- Stillness is the default: pose props change the drawing, never start an animation.
- Illustration colours from `palette.ts` only.
