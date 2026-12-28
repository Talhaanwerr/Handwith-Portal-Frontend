# Construction Site — shared theme

Reusable construction art. **No gameplay lives here.** Only the pieces a game
uses are kept (the machines, site world and materials were removed when game
backgrounds became painted pictures; they are in git history if a new game
needs them).

## What exists

| Piece       | File           | Exports                                                                                                      | Used by    |
| ----------- | -------------- | ------------------------------------------------------------------------------------------------------------ | ---------- |
| Crew        | `SiteCrew.tsx` | `SiteWorker` (`pose: standing\|thumbsup\|blueprint\|carrying` — always hard-hatted and vested), `WorkerPose` | math-maze  |
| Art palette | `palette.ts`   | `C` — every illustration colour                                                                              | car-garage |

## UI treatment

- Surfaces & scoped paint: `shared/styles/construction.css` — `ct-panel-paper`
  (blueprint-paper reading surface, Math Maze), `ct-pill` (CVC Match); put
  `ct-world` on a screen root to paint the shared case plates. Paint is LITERAL
  hexes plus utility fallbacks (`text-builder-ink` etc.) per the
  never-depend-on-the-token-pipeline policy.
- `NavPillButton` accepts `tone="builder"`.

## Rules

- **Machine yellow belongs ONLY to machines** — that exclusivity is what makes
  them instantly recognisable. Safety orange marks the "careful here" layer.
- Size the **wrapper**, never the SVG (`pl-art`).
- Strong silhouettes, outlines as darker shades of their fill, never black.
- Illustration colours from `palette.ts` only; UI chrome from
  `construction.css`/tokens only.
