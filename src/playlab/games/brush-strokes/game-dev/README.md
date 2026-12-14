# Brush Strokes — developer notes

> Folder: `src/playlab/games/brush-strokes/` · Root: `BrushStrokesGame.tsx` (`export function BrushStrokesGame`)
> Written Dec 14, 2026 (not committed yet). Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the painting kit (`shared/kits/paint-studio`) and the `ng` kit's shell and store. Wired
like Magic Fill: `games.ts`, `gameLessons.ts`, `shelfTitles.ts` (creativity), `GamePlayer.tsx`,
`GameSceneIcons.tsx`, `howToPlay.ts` (`HOW_TO_PLAY`, `GATED_GAMES`, `LESSON_HOME_GAMES`),
`playlab.css`, and its clips in `shared/audio/manifest.json`.

## 1. What the child does

A picture waits on the easel with dotted lines where something is missing. The brush waits on the
big pulsing dot where the next stroke starts (a small arrow shows the way), loaded with its colour.
The finger takes the brush along the dots and paint follows — anywhere within `REACH` (28 units)
of the dots, in either direction. At 88% painted (`STROKE_DONE`) the stroke completes and the brush
glides to the next one. All strokes painted: the picture is named and comes to life.

| Lesson id               | Module    | Pictures (finish)                                                       |
| ----------------------- | --------- | ----------------------------------------------------------------------- |
| `brush-strokes-lines`   | `lines`   | rain (falls), cake candles (light), flower stems (leaves, sway)         |
| `brush-strokes-curves`  | `curves`  | rainbow (sun, twinkles), sun's face (rays turn), sailboat waves (sails) |
| `brush-strokes-zigzags` | `zigzags` | mountains (sun rises, birds), crown (fills, jewels), grass (flowers)    |
| `brush-strokes-circles` | `circles` | car wheels (drives off), balloons (float), bubbles (rise)               |

Circles start at the top and go round to the left, the way an o is written (`ring()`). No misses.
Enter/Space on the board paints the current stroke (keyboard).

## 2. Files

- `BrushStrokesGame.tsx`: the store and `NgShell` (guided, 3 rounds).
- `constants/game.ts`: modules, `SCENES` (stroke paths and colours), `ROUNDS`, tracing numbers.
- `components/StrokeScenes.tsx`: the 12 drawings (`SCENE_ART`), `Paint` and `AllPainted`.
- `components/StrokeRound.tsx`: the round (`STROKE_ROUNDS`).
- `components/BsMini.tsx`: lesson cards and Library icons (the first picture, finished).
- `styles/brush-strokes.css`: the board, the dotted guide, the pulsing start.
- Names reuse recorded words (rain, flower, sailboat, mountain, crown, cake, sun, car) and Magic
  Fill's "Rainbow!". `NEW-CLIPS.json`: 13 lines, none recorded yet.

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
