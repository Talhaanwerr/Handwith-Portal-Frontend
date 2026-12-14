# Brush Painter — developer notes

> Folder: `src/playlab/games/brush-painter/` · Root: `BrushPainterGame.tsx` (`export function BrushPainterGame`)
> Written Dec 14, 2026 (not committed yet). Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the painting kit (`shared/kits/paint-studio`) and the `ng` kit's shell and store. Wired
like Magic Fill: `games.ts`, `gameLessons.ts`, `shelfTitles.ts` (creativity), `GamePlayer.tsx`,
`GameSceneIcons.tsx`, `howToPlay.ts` (`HOW_TO_PLAY`, `GATED_GAMES`, `LESSON_HOME_GAMES`),
`playlab.css`, and its clips in `shared/audio/manifest.json`.

## 1. What the child does

An animal stands on the easel in black lines. The child taps a pot to dip the brush (it glides into
the pot and dunks), then paints the animal with a finger, stroke by stroke. Paint stays inside the
part the stroke started in. Every part painted, the animal is named and comes alive.

| Lesson id               | Module    | Title          | Pots                      | Animals                      | Rule                                        |
| ----------------------- | --------- | -------------- | ------------------------- | ---------------------------- | ------------------------------------------- |
| `brush-painter-dip`     | `dip`     | Dip & Paint    | 7 colours                 | fish, turtle, duck, lion     | the brush runs dry; dip again               |
| `brush-painter-match`   | `match`   | Match the Dots | the picture's own colours | butterfly, frog, whale, owl  | a colour dot on each part; only that paint  |
| `brush-painter-rainbow` | `rainbow` | Rainbow Brush  | one rainbow pot           | whale, butterfly, fish, frog | every stroke is a rainbow; runs off (EXITS) |
| `brush-painter-sparkle` | `sparkle` | Sparkle Brush  | 7 colours                 | owl, lion, turtle, duck      | glitter in every stroke, in `NightWorld`    |

Misses: only Match the Dots counts one (a stroke with the wrong paint, at most one per 2.6 s).

## 2. Files

- `BrushPainterGame.tsx`: the store and `NgShell` (guided, 4 rounds).
- `constants/game.ts`: modules, `ROUNDS`, `BRUSH` (solid / rainbow / sparkle), `RUNS_DRY`, prompts.
- `components/BrushRound.tsx`: the round (`BRUSH_ROUNDS`).
- `components/BpMini.tsx`: lesson cards and the four Library icons.
- `styles/brush-painter.css`: only the cards' brush; the board is the kit's.
- `NEW-CLIPS.json`: 12 lines, none recorded yet (`speakUntilRecorded`).

## Shared brush pieces (paint-studio kit, added Dec 14, 2026)

- `components/PaintBrush.tsx`: `PaintBrushArt` (the brush drawing; `wet` fades the paint on the
  bristles), `useBrush(stageRef)` → `{ brushRef, follow, restOn }` and `BrushCursor`. `follow` goes
  on the board (the brush tip rides on the finger or mouse); `restOn(el, dip, glide)` lays the brush
  in a pot or on a palette and dunks it. Nothing re-renders while the brush moves.
- `components/BrushPicture.tsx`: a picture painted with the brush — paper, a canvas, the ink on
  top. A stroke belongs to the part it starts in (or within 16 units of) and is clipped to it. A part
  counts as painted at 60% cover (`DONE_AT`), then its colour fades in under the strokes. Options:
  `load` (paint runs out after `LOAD_LENGTH` units of stroke), `locked` parts, colour `dots`,
  `accepts`/`onWrong` (only the right paint), Enter/Space paints a whole part from the keyboard.
- `hooks/useNamedFinish.ts`: name the picture, wait for the name, then win the round.
- `constants/alive.ts`: `JOY` and `EXITS` (moved out of Magic Fill's `FillRound`).
