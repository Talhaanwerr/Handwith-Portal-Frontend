# Mix & Paint — developer notes

> Folder: `src/playlab/games/mix-paint/` · Root: `MixPaintGame.tsx` (`export function MixPaintGame`)
> Written Dec 14, 2026 (not committed yet). Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the painting kit (`shared/kits/paint-studio`) and the `ng` kit's shell and store. Wired
like Magic Fill: `games.ts`, `gameLessons.ts`, `shelfTitles.ts` (creativity), `GamePlayer.tsx`,
`GameSceneIcons.tsx`, `howToPlay.ts` (`HOW_TO_PLAY`, `GATED_GAMES`, `LESSON_HOME_GAMES`),
`playlab.css`, and its clips in `shared/audio/manifest.json`.

## 1. What the child does

Two pots and a wooden palette stand beside the easel. Dip the brush in one paint and tap the
palette to dab it; then the other paint; then swirl a finger round the palette until the two dabs
become one new colour ("Red and yellow make orange!"). The brush is then full of the new colour:
paint the animal's empty parts (its other parts come painted). Tap the palette to dip again.

| Lesson id          | Module   | Mix           | Animals and the parts to paint                      |
| ------------------ | -------- | ------------- | --------------------------------------------------- |
| `mix-paint-orange` | `orange` | red + yellow  | fish tail, turtle shell, lion mane                  |
| `mix-paint-green`  | `green`  | blue + yellow | frog legs + body, turtle legs + head, duck wing     |
| `mix-paint-purple` | `purple` | red + blue    | butterfly bottom wings, owl wings, whale flipper    |
| `mix-paint-pink`   | `pink`   | red + white   | butterfly top wings, owl tummy, lion nose and mouth |

Three rounds a lesson (`ROUND_TOTAL = 3`). No misses: each step only waits for the next and says
what it is. `checkRounds()` in `constants/game.ts` checks every part id exists.

## 2. Files

- `MixPaintGame.tsx`: the store and `NgShell` (guided).
- `constants/game.ts`: modules, `MIXES`, `ROUNDS`, `SOURCE_FILL` (white is not one of the seven
  paints), `SWIRL_LEN`, the lines (`SAY`; "dip first" is Brush Painter's `bp-dip-first`).
- `components/MixDish.tsx`: the palette drawing (dabs, swirl trail, the new colour's blob, `blend`).
- `components/MixRound.tsx`: the round (`MIX_ROUNDS`), stages `dab` → `swirl` → `paint`.
- `components/MxMini.tsx`: lesson cards and Library icons (the palette half mixed).
- `styles/mix-paint.css`: the pots-and-palette column, portrait layout.
- `NEW-CLIPS.json`: 20 lines, none recorded yet.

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
